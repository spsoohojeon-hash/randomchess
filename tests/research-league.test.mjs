import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync,mkdirSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {gzipSync} from 'node:zlib';
import {balancedPair,League} from '../scripts/research/league.mjs';
import {fixtures,arenaVerdict,evaluateArena} from '../scripts/research/arena.mjs';
import {openStore,rulesHash,newGame} from '../scripts/research/collector.mjs';
import {loadDataset} from '../scripts/research/train.mjs';
import {createNetwork,serialize} from '../lib/research-network.ts';
import {policyInput,seeded} from '../lib/research-policy.ts';
import {createGame,CARDS} from '../lib/game.ts';
test('least sampled ordered pair balances colours, counts in-flight games, preserves pinned models',()=>{
 const home=mkdtempSync(join(tmpdir(),'league-')),db=openStore(home);
 try{
  const seen=new Set();for(let n=0;n<6;n++){
   const [w,b]=balancedPair(db,rulesHash,['a','b','c'],()=>0);assert.notEqual(w,b);assert(!seen.has(w+b));seen.add(w+b);
   db.prepare('INSERT INTO games VALUES(?,?,?,?,?,?,?)').run(String(n),w,b,n,'running',null,rulesHash);
  }
  const state=newGame(db,0,{w:'old-id',b:null});assert.deepEqual(state.models,{w:'old-id',b:null});
  assert.deepEqual(JSON.parse(db.prepare('SELECT state FROM lanes WHERE lane=0').get().state).models,state.models);
 }finally{db.close();rmSync(home,{recursive:true,force:true});}
});
test('league excludes rejected/wrong-rule models and can select the basic hard opponent',()=>{
 const home=mkdtempSync(join(tmpdir(),'league-'));mkdirSync(join(home,'models'));
 try{
  const network=serialize(createNetwork(seeded(1))),active={id:'current',network};
  for(const [id,accepted,rules] of [['past',true,rulesHash],['rejected',false,rulesHash],['foreign',true,'other']])writeFileSync(join(home,'models',id+'.json'),JSON.stringify({id,network,accepted,rules,created:1}));
  const league=new League(home,rulesHash);let values=[3,0,1];assert.deepEqual(league.assign(active,()=>values.shift()),{w:'current',b:'past'});assert.deepEqual(league.load('past'),network);
  values=[2,1];assert.deepEqual(league.assign(active,()=>values.shift()),{w:'current',b:null});
  assert.throws(()=>league.load('rejected'));assert.throws(()=>league.load('../secret'));
 }finally{rmSync(home,{recursive:true,force:true});}
});
test('arena fixtures cover each card in both colours and promotion needs evidence, not ties',()=>{
 const fs=fixtures();assert.equal(fs.length,CARDS.length*4);assert.deepEqual(fs,fixtures());
 for(const c of CARDS){assert.equal(fs.filter(f=>f.white===c.id).length,4);assert.equal(fs.filter(f=>f.black===c.id).length,4);}
 assert(!arenaVerdict(Array(104).fill(.5),{}).accepted);
 assert(!arenaVerdict(Array(10).fill(1),{}).accepted);
 assert(arenaVerdict(Array(104).fill(.8),{}).accepted);
 assert(!arenaVerdict(Array(104).fill(.8),{weak:{games:8,points:1}}).accepted);
});
test('600-action truncations are not learned as ordinary draw outcomes',()=>{
 const home=mkdtempSync(join(tmpdir(),'cap-dataset-')),db=openStore(home);
 try{
  const input=policyInput(createGame('nothing','burrow'),'w');
  for(const [id,reason] of [['cap','자동대국 600행동 제한 무승부'],['normal','합의 무승부']]){
   db.prepare('INSERT INTO games VALUES(?,?,?,?,?,?,?)').run(id,'nothing','burrow',1,'finished','draw',rulesHash);
   db.prepare('INSERT INTO records(game_id,seq,payload,summary) VALUES(?,?,?,?)').run(id,1,gzipSync(JSON.stringify({type:'action',observation:input,action:input.actions[0],side:'w'})),JSON.stringify({reason}));
  }
  const d=loadDataset(db);assert.equal(Object.values(d.groups).flat().length,1);assert.equal(d.completed,2);
 }finally{db.close();rmSync(home,{recursive:true,force:true});}
});

test('arena actually runs redacted hard search in worker and reverses candidate colour',async()=>{
 const game=createGame('nothing','burrow');game.board.fill(null);
 game.board[56]={id:'wk',kind:'k',color:'w',moved:false};game.board[7]={id:'bk',kind:'k',color:'b',moved:false};game.board[15]={id:'wr',kind:'r',color:'w',moved:false};
 const progress=[];const result=await evaluateArena(null,null,p=>progress.push(p),{schedule:[{game,white:'nothing',black:'burrow',seed:12}]});
 assert.equal(result.results.length,2);assert.deepEqual(result.results.map(r=>r.candidateSide),['w','b']);assert.deepEqual(result.results.map(r=>r.point),[1,0]);assert(!result.accepted);assert.equal(progress[1].arenaGames,2);
});
