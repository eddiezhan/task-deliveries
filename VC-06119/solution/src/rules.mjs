import {LEVELS} from './levels.mjs';
export const DIRS=Object.freeze({U:[0,-1],D:[0,1],L:[-1,0],R:[1,0],'.':[0,0]});
export const copy=s=>({...s});
export function makeLevel(level){const r=level.rows; const width=r[0].length; if(!r.every(x=>x.length===width && /^[#.SAEBHL]+$/.test(x)))throw Error('Invalid grid'); const start=[]; let counts={S:0,E:0,A:0,B:0};for(let y=0;y<r.length;y++)for(let x=0;x<width;x++){let k=r[y][x];if(k in counts)counts[k]++;if(k==='S')start.push(x,y)} if(!Object.values(counts).every(n=>n===1))throw Error('One S/E/A/B required');return {...level, width,height:r.length,start};}
export const stages=LEVELS.map(makeLevel);
export function initial(level){return {x:level.start[0],y:level.start[1],tide:level.initialTide,mask:0,steps:0,won:false}}
export function transition(level,s,key,{bothBridgesOpen=false,lowBridgeOpen=false}={}){
 if(s.won)return {state:s,accepted:false,reason:'已回港'};
 let d=DIRS[key];if(!d)return {state:s,accepted:false,reason:'无效操作'};
 let x=s.x+d[0],y=s.y+d[1],tile=level.rows[y]?.[x]??'#';if(key!=='.'){
 if(tile==='#')return {state:s,accepted:false,reason:'栈道中断'};
 if(!bothBridgesOpen&&((tile==='H'&&s.tide!==1)||(tile==='L'&&s.tide!==0&&!lowBridgeOpen)))return {state:s,accepted:false,reason:tile==='H'?'高潮桥尚未开启':'低潮桥尚未开启'};
 if(tile==='E'&&s.mask!==3)return {state:s,accepted:false,reason:'先点亮两座信标'};
 }
 let mask=s.mask|(tile==='A'?1:tile==='B'?2:0);
 const next={x,y,tide:s.tide^1,mask,steps:s.steps+1,won:tile==='E'&&mask===3&&key!=='.'};
 return {state:next,accepted:true,reason:next.won?'安全回港':mask!==s.mask?'信标点亮':key==='.'?'等待一拍':'巡灯前进'};
}
export class Campaign{
 constructor(){this.index=0;this.completed=[];this.reset();}
 get level(){return stages[this.index]}
 reset(){this.state=initial(this.level);this.history=[];this.message='两座信标等待巡灯';return this.state}
 act(key){let old=this.state,r=transition(this.level,old,key);if(r.accepted){this.history.push(copy(old));this.state=r.state}this.message=r.reason;return r}
 undo(){if(!this.history.length){this.message='没有可撤销的行动';return false}this.state=this.history.pop();this.message='已撤销上一拍';return true}
 next(){if(!this.state.won||this.index>=stages.length-1)return false;this.completed.push(this.state.steps);this.index++;this.reset();return true}
 get finished(){return this.index===stages.length-1&&this.state.won}
 get total(){return this.completed.reduce((a,b)=>a+b,0)+this.state.steps}
 restart(){this.index=0;this.completed=[];this.reset()}
}
export function solve(level,{wait=true,lowBridgeOpen=false,bothBridgesOpen=false}={}){
 const s=initial(level),q=[[s,'']],seen=new Set([keyOf(s)]);
 for(let i=0;i<q.length;i++){const [a,path]=q[i];if(a.won)return path;for(const k of (wait?'UDLR.':'UDLR')){const r=transition(level,a,k,{lowBridgeOpen,bothBridgesOpen});const id=keyOf(r.state);if(r.accepted&&!seen.has(id)){seen.add(id);q.push([r.state,path+k]);}}}return null;
}
function keyOf(s){return [s.x,s.y,s.tide,s.mask,s.won].join(',')}
