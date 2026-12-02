import {compare} from './compare.js';import assert from 'node:assert/strict';const o=(geometry,props={})=>({geometry,props,entity:'IFCWALL'});const a=new Map([['x',o('a')],['y',o('b')],['z',o('c')],['p',o('d')]]),b=new Map([['x',o('a')],['y',o('e')],['p',o('d',{MMI:350})],['n',o('f')]]);assert.deepEqual(Object.fromEntries(compare(a,b).map(r=>[r.id,r.type])),{x:'same',y:'geometry',z:'removed',p:'properties',n:'added'});console.log('OK');
import {smartCompare} from './smart-matching.js';const obj=(id,x=0)=>({id,entity:'IFCPIPESEGMENT',props:{Name:'Pipe'},geometry:'g',parts:[{positions:[x,0,0,x+1,0,0,x,1,0],indices:[0,1,2]}]});const aa=new Map([['a',obj('a')]]),bb=new Map([['b',obj('b')]]);assert.equal(smartCompare(aa,bb)[0].type,'same');assert.equal(smartCompare(aa,bb)[0].method,'Smart Matching');assert.equal(smartCompare(aa,bb,{method:'guid'}).length,2);const amb=new Map([['b',obj('b')],['c',obj('c')]]);assert.ok(smartCompare(aa,amb).every(r=>r.type==='uncertain'));console.log('Smart matching OK');

const {compareRevisions} = await import('./revisions.js');
const file = (name, content) => new File([content], name);
const dwg = file('ref.dwg', 'AC1032: reference');
const equal = await compareRevisions(dwg, file('new.DWG', 'AC1032: reference'), {});
assert.equal(equal.kind, 'binary');
assert.equal(equal.equal, true);
assert.match(equal.oldHash, /^[a-f0-9]{64}$/);
assert.equal(equal.oldHash, equal.newHash);
assert.equal(equal.oldSize, dwg.size);
assert.equal((await compareRevisions(dwg, file('new.dwg', 'AC1032: different'), {})).equal, false);
await assert.rejects(() => compareRevisions(dwg, file('new.xml', '<r/>'), {}), /samme støttede format/);
const ifcMap = new Map([['a',obj('a')]]);
const ifc = await compareRevisions(file('ref.ifc','a'), file('new.IFC','b'), {readIfc: async () => ifcMap, matchIfc: smartCompare});
assert.equal(ifc.kind, 'ifc');
assert.equal(ifc.rows[0].type, 'same');
console.log('Binary comparison, format validation and IFC dispatch OK');