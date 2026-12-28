import fs from 'node:fs';
import {stages,initial,transition,solve} from '../src/rules.mjs';
const trace=stages.map(l=>{let s=initial(l),p=solve(l);const steps=[{action:'START',...s}];for(const k of p){s=transition(l,s,k).state;steps.push({action:k,...s});}return {level:l.id,path:p,steps}});
console.log(JSON.stringify(trace,null,2));
