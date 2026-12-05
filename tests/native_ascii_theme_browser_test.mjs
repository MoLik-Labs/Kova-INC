// Visual smoke for the real native frontend with a strictly local mock API.
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,mkdir} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import {chromium} from 'playwright-core';
const root=resolve('web');
const files=[{name:'example.txt',size:12,is_dir:false,modified:'2026-11-16T00:00:00Z',type:5}];
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8'};
const server=createServer(async(req,res)=>{
  try {
    const path=new URL(req.url,'http://localhost').pathname;
    if(path==='/ping'){res.writeHead(200,{'content-type':'text/plain'});return res.end('pong');}
    if(path.startsWith('/api/')){
      const data=path==='/api/public/settings'?{app_name:'Kova',site_title:'Kova',version:'v4.2.0',guest_enabled:true}:path==='/api/me'?{id:1,username:'admin',base_path:'/',role:2,role_ids:[2],permission:131071,otp:false}:path==='/api/fs/list'?{content:files,total:files.length,write:true,provider:'Local',readme:''}:{};
      res.writeHead(200,{'content-type':'application/json'});return res.end(JSON.stringify({code:200,message:'success',data}));
    }
    const file=resolve(root,'.'+(path==='/'?'/index.html':path));if(!file.startsWith(root+'/'))throw Error('invalid path');
    const data=await readFile(file);res.writeHead(200,{'content-type':types[extname(file)]||'application/octet-stream'});res.end(data);
  }catch{res.writeHead(404);res.end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
let browser;
try{
  const origin=`http://127.0.0.1:${server.address().port}`;
  browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/google-chrome',headless:true,args:['--no-sandbox']});
  const context=await browser.newContext({viewport:{width:1440,height:900},colorScheme:'light',reducedMotion:'reduce'});
  await context.addInitScript(()=>localStorage.setItem('kova.session.v1','test-token'));
  const page=await context.newPage(),errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.goto(origin+'/?design=ascii',{waitUntil:'networkidle'});
  await page.locator('#explorerContent tbody tr').first().waitFor();
  assert.equal(await page.locator('html').getAttribute('data-design'),'ascii');
  assert.equal(await page.locator('#asciiMasthead').isVisible(),true);
  assert.equal(await page.locator('#asciiMasthead').getAttribute('aria-hidden'),'true');
  assert.equal(await page.locator('#asciiMasthead button, #asciiMasthead a, #asciiMasthead input').count(),0);
  assert.ok((await page.locator('#asciiMasthead-art, .ascii-masthead-art').textContent()).includes('#'));
  assert.ok((await page.locator('#explorerContent').textContent()).includes('example.txt'));
  await page.locator('#filterInput').fill('not-found');await page.waitForFunction(()=>document.querySelector('#explorerContent').textContent.includes('No results'));assert.equal(await page.locator('#explorerContent .ascii-state-art').isVisible(),true);assert.equal(await page.locator('#explorerContent .ascii-state-art').getAttribute('aria-hidden'),'true');
  await page.locator('#filterInput').fill('');await page.locator('#explorerContent tbody tr').first().waitFor();
  assert.equal(await page.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--bg').trim()),'#f1f5f4');
  await mkdir('test-results/native-ascii-theme',{recursive:true});
  await page.screenshot({path:'test-results/native-ascii-theme/desktop.png',fullPage:true});
  await page.addScriptTag({path:resolve('node_modules/axe-core/axe.min.js')});
  const accessibility=await page.evaluate(()=>window.axe.run(document.querySelector('#btnDesign'),{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}}));
  assert.deepEqual(accessibility.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.failureSummary)})),[],'design toggle accessibility');
  // Keyboard toggling removes only the temporary query and persists the choice.
  await page.locator('#btnDesign').focus();await page.keyboard.press('Space');
  assert.equal(await page.locator('#btnDesign').getAttribute('aria-pressed'),'false');
  assert.equal(await page.locator('html').getAttribute('data-design'),null);
  assert.equal(await page.locator('#asciiMasthead').isHidden(),true);
  assert.equal(await page.evaluate(()=>document.activeElement.id),'btnDesign');
  assert.equal(new URL(page.url()).searchParams.has('design'),false);
  assert.equal(await page.evaluate(()=>localStorage.getItem('kova.design')),'default');
  await page.reload({waitUntil:'networkidle'});assert.equal(await page.locator('html').getAttribute('data-design'),null);
  await page.locator('#btnDesign').click();assert.equal(await page.evaluate(()=>localStorage.getItem('kova.design')),'ascii');
  await page.reload({waitUntil:'networkidle'});assert.equal(await page.locator('html').getAttribute('data-design'),'ascii');assert.equal(await page.locator('#asciiMasthead').isVisible(),true);
  await page.goto(origin+'/?design=default',{waitUntil:'networkidle'});
  assert.equal(await page.locator('html').getAttribute('data-design'),null);
  assert.equal(await page.evaluate(()=>localStorage.getItem('kova.design')),'ascii');
  await page.goto(origin+'/',{waitUntil:'networkidle'});assert.equal(await page.locator('html').getAttribute('data-design'),'ascii');
  await page.locator('#btnLang').click();assert.equal(await page.locator('html').getAttribute('lang'),'vi');
  assert.match(await page.locator('#btnDesign').getAttribute('aria-label'),/Thiết kế ASCII/);
  // system -> light -> dark; dark token must apply without changing the design.
  await page.locator('#btnTheme').click();await page.locator('#btnTheme').click();
  assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
  assert.equal(await page.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--bg').trim()),'#091720');
  await page.setViewportSize({width:375,height:812});
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,'mobile horizontal overflow');
  await page.locator('#btnMobileNav').click();assert.equal(await page.locator('#btnDesign').isVisible(),true);
  assert.equal(await page.locator('#btnDesign').getAttribute('aria-pressed'),'true');
  await page.screenshot({path:'test-results/native-ascii-theme/mobile.png',fullPage:true});
  await page.setViewportSize({width:320,height:720});
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,'320px horizontal overflow');
  await page.locator('#btnDesign').click();assert.equal(await page.locator('html').getAttribute('data-design'),null);
  await page.reload({waitUntil:'networkidle'});assert.equal(await page.locator('html').getAttribute('data-design'),null);
  assert.deepEqual(errors,[],'native UI page errors');
  await context.close();console.log('Opt-in native ASCII theme: real Chromium, mock explorer, EN/VI, themes and mobile passed.');
}catch(error){const message=String(error.stack||error).replace(/%/g,'%25').replace(/\r/g,'%0D').replace(/\n/g,'%0A');console.error('::error title=Native ASCII theme browser smoke::'+message);process.exitCode=1;}
finally{if(browser)await browser.close();await new Promise(resolve=>server.close(resolve));}
