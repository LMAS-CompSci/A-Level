/*
  Mining the basket data, one decision at a time
  OCR A-level Computer Science (H446) 2.2.2 Computational methods: data mining
  Original activity and teaching content by Andy; restyled for the site.
*/
{
const BASE=["Bread","Butter","Milk","Eggs","Jam"];
const items=()=>{const s=new Set(BASE);data.forEach(b=>b.forEach(x=>s.add(x)));return[...s]};
let edit=-1,isNew=false;
const ORIG=[["Bread","Butter","Milk"],["Bread","Butter"],["Milk","Eggs"],["Bread","Jam","Butter"],["Bread","Milk"],["Butter","Eggs"],["Bread","Butter","Eggs"],["Milk","Jam"],["Bread","Jam"],["Bread","Butter","Jam"]];
const Q1=[["Jam","Bread"],["Milk","Bread"],["Eggs","Butter"]];
let data=ORIG.map(b=>b.slice()),first="Jam",second="Bread",lang="ocr",steps=[],pos=-1,timer=null;
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const pct=x=>Math.round(x*100)+"%";
const CODE={ocr:[
["// baskets[] holds one list per basket","c"],['first = "F"',"setFirst"],['second = "S"',"setSecond"],["countFirst = 0","init1"],["countBoth = 0","init2"],
["for i = 0 to baskets.length - 1","loop"],["    if contains(baskets[i], first) then","ifFirst"],["        countFirst = countFirst + 1","incFirst"],
["        if contains(baskets[i], second) then","ifSecond"],["            countBoth = countBoth + 1","incBoth"],["        endif",""],["    endif",""],["next i",""],
["support = countBoth / baskets.length","support"],["confidence = countBoth / countFirst","conf"],['print("Support: " + str(support))',"print"],['print("Confidence: " + str(confidence))',"print"]],
py:[
["# baskets holds one list per basket","c"],['first = "F"',"setFirst"],['second = "S"',"setSecond"],["count_first = 0","init1"],["count_both = 0","init2"],
["for i in range(len(baskets)):","loop"],["    if first in baskets[i]:","ifFirst"],["        count_first += 1","incFirst"],["        if second in baskets[i]:","ifSecond"],["            count_both += 1","incBoth"],
["support = count_both / len(baskets)","support"],["confidence = count_both / count_first","conf"],['print(f"Support: {support:.0%}")',"print"],['print(f"Confidence: {confidence:.0%}")',"print"]]};
const HELP={ocr:"function contains(basket, item)\n    for j = 0 to basket.length - 1\n        if basket[j] == item then\n            return true\n        endif\n    next j\n    return false\nendfunction\n\n// A linear search: check each item in turn.",
py:"# Python's \"in\" does a linear search for you.\n# It is equivalent to:\ndef contains(basket, item):\n    for thing in basket:\n        if thing == item:\n            return True\n    return False"};
const VN={ocr:["countFirst","countBoth"],py:["count_first","count_both"]};

function stats(a,b,d){let fa=0,fb=0,both=0;for(const x of d){const ha=x.includes(a),hb=x.includes(b);if(ha)fa++;if(hb)fb++;if(ha&&hb)both++}const n=d.length;return{fa,fb,both,n,sup:n?both/n:0,conf:fa?both/fa:null,lift:fa&&fb?(both/fa)/(fb/n):null}}

function build(){
  steps=[];pos=-1;let cf=0,cb=0;const marks=data.map(()=>"");
  const snap=o=>steps.push(Object.assign({cf,cb,marks:marks.slice()},o));
  const F=esc(first),S=esc(second);
  snap({k:"setFirst",say:`Store the first item of the rule: <b>${F}</b>.`});
  snap({k:"setSecond",say:`Store the second item of the rule: <b>${S}</b>.`});
  snap({k:"init1",say:"Start the counter for baskets containing the first item at 0."});
  snap({k:"init2",say:"Start the counter for baskets containing both items at 0."});
  data.forEach((b,i)=>{
    const L=esc(b.join(", "));
    snap({k:"loop",i,cur:i,say:`i = ${i}, so the program looks at basket ${i+1}: ${L}.`});
    const h1=b.includes(first);
    if(!h1){marks[i]="no";snap({k:"ifFirst",i,cur:i,q:`Is ${F} in basket ${i+1}?`,dec:false,say:"False, so skip everything inside this if and move on to the next basket.",log:`Basket ${i+1}: ${F}? <b>no</b>, skip`,fl:0});return}
    snap({k:"ifFirst",i,cur:i,q:`Is ${F} in basket ${i+1}?`,dec:true,say:"True, so run the indented code inside this if."});
    cf++;marks[i]="first";
    snap({k:"incFirst",i,cur:i,say:`Add 1 to the first-item counter. It is now ${cf}.`,fl:1});
    const h2=b.includes(second);
    if(h2){
      snap({k:"ifSecond",i,cur:i,q:`Is ${S} in basket ${i+1} as well?`,dec:true,say:"True, so this basket contains both items."});
      cb++;marks[i]="both";
      snap({k:"incBoth",i,cur:i,say:`Add 1 to the both counter. It is now ${cb}.`,log:`Basket ${i+1}: ${F}? <b>yes</b> · ${S}? <b>yes</b>, both`,fl:2});
    }else snap({k:"ifSecond",i,cur:i,q:`Is ${S} in basket ${i+1} as well?`,dec:false,say:"False, so the both counter stays the same.",log:`Basket ${i+1}: ${F}? <b>yes</b> · ${S}? <b>no</b>`});
  });
  const n=data.length;
  snap({k:"support",say:`The loop has finished. Support = ${cb} ÷ ${n} = <b>${n?pct(cb/n):"?"}</b>.`,i:null});
  snap({k:"conf",say:cf?`Confidence = ${cb} ÷ ${cf} = <b>${pct(cb/cf)}</b>.`:`No basket contains ${F}, so the counter is 0 and this line divides by zero. The program would crash. Real code should check for this first.`,i:null,err:!cf});
  snap({k:"print",say:"Output the results.",i:null,done:true});
}

function renderCode(){
  const k=pos>=0?steps[pos].k:null;
  const lis=L=>CODE[L].map(([t,key])=>{
    let h=esc(t.replace('"F"',`"${first}"`).replace('"S"',`"${second}"`));
    h=key==="c"?`<span class="c">${h}</span>`:h.replace(/&quot;(.*?)&quot;/g,'<span class="s">&quot;$1&quot;</span>');
    return `<li class="${key&&key===k?"hl":""}">${h}</li>`}).join("");
  $("#code").innerHTML=lis(lang);
  // Hidden copy of the other language keeps the code column the same width on both tabs
  $("#code2").innerHTML=lis(lang==="ocr"?"py":"ocr");
  $("#help").textContent=HELP[lang];
  $("#n1").textContent=VN[lang][0];$("#n2").textContent=VN[lang][1];
}
function decHTML(s){
  if(!s)return `<div class="q">Ready to trace ${esc(first)} → ${esc(second)}</div><p>Press <b>Step</b> to run one line at a time, or <b>Run</b> to watch it all.</p>`;
  return (s.q?`<div class="q">${s.q}</div><span class="pill ${s.dec?"t":"f"}">${s.dec?"TRUE":"FALSE"}</span>`:"")+`<p>${s.say}</p>`;
}
function rswDone(){const last=steps[steps.length-1];return `baskets with both ÷ all baskets = ${last.cb} ÷ ${data.length}`}
function rcwDone(){const last=steps[steps.length-1];return last.cf?`baskets with both ÷ baskets with ${esc(first)} = ${last.cb} ÷ ${last.cf}`:"Division by zero: no basket contains the first item."}
function verdictHTML(p1,p2){
  const n=data.length,last=steps[steps.length-1];
  let m=`Rule found: ${esc(first)} → ${esc(second)}`+(last.cf?` (support ${pct(last.cb/n)}, confidence ${pct(last.cb/last.cf)}).`:" cannot be calculated.");
  if(p1||p2)m+=` Your prediction: ${esc(p1||"?")} and ${esc(p2||"?")}. Actual: ${last.cf} and ${last.cb}. `+((+p1===last.cf&&+p2===last.cb)?"Spot on.":"Where did your mental trace differ?");
  return m;
}
// Render every possible message once and reserve the tallest height, so boxes never grow or shrink during a run
function fixHeights(){
  const fit=(el,htmls)=>{const keep=el.innerHTML;el.style.minHeight="";let mx=0;
    htmls.forEach(h=>{el.innerHTML=h;mx=Math.max(mx,el.getBoundingClientRect().height)});
    el.innerHTML=keep;if(mx)el.style.minHeight=Math.ceil(mx)+"px"};
  fit($("#dec"),[null,...steps].map(decHTML));
  fit($("#rsw"),[rswDone(),"Shown when the program reaches the support line."]);
  fit($("#rcw"),[rcwDone(),"Shown when the program reaches the confidence line."]);
  const v=$("#verdict"),on=v.classList.contains("on");v.classList.add("on");
  fit(v,[verdictHTML("88","88").replace("Spot on.","Where did your mental trace differ?"),"When the program finishes, the rule it found and a check of your prediction appear here."]);
  v.classList.toggle("on",on);
}
let fhT;addEventListener("resize",()=>{clearTimeout(fhT);fhT=setTimeout(fixHeights,150)});
function render(){
  const s=pos>=0?steps[pos]:null;
  renderCode();
  const marks=s?s.marks:data.map(()=>"");
  $("#bk").innerHTML=data.map((b,i)=>`<tr class="${marks[i]} ${s&&s.cur===i?"cur":""}"><td>${i+1}</td><td>${esc(b.join(", ")||"(empty)")}</td><td class="e"><button data-ed="${i}" aria-label="Edit basket ${i+1}"${edit>=0?" disabled":""}>✎</button></td></tr>`+(edit===i?editor(i):"")).join("");
  $("#dec").innerHTML=decHTML(s);
  $("#vi").textContent=s&&s.i!=null&&s.i!==undefined?s.i:(s&&pos>steps.length-4?"done":"–");
  $("#v0").classList.toggle("word",$("#vi").textContent.length>2);
  $("#vf").textContent=s&&pos>=2?s.cf:"–";$("#vb").textContent=s&&pos>=3?s.cb:"–";
  ["v1","v2"].forEach((id,j)=>$("#"+id).classList.toggle("flash",!!s&&s.fl===j+1));
  $("#log").innerHTML=steps.slice(0,pos+1).filter(x=>x.log).reverse().map(x=>`<li>${x.log}</li>`).join("")||'<li style="color:var(--muted)">Each basket\'s decisions appear here.</li>';
  $("#prog").textContent=`Line ${Math.max(pos+1,0)} of ${steps.length} executed`;
  const n=data.length,last=steps[steps.length-1];
  const at=k=>steps.findIndex(x=>x.k===k)<=pos&&pos>=0;
  $("#rs").textContent=at("support")?pct(last.cb/n):"?";
  $("#rsw").innerHTML=at("support")?rswDone():"Shown when the program reaches the support line.";
  $("#rcf").textContent=at("conf")?(last.cf?pct(last.cb/last.cf):"Error"):"?";
  $("#rcw").innerHTML=at("conf")?rcwDone():"Shown when the program reaches the confidence line.";
  const v=$("#verdict");
  if(s&&s.done){v.innerHTML=verdictHTML($("#p1").value.trim(),$("#p2").value.trim());v.classList.add("on");}
  else{v.textContent="When the program finishes, the rule it found and a check of your prediction appear here.";v.classList.remove("on");}
  document.querySelectorAll(".pf").forEach(e=>e.textContent=first);
}
function stop(){clearInterval(timer);timer=null;$("#run").textContent="Run"}
function step(){if(pos<steps.length-1){pos++;render()}if(pos>=steps.length-1)stop()}
function reset(){stop();build();render();fixHeights()}
function opts(sel,val){sel.innerHTML=items().map(x=>`<option value="${esc(x)}"${x===val?" selected":""}>${esc(x)}</option>`).join("")}
function setRule(a,b){first=a;second=b;opts($("#f1"),a);opts($("#f2"),b);reset()}

$("#step").onclick=()=>{stop();step()};
$("#run").onclick=()=>{if(timer)return stop();if(pos>=steps.length-1){build()}$("#run").textContent="Pause";const go=()=>{clearInterval(timer);timer=setInterval(step,1100-$("#spd").value*100)};go();$("#spd").oninput=()=>{if(timer)go()}};
$("#end").onclick=()=>{stop();pos=steps.length-1;render()};
$("#reset").onclick=reset;
$("#f1").onchange=e=>{if(e.target.value===second){second=first;opts($("#f2"),second)}first=e.target.value;reset()};
$("#f2").onchange=e=>{if(e.target.value===first){first=second;opts($("#f1"),first)}second=e.target.value;reset()};
[["#t-ocr","ocr"],["#t-py","py"]].forEach(([id,l])=>$(id).onclick=()=>{lang=l;$("#t-ocr").setAttribute("aria-selected",l==="ocr");$("#t-py").setAttribute("aria-selected",l==="py");render()});
document.addEventListener("keydown",e=>{if(e.target.closest("input,textarea,select"))return;if(e.key==="ArrowRight"&&document.activeElement.closest("#tracer")){e.preventDefault();stop();step()}});
const toTracer=(a,b)=>{setRule(a,b);$("#tracer").scrollIntoView({behavior:"smooth"})};

/* Q1 */
const COLS=["Baskets with first item","Baskets with both","Support","Confidence"];
$("#q1b").innerHTML=Q1.map(([a,b],r)=>`<tr><td data-l="Rule"><span class="rule">${a} → ${b}</span><button class="tr" data-r="${r}">Trace</button></td>`+COLS.map((c,j)=>`<td data-l="${c}"><input type="text" id="q-${r}-${j}" aria-label="${a} to ${b}: ${c}"${j<2?' inputmode="numeric"':""}><span class="tip" id="t-${r}-${j}"></span></td>`).join("")+"</tr>").join("");
document.querySelectorAll(".q1 .tr").forEach(b=>b.onclick=()=>{const[a,c]=Q1[b.dataset.r];toTracer(a,c)});
function parse(v,isPct){v=v.trim().replace(/\s/g,"");if(!v)return null;if(v.includes("/")){const[a,b]=v.split("/").map(Number);return b?a/b*100:NaN}const hp=v.includes("%"),n=parseFloat(v.replace("%",""));if(isNaN(n))return NaN;return isPct&&!hp&&n<=1?n*100:n}
function answers(r){const[a,b]=Q1[r],s=stats(a,b,ORIG);return[s.fa,s.both,s.sup*100,s.conf*100]}
$("#chk").onclick=()=>{let ok=0,tot=0;Q1.forEach((_,r)=>{const A=answers(r);A.forEach((ans,j)=>{const el=$(`#q-${r}-${j}`),tip=$(`#t-${r}-${j}`),v=parse(el.value,j>1);tip.textContent="";el.classList.remove("ok","no");if(v===null)return;tot++;const good=j<2?v===ans:Math.abs(v-ans)<1.01;el.classList.add(good?"ok":"no");if(good){ok++;return}
  if(j===3&&Math.abs(v-A[2])<1.01)tip.textContent="That is the support. Divide by baskets with the first item.";
  else if(j===2&&Math.abs(v-A[3])<1.01)tip.textContent="That is the confidence. Support divides by all baskets.";
  else if(j===0)tip.textContent="Count every basket containing "+Q1[r][0]+".";
  else if(j===1)tip.textContent="Only count baskets with both items.";})});
  $("#score").textContent=tot?`${ok} of ${tot} answered correctly${tot<12?" (12 cells in total)":""}.`:"Fill in some cells first."};
$("#show").onclick=()=>{Q1.forEach((_,r)=>answers(r).forEach((a,j)=>{const el=$(`#q-${r}-${j}`);el.value=j<2?a:Math.round(a)+"%";el.classList.remove("no");el.classList.add("ok");$(`#t-${r}-${j}`).textContent=""}));$("#score").textContent="Answers shown."};

/* Q2 finder */
function finder(){
  const ms=+$("#ms").value,mc=+$("#mc").value;$("#mso").textContent=ms+"%";$("#mco").textContent=mc+"%";
  const rows=[],its=items();for(const a of its)for(const b of its)if(a!==b){const s=stats(a,b,data);if(s.fa)rows.push({a,b,s})}
  rows.sort((x,y)=>y.s.conf-x.s.conf||y.s.sup-x.s.sup);
  let pass=0;
  $("#rb").innerHTML=rows.map(({a,b,s})=>{const p=s.sup*100>=ms-1e-9&&s.conf*100>=mc-1e-9;if(p)pass++;return`<tr class="${p?"pass":"fail"}"><td><b>${esc(a)} → ${esc(b)}</b></td><td class="n">${pct(s.sup)}</td><td class="bcol"><div class="bar"><i style="width:${s.sup*100}%"></i></div></td><td class="n">${pct(s.conf)}</td><td class="bcol"><div class="bar c"><i style="width:${s.conf*100}%"></i></div></td><td class="n lift">${(s.lift==null?"n/a":s.lift.toFixed(2))}</td><td class="tag">${p?"Act on it":"Ignore"}</td><td><button class="tr" data-a="${esc(a)}" data-b="${esc(b)}">Trace</button></td></tr>`}).join("");
  $("#rb").querySelectorAll(".tr").forEach(b=>b.onclick=()=>toTracer(b.dataset.a,b.dataset.b));
  $("#rsum").textContent=`${pass} of ${rows.length} rules pass both thresholds. Each decision is one if statement: if support ≥ ${ms}% AND confidence ≥ ${mc}% then act on the rule.`;
}
["#ms","#mc"].forEach(id=>$(id).oninput=finder);
$("#lf").onchange=e=>$("#finder").classList.toggle("showlift",e.target.checked);

/* Q3 builder */

function cmp(){
  const rules=[...Q1,["Bread","Butter"]];
  $("#cmp").innerHTML=rules.map(([a,b])=>{const o=stats(a,b,ORIG),c=stats(a,b,data);const d=c.conf===null?0:Math.round(c.conf*100)-Math.round(o.conf*100);return`<tr><td>${a} → ${b}</td><td>${pct(o.conf)}</td><td class="${d>0?"up":d<0?"dn":""}">${c.conf===null?"n/a":pct(c.conf)}${d?` (${d>0?"+":""}${d})`:""}</td><td>${pct(c.sup)}</td></tr>`}).join("");
  const same=JSON.stringify(data)===JSON.stringify(ORIG);
  $("#cmpn").textContent=same?"Using the original data. Try the quick add and watch Jam → Bread.":`Now using ${data.length} basket${data.length>1?"s":""} (the original data had ${ORIG.length}).`;
  $("#mod").classList.toggle("on",!same);
  $("#chips").innerHTML=items().map(x=>`<label><input type="checkbox" value="${esc(x)}">${esc(x)}</label>`).join("");
}
function changed(){const its=items();if(!its.includes(first)||!its.includes(second)){first="Jam";second="Bread"}opts($("#f1"),first);opts($("#f2"),second);cmp();finder();reset()}
function editor(i){const b=data[i];return`<tr class="ed"><td colspan="3"><b>Edit basket ${i+1}</b><div class="chips">${items().map(x=>`<label><input type="checkbox" value="${esc(x)}"${b.includes(x)?" checked":""}>${esc(x)}</label>`).join("")}</div><input type="text" id="eother" maxlength="60" placeholder="Other items, e.g. Tea, Rice" aria-label="Other items, separated by commas"><div class="row"><button class="primary" data-act="save">Save</button><button data-act="cancel">Cancel</button><button data-act="del"${data.length<2?" disabled":""}>Delete basket</button></div><div class="msg" id="emsg" aria-live="polite"></div></td></tr>`}
const clean=x=>{x=x.trim().replace(/\s+/g," ").slice(0,20);return x?x[0].toUpperCase()+x.slice(1):""};
function setBusy(){["#step","#run","#end","#reset","#f1","#f2","#addb"].forEach(id=>$(id).disabled=edit>=0)}
function openEd(i){stop();edit=i;reset();setBusy();const f=$("#bk tr.ed input");if(f)f.focus()}
function closeEd(){edit=-1;isNew=false;setBusy()}
$("#bk").addEventListener("click",e=>{const b=e.target.closest("button");if(!b||b.disabled)return;
  if(b.dataset.ed!=null){isNew=false;openEd(+b.dataset.ed);return}
  const a=b.dataset.act;
  if(a==="cancel"){if(isNew)data.splice(edit,1);closeEd();changed()}
  else if(a==="del"){data.splice(edit,1);closeEd();changed()}
  else if(a==="save"){const its=[...$("#bk").querySelectorAll(".ed input:checked")].map(x=>x.value),known=items();
    $("#eother").value.split(",").map(clean).filter(Boolean).forEach(x=>{const k=known.find(y=>y.toLowerCase()===x.toLowerCase())||x;if(!its.includes(k))its.push(k)});
    if(!its.length){$("#emsg").textContent="A basket needs at least one item. Use Delete basket to remove it.";return}
    data[edit]=its;closeEd();changed()}});
$("#bk").addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.id==="eother"){e.preventDefault();$('#bk [data-act="save"]').click()}if(e.key==="Escape"&&edit>=0)$('#bk [data-act="cancel"]').click()});
$("#addb").onclick=()=>{data.push([]);isNew=true;openEd(data.length-1)};
$("#add").onclick=()=>{const b=[...document.querySelectorAll("#chips input:checked")].map(x=>x.value);if(!b.length){$("#cmpn").textContent="Tick at least one item first.";return}data.push(b);document.querySelectorAll("#chips input").forEach(x=>x.checked=false);changed()};
$("#addjm").onclick=()=>{data.push(["Milk","Jam"]);changed()};
$("#rst").onclick=$("#rst2").onclick=()=>{data=ORIG.map(b=>b.slice());closeEd();changed()};

document.querySelectorAll("[data-copy]").forEach(b=>b.onclick=async()=>{try{await navigator.clipboard.writeText($("#"+b.dataset.copy).textContent);b.textContent="Copied"}catch(e){b.textContent="Select and copy"}setTimeout(()=>b.textContent="Copy",1800)});

opts($("#f1"),first);opts($("#f2"),second);build();render();finder();cmp();fixHeights();
}
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fixHeights);
