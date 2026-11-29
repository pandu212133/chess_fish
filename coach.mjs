// Original instructional heuristics; no proprietary book text or database.
export function teaching(game,last,line,Chess){
 const pieces=game.board().flat().filter(Boolean), material=pieces.reduce((n,p)=>n+({q:9,r:5,b:3,n:3}[p.type]||0),0), move=+game.fen().split(' ')[5];
 const phase=material<=22?'Endgame':move<=12&&material>=48?'Opening':'Middlegame';
 if(game.isGameOver())return {phase,summary:game.isCheckmate()?'Checkmate: the king has no legal escape.':'Game ended; review the decisive positions.'};
 const side=game.turn()==='w'?'White':'Black'; let tips=[];
 if(last){if(last.captured)tips.push(`${last.san} changes the material balance; check recaptures.`);else if(last.piece==='p'&&['d4','e4','d5','e5'].includes(last.to))tips.push(`${last.san} occupies the centre and changes pawn control.`);else if('nb'.includes(last.piece)&&last.from[1]===(last.color==='w'?'1':'8'))tips.push(`${last.san} develops a minor piece; compare its new activity.`);else tips.push(`${last.san}: compare the threats and defended squares before and after.`);}
 if(game.isCheck())tips.push(`${side} must answer check first.`);
 else if(line?.seq?.length){try{const g=new Chess(game.fen()),u=line.seq[0],m=g.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});let why=m.captured?'captures material; calculate the recapture':m.san.includes('+')?'forces a king response':m.san.startsWith('O-O')?'improves king safety and activates a rook':m.piece==='p'?'changes pawn control; examine the squares it attacks':'changes piece activity; compare the opponent’s reply';tips.push(`Try ${m.san}: ${why}.`);}catch{}}
 tips.push(phase==='Opening'?'Principle: develop, contest the centre, and secure your king.':phase==='Endgame'?'Principle: assess king activity, passed pawns and opposition.':'Principle: check forcing moves, loose pieces and the opponent’s plan.');
 return {phase,summary:tips.join(' ')};
}
