import test from 'node:test';
import assert from 'node:assert/strict';
import {TUTORIAL_STEPS,tutorialGame,tutorialAction} from '../lib/tutorial.ts';
import {indexOf,movesFor} from '../lib/game.ts';
for(const step of TUTORIAL_STEPS)test(`tutorial: ${step.title}`,()=>{
 let g=tutorialGame(step);
 for(let i=0;i<step.actions.length;i++){
  const a=step.actions[i];
  if(a.type==='move')assert.ok(movesFor(g,a.from).some(m=>m.to===a.to));
  const next=tutorialAction(g,step,i,a);assert.ok(next);g=next;
 }
 if(step.title==='승리 조건')assert.equal(g.result.winner,'w');
});
test('incorrect and out-of-order actions do not change the board',()=>{
 const step=TUTORIAL_STEPS[0],g=tutorialGame(step);
 assert.equal(tutorialAction(g,step,0,{type:'move',from:indexOf('e2'),to:indexOf('e3')}),null);
 assert.equal(g.board[indexOf('e2')].kind,'p');
 const special=TUTORIAL_STEPS.at(-1);assert.equal(tutorialAction(tutorialGame(special),special,0,special.actions[1]),null);
});
