import Phaser from 'phaser';
import {LEVELS} from './levels.mjs';
import {initial,transition} from './rules.mjs';
import './style.css';
let state=initial(LEVELS[0]);const map=LEVELS[0];let scene;
class Starter extends Phaser.Scene{
 create(){scene=this;this.paint();this.input.keyboard.addCapture(['UP','DOWN','LEFT','RIGHT','SPACE']);this.input.keyboard.on('keydown',e=>{if(e.repeat)return;const a={ArrowUp:'U',ArrowDown:'D',ArrowLeft:'L',ArrowRight:'R',' ':'.'}[e.key];if(a){e.preventDefault();perform(a)}});}
 paint(){this.children.removeAll(true);const g=this.add.graphics(),s=65,ox=(880-map.rows[0].length*s)/2,oy=(650-map.rows.length*s)/2;g.fillStyle(0x0b3443);g.fillRect(0,0,880,650);for(let y=0;y<map.rows.length;y++)for(let x=0;x<map.rows[y].length;x++){let t=map.rows[y][x];g.fillStyle(t==='#'?0x204b58:0xa9b99b);g.fillRoundedRect(ox+x*s+3,oy+y*s+3,s-6,s-6,8);if(t!=='.'&&t!=='#')this.add.text(ox+x*s+s/2,oy+y*s+s/2,t,{fontSize:'27px',color:'#173744'}).setOrigin(.5)}g.fillStyle(0xefcd78);g.fillCircle(ox+state.x*s+s/2,oy+state.y*s+s/2,17)}
}
new Phaser.Game({type:Phaser.CANVAS,width:880,height:650,parent:'stage',scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},scene:Starter});
function perform(action){if(!scene)return;let r=transition(map,state,action);state=r.state;document.querySelector('#status').textContent=r.reason;scene.paint();}
for(const b of document.querySelectorAll('[data-action]'))b.addEventListener('click',()=>perform(b.dataset.action));
