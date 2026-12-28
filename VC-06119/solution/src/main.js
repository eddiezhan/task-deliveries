import Phaser from 'phaser';
import './style.css';
import {Campaign,stages} from './rules.mjs';
const c=new Campaign(), $=id=>document.getElementById(id);let scene;
const colors={deep:0x0c3543,water:0x1a5261,foam:0x73b2aa,sand:0xa9b99b,edge:0x687d71,dark:0x2c4947,wood:0xd5c6a1,gold:0xffda79,light:0xe9f6d7,high:0xe6a965,low:0x84d8d3};
function drawTile(g,t,x,y,w,phase,lit,ready){
 const a=w*.07,b=w*.87;
 if(t==='#'){g.fillStyle(colors.deep);g.fillRoundedRect(x+a,y+a,b,b,w*.08);g.lineStyle(1,0x367481,.45);g.beginPath();g.moveTo(x+w*.22,y+w*.35);g.lineTo(x+w*.56,y+w*.35);g.moveTo(x+w*.42,y+w*.67);g.lineTo(x+w*.79,y+w*.67);g.strokePath();return}
 const bridge=t==='H'||t==='L',open=!bridge||((t==='H')===Boolean(phase));
 g.fillStyle(0x061e2a,.8);g.fillRoundedRect(x+a,y+a+5,b,b,w*.13);
 g.fillStyle(bridge?(open?0x526b5c:0x293f45):colors.edge);g.fillRoundedRect(x+a,y+a,b,b,w*.13);
 g.fillStyle(bridge?(open?0xc9c0a1:0x335461):colors.sand);g.fillRoundedRect(x+a+2,y+a+2,b-4,b-5,w*.11);
 if(!bridge){g.lineStyle(1,0x647b70,.25);for(let i=1;i<3;i++){g.beginPath();g.moveTo(x+w*.14,y+w*(.16+i*.23));g.lineTo(x+w*.86,y+w*(.16+i*.23));g.strokePath()}}
 if(bridge){const c=t==='H'?colors.high:colors.low;g.lineStyle(w*.045,c,open?1:.55);for(let i=0;i<4;i++){g.beginPath();let yy=y+w*(.24+i*.16);if(t==='H'){g.moveTo(x+w*.18,yy);g.lineTo(x+w*.82,yy-w*.07)}else{g.moveTo(x+w*.18,yy);g.lineTo(x+w*.82,yy)}g.strokePath()}g.fillStyle(0x0c2e37,.91);g.fillRoundedRect(x+w*.35,y+w*.3,w*.3,w*.4,5);g.lineStyle(3,c,1);g.strokeRoundedRect(x+w*.35,y+w*.3,w*.3,w*.4,5);if(open){g.beginPath();g.moveTo(x+w*.4,y+w*.5);g.lineTo(x+w*.48,y+w*.59);g.lineTo(x+w*.61,y+w*.41);g.strokePath()}else{g.beginPath();g.moveTo(x+w*.42,y+w*.42);g.lineTo(x+w*.58,y+w*.58);g.moveTo(x+w*.58,y+w*.42);g.lineTo(x+w*.42,y+w*.58);g.strokePath()}}
 if(t==='A'||t==='B'){let cx=x+w/2,cy=y+w/2;if(lit){g.fillStyle(colors.gold,.19);g.fillCircle(cx,cy,w*.42);g.fillStyle(colors.gold,.35);g.fillCircle(cx,cy,w*.33)}g.fillStyle(0x344b46);g.fillRoundedRect(cx-w*.21,cy+w*.09,w*.42,w*.2,4);g.fillStyle(lit?colors.gold:0x557478);g.fillRoundedRect(cx-w*.14,cy-w*.23,w*.28,w*.34,4);g.lineStyle(2,0x344b46);g.strokeRoundedRect(cx-w*.14,cy-w*.23,w*.28,w*.34,4);g.fillStyle(lit?0xecebc0:0x405e62);g.fillTriangle(cx-w*.2,cy-w*.23,cx+w*.2,cy-w*.23,cx,cy-w*.36);if(lit){g.lineStyle(2,colors.gold);g.strokeCircle(cx,cy-w*.09,w*.27)}}
 if(t==='S'){g.lineStyle(2,0xeff1d3,.9);g.strokeCircle(x+w/2,y+w/2,w*.23);g.fillStyle(0x486a60);g.fillCircle(x+w/2,y+w/2,w*.08)}
 if(t==='E'){g.fillStyle(ready?0x337d75:0x526561);g.fillRoundedRect(x+w*.18,y+w*.19,w*.64,w*.62,w*.08);g.lineStyle(2,ready?0x9fe4d3:0xa4b0a4);g.strokeRoundedRect(x+w*.18,y+w*.19,w*.64,w*.62,w*.08);g.fillStyle(ready?0xe2f5dc:0xa7b6aa);g.fillTriangle(x+w*.25,y+w*.4,x+w*.75,y+w*.4,x+w*.5,y+w*.22);g.fillRect(x+w*.33,y+w*.42,w*.34,w*.27)}
}
class Harbor extends Phaser.Scene{
 constructor(){super('Harbor');}
 create(){scene=this;this.g=this.add.graphics();this.labels=[];window.addEventListener('keydown',e=>{if(e.repeat||e.altKey||e.metaKey||e.ctrlKey)return;if(['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName)||document.activeElement?.tagName==='BUTTON'&&e.key==='Enter')return;const k={ArrowUp:'U',ArrowDown:'D',ArrowLeft:'L',ArrowRight:'R',' ':'.',z:'undo',Z:'undo',r:'reset',R:'reset',Enter:'next'}[e.key];if(k){e.preventDefault();perform(k)}});draw();}
 paint(){let g=this.g;g.clear();for(const l of this.labels)l.destroy();this.labels=[];const l=c.level,s=c.state;
 g.fillStyle(0x0c3543);g.fillRect(0,0,880,650);g.lineStyle(1,0x4e8590,.14);for(let i=0;i<20;i++){let y=17+i*34;g.beginPath();for(let x=0;x<=880;x+=22){const yy=y+Math.sin(x*.018+i)*4;if(x===0)g.moveTo(x,yy);else g.lineTo(x,yy)}g.strokePath()}
 const cell=Math.floor(Math.min(750/l.width,525/l.height)),gx=(880-cell*l.width)/2,gy=(650-cell*l.height)/2;
 g.fillStyle(0x071e2a,.5);g.fillRoundedRect(gx-10,gy-8,cell*l.width+20,cell*l.height+19,15);
 g.lineStyle(1,0x6e9f9b,.65);g.strokeRoundedRect(gx-10,gy-8,cell*l.width+20,cell*l.height+16,15);
 for(let y=0;y<l.height;y++)for(let x=0;x<l.width;x++){let t=l.rows[y][x];drawTile(g,t,gx+x*cell,gy+y*cell,cell,s.tide,t==='A'?s.mask&1:t==='B'?s.mask&2:false,s.mask===3);if('ABHLE'.includes(t)){const lab=t==='E'?'港':t;this.labels.push(this.add.text(gx+x*cell+cell*.77,gy+y*cell+cell*.16,lab,{fontFamily:'sans-serif',fontSize:Math.max(12,cell*.19)+'px',color:'#f0edd4',backgroundColor:'#173a41',padding:{x:3,y:1}}).setOrigin(.5))}}
 // Chart ornament: four corner coordinate labels and a compass.
 const label=(x,y,v,f=14,col='#b8d9d6')=>this.labels.push(this.add.text(x,y,v,{fontFamily:'monospace',fontSize:f+'px',color:col}).setOrigin(.5));
 label(35,29,'N',15);g.lineStyle(2,0xa6c2b9,.8);g.strokeCircle(35,63,20);g.fillStyle(0xeeda8e);g.fillTriangle(35,44,27,70,35,64);g.fillStyle(0x6ca0a2);g.fillTriangle(35,82,43,56,35,65);label(880-55,620,'CST / 01',11);label(75,620,'HARBOUR MAP',11);
 // The keeper: hand-drawn coat, cap, lantern, directionless standing silhouette.
 const px=gx+s.x*cell+cell/2,py=gy+s.y*cell+cell/2;g.fillStyle(0x063540,.32);g.fillEllipse(px,py+cell*.25,cell*.68,cell*.24);g.lineStyle(3,0xfff1b1,.85);g.strokeCircle(px,py,cell*.42);
 g.fillStyle(0x173744);g.fillRoundedRect(px-cell*.16,py-cell*.05,cell*.32,cell*.43,cell*.08);g.fillStyle(0xe9bc73);g.fillRoundedRect(px-cell*.18,py-cell*.17,cell*.36,cell*.37,cell*.08);g.fillStyle(0xeedbb5);g.fillCircle(px,py-cell*.21,cell*.144);g.fillStyle(0x20434c);g.fillRoundedRect(px-cell*.18,py-cell*.37,cell*.36,cell*.16,cell*.045);g.fillRect(px-cell*.21,py-cell*.25,cell*.42,cell*.07);g.fillStyle(0x3d5552);g.fillRoundedRect(px+cell*.16,py+cell*.03,cell*.22,cell*.29,4);g.fillStyle(colors.gold);g.fillRoundedRect(px+cell*.20,py+cell*.09,cell*.14,cell*.17,3);g.lineStyle(2,0xe8d197);g.strokeRoundedRect(px+cell*.19,py+cell*.0,cell*.16,cell*.12,3);
 if(s.won){g.lineStyle(3,0xf4d17e,.9);g.strokeCircle(px,py,cell*.47)}
 }
}
const game=new Phaser.Game({type:Phaser.CANVAS,width:880,height:650,parent:'board',backgroundColor:'#0c3543',pixelArt:false,antialias:true,scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},scene:Harbor,render:{transparent:false}});
function draw(blocked=false){if(!scene)return;const s=c.state,l=c.level;scene.paint();$('chapter-caption').textContent=String(l.id).padStart(2,'0')+' / '+l.subtitle;$('level-title').textContent=l.name;$('step-count').textContent=s.steps+' 步';$('tide-now').textContent=s.tide?'高潮':'低潮';$('tide-next').textContent='下一拍：'+(s.tide?'低潮':'高潮');$('tide-panel').classList.toggle('high',!!s.tide);
 for(const [id,mask] of [['beacon-a',1],['beacon-b',2]]){$(id).classList.toggle('lit',!!(s.mask&mask));$(id).querySelector('small').textContent=s.mask&mask?'已点亮':'未点亮';$(id).querySelector('.lamp').textContent=s.mask&mask?'◆':'◇'}
 $('feedback').textContent=c.message;$('feedback').classList.toggle('blocked',blocked);$('hint').textContent=l.hint;$('undo').disabled=!c.history.length;$('reset').disabled=false;for(const b of document.querySelectorAll('[data-action]'))b.disabled=s.won;$('board').setAttribute('aria-label',`第${l.id}关 ${l.name}，坐标列${s.x+1} 行${s.y+1}，${s.tide?'高潮':'低潮'}，信标 ${s.mask&1?'A 亮':'A 灭'} ${s.mask&2?'B 亮':'B 灭'}，${s.steps} 步`);
 $('chapters').replaceChildren(...stages.map((a,i)=>{const p=document.createElement('span');p.className=i===c.index?'current':i<c.index?'done':'';const b=document.createElement('b');b.textContent=i<c.index?'✓':String(a.id).padStart(2,'0');p.append(b,a.name);if(i===c.index)p.setAttribute('aria-current','step');return p}));
 $('result').hidden=!s.won;if(s.won){$('result-kicker').textContent=c.finished?'三关航程完成':'本段航程完成';$('result-title').textContent=c.finished?'所有信标已亮，安全回港！':'安全回港 · '+s.steps+' 步';$('result-copy').textContent=c.finished?`三关用步 ${[...c.completed,s.steps].join(' / ')}，总计 ${c.total} 步。`:'下一航段将考验新的潮桥规则。';$('advance').textContent=c.finished?'再玩一次 ↻':'下一航段 →'}
 // Read-only DOM telemetry for accessible state / reproducible testing. No hidden controls.
 Object.assign($('board').dataset,{level:l.id,x:s.x,y:s.y,tide:s.tide,mask:s.mask,steps:s.steps,won:s.won});
}
function perform(k){if(!scene)return;let blocked=false;if(k==='undo'){c.undo()}else if(k==='reset'){c.reset()}else if(k==='next'){if(!c.state.won)return;if(c.finished)c.restart();else c.next()}else{const r=c.act(k);blocked=!r.accepted}draw(blocked)}
for(const b of document.querySelectorAll('[data-action]'))b.addEventListener('click',()=>perform(b.dataset.action));$('undo').onclick=()=>perform('undo');$('reset').onclick=()=>perform('reset');$('advance').onclick=()=>perform('next');
