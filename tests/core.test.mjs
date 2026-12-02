import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {matches,poolFor,choose,weightFor,loadProgress,updateStat,roundQueue,shotHits} from '../src/core.js';
const data=JSON.parse(fs.readFileSync(new URL('../data/chemistry.json',import.meta.url)));
test('requiere todos los estados, con signo y sin extras',()=>{assert.equal(matches([3,2],[2,3]),true);assert.equal(matches([2],[2,3]),false);assert.equal(matches([-2],[2]),false);assert.equal(matches([2,3,4],[2,3]),false);});
test('16 niveles configurados y supervivencia acumulativa',()=>{assert.equal(data.levels.length,16);assert.equal(poolFor(data,1).length,6);assert.equal(poolFor(data,11).length,34);assert.equal(poolFor(data,17).length,data.elements.length);for(const l of data.levels)for(const id of l.elements)assert.ok(data.elements.some(e=>e.id===id));for(const e of data.elements){assert.ok(e.states.length);assert.equal(e.states.length,new Set(e.states).size);}});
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
test('la bala exige alineación y cruce vertical, incluso con un frame largo',()=>{
  const target={x:200,y:100};
  assert.equal(shotHits({x:200},target,200,20),true);
  assert.equal(shotHits({x:235},target,140,110),true);
  assert.equal(shotHits({x:250},target,200,20),false);
  assert.equal(shotHits({x:200},target,300,200),false);
  assert.equal(shotHits({x:200},target,50,10),false);
});

