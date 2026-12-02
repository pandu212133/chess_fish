let Chess;
try { ({ Chess } = await import('./vendor/chess.js')); }
catch { ({ Chess } = await import('https://cdn.jsdelivr.net/npm/chess.js@1.4.0/dist/esm/chess.js')); }
const $ = id => document.getElementById(id);
const glyph = {wk:'♔',wq:'♕',wr:'♖',wb:'♗',wn:'♘',wp:'♙',bk:'♚',bq:'♛',br:'♜',bb:'♝',bn:'♞',bp:'♟'};
let game = new Chess(), mode = 'setup', selected = null, palette = 'wk', erase = false, engine = null, engineReady = false, searching = false, searchFen = null, lastPV = [], lastBest = null, depth = 18, orientation = 'w';
const files = 'abcdefgh';
function say(s){ $('bookStatus').textContent = s; }
function render(){
 const board=$('bookBoard'); board.replaceChildren();
 for(let row=0;row<8;row++) for(let col=0;col<8;col++){
  const f=orientation==='w'?col:7-col, r=orientation==='w'?7-row:row, sq=files[f]+(r+1), p=game.get(sq), b=document.createElement('button');
  b.type='button'; b.className='book-square '+((f+r)%2?'dark':'light')+(selected===sq?' selected':''); b.setAttribute('aria-label',sq+(p?' '+p.color+p.type:''));
  if(p){const span=document.createElement('span');span.className='book-piece '+p.color;span.textContent=glyph[p.color+p.type];b.append(span)}
  if(col===0){const c=document.createElement('i');c.className='book-coord rank';c.textContent=String(r+1);b.append(c)}
  if(row===7){const c=document.createElement('i');c.className='book-coord file';c.textContent=files[f];b.append(c)}
  b.onclick=()=>squareClick(sq); board.append(b);
 }
 $('bookTurn').textContent=(game.turn()==='w'?'White':'Black')+' to move'; $('bookSide').value=game.turn();
 $('bookFen').value=game.fen();
 $('bookMoveList').textContent=game.history().length?game.history().join(' '):'No moves yet';
 $('bookUndo').disabled=!game.history().length;
}
function setMode(m){mode=m;selected=null;$('bookSetupTools').hidden=m!=='setup';$('bookSolveTools').hidden=m!=='solve';$('bookModeSetup').classList.toggle('primary',m==='setup');$('bookModeSolve').classList.toggle('primary',m==='solve');say(m==='setup'?'Setup mode: choose a piece, then tap a square to place it.':'Solve mode: move pieces legally. No engine analysis runs until you request it.');render()}
function squareClick(sq){
 if(mode==='setup'){if(erase)game.remove(sq);else game.put({type:palette[1],color:palette[0]},sq);render();return}
 const p=game.get(sq);
 if(selected){if(selected===sq){selected=null;render();return}try{const opts=game.moves({square:selected,verbose:true}).filter(m=>m.to===sq);if(opts.length){let promotion;if(opts[0].promotion){const pick=(prompt('Promote to q, r, b or n','q')||'q').toLowerCase();promotion=opts.some(x=>x.promotion===pick)?pick:'q'}game.move({from:selected,to:sq,promotion});selected=null;clearAnalysis();render();return}}catch{}
 }
 selected=p&&p.color===game.turn()?sq:null;render();
}
function clearAnalysis(){if(searching){engine?.postMessage('stop');searching=false}searchFen=null;lastPV=[];lastBest=null;$('bookEngineLine').textContent='';$('bookEval').textContent='—';$('bookNext').disabled=true;$('bookAnalyze').disabled=false;$('bookAnalyze').textContent='Analyse this position'}
function makeEngine(){try{engine=new Worker('./vendor/stockfish.js');engine.onmessage=e=>onEngine(String(e.data));engine.onerror=()=>say('Stockfish failed to load. Deploy the complete GitHub Actions site and reload.');engine.postMessage('uci')}catch(e){say('Engine unavailable: '+e.message)}}
function onEngine(s){for(const line of s.split('\n')){if(line==='uciok'){engine.postMessage('isready');continue}if(line==='readyok'){engineReady=true;say('Ready. Your puzzle position is separate from the main analysis board.');continue}if(!searching||searchFen!==game.fen())continue;
 const m=line.match(/\bscore (cp|mate) (-?\d+)/),pv=line.match(/\bpv (.+)/),d=line.match(/\bdepth (\d+)/);
 if(m&&pv){const raw=Number(m[2])*(game.turn()==='w'?1:-1);$('bookEval').textContent=m[1]==='mate'?'Mate '+raw:(raw/100).toFixed(2);lastPV=pv[1].trim().split(/\s+/);$('bookEngineLine').textContent='Depth '+(d?.[1]||'—')+' · '+sanLine(lastPV);lastBest=lastPV[0];$('bookNext').disabled=false}
 if(line.startsWith('bestmove')){searching=false;searchFen=null;$('bookAnalyze').disabled=false;$('bookAnalyze').textContent='Analyse this position';if(!lastBest){say('No engine move returned. Check whether the position is legal and the engine loaded.')}else say('Analysis ready. Review the line, then reveal one engine move at a time.');}
 }}
function sanLine(moves){const g=new Chess(game.fen()),out=[];for(const u of moves){try{out.push(g.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]||'q'}).san)}catch{break}}return out.join(' ')||'No legal principal variation'}
function analyze(){if(mode!=='solve')setMode('solve');if(!engineReady){say('Stockfish is still starting. Try again in a moment.');return}const kings=game.board().flat().filter(p=>p&&p.type==='k');if(kings.filter(p=>p.color==='w').length!==1||kings.filter(p=>p.color==='b').length!==1){say('Before analysis, place exactly one White king and one Black king on the board.');return}const opp=game.fen().split(' ');opp[1]=opp[1]==='w'?'b':'w';opp[3]='-';if(new Chess(opp.join(' '),{skipValidation:true}).isCheck()){say('Illegal position: the side not to move is already in check.');return}if(game.isGameOver()){say('This position is already game over. Check side to move and piece placement.');return}searching=true;searchFen=game.fen();lastPV=[];lastBest=null;$('bookNext').disabled=true;$('bookAnalyze').disabled=true;$('bookAnalyze').textContent='Analysing…';$('bookEval').textContent='…';engine.postMessage('stop');engine.postMessage('position fen '+game.fen());engine.postMessage('go depth '+$('bookDepth').value);say('Stockfish is analysing only this requested position.');}
$('bookModeSetup').onclick=()=>setMode('setup');$('bookModeSolve').onclick=()=>setMode('solve');
$('bookPalette').addEventListener('click',e=>{const b=e.target.closest('[data-piece]');if(!b)return;palette=b.dataset.piece;erase=false;document.querySelectorAll('#bookPalette button').forEach(x=>x.classList.toggle('primary',x===b));$('bookErase').classList.remove('primary')});
$('bookErase').onclick=()=>{erase=true;document.querySelectorAll('#bookPalette button').forEach(x=>x.classList.remove('primary'));$('bookErase').classList.add('primary')};
$('bookClear').onclick=()=>{game.clear();game=new Chess('8/8/8/8/8/8/8/8 w - - 0 1',{skipValidation:true});clearAnalysis();render();say('Empty board. Place pieces, choose side to move, then switch to Solve.')};
$('bookStart').onclick=()=>{game=new Chess();clearAnalysis();render();setMode('setup')};
$('bookSide').onchange=()=>{const f=game.fen().split(' ');f[1]=$('bookSide').value;try{game=new Chess(f.join(' '),{skipValidation:true});clearAnalysis();render()}catch(e){say('Could not change side to move: '+e.message)}};
$('bookLoadFen').onclick=()=>{try{game=new Chess($('bookFenInput').value.trim(),{skipValidation:true});clearAnalysis();render();setMode('solve');say('Position loaded. Try to solve it before requesting engine help.')}catch(e){say('Invalid FEN: '+e.message)}};
$('bookCopyFen').onclick=async()=>{try{await navigator.clipboard.writeText(game.fen());say('FEN copied.')}catch{ $('bookFenInput').value=game.fen();say('FEN placed in the input field; copy it manually.')}};
$('bookFlip').onclick=()=>{orientation=orientation==='w'?'b':'w';render()};
$('bookUndo').onclick=()=>{game.undo();selected=null;clearAnalysis();render()};
$('bookAnalyze').onclick=analyze;
$('bookNext').onclick=()=>{if(!lastBest||!lastPV.length)return;const u=lastPV[0];try{game.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]||'q'});lastPV.shift();lastBest=lastPV[0]||null;selected=null;render();if(lastBest){$('bookEngineLine').textContent='Next engine continuation: '+sanLine(lastPV);$('bookNext').disabled=false;say('One engine move revealed. Click Analyse this position to evaluate the new position independently, or reveal the next move in the current line.')}else{$('bookNext').disabled=true;say('End of the current principal variation. Analyse the resulting position for a fresh continuation.')} }catch(e){say('Could not apply engine move: '+e.message)}};
$('bookDepth').onchange=()=>depth=+$('bookDepth').value;
$('bookSide').value=game.turn();document.querySelector('#bookPalette [data-piece=wk]')?.classList.add('primary');$('bookAnalyze').disabled=false;render();makeEngine();
