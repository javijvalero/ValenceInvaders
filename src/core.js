export const signed=n=>n>0?`+${n}`:`−${Math.abs(n)}`;
export const matches=(a,b)=>a.length===b.length&&a.every(n=>b.includes(n));
export function poolFor(data,level){const ids=new Set(data.levels.slice(0,Math.min(level,16)).flatMap(l=>l.elements));return data.elements.filter(e=>ids.has(e.id));}
export function weightFor(stat){return stat?1+Math.min(5,stat.wrong*2/(stat.right+1))+2/(stat.right+1):3;}
export function choose(pool,stats,rng=Math.random){const weights=pool.map(e=>weightFor(stats[e.id]));let n=rng()*weights.reduce((a,b)=>a+b,0);return pool.find((_,i)=>(n-=weights[i])<0)||pool.at(-1);}
export function loadProgress(storage){try{const p=JSON.parse(storage.getItem('vi-progress-v1'));if(!p||typeof p!== 'object')throw 0;return {unlocked:Math.min(17,Math.max(1,Number(p.unlocked)||1)),record:Math.max(0,Number(p.record)||0),stats:p.stats&&typeof p.stats==='object'?p.stats:{}};}catch{return {unlocked:1,record:0,stats:{}};}}
export function updateStat(stats,id,correct,seconds){const s=stats[id]||{right:0,wrong:0,totalTime:0};s[correct?'right':'wrong']++;s.totalTime+=seconds;stats[id]=s;}
export function roundQueue(data,level,stats,rng=Math.random){
  const pool=poolFor(data,level),groups=data.levels.slice(0,Math.min(level,16));
  const ids=new Set(groups.at(-1).elements);
  for(const group of groups.slice(0,-1)){
    const candidates=pool.filter(e=>group.elements.includes(e.id));
    if(candidates.length)ids.add(choose(candidates,stats,rng).id);
  }
  if(level===11)return shuffle(pool,rng);
  return shuffle(pool.filter(e=>ids.has(e.id)),rng);
}
function shuffle(items,rng){const result=[...items];for(let i=result.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[result[i],result[j]]=[result[j],result[i]];}return result;}
export function shotHits(shot,target,previousY,nextY,width=74){return Math.abs(shot.x-target.x)<=width/2&&previousY>=target.y-34&&nextY<=target.y+34;}
