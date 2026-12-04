import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {Miniflare,convertV4MiniflareOptions} from '../deploy/cloudflare-worker/node_modules/miniflare/dist/src/index.js';
const path=process.cwd();
const owner=await readFile(new URL('../deploy/cloudflare-native/src/owner-r2.js',import.meta.url),'utf8');
const sessions=await readFile(new URL('../deploy/cloudflare-native/src/sessions.js',import.meta.url),'utf8');
const harness=`import {ownerR2Request} from './owner-r2.js'; import {issueSession} from './sessions.js';
export default {async fetch(request,env) {const u=new URL(request.url); if (u.pathname==='/test-token') return Response.json({token:await issueSession(env.DB,u.searchParams.get('user'),Math.floor(Date.now()/1000)+600)}); return ownerR2Request(request,env);}};`;
const modules=[{type:'ESModule',path:`${path}/entry.js`,contents:harness},{type:'ESModule',path:`${path}/owner-r2.js`,contents:owner},{type:'ESModule',path:`${path}/sessions.js`,contents:sessions}];
const mf=new Miniflare(convertV4MiniflareOptions({modules,compatibilityDate:'2026-11-16',d1Databases:['DB'],r2Buckets:['R2'],bindings:{KOVA_EXPERIMENTAL_V2:'enabled',KOVA_EXPERIMENTAL_R2_V2:'enabled',KOVA_EXPERIMENTAL_R2_WRITES:'enabled'}}));
try {
  const db=await mf.getD1Database('DB'), r2=await mf.getR2Bucket('R2');
  for (const name of ['0001_access_foundation.sql','0002_sessions.sql']) {
    const text=await readFile(new URL('../deploy/cloudflare-native/migrations/'+name,import.meta.url),'utf8');
    for (const sql of text.replace(/^\s*--.*$/gm,'').split(';').map(s=>s.trim()).filter(Boolean)) await db.prepare(sql).run();
  }
  await db.prepare("INSERT INTO users(id,username) VALUES('alice','alice'),('bob','bob')").run();
  await r2.put('kova-users/alice/a.txt','alice'); await r2.put('kova-users/bob/b.txt','bob');
  const token=async user=>(await (await mf.dispatchFetch(`https://example.test/test-token?user=${user}`)).json()).token;
  const alice=await token('alice'),bob=await token('bob');
  const get=(user,route,method='GET')=>mf.dispatchFetch(`https://example.test${route}`,{method,headers:{authorization:`Bearer ${user}`}});
  const list=await get(alice,'/v2/r2/objects'); assert.equal(list.status,200); assert.deepEqual((await list.json()).objects.map(x=>x.key),['a.txt']);
  assert.equal(await (await get(alice,'/v2/r2/object?key=a.txt')).text(),'alice');
  assert.equal((await get(bob,'/v2/r2/object?key=a.txt')).status,404);
  assert.equal((await get(alice,'/v2/r2/object?key=a.txt','HEAD')).headers.get('content-length'),'5');
  assert.equal((await get(alice,'/v2/r2/object?key=..%2Fbob%2Fb.txt')).status,400);
  const put=(user,key,body)=>mf.dispatchFetch(`https://example.test/v2/r2/object?key=${encodeURIComponent(key)}`,{method:'PUT',headers:{authorization:`Bearer ${user}`,'content-length':String(body.length)},body});
  assert.equal((await put(alice,'new.txt','created')).status,201);
  assert.equal((await put(alice,'new.txt','overwrite')).status,409);
  assert.equal(await (await r2.get('kova-users/alice/new.txt')).text(),'created');
  assert.equal((await put(bob,'new.txt','bob')).status,201);
  assert.equal(await (await r2.get('kova-users/bob/new.txt')).text(),'bob');
  const concurrent=await Promise.all([put(alice,'race.txt','one'),put(alice,'race.txt','two')]);
  assert.deepEqual(concurrent.map(r=>r.status).sort(),[201,409]);
  assert.ok(['one','two'].includes(await (await r2.get('kova-users/alice/race.txt')).text()));
  await db.prepare("UPDATE users SET disabled=1 WHERE id='alice'").run();
  assert.equal((await get(alice,'/v2/r2/objects')).status,401);
  console.log('Experimental owner-scoped R2 workerd and D1 tests passed');
} finally {await mf.dispose();}
