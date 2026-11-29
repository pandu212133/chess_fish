// Move existing controls, never duplicate IDs or engine state.
const $=id=>document.getElementById(id), page=$('analysisPage'), [boardPanel,analysisPanel]=page.children;
const mq=matchMedia('(max-width: 600px)');
const dock=document.createElement('div');dock.id='mobileDock';dock.hidden=true;
const summary=document.createElement('div');summary.id='mobileSummary';summary.setAttribute('aria-live','off');
const sheet=document.createElement('section');sheet.id='mobileSheet';sheet.hidden=true;sheet.setAttribute('aria-label','Analysis details');
const grip=document.createElement('button');grip.id='sheetGrip';grip.textContent='━  Analysis & coach  ⌃';grip.setAttribute('aria-expanded','false');
const actions=document.createElement('div');actions.className='mobileActions';
const body=document.createElement('div');body.id='sheetBody';
let mode='closed';function setMode(next){mode=next;sheet.dataset.mode=next;document.body.classList.toggle('sheet-half',next==='half');grip.setAttribute('aria-expanded',String(next!=='closed'));body.inert=next==='closed';body.hidden=next==='closed';}
for(const [label,id] of [['Engine','eval'],['Coach','coach'],['Review','fullReview'],['Tools','importPGN']]){const b=document.createElement('button');b.textContent=label;b.onclick=()=>{setMode('half');requestAnimationFrame(()=>$(id).scrollIntoView({block:'start',behavior:'instant'}));};actions.append(b)}
// PGN tools remain in the board panel on desktop; move to sheet on phones.
const toolRow=$('importPGN').parentElement, options=$('auto').closest('.controls'), toolbar=$('theme').closest('.toolbar');
const moved=[toolRow,options,toolbar,$('exportStatus'),$('gameMeta'),$('moves')];const anchors=moved.map(el=>{const a=document.createComment('desktop position');el.before(a);return a});
const panelAnchor=document.createComment('analysis panel');analysisPanel.before(panelAnchor);
body.append();sheet.append(grip,actions,body);dock.append(summary,$('quickCoach'));boardPanel.append(dock);page.after(sheet);
grip.onclick=()=>setMode(mode==='closed'?'half':'closed');let y=null;grip.addEventListener('pointerdown',e=>{y=e.clientY;grip.setPointerCapture(e.pointerId)});grip.addEventListener('pointerup',e=>{if(y===null)return;const delta=e.clientY-y;y=null;if(Math.abs(delta)>25){setMode(delta<0?'half':'closed');suppress=true;setTimeout(()=>suppress=false,350)}});let suppress=false;grip.addEventListener('click',e=>{if(suppress)e.stopImmediatePropagation()},true);
function refresh(){const on=mq.matches&&!page.hidden;document.body.classList.toggle('mobile-analysis',on);dock.hidden=!on;sheet.hidden=!on;if(on){if(analysisPanel.parentElement!==body){body.append(analysisPanel,...moved);setMode('closed')}}else{if(analysisPanel.parentElement===body){panelAnchor.after(analysisPanel);moved.forEach((el,i)=>anchors[i].after(el));}setMode('closed')}}
function update(){const first=$('lines').firstElementChild;const score=$('eval').textContent;const pv=first?.lastElementChild?.textContent||'Waiting for engine';const heading=$('perspective').value==='mine'?'My eval':'White eval';summary.replaceChildren();const top=document.createElement('div');top.className='mobileScore';top.textContent=`${heading} ${score} · ${$('turn').textContent}`;const line=document.createElement('div');line.className='mobilePV';line.textContent='Line 1 · '+pv;summary.append(top,line)}
let queued=false;const observer=new MutationObserver(()=>{if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;update()})}});for(const id of ['eval','lines','turn'])observer.observe($(id),{childList:true,subtree:true,characterData:true});$('perspective').addEventListener('change',update);new MutationObserver(refresh).observe(page,{attributes:true,attributeFilter:['hidden']});mq.addEventListener('change',refresh);refresh();update();
