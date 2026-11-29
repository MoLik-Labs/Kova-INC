import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFile} from 'node:fs/promises';
import {handleRequest} from '../deploy/cloudflare-native/src/index.js';
import {issueSession, revokeSession} from '../deploy/cloudflare-native/src/sessions.js';
const sqlite = new DatabaseSync(':memory:');
for (const name of ['0001_access_foundation.sql','0002_sessions.sql']) sqlite.exec(await readFile(new URL('../deploy/cloudflare-native/migrations/'+name, import.meta.url),'utf8'));
sqlite.exec("INSERT INTO users(id,username) VALUES('alice','alice'),('bob','bob')");
const db = {prepare(sql) {return {bind(...v) {return {
  async first() {return sqlite.prepare(sql).get(...v) ?? null;},
  async run() {return {meta:{changes:Number(sqlite.prepare(sql).run(...v).changes)}};},
};}};}};
const alice = await issueSession(db,'alice',Math.floor(Date.now()/1000)+600);
const bob = await issueSession(db,'bob',Math.floor(Date.now()/1000)+600);
const items = new Map([['kova-users/alice/docs/a.txt','alice secret'],['kova-users/bob/b.txt','bob secret']]);
const calls=[];
const r2={async list({prefix,limit,cursor}) {calls.push(['list',prefix]); assert.equal(limit,100); return {objects:[...items].filter(([k])=>k.startsWith(prefix)).map(([key,value])=>({key,size:value.length,uploaded:new Date('2026-01-01T00:00:00Z')})),truncated:false};},
 async get(key){calls.push(['get',key]); const v=items.get(key); return v === undefined ? null : {size:v.length,body:new Response(v).body};},
 async head(key){calls.push(['head',key]); const v=items.get(key); return v === undefined ? null : {size:v.length};}};
const env={DB:db,R2:r2,KOVA_EXPERIMENTAL_V2:'enabled',KOVA_EXPERIMENTAL_R2_V2:'enabled'};
const req=(token,path,method='GET',headers={})=>new Request('https://worker.test'+path,{method,headers:{authorization:`Bearer ${token}`,...headers}});
try {
  assert.equal((await handleRequest(req(alice,'/v2/r2/objects'),{...env,KOVA_EXPERIMENTAL_R2_V2:undefined})).status,404);
  assert.equal((await handleRequest(req('invalid','/v2/r2/objects'),env)).status,401);
  assert.equal(calls.length,0);
  const res=await handleRequest(req(alice,'/v2/r2/objects'),env); assert.equal(res.status,200);
  assert.deepEqual((await res.json()).objects.map(o=>o.key),['docs/a.txt']);
  assert.deepEqual((await (await handleRequest(req(alice,'/v2/r2/objects?prefix=docs%2F'),env)).json()).objects.map(o=>o.key),['docs/a.txt']);
  const a=await handleRequest(req(alice,'/v2/r2/object?key=docs%2Fa.txt'),env); assert.equal(a.status,200); assert.equal(await a.text(),'alice secret');
  assert.equal(a.headers.get('content-disposition'),'attachment'); assert.equal(a.headers.get('cache-control'),'private, no-store');
  assert.equal((await handleRequest(req(bob,'/v2/r2/object?key=docs%2Fa.txt'),env)).status,404);
  assert.equal((await handleRequest(req(alice,'/v2/r2/object?key=../bob/b.txt'),env)).status,400);
  assert.equal((await handleRequest(req(alice,'/v2/r2/object?key=x&key=y'),env)).status,400);
  assert.equal((await handleRequest(req(alice,'/v2/r2/object?key=docs%2Fa.txt','PUT'),env)).status,405);
  const head=await handleRequest(req(alice,'/v2/r2/object?key=docs%2Fa.txt','HEAD'),env); assert.equal(head.status,200); assert.equal(head.headers.get('content-length'),'12');
  assert.equal((await handleRequest(req(alice,'/v2/r2/objects?prefix=..%2Fbob'),env)).status,400);
  assert.equal((await handleRequest(req(alice,'/v2/r2/objects?cursor=x&cursor=y'),env)).status,400);
  assert.equal((await handleRequest(req(alice,'/v2/r2/objects'),{...env,R2:undefined})).status,503);
  const cookieEnv={...env,KOVA_EXPERIMENTAL_BROWSER_AUTH:'enabled'};
  const cookieRequest=new Request('https://worker.test/v2/r2/objects',{headers:{cookie:`__Host-kova_session=${alice}`}});
  assert.equal((await handleRequest(cookieRequest,cookieEnv)).status,200);
  const malformedAuth=new Request('https://worker.test/v2/r2/objects',{headers:{cookie:`__Host-kova_session=${alice}`,authorization:'Bearer invalid'}});
  assert.equal((await handleRequest(malformedAuth,cookieEnv)).status,401);
  const paged={...env,R2:{...r2,async list(options){assert.equal(options.cursor,'next');return {objects:[],truncated:true,cursor:'later'};}}};
  assert.equal((await (await handleRequest(req(alice,'/v2/r2/objects?cursor=next'),paged)).json()).cursor,'later');
  const badResult={...env,R2:{...r2,async get(){return {size:1};}}};
  assert.equal((await handleRequest(req(alice,'/v2/r2/object?key=a'),badResult)).status,502);
  const poison={...env,R2:{...r2,async list(){return {objects:[{key:'kova-users/bob/b.txt',size:10,uploaded:new Date()}],truncated:false};}}};
  assert.equal((await handleRequest(req(alice,'/v2/r2/objects'),poison)).status,502);
  await revokeSession(db,alice);
  assert.equal((await handleRequest(req(alice,'/v2/r2/objects'),env)).status,401);
  console.log('Experimental owner-scoped R2 read isolation tests passed');
} finally {sqlite.close();}
