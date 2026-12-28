import {test} from 'node:test';import assert from 'node:assert/strict';
import {LEVELS} from '../src/levels.mjs';import {initial,ACTIONS} from '../src/rules.mjs';
test('starter material integrity, not game acceptance',()=>{assert.equal(LEVELS.length,3);for(const l of LEVELS){assert(l.rows.every(r=>r.length===l.rows[0].length));for(const t of 'SABE')assert.equal(l.rows.join('').split(t).length-1,1);assert.equal(initial(l).steps,0)}assert.deepEqual(ACTIONS,['U','D','L','R','.']);});
