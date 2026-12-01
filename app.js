const $=s=>document.querySelector(s),peso=n=>Number(n||0).toLocaleString('en-PH',{style:'currency',currency:'PHP'});

const GC=['Tithes','Offering','Mission','Vehicle','Love Gift','Sacrificial','First Fruit'],EC=['Utilities','Salaries','Supplies','Maintenance','Outreach','Events','Transportation'];

const MO=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],uid=()=>Math.random().toString(36).slice(2,9),today=new Date().toISOString().slice(0,10);

const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

let db,mem={};
const ls={get:k=>{try{return localStorage.getItem(k)}catch(e){return mem[k]||null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){mem[k]=v}}};

function seed(){let s=7;
const r=n=>(s=(s*9301+49297)%233280)/233280*n,d={g:[],e:[],c:[],t:[]};

for(let m=0;
m<11;
m++){GC.forEach((c,i)=>{if(i<3||r(1)>.5)d.g.push({id:uid(),date:`2026-${String(m+1).padStart(2,'0')}-${String(8+Math.floor(r(19))).padStart(2,'0')}`,cat:c,amt:Math.round((c=='Tithes'?42000:c=='Offering'?18000:6000)*(.7+r(.6))),desc:c+' collection',rem:'',ref:'GV-'+(1000+d.g.length)})});

EC.forEach((c,i)=>{if(i<3||r(1)>.6)d.e.push({id:uid(),date:`2026-${String(m+1).padStart(2,'0')}-${String(3+Math.floor(r(24))).padStart(2,'0')}`,cat:c,desc:c+' expense',amt:Math.round((c=='Salaries'?38000:9000)*(.7+r(.6))),ref:'EX-'+(2000+d.e.length),rem:'',receipt:''})})}
d.g.forEach(r=>{const x=new Date(r.date+'T00:00:00Z');
x.setUTCDate(x.getUTCDate()-x.getUTCDay());
r.date=x.toISOString().slice(0,10)});
d.c=[['Building fund pledge',250000,175000,'2026-02-01','2026-12-31'],['Mission trip support',80000,80000,'2026-03-10','2026-08-15'],['Youth camp sponsorship',45000,0,'2026-09-01','2027-01-20'],['Church van loan',120000,60000,'2026-01-05','2027-03-31']].map(a=>({id:uid(),name:a[0],exp:a[1],ful:a[2],rec:a[3],dl:a[4]}));

d.t=[['Sanctuary roof repair','Replace roofing sheets',300000,185000,'2026-01-01','2026-12-31'],['Scholarship fund','Support 5 students',150000,150000,'2026-02-01','2026-10-31'],['Sound system upgrade','New speakers and mixer',90000,22000,'2026-08-01','2027-02-28']].map(a=>({id:uid(),name:a[0],desc:a[1],amt:a[2],col:a[3],start:a[4],dl:a[5]}));
return d}
try{db=JSON.parse(ls.get('bfads_v1'))}catch(e){}const defM=()=>Array.from({length:10},(_,i)=>({id:'m'+i,name:'Sample Member '+String(i+1).padStart(2,'0')}));
if(!db||!db.g)db=seed();
db.m=db.m||defM();

const save=()=>{ls.set('bfads_v1',JSON.stringify(db))};

function toast(m,e){const t=document.createElement('div');
t.className='toast'+(e?' e':'');
t.textContent=m;
document.body.append(t);
setTimeout(()=>t.remove(),2600)}
function theme(){const r=document.documentElement,d=r.dataset.theme==='dark'||(!r.dataset.theme&&matchMedia('(prefers-color-scheme:dark)').matches);
r.dataset.theme=d?'light':'dark';
render()}
const sum=(a,k)=>a.reduce((s,r)=>s+(+r[k]||0),0),st=c=>c.ful>=c.exp?'Completed':c.ful>0?'Partially Fulfilled':'Pending',tcls=s=>s[0]=='C'?'t-c':s[0]=='P'&&s[1]=='a'?'t-f':'t-p';

const pct=(a,b)=>b?Math.min(100,a/b*100):0,pgb=(a,b)=>`<div class="pg ${a>=b?'ok':''}"><i style="width:${pct(a,b)}%"></i></div>`;

const inP=(d,p)=>{if(!p||p=='all')return 1;
const n=new Date(),x=new Date(d);
if(x.getFullYear()!=n.getFullYear())return 0;
return p=='year'||(p=='month'&&x.getMonth()==n.getMonth())||(p=='quarter'&&Math.floor(x.getMonth()/3)==Math.floor(n.getMonth()/3))};

const PAGES=[['dash','📊','Dashboard'],['g','🙏','Givings'],['col','📋','Sunday Collection'],['mon','🗓️','Monthly Record'],['mem','👥','Members'],['e','🧾','Expenses'],['c','🤝','Commitments'],['t','🎯','Target Amount'],['ana','📈','Analytics'],['frm','📝','Forms'],['calc','🧮','Computation'],['rep','📑','Reports'],['xl','📗','Excel'],['bk','💾','Backup'],['set','⚙️','Settings']];

let page=(location.hash||'#dash').slice(1),ui={},F={p:'all',c:'',s:'new'},charts={};

$('#nav').innerHTML=PAGES.map(p=>`<a data-p="${p[0]}" href="#${p[0]}"><i>${p[1]}</i><span>${p[2]}</span></a>`).join('');

$('#dt').textContent=new Date().toLocaleDateString('en-PH',{weekday:'short',year:'numeric',month:'long',day:'numeric'});

$('#tg').onclick=()=>$('#app').classList.toggle('col');

$('#nav').onclick=e=>{if(innerWidth<760)$('#app').classList.remove('col')};

addEventListener('hashchange',()=>{page=(location.hash||'#dash').slice(1);
render()});

function mk(id,cfg){const el=document.getElementById(id);
if(!el||!window.Chart)return;
charts[id]&&charts[id].destroy();
cfg.options={responsive:true,animation:{duration:800,easing:'easeOutQuart'},plugins:{legend:{display:cfg.type=='doughnut'||cfg.data.datasets.length>1},tooltip:{callbacks:{label:c=>`${c.label||c.dataset.label}: ${peso(c.parsed.y??c.parsed)}`}}},scales:cfg.type=='doughnut'?{}:{y:{ticks:{callback:v=>'₱'+v.toLocaleString('en-PH')}}},...cfg.options};
if(cfg.type=='doughnut')delete cfg.options.scales;
charts[id]=new Chart(el,cfg)}
const PAL=["#007771","#66d6ea","#2c3e50","#0a9a93","#9fe3ee","#4a6572","#00b3aa"];

const mon=(a,k)=>MO.map((_,i)=>a.filter(r=>new Date(r.date).getMonth()==i&&new Date(r.date).getFullYear()==2026).reduce((s,r)=>s+r[k],0));

const by=(a,cats)=>cats.map(c=>sum(a.filter(r=>r.cat==c),'amt'));

function flt(a){return a.filter(r=>inP(r.date,F.p)&&(!F.c||r.cat==F.c))}
function filterBar(){return `<div class="bar noprint"><select onchange="F.p=this.value;render()">${[['all','All time'],['month','This month'],['quarter','This quarter'],['year','This year']].map(o=>`<option value="${o[0]}" ${F.p==o[0]?'selected':''}>${o[1]}</option>`).join('')}</select><select onchange="F.c=this.value;render()"><option value="">All categories</option>${[...GC,...EC].map(c=>`<option ${F.c==c?'selected':''}>${c}</option>`).join('')}</select><select onchange="F.s=this.value;render()">${[['new','Newest to oldest'],['old','Oldest to newest'],['hi','Amount descending'],['lo','Amount ascending']].map(o=>`<option value="${o[0]}" ${F.s==o[0]?'selected':''}>${o[1]}</option>`).join('')}</select></div>`}
const srt=(a,s,dk='date',ak='amt')=>[...a].sort((x,y)=>s=='new'?y[dk].localeCompare(x[dk]):s=='old'?x[dk].localeCompare(y[dk]):s=='hi'?y[ak]-x[ak]:x[ak]-y[ak]);

function tot(){const g=flt(db.g),e=flt(db.e),I=sum(g,'amt'),E=sum(e,'amt'),T=sum(db.t,'amt'),C=sum(db.t,'col');
return{g,e,I,E,N:I-E,com:sum(db.c,'exp')-sum(db.c,'ful'),T,rt:T-C}}
function head(t,l){return `<h1>${t}</h1><p class="lead">${l}</p><span class="demo">Demonstration data · stored in this browser only</span>`}
function dash(){const x=tot();
const k=[['Money Received',x.I],['Money Spent',x.E],['Money Left',x.N],['Pledges Total',sum(db.c,'exp')],['Goal Amount',x.T],['Goal Remaining',x.rt]];

const rec=srt([...x.g.map(r=>({...r,type:'Income'})),...x.e.map(r=>({...r,type:'Expense'}))],F.s).slice(0,8);

$('#main').innerHTML=head('Dashboard','Your church’s money at a glance. Start by adding a record.')+`<div class="steps noprint"><button class="step" onclick="location.hash='col'">1. Enter Sunday collection<small>Type what each envelope contains</small></button><button class="step" onclick="location.hash='mon'">2. See the monthly record<small>Every Sunday in one table</small></button><button class="step" onclick="location.hash='rep'">3. Print or export reports<small>PDF or Excel</small></button></div><div class="bar noprint"><button class="btn gold" onclick="openForm('g')">+ Add giving</button><button class="btn" onclick="openForm('e')">+ Add expense</button><button class="btn sec" onclick="location.hash='rep'">View reports</button></div>`+filterBar()+`<div class="cards">${k.map((c,i)=>`<div class="card k ${i==2?'g':''}"><div class="l">${c[0]}</div><div class="v ${i==2?(c[1]>=0?'up':'dn'):''}">${peso(c[1])}</div></div>`).join('')}</div>
<div class="grid2"><div class="card"><h3>Monthly income</h3><canvas id="c1"></canvas></div><div class="card"><h3>Monthly expenses</h3><canvas id="c2"></canvas></div><div class="card"><h3>Income versus expenses</h3><canvas id="c3"></canvas></div><div class="card"><h3>Givings distribution</h3><canvas id="c4"></canvas></div></div>
<div class="grid2"><div class="card"><h3>Financial summary</h3><div class="fm"><span>Income</span><b>${peso(x.I)}</b></div><div class="fm"><span>Expenses</span><b>${peso(x.E)}</b></div><div class="fm"><span>Net balance</span><b class="${x.N>=0?'up':'dn'}">${peso(x.N)}</b></div><div class="fm"><span>Status</span><b class="${x.N>=0?'up':'dn'}">${x.N>=0?'Surplus of '+peso(x.N):'Deficit of '+peso(-x.N)}</b></div></div>
<div class="card"><h3>Recent transactions</h3><div class="tw"><table>${rec.map(r=>`<tr><td>${r.date}</td><td>${esc(r.cat)}</td><td class="n ${r.type=='Income'?'up':'dn'}">${r.type=='Income'?'':'−'}${peso(r.amt)}</td></tr>`).join('')||'<tr><td>No records match these filters.</td></tr>'}</table></div></div></div>`;

const gi=mon(x.g,'amt'),ex=mon(x.e,'amt');
mk('c1',{type:'bar',data:{labels:MO,datasets:[{label:'Income',data:gi,backgroundColor:'#007771'}]}});
mk('c2',{type:'bar',data:{labels:MO,datasets:[{label:'Expenses',data:ex,backgroundColor:'#2c3e50'}]}});
mk('c3',{type:'line',data:{labels:MO,datasets:[{label:'Income',data:gi,borderColor:'#007771'},{label:'Expenses',data:ex,borderColor:'#2c3e50'}]}});
mk('c4',{type:'doughnut',data:{labels:GC,datasets:[{data:by(x.g,GC),backgroundColor:PAL}]}})}
function ana(){const x=tot(),gi=mon(x.g,'amt'),ex=mon(x.e,'amt'),net=gi.map((v,i)=>v-ex[i]);
let c=0;

$('#main').innerHTML=head('Analytics','Charts follow your filters and current records.')+filterBar()+`<div class="grid2">${[['a1','Monthly income'],['a2','Monthly expenses'],['a3','Income versus expenses'],['a4','Givings category distribution'],['a5','Expense category distribution'],['a6','Financial trend (cumulative net)'],['a7','Surplus and deficit by month']].map(c=>`<div class="card"><h3>${c[1]}</h3><canvas id="${c[0]}"></canvas></div>`).join('')}</div>`;

mk('a1',{type:'bar',data:{labels:MO,datasets:[{data:gi,backgroundColor:'#007771'}]}});
mk('a2',{type:'bar',data:{labels:MO,datasets:[{data:ex,backgroundColor:'#2c3e50'}]}});
mk('a3',{type:'line',data:{labels:MO,datasets:[{label:'Income',data:gi,borderColor:'#007771'},{label:'Expenses',data:ex,borderColor:'#2c3e50'}]}});
mk('a4',{type:'doughnut',data:{labels:GC,datasets:[{data:by(x.g,GC),backgroundColor:PAL}]}});
mk('a5',{type:'doughnut',data:{labels:EC,datasets:[{data:by(x.e,EC),backgroundColor:PAL}]}});
mk('a6',{type:'line',data:{labels:MO,datasets:[{data:net.map(v=>c+=v),borderColor:'#007771',fill:true,backgroundColor:'#00777122'}]}});
mk('a7',{type:'bar',data:{labels:MO,datasets:[{data:net,backgroundColor:net.map(v=>v>=0?'#2b8a57':'#c0453a')}]}})}

/* CRUD modules */
const M={g:{t:'Givings',one:'giving',dk:'date',ak:'amt',cats:GC,cf:r=>r.cat,fields:[['date','Transaction date','date',1],['cat','Category','sel',1,GC],['amt','Amount (PHP)','num',1],['desc','Description','text',1],['ref','Reference number','text',1],['rem','Remarks','text']],cols:[['Date',r=>r.date],['Category',r=>esc(r.cat)],['Member',r=>esc(r.mem||'—')],['Description',r=>esc(r.desc)],['Reference',r=>esc(r.ref)],['Remarks',r=>esc(r.rem)],['Amount',r=>peso(r.amt),1]]},
e:{t:'Expenses',one:'expense',dk:'date',ak:'amt',cats:EC,cf:r=>r.cat,fields:[['date','Expense date','date',1],['cat','Expense category','sel',1,EC],['desc','Description','text',1],['amt','Amount (PHP)','num',1],['ref','Reference number','text',1],['receipt','Receipt attachment','file'],['rem','Remarks','text']],cols:[['Date',r=>r.date],['Category',r=>esc(r.cat)],['Description',r=>esc(r.desc)],['Reference',r=>esc(r.ref)],['Receipt',r=>esc(r.receipt)||'—'],['Amount',r=>peso(r.amt),1]]},
c:{t:'Commitments',one:'commitment',dk:'rec',ak:'exp',cats:['Pending','Partially Fulfilled','Completed'],cf:r=>st(r),fields:[['name','Commitment name','text',1],['exp','Expected amount (PHP)','num',1],['ful','Amount fulfilled (PHP)','num',1],['rec','Date recorded','date',1],['dl','Deadline','date',1]],cols:[['Commitment',r=>esc(r.name)],['Expected',r=>peso(r.exp),1],['Fulfilled',r=>peso(r.ful),1],['Remaining',r=>peso(Math.max(0,r.exp-r.ful)),1],['Progress',r=>pgb(r.ful,r.exp)],['Recorded',r=>r.rec],['Deadline',r=>r.dl],['Status',r=>`<span class="tag ${tcls(st(r))}">${st(r)}</span>`]]},
t:{t:'Target Amount',one:'target',dk:'start',ak:'amt',cats:[],cf:r=>'',fields:[['name','Target name','text',1],['desc','Description','text'],['amt','Target amount (PHP)','num',1],['col','Amount collected (PHP)','num',1],['start','Start date','date',1],['dl','Deadline','date',1]],cols:[['Target',r=>esc(r.name)+'<br><small>'+esc(r.desc)+'</small>'],['Target',r=>peso(r.amt),1],['Collected',r=>peso(r.col),1],['Remaining',r=>peso(Math.max(0,r.amt-r.col)),1],['Progress',r=>pgb(r.col,r.amt)+Math.round(pct(r.col,r.amt))+'%'],['Start',r=>r.start],['Deadline',r=>r.dl]]}};

function list(k){const m=M[k],s=ui[k]||(ui[k]={q:'',f:'',s:'new'});

$('#main').innerHTML=head(m.t,{g:'Record and subtotal every giving category.',e:'Track spending with references and receipts.',c:'Monitor pledges and what remains.',t:'Track progress toward funding goals.'}[k])+
(k=='g'||k=='e'?`<div class="chips" id="chips"></div>`:'')+`<div class="bar noprint"><input placeholder="Search ${m.t.toLowerCase()}" value="${esc(s.q)}" oninput="ui.${k}.q=this.value;draw('${k}')"><select onchange="ui.${k}.s=this.value;draw('${k}')">${[['new','Newest first'],['old','Oldest first'],['hi','Amount high–low'],['lo','Amount low–high']].map(o=>`<option value="${o[0]}" ${s.s==o[0]?'selected':''}>${o[1]}</option>`).join('')}</select>${m.cats.length&&k=='c'?`<select onchange="ui.c.f=this.value;draw('c')"><option value="">All statuses</option>${m.cats.map(c=>`<option ${s.f==c?'selected':''}>${c}</option>`).join('')}</select>`:''}<div class="sp"></div><button class="btn gold" onclick="openForm('${k}')">Add ${m.one}</button></div><div class="card tw"><table id="tb"></table></div>`;
draw(k)}
function draw(k){const m=M[k],s=ui[k],q=s.q.toLowerCase(),all=db[k];

if(k=='g'||k=='e'){$('#chips').innerHTML=`<div class="chip ${!s.f?'on':''}" onclick="ui.${k}.f='';draw('${k}')">All<small>${peso(sum(all,'amt'))}</small></div>`+m.cats.map(c=>`<div class="chip ${s.f==c?'on':''}" onclick="ui.${k}.f='${c}';draw('${k}')">${c}<small>${peso(sum(all.filter(r=>r.cat==c),'amt'))}</small></div>`).join('')}
const rows=srt(all.filter(r=>(!s.f||m.cf(r)==s.f)&&JSON.stringify(r).toLowerCase().includes(q)),s.s,m.dk,m.ak);

const tf=k=='c'?`<td colspan="1">Total</td><td class="n">${peso(sum(rows,'exp'))}</td><td class="n">${peso(sum(rows,'ful'))}</td><td class="n">${peso(rows.reduce((a,r)=>a+Math.max(0,r.exp-r.ful),0))}</td><td colspan="4"></td>`:k=='t'?`<td>Total</td><td class="n">${peso(sum(rows,'amt'))}</td><td class="n">${peso(sum(rows,'col'))}</td><td class="n">${peso(rows.reduce((a,r)=>a+Math.max(0,r.amt-r.col),0))}</td><td colspan="3"></td>`:`<td colspan="${m.cols.length-1}">${k=='g'?'Subtotal':'Total expenses'} (${rows.length} records)</td><td class="n">${peso(sum(rows,'amt'))}</td>`;

$('#tb').innerHTML=`<thead><tr>${m.cols.map(c=>`<th class="${c[2]?'n':''}">${c[0]}</th>`).join('')}<th class="noprint"></th></tr></thead><tbody>${rows.map(r=>`<tr>${m.cols.map(c=>`<td class="${c[2]?'n':''}">${c[1](r)}</td>`).join('')}<td class="noprint"><button class="btn sm sec" onclick="openForm('${k}','${r.id}')">Edit</button> <button class="btn sm del" onclick="del('${k}','${r.id}')">Delete</button></td></tr>`).join('')||`<tr><td colspan="9">No records yet. Use Add ${m.one} to create one.</td></tr>`}</tbody><tfoot><tr>${tf}<td></td></tr></tfoot>`}
function openForm(k,id){const m=M[k],r=id?db[k].find(x=>x.id==id):{};
const f=m.fields.map(f=>{const v=r[f[0]]??(f[2]=='date'?today:'');
return `<div class="f"><label>${f[1]}${f[3]?' *':''}</label>${f[2]=='sel'?`<select name="${f[0]}">${f[4].map(o=>`<option ${v==o?'selected':''}>${o}</option>`).join('')}</select>`:f[2]=='file'?`<input type="file" name="${f[0]}" accept="image/*,.pdf"><small>${esc(v)}</small>`:`<input name="${f[0]}" type="${f[2]=='num'?'number':f[2]}" ${f[2]=='num'?'step="0.01" min="0"':''} value="${esc(v)}">`}<div class="err" data-e="${f[0]}"></div></div>`}).join('');

$('#ovl').innerHTML=`<div class="ov" onclick="if(event.target==this)closeM()"><div class="md" role="dialog"><h3>${id?'Edit':'Add'} ${m.one}</h3><div id="fm">${f}</div><div class="bar"><button class="btn" onclick="submitF('${k}','${id||''}')">Save</button><button class="btn sec" onclick="closeM()">Cancel</button></div></div></div>`}
const closeM=()=>$('#ovl').innerHTML='';

function submitF(k,id){const m=M[k],o={};
let ok=1;
m.fields.forEach(f=>{const el=document.querySelector(`#fm [name=${f[0]}]`);
let v=f[2]=='file'?(el.files[0]?.name||(id&&db[k].find(x=>x.id==id)[f[0]])||''):el.value.trim(),e='';
if(f[3]&&!v)e='This field is required.';
else if(f[2]=='num'&&(isNaN(v)||+v<0))e='Enter a valid amount.';
document.querySelector(`[data-e=${f[0]}]`).textContent=e;
if(e)ok=0;
o[f[0]]=f[2]=='num'?+v:v});

if(ok&&k=='c'&&o.ful>o.exp){ok=0;
document.querySelector('[data-e=ful]').textContent='Fulfilled amount cannot exceed the expected amount.'}
if(ok&&k=='t'&&o.dl<o.start){ok=0;
document.querySelector('[data-e=dl]').textContent='Deadline must be after the start date.'}
if(!ok)return toast('Please fix the highlighted fields.',1);

if(id)Object.assign(db[k].find(x=>x.id==id),o);
else db[k].push({id:uid(),...o});
save();
closeM();
toast(m.t+' saved.');
render()}
function del(k,id){$('#ovl').innerHTML=`<div class="ov"><div class="md"><h3>Delete this ${(M[k]||{one:'member'}).one}?</h3><p>This removes the record from the browser and cannot be undone.</p><div class="bar"><button class="btn del" id="cd">Delete</button><button class="btn sec" onclick="closeM()">Cancel</button></div></div></div>`;
$('#cd').onclick=()=>{db[k]=db[k].filter(x=>x.id!=id);
save();
closeM();
toast('Record deleted.');
render()}}
function frm(){$('#main').innerHTML=head('Forms','Open a form to add a new record. Required fields are marked *.')+`<div class="cards">${Object.keys(M).map(k=>`<div class="card"><h3>${M[k].t}</h3><button class="btn gold" onclick="openForm('${k}')">New ${M[k].one}</button></div>`).join('')}</div>`}

/* Calculator */
let ex='';

function calcKey(k){const d=$('#cd2');
if(k=='C')ex='';
else if(k=='⌫')ex=ex.slice(0,-1);
else if(k=='='){try{if(!/^[\d+\-*/.% ()]*$/.test(ex))throw 0;
ex=String(+(Function('"use strict";return ('+ex.replace(/(\d+\.?\d*)%/g,'($1/100)')+')')()).toFixed(2))}catch(e){ex='';
toast('Invalid calculation',1)}}else ex+=k;
d.textContent=ex||'0'}
function calcAuto(){const x=tot(),k=db.c,t=db.t;
$('#main').innerHTML=head('Computation','Every figure recalculates as records change.')+`<div class="grid2"><div class="card"><h3>Calculator</h3><div class="calc"><div class="disp" id="cd2">0</div>${['C','⌫','%','/','7','8','9','*','4','5','6','-','1','2','3','+','0','.','=',''].map(b=>b?`<button class="${'/*-+='.includes(b)?'op':''}" onclick="calcKey('${b}')">${b=='*'?'×':b=='/'?'÷':b}</button>`:'<span></span>').join('')}</div></div>
<div class="card"><h3>Automatic computations (all records)</h3>${[['Total income',sum(db.g,'amt')],['Total expenses',sum(db.e,'amt')],['Net balance',sum(db.g,'amt')-sum(db.e,'amt')],['Remaining commitments',sum(k,'exp')-sum(k,'ful')],['Remaining target',sum(t,'amt')-sum(t,'col')]].map(r=>`<div class="fm"><span>${r[0]}</span><b>${peso(r[1])}</b></div>`).join('')}<div class="fm"><span>${sum(db.g,'amt')>=sum(db.e,'amt')?'Surplus':'Deficit'}</span><b>${peso(Math.abs(sum(db.g,'amt')-sum(db.e,'amt')))}</b></div><div class="fm"><span>Overall target progress</span><b>${pct(sum(t,'col'),sum(t,'amt')).toFixed(1)}%</b></div></div></div>`}
function calc(){calcAuto();
const c=document.querySelector('.grid2 .card'),D=[1000,500,200,100,50,20,10,5,1];
c.innerHTML=`<h3>Tithe computation</h3><div class="f"><label>Member</label><select id="tn" onchange="tcalc()"><option value="">Select member</option>${db.m.map(m=>`<option value="${m.id}">${esc(m.name)}</option>`).join('')}</select></div><div class="f"><label>Income (PHP)</label><input id="ti" type="number" min="0" step="0.01" oninput="tcalc()"></div><div class="f"><label>Tithe rate (%)</label><input id="tr" type="number" value="10" min="0" oninput="tcalc()"></div><div class="fm"><span>Tithes recorded this year</span><b id="ty">${peso(0)}</b></div><div class="fm"><span>Tithe due</span><b id="to">${peso(0)}</b></div><div class="fm"><span>Income after tithe</span><b id="tl">${peso(0)}</b></div><div class="bar"><button class="btn gold" onclick="tadd()">Add tithe to Givings</button></div><h3 style="margin-top:16px">Cash count</h3><div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">${D.map(d=>`<div class="f"><label>₱${d} × pieces</label><input type="number" min="0" class="dn" data-d="${d}" oninput="tcalc()"></div>`).join('')}</div><div class="fm"><span>Cash total</span><b id="ct">${peso(0)}</b></div><div class="bar"><select id="cc">${GC.map(g=>`<option>${g}</option>`).join('')}</select><button class="btn gold" onclick="cadd()">Add cash total to Givings</button></div>`}
function tcalc(){const i=+$('#ti').value||0,r=+$('#tr').value||0,t=Math.round(i*r)/100;
$('#to').textContent=peso(t);
{const mid=$('#tn').value;
$('#ty').textContent=peso(sum(db.g.filter(r=>r.cat=='Tithes'&&r.mid==mid&&r.date.startsWith(today.slice(0,4))),'amt'))}$('#tl').textContent=peso(i-t);
let s=0;
document.querySelectorAll('.dn').forEach(e=>s+=(+e.value||0)*e.dataset.d);
$('#ct').textContent=peso(s);
return[t,s]}
function gadd(cat,amt,desc,m){if(!(amt>0))return toast('Enter an amount first.',1);
db.g.push({id:uid(),date:today,cat,amt,desc,rem:'',ref:'GV-'+(1000+db.g.length),mid:m?.id,mem:m?.name});
save();
toast('Added to Givings.');
render()}
const tadd=()=>{const m=db.m.find(x=>x.id==$('#tn').value);
if(!m)return toast('Select a member first.',1);
gadd('Tithes',tcalc()[0],'Tithe',m)},cadd=()=>gadd($('#cc').value,tcalc()[1],'Cash count');

const sundays=ym=>{const [y,m]=ym.split('-').map(Number),o=[],d=new Date(Date.UTC(y,m-1,1));
while(d.getUTCMonth()==m-1){if(d.getUTCDay()==0)o.push(d.toISOString().slice(0,10));
d.setUTCDate(d.getUTCDate()+1)}return o};

const lastSun=()=>{const d=new Date();
d.setDate(d.getDate()-d.getDay());
return new Date(d.getTime()-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)};

let CD=null,MR={ym:today.slice(0,7),cat:''};
const ANON={id:'_anon',name:'Unnamed / loose offering'};

function sunList(){const b=new Date(lastSun()+'T00:00:00Z'),o=[];
for(let i=-4;
i<=60;
i++){const d=new Date(b);
d.setUTCDate(d.getUTCDate()-7*i);
o.push(d.toISOString().slice(0,10))}if(!o.includes(CD))o.push(CD);
return o.sort().reverse()}
function pCol(){CD=CD||lastSun();
const rows=[ANON,...db.m];

$('#main').innerHTML=head('Sunday Collection','Type what each envelope contains. Row and column totals are computed automatically.')+`<div class="bar noprint"><select id="cdt" onchange="CD=this.value;pCol()">${sunList().map(d=>`<option value="${d}" ${d==CD?'selected':''}>Sunday, ${new Date(d+'T00:00:00Z').toLocaleDateString('en-PH',{month:'long',day:'numeric',year:'numeric',timeZone:'UTC'})}</option>`).join('')}</select><input id="cq" placeholder="Find member" oninput="cfind()"><div class="sp"></div><b>Total collected: <span id="cgt">${peso(0)}</span></b><button class="btn gold" onclick="csave()">Save collection</button></div>${new Date(CD+'T00:00:00').getDay()?'<p class="err">This date is not a Sunday.</p>':''}<div class="card tw"><table id="ct2"><thead><tr><th>Member</th>${GC.map(c=>`<th class="n">${c}</th>`).join('')}<th class="n">Total</th></tr></thead><tbody>${rows.map(m=>`<tr data-n="${esc(m.name).toLowerCase()}"><td>${esc(m.name)}</td>${GC.map(c=>{const v=sum(db.g.filter(r=>r.date==CD&&r.mid==m.id&&r.cat==c&&String(r.ref).startsWith('ENV')),'amt');
return `<td class="n"><input type="number" min="0" step="0.01" style="width:100px" data-m="${m.id}" data-c="${c}" value="${v||''}" oninput="ctot()"></td>`}).join('')}<td class="n rt"></td></tr>`).join('')}</tbody><tfoot><tr><td>Total</td>${GC.map(c=>`<td class="n ft"></td>`).join('')}<td class="n" id="gt"></td></tr></tfoot></table></div>`;
ctot()}
function ctot(){const cs=GC.map(()=>0);
let g=0;
document.querySelectorAll('#ct2 tbody tr').forEach(tr=>{let s=0;
tr.querySelectorAll('input').forEach((i,j)=>{const v=+i.value||0;
s+=v;
cs[j]+=v});
tr.querySelector('.rt').textContent=s?peso(s):'–';
g+=s});
document.querySelectorAll('#ct2 .ft').forEach((f,j)=>f.textContent=peso(cs[j]));
$('#gt').textContent=peso(g);
$('#cgt').textContent=peso(g)}
function cfind(){const q=$('#cq').value.toLowerCase();
document.querySelectorAll('#ct2 tbody tr').forEach(t=>t.style.display=t.dataset.n.includes(q)?'':'none')}
function csave(){if(new Date(CD+'T00:00:00').getDay())return toast('Choose a Sunday date.',1);
const ins=[...document.querySelectorAll('#ct2 input')];
if(ins.some(i=>i.value&&(isNaN(i.value)||+i.value<0)))return toast('Amounts must be zero or more.',1);
db.g=db.g.filter(r=>!(r.date==CD&&String(r.ref).startsWith('ENV')));
let n=0;
ins.forEach(i=>{const a=+i.value;
if(a>0){const m=[ANON,...db.m].find(x=>x.id==i.dataset.m);
db.g.push({id:uid(),date:CD,cat:i.dataset.c,amt:a,desc:'Sunday envelope',rem:'',ref:'ENV-'+CD,mid:m.id,mem:m.name});
n++}});
save();
toast(n+' entries saved for '+CD+'.')}
function pMon(){const ds=new Set(sundays(MR.ym)),g=db.g.filter(r=>r.date.startsWith(MR.ym)&&(!MR.cat||r.cat==MR.cat));
g.forEach(r=>ds.add(r.date));
const D=[...ds].sort(),ids=new Set([...db.m.map(m=>m.id),'_anon']),hit=(r,m)=>m.id===''?!ids.has(r.mid):r.mid==m.id,sh=d=>d.slice(8)+' '+MO[+d.slice(5,7)-1],tt=r=>[...r,r.slice(1).reduce((a,b)=>a+b,0)],ft=r=>['Total',...D.map((_,i)=>r.reduce((s,x)=>s+x[i+1],0)),r.reduce((s,x)=>s+x[x.length-1],0)];

const mr=[...db.m,ANON,{id:'',name:'Unassigned (older records)'}].map(m=>tt([m.name,...D.map(d=>sum(g.filter(r=>r.date==d&&hit(r,m)),'amt'))])).filter((r,i)=>r[r.length-1]>0||i<db.m.length);

const cr=GC.filter(c=>!MR.cat||c==MR.cat).map(c=>tt([c,...D.map(d=>sum(g.filter(r=>r.date==d&&r.cat==c),'amt'))])),am=[...D.map((_,i)=>i+1),D.length+1];

window.MT={a:{title:'Monthly giving record by member – '+MR.ym,head:['Member',...D.map(sh),'Total'],rows:mr,foot:ft(mr),am},b:{title:'Monthly giving record by category – '+MR.ym,head:['Category',...D.map(sh),'Total'],rows:cr,foot:ft(cr),am}};

const tbl=o=>`<div class="card tw"><h3>${o.title}</h3><table><thead><tr>${o.head.map((h,i)=>`<th class="${i?'n':''}">${h}</th>`).join('')}</tr></thead><tbody>${o.rows.map(r=>`<tr>${r.map((v,i)=>`<td class="${i?'n':''}">${i?(v?peso(v):'–'):esc(v)}</td>`).join('')}</tr>`).join('')}</tbody><tfoot><tr>${o.foot.map((v,i)=>`<td class="${i?'n':''}">${i?peso(v):v}</td>`).join('')}</tr></tfoot></table></div>`;

$('#main').innerHTML=head('Monthly Record','Replaces the handwritten book: every Sunday of the month in one table.')+`<div class="bar noprint"><input type="month" value="${MR.ym}" onchange="MR.ym=this.value||MR.ym;pMon()"><select onchange="MR.cat=this.value;pMon()"><option value="">All givings</option>${GC.map(c=>`<option ${MR.cat==c?'selected':''}>${c}</option>`).join('')}</select><button class="btn" onclick="print()">Print</button><button class="btn gold" onclick="monX()">Export to Excel</button></div>`+tbl(MT.a)+'<br>'+tbl(MT.b)}
function monX(){const o={...R};
R.from=MR.ym+'-01';
R.to=MR.ym+'-31';
xlsx(MT.a,'BFADS-monthly-'+MR.ym);
Object.assign(R,o)}
function pMem(){$('#main').innerHTML=head('Members','These names appear on the Sunday Collection sheet. This page is for finance staff only.')+`<div class="grid2"><div class="card"><h3>Add members</h3><div class="f"><label>Paste names, one per line</label><textarea id="mn" rows="6"></textarea></div><button class="btn gold" onclick="addMem()">Add names</button></div><div class="card tw"><h3>${db.m.length} members</h3><table>${db.m.map(m=>`<tr><td><input value="${esc(m.name)}" onchange="renMem('${m.id}',this.value)"></td><td><button class="btn sm del" onclick="del('m','${m.id}')">Delete</button></td></tr>`).join('')||'<tr><td>No members yet. Paste names on the left.</td></tr>'}</table></div></div>`}
function addMem(){const n=[...new Set($('#mn').value.split('\n').map(s=>s.trim()).filter(Boolean))].filter(s=>!db.m.some(m=>m.name.toLowerCase()==s.toLowerCase()));
if(!n.length)return toast('Type at least one new name.',1);
n.forEach(s=>db.m.push({id:uid(),name:s}));
db.m.sort((a,b)=>a.name.localeCompare(b.name));
save();
toast(n.length+' members added.');
pMem()}
function renMem(id,v){v=v.trim();
if(!v)return toast('Name cannot be empty.',1);
const m=db.m.find(x=>x.id==id);
m.name=v;
db.g.forEach(r=>{if(r.mid==id)r.mem=v});
save();
toast('Name updated.')}

/* Reports */
let R={type:'monthly',from:'2026-01-01',to:'2026-12-31',cat:''};

const grp=(f)=>{const g=db.g.filter(r=>r.date>=R.from&&r.date<=R.to&&(!R.cat||r.cat==R.cat)),e=db.e.filter(r=>r.date>=R.from&&r.date<=R.to&&(!R.cat||r.cat==R.cat)),m={};
g.forEach(r=>(m[f(r.date)]??={i:0,x:0}).i+=r.amt);
e.forEach(r=>(m[f(r.date)]??={i:0,x:0}).x+=r.amt);
const ks=Object.keys(m).sort();
return{head:['Period','Income','Expenses','Net'],am:[1,2,3],rows:ks.map(k=>[k,m[k].i,m[k].x,m[k].i-m[k].x]),foot:['Total',...[1,2,3].map(i=>ks.reduce((s,k)=>s+[0,m[k].i,m[k].x,m[k].i-m[k].x][i],0))]}};

function build(type){const rg=r=>r.date>=R.from&&r.date<=R.to&&(!R.cat||r.cat==R.cat);
const T={daily:['Daily Financial Report',()=>grp(d=>d)],monthly:['Monthly Financial Report',()=>grp(d=>d.slice(0,7))],quarterly:['Quarterly Financial Report',()=>grp(d=>d.slice(0,4)+' Q'+(Math.floor((+d.slice(5,7)-1)/3)+1))],annual:['Annual Financial Report',()=>grp(d=>d.slice(0,4))],summary:['Income and Expense Summary',()=>{const a=[...GC.map(c=>['Income',c,sum(db.g.filter(r=>r.cat==c&&rg(r)),'amt')]),...EC.map(c=>['Expense',c,sum(db.e.filter(r=>r.cat==c&&rg(r)),'amt')])].filter(r=>!R.cat||r[1]==R.cat);
return{head:['Type','Category','Amount'],am:[2],rows:a,foot:['Net','',sum(db.g.filter(rg),'amt')-sum(db.e.filter(rg),'amt')]}}],
g:['Givings Report',()=>{const a=srt(db.g.filter(rg),'old');
return{head:['Date','Category','Description','Reference','Remarks','Amount'],am:[5],rows:a.map(r=>[r.date,r.cat,r.desc,r.ref,r.rem,r.amt]),foot:['Total','','','','',sum(a,'amt')]}}],
e:['Expenses Report',()=>{const a=srt(db.e.filter(rg),'old');
return{head:['Date','Category','Description','Reference','Remarks','Amount'],am:[5],rows:a.map(r=>[r.date,r.cat,r.desc,r.ref,r.rem,r.amt]),foot:['Total','','','','',sum(a,'amt')]}}],
c:['Commitment Report',()=>({head:['Commitment','Expected','Fulfilled','Remaining','Deadline','Status'],am:[1,2,3],rows:db.c.map(r=>[r.name,r.exp,r.ful,r.exp-r.ful,r.dl,st(r)]),foot:['Total',sum(db.c,'exp'),sum(db.c,'ful'),sum(db.c,'exp')-sum(db.c,'ful'),'','']})],
t:['Target Progress Report',()=>({head:['Target','Target amount','Collected','Remaining','Progress %','Deadline'],am:[1,2,3],rows:db.t.map(r=>[r.name,r.amt,r.col,r.amt-r.col,+pct(r.col,r.amt).toFixed(1),r.dl]),foot:['Total',sum(db.t,'amt'),sum(db.t,'col'),sum(db.t,'amt')-sum(db.t,'col'),'','']})]};
const o=T[type][1]();
o.title=T[type][0];
return o}
const fc=(v,i,o)=>o.am.includes(i)&&typeof v=='number'?peso(v):esc(v);

function repHtml(o){return `<h3>BFADS – ${o.title}</h3><p class="lead">${R.from} to ${R.to}${R.cat?' · '+esc(R.cat):''}</p><div class="tw"><table><thead><tr>${o.head.map((h,i)=>`<th class="${o.am.includes(i)?'n':''}">${h}</th>`).join('')}</tr></thead><tbody>${o.rows.map(r=>`<tr>${r.map((v,i)=>`<td class="${o.am.includes(i)?'n':''}">${fc(v,i,o)}</td>`).join('')}</tr>`).join('')||'<tr><td>No records in this range.</td></tr>'}</tbody><tfoot><tr>${o.foot.map((v,i)=>`<td class="${o.am.includes(i)?'n':''}">${fc(v,i,o)}</td>`).join('')}</tr></tfoot></table></div>`}
async function dl(name,data){let d=null;
try{d=window.claude?await window.claude.use('downloads'):null}catch(e){}if(!d){const a=document.createElement('a');
a.href=URL.createObjectURL(new Blob([data]));
a.download=name;
document.body.append(a);
a.click();
a.remove();
setTimeout(()=>URL.revokeObjectURL(a.href),4000);
return toast('File ready: '+name)}try{await d.save({filename:name,data});
toast('File ready: '+name)}catch(e){if(e.code!='declined')toast('Could not save the file.',1)}}
function xlsx(o,name){if(!window.XLSX)return toast('Excel library did not load. Check your internet connection.',1);
const wb=XLSX.utils.book_new(),aoa=[['BFADS – Baptist Financial Accounting Department System'],[o.title],['Range: '+R.from+' to '+R.to+' · Generated '+today],[],o.head,...o.rows,o.foot],ws=XLSX.utils.aoa_to_sheet(aoa);
Object.keys(ws).forEach(a=>{if(a[0]!='!'&&ws[a].t=='n'&&o.am.includes(XLSX.utils.decode_cell(a).c))ws[a].z='"₱"#,##0.00'});
ws['!cols']=o.head.map(()=>({wch:22}));
XLSX.utils.book_append_sheet(wb,ws,'Report');
dl(name+'.xlsx',XLSX.write(wb,{type:'array',bookType:'xlsx'}))}
function rep(){$('#main').innerHTML=head('Financial Reports','Choose a report, then print, save as PDF or export to Excel.')+`<div class="bar noprint"><select onchange="R.type=this.value;rep()">${[['daily','Daily'],['monthly','Monthly'],['quarterly','Quarterly'],['annual','Annual'],['g','Givings'],['e','Expenses'],['c','Commitments'],['t','Target progress'],['summary','Income and expense summary']].map(o=>`<option value="${o[0]}" ${R.type==o[0]?'selected':''}>${o[1]}</option>`).join('')}</select><input type="date" value="${R.from}" onchange="R.from=this.value;rep()"><input type="date" value="${R.to}" onchange="R.to=this.value;rep()"><select onchange="R.cat=this.value;rep()"><option value="">All categories</option>${[...GC,...EC].map(c=>`<option ${R.cat==c?'selected':''}>${c}</option>`).join('')}</select><button class="btn" onclick="print()">Print</button><button class="btn sec" onclick="toast('Choose “Save as PDF” in the print dialog');print()">Export to PDF</button><button class="btn gold" onclick="xlsx(build(R.type),'BFADS-'+R.type)">Export to Excel</button></div><div class="card">${repHtml(build(R.type))}</div>`}

/* Excel */
let IMP=null;

function xl(){$('#main').innerHTML=head('Excel Integration','Export your records or import a spreadsheet after a validation preview.')+`<div class="card"><h3>Export to Excel</h3><div class="bar">${[['g','Givings'],['e','Expenses'],['c','Commitments'],['t','Target amounts'],['monthly','Monthly report'],['annual','Annual report'],['summary','Financial summary']].map(o=>`<button class="btn sec" onclick="xlsx(build('${o[0]}'),'BFADS-${o[0]}')">${o[1]}</button>`).join('')}</div></div><br><div class="card"><h3>Import from Excel</h3><p class="lead">Required columns: Date, Category, Amount. Optional: Description, Reference, Remarks.</p><div class="bar"><select id="it"><option value="g">Import as givings</option><option value="e">Import as expenses</option></select><input type="file" id="fi" accept=".xlsx,.xls,.csv"></div><div id="pv"></div></div>`;

$('#fi').onchange=async e=>{if(!window.XLSX)return toast('Excel library did not load. Check your internet connection.',1);
const f=e.target.files[0];
if(!f)return;
const wb=XLSX.read(await f.arrayBuffer()),j=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{defval:''}),k=$('#it').value,hd=j[0]?Object.keys(j[0]).map(h=>h.toLowerCase().trim()):[],miss=['date','category','amount'].filter(c=>!hd.includes(c));

if(miss.length)return $('#pv').innerHTML=`<p class="err">Missing required columns: ${miss.join(', ')}. Fix the file and upload again.</p>`;

const nd=v=>typeof v=='number'?new Date(Math.round((v-25569)*864e5)).toISOString().slice(0,10):String(v).slice(0,10);

IMP=j.map(r=>{const o={};
Object.keys(r).forEach(h=>o[h.toLowerCase().trim()]=r[h]);
const x={id:uid(),date:nd(o.date),cat:String(o.category).trim(),amt:+o.amount,desc:o.description||'',ref:o.reference||'',rem:o.remarks||'',receipt:''};
x.bad=!o.date||!x.cat||!(x.amt>=0)||o.amount===''?'Missing or invalid value':'';
x.dup=!x.bad&&db[k].some(y=>y.date==x.date&&y.amt==x.amt&&y.cat==x.cat)?'Possible duplicate':'';
return x});
IMP.k=k;

const ok=IMP.filter(r=>!r.bad&&!r.dup).length;

$('#pv').innerHTML=`<div class="tw"><table><thead><tr><th>Date</th><th>Category</th><th class="n">Amount</th><th>Description</th><th>Check</th></tr></thead><tbody>${IMP.slice(0,50).map(r=>`<tr><td>${esc(r.date)}</td><td>${esc(r.cat)}</td><td class="n">${peso(r.amt)}</td><td>${esc(r.desc)}</td><td class="${r.bad?'dn':r.dup?'':'up'}">${r.bad||r.dup||'Valid'}</td></tr>`).join('')}</tbody></table></div><p>${ok} of ${IMP.length} rows are ready. Invalid rows and possible duplicates are skipped.</p><button class="btn gold" onclick="confirmImp()" ${ok?'':'disabled'}>Confirm import</button>`};
}
function confirmImp(){const a=IMP.filter(r=>!r.bad&&!r.dup).map(({bad,dup,...r})=>r);
db[IMP.k].push(...a);
save();
IMP=null;
toast(a.length+' records imported.');
xl()}

/* Backup */
function bk(){const h=JSON.parse(ls.get('bfads_hist')||'[]');
$('#main').innerHTML=head('Backup and Restore','Frontend demonstration: backups are JSON files you download.')+`<div class="card"><p><b>Status:</b> ${h.length?'Last backup '+new Date(h[0].t).toLocaleString('en-PH'):'No backup yet'}. Automated server backups need a future backend; this browser copy is not a secure database.</p><div class="bar"><button class="btn gold" onclick="backup()">Create and download backup</button><label class="btn sec">Restore backup<input type="file" accept=".json" hidden onchange="restore(this.files[0])"></label></div></div><br><div class="card"><h3>Backup history</h3><table>${h.map(r=>`<tr><td>${new Date(r.t).toLocaleString('en-PH')}</td><td>${r.n} records</td></tr>`).join('')||'<tr><td>Nothing yet.</td></tr>'}</table></div>`}
function backup(){const n=db.g.length+db.e.length+db.c.length+db.t.length,h=JSON.parse(ls.get('bfads_hist')||'[]');
h.unshift({t:Date.now(),n});
ls.set('bfads_hist',JSON.stringify(h.slice(0,20)));
dl('bfads-backup-'+today+'.json',JSON.stringify({app:'BFADS',version:1,data:db},null,1));
bk()}
async function restore(f){if(!f)return;
try{const j=JSON.parse(await f.text());
if(j.app!='BFADS'||!j.data?.g||!j.data?.e||!j.data?.c||!j.data?.t)throw 0;
db=j.data;
db.m=db.m||[];
save();
toast('Backup restored.');
bk()}catch(e){toast('That file is not a valid BFADS backup.',1)}}
function set(){$('#main').innerHTML=head('Settings','Currency is fixed to the Philippine Peso (PHP, ₱).')+`<div class="card"><div class="bar"><button class="btn sec" onclick="theme()">Switch light or dark theme</button><button class="btn del" onclick="if(confirm('Reset all data to the demonstration set?')){db=seed();db.m=defM();save();toast('Demo data restored.');render()}">Reset demonstration data</button></div></div>`}
let lastP;
function render(){Object.values(charts).forEach(c=>c.destroy());
charts={};
document.querySelectorAll('#nav a').forEach(a=>a.classList.toggle('on',a.dataset.p==page));
const P={dash,ana,frm,calc,rep,xl,bk,set,col:pCol,mon:pMon,mem:pMem};
(P[page]||(()=>list(M[page]?page:'g')))();
if(!M[page]&&!P[page])page='g';
if(lastP!=page){const m=$('#main');
m.classList.remove('pg-in');
void m.offsetWidth;
m.classList.add('pg-in');
setTimeout(()=>m.classList.remove('pg-in'),1000);
lastP=page}}
render();
