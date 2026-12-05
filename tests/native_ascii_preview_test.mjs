import assert from 'node:assert/strict';
import {createDemoServer} from '../tools/native-ascii-preview.mjs';
const server=createDemoServer();await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
try{
 const origin=`http://127.0.0.1:${server.address().port}`;
 const home=await fetch(origin+'/?design=ascii');assert.equal(home.status,200);assert.match(await home.text(),/MOCK PREVIEW.*NO REAL STORAGE/);assert.match(home.headers.get('content-security-policy'),/connect-src 'self'/);
 for(const path of ['/app.js','/styles.css'])assert.equal((await fetch(origin+path)).status,200);
 const data=await (await fetch(origin+'/api/fs/list',{method:'POST'})).json();assert.equal(data.data.write,false);assert.equal(data.data.content[0].name,'example-only.txt');
 for(const path of ['/api/fs/put','/api/admin/storage/create','/api/auth/login'])assert.equal((await fetch(origin+path,{method:'POST',body:'private data'})).status,403);
 assert.equal((await fetch(origin+'/../../README.md')).status,404);
 assert.match(await (await fetch(origin+'/d/example-only.txt')).text(),/No real storage/);
 console.log('Native mock preview: explicit notice, read-only mock API and static allowlist passed');
}finally{await new Promise(resolve=>server.close(resolve));}
