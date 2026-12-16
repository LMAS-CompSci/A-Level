/*
  Tracing recursiveTotal(value): call stack and trace table
  (exam-style question: recursiveTotal(9))
  OCR A-level Computer Science (H446) 2.2.1 Recursion
  Original animation and teaching content by Andy; restyled for the site.
  Every step is worked out in advance, so Back is always exact.
*/
{
const CODE=[
 "function recursiveTotal(value)",
 "  if value <= 1 then",
 "    return 2",
 "  elseif value MOD 3 = 0 then",
 "    return value + recursiveTotal(value - 2)",
 "  else",
 "    return value + recursiveTotal(value - 1)",
 "  endif",
 "endfunction"];
const fn=v=>`recursiveTotal(${v})`;
let steps=[],START=9;
let S;
function buildSteps(start){
steps=[];START=start;
S={stack:[],rows:[],line:0,badge:'',br:false,say:'',ask:'',final:''};
const snap=(line,badge,say,o={})=>{S.line=line;S.badge=badge;S.say=say;S.br=!!o.r;S.ask=o.ask||'';steps.push(JSON.parse(JSON.stringify(S)))};

snap(0,'',`We will trace <b>${fn(start)}</b>. Each call gets its own copy of <code>value</code>, kept in a <b>stack frame</b>. Press <b>Next</b> to begin.`);

let v=start,prevLn=0;
while(true){
  S.stack.forEach(f=>f.isNew=false);
  S.stack.push({v,st:'running',isNew:true});
  S.rows.push({v,ret:'',kind:''});
  const top=S.stack[S.stack.length-1],row=S.rows[S.rows.length-1];
  snap(1,'',v===start
    ?`The program calls <b>${fn(start)}</b>. A frame is pushed onto the stack with <code>value = ${start}</code>.`
    :`Line ${prevLn} calls <b>${fn(v)}</b>. The caller is paused. A new frame is pushed with its own <code>value = ${v}</code>.`);
  S.stack.forEach(f=>f.isNew=false);
  const base=v<=1;
  snap(2,`${v} <= 1 → ${base?'True':'False'}`,base
    ?`<b>${v} &lt;= 1 is True.</b> This is the <b>base case</b>, so no more recursive calls will be made.`
    :`<b>${v} &lt;= 1 is False</b>, so this is not the base case. Check the elseif.`,
    {ask:base?'':''});
  if(base){
    top.st='ret';top.ret=2;row.ret='2';row.kind='k';
    snap(3,'return 2','Line 3 returns <b>2</b>. This is the first value we actually know. Now the stack can <b>unwind</b>.',{r:true,ask:S.stack.length>1?`Predict: what will ${fn(S.stack[S.stack.length-2].v)} return?`:''});
    break;
  }
  const even=v%3===0,n=even?v-2:v-1,ln=even?5:7;
  snap(4,`${v} MOD 3 = ${((v%3)+3)%3} → ${even?'True':'False'}`,even
    ?`<b>${v} MOD 3 = 0</b>, so ${v} is a multiple of 3. Line 5 runs, which subtracts <b>2</b>.`
    :`<b>${v} MOD 3 = ${((v%3)+3)%3}</b>, not 0, so ${v} is not a multiple of 3. The else branch runs: line 7 subtracts <b>1</b>.`);
  top.st='wait';top.n=n;top.ln=ln;row.ret=`${v} + ${fn(n)}`;row.kind='p';
  snap(ln,`${v} + ${fn(n)}`,`To return, this call needs the answer to <b>${fn(n)}</b>. It cannot finish yet, so it <b>waits</b> on the stack while a new call is made.`,
    {ask:v===start?'Predict: which value will the next call receive?':''});
  prevLn=ln;v=n;
}

let r=2;
for(let i=S.stack.length-2;i>=0;i--){
  const child=S.stack.pop(),f=S.stack[i],sum=f.v+r;
  f.st='ret';f.ret=sum;f.calc=`${f.v} + ${r}`;
  S.rows[i].ret=`${f.v} + ${r} = ${sum}`;S.rows[i].kind='k';
  snap(f.ln,`${f.v} + ${r} = ${sum}`,
    `<b>${fn(child.v)}</b> returned <b>${r}</b>, so its frame is <b>popped</b> off the stack. Back in the call where <code>value = ${f.v}</code>, line ${f.ln} can finish: <b>${f.v} + ${r} = ${sum}</b>.`,
    {r:true,ask:i>0?`Predict: what will ${fn(S.stack[i-1].v)} return?`:''});
  r=sum;
}
S.stack.pop();S.final=String(r);
snap(9,'',`The first call, <b>${fn(start)}</b>, returns <b>${r}</b>. Its frame is popped and the stack is empty. <b>Final return value: ${r}</b>.`);
}
buildSteps(9);

const $=id=>document.getElementById(id);
let i=0,timer=null,revealed=false;


const MS=['The function calls itself…','…such as line 05 / 07','Each recursive call will create a new copy of the values in the function…','…and add all of the values of the copy the call is being made from to a stack','There is a base case // condition that stops the recursive calls…','…condition in line 02','There may be more than one base case'];
function earned(upto){
  const got=new Set();
  for(let k=0;k<=upto;k++){const s=steps[k];
    if((s.line===5||s.line===7)&&s.stack.some(f=>f.st==='wait'))got.add(0).add(1);
    if(s.line===1&&s.stack.length>1)got.add(2).add(3);
    if(s.line===2&&/True/.test(s.badge))got.add(4).add(5);}
  return got;
}
function nowPoints(s){const n=new Set();
  if((s.line===5||s.line===7)&&s.stack.length&&s.stack[s.stack.length-1].st==='wait')n.add(0).add(1);
  if(s.line===1&&s.stack.length>1)n.add(2).add(3);
  if(s.line===2&&/True/.test(s.badge))n.add(4).add(5);
  return n}
const MSB=['1 mark for the final return value 31 (in working or answer space)','First call with 9 and second call with 7','Remaining calls 6, 4, 3','Final call value 1','Adding/showing return values (2 + 3 + 4 + 6 + 7 + 9)'];
function earnedB(s){const g=new Set(),vs=s.rows.map(r=>r.v);
  if(vs.includes(7))g.add(1);
  if(vs.includes(4)&&vs.includes(3))g.add(2);
  if(vs.includes(1))g.add(3);
  if(s.rows.length&&s.rows.every(r=>r.kind==='k'))g.add(4);
  if(s.final==='31')g.add(0);
  return g}
function renderB(){
  const s=steps[i],p=steps[i-1];
  if(START!==9){
    $('msb').innerHTML=MSB.map(t=>`<li><i></i><span>${t}</span></li>`).join('');
    $('tallyb').textContent='These mark points are for recursiveTotal(9). Load 9 to watch them tick off.';return}
  const g=earnedB(s),before=p?earnedB(p):new Set();
  $('msb').innerHTML=MSB.map((t,k)=>`<li class="${g.has(k)?'got':''}${g.has(k)&&!before.has(k)?' now':''}"><i>${g.has(k)?'✓':''}</i><span>${t}</span></li>`).join('');
  $('tallyb').textContent=g.size?`${g.size} of 5 marks so far.`+(g.size===3?' Stopping here, without unwinding, is the "half the table" answer.':''):'1 mark for the answer, 4 for working. Points light up as the table fills in.';
}
function renderExtras(){
  renderB();
  const s=steps[i],got=earned(i),now=nowPoints(s);
  $('ms').innerHTML=MS.map((t,k)=>`<li class="${got.has(k)?'got':''}${now.has(k)?' now':''}"><i>${got.has(k)?'✓':''}</i><span>${t}</span></li>`).join('');
  $('tally').textContent=got.size?`Points shown so far: ${got.size} → ${Math.min(3,got.size)} of 3 marks. "More than one base case" doesn't apply here: this function has only one (line 02).`:'Points light up as the trace shows each feature. 1 mark each, maximum 3.';
  const baseAt=steps.findIndex(x=>x.line===3);
  const ph=$('phase');
  if(i===0){ph.className='phase';ph.innerHTML='';}
  else if(i<baseAt){ph.className='phase down';ph.innerHTML='<b>▼ Winding:</b> each call waits on the stack. The return column can\'t be filled in yet.';}
  else if(i<steps.length-1){ph.className='phase up';ph.innerHTML='<b>▲ Unwinding:</b> the base case has returned. Work back <b>up</b> the table, replacing each call with a number.';}
  else{ph.className='phase up';ph.innerHTML='<b>✓ Unwound:</b> every row has a number. This is the complete table the exam wants.';}
  const rows=s.rows.length,done=s.rows.filter(r=>r.kind==='k').length;
  $('resolved').innerHTML=rows&&i>=baseAt?`Rows with a number: <b>${done} of ${rows}</b>${done<rows?'. Keep unwinding: stopping here is how students lose half the marks.':'.'}`:rows?`Rows with a number: <b>0 of ${rows}</b>. Nothing can be worked out until the base case is reached.`:'';
}
function render(){
  const s=steps[i],hold=$('predict').checked&&s.ask&&!revealed;
  $('code').innerHTML=CODE.map((t,k)=>{
    const on=s.line===k+1,b=on&&s.badge?`<span class="badge${s.br?' r':''}">${s.badge}</span>`:'';
    return `<div class="ln${on?' on':''}"><span class="n">${String(k+1).padStart(2,'0')}</span><span>${t}</span>${b}</div>`}).join('');
  const st=s.stack;
  $('stack').innerHTML=st.length?st.slice().reverse().map((f,k)=>{
    const isTop=k===0,cls=f.st==='ret'?'done':isTop?'top':'';
    const txt=f.st==='running'?'running…':f.st==='wait'?`<span class="wait">waiting for ${fn(f.n)}</span>`:`<span class="got">returns ${f.calc?f.calc+' = ':''}${f.ret}</span>`;
    return `<div class="frame ${cls}${f.isNew?' new':''}"><div class="h"><span>${fn(f.v)}</span><span>value = ${f.v}</span></div><div class="st">${txt}</div></div>`}).join('')
    :`<div class="empty">${i===0?'Empty: nothing called yet':'Empty: all calls have returned'}</div>`;
  const rows=s.rows.map((r,k)=>{
    const cur=st.length&&k===st.length-1&&s.line!==0;
    const ret=r.kind==='p'?`<span class="p">${r.ret}</span>`:r.kind==='k'?`<span class="k">${r.ret}</span>`:'';
    return `<tr class="${cur?'cur':''}"><td>${fn(r.v)}</td><td class="v">${r.v}</td><td class="rt">${ret}</td></tr>`});
  while(rows.length<8)rows.push('<tr><td></td><td class="v"></td><td class="rt"></td></tr>');
  $('rows').innerHTML=rows.join('');
  $('final').textContent=s.final;
  $('final-h').textContent=fn(START);
  let fb='';
  if(i===steps.length-1){const g=$('guess').value.trim();
    if(g!==''){fb=`<span class="ask">You predicted ${g.replace(/[^0-9-]/g,'')||'?'}. `+(+g===+s.final?'Spot on.':`The answer is ${s.final}. Look back up the trace table to see where your trace went differently.`)+'</span>';}}
  $('say').innerHTML=s.say+fb+(s.ask&&$('predict').checked?`<span class="ask">${s.ask}${hold?' Then press Next.':''}</span>`:'');
  renderExtras();
  $('count').textContent=`Step ${i+1} of ${steps.length}`;
  $('prog').style.width=(i/(steps.length-1)*100)+'%';
  $('back').disabled=i===0;$('next').disabled=i===steps.length-1;
}
function go(d){
  const n=Math.max(0,Math.min(steps.length-1,i+d));
  if(n===i){stop();return}
  i=n;render();
  if(i===steps.length-1)stop();
}
function stop(){clearInterval(timer);timer=null;$('play').textContent='Play'}
function play(){
  if(timer){stop();return}
  if(i===steps.length-1){i=0;render()}
  $('play').textContent='Pause';
  timer=setInterval(()=>go(1),+$('speed').value);
}
$('next').addEventListener('click',()=>{stop();go(1)});
$('back').addEventListener('click',()=>{stop();go(-1)});
$('restart').addEventListener('click',()=>{stop();i=0;render()});
$('play').addEventListener('click',play);
$('speed').addEventListener('change',()=>{if(timer){stop();play()}});
$('predict').addEventListener('change',()=>{if($('predict').checked)stop();render()});
document.addEventListener('keydown',e=>{
  if(/SELECT|INPUT/.test(e.target.tagName))return;
  if(e.key==='ArrowRight'){stop();go(1)}
  else if(e.key==='ArrowLeft'){stop();go(-1)}
  else if(e.key===' '&&e.target.tagName!=='BUTTON'){e.preventDefault();play()}
});
function load(){
  const raw=$('param').value.trim(),n=Number(raw);
  if(raw===''||!Number.isInteger(n)||n<-5||n>30){$('param-err').textContent='Enter a whole number from -5 to 30.';return}
  $('param-err').textContent='';stop();buildSteps(n);i=0;
  render();
}
$('param-form').addEventListener('submit',e=>{e.preventDefault();load()});
$('guess').addEventListener('input',()=>{if(i===steps.length-1)render()});
render();
}
