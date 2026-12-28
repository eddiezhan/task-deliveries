import {chromium} from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';
import {spawn} from 'node:child_process';
import net from 'node:net';
import assert from 'node:assert/strict';
import {stages,solve} from '../src/rules.mjs';
const evidence=path.resolve(process.env.EVIDENCE_DIR||'../evidence');await fs.mkdir(evidence,{recursive:true});
const port=await new Promise((ok,no)=>{const server=net.createServer();server.on('error',no);server.listen(0,'127.0.0.1',()=>{const p=server.address().port;server.close(()=>ok(p))})});
const url='http://127.0.0.1:'+port;const child=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port',String(port),'--strictPort'],{stdio:'ignore'});let browser;
const keys={U:'ArrowUp',D:'ArrowDown',L:'ArrowLeft',R:'ArrowRight','.':'Space'};
const screenshot=(p,n)=>p.screenshot({path:path.join(evidence,n+'.png'),animations:'disabled',fullPage:true});
const state=async p=>p.locator('#board').evaluate(e=>Object.fromEntries(Object.entries(e.dataset).map(([k,v])=>[k,k==='won'?v==='true':Number(v)])));
async function expect(p,partial){let s=await state(p);for(const [k,v]of Object.entries(partial))assert.equal(s[k],v,`${k} expected ${v} actual ${s[k]}`);return s}
async function play(p,seq,touch=false){for(const k of seq){if(touch)await p.locator(`[data-action="${k}"]`).tap();else await p.keyboard.press(keys[k]);}}
async function screen(p,w){const a=await p.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,canvas:!!document.querySelector('#board canvas'),overflow:[...document.querySelectorAll('main button,.tide-panel,.beacons,.map-bottom,.chapter')].filter(x=>x.getBoundingClientRect().right>innerWidth+1||x.getBoundingClientRect().left<-1).map(x=>x.outerHTML.slice(0,100))}));assert.deepEqual(a,{width:w,scroll:w,canvas:true,overflow:[]});console.log('PASS responsive canvas and controls',JSON.stringify(a));}
const errors=[],external=[];
async function open(options){let p=await browser.newPage(options);p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(!r.url().startsWith(url)&&!r.url().startsWith('data:')&&!r.url().startsWith('blob:'))external.push(r.url())});await p.goto(url,{waitUntil:'networkidle'});await p.locator('#board[data-level="1"]').waitFor();return p}
try{
 for(let i=0;i<60;i++){try{if((await fetch(url)).ok)break}catch{}await new Promise(r=>setTimeout(r,100))}
 const chosen=process.env.CHROME_BIN;
 browser=await chromium.launch({headless:true,...(chosen?{executablePath:chosen}:{}),args:['--disable-gpu']});
 console.log('Environment',process.platform,process.arch,process.version,'Chromium',browser.version());
 const p=await open({viewport:{width:1440,height:900},deviceScaleFactor:1});await screen(p,1440);await screenshot(p,'desktop-start');
 const before=await state(p);await p.locator('[data-action="R"]').click();await expect(p,{x:2,y:1,steps:1,tide:1});await p.keyboard.press('Space');await expect(p,{x:2,y:1,steps:2,tide:0});await p.keyboard.press('r');assert.deepEqual(await state(p),before);console.log('PASS mixed pointer/keyboard Space still waits, no duplicate action');await play(p,'LL');assert.deepEqual(await state(p),before);await play(p,'RRR');await expect(p,{mask:1,steps:3});await p.keyboard.press('z');await expect(p,{mask:0,steps:2});await p.keyboard.press('r');assert.deepEqual(await state(p),before);console.log('PASS level 1 keyboard wall, beacon, undo and reset');
 await play(p,solve(stages[0]));await expect(p,{steps:13,mask:3,won:true});await p.locator('#advance').click();await expect(p,{level:2,steps:0,mask:0,won:false});
 await play(p,'RDDLRRD');await expect(p,{x:3,y:4,tide:1,mask:1,steps:7});await play(p,'RR');await expect(p,{x:3,y:4,tide:1,mask:1,steps:7});assert.match(await p.locator('#feedback').innerText(),/低潮桥/);await screenshot(p,'desktop-closed-bridge');
 await p.keyboard.press('Space');await expect(p,{x:3,y:4,tide:0,steps:8});await p.keyboard.press('ArrowRight');await expect(p,{x:4,y:4,tide:1,steps:9});await screenshot(p,'desktop-open-bridge');await p.keyboard.press('z');await expect(p,{x:3,y:4,tide:0,steps:8});await p.keyboard.press('ArrowRight');await play(p,'RURRLLUURR');await expect(p,{level:2,mask:3,steps:19,won:true});await screenshot(p,'desktop-level2-complete');console.log('PASS level 2 fixed 19-turn route, consecutive blocks, wait, bridge, undo and completion');
 await p.locator('#advance').click();await expect(p,{level:3,steps:0,mask:0,won:false});await play(p,solve(stages[2]));await expect(p,{level:3,steps:20,mask:3,won:true});assert.match(await p.locator('#result-copy').innerText(),/13 \/ 19 \/ 20.*52/);await screenshot(p,'desktop-finale');await p.locator('#advance').click();await expect(p,{level:1,steps:0,mask:0,won:false});console.log('PASS desktop three levels, exact 52-turn final and replay campaign');
 const m=await open({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});await screen(m,390);await m.screenshot({path:path.join(evidence,'mobile-first-390x844.png')});await play(m,solve(stages[0]),true);await expect(m,{steps:13,won:true});await m.locator('#advance').tap();await play(m,'RDDLRRD',true);await expect(m,{steps:7,tide:1,mask:1});await m.locator('[data-action="."]').tap();await expect(m,{steps:8,tide:0});await screenshot(m,'mobile-wait');await play(m,'RRURRLLUURR',true);await expect(m,{steps:19,won:true});await m.locator('#advance').tap();await screen(m,390);await play(m,solve(stages[2]),true);await expect(m,{steps:20,won:true});assert.match(await m.locator('#result-copy').innerText(),/52/);await screenshot(m,'mobile-finale');console.log('PASS mobile actual touch-tap all 52 turns, wait, all transitions and final');
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log('PASS no page errors or external requests');
}finally{await browser?.close();child.kill();}
