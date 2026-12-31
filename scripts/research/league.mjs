import {readdirSync,readFileSync} from 'node:fs';
import {join} from 'node:path';
import {randomInt} from 'node:crypto';
import {CARDS} from '../../lib/game.ts';
import {deserialize} from '../../lib/research-network.ts';
// Count ordered pairs, including in-flight games, so concurrent lanes fill gaps.
export function balancedPair(db,rules,pool=CARDS.map(c=>c.id),pick=randomInt){
 const rows=db.prepare('SELECT white_card,black_card,COUNT(*) n FROM games WHERE rules=? GROUP BY white_card,black_card').all(rules);
 const counts=new Map(rows.map(r=>[r.white_card+'|'+r.black_card,r.n]));
 let min=Infinity,choices=[];
 for(const white of pool)for(const black of pool)if(white!==black){const n=counts.get(white+'|'+black)??0;if(n<min){min=n;choices=[];}if(n===min)choices.push([white,black]);}
 if(!choices.length)throw Error('empty_ability_pool');return choices[pick(choices.length)];
}
export class League{
 constructor(home,rules){this.home=home;this.rules=rules;this.cache=new Map();}
 load(id){
  if(!id)return null;if(this.cache.has(id))return this.cache.get(id);
  if(!/^[a-zA-Z0-9-]+$/.test(id))throw Error('invalid_model_id');
  let model;try{model=JSON.parse(readFileSync(join(this.home,'models',id+'.json'),'utf8'));}catch(error){
   model=JSON.parse(readFileSync(join(this.home,'active-model.json'),'utf8'));if(model.id!==id)throw error;
  }
  if(model.rules!==this.rules||!model.accepted)throw Error('incompatible_league_model');
  deserialize(model.network);this.cache.set(id,model.network);return model.network;
 }
 assign(active,pick=randomInt){
  const current=active?.id??null;if(!current)return {w:null,b:null};
  // Older installations may only have active-model.json; preserve it in cache.
  this.cache.set(current,active.network);
  let historical=[];try{historical=readdirSync(join(this.home,'models')).filter(n=>n.endsWith('.json')).map(n=>{try{return JSON.parse(readFileSync(join(this.home,'models',n),'utf8'));}catch{return null;}}).filter(m=>m?.accepted&&m.rules===this.rules&&m.id!==current).sort((a,b)=>b.created-a.created).slice(0,8);}catch{}
  // 50% current, 25% unlearned hard search, 25% past accepted champion.
  const roll=pick(4),opponent=roll<2?current:roll===2?null:historical.length?historical[pick(historical.length)].id:null;
  return pick(2)?{w:current,b:opponent}:{w:opponent,b:current};
 }
}
