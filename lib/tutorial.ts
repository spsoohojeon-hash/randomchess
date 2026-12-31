import {createGame,indexOf,applyAction, type Action, type CardId, type Game, type Kind, type Side} from './game.ts';

type SetupPiece = [string,Side,Kind];
export type TutorialStep={title:string;intro:string;goal:string;pieces:SetupPiece[];card?:CardId;actions:Action[];success:string};
const move=(from:string,to:string):Action=>({type:'move',from:indexOf(from),to:indexOf(to)});
const ability=(card:CardId):Action=>({type:'ability',card});
export const TUTORIAL_STEPS:TutorialStep[]=[
 {title:'폰',intro:'폰은 앞으로 한 칸, 처음에는 두 칸까지 움직일 수 있어요. 적 기물은 앞 대각선으로 잡습니다.',goal:'e2의 폰을 e4로 이동하세요.',pieces:[['e2','w','p']],actions:[move('e2','e4')],success:'폰의 첫 이동은 두 칸까지 가능합니다.'},
 {title:'룩',intro:'룩은 가로·세로로 이동합니다. 다른 기물을 넘어갈 수는 없습니다.',goal:'a4의 룩으로 a6의 폰을 잡으세요.',pieces:[['a4','w','r'],['a6','b','p']],actions:[move('a4','a6')],success:'적 기물을 잡았습니다.'},
 {title:'비숍',intro:'비숍은 대각선으로 이동하며, 경로가 막히면 더 멀리 가지 못합니다.',goal:'c3의 비숍을 f6으로 옮기세요.',pieces:[['c3','w','b']],actions:[move('c3','f6')],success:'대각선 이동 완료.'},
 {title:'나이트',intro:'나이트는 가로 두 칸·세로 한 칸 또는 그 반대로 움직이고 기물을 뛰어넘습니다.',goal:'b1의 나이트를 c3으로 이동하세요.',pieces:[['b1','w','n'],['b2','w','p'],['c2','w','p']],actions:[move('b1','c3')],success:'다른 기물을 뛰어넘었습니다.'},
 {title:'퀸',intro:'퀸은 룩과 비숍의 움직임을 모두 사용할 수 있습니다.',goal:'d4의 퀸으로 g7의 적 비숍을 잡으세요.',pieces:[['d4','w','q'],['g7','b','b']],actions:[move('d4','g7')],success:'퀸의 대각선 공격 완료.'},
 {title:'킹',intro:'기본 킹은 어느 방향이든 한 칸 움직입니다. 랜능체에서는 체크메이트만으로 끝나지 않습니다.',goal:'d4의 킹을 e5로 옮기세요.',pieces:[['d4','w','k']],actions:[move('d4','e5')],success:'킹 이동 완료.'},
 {title:'승리 조건',intro:'일반적인 랜능체 대국은 상대 킹을 직접 잡아야 끝납니다. 능력에 따라 승리 조건이 달라질 수도 있습니다.',goal:'h4의 룩으로 h8의 적 킹을 잡으세요.',pieces:[['h4','w','r']],actions:[move('h4','h8')],success:'기본 승리 조건을 달성했습니다.'},
 {title:'존나 야생마',intro:'능력은 기본 이동 규칙을 바꿀 수 있습니다. 이 능력은 나이트의 이동을 3×2 또는 2×3 점프로 바꿉니다.',goal:'능력을 발동하고 b1 나이트를 d4로 옮기세요.',pieces:[['b1','w','n']],card:'wildHorse',actions:[ability('wildHorse'),move('b1','d4')],success:'능력 발동 후 새로운 이동 규칙을 이용했습니다.'},
 {title:'더블무브',intro:'이번 턴에 두 번 이동할 수 있는 능력입니다. 같은 기물을 두 번 움직여도 되지만 두 이동 모두 상대 킹 등 승패 결정 기물을 잡을 수 없습니다.',goal:'능력 발동 → e2에서 e4 → e4에서 e5 순으로 이동하세요.',pieces:[['e2','w','p']],card:'doubleMove',actions:[ability('doubleMove'),move('e2','e4'),move('e4','e5')],success:'능력을 사용한 연속 이동 완료.'},
];
export function tutorialGame(step:TutorialStep):Game{
 const g=createGame(step.card??'necro','nothing','all',false);
 g.board.fill(null);
 const pieces:SetupPiece[]=[...step.pieces];
 if(!pieces.some(([,side,kind])=>side==='w'&&kind==='k'))pieces.push(['a1','w','k']);
 if(!pieces.some(([,side,kind])=>side==='b'&&kind==='k'))pieces.push(['h8','b','k']);
 for(const [at,color,kind] of pieces)g.board[indexOf(at)]={id:color+at,color,kind,moved:false};
 return g;
}
export function tutorialAction(game:Game,step:TutorialStep,index:number,action:Action):Game|null{
 const target=step.actions[index];
 if(!target||target.type!==action.type||target.from!==action.from||target.to!==action.to||target.card!==action.card)return null;
 return applyAction(game,'w',action);
}
