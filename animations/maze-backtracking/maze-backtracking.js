/*
  Recursive backtracking: solving a maze
  OCR A-level Computer Science (H446) 2.2.2 Backtracking (and 2.2.1 Recursion)
  Original animation and teaching content by Andy; restyled for the site.
  Every step is worked out in advance, so Back and the scrubber are exact.
*/
{
const $=id=>document.getElementById(id);
const DIRS={D:[1,0,'↓','down','solve(row+1,col)'],R:[0,1,'→','right','solve(row,col+1)'],U:[-1,0,'↑','up','solve(row-1,col)'],L:[0,-1,'←','left','solve(row,col-1)']};
const ORIG=[[' ',' ',' ',' '],[' ','#','#',' '],[' ','#',' ',' '],['#','#',' ','E']];
let init=ORIG.map(r=>r.slice()),order=['D','R','U','L'],steps=[],CALLS=[],idx=0,timer=null,editing=false,K={};

function renderTrace(s){
  const cur=s.st.length?s.st[s.st.length-1].n:0,N=CALLS.length,half=Math.ceil(N/2);
  const row=i=>{const c=CALLS[i],seen=c.callAt<=idx,ret=c.retAt<=idx;
    const cell=!seen?'':c.cell===null?'<span class="na">off grid</span>':`<code>"${c.cell}"</code>`;
    const rv=!seen?'':ret?`<span class="${c.ret?'tr':'fa'}">${c.ret}</span>`:'<span class="na">waiting…</span>';
    return `<tr class="${cur===i+1?'cur':''}${ret&&c.retAt===idx?' just':''}"><td>${i+1}</td><td>${seen?`(${c.r}, ${c.c})`:''}</td><td>${cell}</td><td>${rv}</td></tr>`};
  const tbl=(a,b)=>`<table><thead><tr><th>Call</th><th>(row, col)</th><th>Cell</th><th>Returns</th></tr></thead><tbody>${
    Array.from({length:b-a},(_,k)=>row(a+k)).join('')}</tbody></table>`;
  $('trace').innerHTML=tbl(0,half)+(N>1?tbl(half,N):'');
  $('tcount').textContent=`${N} calls in total for this maze and order. Rows fill in as each call is made; Returns fills in when the call finishes.`;
}

const kw=w=>`<i class="k">${w}</i>`;
const hi=t=>t.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
  .replace(/("[^"]*")|(\/\/.*$)|\b(function|endfunction|if|then|endif|return|for|to|next|OR)\b|\b(true|false)\b/g,
  (m,s,c,k,b)=>s?`<i class="s">${s}</i>`:c?`<i class="c">${c}</i>`:k?kw(k):`<i class="b">${b}</i>`);
const exLine=()=>`    ${kw('if')} `+order.map((k,i)=>`<span class="t" id="T${i}">${DIRS[k][4]}</span>`).join(` ${kw('OR')} `)+` ${kw('then')}`;

function buildCode(){
  const rows=init.map((r,i)=>['m'+i,(i?'        [':'maze = [[')+r.map(v=>'"'+v+'"').join(', ')+']'+(i<3?',':']')+'    // row '+i]);
  const C=[['c0','// " " = open, "#" = wall, "E" = exit. Start is (0,0)'],['c1','//          col 0 col 1 col 2 col 3'],...rows,['b0',''],
  ['fn','function solve(row, col)'],
  ['i1','    if row < 0 OR row > 3 OR col < 0 OR col > 3 then'],['r1','        return false // off the grid'],['e1','    endif'],
  ['i2','    if maze[row,col] == "#" OR maze[row,col] == "P" OR maze[row,col] == "X" then'],['r2','        return false // wall, or already tried'],['e2','    endif'],
  ['i3','    if maze[row,col] == "E" then'],['r3','        return true // found the exit'],['e3','    endif'],
  ['ch','    maze[row,col] = "P" // CHOOSE: add cell to the path'],
  ['ex',null],['r4','        return true // EXPLORE: '+order.map(k=>DIRS[k][3]).join(', ')],['e4','    endif'],
  ['bt','    maze[row,col] = "X" // BACKTRACK: undo the choice'],['r5','    return false'],['ef','endfunction'],['b1',''],
  ['pr','print(solve(0,0))'],['b2',''],['p1','print("######")'],['f1','for row = 0 to 3'],['f2','    line = "#"'],['f3','    for col = 0 to 3'],
  ['f4','        line = line + maze[row,col]'],['f5','    next col'],['f6','    print(line + "#")'],['f7','next row'],['p2','print("######")']];
  K={};C.forEach(([k],i)=>K[k]=i);
  $('code').innerHTML=C.map(([k,t],i)=>`<div class="ln" id="L${i}"><b>${i+1}</b><span>${k==='ex'?exLine():hi(t)}</span></div>`).join('');
}

function trace(){
  const m=init.map(r=>r.slice()),st=[],out=[];let calls=0,bts=0,maxD=0;steps=[];CALLS=[];
  const p=(r,c)=>`(${r},${c})`;
  const snap=(lines,ph,msg,o={})=>steps.push({hl:[].concat(lines).map(k=>K[k]),ph,msg,m:m.map(r=>r.slice()),
    st:st.map(f=>({...f,res:f.res.slice()})),out:out.slice(),calls,bts,maxD,probe:o.probe||null,tok:o.tok??-1});
  snap(['m0','m1','m2','m3'],'Set up','The maze is stored as a 2D array. Next, the main program calls solve(0,0).');
  function solve(r,c){
    const off=r<0||r>3||c<0||c>3,rec={r,c,cell:off?null:m[r][c],ret:null,callAt:steps.length,retAt:Infinity};
    CALLS.push(rec);
    const done=v=>{rec.ret=v;rec.retAt=steps.length-1;st.pop();return v};
    calls++;st.push({r,c,n:calls,dir:-1,res:[null,null,null,null]});maxD=Math.max(maxD,st.length);
    const f=st[st.length-1];
    snap('fn','Call',`solve(${r},${c}) is called and pushed onto the call stack, at depth ${st.length}.`,{probe:[r,c]});
    if(off){snap('r1','Base case',`${p(r,c)} is off the grid. Return false.`,{probe:[r,c]});return done(false)}
    const v=m[r][c];
    if(v==='#'||v==='P'||v==='X'){
      const why=v==='#'?`${p(r,c)} is a wall (#).`:v==='P'?`${p(r,c)} is already on the current path (P). Going back there would loop forever.`:`${p(r,c)} was already tried and is a dead end (X).`;
      snap('r2','Base case',why+' Return false.',{probe:[r,c]});return done(false)}
    if(v==='E'){snap('r3','Found','maze'+`[${r},${c}] is E, the exit. Return true.`,{probe:[r,c]});return done(true)}
    m[r][c]='P';snap('ch','Choose',`Mark ${p(r,c)} with P. It is now part of the path being built.`,{probe:[r,c]});
    for(let i=0;i<4;i++){
      const d=DIRS[order[i]],nr=r+d[0],nc=c+d[1];f.dir=i;
      snap('ex','Explore',`Try ${d[3]} from ${p(r,c)} by calling solve(${nr},${nc}). This frame pauses until that call returns.`,{probe:[nr,nc],tok:i});
      const ok=solve(nr,nc);f.res[i]=ok;
      if(ok){snap('r4','Return',`solve(${nr},${nc}) returned true. OR short-circuits, so no other direction is tried. solve(${r},${c}) returns true.`,{probe:[r,c],tok:i});return done(true)}
      snap('ex','Explore',`solve(${nr},${nc}) returned false, so ${d[3]} from ${p(r,c)} fails. `+(i<3?'OR moves on to the next call.':'That was the last direction.'),{probe:[r,c],tok:i});
    }
    f.dir=-1;m[r][c]='X';bts++;
    snap('bt','Backtrack',`Every direction from ${p(r,c)} failed. Undo the choice: overwrite P with X.`,{probe:[r,c]});
    snap('r5','Return',`solve(${r},${c}) returns false and is popped off the stack.`,{probe:[r,c]});
    return done(false);
  }
  const res=solve(0,0);out.push(res?'True':'False');
  snap('pr','Print',`solve(0,0) returned ${res}, so ${res?'True':'False'} is printed. The call stack is empty again.`+(res?' The P cells mark the route found.':' There is no route to an exit.'));
  out.push('######');snap('p1','Print','Print the top border.');
  for(let r=0;r<4;r++){out.push('#'+m[r].join('')+'#');snap(['f1','f2','f3','f4','f5','f6','f7'],'Print',`Row ${r}: build the line one cell at a time, then print it.`)}
  out.push('######');snap('p2','Print','Print the bottom border. The program ends.');
  $('scrub').max=steps.length-1;
}

function render(){
  const s=steps[idx],pr=s.probe;let h='';
  for(let R=-1;R<5;R++)for(let C=-1;C<5;C++){
    const isP=pr&&pr[0]===R&&pr[1]===C?' probe':'';
    if(R<0||R>3||C<0||C>3){
      const lab=R===-1&&C>=0&&C<4?'col '+C:C===-1&&R>=0&&R<4?'row '+R:'';
      h+=`<div class="cell ring${lab||isP?'':' blank'}${isP}">${lab}</div>`;
    }else{
      const v=s.m[R][C],cls=v===' '?'open':v==='#'?'wall':v;
      h+=`<div class="cell ${cls}${R===0&&C===0?' st':''}${isP}" data-r="${R}" data-c="${C}">${v===' '||v==='#'?'':v}</div>`;
    }
  }
  const pts=s.st.filter(f=>f.r>=0&&f.r<4&&f.c>=0&&f.c<4&&s.m[f.r][f.c]==='P').map(f=>[f.c+.5,f.r+.5]);
  let svg='';
  if(pts.length){const l=pts[pts.length-1];
    svg=`<svg id="path" viewBox="-1 -1 6 6" aria-hidden="true"><polyline points="${pts.map(q=>q.join(',')).join(' ')}" fill="none" stroke="var(--acc)" stroke-width=".09" stroke-linecap="round" stroke-linejoin="round" opacity=".7"/><circle cx="${l[0]}" cy="${l[1]}" r=".1" fill="var(--acc)"/></svg>`}
  $('maze').innerHTML=h+svg;

  $('ph').textContent=s.ph;$('ph').className=s.ph.split(' ')[0];$('msg').textContent=s.msg;
  document.querySelectorAll('.ln.on,.t.on').forEach(e=>e.classList.remove('on'));
  s.hl.forEach(i=>$('L'+i).classList.add('on'));
  if(s.tok>=0&&s.hl.includes(K.ex))$('T'+s.tok).classList.add('on');
  const box=$('codebox'),el=$('L'+s.hl[0]),last=$('L'+s.hl[s.hl.length-1]);
  if(el.offsetTop<box.scrollTop+10||last.offsetTop+last.offsetHeight>box.scrollTop+box.clientHeight-10)box.scrollTop=Math.max(0,el.offsetTop-box.clientHeight/3);

  $('stack').innerHTML=s.st.length?s.st.slice().reverse().map(f=>`<div class="fr"><span>solve(${f.r},${f.c})</span><span class="ds">${
    f.res.some(x=>x!==null)||f.dir>=0?order.map((k,i)=>{const st=f.res[i]===true?'yes':f.res[i]===false?'no':f.dir===i?'try':'';return `<span class="dch ${st}" title="${DIRS[k][3]}">${DIRS[k][2]}</span>`}).join(''):''
  }</span></div>`).join('')+'<div class="base">bottom of stack</div>':'<p class="empty">Empty. Only the main program is running.</p>';
  renderTrace(s);
  $('out').textContent=s.out.length?s.out.join('\n'):'(nothing printed yet)';
  $('sCalls').textContent=s.calls;$('sDepth').textContent=s.st.length;$('sMax').textContent=s.maxD;$('sBt').textContent=s.bts;
  $('count').textContent=`Step ${idx+1} / ${steps.length}`;$('scrub').value=idx;
  $('back').disabled=$('reset').disabled=idx===0;$('step').disabled=idx===steps.length-1;
}

function go(i){idx=Math.max(0,Math.min(steps.length-1,i));render();if(idx===steps.length-1)stop()}
function stop(){clearInterval(timer);timer=null;$('play').textContent='Play'}
function play(){if(editing)setEdit(false);if(idx===steps.length-1)idx=0;$('play').textContent='Pause';timer=setInterval(()=>go(idx+1),+$('speed').value)}
function rebuild(){stop();buildCode();trace();idx=0;render()}
function setEdit(on){editing=on;$('mzp').classList.toggle('editing',on);$('edit').textContent=on?'Done':'Edit maze';
  $('hint').textContent=on?'Click a cell to cycle: open → wall → exit → open.':'';if(on){stop();go(0)}}

$('step').onclick=()=>{stop();go(idx+1)};
$('back').onclick=()=>{stop();go(idx-1)};
$('reset').onclick=()=>{stop();go(0)};
$('play').onclick=()=>timer?stop():play();
$('speed').onchange=()=>{if(timer){stop();play()}};
$('scrub').oninput=e=>{stop();go(+e.target.value)};
$('order').onchange=e=>{order=e.target.value.split('');rebuild()};
$('edit').onclick=()=>setEdit(!editing);
$('orig').onclick=()=>{init=ORIG.map(r=>r.slice());rebuild()};
$('maze').onclick=e=>{
  const c=e.target.closest('[data-r]');if(!editing||!c)return;
  const r=+c.dataset.r,k=+c.dataset.c,nx={' ':'#','#':'E','E':' '};
  init[r][k]=nx[init[r][k]]||' ';rebuild();
};
document.addEventListener('keydown',e=>{
  if(/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;
  if(e.key==='ArrowRight'){e.preventDefault();stop();go(idx+1)}
  else if(e.key==='ArrowLeft'){e.preventDefault();stop();go(idx-1)}
  else if(e.key==='Home'){stop();go(0)}
  else if(e.key===' '&&e.target.tagName!=='BUTTON'){e.preventDefault();timer?stop():play()}
});
rebuild();
}
