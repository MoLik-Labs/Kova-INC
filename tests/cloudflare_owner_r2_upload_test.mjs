import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFile} from 'node:fs/promises';
import {handleRequest} from '../deploy/cloudflare-native/src/index.js';
import {issueSession,revokeSession} from '../deploy/cloudflare-native/src/sessions.js';
const sqlite=new DatabaseSync(':memory:');
for(const name of ['0001_access_foundation.sql','0002_sessions.sql'])sqlite.exec(await readFile(new URL('../deploy/cloudflare-native/migrations/'+name,import.meta.url),'utf8'));
sqlite.exec("INSERT INTO users(id,username) VALUES('alice','alice'),('bob','bob')");
const db={prepare(sql){return {bind(...args){return {async first(){return sqlite.prepare(sql).get(...args)??null;},async run(){return {meta:{changes:Number(sqlite.prepare(sql).run(...args).changes)}};}};}};}};
const alice=await issueSession(db,'alice',Math.floor(Date.now()/1000)+600), bob=await issueSession(db,'bob',Math.floor(Date.now()/1000)+600);
const objects=new Map(),calls=[];
const r2={async put(key,bytes,options){calls.push(key);assert.equal(options.onlyIf.get('if-none-match'),'*');if(objects.has(key))return null;objects.set(key,Buffer.from(bytes));return {key,size:bytes.length};}};
const env={DB:db,R2:r2,KOVA_EXPERIMENTAL_V2:'enabled',KOVA_EXPERIMENTAL_R2_V2:'enabled',KOVA_EXPERIMENTAL_R2_WRITES:'enabled'};
function req(token,key,body='hello',headers={}) {return new Request('https://worker.test/v2/r2/object?key='+encodeURIComponent(key),{method:'PUT',headers:{authorization:`Bearer ${token}`,'content-length':String(new TextEncoder().encode(body).length),...headers},body});}
try {
  assert.equal((await handleRequest(req(alice,'a.txt'),{...env,KOVA_EXPERIMENTAL_R2_WRITES:undefined})).status,403);
  assert.equal((await handleRequest(req('invalid','a.txt'),env)).status,401);
  assert.equal((await handleRequest(req(alice,'../bob/a.txt'),env)).status,400);
  assert.equal((await handleRequest(req(alice,'a.txt','hello',{'content-length':'3'}),env)).status,413);
  assert.equal((await handleRequest(req(alice,'a.txt','hello',{'content-length':'8'}),env)).status,400);
  assert.equal((await handleRequest(req(alice,'a.txt','hello',{'content-length':'8388609'}),env)).status,413);
  const noLength=new Request('https://worker.test/v2/r2/object?key=a.txt',{method:'PUT',headers:{authorization:`Bearer ${alice}`},body:'hi'});
  assert.equal((await handleRequest(noLength,env)).status,411);
  assert.equal((await handleRequest(req(alice,'a.txt','hi',{'content-length':'01'}),env)).status,411);
  assert.equal(calls.length,0);
  let r=await handleRequest(req(alice,'a.txt'),env);assert.equal(r.status,201);assert.deepEqual(await r.json(),{key:'a.txt',size:5});
  assert.equal((await handleRequest(req(alice,'a.txt','changed'),env)).status,409);
  assert.equal(objects.get('kova-users/alice/a.txt').toString(),'hello');
  assert.equal((await handleRequest(req(bob,'a.txt','bob'),env)).status,201);
  assert.equal(objects.get('kova-users/bob/a.txt').toString(),'bob');
  assert.equal((await handleRequest(req(alice,'empty.txt',''),env)).status,201);
  assert.equal(objects.get('kova-users/alice/empty.txt').length,0);
  // Exercise fragmented input without trusting chunk boundaries or length.
  let parts=0;const fragmented=new ReadableStream({pull(controller){
    if(parts++ === 8192){controller.close();return;}
    controller.enqueue(Uint8Array.of(parts & 255));
  }});
  const fragReq=new Request('https://worker.test/v2/r2/object?key=fragmented',{method:'PUT',headers:{authorization:`Bearer ${alice}`,'content-length':'8192'},body:fragmented,duplex:'half'});
  assert.equal((await handleRequest(fragReq,env)).status,201);
  const saved=objects.get('kova-users/alice/fragmented');
  assert.equal(saved.length,8192); assert.equal(saved[0],1); assert.equal(saved[8191],0);
  const pieces=[new Uint8Array(65535).fill(7),new Uint8Array(65537).fill(9),new Uint8Array(3).fill(11)];
  const uneven=new ReadableStream({pull(controller){if(!pieces.length){controller.close();return;}controller.enqueue(pieces.shift());}});
  const unevenReq=new Request('https://worker.test/v2/r2/object?key=uneven',{method:'PUT',headers:{authorization:`Bearer ${alice}`,'content-length':'131075'},body:uneven,duplex:'half'});
  assert.equal((await handleRequest(unevenReq,env)).status,201);
  const joined=objects.get('kova-users/alice/uneven');
  assert.equal(joined.length,131075); assert.equal(joined[65534],7); assert.equal(joined[65535],9); assert.equal(joined[131071],9); assert.equal(joined[131072],11);


  const invalidResult={...env,R2:{...r2,async put(){return {size:999};}}};
  assert.equal((await handleRequest(req(alice,'unexpected.txt'),invalidResult)).status,502);
  const cookieEnv={...env,KOVA_EXPERIMENTAL_BROWSER_AUTH:'enabled'};
  const cookieRequest=origin=>new Request('https://worker.test/v2/r2/object?key=cookie',{method:'PUT',headers:{cookie:`__Host-kova_session=${alice}`,origin,'content-length':'1'},body:'x'});
  assert.equal((await handleRequest(cookieRequest('https://evil.test'),cookieEnv)).status,401);
  assert.equal((await handleRequest(cookieRequest('https://worker.test'),cookieEnv)).status,201);
  // An attacker can send unlimited zero-byte chunks while claiming one byte.
  // Stop consuming such a fragmented stream instead of holding an isolate.
  let fragmentCount=0, cancelled=false;
  const abuse=new ReadableStream({pull(controller){fragmentCount++;controller.enqueue(new Uint8Array(0));},cancel(){cancelled=true;}});
  const abuseReq=new Request('https://worker.test/v2/r2/object?key=abuse',{method:'PUT',headers:{authorization:`Bearer ${alice}`,'content-length':'1'},body:abuse,duplex:'half'});
  assert.equal((await handleRequest(abuseReq,env)).status,413);
  assert.ok(fragmentCount <= 65538); assert.equal(cancelled,true);
  assert.equal(objects.has('kova-users/alice/abuse'),false);
  const race=await issueSession(db,'alice',Math.floor(Date.now()/1000)+600);
  let release, started;const reading=new Promise(resolve=>{started=resolve;});
  const stream=new ReadableStream({highWaterMark:0,pull(controller){started();return new Promise(resolve=>{release=async()=>{await revokeSession(db,race);controller.enqueue(new TextEncoder().encode('x'));controller.close();resolve();};});}});
  const inFlight=handleRequest(new Request('https://worker.test/v2/r2/object?key=race',{method:'PUT',headers:{authorization:`Bearer ${race}`,'content-length':'1'},body:stream,duplex:'half'}),env);
  await reading;await release();assert.equal((await inFlight).status,401);assert.equal(objects.has('kova-users/alice/race'),false);
  console.log('Experimental owner-scoped R2 create-only upload tests passed');
} finally {sqlite.close();}
