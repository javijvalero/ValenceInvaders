import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {signed,poolFor,choose,weightFor,loadProgress,updateStat,roundQueue,tapState} from '../src/core.js';
const data=JSON.parse(fs.readFileSync(new URL('../data/chemistry.json',import.meta.url)));
test('16 niveles configurados y supervivencia acumulativa',()=>{assert.equal(data.levels.length,16);assert.equal(poolFor(data,1).length,8);assert.equal(poolFor(data,11).length,40);assert.equal(poolFor(data,17).length,data.elements.length);for(const l of data.levels)for(const id of l.elements)assert.ok(data.elements.some(e=>e.id===id));for(const e of data.elements){assert.ok(e.states.length);assert.equal(e.states.length,new Set(e.states).size);}});
test('repaso favorece errores y selecciona extremos válidos',()=>{assert.ok(weightFor({right:0,wrong:4})>weightFor({right:20,wrong:0}));const p=poolFor(data,1);assert.equal(choose(p,{},()=>0),p[0]);assert.equal(choose(p,{},()=>.999999),p.at(-1));});
test('persistencia tolera datos ausentes o corruptos',()=>{for(const value of [null,'bad','{}'])assert.equal(loadProgress({getItem:()=>value}).unlocked,1);assert.equal(loadProgress({getItem:()=>'{"unlocked":999}'}).unlocked,17);});
test('estadísticas acumulan aciertos, errores y tiempo',()=>{const s={};updateStat(s,'Fe',false,2);updateStat(s,'Fe',true,3);assert.deepEqual(s.Fe,{right:1,wrong:1,totalTime:5});});
test('cada nivel garantiza elementos de todas las etapas anteriores y todos los nuevos',()=>{
  for(let level=1;level<=16;level++)for(const r of [0,.5,.9999]){
    const queue=roundQueue(data,level,{},()=>r);
    const ids=queue.map(e=>e.id);
    for(const group of data.levels.slice(0,level-1))if(group.elements.length)assert.ok(group.elements.some(id=>ids.includes(id)),`Nivel ${level} omite ${group.id}`);
    for(const id of data.levels[level-1].elements)assert.ok(ids.includes(id));
    assert.equal(new Set(ids).size,ids.length);
  }
});

test('las dos tablas de clase coinciden exactamente con ESO',()=>{
  const table=[
    ['Li Na K Rb Cs Ag',[1]],['Be Mg Ca Sr Ba Zn Cd',[2]],['Al B',[3]],
    ['Cu Hg',[1,2]],['Au',[1,3]],['Cr Mn Fe Co Ni',[2,3]],['Sn Pb Pt',[2,4]],
    ['H',[-1,0,1]],['O',[-2,0]],['F',[-1]],['Cl Br I',[-1,1,3,5,7]],
    ['Se Te S Po',[-2,2,4,6]],['N P',[-3,3,5]],['C Si',[-4,2,4]]
  ];
  assert.deepEqual(Object.fromEntries(poolFor(data,11).map(e=>[e.symbol,e.states])),
    Object.fromEntries(table.flatMap(([ids,states])=>ids.split(' ').map(id=>[id,states]))));
  assert.equal(signed(0),'0');
});
test('cada ficha se completa en cualquier orden, sin contar dobles toques',()=>{
  for(const {states} of data.elements){
    const hits=[];
    for(const n of [...states].reverse()){
      assert.equal(tapState(states,hits,99),'wrong');
      assert.equal(tapState(states,hits,n),hits.length===states.length-1?'complete':'partial');
      hits.push(n);
      assert.equal(tapState(states,hits,n),'repeat');
    }
  }
});
