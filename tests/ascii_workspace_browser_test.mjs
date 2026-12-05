// Real Chromium smoke test; requires CHROME_PATH (or Google Chrome on PATH).
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile, mkdir} from 'node:fs/promises';
import {resolve, extname} from 'node:path';
import {chromium} from 'playwright-core';
const root=resolve('experiments/ascii-workspace');
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.jpg':'image/jpeg','.svg':'image/svg+xml'};
const server=createServer(async(req,res)=>{
  try {
    const path=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
    const file=resolve(root,'.'+(path==='/'?'/index.html':path));
    if(!file.startsWith(root+'/'))throw Error('invalid path');
    const data=await readFile(file);res.writeHead(200,{'content-type':types[extname(file)]||'application/octet-stream','x-content-type-options':'nosniff'});res.end(data);
  } catch {res.writeHead(404);res.end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const origin=`http://127.0.0.1:${server.address().port}`;
let browser;
try {
  browser=await chromium.launch({executablePath:process.env.CHROME_PATH || '/usr/bin/google-chrome',headless:true,args:['--no-sandbox','--enable-unsafe-webgpu','--use-angle=swiftshader']});
  const context=await browser.newContext({viewport:{width:1440,height:1000},deviceScaleFactor:1,reducedMotion:'reduce',acceptDownloads:true});
  const page=await context.newPage(),errors=[],outside=[];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('request',request=>{if(!request.url().startsWith(origin+'/')&&!request.url().startsWith('blob:'))outside.push(request.url());});
  await page.goto(origin+'/',{waitUntil:'networkidle'});
  await page.addScriptTag({path:resolve('node_modules/axe-core/axe.min.js')});
  async function accessibility(label) {
    const result=await page.evaluate(()=>window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}}));
    const summary=result.violations.map(v=>({id:v.id,nodes:v.nodes.slice(0,8).map(n=>({target:n.target,summary:n.failureSummary}))}));
    assert.deepEqual(summary,[],`${label} automated accessibility violations: ${JSON.stringify(summary)}`);
  }
  await accessibility('desktop dark');
  await page.getByRole('button',{name:'Enable WebGPU effect'}).click();assert.match(await page.locator('#gpuStatus').textContent(),/reduced motion/);assert.equal(await page.locator('#gpuCanvas').isHidden(),true);
  assert.equal(await page.locator('.file-row').count(),12);
  assert.equal(await page.locator('.reference-card').count(),4);
  for(let i=0;i<4;i++)assert.ok((await page.locator('#reference-'+i).textContent()).length>500);
  assert.equal(await page.locator('.hero').getAttribute('data-art'),'ascii');
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,'desktop overflow');
  await mkdir('test-results/ascii-workspace',{recursive:true});
  await page.screenshot({path:'test-results/ascii-workspace/desktop.png',fullPage:true});
  await page.getByRole('button',{name:'View artwork'}).click();assert.equal(await page.locator('.hero').getAttribute('data-art'),'image');
  await page.getByRole('button',{name:'Switch to Vietnamese'}).click();assert.equal(await page.locator('html').getAttribute('lang'),'vi');
  await page.getByRole('button',{name:'Chuyển sang giao diện sáng'}).click();assert.equal(await page.locator('html').getAttribute('data-theme'),'light');
  await page.locator('#search').fill('quiet');assert.equal(await page.locator('.file-row').count(),1);await page.locator('#search').fill('');
  await page.evaluate(()=>{const original=window.createImageBitmap;window.__decodeCalls=0;window.createImageBitmap=(...args)=>{window.__decodeCalls++;return original(...args);};});
  await page.locator('#imageInput').setInputFiles(root+'/assets/deep-current.jpg');
  await page.waitForFunction(()=>!document.querySelector('#copy').disabled);
  const first=await page.locator('#output').textContent();assert.ok(first.length>100);
  await page.locator('#artMode').selectOption('glow');assert.notEqual(await page.locator('#output').textContent(),first);
  await page.locator('#background').selectOption('dark');await page.locator('#columns').fill('40');
  const beforeAspect=await page.locator('#output').textContent();await page.locator('#cellAspect').fill('80');assert.equal(await page.locator('#cellAspectValue').textContent(),'80%');assert.ok((await page.locator('#output').textContent()).split('\n').length>beforeAspect.split('\n').length);
  assert.ok((await page.locator('#output').textContent()).split('\n').every(line=>line.length<=40));
  await page.locator('#invert').check();const inverted=await page.locator('#output').textContent();assert.ok(inverted.length>0);
  const [download]=await Promise.all([page.waitForEvent('download'),page.locator('#download').click()]);
  assert.equal(download.suggestedFilename(),'kova-ascii.txt');
  const downloaded=await readFile(await download.path(),'utf8');assert.equal(downloaded,inverted+'\n');
  await page.locator('#clear').click();assert.equal(await page.locator('#output').textContent(),'');assert.equal(await page.locator('#copy').isDisabled(),true);
  // Decode actual local PNG, GIF and (when supported by Chrome) WebP bytes.
  const generated=await page.evaluate(()=>{const c=document.createElement('canvas');c.width=4;c.height=4;const x=c.getContext('2d');x.fillStyle='#357fbb';x.fillRect(0,0,4,4);return {png:c.toDataURL('image/png'),webp:c.toDataURL('image/webp')};});
  const gif=Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7','base64');
  const cases=[['image/png','image.png',Buffer.from(generated.png.split(',')[1],'base64')],['image/gif','image.gif',gif]];
  if(generated.webp.startsWith('data:image/webp'))cases.push(['image/webp','image.webp',Buffer.from(generated.webp.split(',')[1],'base64')]);
  for(const [mimeType,name,buffer] of cases){await page.locator('#imageInput').setInputFiles({name,mimeType,buffer});await page.waitForFunction(()=>!document.querySelector('#copy').disabled);assert.ok((await page.locator('#output').textContent()).length>0);await page.locator('#clear').click();}
  const before=await page.evaluate(()=>window.__decodeCalls);
  await page.locator('#imageInput').setInputFiles({name:'fake.png',mimeType:'image/png',buffer:Buffer.from('not png')});
  await page.waitForFunction(()=>/Không đọc/.test(document.querySelector('#studioStatus').textContent));
  assert.equal(await page.evaluate(()=>window.__decodeCalls),before,'malformed image must not reach decoder');
  await page.locator('#imageInput').setInputFiles({name:'not-an-image.txt',mimeType:'text/plain',buffer:Buffer.from('not an image')});
  assert.equal(await page.locator('#copy').isDisabled(),true);assert.match(await page.locator('#studioStatus').textContent(),/Không đọc/);
  await page.setViewportSize({width:375,height:812});
  await page.screenshot({path:'test-results/ascii-workspace/mobile.png',fullPage:true});
  await accessibility('mobile light');
  const overflow=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,offenders:[...document.querySelectorAll('body *')].filter(el=>{const r=el.getBoundingClientRect();return r.right>innerWidth+1 && getComputedStyle(el).position!=='absolute';}).slice(0,12).map(el=>`${el.tagName.toLowerCase()}.${el.className} right=${Math.round(el.getBoundingClientRect().right)}`)}));
  assert.ok(overflow.scroll<=overflow.width,`mobile overflow: ${JSON.stringify(overflow)}`);
  assert.deepEqual(errors,[],'browser errors');assert.deepEqual(outside,[],'unexpected external requests');
  console.log('Real Chromium: desktop/mobile, image decoding, ASCII modes, download, EN/VI and theme passed.');
  await context.close();
  // Exercise the real capability path if the runner has a usable GPU; otherwise
  // explicitly verify that enabling the effect falls back cleanly.
  const gpuContext=await browser.newContext({viewport:{width:900,height:700},reducedMotion:'no-preference'});
  const gpuPage=await gpuContext.newPage(),gpuErrors=[],gpuConsole=[];gpuPage.on('pageerror',error=>gpuErrors.push(error.message));gpuPage.on('console',message=>{if(message.type()==='warning'||message.type()==='error')gpuConsole.push(message.text());});
  await gpuPage.goto(origin+'/',{waitUntil:'networkidle'});
  await gpuPage.locator('#gpuToggle').click();
  await gpuPage.waitForFunction(()=>/enabled|unavailable/i.test(document.querySelector('#gpuStatus').textContent),null,{timeout:20000});
  const gpuStatus=await gpuPage.locator('#gpuStatus').textContent();
  if(/enabled/i.test(gpuStatus)){
    await gpuPage.waitForTimeout(350);
    if(await gpuPage.locator('#gpuToggle').getAttribute('aria-pressed')==='true'){
      await gpuPage.locator('#gpuToggle').click();assert.equal(await gpuPage.locator('#gpuCanvas').isHidden(),true);
      console.log('::notice title=ASCII WebGPU smoke::WebGPU initialized and remained active on CI; adapter may be software.');
    }else{
      assert.match(await gpuPage.locator('#gpuStatus').textContent(),/unavailable/i);
      assert.equal(await gpuPage.locator('#gpuCanvas').isHidden(),true);
      assert.ok(gpuConsole.some(message=>message.includes('device lost')),`unexpected GPU failure: ${JSON.stringify(gpuConsole)}`);
      console.log('::notice title=ASCII WebGPU smoke::CI device was lost after initialization; static fallback verified, rendering unverified.');
    }
  }else {assert.equal(await gpuPage.locator('#gpuCanvas').isHidden(),true);console.log('::notice title=ASCII WebGPU smoke::WebGPU unavailable on CI; static fallback verified, rendering unverified.');}
  assert.deepEqual(gpuErrors,[],'GPU page errors');
  await gpuContext.close();
} catch(error) {
  const message=String(error.stack||error).replace(/%/g,'%25').replace(/\r/g,'%0D').replace(/\n/g,'%0A');
  console.error('::error title=ASCII browser smoke::'+message);
  process.exitCode=1;
} finally {if(browser)await browser.close();await new Promise(resolve=>server.close(resolve));}
