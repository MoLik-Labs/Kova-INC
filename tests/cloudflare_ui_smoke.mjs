import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {Window} from 'happy-dom';
const root=new URL('../deploy/cloudflare-native/ui/',import.meta.url);
const html=await readFile(new URL('index.html',root),'utf8'), script=await readFile(new URL('app.js',root),'utf8');
assert.ok(!html.includes('github.com/MoLik-Labs/Kova-INC'), 'the workspace must not direct forks to the upstream repo');
const window=new Window({url:'https://worker.test/'});window.document.write(html);
const id='ABCDEFGHIJKLMNOPQRSTUV', session='A'.repeat(43), calls=[];
window.fetch=async (path,options={})=>{calls.push({path:String(path),authorization:options.headers?.get('authorization')});
  if(path==='/v2/me')return options.headers?.get('authorization') ? Response.json({id:'alice'}) : new Response(null,{status:401});
  if(path==='/v2/connections')return Response.json({connections:[{id,provider:'google_drive'}],nextCursor:null});
  if(path==='/v2/dropbox/connections')return Response.json({connections:[]});
  if(String(path).startsWith('/v2/google-drive/files'))return Response.json({files:[{id:'folder',name:'<img src=x onerror=alert(1)>',mimeType:'application/vnd.google-apps.folder'}],nextPageToken:null});
  if(path==='/v2/logout')return Response.json({ok:true});
  throw Error('unexpected '+path);
};
window.eval(script);
const doc=window.document;
assert.equal(doc.documentElement.lang,'vi');
const localized=()=>[...doc.querySelectorAll('[data-i18n]')];
for (const node of localized()) {
  assert.ok(node.textContent.trim() && node.textContent !== node.dataset.i18n, `missing Vietnamese text: ${node.dataset.i18n}`);
}
doc.getElementById('language').click();assert.equal(doc.documentElement.lang,'en');
for (const node of localized()) {
  assert.ok(node.textContent.trim() && node.textContent !== node.dataset.i18n, `missing English text: ${node.dataset.i18n}`);
}
doc.getElementById('session').value=session;doc.getElementById('sessionForm').dispatchEvent(new window.Event('submit',{bubbles:true,cancelable:true}));
await new Promise(resolve=>setTimeout(resolve,80));
assert.equal(doc.getElementById('workspace').hidden,false);assert.equal(doc.getElementById('session').value,'');
assert.equal(doc.getElementById('userName').textContent,'alice');
assert.ok(!window.localStorage.getItem('token'));assert.ok(calls.some(call=>call.path==='/v2/me' && call.authorization==='Bearer '+session));
doc.querySelector('.connection').click();await new Promise(resolve=>setTimeout(resolve,80));
assert.equal(doc.querySelector('.file-name span:last-child').textContent,'<img src=x onerror=alert(1)>');
assert.equal(doc.querySelector('.file-list img'),null);
assert.match(calls.at(-1).path,/parent=root/);
doc.getElementById('logout').click();await new Promise(resolve=>setTimeout(resolve,80));
assert.equal(doc.getElementById('workspace').hidden,true);assert.equal(doc.getElementById('session').value,'');
await window.happyDOM.abort();
const cookieWindow=new Window({url:'https://worker.test/'});cookieWindow.document.write(html);
cookieWindow.fetch=async(path,options={})=>{
  assert.equal(options.credentials,'same-origin');assert.equal(options.headers?.get('authorization'),null);
  if(path==='/v2/me')return Response.json({id:'cookie-user'});
  if(path==='/v2/connections')return Response.json({connections:[],nextCursor:null});
  if(path==='/v2/dropbox/connections')return Response.json({connections:[]});
  if(path==='/v2/logout')return new Response(null,{status:503});
  throw Error('unexpected '+path);
};
cookieWindow.eval(script);await new Promise(resolve=>setTimeout(resolve,80));
assert.equal(cookieWindow.document.getElementById('workspace').hidden,false);
assert.equal(cookieWindow.document.getElementById('userName').textContent,'cookie-user');
cookieWindow.document.getElementById('logout').click();await new Promise(resolve=>setTimeout(resolve,80));
assert.equal(cookieWindow.document.getElementById('workspace').hidden,false,'failed logout must not report success');
assert.equal(cookieWindow.document.getElementById('message').className,'error');
await cookieWindow.happyDOM.abort();console.log('Experimental Cloudflare UI interaction smoke tests passed');
// A slow connection refresh from an old session must not repopulate the UI
// after logout or leak connection metadata into a later session.
const race=new Window({url:'https://worker.test/'});race.document.write(html);
let releaseOld, releaseAdd, slow=false; const oldId='OLD_CONNECTION_PRIVATE', newId='NEW_CONNECTION_PRIVATE';
race.fetch=async(path,options={})=>{
  const auth=options.headers?.get('authorization');
  if(path==='/v2/me')return auth ? Response.json({id:auth.endsWith('B'.repeat(43))?'bob':'alice'}) : new Response(null,{status:401});
  if(path==='/v2/connections'){
    if(slow){slow=false; return new Promise(resolve=>{releaseOld=()=>resolve(Response.json({connections:[{id:oldId}],nextCursor:null}));});}
    return Response.json({connections:[{id:auth?.endsWith('B'.repeat(43))?newId:oldId}],nextCursor:null});
  }
  if(path==='/v2/dropbox/connections' && options.method==='POST')return new Promise(resolve=>{releaseAdd=()=>resolve(Response.json({id:'saved'}));});
  if(path==='/v2/dropbox/connections')return Response.json({connections:[]});
  if(path==='/v2/logout')return Response.json({ok:true});
  throw Error('unexpected '+path);
};
race.eval(script); await new Promise(r=>setTimeout(r,30));
const rd=race.document, submit=async token=>{rd.getElementById('session').value=token;rd.getElementById('sessionForm').dispatchEvent(new race.Event('submit',{bubbles:true,cancelable:true}));await new Promise(r=>setTimeout(r,50));};
await submit('A'.repeat(43)); assert.match(rd.getElementById('connectionList').textContent,new RegExp(oldId));
slow=true; rd.getElementById('refresh').click(); await new Promise(r=>setTimeout(r,10)); assert.equal(typeof releaseOld,'function');
rd.getElementById('logout').click(); await new Promise(r=>setTimeout(r,30));
await submit('B'.repeat(43)); assert.match(rd.getElementById('connectionList').textContent,new RegExp(newId));
releaseOld(); await new Promise(r=>setTimeout(r,50));
assert.equal(rd.getElementById('userName').textContent,'bob');
assert.doesNotMatch(rd.getElementById('connectionList').textContent,new RegExp(oldId));
assert.match(rd.getElementById('connectionList').textContent,new RegExp(newId));
rd.getElementById('dropboxToken').value='test-token';
rd.getElementById('dropboxForm').dispatchEvent(new race.Event('submit',{bubbles:true,cancelable:true}));
await new Promise(r=>setTimeout(r,20)); assert.equal(typeof releaseAdd,'function');
rd.getElementById('logout').click(); await new Promise(r=>setTimeout(r,30));
await submit('A'.repeat(43));
releaseAdd(); await new Promise(r=>setTimeout(r,40));
assert.equal(rd.getElementById('userName').textContent,'alice');
assert.doesNotMatch(rd.getElementById('message').textContent,/Đã thêm|added/i);
await race.happyDOM.abort();
console.log('Cloudflare UI session race regression passed');
// Out-of-order manual sign-ins must not combine one user's identity with
// another user's connections, and a stale rejection must not clear the winner.
const signinRace=new Window({url:'https://worker.test/'});signinRace.document.write(html);
let releaseMe;
signinRace.fetch=async(path,options={})=>{
  const auth=options.headers?.get('authorization');
  if(path==='/v2/me'){
    if(auth==='Bearer '+ 'A'.repeat(43)) return new Promise(resolve=>{releaseMe=()=>resolve(Response.json({id:'alice'}));});
    return auth ? Response.json({id:'bob'}) : new Response(null,{status:401});
  }
  if(path==='/v2/connections')return Response.json({connections:[{id:'BOB_CONNECTION'}],nextCursor:null});
  if(path==='/v2/dropbox/connections')return Response.json({connections:[]});
  throw Error('unexpected '+path);
};
signinRace.eval(script);await new Promise(r=>setTimeout(r,20));
const sd=signinRace.document;
for (const value of ['A'.repeat(43),'B'.repeat(43)]) {
  sd.getElementById('session').value=value;
  sd.getElementById('sessionForm').dispatchEvent(new signinRace.Event('submit',{bubbles:true,cancelable:true}));
  await new Promise(r=>setTimeout(r,30));
}
assert.equal(sd.getElementById('userName').textContent,'bob');
assert.equal(typeof releaseMe,'function'); releaseMe(); await new Promise(r=>setTimeout(r,40));
assert.equal(sd.getElementById('userName').textContent,'bob');
assert.match(sd.getElementById('connectionList').textContent,/BOB_CONNECTION/);
await signinRace.happyDOM.abort();
console.log('Cloudflare overlapping sign-in regression passed');
// A file stream that completes after sign-out must not trigger a download in
// the next session. The provider request itself may already have been sent.
const downloadRace=new Window({url:'https://worker.test/'});downloadRace.document.write(html);
let releaseDownload, objectUrls=0;
downloadRace.URL.createObjectURL=()=>{objectUrls++;return 'blob:test';};
downloadRace.URL.revokeObjectURL=()=>{};
downloadRace.fetch=async(path,options={})=>{
  if(path==='/v2/me')return options.headers?.get('authorization') ? Response.json({id:'alice'}) : new Response(null,{status:401});
  if(path==='/v2/connections')return Response.json({connections:[{id:'CONNECTION'}],nextCursor:null});
  if(path==='/v2/dropbox/connections')return Response.json({connections:[]});
  if(String(path).startsWith('/v2/google-drive/files'))return Response.json({files:[{id:'fileid',name:'private.txt',mimeType:'text/plain',size:6}],nextPageToken:null});
  if(String(path).startsWith('/v2/google-drive/file?'))return new Promise(resolve=>{releaseDownload=()=>resolve(new Response('secret'));});
  if(path==='/v2/logout')return Response.json({ok:true});
  throw Error('unexpected '+path);
};
downloadRace.eval(script);await new Promise(r=>setTimeout(r,20));
const dd=downloadRace.document;dd.getElementById('session').value='A'.repeat(43);
dd.getElementById('sessionForm').dispatchEvent(new downloadRace.Event('submit',{bubbles:true,cancelable:true}));
await new Promise(r=>setTimeout(r,40));dd.querySelector('.connection').click();await new Promise(r=>setTimeout(r,40));
dd.querySelector('.file-action').click();await new Promise(r=>setTimeout(r,20));assert.equal(typeof releaseDownload,'function');
dd.getElementById('logout').click();await new Promise(r=>setTimeout(r,30));releaseDownload();await new Promise(r=>setTimeout(r,50));
assert.equal(objectUrls,0);assert.equal(dd.getElementById('workspace').hidden,true);
await downloadRace.happyDOM.abort();
console.log('Cloudflare stale download regression passed');
