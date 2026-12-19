'use strict';
{
const $=id=>document.getElementById(id);
const root=$('root'),cv=$('cv'),ctx=cv.getContext('2d');
const bgc=document.createElement('canvas');
let strips=[];
const isTouch=('ontouchstart' in window)||navigator.maxTouchPoints>0;
const F=(w,px)=>`${w} ${Math.round(px)}px Fredoka, system-ui, sans-serif`;
const EF='"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
const rand=(a,b)=>a+Math.random()*(b-a);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const hash=(x,y,k=0)=>{const n=Math.sin(x*127.1+y*311.7+k*74.7)*43758.5453;return n-Math.floor(n)};

/* ================= data ================= */
const STA={grill:{n:'Grill',t:7},pan:{n:'Pan',t:6},pot:{n:'Pot',t:9},fryer:{n:'Fryer',t:7},oven:{n:'Oven',t:10},steam:{n:'Steamer',t:8}};
const CHOP=2,BURN=8,ROUND=180;
const I=(n,e,steps=[])=>({n,e,steps});
const R=(n,e,items)=>({n,e,items});
const LEVELS=[
 {n:'Burger Diner',cu:'American',e:'🍔',c:'#f2a93b',
  th:{bg:'#123a37',fl:['#d3efe6','#ffffff'],pat:'',top:'#f4f1ec',front:'#d8402f',trim:'#c9d1d8',ct:'laminate'},
  ings:{bun:I('Bun',['🍞']),patty:I('Patty',['🥩','🍖'],['grill']),lettuce:I('Lettuce',['🥬'],['chop']),tomato:I('Tomato',['🍅'],['chop']),cheese:I('Cheese',['🧀']),potato:I('Potato',['🥔',null,'🍟'],['chop','fryer'])},
  crates:['bun','patty','lettuce','tomato','cheese','potato'],cook:['grill','grill','fryer','fryer'],
  recipes:[R('Burger','🍔',['bun','patty']),R('Cheeseburger','🍔',['bun','patty','cheese']),R('Deluxe burger','🍔',['bun','patty','lettuce','tomato']),R('Fries','🍟',['potato']),R('Garden salad','🥗',['lettuce','tomato'])]},
 {n:'Sushi Bar',cu:'Japanese',e:'🍣',c:'#3fb6a8',
  th:{bg:'#2a2018',fl:['#d9ca8e','#d1c07f'],pat:'tatami',top:'#efd8ab',front:'#b48a52',trim:'#8b6738',ct:'wood'},
  ings:{rice:I('Rice',['🌾','🍚'],['pot']),fish:I('Salmon',['🐟'],['chop']),nori:I('Nori',['🟩']),cucumber:I('Cucumber',['🥒'],['chop']),shrimp:I('Shrimp',['🦐','🍤'],['fryer']),egg:I('Egg',['🥚','🍳'],['pan'])},
  crates:['rice','fish','nori','cucumber','shrimp','egg'],cook:['pot','pot','fryer','pan'],
  recipes:[R('Nigiri','🍣',['rice','fish']),R('Salmon maki','🍙',['nori','rice','fish']),R('Cucumber roll','🍱',['nori','rice','cucumber']),R('Sashimi','🍥',['fish','fish']),R('Tempura bowl','🍤',['rice','shrimp']),R('Tamago','🍳',['rice','egg'])]},
 {n:'Taqueria',cu:'Mexican',e:'🌮',c:'#7cc142',
  th:{bg:'#3a1c14',fl:['#d9824f','#cd7343'],pat:'terra',top:'#2a9e95',front:'#1d6f69',trim:'#f4e4c6',ct:'tiles'},
  ings:{tortilla:I('Tortilla',['🫓']),beef:I('Beef',['🥩',null,'🍖'],['chop','pan']),beans:I('Beans',['🫘'],['pot']),cheese:I('Cheese',['🧀'],['chop']),avocado:I('Avocado',['🥑'],['chop']),tomato:I('Tomato',['🍅'],['chop'])},
  crates:['tortilla','beef','beans','cheese','avocado','tomato'],cook:['pan','pan','pot','pot'],
  recipes:[R('Beef taco','🌮',['tortilla','beef','tomato']),R('Cheesy taco','🌮',['tortilla','beef','cheese']),R('Burrito','🌯',['tortilla','beef','beans','cheese']),R('Bean burrito','🌯',['tortilla','beans','cheese']),R('Guacamole','🥣',['avocado','tomato'])]},
 {n:'Pizzeria',cu:'Italian',e:'🍕',c:'#e85b3a',
  th:{bg:'#1b2a1e',fl:['#4a4a4e','#ebe6dc'],pat:'',top:'#efebe4',front:'#2f6b3d',trim:'#c9c2b6',ct:'marble'},
  ings:{dough:I('Dough',['⚪','🫓'],['oven']),tomato:I('Tomato',['🍅'],['chop']),cheese:I('Cheese',['🧀'],['chop']),bacon:I('Bacon',['🥓'],['chop']),mushroom:I('Mushroom',['🍄'],['chop']),pasta:I('Pasta',['🌾','🍝'],['pot'])},
  crates:['dough','tomato','cheese','bacon','mushroom','pasta'],cook:['oven','oven','pot','pot'],
  recipes:[R('Margherita','🍕',['dough','tomato','cheese']),R('Bacon pizza','🍕',['dough','tomato','cheese','bacon']),R('Funghi pizza','🍕',['dough','tomato','cheese','mushroom']),R('Spaghetti','🍝',['pasta','tomato']),R('Carbonara','🍝',['pasta','bacon','cheese']),R('Mushroom pasta','🍝',['pasta','mushroom','cheese'])]},
 {n:'Noodle House',cu:'Chinese',e:'🍜',c:'#d9a441',
  th:{bg:'#1a1214',fl:['#5d6168','#54585f'],pat:'stone',top:'#c23a2c',front:'#7f1f17',trim:'#e2b54a',ct:'lacquer'},
  ings:{noodles:I('Noodles',['🌾','🍜'],['pot']),shrimp:I('Shrimp',['🦐','🍤'],['pan']),bokchoy:I('Bok choy',['🥬'],['chop']),chicken:I('Chicken',['🍗'],['chop','pan']),dumpling:I('Dumpling',['🥟'],['steam']),chili:I('Chili',['🌶️'],['chop'])},
  crates:['noodles','shrimp','bokchoy','chicken','dumpling','chili'],cook:['pot','pan','pan','steam'],
  recipes:[R('Shrimp noodles','🍜',['noodles','shrimp','bokchoy']),R('Chicken noodles','🍜',['noodles','chicken','bokchoy']),R('Kung pao chicken','🥡',['chicken','chili']),R('Spicy shrimp','🍤',['shrimp','chili']),R('Dumplings','🥟',['dumpling','dumpling']),R('Chili dumplings','🥟',['dumpling','chili'])]},
 {n:'Curry House',cu:'Indian',e:'🍛',c:'#f08a24',
  th:{bg:'#1f2f3a',fl:['#f2ead6','#9fd4c6'],pat:'diamond',top:'#eaa23a',front:'#a8650f',trim:'#7c3a22',ct:'tiles'},
  ings:{rice:I('Rice',['🌾','🍚'],['pot']),chicken:I('Chicken',['🍗'],['chop','pot']),onion:I('Onion',['🧅'],['chop']),naan:I('Naan',['⚪','🫓'],['oven']),chickpeas:I('Chickpeas',['🫘'],['pot']),garlic:I('Garlic',['🧄'],['chop'])},
  crates:['rice','chicken','onion','naan','chickpeas','garlic'],cook:['pot','pot','pot','oven'],
  recipes:[R('Chicken curry','🍛',['rice','chicken','onion']),R('Chana masala','🍛',['rice','chickpeas','onion']),R('Chicken tikka','🍢',['naan','chicken']),R('Garlic naan','🫓',['naan','garlic']),R('Veg curry','🥘',['chickpeas','onion','garlic'])]}
];
LEVELS.forEach(lv=>lv.recipes.forEach(r=>{let w=10;r.items.forEach(id=>{w+=4;lv.ings[id].steps.forEach(st=>{w+=st==='chop'?CHOP+1.5:STA[st].t+1.5})});r.work=w;r.pts=Math.round((8+w*1.1)/5)*5}));

function modeCfg(mode,np){
 if(mode==='vs')return{n:'Versus',spawn:10,max:6,factor:1.45};
 if(mode==='solo'||np<=1)return{n:mode==='solo'?'Solo':'Co-op',spawn:19,max:4,factor:1.7,stars:[120,240,360]};
 const i=Math.min(4,np)-2;
 return{n:'Co-op',spawn:[14,11,9][i],max:[5,6,6][i],factor:[1.35,1.25,1.2][i],stars:[[200,400,600],[260,520,780],[300,600,900]][i]};
}
const COOP=['#CCC#SS#SS#CCC#','#.............#','K.............K','#....#####....#','P....#####....W','#.............W','T.............#','###############'];
const VSH=['#CCCSS#','C.....S','C.....S','K..#..#','K..#..W','#.....W','C.....T','#P#####'];
const COLS=15,ROWS=8;
const PC=[{c:'#3b8cff',d:'#1f5fc2',n:'Blue',skin:'#f6c89f',hair:'#4a2e1f'},{c:'#ff4f8b',d:'#c22a62',n:'Pink',skin:'#c98a5e',hair:'#1d1412'},{c:'#2fc46a',d:'#1d8a49',n:'Green',skin:'#ffdcb8',hair:'#c7782f'},{c:'#ff9a1f',d:'#c46a00',n:'Orange',skin:'#8d5a3b',hair:'#120c0a'}];

/* ================= state ================= */
const S={screen:'menu',mode:'coop',lv:0,muted:false,bookFrom:'levels',online:false};
let G=null,LV=LEVELS[0],M=modeCfg('coop',2);
let W=0,H=0,DPR=1,rotated=false;
const L={tile:40,ox:0,oy:0,hud:56};
const NET={role:null,peer:null,conns:new Map(),conn:null,code:'',mySlot:0,lobby:{players:[],mode:'coop',lv:0,phase:'lobby'},lastSend:0,lastIn:0,joinTimer:0};

/* ================= helpers ================= */
function rr(c,x,y,w,h,r){r=Math.max(0,Math.min(r,w/2,h/2));c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function circ(c,x,y,r){c.beginPath();c.arc(x,y,Math.max(0,r),0,Math.PI*2)}
function ell(c,x,y,rx,ry){c.beginPath();c.ellipse(x,y,Math.max(0,rx),Math.max(0,ry),0,0,Math.PI*2)}
function lin(c,x0,y0,x1,y1,stops){const g=c.createLinearGradient(x0,y0,x1,y1);stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));return g}
function contains(big,small){const n={};for(const a of big)n[a]=(n[a]||0)+1;for(const a of small){if(!n[a])return false;n[a]--}return true}
const same=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&contains(a,b);
const nextStep=it=>LV.ings[it.id]?LV.ings[it.id].steps[it.s]:undefined;
const isDone=it=>!it.burnt&&LV.ings[it.id]&&it.s>=LV.ings[it.id].steps.length;
const newIng=id=>({k:'ing',id,s:0,burnt:false});
const fits=(items,id)=>LV.recipes.some(r=>contains(r.items,[...items,id]));
const stepName=st=>st==='chop'?'chop':STA[st].n.toLowerCase();
function lookOf(id,st){const d=LV.ings[id];let e=d.e[0],ex=0;for(let i=0;i<=st&&i<d.e.length;i++)if(d.e[i]){e=d.e[i];ex=i}return{e,ex}}
function store(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}}
const cleanName=s=>String(s||'').replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,12)||'Chef';
const myName=()=>cleanName($('onName').value||store('kf_name'));

/* ================= audio ================= */
let AC=null;
const SFX={pick:[[520],.05,'triangle',.07],drop:[[330],.05,'triangle',.07],chop:[[880],.025,'square',.03],ding:[[880,1320],.09,'sine',.1],serve:[[660,880,1320],.09,'triangle',.12],err:[[240,190],.07,'sawtooth',.04],burn:[[200,120],.2,'sawtooth',.08],warn:[[1040],.04,'square',.03],miss:[[330,220],.14,'triangle',.09],go:[[523,659,784],.1,'triangle',.11],tick:[[1200],.03,'sine',.05],trash:[[160],.08,'sawtooth',.05],join:[[660,990],.08,'sine',.08]};
function playSfx(k){if(S.muted||!SFX[k])return;try{if(!AC)AC=new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();const[f,d,type,v]=SFX[k];let t=AC.currentTime;for(const fr of f){const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=fr;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d+.05);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+d+.06);t+=d}}catch(e){}}
function sfx(k,slot){
 if(NET.role==='host'&&G&&S.online)G.ev.push(['s',k,slot==null?-1:slot]);
 if(!S.online||slot==null||slot===NET.mySlot)playSfx(k);
}
function buzz(ms){try{navigator.vibrate&&navigator.vibrate(ms)}catch(e){}}

/* ================= layout ================= */
function resize(){
 const vw=innerWidth,vh=innerHeight;
 rotated=isTouch&&vh>vw;
 W=rotated?vh:vw;H=rotated?vw:vh;
 root.style.width=W+'px';root.style.height=H+'px';
 root.style.transform=rotated?`translateX(${vw}px) rotate(90deg)`:'none';
 root.style.fontSize=Math.max(11,Math.min(18,H/27,W/50))+'px';
 DPR=Math.min(2.5,window.devicePixelRatio||1);
 for(const c of[cv,bgc]){c.width=Math.round(W*DPR);c.height=Math.round(H*DPR)}
 cv.style.width=W+'px';cv.style.height=H+'px';
 L.hud=Math.round(Math.max(48,Math.min(66,H*.16)));
 const side=isTouch?W*.09:16;
 L.tile=Math.floor(Math.min((W-side*2)/COLS,(H-L.hud-10)/(ROWS+.45)));
 L.ox=Math.round((W-COLS*L.tile)/2);
 L.oy=Math.round(L.hud+L.tile*.38+(H-L.hud-L.tile*(ROWS+.45))/2);
 $('pz').style.top=((L.hud-$('pz').offsetHeight)/2)+'px';
 fcache.clear();
 if(G)drawStatic();
}
const toL=(cx,cy)=>rotated?{x:cy,y:H-cx}:{x:cx,y:cy};

/* ================= map ================= */
function buildMap(){
 const g=[...Array(ROWS)].map(()=>Array(COLS).fill(null));
 const place=(tpl,mx,side)=>{let ci=0,si=0;tpl.forEach((row,y)=>[...row].forEach((ch,x)=>{
  const t={t:'floor',x:mx(x),y,side,item:null,prog:0,done:0,warn:0,pt:0};
  if(ch==='#')t.t='counter';
  else if(ch==='C'){const id=LV.crates[ci++];if(id){t.t='crate';t.ing=id}else t.t='counter'}
  else if(ch==='S'){const k=LV.cook[si++];if(k){t.t='cook';t.kind=k}else t.t='counter'}
  else if(ch==='K')t.t='chop';else if(ch==='P')t.t='plates';else if(ch==='W')t.t='serve';else if(ch==='T')t.t='trash';
  g[y][t.x]=t}))};
 if(S.mode==='vs'){place(VSH,x=>x,0);place(VSH,x=>COLS-1-x,1);for(let y=0;y<ROWS;y++)g[y][7]={t:'wall',x:7,y,side:-1,item:null,prog:0,done:0}}
 else place(COOP,x=>x,0);
 g.flat().forEach(t=>t.i=t.y*COLS+t.x);
 return g;
}
const tileAt=(x,y)=>(x<0||y<0||x>=COLS||y>=ROWS)?null:G.grid[y][x];
const solid=(x,y)=>{const t=tileAt(x,y);return !t||t.t!=='floor'};

/* ================= game ================= */
function spawnPos(idx,team,np){
 if(S.mode==='solo')return[7.5,5.5];
 if(S.mode==='vs'){const k=Math.floor(idx/2),p=[[2.5,5.5],[2.5,1.5]][k%2];return team?[COLS-p[0],p[1]]:p}
 return[[3.5,5.5],[11.5,5.5],[3.5,1.5],[11.5,1.5]][idx%4];
}
function mkPlayer(info,idx,np){
 const team=S.mode==='vs'?idx%2:0,[x,y]=spawnPos(idx,team,np),pc=PC[info.slot%4];
 return{slot:info.slot,li:info.li,name:cleanName(info.name||('P'+(info.slot+1))),x,y,tx:x,ty:y,fx:0,fy:1,hold:null,chop:null,chopTick:0,color:pc.c,dark:pc.d,skin:pc.skin,hair:pc.hair,side:team,team,msg:'',msgT:0,moving:false,pressT:0,walk:0};
}
function startGame(list){
 LV=LEVELS[S.lv];M=modeCfg(S.mode,list.length);
 G={grid:null,tiles:[],players:[],orders:[],score:[0,0],served:[0,0],missed:0,time:ROUND,spawnT:0,count:3.4,goT:0,floats:[],anim:0,paused:false,over:false,lastR:null,missFlash:0,np:list.length,ev:[],oid:0,split:!S.online&&list.length===2};
 G.grid=buildMap();G.tiles=G.grid.flat();
 G.players=list.map((info,i)=>mkPlayer(info,i,list.length));
 touches.clear();parts=[];
 S.screen='play';show(null);$('pz').hidden=false;
 drawStatic();
}
function spawnOrder(){
 const rs=LV.recipes;let r;do{r=rs[Math.floor(Math.random()*rs.length)]}while(rs.length>1&&r===G.lastR);G.lastR=r;
 const lim=r.work*M.factor+20;G.orders.push({r,t:lim,lim,a:0,id:++G.oid});
}
function say(p,m){p.msg=m;p.msgT=1.5;sfx('err',p.slot)}
function float(x,y,txt,c){G.floats.push({x,y,txt,c,t:1.4});if(S.online&&NET.role==='host')G.ev.push(['f',x,y,txt,c])}
function needMsg(it){const st=nextStep(it);return st==='chop'?'Chop it first':`Needs the ${STA[st].n.toLowerCase()}`}
function plateAdd(plate,ing,p){
 if(ing.burnt){say(p,"It's burnt! Trash it");return false}
 if(!isDone(ing)){say(p,needMsg(ing));return false}
 if(!fits(plate.items,ing.id)){say(p,"That doesn't go in any dish");return false}
 plate.items.push(ing.id);sfx('drop');return true;
}
function target(p){
 const ok=t=>t&&t.t!=='floor'&&t.t!=='wall'&&t.side===p.side;
 const cx=Math.floor(p.x),cy=Math.floor(p.y);
 const tx=Math.floor(p.x+p.fx*.75),ty=Math.floor(p.y+p.fy*.75);
 let t=tileAt(tx,ty);if(ok(t)&&!(tx===cx&&ty===cy))return t;
 t=Math.abs(p.fx)>=Math.abs(p.fy)?tileAt(cx+Math.sign(p.fx),cy):tileAt(cx,cy+Math.sign(p.fy));
 return ok(t)?t:null;
}
function clearTile(t){t.item=null;t.prog=0;t.done=0}
function act(p){
 if(p.chop)return;
 const t=target(p),h=p.hold;if(!t)return;
 if(t.t==='crate'){
  if(!h){p.hold=newIng(t.ing);sfx('pick')}
  else if(h.k==='ing'&&h.id===t.ing&&h.s===0&&!h.burnt){p.hold=null;sfx('drop')}
  else if(h.k==='plate'){const ing=newIng(t.ing);if(isDone(ing))plateAdd(h,ing,p);else say(p,needMsg(ing)+' — grab it by hand')}
  else say(p,'Hands full');
 }else if(t.t==='plates'){
  if(!h){p.hold={k:'plate',items:[]};sfx('pick')}
  else if(h.k==='plate'&&!h.items.length){p.hold=null;sfx('drop')}
  else if(h.k==='ing'){if(isDone(h)&&fits([],h.id)){p.hold={k:'plate',items:[h.id]};sfx('pick')}else say(p,h.burnt?"It's burnt! Trash it":!isDone(h)?needMsg(h):'Not part of a dish')}
  else say(p,'Hands full');
 }else if(t.t==='trash'){
  if(!h)return;
  if(h.k==='plate'){if(h.items.length){h.items=[];sfx('trash')}}else{p.hold=null;sfx('trash')}
 }else if(t.t==='serve'){
  if(h&&h.k==='plate'&&h.items.length)serve(p,t);else say(p,h?'Put it on a plate first':'Bring a finished plate');
 }else{
  if(!h){
   if(!t.item)return;
   if(t.t==='chop'&&t.item.k==='ing'&&!t.item.burnt&&nextStep(t.item)==='chop'){p.chop=t;return}
   p.hold=t.item;clearTile(t);sfx('pick');
  }else if(!t.item){
   if(t.t==='cook'){
    if(h.k==='ing'&&!h.burnt&&nextStep(h)===t.kind){t.item=h;p.hold=null;t.prog=0;t.done=0;sfx('drop')}
    else say(p,h.k==='plate'?'Plates stay off the stove':h.burnt?"It's burnt! Trash it":nextStep(h)?needMsg(h):'Already cooked');
   }else{
    t.item=h;p.hold=null;t.prog=0;t.done=0;sfx('drop');
    if(t.t==='chop'&&h.k==='ing'&&!h.burnt&&nextStep(h)==='chop')p.chop=t;
   }
  }else{
   if(h.k==='plate'&&t.item.k==='ing'){if(plateAdd(h,t.item,p))clearTile(t)}
   else if(h.k==='ing'&&t.item.k==='plate'){if(plateAdd(t.item,h,p))p.hold=null}
   else say(p,'Spot taken');
  }
 }
}
function serve(p,t){
 const plate=p.hold;
 const c=G.orders.filter(o=>same(o.r.items,plate.items)).sort((a,b)=>a.t-b.t);
 if(!c.length){say(p,'Nobody ordered that');return}
 const o=c[0];G.orders.splice(G.orders.indexOf(o),1);
 const tip=Math.round(o.r.pts*.5*(o.t/o.lim)),pts=o.r.pts+tip;
 G.score[p.team]+=pts;G.served[p.team]++;p.hold=null;
 float(t.x+.5,t.y,'+'+pts,'#3ef08f');
 if(tip>=o.r.pts*.3)float(t.x+.5,t.y-.45,'Fast!','#ffc83d');
 confetti(t.x+.5,t.y+.2,true);
 sfx('serve');if(!S.online||p.slot===NET.mySlot)buzz(25);
}
function press(li){
 if(!G||G.over||G.count>0||(G.paused&&!S.online))return;
 const p=G.players.find(q=>q.li===li);if(!p)return;p.pressT=.15;
 if(S.online&&NET.role==='client'){netSend({t:'act',x:p.x,y:p.y,fx:p.fx,fy:p.fy});return}
 act(p);
}

/* ================= input ================= */
const touches=new Map(),keys={};
const SR=()=>Math.min(54,H*.13);
const BR=()=>Math.min(42,H*.105);
function btnPos(i){return G&&G.split?{x:W/2+(i?1:-1)*(BR()+34),y:H-BR()-8}:{x:W-BR()-30,y:H-BR()-24}}
function tStart(e){
 if(S.screen!=='play'||!G)return;e.preventDefault();
 for(const t of e.changedTouches){
  const{x,y}=toL(t.clientX,t.clientY);
  let pl,kind;
  if(!G.split){pl=0;kind=x<W/2?'stick':'btn'}
  else{pl=x<W/2?0:1;const b=btnPos(pl);kind=Math.hypot(x-b.x,y-b.y)<BR()*1.4?'btn':'stick'}
  if(kind==='stick'&&[...touches.values()].some(o=>o.pl===pl&&o.kind==='stick'))kind='btn';
  if(kind==='btn')press(pl);
  touches.set(t.identifier,{pl,kind,ox:x,oy:y,x,y});
 }
}
function tMove(e){
 if(S.screen!=='play')return;e.preventDefault();
 for(const t of e.changedTouches){const o=touches.get(t.identifier);if(!o)continue;const{x,y}=toL(t.clientX,t.clientY);o.x=x;o.y=y;
  if(o.kind==='stick'){const r=SR(),dx=x-o.ox,dy=y-o.oy,d=Math.hypot(dx,dy);if(d>r){o.ox=x-dx/d*r;o.oy=y-dy/d*r}}}
}
function tEnd(e){for(const t of e.changedTouches)touches.delete(t.identifier)}
cv.addEventListener('touchstart',tStart,{passive:false});
cv.addEventListener('touchmove',tMove,{passive:false});
cv.addEventListener('touchend',tEnd);cv.addEventListener('touchcancel',tEnd);
addEventListener('keydown',e=>{
 if(e.target&&e.target.tagName==='INPUT')return;
 const k=e.key.toLowerCase();
 if(S.screen==='play'){
  if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k))e.preventDefault();
  if(!e.repeat){
   if(k==='escape'||k==='p'){togglePause();return}
   if([' ','e','f'].includes(k))press(0);
   else if(['enter','shift','/'].includes(k))press(G&&G.split?1:0);
  }
 }
 keys[k]=1;
});
addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=0});
addEventListener('blur',()=>{for(const k in keys)keys[k]=0;touches.clear()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&S.screen==='play'&&G&&!G.paused&&!S.online)togglePause()});
function inputOf(li){
 let x=0,y=0;const r=SR();
 for(const o of touches.values())if(o.pl===li&&o.kind==='stick'){let dx=(o.x-o.ox)/r,dy=(o.y-o.oy)/r;const m=Math.hypot(dx,dy);if(m>1){dx/=m;dy/=m}if(m>.15){x+=dx;y+=dy}}
 const both=!G.split;
 if(li===0||both){x+=(keys.d?1:0)-(keys.a?1:0);y+=(keys.s?1:0)-(keys.w?1:0)}
 if(li===1||both){x+=(keys.arrowright?1:0)-(keys.arrowleft?1:0);y+=(keys.arrowdown?1:0)-(keys.arrowup?1:0)}
 const m=Math.hypot(x,y);if(m>1){x/=m;y/=m}return{x,y,m:Math.min(1,m)};
}

/* ================= simulation ================= */
function collide(p){
 const r=.34;
 for(let it=0;it<2;it++){
  const x0=Math.floor(p.x-r),x1=Math.floor(p.x+r),y0=Math.floor(p.y-r),y1=Math.floor(p.y+r);
  for(let ty=y0;ty<=y1;ty++)for(let tx=x0;tx<=x1;tx++){
   if(!solid(tx,ty))continue;
   const cx=Math.max(tx,Math.min(p.x,tx+1)),cy=Math.max(ty,Math.min(p.y,ty+1));
   let dx=p.x-cx,dy=p.y-cy;const d=Math.hypot(dx,dy);
   if(d<r){if(d<1e-6){dx=0;dy=1}else{dx/=d;dy/=d}p.x=cx+dx*r;p.y=cy+dy*r}
  }
 }
}
function moveLocal(p,dt){
 const v=inputOf(p.li);p.moving=v.m>.2;
 if(p.moving){p.fx=v.x/v.m;p.fy=v.y/v.m;const sp=3.6*v.m*dt;p.x+=p.fx*sp;collide(p);p.y+=p.fy*sp;collide(p);p.walk+=dt*v.m}
 for(const q of G.players){if(q===p)continue;const dx=p.x-q.x,dy=p.y-q.y,d=Math.hypot(dx,dy);if(d<.66&&d>1e-4){p.x+=dx/d*(.66-d)*.6;p.y+=dy/d*(.66-d)*.6;collide(p)}}
}
function tickCommon(dt){
 G.anim+=dt;G.goT=Math.max(0,G.goT-dt);
 for(const p of G.players){p.pressT=Math.max(0,p.pressT-dt);if(p.li<0&&S.online){p.x+=(p.tx-p.x)*Math.min(1,dt*14);p.y+=(p.ty-p.y)*Math.min(1,dt*14);if(p.moving)p.walk+=dt}}
 for(const f of G.floats)f.t-=dt;G.floats=G.floats.filter(f=>f.t>0);
 for(const o of G.orders)o.a=Math.min(1,o.a+dt*4);
}
function update(dt){
 tickCommon(dt);
 G.missFlash=Math.max(0,G.missFlash-dt);
 for(const p of G.players)p.msgT=Math.max(0,p.msgT-dt);
 if(G.count>0){
  const prev=Math.ceil(G.count);G.count-=dt;
  if(G.count<=0){sfx('go');G.goT=.9;spawnOrder();if(S.mode==='vs'||G.np>2)spawnOrder();G.spawnT=4}
  else if(Math.ceil(G.count)!==prev)sfx('tick');
  return;
 }
 const pt=G.time;G.time-=dt;
 if(G.time<=10&&Math.ceil(G.time)!==Math.ceil(pt))sfx('tick');
 if(G.time<=0){G.time=0;finish();return}
 for(const p of G.players){
  if(p.li>=0)moveLocal(p,dt);
  if(p.chop){const t=p.chop;
   if(p.moving||target(p)!==t||!t.item||t.item.k!=='ing'||nextStep(t.item)!=='chop')p.chop=null;
   else{t.prog+=dt;p.chopTick+=dt;if(p.chopTick>.2){p.chopTick=0;sfx('chop')}
    if(t.prog>=CHOP){t.item.s++;t.prog=0;p.chop=null;sfx('ding')}}
  }
 }
 for(const t of G.tiles){
  if(t.t!=='cook'||!t.item||t.item.k!=='ing'||t.item.burnt)continue;
  if(nextStep(t.item)===t.kind){t.prog+=dt;if(t.prog>=STA[t.kind].t){t.item.s++;t.prog=0;t.done=.001;sfx('ding')}}
  else if(t.done>0){t.done+=dt;
   if(t.done>BURN*.45){t.warn+=dt;if(t.warn>.45){t.warn=0;sfx('warn')}}
   if(t.done>=BURN){t.item.burnt=true;t.done=0;sfx('burn')}}
 }
 for(const o of G.orders)o.t-=dt;
 for(let i=G.orders.length-1;i>=0;i--)if(G.orders[i].t<=0){G.orders.splice(i,1);G.missed++;if(S.mode!=='vs')G.score[0]=Math.max(0,G.score[0]-10);G.missFlash=.8;sfx('miss')}
 if(G.orders.length<M.max){G.spawnT-=dt*(G.orders.length<2?2.5:1);if(G.spawnT<=0){spawnOrder();G.spawnT=M.spawn}}
}
function clientUpdate(dt){
 tickCommon(dt);
 G.missFlash=Math.max(0,G.missFlash-dt);
 for(const p of G.players)p.msgT=Math.max(0,p.msgT-dt);
 const me=G.players.find(p=>p.li===0);
 if(me&&G.count<=0&&!G.over)moveLocal(me,dt);
 const now=performance.now();
 if(me&&now-NET.lastIn>50){NET.lastIn=now;netSend({t:'in',x:+me.x.toFixed(3),y:+me.y.toFixed(3),fx:+me.fx.toFixed(2),fy:+me.fy.toFixed(2),m:me.moving?1:0})}
}

/* ================= food sprites ================= */
const fcache=new Map();
function foodSprite(e,size,mode){
 const px=Math.max(6,Math.round(size*DPR)),key=e+'|'+px+'|'+mode;
 let c=fcache.get(key);if(c)return c;
 const pad=Math.ceil(px*.3),S2=px+pad*2;
 const base=document.createElement('canvas');base.width=base.height=S2;const b=base.getContext('2d');
 b.font=Math.round(px*.84)+'px '+EF;b.textAlign='center';b.textBaseline='middle';b.fillText(e,S2/2,S2/2+px*.06);
 if(mode.includes('k')||mode.includes('b')){b.globalCompositeOperation='source-atop';b.fillStyle=mode.includes('b')?'rgba(28,18,12,.86)':'rgba(150,72,12,.3)';b.fillRect(0,0,S2,S2);
  if(!mode.includes('b')){const gr=b.createLinearGradient(0,0,S2,S2);gr.addColorStop(0,'rgba(255,240,200,.25)');gr.addColorStop(.5,'rgba(255,240,200,0)');b.fillStyle=gr;b.fillRect(0,0,S2,S2)}
  b.globalCompositeOperation='source-over'}
 c=document.createElement('canvas');c.width=c.height=S2;const x=c.getContext('2d');
 x.shadowColor='rgba(0,0,0,.3)';x.shadowBlur=px*.07;x.shadowOffsetY=px*.05;
 if(mode.includes('c')){const n=3,sw=S2/n;
  for(let i=0;i<n;i++){x.save();x.translate(S2/2,S2/2);x.rotate((i-1)*.1);x.scale(.86,.86);x.translate(-S2/2+(i-1)*px*.12,-S2/2+(i===1?-px*.05:px*.04));x.drawImage(base,i*sw,0,sw,S2,i*sw,0,sw,S2);x.restore()}}
 else x.drawImage(base,0,0);
 fcache.set(key,c);return c;
}
function drawFood(g,e,mode,x,y,size){const c=foodSprite(e,size,mode);const s=c.width/DPR;g.drawImage(c,x-s/2,y-s/2,s,s)}
function drawIng(g,id,st,burnt,x,y,size){
 const d=LV.ings[id];if(!d)return;
 const{e,ex}=lookOf(id,st);let ch=false,ck=false;
 for(let i=ex;i<st&&i<d.steps.length;i++){if(d.steps[i]==='chop')ch=true;else ck=true}
 drawFood(g,e,(ch?'c':'')+(ck?'k':'')+(burnt?'b':''),x,y,size);
}
function drawPlate(g,items,x,y,size){
 g.fillStyle='rgba(0,0,0,.2)';ell(g,x,y+size*.13,size*.46,size*.27);g.fill();
 g.fillStyle=lin(g,0,y-size*.34,0,y+size*.34,['#ffffff','#dfe6ec']);ell(g,x,y,size*.47,size*.35);g.fill();
 g.strokeStyle='rgba(110,130,150,.35)';g.lineWidth=Math.max(1,size*.03);ell(g,x,y+size*.01,size*.32,size*.23);g.stroke();
 if(!items.length)return;
 const r=LV.recipes.find(r=>same(r.items,items));
 if(r){drawFood(g,r.e,'',x,y-size*.1,size*.8);return}
 const n=items.length;
 if(n===1)drawIng(g,items[0],99,false,x,y-size*.05,size*.6);
 else items.forEach((id,i)=>{const a=-Math.PI/2+i*Math.PI*2/n;drawIng(g,id,99,false,x+Math.cos(a)*size*.2,y-size*.04+Math.sin(a)*size*.13,size*.44)});
}
function drawItem(g,it,x,y,size){if(!it)return;if(it.k==='plate')drawPlate(g,it.items||[],x,y,size);else drawIng(g,it.id,it.s|0,!!it.burnt,x,y,size)}

/* ================= static art ================= */
function floorTile(g,t,s,th){
 const px=L.ox+t.x*s,py=L.oy+t.y*s,alt=(t.x+t.y)%2;
 g.fillStyle=th.fl[alt];g.fillRect(px,py,s,s);
 const v=hash(t.x,t.y)*.06-.03;g.fillStyle=v>0?`rgba(255,255,255,${v})`:`rgba(0,0,0,${-v})`;g.fillRect(px,py,s,s);
 g.fillStyle='rgba(0,0,0,.07)';g.fillRect(px,py,s,1);g.fillRect(px,py,1,s);
 if(th.pat==='tatami'){g.strokeStyle='rgba(120,95,40,.25)';g.lineWidth=1;for(let i=1;i<6;i++){g.beginPath();g.moveTo(px+i*s/6,py);g.lineTo(px+i*s/6,py+s);g.stroke()}g.fillStyle='rgba(60,70,40,.35)';if(t.y%2===0)g.fillRect(px,py,s,s*.06)}
 else if(th.pat==='terra'){g.fillStyle='rgba(90,40,20,.25)';g.fillRect(px,py,s,2);g.fillRect(px,py,2,s);g.fillStyle='rgba(255,255,255,.08)';rr(g,px+s*.12,py+s*.12,s*.3,s*.1,s*.05);g.fill()}
 else if(th.pat==='diamond'){g.fillStyle=alt?'rgba(255,255,255,.5)':'rgba(30,130,110,.35)';g.beginPath();g.moveTo(px+s/2,py+s*.3);g.lineTo(px+s*.7,py+s/2);g.lineTo(px+s/2,py+s*.7);g.lineTo(px+s*.3,py+s/2);g.fill()}
 else if(th.pat==='stone'){g.fillStyle='rgba(255,255,255,.05)';rr(g,px+s*.08,py+s*.08,s*.84,s*.84,s*.08);g.fill()}
}
function counterTop(g,t,px,py,s,th,T,B){
 g.fillStyle=th.top;g.fillRect(px,T,s,B-T);
 const ct=th.ct;
 if(ct==='laminate'){g.fillStyle='rgba(255,255,255,.14)';g.fillRect(px,T+s*.08,s,s*.1);g.fillStyle='rgba(0,0,0,.08)';for(let i=0;i<3;i++){circ(g,px+hash(t.x,t.y,i)*s,T+hash(t.y,t.x,i)*(B-T),s*.02);g.fill()}}
 else if(ct==='wood'){g.strokeStyle='rgba(140,95,45,.28)';g.lineWidth=Math.max(1,s*.025);for(let i=0;i<4;i++){const y=T+(i+.5)*(B-T)/4+hash(t.x,t.y,i)*3;g.beginPath();g.moveTo(px,y);g.bezierCurveTo(px+s*.3,y-3,px+s*.6,y+3,px+s,y);g.stroke()}}
 else if(ct==='tiles'){g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=1;g.strokeRect(px+.5,T+.5,s/2,(B-T)/2);g.strokeRect(px+s/2+.5,T+.5,s/2-1,(B-T)/2);g.strokeRect(px+.5,T+(B-T)/2,s/2,(B-T)/2-1);g.strokeRect(px+s/2+.5,T+(B-T)/2,s/2-1,(B-T)/2-1);
  g.fillStyle=th.trim;for(const[ax,ay]of[[.25,.25],[.75,.25],[.25,.75],[.75,.75]]){const cx=px+ax*s,cy=T+ay*(B-T),r=s*.07;g.beginPath();g.moveTo(cx,cy-r);g.lineTo(cx+r,cy);g.lineTo(cx,cy+r);g.lineTo(cx-r,cy);g.fill()}}
 else if(ct==='marble'){g.strokeStyle='rgba(120,120,130,.25)';g.lineWidth=Math.max(1,s*.02);g.beginPath();const a=hash(t.x,t.y);g.moveTo(px,T+a*(B-T));g.bezierCurveTo(px+s*.3,T+hash(t.y,t.x)*(B-T),px+s*.7,T+hash(t.x,t.y,3)*(B-T),px+s,T+hash(t.x+1,t.y)*(B-T));g.stroke()}
 else if(ct==='lacquer'){g.fillStyle='rgba(255,255,255,.12)';g.beginPath();g.moveTo(px,T);g.lineTo(px+s*.4,T);g.lineTo(px+s*.1,B);g.lineTo(px,B);g.fill()}
 g.fillStyle='rgba(0,0,0,.07)';g.fillRect(px,T,1,B-T);
}
function topLabel(g,txt,cx,B,s){g.font=F(600,Math.max(9,s*.16));const w=g.measureText(txt).width+s*.16,h=s*.2;g.fillStyle='rgba(20,24,28,.6)';rr(g,cx-w/2,B-h-s*.04,w,h,h/2);g.fill();g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,cx,B-h/2-s*.04+1)}
function frontLabel(g,txt,cx,py,s){g.font=F(600,Math.max(9,s*.16));g.textAlign='center';g.textBaseline='middle';g.fillStyle='rgba(255,255,255,.9)';g.fillText(txt,cx,py+s*.88)}
function drawBlock(g,t,s,th){
 const px=L.ox+t.x*s,py=L.oy+t.y*s,T=py-s*.22,B=py+s*.74,cx=px+s/2,cy=py+s*.26;
 if(t.t==='wall'){g.fillStyle='#1d2a31';g.fillRect(px,T-s*.1,s,py+s-T+s*.1);g.fillStyle='#283a44';g.fillRect(px+s*.1,T-s*.1,s*.8,py+s-T);g.fillStyle='rgba(255,255,255,.06)';for(let k=0;k<4;k++)g.fillRect(px+s*.1,T+k*s*.28,s*.8,s*.04);return}
 const metal=t.t==='cook'||t.t==='trash',serveT=t.t==='serve';
 const front=serveT?'#1f8a4c':metal?'#3a4148':th.front;
 g.fillStyle=front;g.fillRect(px,B,s,py+s-B);
 g.fillStyle='rgba(0,0,0,.22)';g.fillRect(px,py+s-s*.05,s,s*.05);
 g.fillStyle='rgba(255,255,255,.06)';g.fillRect(px,B,s,s*.04);
 if(metal){g.fillStyle=lin(g,px,T,px+s,B,['#e3e8ec','#b9c2ca'])}else if(serveT){g.fillStyle=lin(g,px,T,px,B,['#e9eef2','#c7d0d7'])}
 if(metal||serveT)g.fillRect(px,T,s,B-T);else counterTop(g,t,px,py,s,th,T,B);
 g.fillStyle=metal||serveT?'#8f99a3':th.trim;g.fillRect(px,B-s*.035,s,s*.035);
 switch(t.t){
  case 'crate':{
   const bx=px+s*.08,by=T+s*.05,bw=s*.84,bh=B-T-s*.1;
   g.fillStyle='#8b5a2b';rr(g,bx,by,bw,bh,s*.06);g.fill();g.fillStyle='#c38c51';rr(g,bx+s*.03,by+s*.03,bw-s*.06,bh-s*.06,s*.05);g.fill();
   g.fillStyle='#4e3119';rr(g,bx+s*.09,by+s*.08,bw-s*.18,bh-s*.24,s*.04);g.fill();
   const e=LV.ings[t.ing].e[0];
   drawFood(g,e,'',cx-s*.17,cy+s*.02,s*.42);drawFood(g,e,'',cx+s*.17,cy+s*.03,s*.42);drawFood(g,e,'',cx,cy-s*.1,s*.5);
   g.fillStyle='#c38c51';g.fillRect(bx+s*.03,by+bh-s*.2,bw-s*.06,s*.15);g.fillStyle='#a9733f';g.fillRect(bx+s*.03,by+bh-s*.2,bw-s*.06,s*.025);
   break}
  case 'chop':{
   g.fillStyle='rgba(0,0,0,.18)';rr(g,px+s*.1,T+s*.12,s*.8,B-T-s*.18,s*.08);g.fill();
   g.fillStyle=lin(g,px,T,px,B,['#f4d9a8','#e2bd83']);rr(g,px+s*.09,T+s*.08,s*.8,B-T-s*.2,s*.08);g.fill();
   g.strokeStyle='rgba(160,110,55,.35)';g.lineWidth=1;for(let i=1;i<4;i++){g.beginPath();const y=T+s*.08+i*(B-T-s*.2)/4;g.moveTo(px+s*.14,y);g.quadraticCurveTo(cx,y+2,px+s*.84,y);g.stroke()}
   g.fillStyle='#d9dfe5';g.beginPath();g.moveTo(px+s*.62,T+s*.16);g.lineTo(px+s*.74,T+s*.16);g.lineTo(px+s*.72,T+s*.5);g.lineTo(px+s*.62,T+s*.5);g.closePath();g.fill();
   g.fillStyle='rgba(255,255,255,.7)';g.fillRect(px+s*.63,T+s*.18,s*.02,s*.3);
   g.fillStyle='#3b2a1e';rr(g,px+s*.615,T+s*.5,s*.11,s*.2,s*.03);g.fill();
   break}
  case 'cook':cookBase(g,t.kind,px,py,s,T,B,cx,cy);break;
  case 'plates':{
   for(let k=0;k<4;k++){const y=cy+s*.1-k*s*.07;g.fillStyle='#c6ced6';ell(g,cx,y+s*.025,s*.3,s*.15);g.fill();g.fillStyle=k===3?lin(g,0,y-s*.15,0,y+s*.15,['#ffffff','#e3e9ee']):'#f2f5f7';ell(g,cx,y,s*.3,s*.15);g.fill()}
   g.strokeStyle='rgba(110,130,150,.3)';g.lineWidth=1;ell(g,cx,cy+s*.1-3*s*.07,s*.2,s*.09);g.stroke();
   topLabel(g,'Plates',cx,B,s);break}
  case 'serve':{
   g.fillStyle='#2fb36b';rr(g,px+s*.1,T+s*.1,s*.8,B-T-s*.22,s*.08);g.fill();
   g.fillStyle='rgba(255,255,255,.22)';for(let k=0;k<3;k++){const y=T+s*.18+k*s*.18;g.beginPath();g.moveTo(px+s*.3,y);g.lineTo(px+s*.5,y+s*.1);g.lineTo(px+s*.7,y);g.lineTo(px+s*.7,y+s*.06);g.lineTo(px+s*.5,y+s*.16);g.lineTo(px+s*.3,y+s*.06);g.fill()}
   g.fillStyle='#e8b52e';g.beginPath();g.arc(px+s*.78,T+s*.22,s*.11,Math.PI,0);g.fill();g.fillRect(px+s*.64,T+s*.22,s*.28,s*.04);g.fillStyle='#ffe08a';circ(g,px+s*.78,T+s*.09,s*.03);g.fill();
   topLabel(g,'Serve',cx,B,s);break}
  case 'trash':{
   g.fillStyle='rgba(0,0,0,.2)';ell(g,cx,cy+s*.24,s*.28,s*.08);g.fill();
   g.fillStyle=lin(g,cx-s*.26,0,cx+s*.26,0,['#59636e','#7f8994','#4a535d']);rr(g,cx-s*.25,cy-s*.12,s*.5,s*.38,s*.06);g.fill();
   g.strokeStyle='rgba(0,0,0,.25)';g.lineWidth=Math.max(1,s*.02);for(let k=-1;k<=1;k++){g.beginPath();g.moveTo(cx+k*s*.12,cy-s*.06);g.lineTo(cx+k*s*.12,cy+s*.2);g.stroke()}
   g.fillStyle='#8c96a1';ell(g,cx,cy-s*.12,s*.27,s*.1);g.fill();g.fillStyle='#262b30';ell(g,cx,cy-s*.12,s*.2,s*.065);g.fill();
   topLabel(g,'Trash',cx,B,s);break}
 }
}
function cookBase(g,k,px,py,s,T,B,cx,cy){
 frontLabel(g,STA[k].n,cx,py,s);
 const burner=()=>{g.fillStyle='#2a2e33';ell(g,cx,cy+s*.04,s*.36,s*.26);g.fill();g.strokeStyle='#4b525a';g.lineWidth=Math.max(1,s*.03);ell(g,cx,cy+s*.04,s*.26,s*.18);g.stroke()};
 if(k==='grill'){
  g.fillStyle='#1f2226';rr(g,px+s*.08,T+s*.06,s*.84,B-T-s*.14,s*.08);g.fill();
  g.fillStyle='#3a1c10';rr(g,px+s*.13,T+s*.11,s*.74,B-T-s*.24,s*.05);g.fill();
  g.strokeStyle='#7b828b';g.lineWidth=Math.max(1.5,s*.045);for(let i=0;i<5;i++){const y=T+s*.17+i*(B-T-s*.32)/4;g.beginPath();g.moveTo(px+s*.15,y);g.lineTo(px+s*.85,y);g.stroke()}
 }else if(k==='pan'){
  burner();g.fillStyle='#17191c';rr(g,cx+s*.14,cy-s*.04,s*.34,s*.08,s*.04);g.fill();
  g.fillStyle='#22252a';ell(g,cx-s*.04,cy+s*.01,s*.3,s*.22);g.fill();g.fillStyle=lin(g,cx-s*.3,cy-s*.2,cx+s*.2,cy+s*.2,['#4a5058','#2d3136']);ell(g,cx-s*.04,cy,s*.24,s*.17);g.fill();
  g.strokeStyle='rgba(255,255,255,.18)';g.lineWidth=Math.max(1,s*.025);g.beginPath();g.ellipse(cx-s*.04,cy,s*.2,s*.13,0,Math.PI*1.1,Math.PI*1.5);g.stroke();
 }else if(k==='pot'){
  burner();
  g.fillStyle='#8d98a3';rr(g,cx-s*.38,cy-s*.08,s*.1,s*.07,s*.02);g.fill();rr(g,cx+s*.28,cy-s*.08,s*.1,s*.07,s*.02);g.fill();
  g.fillStyle=lin(g,cx-s*.3,0,cx+s*.3,0,['#9aa5b0','#dfe6ec','#8a95a0']);g.fillRect(cx-s*.29,cy-s*.06,s*.58,s*.22);ell(g,cx,cy+s*.16,s*.29,s*.1);g.fill();
  g.fillStyle='#e9eef2';ell(g,cx,cy-s*.06,s*.29,s*.12);g.fill();g.fillStyle='#3d4550';ell(g,cx,cy-s*.06,s*.24,s*.09);g.fill();
 }else if(k==='fryer'){
  g.fillStyle='#2a2e33';rr(g,px+s*.1,T+s*.07,s*.8,B-T-s*.16,s*.07);g.fill();
  g.fillStyle=lin(g,0,T,0,B,['#f6c654','#d9951d']);rr(g,px+s*.16,T+s*.13,s*.68,B-T-s*.28,s*.05);g.fill();
  g.strokeStyle='rgba(60,40,10,.5)';g.lineWidth=Math.max(1,s*.02);for(let i=1;i<4;i++){g.beginPath();g.moveTo(px+s*(.16+i*.17),T+s*.13);g.lineTo(px+s*(.16+i*.17),B-s*.15);g.stroke()}
  g.fillStyle='#16181b';rr(g,cx-s*.05,B-s*.16,s*.1,s*.2,s*.03);g.fill();
 }else if(k==='oven'){
  g.fillStyle='rgba(0,0,0,.25)';ell(g,cx,B-s*.02,s*.44,s*.1);g.fill();
  g.fillStyle='#a8492a';g.beginPath();g.arc(cx,B-s*.04,s*.43,Math.PI,0);g.closePath();g.fill();
  g.fillStyle='#c25a35';g.beginPath();g.arc(cx,B-s*.04,s*.36,Math.PI,0);g.closePath();g.fill();
  g.strokeStyle='rgba(80,30,15,.45)';g.lineWidth=1;for(let r=1;r<4;r++){g.beginPath();g.arc(cx,B-s*.04,s*(.12+r*.1),Math.PI,0);g.stroke()}
  for(let i=0;i<7;i++){const a=Math.PI+i*Math.PI/7+.2;g.beginPath();g.moveTo(cx+Math.cos(a)*s*.2,B-s*.04+Math.sin(a)*s*.2);g.lineTo(cx+Math.cos(a)*s*.43,B-s*.04+Math.sin(a)*s*.43);g.stroke()}
  g.fillStyle='#2a140b';g.beginPath();g.arc(cx,B-s*.03,s*.2,Math.PI,0);g.closePath();g.fill();
  g.fillStyle='#6d6f73';g.fillRect(cx+s*.18,T-s*.02,s*.12,s*.2);
 }else if(k==='steam'){
  burner();
  g.fillStyle='#a87a33';ell(g,cx,cy+s*.1,s*.32,s*.15);g.fill();g.fillRect(cx-s*.32,cy-s*.04,s*.64,s*.14);
  g.fillStyle='#d6a85b';ell(g,cx,cy-s*.04,s*.32,s*.16);g.fill();
  g.strokeStyle='#9c6f2a';g.lineWidth=Math.max(1,s*.025);ell(g,cx,cy-s*.04,s*.22,s*.1);g.stroke();
  for(let i=-2;i<=2;i++){g.beginPath();g.moveTo(cx+i*s*.1,cy-s*.17);g.lineTo(cx+i*s*.1,cy+s*.09);g.stroke()}
  g.fillStyle='#8a5e22';circ(g,cx,cy-s*.05,s*.04);g.fill();
 }
}
function drawStatic(){
 const s=L.tile,th=LV.th;
 const g=bgc.getContext('2d');g.setTransform(DPR,0,0,DPR,0,0);
 g.fillStyle=th.bg;g.fillRect(0,0,W,H);
 const ps=Math.max(24,s*.8);g.fillStyle='rgba(255,255,255,.035)';
 for(let y=0,j=0;y<H+ps;y+=ps,j++)for(let x=(j%2)*ps/2;x<W+ps;x+=ps){g.beginPath();g.moveTo(x,y-ps*.16);g.lineTo(x+ps*.16,y);g.lineTo(x,y+ps*.16);g.lineTo(x-ps*.16,y);g.fill()}
 const vg=g.createRadialGradient(W/2,H/2,H*.3,W/2,H/2,W*.7);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.45)');g.fillStyle=vg;g.fillRect(0,0,W,H);
 g.save();g.shadowColor='rgba(0,0,0,.55)';g.shadowBlur=s*.7;g.shadowOffsetY=s*.18;g.fillStyle=th.front;rr(g,L.ox-s*.06,L.oy-s*.3,COLS*s+s*.12,ROWS*s+s*.36,s*.2);g.fill();g.restore();
 for(const t of G.tiles)if(t.t==='floor')floorTile(g,t,s,th);
 const lg=g.createRadialGradient(L.ox+COLS*s/2,L.oy+ROWS*s*.4,s,L.ox+COLS*s/2,L.oy+ROWS*s/2,COLS*s*.62);lg.addColorStop(0,'rgba(255,248,225,.16)');lg.addColorStop(1,'rgba(0,0,0,.14)');g.fillStyle=lg;g.fillRect(L.ox,L.oy,COLS*s,ROWS*s);
 for(const t of G.tiles){if(t.t!=='floor')continue;const px=L.ox+t.x*s,py=L.oy+t.y*s;
  if(solid(t.x,t.y-1)){g.fillStyle=lin(g,0,py,0,py+s*.34,['rgba(0,0,0,.32)','rgba(0,0,0,0)']);g.fillRect(px,py,s,s*.34)}
  if(solid(t.x-1,t.y)){g.fillStyle=lin(g,px,0,px+s*.16,0,['rgba(0,0,0,.16)','rgba(0,0,0,0)']);g.fillRect(px,py,s*.16,s)}
  if(solid(t.x+1,t.y)){g.fillStyle=lin(g,px+s,0,px+s*.84,0,['rgba(0,0,0,.12)','rgba(0,0,0,0)']);g.fillRect(px+s*.84,py,s*.16,s)}}
 strips=[];
 for(let r=0;r<ROWS;r++){
  const y0=L.oy+r*s-s*.34,h=s*1.34,c=document.createElement('canvas');
  c.width=Math.ceil(W*DPR);c.height=Math.ceil(h*DPR);const sg=c.getContext('2d');sg.setTransform(DPR,0,0,DPR,0,-y0*DPR);
  for(let x=0;x<COLS;x++){const t=G.grid[r][x];if(t.t!=='floor')drawBlock(sg,t,s,th)}
  strips.push({c,y0,h});
 }
}

/* ================= particles ================= */
let parts=[];
function emit(o){if(parts.length<300)parts.push(o)}
function puff(x,y,kind){
 const s=L.tile/40;
 if(kind==='steam')emit({x,y,vx:rand(-6,6)*s,vy:rand(-30,-20)*s,r:rand(2.5,4)*s,gr:7*s,life:1.1,max:1.1,col:'255,255,255',a:.5});
 else if(kind==='smoke')emit({x,y,vx:rand(-5,5)*s,vy:rand(-26,-16)*s,r:rand(3,5)*s,gr:9*s,life:1.4,max:1.4,col:'60,55,52',a:.55});
 else if(kind==='spark')emit({x,y,vx:rand(-25,25)*s,vy:rand(-60,-30)*s,g:120*s,r:rand(1,1.8)*s,life:.5,max:.5,col:'255,170,60',a:1});
 else if(kind==='bubble')emit({x,y,vx:rand(-3,3)*s,vy:rand(-8,-4)*s,r:rand(1.2,2.4)*s,life:.4,max:.4,col:'255,255,255',a:.7});
 else if(kind==='dust')emit({x,y,vx:rand(-8,8)*s,vy:rand(-6,-2)*s,r:rand(2,3)*s,gr:4*s,life:.45,max:.45,col:'255,255,255',a:.35});
}
function crumbs(x,y,col){const s=L.tile/40;for(let i=0;i<3;i++)emit({x,y,vx:rand(-50,50)*s,vy:rand(-70,-30)*s,g:220*s,r:rand(1.5,2.5)*s,life:.45,max:.45,col,a:1})}
function confetti(tx,ty,send){
 if(send&&S.online&&NET.role==='host'&&G)G.ev.push(['c',tx,ty]);
 const s=L.tile/40,x=L.ox+tx*L.tile,y=L.oy+ty*L.tile,cols=['#ff4f8b','#ffc83d','#3b8cff','#2fc46a','#ff9a1f','#ffffff'];
 for(let i=0;i<22;i++)emit({x,y,vx:rand(-90,90)*s,vy:rand(-160,-60)*s,g:260*s,r:rand(2,3.5)*s,life:rand(.7,1.1),max:1.1,sq:1,col:cols[i%cols.length],rot:rand(0,6),vr:rand(-12,12)});
}
function stepParts(dt){for(const p of parts){p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.g)p.vy+=p.g*dt;if(p.gr)p.r+=p.gr*dt;if(p.sq)p.rot+=p.vr*dt}parts=parts.filter(p=>p.life>0)}
function drawParts(){for(const p of parts){const k=p.life/p.max;if(p.sq){ctx.globalAlpha=Math.min(1,k*2);ctx.fillStyle=p.col;ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.rot);ctx.fillRect(-p.r,-p.r*.55,p.r*2,p.r*1.1);ctx.restore()}else{ctx.globalAlpha=1;ctx.fillStyle=`rgba(${p.col},${p.a*k})`;circ(ctx,p.x,p.y,p.r);ctx.fill()}}ctx.globalAlpha=1}

/* ================= dynamic drawing ================= */
function bar(x,y,w,h,f,col){ctx.fillStyle='rgba(15,15,18,.78)';rr(ctx,x-1.5,y-1.5,w+3,h+3,(h+3)/2);ctx.fill();ctx.fillStyle=col;rr(ctx,x,y,Math.max(h,w*clamp(f,0,1)),h,h/2);ctx.fill();ctx.fillStyle='rgba(255,255,255,.35)';rr(ctx,x+1,y+1,Math.max(0,w*clamp(f,0,1)-2),h*.35,h/4);ctx.fill()}
function tileDyn(t,s,dt){
 const px=L.ox+t.x*s,py=L.oy+t.y*s,T=py-s*.22,B=py+s*.74,cx=px+s/2,cy=py+s*.26,it=t.item;
 const cooking=t.t==='cook'&&it&&it.k==='ing'&&!it.burnt&&nextStep(it)===t.kind;
 t.pt=(t.pt||0)+dt;
 if(t.t==='cook'){
  const k=t.kind,fl=.6+Math.sin(G.anim*14+t.x*3)*.25;
  if(cooking&&(k==='pan'||k==='pot'||k==='steam')){for(let i=0;i<12;i++){const a=i/12*Math.PI*2+G.anim*1.5;ctx.fillStyle=i%2?`rgba(90,160,255,${.55+Math.sin(G.anim*22+i)*.3})`:`rgba(255,170,60,${.5+Math.sin(G.anim*18+i)*.3})`;circ(ctx,cx+Math.cos(a)*s*.33,cy+s*.06+Math.sin(a)*s*.23,s*.04);ctx.fill()}}
  if(k==='grill'){if(cooking){ctx.strokeStyle=`rgba(255,${(110+fl*70)|0},30,${.5+fl*.35})`;ctx.lineWidth=Math.max(1.5,s*.05);for(let i=0;i<5;i++){const y=T+s*.17+i*(B-T-s*.32)/4+s*.02;ctx.beginPath();ctx.moveTo(px+s*.16,y);ctx.lineTo(px+s*.84,y);ctx.stroke()}if(t.pt>.12&&Math.random()<.5)puff(cx+rand(-s*.3,s*.3),cy,'spark')}
   if(it)drawItem(ctx,it,cx,cy-s*.02,s*.62)}
  else if(k==='pan'){if(it)drawItem(ctx,it,cx-s*.04,cy-s*.02,s*.5);if(cooking&&Math.random()<.3)puff(cx+rand(-s*.2,s*.15),cy+rand(-s*.1,s*.1),'bubble')}
  else if(k==='pot'){if(it){ctx.fillStyle=cooking?'#a6d6ec':'#8fb6c8';ell(ctx,cx,cy-s*.06,s*.24,s*.09);ctx.fill();drawItem(ctx,it,cx,cy-s*.12,s*.44)}
   if(cooking)for(let i=0;i<3;i++){const ph=(G.anim*2+i*.33)%1;ctx.fillStyle=`rgba(255,255,255,${.7*(1-ph)})`;circ(ctx,cx+(i-1)*s*.12,cy-s*.06+Math.sin(i*2)*s*.03,s*.03*(1+ph));ctx.fill()}}
  else if(k==='fryer'){if(it)drawItem(ctx,it,cx,cy-s*.04,s*.5);if(cooking&&Math.random()<.5)puff(cx+rand(-s*.28,s*.28),cy+rand(-s*.15,s*.12),'bubble')}
  else if(k==='oven'){if(cooking){const gr=ctx.createRadialGradient(cx,B-s*.08,0,cx,B-s*.08,s*.3);gr.addColorStop(0,`rgba(255,180,60,${.7*fl+.2})`);gr.addColorStop(1,'rgba(255,90,20,0)');ctx.fillStyle=gr;circ(ctx,cx,B-s*.08,s*.3);ctx.fill()}
   if(it)drawItem(ctx,it,cx,B-s*.14,s*.4);if(cooking&&t.pt>.2&&Math.random()<.4)puff(cx+s*.24,T-s*.02,'smoke')}
  else if(k==='steam'){if(it){ctx.fillStyle='#efe2bf';ell(ctx,cx,cy-s*.04,s*.27,s*.12);ctx.fill();drawItem(ctx,it,cx,cy-s*.08,s*.46)}}
  if(cooking&&t.pt>.16){t.pt=0;puff(cx+rand(-s*.14,s*.14),cy-s*.22,'steam')}
 }else if(it)drawItem(ctx,it,cx,cy-s*.02,s*.64);
 if(it&&it.burnt&&t.pt>.22){t.pt=0;puff(cx+rand(-s*.1,s*.1),cy-s*.15,'smoke')}
 const bw=s*.78,bx=px+s*.11,by=T-s*.12,bh=Math.max(5,s*.12);
 if(t.prog>0){const tot=t.t==='chop'?CHOP:STA[t.kind]?STA[t.kind].t:1;bar(bx,by,bw,bh,t.prog/tot,'#4ad66d')}
 if(t.t==='cook'&&t.done>BURN*.3&&it&&!it.burnt){bar(bx,by,bw,bh,t.done/BURN,'#ff4b3a');
  if(t.done>BURN*.45){if(t.pt>.15){t.pt=0;puff(cx,cy-s*.1,'smoke')}if(Math.sin(G.anim*16)>0){ctx.fillStyle='#ff3b2f';circ(ctx,px+s*.86,T,s*.17);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke();ctx.fillStyle='#fff';ctx.font=F(700,s*.26);ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('!',px+s*.86,T+1)}}}
}
function highlight(t,col,s){const px=L.ox+t.x*s,py=L.oy+t.y*s,T=py-s*.22,B=py+s*.74;ctx.strokeStyle=col;ctx.lineWidth=Math.max(2.5,s*.075);ctx.globalAlpha=.6+Math.sin(G.anim*7)*.25;rr(ctx,px+2,T+2,s-4,B-T-4,s*.14);ctx.stroke();ctx.globalAlpha=1}
function serveGlow(s){
 for(const p of G.players){
  if(!(p.hold&&p.hold.k==='plate'&&p.hold.items&&p.hold.items.length&&G.orders.some(o=>same(o.r.items,p.hold.items))))continue;
  if(S.online&&p.li<0)continue;
  for(const t of G.tiles)if(t.t==='serve'&&t.side===p.side){const px=L.ox+t.x*s,T=L.oy+t.y*s-s*.22;ctx.fillStyle=`rgba(90,255,160,${.25+Math.sin(G.anim*8)*.15})`;rr(ctx,px+2,T+2,s-4,s*.92,s*.14);ctx.fill()}
 }
}
function drawChef(p,s0){
 const s=s0*1.3,x=L.ox+p.x*s0,y=L.oy+p.y*s0;
 const wk=p.walk*13,bob=p.moving?Math.abs(Math.sin(wk))*s*.045:Math.sin(G.anim*2.2+p.slot)*s*.01;
 const back=p.fy<-.45,fx=p.fx,fy=p.fy;
 if(p.moving&&Math.random()<.08)puff(x+rand(-s*.1,s*.1),y+s*.28,'dust');
 ctx.fillStyle='rgba(0,0,0,.26)';ell(ctx,x,y+s*.3,s*.27,s*.1);ctx.fill();
 const st=p.moving?Math.sin(wk)*s*.05:0;
 ctx.fillStyle='#2b2b33';ell(ctx,x-s*.1,y+s*.27+st*.5,s*.075,s*.045);ctx.fill();ell(ctx,x+s*.1,y+s*.27-st*.5,s*.075,s*.045);ctx.fill();
 const by=y-bob;
 if(back&&p.hold)drawItem(ctx,p.hold,x+s*.27,by-s*.12,s*.46);
 ctx.fillStyle=p.dark;rr(ctx,x-s*.22,by-s*.27,s*.44,s*.52,s*.2);ctx.fill();
 ctx.fillStyle=lin(ctx,x-s*.2,0,x+s*.2,0,[p.color,p.color,p.dark]);rr(ctx,x-s*.2,by-s*.28,s*.4,s*.47,s*.18);ctx.fill();
 if(!back){ctx.fillStyle='#ffffff';rr(ctx,x-s*.13,by-s*.12,s*.26,s*.29,s*.06);ctx.fill();ctx.fillStyle='rgba(0,0,0,.08)';ctx.fillRect(x-s*.13,by+s*.09,s*.26,s*.03);
  ctx.fillStyle=p.dark;circ(ctx,x,by-s*.2,s*.04);ctx.fill()}
 else{ctx.fillStyle='#fff';ctx.fillRect(x-s*.12,by-s*.02,s*.24,s*.035);ctx.beginPath();ctx.moveTo(x,by);ctx.lineTo(x-s*.07,by+s*.08);ctx.lineTo(x+s*.07,by+s*.08);ctx.fill()}
 const hy=by-s*.44;
 ctx.fillStyle=p.skin;circ(ctx,x,hy,s*.19);ctx.fill();
 if(!back){
  const ex=fx*s*.06,ey=fy*s*.03+s*.01,blink=(G.anim+p.slot*.7)%3.4<.12;
  ctx.fillStyle='#2a1d17';
  if(blink){ctx.fillRect(x-s*.1+ex,hy+ey,s*.06,s*.015);ctx.fillRect(x+s*.04+ex,hy+ey,s*.06,s*.015)}
  else{ell(ctx,x-s*.07+ex,hy+ey,s*.03,s*.04);ctx.fill();ell(ctx,x+s*.07+ex,hy+ey,s*.03,s*.04);ctx.fill();ctx.fillStyle='#fff';circ(ctx,x-s*.06+ex,hy+ey-s*.015,s*.01);ctx.fill();circ(ctx,x+s*.08+ex,hy+ey-s*.015,s*.01);ctx.fill()}
  ctx.fillStyle='rgba(255,105,105,.35)';circ(ctx,x-s*.12+ex*.5,hy+s*.07,s*.035);ctx.fill();circ(ctx,x+s*.12+ex*.5,hy+s*.07,s*.035);ctx.fill();
  ctx.strokeStyle='#7a3b2a';ctx.lineWidth=Math.max(1,s*.025);ctx.lineCap='round';ctx.beginPath();ctx.arc(x+ex*.6,hy+s*.065+ey*.5,s*.045,.15*Math.PI,.85*Math.PI);ctx.stroke();
 }else{ctx.fillStyle=p.hair;ctx.beginPath();ctx.arc(x,hy,s*.19,-.1,Math.PI+.1);ctx.fill()}
 ctx.fillStyle='#e9ecef';rr(ctx,x-s*.16,hy-s*.25,s*.32,s*.12,s*.03);ctx.fill();
 ctx.fillStyle='#ffffff';circ(ctx,x-s*.11,hy-s*.31,s*.115);ctx.fill();circ(ctx,x+s*.11,hy-s*.31,s*.115);ctx.fill();circ(ctx,x,hy-s*.38,s*.135);ctx.fill();
 ctx.fillStyle='rgba(0,0,0,.06)';circ(ctx,x+s*.13,hy-s*.28,s*.07);ctx.fill();
 const hand=(hx,hy2)=>{ctx.fillStyle=p.skin;circ(ctx,hx,hy2,s*.058);ctx.fill();ctx.strokeStyle='rgba(0,0,0,.18)';ctx.lineWidth=1;ctx.stroke()};
 if(!back){
  if(p.hold){const ix=x+fx*s*.16,iy=by-s*.04+fy*s*.07;drawItem(ctx,p.hold,ix,iy-s*.03,s*.5);hand(ix-s*.2,iy+s*.03);hand(ix+s*.2,iy+s*.03)}
  else if(p.chop){const a=Math.sin(G.anim*30);hand(x-s*.2,by-s*.02);hand(x+s*.16+fx*s*.1,by-s*.1+a*s*.06);ctx.fillStyle='#e6edf3';ctx.fillRect(x+s*.15+fx*s*.1,by-s*.24+a*s*.06,s*.03,s*.14)}
  else{const sw=p.moving?Math.sin(wk)*s*.04:0;hand(x-s*.22,by-s*.02+sw);hand(x+s*.22,by-s*.02-sw)}
 }else{hand(x-s*.22,by-s*.04);hand(x+s*.22,by-s*.04)}
 if(p.chop&&p.chop.item&&Math.random()<.25){const t=p.chop;crumbs(L.ox+(t.x+.5)*s0,L.oy+t.y*s0+s0*.2,'155,211,90')}
}
function drawTag(p,s){
 const x=L.ox+p.x*s,y=L.oy+p.y*s-s*.36;
 if(G.np>1){const lbl=S.online?p.name:'P'+(p.slot+1);ctx.font=F(700,Math.max(10,s*.24));const w=ctx.measureText(lbl).width+s*.3,ty=y-s*1.08;ctx.fillStyle=p.dark;rr(ctx,x-w/2,ty-s*.14,w,s*.28,s*.14);ctx.fill();ctx.fillStyle='#fff';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(lbl,x,ty+1)}
 if(p.msgT>0&&p.msg){ctx.globalAlpha=Math.min(1,p.msgT*3);ctx.font=F(600,Math.max(12,s*.3));const w=ctx.measureText(p.msg).width+s*.44,ty=y-s*(G.np>1?1.5:1.15);
  const bx=clamp(x-w/2,4,W-w-4);ctx.fillStyle='rgba(0,0,0,.25)';rr(ctx,bx+1,ty-s*.2,w,s*.46,s*.2);ctx.fill();ctx.fillStyle='#fff';rr(ctx,bx,ty-s*.23,w,s*.46,s*.2);ctx.fill();
  ctx.beginPath();ctx.moveTo(clamp(x,bx+10,bx+w-10)-6,ty+s*.22);ctx.lineTo(clamp(x,bx+10,bx+w-10)+6,ty+s*.22);ctx.lineTo(clamp(x,bx+10,bx+w-10),ty+s*.34);ctx.fill();
  ctx.fillStyle='#2a1a12';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(p.msg,bx+w/2,ty+1);ctx.globalAlpha=1}
}
function ticket(o,x,y,w,h){
 const f=clamp(o.t/o.lim,0,1),col=f>.5?'#3fbf5f':f>.25?'#f2b51d':'#e5432d';
 x+=(1-o.a)*50+(f<.2?Math.sin(G.anim*30)*1.5:0);ctx.globalAlpha=o.a;
 ctx.fillStyle='rgba(0,0,0,.35)';rr(ctx,x+2,y+3,w,h,7);ctx.fill();
 ctx.fillStyle='#fffaf0';rr(ctx,x,y,w,h,7);ctx.fill();
 ctx.save();rr(ctx,x,y,w,h,7);ctx.clip();ctx.fillStyle=col;ctx.fillRect(x,y,w,Math.max(4,h*.1));ctx.restore();
 ctx.fillStyle='#aeb8c1';rr(ctx,x+w/2-6,y-5,12,8,2);ctx.fill();
 const er=h*.3,ex=x+er+6,ey=y+h*.53;
 ctx.fillStyle='#f3e4c6';circ(ctx,ex,ey,er);ctx.fill();drawFood(ctx,o.r.e,'',ex,ey,er*1.75);
 const tx=ex+er+6,tw=x+w-6-tx;
 if(tw>30){ctx.font=F(600,Math.max(10,h*.19));ctx.fillStyle='#2a1a12';ctx.textAlign='left';ctx.textBaseline='middle';let n=o.r.n;while(n.length>3&&ctx.measureText(n).width>tw)n=n.slice(0,-2);if(n!==o.r.n)n=n.trim()+'…';ctx.fillText(n,tx,y+h*.36)}
 const n=o.r.items.length,is=Math.min(h*.3,tw/Math.max(1,n)/1.02);
 o.r.items.forEach((id,i)=>drawIng(ctx,id,99,false,tx+is/2+i*is*1.02,y+h*.66,is));
 ctx.fillStyle='rgba(0,0,0,.1)';rr(ctx,x+5,y+h-6,w-10,3.5,2);ctx.fill();ctx.fillStyle=col;rr(ctx,x+5,y+h-6,(w-10)*f,3.5,2);ctx.fill();
 ctx.globalAlpha=1;
}
const fmt=t=>{t=Math.ceil(t);return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')};
function scorePill(x,y,w,h,col,val,label){
 ctx.fillStyle='rgba(0,0,0,.3)';rr(ctx,x,y+2,w,h,h/2);ctx.fill();ctx.fillStyle=col;rr(ctx,x,y,w,h,h/2);ctx.fill();
 const cr=h*.32,cx=x+h*.5,cy=y+h/2;ctx.fillStyle='#ffc83d';circ(ctx,cx,cy,cr);ctx.fill();ctx.fillStyle='#e09d0b';circ(ctx,cx,cy,cr*.68);ctx.fill();ctx.fillStyle='#ffe08a';ctx.font=F(700,cr*1.1);ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('★',cx,cy+1);
 ctx.fillStyle='#fff';ctx.textAlign='left';
 if(label){ctx.globalAlpha=.8;ctx.font=F(600,h*.22);ctx.fillText(label,x+h*.92,y+h*.3);ctx.globalAlpha=1;ctx.font=F(700,h*.4);ctx.fillText(String(val),x+h*.92,y+h*.66)}
 else{ctx.font=F(700,h*.46);ctx.fillText(String(val),x+h*.92,cy+1)}
}
function drawHud(){
 const h=L.hud;
 ctx.fillStyle=lin(ctx,0,0,0,h,['rgba(8,12,16,.94)','rgba(8,12,16,.7)']);ctx.fillRect(0,0,W,h);
 ctx.fillStyle='rgba(255,255,255,.08)';ctx.fillRect(0,h-1,W,1);
 if(G.missFlash>0){ctx.fillStyle=`rgba(229,67,45,${G.missFlash*.5})`;ctx.fillRect(0,0,W,h)}
 let x0=h*.95,x1=W-8;const ph=h-16,py=8;
 const tr=(h-10)/2,tcx=x1-tr,tcy=h/2,low=G.time<30;
 ctx.fillStyle='#1d2b33';circ(ctx,tcx,tcy,tr);ctx.fill();
 ctx.strokeStyle='rgba(255,255,255,.12)';ctx.lineWidth=tr*.2;circ(ctx,tcx,tcy,tr*.84);ctx.stroke();
 ctx.strokeStyle=low&&Math.sin(G.anim*8)>0?'#ff5a44':low?'#ff8a3d':'#ffc83d';ctx.lineCap='round';ctx.beginPath();ctx.arc(tcx,tcy,tr*.84,-Math.PI/2,-Math.PI/2+Math.PI*2*clamp(G.time/ROUND,0,1));ctx.stroke();
 ctx.fillStyle='#fff';ctx.font=F(700,tr*.5);ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(fmt(G.time),tcx,tcy+1);
 x1-=tr*2+8;
 if(S.mode==='vs'){
  const pw=Math.max(80,h*1.75);
  const tn=tm=>{const ps=G.players.filter(p=>p.team===tm);return ps.length?(S.online?ps.map(p=>p.name).join(' & '):'P'+(ps[0].slot+1)):''};
  const tc=tm=>{const p=G.players.find(p=>p.team===tm);return p?p.dark:PC[tm].d};
  scorePill(x0,py,pw,ph,tc(0),G.score[0],tn(0));x0+=pw+6;
  scorePill(x1-pw,py,pw,ph,tc(1),G.score[1],tn(1));x1-=pw+6;
 }else{const pw=Math.max(78,h*1.7);scorePill(x0,py,pw,ph,'#22323b',G.score[0],'Score');x0+=pw+8}
 ctx.fillStyle='#8c969f';ctx.fillRect(x0,4,Math.max(0,x1-x0),3);
 const n=Math.max(G.orders.length,Math.min(M.max,4)),gap=6,tw=Math.min(h*2.7,(x1-x0-gap*(n-1))/n);
 G.orders.forEach((o,i)=>ticket(o,x0+i*(tw+gap),10,tw,h-16));
 if(!G.orders.length&&G.count<=0){ctx.fillStyle='rgba(255,255,255,.5)';ctx.font=F(500,h*.26);ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillText('Orders incoming…',x0+6,h/2+3)}
}
function drawControls(){
 if(!isTouch)return;
 const br=BR(),sr=SR(),locals=G.players.filter(p=>p.li>=0);
 for(const p of locals){
  const b=btnPos(p.li);
  ctx.fillStyle='rgba(0,0,0,.25)';circ(ctx,b.x,b.y+3,br);ctx.fill();
  const gr=ctx.createRadialGradient(b.x-br*.3,b.y-br*.4,br*.1,b.x,b.y,br);gr.addColorStop(0,p.pressT>0?'#fff':'rgba(255,255,255,.32)');gr.addColorStop(1,p.pressT>0?p.color:'rgba(255,255,255,.08)');
  ctx.fillStyle=gr;circ(ctx,b.x,b.y,br);ctx.fill();ctx.strokeStyle=p.color;ctx.lineWidth=3;ctx.stroke();
  ctx.fillStyle='#fff';ctx.font=F(700,br*.4);ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(p.chop?'Chop':'Grab',b.x,b.y+1);
  const has=[...touches.values()].some(o=>o.pl===p.li&&o.kind==='stick');
  if(!has){const hx=!G.split||p.li===0?sr+26:W-sr-26,hy=H-sr-20;ctx.strokeStyle='rgba(255,255,255,.25)';ctx.lineWidth=2;ctx.setLineDash([6,6]);circ(ctx,hx,hy,sr);ctx.stroke();ctx.setLineDash([]);ctx.fillStyle='rgba(255,255,255,.18)';circ(ctx,hx,hy,sr*.42);ctx.fill();ctx.fillStyle='rgba(255,255,255,.55)';ctx.font=F(600,13);ctx.fillText('Move',hx,hy)}
 }
 for(const o of touches.values())if(o.kind==='stick'){const p=G.players.find(q=>q.li===o.pl);const col=p?p.color:'#fff';
  ctx.fillStyle='rgba(255,255,255,.12)';circ(ctx,o.ox,o.oy,sr);ctx.fill();ctx.strokeStyle='rgba(255,255,255,.35)';ctx.lineWidth=2;ctx.stroke();
  const gr=ctx.createRadialGradient(o.x-sr*.12,o.y-sr*.15,2,o.x,o.y,sr*.45);gr.addColorStop(0,'#fff');gr.addColorStop(1,col);ctx.fillStyle=gr;circ(ctx,o.x,o.y,sr*.45);ctx.fill()}
}
function render(dt){
 ctx.setTransform(DPR,0,0,DPR,0,0);
 if(!G){ctx.clearRect(0,0,W,H);return}
 ctx.drawImage(bgc,0,0,W,H);
 const s=L.tile,rows=[...Array(ROWS)].map(()=>[]);
 for(const p of G.players)rows[clamp(Math.floor(p.y),0,ROWS-1)].push(p);
 for(let r=0;r<ROWS;r++){
  const st=strips[r];if(st)ctx.drawImage(st.c,0,st.y0,W,st.h);
  if(r===0)serveGlow(s);
  for(let x=0;x<COLS;x++){const t=G.grid[r][x];if(t.t!=='floor'&&t.t!=='wall')tileDyn(t,s,dt)}
  if(G.count<=0)for(const p of G.players){if(S.online&&p.li<0)continue;const tt=target(p);if(tt&&tt.y===r)highlight(tt,p.color,s)}
  rows[r].sort((a,b)=>a.y-b.y).forEach(p=>drawChef(p,s));
 }
 if(S.mode==='vs'){const vx=L.ox+7.5*s,vy=L.oy+4*s-s*.25;ctx.fillStyle='rgba(0,0,0,.3)';circ(ctx,vx,vy+3,s*.42);ctx.fill();ctx.fillStyle='#ffc83d';circ(ctx,vx,vy,s*.42);ctx.fill();ctx.strokeStyle='#9e2a17';ctx.lineWidth=3;ctx.stroke();ctx.fillStyle='#2a1a12';ctx.font=F(700,s*.36);ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('VS',vx,vy+1)}
 stepParts(dt);drawParts();
 for(const f of G.floats){ctx.globalAlpha=Math.min(1,f.t*2);ctx.font=F(700,s*.55);ctx.textAlign='center';ctx.textBaseline='middle';const x=L.ox+f.x*s,y=L.oy+f.y*s-(1.4-f.t)*s*.7;ctx.lineWidth=5;ctx.strokeStyle='rgba(0,0,0,.5)';ctx.strokeText(f.txt,x,y);ctx.fillStyle=f.c;ctx.fillText(f.txt,x,y);ctx.globalAlpha=1}
 for(const p of G.players)drawTag(p,s);
 drawControls();drawHud();
 if(G.count>0||G.goT>0){
  const txt=G.count>0?String(Math.ceil(G.count)):'Cook!',fr=G.count>0?G.count-Math.floor(G.count):G.goT/.9,sc=1+fr*.35;
  const cx=L.ox+COLS*s/2,cy=L.oy+ROWS*s/2;
  if(G.count>0){ctx.fillStyle='rgba(10,8,6,.35)';ctx.fillRect(0,L.hud,W,H-L.hud)}
  ctx.save();ctx.translate(cx,cy);ctx.scale(sc,sc);ctx.font=F(700,s*2.1);ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=10;ctx.lineJoin='round';ctx.strokeStyle='#9e2a17';ctx.strokeText(txt,0,0);ctx.fillStyle='#ffc83d';ctx.fillText(txt,0,0);ctx.restore();
  if(G.count>0){ctx.font=F(600,Math.max(14,s*.42));ctx.fillStyle='#fff';ctx.textAlign='center';ctx.fillText(LV.e+' '+LV.n+' · '+M.n,cx,cy+s*1.5)}
 }
}
let last=0;
function frame(ts){
 const dt=Math.min(.05,((ts-last)/1000)||0);last=ts;
 if(G&&!G.over){
  const live=S.screen==='play'||(S.online&&S.screen==='paused')||(S.online&&S.screen==='book'&&S.bookFrom==='pause');
  if(live&&!(G.paused&&!S.online)){if(S.online&&NET.role==='client')clientUpdate(dt);else update(dt)}
  if(S.online&&NET.role==='host'&&G&&!G.over&&ts-NET.lastSend>50){NET.lastSend=ts;broadcast(snap())}
 }
 if(G)render(G.paused&&!S.online?0:dt);
 requestAnimationFrame(frame);
}

/* ================= screens ================= */
function show(id){for(const el of document.querySelectorAll('.ov'))el.hidden=el.id!==id}
const bestKey=()=>`kf_best_${S.mode}_${S.lv}`;
function starsFor(score,cfg){const st=cfg.stars;return st?st.filter(v=>score>=v).length:0}
function starHtml(n){return[0,1,2].map(i=>`<span class="${i<n?'on':''}">★</span>`).join('')}
function openLevels(){
 S.screen='levels';const cfg=modeCfg(S.mode,S.mode==='solo'?1:2);
 $('lvMode').textContent=cfg.n+(S.mode==='solo'?'':' · 2 players');
 $('lvGrid').innerHTML=LEVELS.map((lv,i)=>{const b=+store(`kf_best_${S.mode}_${i}`)||0,n=starsFor(b,cfg);
  const st=S.mode==='vs'?'':`<span class="st">${'★'.repeat(n)+'☆'.repeat(3-n)}</span>`;
  return `<button class="lv card" data-i="${i}" style="--c:${lv.c}"><span class="band">${lv.e}</span><b>${lv.n}</b><small>${lv.cu}${b?' · best '+b:''}</small>${st}</button>`}).join('');
 show('levels');
}
function openBook(from){
 S.bookFrom=from;const lv=LEVELS[S.lv];if(!G)LV=lv;
 if(from==='pause')S.screen='book';else if(from==='levels')S.screen='levels';
 $('bkTitle').textContent=`${lv.e} ${lv.n} recipes`;
 $('go').textContent=from==='pause'?'Back to game':from==='lobby'?'Back to room':'Start cooking';
 $('bkGrid').innerHTML=lv.recipes.map(r=>{
  const cnt={};r.items.forEach(id=>cnt[id]=(cnt[id]||0)+1);
  const li=Object.keys(cnt).map(id=>{const d=lv.ings[id];return `<li>${d.e[0]} ${d.n}${cnt[id]>1?' ×'+cnt[id]:''}${d.steps.length?' <i>'+d.steps.map(stepName).join(' → ')+'</i>':''}</li>`}).join('');
  return `<div class="card rc"><div class="rt"><span class="re">${r.e}</span><b>${r.n}</b><em>${r.pts} pts</em></div><ul>${li}</ul></div>`}).join('');
 const two=S.mode!=='solo'&&!S.online;
 $('bkHint').textContent=isTouch
  ?(two?'Blue chef uses the left half, pink chef the right half. Drag to move, tap Grab (or a second finger) to pick up, drop, chop and serve.':'Drag on the left side to move. Tap the right side to grab, drop, chop and serve.')
  :(two?'Blue chef: WASD to move, Space to grab. Pink chef: arrow keys to move, Enter to grab. P pauses.':'WASD or arrow keys to move, Space or Enter to grab, drop, chop and serve.');
 show('book');
}
function finish(){
 G.over=true;S.screen='results';$('pz').hidden=true;touches.clear();
 if(S.online&&NET.role==='host'){broadcast(snap());broadcast({t:'end',sc:G.score,sv:G.served,ms:G.missed});NET.lobby.phase='results'}
 showResults(G.score,G.served,G.missed);
}
function showResults(score,served,missed){
 let title,body;const cfg=M;
 if(S.mode==='vs'){
  const[a,b]=score;const nm=tm=>{const ps=G.players.filter(p=>p.team===tm);return ps.length?(S.online?ps.map(p=>p.name).join(' & '):PC[ps[0].slot].n+' chef'):'Team '+(tm+1)};
  title=a===b?"It's a tie!":`${nm(a>b?0:1)} ${S.online&&G.players.filter(p=>p.team===(a>b?0:1)).length>1?'win':'wins'}!`;
  const col=tm=>{const p=G.players.find(p=>p.team===tm);return p?p.dark:PC[tm].d};
  body=`<div class="vsr"><div style="background:${col(0)}"><b class="n0"></b><div class="big">${a|0}</div>${served[0]|0} served</div><div style="background:${col(1)}"><b class="n1"></b><div class="big">${b|0}</div>${served[1]|0} served</div></div>`;
  $('rsBody').innerHTML=body;$('rsBody').querySelector('.n0').textContent=nm(0);$('rsBody').querySelector('.n1').textContent=nm(1);
 }else{
  const sc=score[0]|0,n=starsFor(sc,cfg);let extra='';
  if(!S.online){const prev=+store(bestKey())||0;if(sc>prev)store(bestKey(),sc);extra=`<p>${sc>prev&&prev?'New best!':'Best: '+Math.max(sc,prev)}${cfg.stars[n]!=null?' · next star at '+cfg.stars[n]:''}</p>`}
  title=['Kitchen closed','Not bad, chefs','Great service!','Michelin material!'][n];
  $('rsBody').innerHTML=`<div class="stars">${starHtml(n)}</div><div class="big">${sc}</div><p>${served[0]|0} served · ${missed|0} missed</p>${extra}`;
 }
 $('rsTitle').textContent=title;
 const host=S.online&&NET.role==='host',client=S.online&&NET.role==='client';
 $('rsAgain').hidden=client;$('rsAgain').textContent='Play again';
 $('rsLv').textContent=host?'Back to room':client?'Leave room':'Kitchens';
 if(client){const p=document.createElement('p');p.className='small';p.textContent='Waiting for the host to start the next round…';$('rsBody').append(p)}
 show('results');playSfx('serve');
}
function togglePause(){
 if(!G||G.over)return;
 if(S.screen==='play'){
  S.screen='paused';touches.clear();if(!S.online)G.paused=true;
  $('pNote').textContent=S.online?'The kitchen keeps cooking while this menu is open.':'';
  $('pRst').hidden=S.online;$('pLv').hidden=S.online;$('pQuit').textContent=S.online?'Leave room':'Quit to menu';
  show('pause');$('pz').hidden=true;
 }else if(S.screen==='paused'||S.screen==='book'){
  S.screen='play';G.paused=false;show(null);$('pz').hidden=false;last=performance.now();
 }
}
function toMenu(){G=null;S.screen='menu';$('pz').hidden=true;show('menu')}
function localStart(){
 if(S.mode==='solo')startGame([{slot:0,li:0}]);else startGame([{slot:0,li:0},{slot:1,li:1}]);
}

/* ================= network ================= */
function netAvailable(){return typeof window.Peer==='function'&&typeof RTCPeerConnection!=='undefined'}
function genCode(){const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';let c='';for(let i=0;i<5;i++)c+=A[Math.floor(Math.random()*A.length)];return c}
const peerId=code=>'kitchenfrenzy-'+code.toLowerCase();
function roomLink(){return location.href.split(/[?#]/)[0]+'?room='+NET.code}
function netErr(m){
 const where=S.screen==='lobby'||S.screen==='play'||S.screen==='results'||S.screen==='paused'?'online':S.screen;
 resetNet();G=null;$('pz').hidden=true;S.screen='online';show('online');$('onStatus').textContent=m;void where;
}
function errText(e){
 const t=e&&e.type;
 if(t==='peer-unavailable')return'No room with that code. Check it and try again.';
 if(t==='network'||t==='server-error'||t==='socket-error'||t==='socket-closed')return location.hostname.endsWith('claude.ai')?"Online rooms can't connect inside Claude's preview. Open the GitHub Pages version to play online.":"Couldn't reach the room server. Check your connection and try again.";
 if(t==='browser-incompatible')return'This browser does not support online play.';
 return'Connection problem: '+(t||'unknown')+'. Try again.';
}
function resetNet(){
 clearTimeout(NET.joinTimer);
 try{NET.peer&&NET.peer.destroy()}catch(e){}
 NET.role=null;NET.peer=null;NET.conns=new Map();NET.conn=null;NET.code='';NET.mySlot=0;S.online=false;
}
function leaveRoom(){resetNet();toMenu()}
function broadcast(m){for(const c of NET.conns.values())if(c.open)try{c.send(m)}catch(e){}}
function netSend(m){if(NET.conn&&NET.conn.open)try{NET.conn.send(m)}catch(e){}}
function lobbyMsg(){return{t:'lobby',l:{players:NET.lobby.players,mode:NET.lobby.mode,lv:NET.lobby.lv,phase:NET.lobby.phase}}}
function hostRoom(){
 if(!netAvailable()){$('onStatus').textContent=location.hostname.endsWith('claude.ai')?"Online rooms can't connect inside Claude's preview. Open the GitHub Pages version to play online.":'This browser does not support online play.';return}
 resetNet();store('kf_name',myName());
 NET.role='host';NET.code=genCode();NET.mySlot=0;S.online=true;
 NET.lobby={players:[{slot:0,name:myName()}],mode:NET.lobby.mode==='vs'?'vs':'coop',lv:S.lv,phase:'lobby'};
 $('onStatus').textContent='Creating room…';
 const peer=new window.Peer(peerId(NET.code),{debug:0});NET.peer=peer;
 peer.on('open',()=>{S.screen='lobby';show('lobby');renderLobby();$('lbStatus').textContent='Room is open. Share the code!'});
 peer.on('error',e=>{if(e.type==='unavailable-id'){try{peer.destroy()}catch(x){}hostRoom();return}if(e.type==='peer-unavailable')return;netErr(errText(e))});
 peer.on('disconnected',()=>{try{peer.reconnect()}catch(e){}});
 peer.on('connection',conn=>{
  conn.on('data',d=>hostData(conn,d));
  conn.on('close',()=>dropConn(conn));
  conn.on('error',()=>dropConn(conn));
 });
}
function hostData(conn,d){
 if(!d||typeof d!=='object')return;
 if(d.t==='hello'){
  if(conn.slot!=null)return;
  if(S.screen!=='lobby'&&!(S.screen==='book'&&S.bookFrom==='lobby')){conn.send({t:'err',m:'A round is in progress. Try again when it ends.'});setTimeout(()=>conn.close(),400);return}
  const used=new Set(NET.lobby.players.map(p=>p.slot)),slot=[1,2,3].find(s=>!used.has(s));
  if(slot==null){conn.send({t:'err',m:'That room is full (4 chefs max).'});setTimeout(()=>conn.close(),400);return}
  conn.slot=slot;NET.conns.set(slot,conn);NET.lobby.players.push({slot,name:cleanName(d.name)});
  conn.send({t:'welcome',slot,code:NET.code});broadcast(lobbyMsg());renderLobby();playSfx('join');
  $('lbStatus').textContent=cleanName(d.name)+' joined';
  return;
 }
 if(conn.slot==null||!G)return;
 const p=G.players.find(q=>q.slot===conn.slot);if(!p)return;
 const num=(v,a,b,dflt)=>Number.isFinite(v)?clamp(v,a,b):dflt;
 if(d.t==='in'||d.t==='act'){p.x=num(d.x,.3,COLS-.3,p.x);p.y=num(d.y,.3,ROWS-.3,p.y);p.fx=num(d.fx,-1,1,p.fx);p.fy=num(d.fy,-1,1,p.fy);if(d.t==='in'){p.moving=!!d.m;if(p.moving)p.walk+=.05}}
 if(d.t==='act'&&!G.over&&G.count<=0){p.pressT=.15;act(p)}
}
function dropConn(conn){
 if(conn.slot==null||!NET.conns.has(conn.slot))return;
 NET.conns.delete(conn.slot);const pl=NET.lobby.players.find(p=>p.slot===conn.slot);
 NET.lobby.players=NET.lobby.players.filter(p=>p.slot!==conn.slot);
 if(G)G.players=G.players.filter(p=>p.slot!==conn.slot);
 broadcast(lobbyMsg());renderLobby();
 const m=(pl?pl.name:'A chef')+' left the room';$('lbStatus').textContent=m;
 if(G){const h=G.players.find(p=>p.li===0);if(h){h.msg=m;h.msgT=2.5}}
}
function hostStart(){
 if(NET.lobby.mode==='vs'&&NET.lobby.players.length<2){$('lbStatus').textContent='Versus needs at least 2 chefs.';return}
 S.mode=NET.lobby.mode;S.lv=NET.lobby.lv;NET.lobby.phase='game';
 const pl=[...NET.lobby.players].sort((a,b)=>a.slot-b.slot);
 broadcast({t:'start',mode:S.mode,lv:S.lv,pl});
 startGame(pl.map(p=>({slot:p.slot,name:p.name,li:p.slot===0?0:-1})));
 playSfx('go');
}
function backToRoom(){NET.lobby.phase='lobby';G=null;$('pz').hidden=true;S.screen='lobby';broadcast(lobbyMsg());show('lobby');renderLobby()}
const r2=v=>Math.round(v*100)/100;
function snap(){
 return{t:'s',tm:r2(G.time),ct:r2(G.count),go:r2(G.goT),sc:G.score,sv:G.served,ms:G.missed,mf:r2(G.missFlash),
  o:G.orders.map(o=>[LV.recipes.indexOf(o.r),r2(o.t),r2(o.lim),o.id]),
  p:G.players.map(p=>[p.slot,r2(p.x),r2(p.y),r2(p.fx),r2(p.fy),p.hold,p.chop?p.chop.i:-1,p.msg,r2(p.msgT),p.moving?1:0]),
  ti:G.tiles.filter(t=>t.item||t.prog||t.done).map(t=>[t.i,t.item,r2(t.prog),r2(t.done)]),
  ev:G.ev.splice(0)};
}
function joinRoom(code){
 code=String(code||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,5);
 if(code.length<5){$('onStatus').textContent='Enter the 5-character room code.';return}
 if(!netAvailable()){$('onStatus').textContent=location.hostname.endsWith('claude.ai')?"Online rooms can't connect inside Claude's preview. Open the GitHub Pages version to play online.":'This browser does not support online play.';return}
 resetNet();store('kf_name',myName());
 NET.role='client';NET.code=code;S.online=true;
 $('onStatus').textContent='Joining room '+code+'…';
 const peer=new window.Peer({debug:0});NET.peer=peer;
 NET.joinTimer=setTimeout(()=>{if(NET.role==='client'&&S.screen!=='lobby'&&S.screen!=='play')netErr("Couldn't join that room. Check the code and try again.")},15000);
 peer.on('open',()=>{
  const conn=peer.connect(peerId(code),{reliable:true});NET.conn=conn;
  conn.on('open',()=>conn.send({t:'hello',name:myName()}));
  conn.on('data',clientData);
  conn.on('close',()=>{if(NET.role==='client')netErr('The host closed the room.')});
 });
 peer.on('error',e=>netErr(errText(e)));
}
function clientData(d){
 if(!d||typeof d!=='object')return;
 switch(d.t){
  case 'welcome':clearTimeout(NET.joinTimer);NET.mySlot=d.slot|0;S.screen='lobby';show('lobby');renderLobby();playSfx('join');$('lbStatus').textContent='You joined room '+NET.code;break;
  case 'lobby':{const l=d.l||{};NET.lobby={players:Array.isArray(l.players)?l.players.slice(0,4).map(p=>({slot:(p.slot|0)%4,name:cleanName(p.name)})):[],mode:l.mode==='vs'?'vs':'coop',lv:LEVELS[l.lv]?l.lv|0:0,phase:l.phase};
   if(l.phase==='lobby'&&S.screen!=='lobby'&&!(S.screen==='book'&&S.bookFrom==='lobby')){G=null;$('pz').hidden=true;S.screen='lobby';show('lobby')}
   renderLobby();break}
  case 'start':{S.mode=d.mode==='vs'?'vs':'coop';S.lv=LEVELS[d.lv]?d.lv|0:0;const pl=(Array.isArray(d.pl)?d.pl:[]).slice(0,4);
   startGame(pl.map(p=>({slot:(p.slot|0)%4,name:p.name,li:(p.slot|0)===NET.mySlot?0:-1})));playSfx('go');break}
  case 's':applySnap(d);break;
  case 'end':if(G){G.over=true;S.screen='results';$('pz').hidden=true;showResults(d.sc||[0,0],d.sv||[0,0],d.ms|0)}break;
  case 'err':netErr(String(d.m||'The room refused the connection.'));break;
 }
}
function applySnap(d){
 if(!G||G.over)return;
 G.time=+d.tm||0;G.count=+d.ct||0;G.goT=+d.go||0;G.score=d.sc||[0,0];G.served=d.sv||[0,0];G.missed=d.ms|0;G.missFlash=Math.max(G.missFlash,+d.mf||0);
 const prev=new Map(G.orders.map(o=>[o.id,o]));
 G.orders=(d.o||[]).filter(o=>LV.recipes[o[0]]).map(o=>({r:LV.recipes[o[0]],t:+o[1],lim:+o[2]||1,id:o[3],a:prev.has(o[3])?prev.get(o[3]).a:0}));
 for(const t of G.tiles){t.item=null;t.prog=0;t.done=0}
 for(const a of d.ti||[]){const t=G.tiles[a[0]];if(t){t.item=a[1];t.prog=+a[2]||0;t.done=+a[3]||0}}
 for(const a of d.p||[]){
  const p=G.players.find(q=>q.slot===a[0]);if(!p)continue;
  p.hold=a[5];p.chop=a[6]>=0?G.tiles[a[6]]||null:null;
  if(a[7]!==p.msg||a[8]>p.msgT+.2){p.msg=String(a[7]||'');p.msgT=+a[8]||0}
  if(p.li<0){p.tx=+a[1];p.ty=+a[2];p.fx=+a[3];p.fy=+a[4];p.moving=!!a[9]}
  else if(Math.hypot(p.x-a[1],p.y-a[2])>3){p.x=+a[1];p.y=+a[2]}
 }
 G.players=G.players.filter(p=>(d.p||[]).some(a=>a[0]===p.slot));
 for(const e of d.ev||[]){
  if(e[0]==='s'){if(e[2]<0||e[2]===NET.mySlot)playSfx(e[1])}
  else if(e[0]==='f')G.floats.push({x:+e[1],y:+e[2],txt:String(e[3]).slice(0,8),c:String(e[4]),t:1.4});
  else if(e[0]==='c')confetti(+e[1],+e[2],false);
 }
}
function renderLobby(){
 const l=NET.lobby,host=NET.role==='host';
 $('lbCode').textContent=NET.code||'…';
 $('lbLink').textContent=host||NET.code?'Invite link: '+roomLink():'';
 const ul=$('lbPlayers');ul.textContent='';
 for(let i=0;i<4;i++){const pl=l.players[i],li=document.createElement('li'),dot=document.createElement('span');dot.className='dot';
  if(pl){dot.style.background=PC[pl.slot%4].c;li.append(dot,document.createTextNode(pl.name+(pl.slot===NET.mySlot?' (you)':'')+(pl.slot===0?' · host':'')))}
  else{li.className='empty';li.append(dot,document.createTextNode('Waiting for a chef…'))}
  ul.append(li)}
 for(const b of $('lbMode').children){b.setAttribute('aria-pressed',String(b.dataset.mode===l.mode));b.disabled=!host}
 for(const b of $('lbKits').children){b.setAttribute('aria-pressed',String(+b.dataset.i===l.lv));b.disabled=!host}
 $('lbStart').hidden=!host;$('lbWait').hidden=host;
 $('lbStart').disabled=l.mode==='vs'&&l.players.length<2;
 $('lbStart').textContent=l.mode==='vs'&&l.players.length<2?'Versus needs 2 chefs':'Start cooking';
}

/* ================= wiring ================= */
$('lbKits').innerHTML=LEVELS.map((lv,i)=>`<button data-i="${i}">${lv.e} ${lv.n}</button>`).join('');
document.querySelectorAll('.mode').forEach(b=>b.addEventListener('click',()=>{playSfx('pick');const m=b.dataset.m;
 if(m==='online'){S.screen='online';$('onStatus').textContent='';show('online');return}
 S.mode=m;S.online=false;openLevels()}));
$('lvGrid').addEventListener('click',e=>{const b=e.target.closest('.lv');if(!b)return;playSfx('pick');S.lv=+b.dataset.i;openBook('levels')});
document.querySelectorAll('[data-back]').forEach(b=>b.addEventListener('click',()=>{playSfx('drop');resetNet();toMenu()}));
$('bkBack').addEventListener('click',()=>{playSfx('drop');if(S.bookFrom==='pause'){S.screen='paused';show('pause')}else if(S.bookFrom==='lobby'){S.screen='lobby';show('lobby')}else openLevels()});
$('go').addEventListener('click',()=>{playSfx('go');if(S.bookFrom==='pause'){S.screen='paused';togglePause()}else if(S.bookFrom==='lobby'){S.screen='lobby';show('lobby')}else localStart()});
$('pz').addEventListener('click',togglePause);
$('pRes').addEventListener('click',togglePause);
$('pBook').addEventListener('click',()=>openBook('pause'));
$('pRst').addEventListener('click',()=>localStart());
$('pQuit').addEventListener('click',()=>{if(S.online)leaveRoom();else toMenu()});
$('pLv').addEventListener('click',()=>{G=null;$('pz').hidden=true;openLevels()});
$('pSnd').addEventListener('click',()=>{S.muted=!S.muted;$('pSnd').textContent='Sound: '+(S.muted?'off':'on');store('kf_muted',S.muted?'1':'0')});
$('rsAgain').addEventListener('click',()=>{if(S.online&&NET.role==='host')hostStart();else localStart()});
$('rsLv').addEventListener('click',()=>{if(S.online&&NET.role==='host')backToRoom();else if(S.online)leaveRoom();else{G=null;openLevels()}});
$('onCreate').addEventListener('click',()=>{playSfx('pick');hostRoom()});
$('onJoin').addEventListener('click',()=>{playSfx('pick');joinRoom($('onCode').value)});
$('onCode').addEventListener('keydown',e=>{if(e.key==='Enter')joinRoom($('onCode').value)});
$('onName').addEventListener('change',()=>store('kf_name',myName()));
$('lbLeave').addEventListener('click',()=>{playSfx('drop');leaveRoom()});
$('lbStart').addEventListener('click',hostStart);
$('lbBook').addEventListener('click',()=>{S.lv=NET.lobby.lv;openBook('lobby')});
$('lbMode').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||NET.role!=='host')return;NET.lobby.mode=b.dataset.mode;broadcast(lobbyMsg());renderLobby()});
$('lbKits').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||NET.role!=='host')return;NET.lobby.lv=+b.dataset.i;S.lv=NET.lobby.lv;broadcast(lobbyMsg());renderLobby()});
$('lbCopy').addEventListener('click',()=>{const link=roomLink(),b=$('lbCopy');
 const done=t=>{b.textContent=t;setTimeout(()=>b.textContent='Copy invite link',1800)};
 try{navigator.clipboard.writeText(link).then(()=>done('Copied!'),()=>done('Copy the link below'))}catch(e){done('Copy the link below')}});
addEventListener('beforeunload',()=>{try{NET.peer&&NET.peer.destroy()}catch(e){}});

addEventListener('resize',resize);
if(window.visualViewport)visualViewport.addEventListener('resize',resize);
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{fcache.clear();if(G)drawStatic()});

function boot(d){
 d=d||{};S.mode=['solo','coop','vs'].includes(d.mode)?d.mode:'coop';S.lv=LEVELS[d.lv]?d.lv:0;
 S.muted=store('kf_muted')==='1';$('pSnd').textContent='Sound: '+(S.muted?'off':'on');
 const nm=store('kf_name');if(nm)$('onName').value=cleanName(nm);
 resize();show('menu');requestAnimationFrame(frame);
 const q=new URLSearchParams(location.search).get('room');
 if(q){S.screen='online';show('online');$('onCode').value=q.toUpperCase().slice(0,5);joinRoom(q)}
}
window.claude?.hot?.snapshot?.(()=>({mode:S.mode,lv:S.lv}));
window.claude?.hot?.ready?window.claude.hot.ready(boot):boot(window.claude?.hot?.data??{});
}
