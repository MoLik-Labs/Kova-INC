#!/usr/bin/env node
// Read-only, fictional-data preview of the native UI. Never opens a data folder.
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const root=resolve(fileURLToPath(new URL('../web/',import.meta.url)));
const banner=`<div role="status" style="padding:10px 16px;background:#fff3c4;color:#202820;font:600 13px/1.5 system-ui;text-align:center">MOCK PREVIEW · EXAMPLE DATA · NO REAL STORAGE / BẢN GIẢ LẬP · DỮ LIỆU MẪU · KHÔNG KẾT NỐI LƯU TRỮ — <a href="/?design=ascii" style="text-decoration:underline;color:inherit">ASCII design / Thiết kế ASCII</a></div>`;
const fake={id:1,username:'demo-guest',base_path:'/',role:1,role_ids:[],permission:0,otp:false};
const example={name:'example-only.txt',size:43,is_dir:false,modified:'2026-01-01T00:00:00Z',type:5};
const data={
  '/api/public/settings':{app_name:'Kova — mock',site_title:'Kova — mock',version:'preview',guest_enabled:true},
  '/api/me':fake,
  '/api/fs/list':{content:[example],total:1,write:false,provider:'Mock',readme:''},
  '/api/fs/get':{name:'example-only.txt',type:5,is_dir:false,size:43,raw_url:'/d/example-only.txt'},
  '/api/fs/search':{content:[],total:0},
  '/api/fs/dirs':[]
};
const assetPaths={'/':'index.html','/index.html':'index.html','/app.js':'app.js','/styles.css':'styles.css'};
const headers={'cache-control':'no-store','x-content-type-options':'nosniff','referrer-policy':'no-referrer','content-security-policy':"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'self'"};
export function createDemoServer(){
  return createServer(async(req,res)=>{
    try {
      const url=new URL(req.url,'http://preview.invalid');const path=url.pathname;const method=req.method||'GET';
      // Never consume or retain submitted user data. All mutating API routes fail.
      req.resume();
      if(path==='/ping' && ['GET','HEAD'].includes(method)){res.writeHead(200,{...headers,'content-type':'text/plain; charset=utf-8'});return res.end(method==='HEAD'?undefined:'pong');}
      if(Object.hasOwn(data,path) && ['GET','POST'].includes(method)){res.writeHead(200,{...headers,'content-type':'application/json; charset=utf-8'});return res.end(JSON.stringify({code:200,message:'MOCK PREVIEW',data:data[path]}));}
      if(path.startsWith('/api/')){res.writeHead(403,{...headers,'content-type':'application/json; charset=utf-8'});return res.end(JSON.stringify({code:403,message:'Mock preview is read-only',data:null}));}
      if(path==='/d/example-only.txt' && ['GET','HEAD'].includes(method)){res.writeHead(200,{...headers,'content-type':'text/plain; charset=utf-8'});return res.end(method==='HEAD'?undefined:'Example data only. No real storage is connected.\n');}
      if(!Object.hasOwn(assetPaths,path) || !['GET','HEAD'].includes(method)){res.writeHead(404,headers);return res.end();}
      const filename=assetPaths[path];let body=await readFile(resolve(root,filename),'utf8');
      if(filename==='index.html')body=body.replace('<body>','<body>'+banner);
      const type=filename.endsWith('.html')?'text/html':filename.endsWith('.css')?'text/css':'text/javascript';
      res.writeHead(200,{...headers,'content-type':type+'; charset=utf-8'});return res.end(method==='HEAD'?undefined:body);
    }catch{if(!res.headersSent)res.writeHead(500,headers);res.end('Preview unavailable');}
  });
}
if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const port=Number(process.env.PORT||4174);
  if(!Number.isInteger(port)||port<1||port>65535)throw Error('Invalid PORT');
  createDemoServer().listen(port,'0.0.0.0',()=>console.log(`Read-only mock native UI preview listening on ${port}; all files and accounts are fictional.`));
}
