/** Starter contract, intentionally unimplemented. Do not infer final logic from this stub. */
export const ACTIONS=['U','D','L','R','.'];
export const DIRECTIONS={U:[0,-1],D:[0,1],L:[-1,0],R:[1,0],'.':[0,0]};
export function initial(level){const y=level.rows.findIndex(r=>r.includes('S'));return {x:level.rows[y].indexOf('S'),y,tide:level.initialTide,mask:0,steps:0,won:false};}
export function transition(level,state,action){
 // TODO: use the requirements to implement tile checks, pre-action tide, lights, winning and accepted action count.
 return {state,accepted:false,reason:'待实现：'+action};
}
