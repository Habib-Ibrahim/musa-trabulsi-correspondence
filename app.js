'use strict';
const {nodes, pairs, letters, categories} = window.correspondence;
const bookUrl='https://doi.org/10.1515/9783111649276';
const project='https://github.com/Habib-Ibrahim/musa-trabulsi-correspondence';
const $=i=>document.getElementById(i), el=x=>document.querySelector(x), esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),norm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f\u064b-\u065f]/g,'').toLowerCase().replace(/['ʻ’ʿʼ.\-ʾ‘]/g,'').replace(/\s+/g,' ').trim();
const icons={map:'M5 10 10 5 19 8 18 18 7 19Z M5 10 18 18 M7 19 10 5 M19 8 7 19 M3 10a2 2 0 1 0 4 0a2 2 0 1 0-4 0 M8 5a2 2 0 1 0 4 0a2 2 0 1 0-4 0 M17 8a2 2 0 1 0 4 0a2 2 0 1 0-4 0',letter:'M3 5H21V19H3Z M3 6 12 13 21 6',list:'M9 5H21 M9 12H21 M9 19H21 M3 5 4 6 6 3 M3 12 4 13 6 10 M3 19 4 20 6 17',book:'M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20',save:'M12 3V15 M7 10 12 15 17 10 M4 15V20H20V15',find:'M17 10.5A6.5 6.5 0 1 1 4 10.5A6.5 6.5 0 1 1 17 10.5 M15.5 15.5 21 21',plus:'M4 12H20 M12 4V20',minus:'M4 12H20',fit:'M9 4H4V9 M15 4H20V9 M4 15V20H9 M20 15V20H15',arrow:'M3 12H21 M15 6 21 12 15 18',chev:'M9 5 16 12 9 19',back:'M21 12H3 M9 6 3 12 9 18',x:'M5 5 19 19 M5 19 19 5',stack:'M3 8 12 3 21 8 12 13Z M3 12 12 17 21 12 M3 16 12 21 21 16',reset:'M4 9A8 8 0 1 1 5 17 M4 4V10H10',go:'M6 18 18 6 M6 6H18V18',focus:'M12 2V6 M12 18V22 M2 12H6 M18 12H22 M20 12A8 8 0 1 1 4 12A8 8 0 1 1 20 12',up:'M12 21V3 M5 10 12 3 19 10'};
const ic=k=>'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[k]+'"/></svg>';

const N=new Map(nodes.map(n=>[n.id,n])), E=new Map();
const name=i=>N.get(Number(i)).name, nm=i=>esc(name(i)),key=(s,t)=>[s,t].sort((a,b)=>a-b).join('-');
const has=(p,i)=>p.s===i||p.t===i,peer=(p,i)=>p.s===i?p.t:p.s,ord=(a,b)=>b.size-a.size||a.name.localeCompare(b.name);
for(const n of nodes)n.size=0;
for(const p of pairs){
  p.id=p.k=key(p.s,p.t);
  E.set(p.id,p);
  N.get(p.s).size++;N.get(p.t).size++;
}
const color=['#147c73','#356692','#985476','#b68431','#c55734','#8073a3','#96a785','#b05c31','#607c3f','#a0484d','#62759d','#4d899b'];
const hue=i=>color[N.get(+i).cl], dot=i=>'<span class="dot" style="--dot:'+hue(i)+'"></span>';
const priority='CTFGR',ranked=nodes.slice().sort(ord),num=c=>pairs.filter(p=>p.c===c).length;
const tag=c=>'<span class="tag '+(c==='G'?'g':c==='R'?'neutral':'')+'">'+esc(categories[c])+'</span>';
const mobile=()=>matchMedia('(max-width:860px)').matches;
let view='graph',filter='all',person=null,focusOnly=false,edge=null,activeLetter=null,q='',cam={x:0,y:0,k:1},W=0,H=0,coords={},hover=null,mode='class',drag=null,clicked=false,livePairs=[],liveNodes=[],tsort='number',author='all',visibleRows=[];
let trail=[];
const byCode=[['all','All connections'],['direct','Exclude shared context'],...Object.entries(categories)];
const opt=(arr,v)=>arr.map(([k,l])=>'<option value="'+k+'" '+(String(k)===String(v)?'selected':'')+'>'+esc(l)+'</option>').join('');
const personBtn=i=>'<button class="person" data-person="'+i+'">'+dot(i)+'<span class="name">'+nm(i)+'</span><span class="score">'+N.get(i).size+'</span>'+ic('chev')+'</button>';
const rel=(k,i,title,sub,extra='')=>'<button class="rel" data-'+k+'="'+i+'"><div><span>'+esc(title)+'</span><small>'+esc(sub)+'</small></div>'+extra+ic('chev')+'</button>';
const token=i=>'<button data-letter="'+i+'">L'+i+'</button>';
const tokList=arr=>'<div class="tiny">'+arr.map(token).join('')+'</div>';
const personTitle=i=>'<button class="pairname" data-person="'+i+'">'+nm(i)+' '+ic('go')+'</button>';

function back(){
 return '<div class="back"><button data-act="back" class="plain">'+ic('back')+' Back</button><button class="plain share" data-act="copy">'+ic('go')+' Copy link</button><button class="box" title="Close details" aria-label="Close details" data-act="clear">'+ic('x')+'</button></div>'
}
function heading(t){return '<div class="caption cap">'+esc(t)+'</div>'}
function section(t,body){return '<div class="section"><div class="cap">'+esc(t)+'</div>'+body+'</div>'}
function authorLabel(l){return (l.attributed?'[':'')+name(l.from)+(l.attributed?']':'')}
function direction(l){return authorLabel(l)+' → '+(l.to===null?'Unspecified':name(l.to))}
function letterBtn(i){
 const l=letters[i-1];
 return rel('letter',i,'No. '+i+'  ·  '+l.title,l.year+'  ·  '+direction(l))
}
function edition(){
 return '<a class="edition" href="'+bookUrl+'" rel="noopener" target="_blank">'+ic('book')+'<div><span>Read the open-access edition</span><small>Habib Ibrahim · De Gruyter · 2025</small></div>'+ic('go')+'</a>'
}
function counts(){
 return '<div class="metrics"><div><b>'+nodes.length+'</b><span>People &amp; groups</span></div><div><b>'+pairs.length+'</b><span>Connections</span></div><div><b>'+letters.length+'</b><span>Letter entries</span></div></div>'
}
function feature(){
 return '<button class="feature" data-filter="C"><div class="cap">Correspondence · 1732–1787</div><h3>Who wrote to whom?</h3><div class="desc">Trace the letters between eight senders and four recipients.</div><div class="go">Explore the 11 pairs '+ic('arrow')+'</div></button>'
}
function hero(){
 if(filter!=='all'){
  const title=byCode.find(x=>x[0]===filter)[1], send=filter==='C';
  const intro=send?'Select a pair to see the letters, their dates and their folios.':filter==='R'?'These names occur in a shared account. A line here does not establish that the people met.':'Choose a name or line to explore the connections in this group.';
  return heading('Network')+'<h2>'+(filter==='direct'?'Personal and institutional ties':title)+'</h2><p>'+intro+'</p><button class="btn" data-filter="all">'+ic('back')+' All connections</button>'+section(livePairs.length+' pairs',livePairs.slice().sort((a,b)=>(b.letters.length-a.letters.length)).map(p=>rel('edge',p.id,name(p.s)+(send?' → ':' · ')+name(p.t),p.topic|| (send?p.letters.length+(p.letters.length===1?' entry':' entries'):categories[p.c]))).join(''))+edition()
 }
 return '<div class="hero">'+heading('Network overview')+'<h2>The circle of Mūsā Ṭrābulsī</h2><p>Mūsā served as secretary to Sylvester, patriarch of Antioch. Explore the people who wrote to him, carried letters and sent greetings through his circle.</p>'+counts()+'<div class="secname"><span class="cap">Most connected</span><span class="sub">Distinct pairs</span></div>'+ranked.slice(0,5).map(n=>personBtn(n.id)).join('')+feature()+edition()+'</div>'
}
function personPanel(i){
 const n=N.get(i),linked=(view==='graph'?livePairs:pairs).filter(p=>has(p,i)).sort((a,b)=>priority.indexOf(a.c)-priority.indexOf(b.c)||N.get(peer(b,i)).size-N.get(peer(a,i)).size);
 const ls=letters.filter(l=>l.from===i||l.to===i).map(l=>l.n);
 const other=[...new Set(linked.flatMap(p=>p.letters))].filter(k=>!ls.includes(k)).sort((a,b)=>a-b);
 const alias=({4:'ميخائيل بن توما · الوكيل',163:'ميخائيل نوفل',161:'موسى الطرابلسي',151:'صفرونيوس الكلزي',0:'يوسف مرك',41:'الخوري عبد المسيح',72:'حنّا توما',1:'سيلبسترس',51:'بطرس نوفل',59:'خليل صباغ',132:'مريم فخر',160:'إلياس فخر',144:'أثناسيوس مخلع',54:'ديمتري صبّاغ'})[i];
 let list=linked.map(p=>rel('edge',p.id,name(peer(p,i)),p.topic||categories[p.c],dot(peer(p,i)))).join('');
 let actions=view==='people'?'<button data-person="'+i+'" class="btn">'+ic('map')+' View on network</button>':'<button class="btn" data-act="focus">'+ic(focusOnly?'map':'focus')+(focusOnly?'Show full network':'Isolate connections')+'</button>';
 return back()+heading('People and groups')+'<h2>'+nm(i)+'</h2>'+(alias?'<p dir="rtl" lang="ar" class="arabic">'+alias+'</p>':'')+'<div class="countline"><span><b>'+n.size+'</b> connections</span>'+(n.size!==linked.length?'<span><b>'+linked.length+'</b> in view</span>':'')+'</div>'+(n.size?actions:'')+
 (ls.length?section('As sender or recipient',tokList(ls)):'')+
 (other.length?section('Related letters',tokList(other)):'')+
 section('Connections',list||'<p class="small">No connections in this selection.</p>')+edition()
}
function edgePanel(id){
 const p=E.get(id),direct=p.c==='C';
 let pages=p.pages.join(', '),ref=direct?'Table 3 · pp. 75–77':(p.pages.length===1?'p. ':'pp. ')+pages;
 let descriptor=p.c==='R'?'<p>Both appear in the same context. This link alone does not establish personal contact.</p>':p.c==='G'?'<p>Greetings or blessings, sometimes conveyed by an intermediary.</p>':'';
 return back()+heading(direct?'Sender and recipient':'Connection')+personTitle(p.s)+'<div class="linkbar">'+(direct?ic('arrow'):'and')+'</div>'+personTitle(p.t)+
 '<div class="pairtype">'+tag(p.c)+(p.topic?'<h3>'+esc(p.topic)+'</h3>':'')+'</div>'+descriptor+
 (p.letters.length?section(direct?'Letter entries':'Related letters','<div class="letterlinks">'+p.letters.map(letterBtn).join('')+'</div>'):'')+
 section('In the edition','<p>'+esc(ref)+'</p>'+edition())
}
function letterPanel(i){
 const l=letters[i-1],items=pairs.filter(p=>p.letters.includes(i)&&p.c!=='C').sort((a,b)=>priority.indexOf(a.c)-priority.indexOf(b.c)),p=E.get(key(l.from,l.to));
 let pair=p&&p.c==='C'?rel('edge',p.id,'Show this pair on the network',direction(l),ic('map')):'';
 const personLink=id=>'<button class="plain" data-person="'+id+'">'+nm(id)+'</button>';
 let companion=i===65?18:i===18?65:0;
 return back()+heading('Letter '+i+'  ·  '+l.year)+'<h2>'+esc(l.title)+'</h2><div class="dl"><div class="sub">'+(l.attributed?'Attributed to':'From')+'</div><div>'+personLink(l.from)+'</div><div class="sub">To</div><div>'+(l.to===null?'Unspecified':personLink(l.to))+'</div><div class="sub">Folio</div><div>'+esc(l.folio)+'</div></div>'+
 '<div class="runs"><div>Arabic text<strong>p. '+l.ar+'</strong></div><div>Translation<strong>p. '+l.en+'</strong></div></div>'+pair+
 (companion?rel('letter',companion,'Other version · No. '+companion,letters[companion-1].title):'')+
 (items.length?section('Related connections',items.map(p=>rel('edge',p.id,name(p.s)+' · '+name(p.t),p.topic||categories[p.c])).join('')):'')+edition()+
 '<div class="sideEnd">'+(i>1?'<button class="plain" data-letter="'+(i-1)+'">'+ic('back')+' Previous</button>':'')+(i<72?'<button class="plain" data-letter="'+(i+1)+'">Next '+ic('arrow')+'</button>':'')+'</div>'
}

function guide(){
 if(view==='letters'){
  const senders=[...new Set(letters.map(l=>l.from))].map(i=>[i,letters.filter(l=>l.from===i).length]).sort((a,b)=>b[1]-a[1]);
  return heading('The collection')+'<h2>Letters and their authors</h2><p>The manuscript preserves 71 letters in 72 numbered entries. Nos. 18 and 65 are two versions of the same letter. Select an entry for its folio and opening pages.</p>'+section('Entries by sender',senders.map(([id,n])=>'<button class="catrow" data-sender="'+id+'"><span>'+nm(id)+'</span><span>'+n+'</span>'+ic('chev')+'</button>').join(''))+edition()
 }
 return heading('Index of names')+'<h2>People and groups</h2><p>Choose an entry to trace its connections and find the corresponding letters.</p>'+section('Types of connection',Object.entries(categories).map(([k,t])=>'<button class="catrow" data-filter="'+k+'"><span>'+esc(t)+'</span><span>'+num(k)+'</span>'+ic('chev')+'</button>').join(''))+feature()+edition()
}
function side(reset=true){
 $('side').innerHTML=(edge!==null?edgePanel(edge):activeLetter!==null?letterPanel(activeLetter):person!==null?personPanel(person):view==='graph'?hero():guide())+'<div class="sideEnd mobileOnly"><button data-act="up" class="plain">'+ic('up')+' Return to '+(view==='graph'?'network':'list')+'</button></div>';
 if(reset)$('side').scrollTop=0
}
function tabs(){
 $('tabs').innerHTML=[['graph','map','Network'],['letters','letter','Letters'],['people','list','People']].map(([v,i,t])=>'<button data-tab="'+v+'" class="'+(v===view?'active':'')+'" '+(v===view?'aria-current="page"':'')+'>'+ic(i)+t+'</button>').join('');
 $('method').innerHTML=ic('book')+'<span class="words">About</span>';$('export').innerHTML=ic('save')+'<span class="words">Download</span>'
}
function queryBox(id,placeholder){return '<div class="search">'+ic('find')+'<input autocomplete="off" type="search" id="'+id+'" aria-label="'+placeholder+'" placeholder="'+placeholder+'" value="'+esc(q)+'">'+(id==='search'?'<div id="suggest"></div>':'')+'</div>'}
function plotHeader(){
 $('controls').innerHTML=queryBox('search','Find a name')+'<select aria-label="Connection type" id="evidence" class="selectData">'+opt(byCode,filter)+'</select><button title="Reset network" aria-label="Reset network" class="box" data-act="reset">'+ic('reset')+'</button><button class="plain push hidephone" title="Toggle node colors" data-act="colors">'+ic('stack')+(mode==='class'?'Group colors':'Single color')+'</button>';
 $('zoom').innerHTML=[['in','Zoom in','plus'],['out','Zoom out','minus'],['fit','Fit network','fit']].map(([x,t,k])=>'<button data-act="'+x+'" title="'+t+'" aria-label="'+t+'">'+ic(k)+'</button>').join('');
 $('legend').innerHTML='<button data-filter="C"><i class="swatch let"></i>Correspondence</button><button data-filter="direct"><i class="swatch"></i>Other ties</button><button data-filter="R"><i class="swatch maybe"></i>Shared context</button><span class="push sub">Size by connections</span>';
 $('legend').querySelectorAll('button').forEach(b=>b.dataset.active=String(b.dataset.filter===filter));
 $('evidence').onchange=e=>filterTo(e.target.value);
 $('search').oninput=e=>{q=e.target.value;suggest()};
 $('search').onkeydown=e=>{if(e.key==='Enter')$('suggest').querySelector('button')?.click();if(e.key==='ArrowDown'){e.preventDefault();$('suggest').querySelector('button')?.focus()}if(e.key==='Escape'){q='';e.target.value='';suggest()}};
}

function searchable(i){let n=N.get(i);return norm([n.name,n.alias||''].join(' '))}
function findName(k,i){return k.split(' ').every(t=>searchable(i).includes(t))}
function suggest(){
 let k=norm(q);if(!k){$('suggest').innerHTML='';return}
 let hit=ranked.filter(n=>findName(k,n.id));
 $('suggest').innerHTML=hit.map(n=>personBtn(n.id)).join('')||'<div class="empty">No results</div>'
}
function graphSet(){
 livePairs=pairs.filter(p=>filter==='all'||(filter==='direct'?p.c!=='R':p.c===filter));
 if(focusOnly&&person!==null)livePairs=livePairs.filter(p=>has(p,person));
 let ids=new Set(livePairs.flatMap(p=>[p.s,p.t]));if(person!==null)ids.add(person);
 liveNodes=nodes.filter(n=>(filter==='all'&&!focusOnly)||ids.has(n.id));
}
function assign(){
 let points=liveNodes,box=$('plot').getBoundingClientRect();W=box.width;H=box.height;if(!W||!H)return;
 let xs=points.map(n=>n.co[0]),ys=points.map(n=>-n.co[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
 let mx=W<530?24:Math.min(W*.095,103),my=W<530?36:Math.min(H*.1,62),r=Math.max(.56,Math.min(1.13,Math.sqrt(W*H/506000))),exp=(points.length<28&&W>530?1.27:1);
 coords={};for(let n of points){
 let x=mx+(n.co[0]-x0)/(x1-x0||1)*(W-mx*2),y=my+(-n.co[1]-y0)/(y1-y0||1)*(H-my*2);
 let size=(n.size?3.5+Math.pow(n.size,.71)*.84:3.3)*r*exp;
 
 if(points.length<=3){x=(points.indexOf(n)+1)*W/(points.length+1);y=H/2}
 coords[n.id]={x,y,baseX:x,baseY:y,r:size}
 }
 if(filter==='C'&&!focusOnly){
 let manual={161:[.46,.49],151:[.51,.19],0:[.29,.29],1:[.79,.32],144:[.18,.54],160:[.27,.77],162:[.83,.61],29:[.21,.1],26:[.79,.87],59:[.44,.88],54:[.62,.76],15:[.65,.54]};
 for(let n of points){let p=coords[n.id],pt=manual[n.id];if(pt){p.x=p.baseX=pt[0]*W;p.y=p.baseY=pt[1]*H}}
 }
 let pos=Object.values(coords),hubs=points.filter(n=>n.size>25),keep=new Set(hubs.map(n=>coords[n.id]));
 for(let t=0;t<42;t++){
  for(let i=0;i<pos.length;i++){
   let a=pos[i];for(let j=i+1;j<pos.length;j++){
    let b=pos[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||.1;
    let minD=a.r+b.r+(points.length<40?31:16)*r;
    if(d<minD){let delta=(minD-d)*.37/d,ux=dx*delta,uy=dy*delta;a.x-=ux;a.y-=uy;b.x+=ux;b.y+=uy}
   }
   a.x+=(a.baseX-a.x)*.033;a.y+=(a.baseY-a.y)*.033
  }
  if(points.length>28)for(let n of hubs){
   const p=coords[n.id], side=n.id===151?-1:1,fs=n.id===161?(W<510?17:20):W<510?14:16;
   ctx.font='bold '+fs+'px Georgia';
   let w=ctx.measureText(plotName(n.id)).width/2+5,h=fs/2+5;
   let x=Math.max(w+4,Math.min(W-w-4,p.x)),y=p.y+side*(p.r+7+h);
   for(let a of pos){
    if(keep.has(a))continue;
    let dx=a.x-x,dy=a.y-y,ux=w+a.r+3-Math.abs(dx),uy=h+a.r+3-Math.abs(dy);
    if(ux<=0||uy<=0)continue;
    if(ux<uy)a.x+=(Math.sign(dx)||1)*ux;
    else a.y+=(Math.sign(dy)||side)*uy;
   }
  }
 }
}
function plotName(i){return (W<510?({161:'Mūsā',151:'Sophronios',1:'Sylvester',0:'Yūsuf Mark'})[i]:null)||shortNames[i]||name(i)}
const ctx=document.createElement('canvas').getContext('2d');
const shortNames={4:'Mīkhā’īl ibn Tūmā',41:'Christodoulos',144:'Athanasios Mukhallaʻ',13:'Jirjis, son of Mūsā',123:'Jirjis, father of Mūsā',64:'The Aleppian',83:'Makarios Ṣadaqa',132:'Maryam Fakhr',14:'George, wakīl',97:'Mīkhā’īl, typesetter',154:'Wallachian pupils',137:'Theodosius',45:'Abbot Theophanis',100:'',20:'Assemani'};
function draw(recalc=false){
 if(view!=='graph')return;
 if(recalc){graphSet();assign()}
 if(!W||!H)return;
 const svg=$('canvas'),scl=cam.k,sz=Math.min(1.6,Math.pow(scl,.43)),selected=edge!==null?E.get(edge):null,hot=hover!==null?hover:person,all=hot===null&&!selected;
 let pos={},touch=new Set();
 if(selected){touch.add(selected.s);touch.add(selected.t)}
 if(hot!==null){touch.add(hot);for(let p of livePairs)if(has(p,hot))touch.add(peer(p,hot))}
 for(let n of liveNodes){let a=coords[n.id];pos[n.id]={x:W*.5+(a.x-W*.5)*scl+cam.x,y:H*.5+(a.y-H*.5)*scl+cam.y,r:a.r*sz}}
 let paths=[],circs=[],labels=[],reserves=[],picks=[];
 const aEdge=p=>selected&&p.k===key(selected.s,selected.t);
 let sorted=livePairs.slice().sort((a,b)=>(aEdge(a)?4:has(a,hot)?3:a.c==='C'?2:1)-(aEdge(b)?4:has(b,hot)?3:b.c==='C'?2:1));
 for(let p of sorted){
   let a=pos[p.s],b=pos[p.t],show=has(p,hot)||aEdge(p),explicit=p.c==='C',maybe=p.c==='R',h1=aEdge(p),active=all||show;
   let dx=b.x-a.x,dy=b.y-a.y,curve=((p.s*17+p.t*3)%9-4)*.014,d='M'+a.x+' '+a.y+' Q'+((a.x+b.x)/2+dy*curve)+' '+((a.y+b.y)/2-dx*curve)+' '+b.x+' '+b.y;
   let col=h1?'#ba501d':maybe?'#ab7849':explicit?'#116f68':show?'#276e72':'#718884',opacity=active?(show||filter!=='all'?.94:explicit?.86:h1?.75:maybe?.61:.38):.09,sw=h1?3.3:explicit?(filter==='C'?3.4:2.55):show?1.9:1;
   paths.push('<path d="'+d+'" stroke="'+col+'" stroke-width="'+sw+'" stroke-opacity="'+opacity+'" '+(maybe?'stroke-dasharray="4 4"':'')+' fill="none"/>');
   picks.push('<path class="edge" data-edge="'+p.id+'" d="'+d+'" stroke="transparent" stroke-width="9" fill="none"/>');
 }
 let visible=liveNodes.filter(n=>{let p=pos[n.id];return p.x>=0&&p.x<=W&&p.y>=0&&p.y<=H});
 for(let n of visible){
   let i=n.id,p=pos[i],active=all||touch.has(i),sel=i===hot||(selected&&has(selected,i)),bright=mode==='class'?hue(i):'#1e7972';
   let disk='<circle r="'+p.r+'" fill="'+(n.size?bright:'#f9f8f2')+'" stroke="'+(n.size?'#fffef9':'#8c9a96')+'" stroke-width="'+(p.r>9?2.3:1.55)+'"/>';
   circs.push('<g data-node="'+i+'" role="button" aria-label="'+esc(n.name)+'" transform="translate('+p.x+' '+p.y+')" opacity="'+(active?1:.21)+'">'+(sel?'<circle r="'+(p.r+4.4)+'" fill="none" stroke="'+bright+'" stroke-width="1.6"/>':n.size>=20?'<circle r="'+(p.r+3.1)+'" fill="'+bright+'" opacity=".14"/>':'')+disk+'<circle r="'+Math.max(9,p.r)+'" fill="transparent"/></g>');
   if(active)reserves.push([p.x-p.r-2,p.y-p.r-2,p.x+p.r+2,p.y+p.r+2])
 }
 let priority=i=>selected&&has(selected,i)?10000:hot===i?6000:[162,29,4,163].includes(i)?18:N.get(i).size;
 const overlaps=([x,y,u,v])=>reserves.some(([a,b,c,d])=>x<c&&u>a&&y<d&&v>b);
 let used=0,limit=(W<530?12:Math.max(18,Math.round(W*H/19700)))*scl;
 reserves.push([0,H-34,Math.min(266,W*.72),H],[W-51,H-144,W,H]);
 for(let n of visible.sort((a,b)=>priority(b.id)-priority(a.id)||ord(a,b))){
  let i=n.id,p=pos[i],primary=(selected&&has(selected,i))||i===hot||n.size>25||filter==="C",big=i===161,lead=n.size>25||primary||filter==='C'&&W>680,compact=W<510;
  if((!all&&!touch.has(i))||(!primary&&used>=limit&&liveNodes.length>24)||(!n.size&&!primary))continue;
  let word=plotName(i),size=big?(compact?17:20):lead?(compact?14:16):compact?12:13;ctx.font=lead?'bold '+size+'px Georgia':size+'px Segoe UI';
  let w=ctx.measureText(word).width+8,h=size+6,g=p.r+(primary?9:5);
  let loc=[[0,1],[0,-1],[p.x>W/2?-1:1,0],[p.x>W/2?1:-1,0],[-1,1],[1,-1],[-1,-1],[1,1]];
  if(i===151)loc.unshift([0,-1]);
  let best=null;
  for(let dd of [0,8,16,24,34]){for(let [sx,sy] of loc){let gap=(g+dd)*(sx&&sy?.76:1),xx=p.x+sx*(w/2+gap),yy=p.y+sy*(h/2+gap);let rect=[xx-w/2,yy-h/2,xx+w/2,yy+h/2];
    if(rect[0]>2&&rect[2]<W-2&&rect[1]>2&&rect[3]<H-2&&!overlaps(rect)){best={xx,yy,rect,dd};break}}
    if(best||(!primary&&n.size<15&&dd>=8))break
  }
  if(!best&&primary){let xx=Math.max(w/2+4,Math.min(W-w/2-4,p.x)),yy=p.y+g+h>H?p.y-g-h/2:p.y+g+h/2;best={xx,yy,rect:[xx-w/2,yy-h/2,xx+w/2,yy+h/2],dd:0}}
  if(!best)continue;
  let {xx,yy,rect,dd}=best;reserves.push(rect);used++;
  if(dd>8)labels.push('<path d="M'+p.x+' '+p.y+' L'+xx+' '+yy+'" stroke="#8c9c95" stroke-width=".7" pointer-events="none"/>');
  labels.push('<text data-person="'+i+'" x="'+xx+'" y="'+(yy+size*.33)+'" text-anchor="middle" class="label '+(lead?'lead ':'')+(big?'big':'')+'">'+esc(word)+'</text>')
 }
 svg.innerHTML=paths.join('')+picks.join('')+circs.join('')+labels.join('');
 $('total').innerHTML='<b>'+liveNodes.length+'</b> entries &nbsp;·&nbsp; <b>'+livePairs.length+'</b> pairs'+(focusOnly?' &nbsp;·&nbsp; Focused':'')+'<span class="wide"> &nbsp; / &nbsp; Drag to pan · Scroll to zoom</span>';
}


function tableSetup(){
 const isL=view==='letters',sorts=isL?[['number','By letter number'],['year','By year']]:[['name','Alphabetical'],['count','Most connected']];
 let senders=[...new Set(letters.map(l=>l.from))].sort((a,b)=>name(a).localeCompare(name(b)));
 $('tabletop').innerHTML='<div class="intro">'+heading('Habib Ibrahim · The correspondence')+'<h2>'+(isL?'Letter index':'People and groups')+'</h2><p>'+(isL?'Search by name, subject, year or number. Page numbers give the start of the Arabic text and English translation.':'Browse the names and groups in the correspondence. Select a name to open its profile.')+'</p></div><div class="bar">'+queryBox('tableq',isL?'Find a letter':'Find a name')+
 (isL?'<select id="sender" aria-label="Sender">'+opt([['all','All senders'],...senders.map(i=>[i,name(i)])],author)+'</select>':'')+
 '<select id="sort" aria-label="Sort order">'+opt(sorts,tsort)+'</select></div>';
 $('tableq').oninput=e=>{q=e.target.value;tableRows()};
 $('sort').onchange=e=>{tsort=e.target.value;tableRows()};
 if(isL)$('sender').onchange=e=>{author=e.target.value;tableRows()};
 tableRows()
}
function tableRows(){
 const k=norm(q).replace(/^#/,'').replace(/^l(?=\d)/,''),isL=view==='letters';
 const header=isL?['No.','Subject and correspondents','Year','Ar · En']:['Name','Letters','Connections'];
 let rows=[],ids=[];
 if(isL){
  let a=letters.slice();
  if(tsort==='year')a.sort((x,y)=>(Number(x.year.match(/17\d\d/)?.[0])||9999)-(Number(y.year.match(/17\d\d/)?.[0])||9999)||x.n-y.n);
  for(const l of a){
   let i=l.n;
   if(author!=='all'&&l.from!==+author)continue;
   const hay=norm([l.title,l.folio,l.year,searchable(l.from),l.to===null?'':searchable(l.to)].join(' '));
   if(k&&!(/^\d{1,2}$/.test(k)?+k===i:k.split(' ').every(t=>hay.includes(t))))continue;
   rows.push('<tr tabindex="0" data-letter="'+i+'" class="'+(activeLetter===i?'chosen':'')+'"><td class="tnum">'+String(i).padStart(2,'0')+'</td><td><b>'+esc(l.title)+'</b><small>'+esc(direction(l))+'</small></td><td class="pgref">'+esc(l.year)+'</td><td class="langs end">'+l.ar+' · '+l.en+'</td></tr>');
   ids.push(i)
  }
 }else{
  let a=ranked.slice();if(tsort!=='count')a.sort((x,y)=>norm(x.name).localeCompare(norm(y.name),'en'));
  for(const n of a){
   let i=n.id;if(k&&!findName(k,i))continue;
   const ls=letters.filter(l=>l.from===i||l.to===i).length;
   rows.push('<tr tabindex="0" data-profile="'+i+'" class="'+(person===i?'chosen':'')+'"><td><div class="personcell">'+dot(i)+'<b>'+nm(i)+'</b></div></td><td>'+(ls||'—')+'</td><td class="end">'+n.size+'</td></tr>');ids.push(i)
  }
 }
 visibleRows=ids;
 $('tbl').innerHTML='<thead><tr>'+header.map((t,i)=>'<th class="'+(i===header.length-1?'end':'')+'">'+t+'</th>').join('')+'</tr></thead><tbody>'+(rows.join('')||'<tr><td class="empty" colspan="'+header.length+'">No results</td></tr>')+'</tbody>';
 $('tablefoot').innerHTML='<span>'+ids.length+' of '+(isL?letters.length:nodes.length)+' entries</span><button class="plain" data-act="tablecsv">'+ic('save')+' Download CSV</button>';
 $('scroll').scrollTop=0
}


function address(){
 if(edge!==null)return 'pair/'+edge;
 if(activeLetter!==null)return 'letter/'+activeLetter;
 if(person!==null)return 'person/'+person;
 if(view==='graph')return filter==='all'?'network':'network/'+filter;
 return view
}
function snapshot(){
 return {view,filter,person,focusOnly,edge,activeLetter,q:view==='graph'?'':q,cam:{...cam},tsort,author,st:$('scroll').scrollTop,sd:$('side').scrollTop}
}
function mirror(){
 let part=address();if(location.hash!=='#'+part)history.replaceState(null,'','#'+part)
}
function push(){trail.push(snapshot());if(trail.length>80)trail.shift()}
function clear(){
 person=edge=activeLetter=hover=null;focusOnly=false;cam={x:0,y:0,k:1};$('hover').hidden=true
}
function restore(){
 let last=trail.pop();if(!last)return change(view);
 ({view,filter,person,focusOnly,edge,activeLetter,q,cam,tsort,author}=last);
 render();$('scroll').scrollTop=last.st;$('side').scrollTop=last.sd;
 if(mobile())document.getElementById((edge??person??activeLetter)!==null?'side':'area').scrollIntoView()
}
function render(){
 let active=view==='graph';tabs();
 $('area').classList.toggle('list',!active);
 for(let id of ['controls','plot','legend'])$(id).hidden=!active;$('tables').hidden=active;
 if(active){$('tbl').innerHTML='';$('tabletop').innerHTML='';plotHeader();draw(true)}else{$('controls').innerHTML='';tableSetup()}
 side();mirror()
}
function change(v){
 trail=[];clear();view=v;q='';filter=author='all';tsort=v==='people'?'name':'number';render();if(mobile())window.scrollTo(0,0)
}
function filterTo(c){
 push();clear();q='';filter=c;view='graph';render();if(mobile())window.scrollTo(0,0)
}
function details(){if(mobile())$('side').scrollIntoView({block:'start'})}
function openPerson(i){
 if(!N.has(i))return;
 push();clear();q='';person=i;
 if(view!=='graph'||filter!=='all'&&!livePairs.some(p=>has(p,i)))filter='all';
 view='graph';render();details()
}
function openEdge(i,show=true){
 let e=E.get(i);if(!e)return;
 push();let prior={...cam},refocus=focusOnly;clear();edge=i;
 if(view!=='graph'||!livePairs.some(p=>p.k===i))filter='all';
 view='graph';q='';if(!show&&!refocus)cam=prior;
 render();
 if(show){
  let a=coords[e.s],b=coords[e.t],k=Math.min(2.1,W*.57/(Math.abs(b.x-a.x)||1),H*.58/(Math.abs(b.y-a.y)||1));
  if(k>1){cam={k,x:(W-a.x-b.x)*k/2,y:(H-a.y-b.y)*k/2};draw()}
 }
 details()
}
function openRow(kind,i){
 if(kind==='letter'?!letters[i-1]:!N.has(i))return;
 push();let target=kind==='letter'?'letters':'people',need=view!==target||!visibleRows.includes(i);
 let prev=$('scroll').scrollTop;
 clear();if(kind==='letter')activeLetter=i;else person=i;
 if(need){view=target;author='all';q='';tsort=kind==='letter'?'number':'name'}
 render();if(!need)$('scroll').scrollTop=prev;
 let row=el('#tbl tr[data-'+kind+'="'+i+'"]');
 if(row){let bd=row.getBoundingClientRect(),box=$('scroll').getBoundingClientRect();if(bd.top<box.top+40||bd.bottom>box.bottom)$('scroll').scrollTop=row.offsetTop-$('scroll').clientHeight/2}
 details()
}
function loadAddress(){
 let [v,i]=location.hash.slice(1).split('/');
 if(v==='person'&&i&&N.has(+i))openPerson(+i);
 else if(v==='pair'&&E.has(i))openEdge(i);
 else if(v==='letter'&&letters[+i-1])openRow('letter',+i);
 else if(v==='people'||v==='letters')change(v);
 else if(v==='network'&&byCode.some(x=>x[0]===i))filterTo(i);
 else change('graph')
}
async function copyAddress(b){
 try{await navigator.clipboard.writeText(location.href);b.textContent='Copied';setTimeout(()=>{if(b.isConnected)b.textContent='Copy link'},1700)}
 catch{let input=document.createElement('input');input.readOnly=true;input.value=location.href;input.setAttribute('aria-label','Page link');input.style.cssText='max-width:48%;padding:5px';b.replaceWith(input);input.select()}
}

function zoom(f,cx=W/2,cy=H/2){
 let k=Math.min(6,Math.max(.5,cam.k*f)),a=k/cam.k;cam={k,x:(cx-W/2)*(1-a)+cam.x*a,y:(cy-H/2)*(1-a)+cam.y*a};draw()
}
const csvLines=(cols,rows)=>[cols,...rows].map(row=>row.map(x=>'"'+String(x??'').replace(/"/g,'""')+'"').join(',')).join('\r\n');
function download(file,str,mime='text/csv;charset=utf-8'){
 let url=URL.createObjectURL(new Blob([mime.startsWith('text/csv')?'\uFEFF':'',str],{type:mime})),a=document.createElement('a');a.href=url;a.download=file;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),4000)
}
function saveAs(what,selected=false){
 const ok=i=>!selected||visibleRows.includes(i);
 let cols,rows;
 if(what==='svg'){
  let svg=$('canvas').cloneNode(true);svg.setAttribute('xmlns','http://www.w3.org/2000/svg');svg.setAttribute('width',W);svg.setAttribute('height',H);svg.setAttribute('viewBox','0 0 '+W+' '+H);
  svg.querySelectorAll('.edge').forEach(e=>e.remove());svg.insertAdjacentHTML('afterbegin','<rect width="100%" height="100%" fill="#faf9f3"/><style>.label{font:13px Arial,sans-serif;paint-order:stroke;stroke:#faf9f3;stroke-width:4px;stroke-linejoin:round;fill:#223e3d}.lead{font:bold 16px Georgia,serif}.big{font-size:20px}'+(W<510?'.label{font-size:12px}.lead{font-size:14px}.big{font-size:17px}':'')+'</style>');
  return download('Musa-Network.svg',new XMLSerializer().serializeToString(svg),'image/svg+xml')
 }

 if(what==='pairs'){
  cols=['entry_one','entry_two','connection','subject','letter_numbers','printed_pages'];
  rows=pairs.map(p=>[name(p.s),name(p.t),categories[p.c],p.topic||'',p.letters.join(', '),p.pages.join(', ')])
 }
 if(what==='letters'){
  cols=['number','subject','year','folio','sender','recipient','arabic_page','english_page'];
  rows=letters.filter(l=>ok(l.n)).map(l=>[l.n,l.title,l.year,l.folio,authorLabel(l),l.to===null?'':name(l.to),l.ar,l.en])
 }
 if(what==='people'){
  cols=['name','connections','as_sender_or_recipient'];
  rows=nodes.filter(n=>ok(n.id)).map(n=>[n.name,n.size,letters.filter(l=>l.from===n.id||l.to===n.id).map(l=>l.n).join(', ')])
 }
 download('Musa-Trabulsi-'+what+'.csv',csvLines(cols,rows))
}
function dialog(about){
 const body=about?
 '<p>Habib Ibrahim, <cite>The Correspondence of Mūsā Ṭrābulsī (1732–1787). Critical Edition, English Translation, and Introduction</cite>. Early Arabic Printing in the East 6. Berlin and Boston, De Gruyter, 2025.</p>'+edition()+
 '<h3>Reading the network</h3><p>The manuscript from Homs preserves 71 letters in 72 numbered entries. The index follows the English translation headings and gives the opening page of each text in both languages. Brackets indicate an attributed sender. No. 69 has no named recipient. Nos. 18 and 65 are versions of the same letter.</p>'+
 '<p>Each line represents a pair. Thick lines connect senders to recipients. Other solid lines show kinship, greetings, actions and roles. These include requests and reports conveyed through intermediaries. A dashed line indicates a shared context. A common context alone does not establish a meeting.</p>'+
 '<p>Size reflects the number of different connections across the network. Colors distinguish groups in the network layout. Eight names in the index have no links in the published selection.</p>'+
 '<h3>Sources</h3><p>Table 3, pp. 75–77, lists the folios and dates. The Arabic texts appear on pp. 79–130 and the English translation on pp. 131–209. All page references follow the printed edition.</p><p><a target="_blank" rel="noopener" href="'+project+'">Project on GitHub</a></p>':
 [['people','People and groups','124 entries · CSV'],['pairs','Connections','253 pairs · CSV'],['letters','Letter index','72 numbered entries · CSV'],...(view==='graph'?[['svg','Current network view','Scalable vector image · SVG']]:[])].map(([k,t,d])=>'<button class="btn" data-save="'+k+'">'+ic('save')+'<div>'+t+'<small>'+d+'</small></div></button>').join('');
 $('modal').innerHTML='<div class="flex split"><h2>'+(about?'About the edition':'Download data')+'</h2><button class="box" aria-label="Close dialog" data-act="close">'+ic('x')+'</button></div>'+body;
 $('modal').showModal();$('modal').scrollTop=0
}
$('home').onclick=()=>change('graph');$('method').onclick=()=>dialog(true);$('export').onclick=()=>dialog(false);
$('modal').onclick=e=>{if(e.target===$('modal')){let b=$('modal').getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)$('modal').close()}};

document.addEventListener('click',ev=>{
 const b=ev.target.closest('button,[data-node],[data-edge],[data-person],tr[tabindex]');
 if(!b){if($('suggest')&&ev.target!==$('search'))$('suggest').innerHTML='';return}
 const d=b.dataset;
 if(d.tab)return change(d.tab);
 if(d.person!==undefined||d.node!==undefined)return openPerson(+(d.person??d.node));
 if(d.edge!==undefined)return openEdge(d.edge,!b.closest('#canvas'));
 if(d.letter!==undefined)return openRow('letter',+d.letter);
 if(d.profile!==undefined)return openRow('profile',+d.profile);
 if(d.sender!==undefined){author=d.sender;q='';render();if(mobile())window.scrollTo(0,0);return}
 if(d.filter)return filterTo(d.filter);
 if(d.save)return saveAs(d.save);
 switch(d.act){
 case 'tablecsv':saveAs(view,true);break;
 case 'copy':copyAddress(b);break;
 case 'close':$('modal').close();break;
 case 'up':window.scrollTo(0,0);break;
 case 'focus':push();focusOnly=!focusOnly;cam={x:0,y:0,k:1};draw(true);side();if(mobile())window.scrollTo(0,0);break;
 case 'colors':mode=mode==='class'?'flat':'class';plotHeader();draw();break;
 case 'in':zoom(1.3);break;case 'out':zoom(1/1.3);break;
 case 'fit':cam={x:0,y:0,k:1};draw();break;
 case 'reset':change('graph');break;
 case 'back':restore();break;
 case 'clear':clear();trail=[];render();if(mobile())window.scrollTo(0,0);break;
 }
});
document.addEventListener('keydown',e=>{if($('modal').open)return;if(e.key==='Escape'){if($('suggest')?.innerHTML){$('suggest').innerHTML='';return}if(e.target.tagName!=='INPUT')restore()}if(e.key==='Enter'&&e.target.matches('tr[tabindex]'))e.target.click();if(e.key==='/'&&!e.target.matches('input,select,textarea')){e.preventDefault();($('search')||$('tableq')).focus()}if(e.target.closest('#suggest')&&e.key.startsWith('Arrow')){e.preventDefault();(e.key==='ArrowDown'?e.target.nextElementSibling:e.target.previousElementSibling)?.focus()}});
const canvas=$('canvas');
canvas.onwheel=e=>{e.preventDefault();let b=canvas.getBoundingClientRect();zoom(Math.exp(Math.min(.35,Math.max(-.35,-e.deltaY*.0019))),e.clientX-b.left,e.clientY-b.top)};
canvas.onpointerdown=e=>{if(e.button!==0)return;drag={x:e.clientX,y:e.clientY,a:cam.x,b:cam.y,id:e.pointerId,start:e.target.closest('[data-node],[data-edge]')?.dataset};clicked=false};
canvas.onpointermove=e=>{
 if(drag){if(e.pointerId!==drag.id)return;let dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!clicked&&Math.hypot(dx,dy)<5)return;
 if(!clicked){clicked=true;canvas.setPointerCapture(e.pointerId);canvas.classList.add('moving');$('hover').hidden=true}
 cam.x=drag.a+dx;cam.y=drag.b+dy;draw();return}
 if(e.pointerType==='touch')return;
 let hit=e.target.closest('[data-node],[data-edge],[data-person]'),tip=$('hover');if(!hit){tip.hidden=true;return}
 let d=hit.dataset,n=N.get(+(d.node??d.person)),p=E.get(d.edge);tip.innerHTML=n?'<b>'+esc(n.name)+'</b><br><small>'+n.size+' connections'+'</small>':'<b>'+nm(p.s)+' · '+nm(p.t)+'</b><br><small>'+esc(p.topic||categories[p.c])+'</small>';tip.hidden=false;
 let rect=canvas.getBoundingClientRect();tip.style.left=Math.max(5,Math.min(W-tip.offsetWidth-7,e.clientX-rect.left+13))+'px';tip.style.top=Math.max(5,Math.min(H-tip.offsetHeight-7,e.clientY-rect.top+16))+'px'
};
canvas.onpointerleave=()=>{$('hover').hidden=true};canvas.onpointercancel=()=>{drag=null;canvas.classList.remove('moving')};
canvas.onpointerup=e=>{if(!drag)return;if(canvas.hasPointerCapture(e.pointerId))canvas.releasePointerCapture(e.pointerId);canvas.classList.remove('moving');drag=null};
canvas.addEventListener('click',ev=>{if(clicked){ev.stopPropagation();clicked=false;return}if(ev.target===canvas){if(person!==null||edge!==null){clear();draw(true);side();mirror()}}});
new ResizeObserver(()=>{if(view==='graph')draw(true)}).observe($('plot'));
window.addEventListener('hashchange',loadAddress);
loadAddress();
