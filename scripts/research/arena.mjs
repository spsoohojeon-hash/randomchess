import {CARDS,createGame,applyAction} from '../../lib/game.ts';
import {actor} from '../../lib/practice-ai.ts';
import {policyInput,seeded} from '../../lib/research-policy.ts';
import {SearchPool} from './search-pool.mjs';
export const ARENA_VERSION='paired-private-v1';
// Each card appears in both colours. The same board/deck is used by both models.
export function fixtures(){
 const ids=CARDS.map(c=>c.id),out=[];
 for(let round=0;round<4;round++)for(let i=0;i<ids.length;i++){
  const game=createGame(ids[i],ids[(i+round+1)%ids.length],'all',false),random=seeded(9317+round*ids.length+i);
  for(let j=game.deck.length-1;j>0;j--){const k=Math.floor(random()*(j+1));[game.deck[j],game.deck[k]]=[game.deck[k],game.deck[j]];}
  out.push({game,white:ids[i],black:ids[(i+round+1)%ids.length],seed:9317+round*ids.length+i});
 }return out;
}
export function arenaVerdict(pairs,cards){
 const n=pairs.length,score=n?pairs.reduce((a,b)=>a+b,0)/n:0;
 // One fixed final look; paired observations are the unit, not correlated games.
 const lower=n?score-Math.sqrt(Math.log(20)/(2*n)):0;
 const regressions=Object.entries(cards).filter(([,r])=>r.games>=8&&r.points/r.games<.25).map(([id])=>id);
 return {accepted:n>=100&&lower>.5&&!regressions.length,score,lower,regressions};
}
export async function evaluateArena(candidate,incumbent,onProgress=()=>{},{schedule=fixtures()}={}){
 const pool=new SearchPool(1),pairs=[],cards={},results=[];
 try{
  for(const f of schedule){
   let points=0;
   for(const candidateSide of ['w','b']){
    let game=structuredClone(f.game),actions=0;
    while(!game.result&&actions<600){
     const side=actor(game),isCandidate=side===candidateSide;
     const result=await pool.run({input:policyInput(game,side),seed:f.seed+actions,network:isCandidate?candidate:incumbent,id:isCandidate?'candidate':incumbent?'incumbent':null});
     if(!result.action)throw Error('arena_no_action');
     game=applyAction(game,side,result.action);actions++;
    }
    const capped=!game.result,win=game.result?.winner,point=capped||win==='draw' ? .5 : win===candidateSide ? 1 : 0;
    points+=point;const card=candidateSide==='w'?f.white:f.black;
    cards[card]??={games:0,points:0};cards[card].games++;cards[card].points+=point;
    results.push({white:f.white,black:f.black,candidateSide,point,capped,actions});
    onProgress({arenaGames:results.length,arenaTotal:schedule.length*2,arenaScore:results.reduce((n,r)=>n+r.point,0)/results.length,arenaCapped:results.filter(r=>r.capped).length});
   }
   pairs.push(points/2);
  }
  return {version:ARENA_VERSION,...arenaVerdict(pairs,cards),cards,results};
 }finally{await pool.stop();}
}
