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
  ings:{bun:I('Bun',['@bun']),patty:I('Patty',['@patty','@pattyC'],['grill']),lettuce:I('Lettuce',['🥬'],['chop']),tomato:I('Tomato',['🍅'],['chop']),cheese:I('Cheese',['🧀']),potato:I('Potato',['🥔',null,'🍟'],['chop','fryer'])},
  crates:['bun','patty','lettuce','tomato','cheese','potato'],cook:['grill','grill','fryer','fryer'],
  recipes:[R('Burger','🍔',['bun','patty']),R('Cheeseburger','🍔',['bun','patty','cheese']),R('Deluxe burger','🍔',['bun','patty','lettuce','tomato']),R('Fries','🍟',['potato']),R('Garden salad','🥗',['lettuce','tomato'])]},
 {n:'Sushi Bar',cu:'Japanese',e:'🍣',c:'#3fb6a8',
  th:{bg:'#2a2018',fl:['#d9ca8e','#d1c07f'],pat:'tatami',top:'#efd8ab',front:'#b48a52',trim:'#8b6738',ct:'wood'},
  ings:{rice:I('Rice',['@rice','🍚'],['pot']),fish:I('Salmon',['@salmon'],['chop']),nori:I('Nori',['@nori']),cucumber:I('Cucumber',['🥒'],['chop']),shrimp:I('Shrimp',['🦐','🍤'],['fryer']),egg:I('Egg',['🥚','🍳'],['pan'])},
  crates:['rice','fish','nori','cucumber','shrimp','egg'],cook:['pot','pot','fryer','pan'],
  recipes:[R('Nigiri','🍣',['rice','fish']),R('Salmon maki','🍙',['nori','rice','fish']),R('Cucumber roll','🍱',['nori','rice','cucumber']),R('Sashimi','🍥',['fish','fish']),R('Tempura bowl','🍤',['rice','shrimp']),R('Tamago','🍳',['rice','egg'])]},
 {n:'Taqueria',cu:'Mexican',e:'🌮',c:'#7cc142',
  th:{bg:'#3a1c14',fl:['#d9824f','#cd7343'],pat:'terra',top:'#2a9e95',front:'#1d6f69',trim:'#f4e4c6',ct:'tiles'},
  ings:{tortilla:I('Tortilla',['@tortilla']),beef:I('Beef',['🥩',null,'@mince'],['chop','pan']),beans:I('Beans',['🫘'],['pot']),cheese:I('Cheese',['🧀'],['chop']),avocado:I('Avocado',['🥑'],['chop']),tomato:I('Tomato',['🍅'],['chop'])},
  crates:['tortilla','beef','beans','cheese','avocado','tomato'],cook:['pan','pan','pot','pot'],
  recipes:[R('Beef taco','🌮',['tortilla','beef','tomato']),R('Cheesy taco','🌮',['tortilla','beef','cheese']),R('Burrito','🌯',['tortilla','beef','beans','cheese']),R('Bean burrito','🌯',['tortilla','beans','cheese']),R('Guacamole','🥣',['avocado','tomato'])]},
 {n:'Pizzeria',cu:'Italian',e:'🍕',c:'#e85b3a',
  th:{bg:'#1b2a1e',fl:['#4a4a4e','#ebe6dc'],pat:'',top:'#efebe4',front:'#2f6b3d',trim:'#c9c2b6',ct:'marble'},
  ings:{dough:I('Dough',['@dough','@crust'],['oven']),tomato:I('Tomato',['🍅'],['chop']),cheese:I('Cheese',['🧀'],['chop']),bacon:I('Bacon',['🥓'],['chop']),mushroom:I('Mushroom',['🍄'],['chop']),pasta:I('Spaghetti',['@pasta','🍝'],['pot'])},
  crates:['dough','tomato','cheese','bacon','mushroom','pasta'],cook:['oven','oven','pot','pot'],
  recipes:[R('Margherita','🍕',['dough','tomato','cheese']),R('Bacon pizza','🍕',['dough','tomato','cheese','bacon']),R('Funghi pizza','🍕',['dough','tomato','cheese','mushroom']),R('Spaghetti','🍝',['pasta','tomato']),R('Carbonara','🍝',['pasta','bacon','cheese']),R('Mushroom pasta','🍝',['pasta','mushroom','cheese'])]},
 {n:'Noodle House',cu:'Chinese',e:'🍜',c:'#d9a441',
  th:{bg:'#1a1214',fl:['#5d6168','#54585f'],pat:'stone',top:'#c23a2c',front:'#7f1f17',trim:'#e2b54a',ct:'lacquer'},
  ings:{noodles:I('Noodles',['@noodles','🍜'],['pot']),shrimp:I('Shrimp',['🦐','🍤'],['pan']),bokchoy:I('Bok choy',['🥬'],['chop']),chicken:I('Chicken',['🍗'],['chop','pan']),dumpling:I('Dumpling',['🥟'],['steam']),chili:I('Chili',['🌶️'],['chop'])},
  crates:['noodles','shrimp','bokchoy','chicken','dumpling','chili'],cook:['pot','pan','pan','steam'],
  recipes:[R('Shrimp noodles','🍜',['noodles','shrimp','bokchoy']),R('Chicken noodles','🍜',['noodles','chicken','bokchoy']),R('Kung pao chicken','🥡',['chicken','chili']),R('Spicy shrimp','🍤',['shrimp','chili']),R('Dumplings','🥟',['dumpling','dumpling']),R('Chili dumplings','🥟',['dumpling','chili'])]},
 {n:'Curry House',cu:'Indian',e:'🍛',c:'#f08a24',
  th:{bg:'#1f2f3a',fl:['#f2ead6','#9fd4c6'],pat:'diamond',top:'#eaa23a',front:'#a8650f',trim:'#7c3a22',ct:'tiles'},
  ings:{rice:I('Rice',['@rice','🍚'],['pot']),chicken:I('Chicken',['🍗'],['chop','pot']),onion:I('Onion',['🧅'],['chop']),naan:I('Naan',['@dough','🫓'],['oven']),chickpeas:I('Chickpeas',['🫘'],['pot']),garlic:I('Garlic',['🧄'],['chop'])},
  crates:['rice','chicken','onion','naan','chickpeas','garlic'],cook:['pot','pot','pot','oven'],
  recipes:[R('Chicken curry','🍛',['rice','chicken','onion']),R('Chana masala','🍛',['rice','chickpeas','onion']),R('Chicken tikka','🍢',['naan','chicken']),R('Garlic naan','🫓',['naan','garlic']),R('Veg curry','🥘',['chickpeas','onion','garlic'])]},
 {n:'Paris Bistro',cu:'French',e:'🥐',c:'#6f8fd6',
  th:{bg:'#18202e',fl:['#efe6d6','#d8c6a4'],pat:'',top:'#f2eee6',front:'#24467a',trim:'#c9a24a',ct:'marble'},
  ings:{egg:I('Egg',['🥚','🍳'],['pan']),cheese:I('Cheese',['🧀'],['chop']),ham:I('Ham',['🍖'],['chop']),mushroom:I('Mushroom',['🍄'],['chop','pan']),batter:I('Batter',['@batter','@crepe'],['pan']),croissant:I('Croissant',['@dough','🥐'],['oven'])},
  crates:['egg','cheese','ham','mushroom','batter','croissant'],cook:['pan','pan','oven','oven'],
  recipes:[R('Cheese omelette','🍳',['egg','cheese']),R('Mushroom omelette','🍳',['egg','mushroom','cheese']),R('Ham crêpe','🥞',['batter','ham','cheese']),R('Mushroom crêpe','🥞',['batter','mushroom','cheese']),R('Croissant','🥐',['croissant']),R('Ham croissant','🥐',['croissant','ham','cheese'])]},
 {n:'Seoul BBQ',cu:'Korean',e:'🥩',c:'#e2553f',
  th:{bg:'#121417',fl:['#6b4a33','#5f412c'],pat:'stone',top:'#e8e3da',front:'#2b2f36',trim:'#d93a2b',ct:'laminate'},
  ings:{rice:I('Rice',['@rice','🍚'],['pot']),beef:I('Beef',['🥩'],['chop','grill']),carrot:I('Carrot',['🥕'],['chop']),egg:I('Egg',['🥚','🍳'],['pan']),cabbage:I('Cabbage',['🥬'],['chop']),noodles:I('Noodles',['@noodles','🍜'],['pot'])},
  crates:['rice','beef','carrot','egg','cabbage','noodles'],cook:['grill','pot','pot','pan'],
  recipes:[R('Bulgogi bowl','🍚',['rice','beef']),R('Bibimbap','🥘',['rice','beef','carrot','egg']),R('Japchae','🍜',['noodles','carrot','beef']),R('BBQ plate','🍖',['beef','cabbage']),R('Egg rice','🍳',['rice','egg'])]},
 {n:'Greek Taverna',cu:'Mediterranean',e:'🥙',c:'#3f8fd9',
  th:{bg:'#0f3157',fl:['#f4f6f8','#cfe2f1'],pat:'diamond',top:'#fbfbf8',front:'#1f5fa8',trim:'#e7c35a',ct:'marble'},
  ings:{pita:I('Pita',['@dough','🫓'],['oven']),chicken:I('Chicken',['🍗'],['chop','grill']),tomato:I('Tomato',['🍅'],['chop']),cucumber:I('Cucumber',['🥒'],['chop']),onion:I('Onion',['🧅'],['chop']),falafel:I('Falafel',['@falafel','🧆'],['fryer'])},
  crates:['pita','chicken','tomato','cucumber','onion','falafel'],cook:['grill','grill','oven','fryer'],
  recipes:[R('Chicken gyro','🥙',['pita','chicken','tomato','onion']),R('Falafel wrap','🌯',['pita','falafel','tomato']),R('Greek salad','🥗',['tomato','cucumber','onion']),R('Souvlaki','🍢',['chicken','onion']),R('Falafel plate','🧆',['falafel','cucumber'])]}
];
LEVELS.forEach(lv=>lv.recipes.forEach(r=>{let w=10;r.items.forEach(id=>{w+=4;lv.ings[id].steps.forEach(st=>{w+=st==='chop'?CHOP+1.5:STA[st].t+1.5})});r.work=w;r.pts=Math.round((8+w*1.1)/5)*5}));

function modeCfg(mode,np){
 if(mode==='vs')return{n:'Versus',spawn:10,max:6,factor:1.45};
 if(mode==='solo'||np<=1)return{n:mode==='solo'?'Solo':'Co-op',spawn:19,max:4,factor:1.7,stars:[120,240,360]};
 const i=Math.min(4,np)-2;
 return{n:'Co-op',spawn:[14,11,9][i],max:[5,6,6][i],factor:[1.35,1.25,1.2][i],stars:[[200,400,600],[260,520,780],[300,600,900]][i]};
}
const COOP=['#CCC#SS#SS#CCC#','#.............#','K.............K','#....##X##....#','#....#####....W','#.............W','T.............D','#########NP####'];
const VSH=['#CCCSS#','C.....S','C.....S','K..X..D','K..#..W','#.....W','C.....T','#PN####'];
const COLS=15,ROWS=8;
const PC=[{c:'#3b8cff',d:'#1f5fc2',n:'Blue',skin:'#f6c89f',hair:'#4a2e1f'},{c:'#ff4f8b',d:'#c22a62',n:'Pink',skin:'#c98a5e',hair:'#1d1412'},{c:'#2fc46a',d:'#1d8a49',n:'Green',skin:'#ffdcb8',hair:'#c7782f'},{c:'#ff9a1f',d:'#c46a00',n:'Orange',skin:'#8d5a3b',hair:'#120c0a'}];

/* ================= state ================= */
const BUILD='11';
const S={screen:'menu',mode:'coop',lv:0,muted:false,bookFrom:'levels',online:false};
let G=null,LV=LEVELS[0],M=modeCfg('coop',2);
let W=0,H=0,DPR=1,rotated=false;
const L={tile:40,ox:0,oy:0,hud:56};
const NET={role:null,peer:null,links:new Map(),conn:null,code:'',mySlot:0,lobby:{players:[],mode:'coop',lv:0,phase:'lobby'},lastSend:0,lastIn:0,joinTimer:0,beat:0,mq:[],joined:false,via:'',relayTried:false,lastHost:0,seq:0,pend:{seq:0,tiles:new Set(),until:0},rtt:0,outbox:[],lastHts:0,gone:new Map(),lastSnap:0,round:null,lastEnd:null,ended:new Set()};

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
const SFX={pick:[[520],.05,'triangle',.07],drop:[[330],.05,'triangle',.07],chop:[[880],.025,'square',.03],ding:[[880,1320],.09,'sine',.1],serve:[[660,880,1320],.09,'triangle',.12],err:[[240,190],.07,'sawtooth',.04],burn:[[200,120],.2,'sawtooth',.08],warn:[[1040],.04,'square',.03],miss:[[330,220],.14,'triangle',.09],go:[[523,659,784],.1,'triangle',.11],tick:[[1200],.03,'sine',.05],trash:[[160],.08,'sawtooth',.05],join:[[660,990],.08,'sine',.08],dash:[[260,520],.045,'sine',.07],wash:[[700,900],.03,'sine',.04],throw:[[500,300],.05,'triangle',.06],spray:[[2000,1600],.06,'sawtooth',.02],fire:[[150,110,90],.12,'sawtooth',.07]};
function playSfx(k){if(S.muted||!SFX[k])return;try{if(!AC)AC=new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();const[f,d,type,v]=SFX[k];let t=AC.currentTime;for(const fr of f){const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=fr;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d+.05);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+d+.06);t+=d}}catch(e){}}
let ACTOR=null;
function sfx(k,slot){
 if(NET.role==='host'&&G&&S.online)G.ev.push(['s',k,slot==null?-1:slot,ACTOR==null?-1:ACTOR]);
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
 DPR=Math.min(2,window.devicePixelRatio||1);
 for(const c of[cv,bgc]){c.width=Math.round(W*DPR);c.height=Math.round(H*DPR)}
 cv.style.width=W+'px';cv.style.height=H+'px';
 L.hud=Math.round(Math.max(52,Math.min(74,H*.185)));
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
const MOV={pot:1,pan:1,steam:1};
const CHOPS=6,WASHES=4,RETURN_T=8,FIRE_T=4;
function newVessel(kind){return{k:'vessel',kind,item:null,prog:0,done:0,bt:0,warn:0}}
function buildMap(){
 const g=[...Array(ROWS)].map(()=>Array(COLS).fill(null));
 const plates=S.mode==='vs'?3:G.np<=1?3:G.np===2?4:5;
 const place=(tpl,mx,side)=>{let ci=0,si=0;tpl.forEach((row,y)=>[...row].forEach((ch,x)=>{
  const t={t:'floor',x:mx(x),y,side,item:null,prog:0,done:0,bt:0,warn:0,pt:0,fire:0,spread:0,n:0};
  if(ch==='#')t.t='counter';
  else if(ch==='X'){t.t='counter';t.item={k:'ext'}}
  else if(ch==='C'){const id=LV.crates[ci++];if(id){t.t='crate';t.ing=id}else t.t='counter'}
  else if(ch==='S'){const k=LV.cook[si++];if(k){t.t='cook';t.kind=k;if(MOV[k])t.item=newVessel(k)}else t.t='counter'}
  else if(ch==='K')t.t='chop';else if(ch==='P'){t.t='plates';t.n=plates}else if(ch==='W')t.t='serve';else if(ch==='T')t.t='trash';else if(ch==='D')t.t='dirty';else if(ch==='N')t.t='sink';
  g[y][t.x]=t}))};
 if(S.mode==='vs'){place(VSH,x=>x,0);place(VSH,x=>COLS-1-x,1);for(let y=0;y<ROWS;y++)g[y][7]={t:'wall',x:7,y,side:-1,item:null,prog:0,done:0,fire:0,n:0}}
 else place(COOP,x=>x,0);
 g.flat().forEach(t=>t.i=t.y*COLS+t.x);
 return g;
}
const tileAt=(x,y)=>(x<0||y<0||x>=COLS||y>=ROWS)?null:G.grid[y][x];
const solid=(x,y)=>{const t=tileAt(x,y);return !t||t.t!=='floor'};

/* ================= game rules ================= */
function spawnPos(idx,team,np){
 if(S.mode==='solo')return[7.5,5.5];
 if(S.mode==='vs'){const k=Math.floor(idx/2),p=[[2.5,5.5],[2.5,1.5]][k%2];return team?[COLS-p[0],p[1]]:p}
 return[[3.5,5.5],[11.5,5.5],[3.5,1.5],[11.5,1.5]][idx%4];
}
function mkPlayer(info,idx,np){
 const team=S.mode==='vs'?idx%2:0,[x,y]=spawnPos(idx,team,np),pc=PC[info.slot%4];
 return{slot:info.slot,li:info.li,name:cleanName(info.name||('P'+(info.slot+1))),x,y,tx:x,ty:y,fx:0,fy:1,hold:null,chop:null,chopT:0,chopAnim:0,ca:0,sprayT:0,color:pc.c,dark:pc.d,skin:pc.skin,hair:pc.hair,side:team,team,msg:'',msgT:0,moving:false,pressT:0,usePress:0,walk:0,dashT:0,dashCd:0,dashPress:0};
}
function startGame(list){
 LV=LEVELS[S.lv];M=modeCfg(S.mode,list.length);
 G={grid:null,tiles:[],players:[],orders:[],score:[0,0],served:[0,0],missed:0,time:ROUND,spawnT:0,count:3.4,goT:0,floats:[],anim:0,paused:false,over:false,lastR:null,missFlash:0,np:list.length,ev:[],oid:0,split:!S.online&&list.length===2,floor:[],proj:[],returns:[],streak:[0,0]};
 G.grid=buildMap();G.tiles=G.grid.flat();
 G.players=list.map((info,i)=>mkPlayer(info,i,list.length));
 touches.clear();parts=[];if(S.online&&NET.role==='client'){NET.seq=0;NET.pend={seq:0,tiles:new Set(),until:0};NET.outbox=[];NET.lastHts=0}
 S.screen='play';show(null);$('pz').hidden=false;
 drawStatic();
}
function spawnOrder(){
 const rs=LV.recipes;let r;do{r=rs[Math.floor(Math.random()*rs.length)]}while(rs.length>1&&r===G.lastR);G.lastR=r;
 const lim=r.work*M.factor+24;G.orders.push({r,t:lim,lim,a:0,id:++G.oid});
}
function say(p,m){p.msg=m;p.msgT=1.5;sfx('err',p.slot)}
function float(x,y,txt,c){G.floats.push({x,y,txt,c,t:1.4});if(S.online&&NET.role==='host')G.ev.push(['f',x,y,txt,c,ACTOR==null?-1:ACTOR])}
function needMsg(it){const st=nextStep(it);return st==='chop'?'Chop it first':`Needs the ${STA[st].n.toLowerCase()}`}
const canPlate=(plate,ing)=>ing&&ing.k==='ing'&&isDone(ing)&&fits(plate.items,ing.id);
function plateAdd(plate,ing,p){
 const m=!ing||ing.k!=='ing'?"That doesn't go on a plate":ing.burnt?"It's burnt! Trash it":!isDone(ing)?needMsg(ing):!fits(plate.items,ing.id)?"That doesn't go in any dish":'';
 if(m){if(p)say(p,m);return false}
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
function holderOf(t){
 if(!t||t.t!=='cook')return null;
 if(MOV[t.kind])return t.item&&t.item.k==='vessel'&&t.item.kind===t.kind?t.item:null;
 return t;
}
function resetCook(h){h.prog=0;h.done=0;h.bt=0;h.warn=0}
function takeFrom(t){const it=t.item;t.item=null;t.prog=0;t.done=0;t.bt=0;return it}
const sn=k=>STA[k].n.toLowerCase();
function dropFloor(x,y,it){G.floor.push({x,y,item:it})}
function grab(p){
 const h=p.hold,t=target(p);
 if(t&&t.fire>0){say(p,'Fire! Grab the extinguisher');return}
 const qx=p.x+p.fx*.5,qy=p.y+p.fy*.5;let fi=-1,fd=.7;
 G.floor.forEach((f,i)=>{const d=Math.hypot(f.x-qx,f.y-qy);if(d<fd){fd=d;fi=i}});
 if(fi>=0){const f=G.floor[fi];
  if(!h){p.hold=f.item;G.floor.splice(fi,1);sfx('pick');return}
  if(h.k==='plate'&&f.item.k==='ing'&&!t){if(plateAdd(h,f.item,p))G.floor.splice(fi,1);return}
 }
 if(!t){if(h){const dx=p.x+p.fx*.6,dy=p.y+p.fy*.6;if(!solid(Math.floor(dx),Math.floor(dy))){dropFloor(dx,dy,h);p.hold=null;sfx('drop')}}return}
 switch(t.t){
  case 'crate':
   if(!h){p.hold=newIng(t.ing);sfx('pick')}
   else if(h.k==='ing'&&h.id===t.ing&&h.s===0&&!h.burnt){p.hold=null;sfx('drop')}
   else if(h.k==='plate'){const ing=newIng(t.ing);if(isDone(ing))plateAdd(h,ing,p);else say(p,needMsg(ing))}
   else if(h.k==='vessel'&&!h.item){const ing=newIng(t.ing);if(nextStep(ing)===h.kind){h.item=ing;resetCook(h);sfx('drop')}else say(p,"That doesn't go in the "+sn(h.kind))}
   else say(p,'Hands full');
   return;
  case 'plates':
   if(!h){if(t.n>0){t.n--;p.hold={k:'plate',items:[]};sfx('pick')}else say(p,'No clean plates! Wash some at the sink')}
   else if(h.k==='plate'&&!h.items.length){t.n++;p.hold=null;sfx('drop')}
   else if(h.k==='ing'){if(!canPlate({items:[]},h))say(p,h.burnt?"It's burnt! Trash it":!isDone(h)?needMsg(h):'Not part of a dish');else if(t.n>0){t.n--;p.hold={k:'plate',items:[h.id]};sfx('pick')}else say(p,'No clean plates! Wash some at the sink')}
   else say(p,'Hands full');
   return;
  case 'dirty':
   if(!h){if(t.n>0){p.hold={k:'dirty',n:t.n};t.n=0;sfx('pick')}}
   else if(h.k==='dirty'){t.n+=h.n;p.hold=null;sfx('drop')}
   else say(p,'Dirty plates come back here');
   return;
  case 'sink':
   if(h&&h.k==='dirty'){t.n+=h.n;p.hold=null;sfx('drop')}
   else if(h)say(p,'Only dirty plates go in the sink');
   else if(t.n>0)say(p,'Tap Chop to wash');
   return;
  case 'trash':
   if(!h)return;
   if(h.k==='plate'){if(h.items.length){h.items=[];sfx('trash')}}
   else if(h.k==='vessel'){if(h.item){h.item=null;resetCook(h);sfx('trash')}}
   else if(h.k==='ing'){p.hold=null;sfx('trash')}
   else say(p,"You can't throw that away");
   return;
  case 'serve':
   if(h&&h.k==='plate'&&h.items.length)serve(p,t);else say(p,h?'Put it on a plate first':'Bring a finished plate');
   return;
 }
 const ti=t.item;
 if(t.t==='cook'){
  if(MOV[t.kind]){
   if(!ti){if(h&&h.k==='vessel'){if(h.kind===t.kind){t.item=h;p.hold=null;sfx('drop')}else say(p,`The ${sn(h.kind)} goes on its own burner`)}else if(h)say(p,`Put the ${sn(t.kind)} back first`);return}
   if(!h){p.hold=t.item;t.item=null;sfx('pick');return}
   if(h.k==='ing'){if(ti.item){say(p,'Already full');return}if(h.burnt){say(p,"It's burnt! Trash it");return}if(nextStep(h)!==t.kind){say(p,nextStep(h)?needMsg(h):'Already cooked');return}ti.item=h;resetCook(ti);p.hold=null;sfx('drop');return}
   if(h.k==='plate'){if(!ti.item){say(p,'Nothing to plate yet');return}if(plateAdd(h,ti.item,p)){ti.item=null;resetCook(ti)}return}
   say(p,'Spot taken');return;
  }
  if(!h){if(ti){p.hold=takeFrom(t);sfx('pick')}return}
  if(!ti){if(h.k==='ing'&&!h.burnt&&nextStep(h)===t.kind){t.item=h;p.hold=null;resetCook(t);sfx('drop')}else say(p,h.k!=='ing'?`Only food goes in the ${sn(t.kind)}`:h.burnt?"It's burnt! Trash it":nextStep(h)?needMsg(h):'Already cooked');return}
  if(h.k==='plate'&&ti.k==='ing'){if(plateAdd(h,ti,p))takeFrom(t);return}
  say(p,'Spot taken');return;
 }
 if(!h){if(ti){p.hold=takeFrom(t);sfx('pick')}return}
 if(!ti){t.item=h;t.prog=0;p.hold=null;sfx('drop');return}
 if(h.k==='plate'&&ti.k==='ing'){if(plateAdd(h,ti,p))takeFrom(t);return}
 if(h.k==='ing'&&ti.k==='plate'){if(plateAdd(ti,h,p))p.hold=null;return}
 if(h.k==='plate'&&ti.k==='vessel'){if(!ti.item){say(p,'Nothing to plate yet');return}if(plateAdd(h,ti.item,p)){ti.item=null;resetCook(ti)}return}
 if(h.k==='vessel'&&ti.k==='plate'){if(!h.item){say(p,'The '+sn(h.kind)+' is empty');return}if(plateAdd(ti,h.item,p)){h.item=null;resetCook(h)}return}
 if(h.k==='ing'&&ti.k==='vessel'&&!ti.item){if(!h.burnt&&nextStep(h)===ti.kind){ti.item=h;resetCook(ti);p.hold=null;sfx('drop')}else say(p,h.burnt?"It's burnt! Trash it":nextStep(h)?needMsg(h):'Already cooked');return}
 if(h.k==='vessel'&&!h.item&&ti.k==='ing'){if(!ti.burnt&&nextStep(ti)===h.kind){h.item=takeFrom(t);resetCook(h);sfx('pick')}else say(p,'Spot taken');return}
 if(h.k==='dirty'&&ti.k==='dirty'){ti.n+=h.n;p.hold=null;sfx('drop');return}
 say(p,'Spot taken');
}
function workFx(p,t){p.chop=t;p.chopT=0;p.chopAnim=.22;p.ca=(p.ca+1)%1000;chopFx(t)}
function use(p){
 const h=p.hold;
 if(h&&h.k==='ext'){spray(p);return}
 if(h&&h.k==='ing'){throwIt(p);return}
 if(h){say(p,h.k==='plate'?"Plates can't be thrown":"You can't throw that");return}
 const t=target(p);if(!t)return;
 if(t.fire>0){say(p,'Fire! Grab the extinguisher');return}
 if(t.t==='chop'&&t.item&&t.item.k==='ing'&&!t.item.burnt&&nextStep(t.item)==='chop'){
  t.prog+=1/CHOPS;workFx(p,t);sfx('chop');
  if(t.prog>=1-1e-6){t.item.s++;t.prog=0;sfx('ding')}return}
 if(t.t==='sink'&&t.n>0){
  t.prog+=1/WASHES;workFx(p,t);sfx('wash');
  if(t.prog>=1-1e-6){t.prog=0;t.n--;const rack=G.tiles.find(x=>x.t==='plates'&&x.side===t.side);if(rack)rack.n++;sfx('ding')}return}
 if(t.t==='chop')say(p,t.item?'Nothing to chop':'Put food on the board first');
 else if(t.t==='sink')say(p,'No dirty plates in the sink');
}
function throwIt(p){G.proj.push({x:p.x+p.fx*.35,y:p.y+p.fy*.35,vx:p.fx,vy:p.fy,item:p.hold,from:p.slot,d:0,max:5,z:.35});p.hold=null;sfx('throw')}
function spray(p){
 p.sprayT=.35;sfx('spray');
 for(const t of G.tiles){if(!(t.fire>0))continue;const dx=t.x+.5-p.x,dy=t.y+.5-p.y,d=Math.hypot(dx,dy);if(d>3)continue;if((dx*p.fx+dy*p.fy)/(d||1)<.35)continue;
  t.fire=Math.max(0,t.fire-.5);if(t.fire<=0){t.fire=0;t.spread=0;const hd=holderOf(t);if(hd)hd.bt=-6;if(t.item&&t.item.k==='vessel')t.item.bt=-6;float(t.x+.5,t.y,'Out!','#bfe9ff')}}
}
function ignite(t){
 if(!t||t.fire>0||t.t==='floor'||t.t==='wall'||t.t==='serve')return;
 t.fire=1;t.spread=0;sfx('fire');
 const h=t.item;if(h){if(h.k==='ing'){h.burnt=true;h.ash=1}else if(h.k==='vessel'&&h.item){h.item.burnt=true;h.item.ash=1}else if(h.k==='plate')h.items=[]}
}
function land(t,it){
 if(!t||t.t==='wall'||t.fire>0)return false;
 if(t.t==='trash'){sfx('trash');return true}
 if(t.t==='cook'){const hd=holderOf(t);
  if(MOV[t.kind]){if(hd&&!hd.item&&!it.burnt&&nextStep(it)===t.kind){hd.item=it;resetCook(hd);sfx('drop');return true}return false}
  if(!t.item&&!it.burnt&&nextStep(it)===t.kind){t.item=it;resetCook(t);sfx('drop');return true}return false}
 if(t.t==='counter'||t.t==='chop'){
  if(!t.item){t.item=it;t.prog=0;sfx('drop');return true}
  if(t.item.k==='plate'&&canPlate(t.item,it)){t.item.items.push(it.id);sfx('drop');return true}
  if(t.item.k==='vessel'&&!t.item.item&&!it.burnt&&nextStep(it)===t.item.kind){t.item.item=it;resetCook(t.item);sfx('drop');return true}
 }
 return false;
}
function serve(p,t){
 const plate=p.hold,c=G.orders.filter(o=>same(o.r.items,plate.items));
 if(!c.length){say(p,'Nobody ordered that');return}
 const o=c[0],inOrder=G.orders[0]===o;G.orders.splice(G.orders.indexOf(o),1);
 G.streak[p.team]=inOrder?Math.min(4,G.streak[p.team]+1):1;
 const mult=G.streak[p.team],tip=Math.round(o.r.pts*.3*(o.t/o.lim))*mult,pts=o.r.pts+tip;
 G.score[p.team]+=pts;G.served[p.team]++;p.hold=null;G.returns.push({side:p.side,t:RETURN_T});
 float(t.x+.5,t.y,'+'+pts,'#3ef08f');
 if(mult>1)float(t.x+.5,t.y-.45,'Tip x'+mult,'#ffc83d');
 confetti(t.x+.5,t.y+.2,true);
 sfx('serve');if(!S.online||p.slot===NET.mySlot)buzz(25);
}
const canAct=()=>G&&!G.over&&G.count<=0&&!(G.paused&&!S.online);
function press(li){
 if(!canAct())return;const p=G.players.find(q=>q.li===li);if(!p)return;p.pressT=.15;
 if(S.online&&NET.role==='client'){predict(p,grab,'act');return}
 ACTOR=p.slot;grab(p);ACTOR=null;
}
function predict(p,fn,type){
 NET.seq++;const t=target(p),pd=NET.pend;pd.seq=NET.seq;pd.until=performance.now()+6000;if(t)pd.tiles.add(t.i);
 const a={seq:NET.seq,k:type,x:+p.x.toFixed(3),y:+p.y.toFixed(3),fx:+p.fx.toFixed(3),fy:+p.fy.toFixed(3)};
 fn(p);
 NET.outbox.push(a);if(NET.outbox.length>40)NET.outbox.shift();
 netSend({t:'acts',a:NET.outbox});
}
function useBtn(li){
 if(!canAct())return;const p=G.players.find(q=>q.li===li);if(!p)return;p.usePress=.15;
 if(S.online&&NET.role==='client'){predict(p,use,'use');return}
 ACTOR=p.slot;use(p);ACTOR=null;
}
function dash(li){
 if(!canAct())return;
 const p=G.players.find(q=>q.li===li);if(!p)return;p.dashPress=.15;
 if(p.dashCd>0)return;p.dashT=.16;p.dashCd=.75;p.chop=null;playSfx('dash');
}
function chopFx(t){if(!t||!G)return;t.hit=G.anim;const s=L.tile,x=L.ox+(t.x+.5)*s,y=L.oy+t.y*s+s*.2;crumbs(x,y,t.t==='sink'?'170,220,255':'155,211,90');crumbs(x,y,'255,255,255')}
/* ================= input ================= */
const touches=new Map(),keys={};
const SR=()=>Math.min(54,H*.13);
const BR=()=>Math.min(40,H*.1);
function ctl(i){
 const m=Math.max(L.ox,90),R=Math.min(40,m*.34),right=!(G&&G.split&&i===0),cx=right?W-m/2:m/2;
 const gy=G&&G.split?Math.max(L.hud+R*3.2,H*.56):H-R-16,gx=cx+(right?8:-8);
 return{g:{x:gx,y:gy,r:R},c:{x:cx-R*.88,y:gy-R*1.78,r:R*.78},d:{x:clamp(cx+R*.98,R*.8+4,W-R*.8-4),y:gy-R*1.78,r:R*.8}};
}
function tStart(e){
 if(S.screen!=='play'||!G)return;e.preventDefault();
 for(const t of e.changedTouches){
  const{x,y}=toL(t.clientX,t.clientY);
  const pl=G.split&&x>=W/2?1:0,C=ctl(pl),hit=b=>Math.hypot(x-b.x,y-b.y)<b.r*1.3;let kind;
  if(hit(C.d))kind='dash';else if(hit(C.c))kind='use';else if(hit(C.g))kind='btn';
  else if(!G.split)kind=x<W/2?'stick':'btn';else kind='stick';
  if(kind==='stick'&&[...touches.values()].some(o=>o.pl===pl&&o.kind==='stick'))kind='btn';
  if(kind==='btn')press(pl);else if(kind==='use')useBtn(pl);else if(kind==='dash')dash(pl);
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
   const two=G&&G.split;
   if(k===' '||k==='e')press(0);
   else if(k==='f'||k==='r')useBtn(0);
   else if(k==='q'||e.code==='ShiftLeft')dash(0);
   else if(k==='enter')press(two?1:0);
   else if(k==='.'||k==='/')useBtn(two?1:0);
   else if(e.code==='ShiftRight'||k===',')dash(two?1:0);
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
const onFloor=(x,y)=>Number.isFinite(x)&&Number.isFinite(y)&&!solid(Math.floor(x),Math.floor(y));
function stepMove(p,dx,dy){
 const n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/.12));
 for(let i=0;i<n;i++){const ox=p.x,oy=p.y;p.x+=dx/n;collide(p);p.y+=dy/n;collide(p);if(!onFloor(p.x,p.y)){p.x=ox;p.y=oy;return}}
}
function moveLocal(p,dt){
 const v=inputOf(p.li);p.dashCd=Math.max(0,p.dashCd-dt);
 if(!onFloor(p.x,p.y)){const s=p.safe||spawnPos(0,p.team,1);p.x=s[0];p.y=s[1]}
 if(p.dashT>0){p.dashT-=dt;if(v.m>.2){p.fx=v.x/v.m;p.fy=v.y/v.m}stepMove(p,p.fx*11*dt,p.fy*11*dt);p.moving=true;p.walk+=dt*2}
 else{p.moving=v.m>.2;if(p.moving){p.fx=v.x/v.m;p.fy=v.y/v.m;stepMove(p,p.fx*3.6*v.m*dt,p.fy*3.6*v.m*dt);p.walk+=dt*v.m}}
 for(const q of G.players){if(q===p||(S.online&&q.li<0&&!p.moving))continue;const dx=p.x-q.x,dy=p.y-q.y,d=Math.hypot(dx,dy);if(d<.66&&d>1e-4)stepMove(p,dx/d*(.66-d)*.6,dy/d*(.66-d)*.6)}
 if(onFloor(p.x,p.y))p.safe=[p.x,p.y];
}
// Remote chefs are drawn slightly in the past, between two known positions, so late or bunched-up network messages never make them jump.
const SEND_INT=80;
function pushSample(p,ts,x,y){
 if(!Number.isFinite(ts))return;const b=p.buf||(p.buf=[]);if(b.some(s=>s[0]===ts))return;
 const lag=performance.now()-ts,L=p.lags||(p.lags=[]);L.push(lag);if(L.length>40)L.shift();
 const srt=[...L].sort((a,c)=>a-c);p.lagHi=srt[Math.min(srt.length-1,Math.floor(srt.length*.9))];
 if(b.length===0&&p.actT&&ts<p.actT)return;let i=b.length;while(i>0&&b[i-1][0]>ts)i--;b.splice(i,0,[ts,x,y]);if(b.length>40)b.shift();
}
function interp(p,dt){
 const b=p.buf;let tx=p.tx,ty=p.ty;
 if(b&&b.length){
  const t=performance.now()-p.lagHi-SEND_INT;
  if(t<=b[0][0]){tx=b[0][1];ty=b[0][2]}
  else{let done=false;
   for(let i=b.length-1;i>0;i--){if(b[i-1][0]<=t){const a=b[i-1],c=b[i];if(t<c[0]){const f=(t-a[0])/((c[0]-a[0])||1);tx=a[1]+(c[1]-a[1])*f;ty=a[2]+(c[2]-a[2])*f;done=true}break}}
   if(!done){const l=b[b.length-1];tx=l[1];ty=l[2];
    if(b.length>1&&l[0]-b[b.length-2][0]<200&&Math.hypot(l[1]-b[b.length-2][1],l[2]-b[b.length-2][2])/((l[0]-b[b.length-2][0])||1)<.012){const q=b[b.length-2],span=(l[0]-q[0])||1,ex=Math.min(t-l[0],120),nx=l[1]+(l[1]-q[1])/span*ex,ny=l[2]+(l[2]-q[2])/span*ex;if(onFloor(nx,ny)){tx=nx;ty=ny}}}}
 }
 const d=Math.hypot(tx-p.x,ty-p.y);
 if(d>2.5||!onFloor(p.x,p.y)){p.x=tx;p.y=ty}else{const k=Math.min(1,dt*20);p.x+=(tx-p.x)*k;p.y+=(ty-p.y)*k}
}
function tickCommon(dt){
 G.anim+=dt;G.goT=Math.max(0,G.goT-dt);
 for(const p of G.players){p.pressT=Math.max(0,p.pressT-dt);p.usePress=Math.max(0,p.usePress-dt);p.chopAnim=Math.max(0,p.chopAnim-dt);p.sprayT=Math.max(0,p.sprayT-dt);p.dashPress=Math.max(0,p.dashPress-dt);if(p.li<0)p.dashT=Math.max(0,p.dashT-dt);if(p.li<0&&S.online){interp(p,dt);if(p.moving)p.walk+=dt}}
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
  p.chopT+=dt;if(p.chop&&(p.moving||p.chopT>.9||target(p)!==p.chop))p.chop=null;
 }
 for(const t of G.tiles){
  if(t.fire>0){t.fire=Math.min(1,t.fire+dt*.06);t.spread+=dt;
   if(t.spread>7){t.spread=0;const nb=[[1,0],[-1,0],[0,1],[0,-1]].map(([a,b])=>tileAt(t.x+a,t.y+b)).filter(n=>n&&n.t!=='floor'&&n.t!=='wall'&&n.t!=='serve'&&!(n.fire>0)&&n.side===t.side);if(nb.length)ignite(nb[Math.floor(Math.random()*nb.length)])}
   continue}
  if(t.t!=='cook')continue;
  const hd=holderOf(t);if(!hd)continue;const it=hd.item;
  if(!it||it.k!=='ing')continue;
  if(it.burnt){if(!it.ash){hd.bt+=dt;if(hd.bt>FIRE_T)ignite(t)}continue}
  if(nextStep(it)===t.kind){hd.prog+=dt;if(hd.prog>=STA[t.kind].t){it.s++;hd.prog=0;hd.done=.001;sfx('ding')}}
  else if(hd.done>0){hd.done+=dt;if(hd.done>BURN*.45){hd.warn+=dt;if(hd.warn>.45){hd.warn=0;sfx('warn')}}if(hd.done>=BURN){it.burnt=true;hd.done=0;hd.bt=0;sfx('burn')}}
 }
 for(const pr of G.proj){
  const step=dt*10,nx=pr.x+pr.vx*step,ny=pr.y+pr.vy*step;pr.d+=step;const f=Math.min(1,pr.d/pr.max);pr.z=.35+Math.sin(f*Math.PI)*.45-f*.3;
  const c=G.players.find(q=>q.slot!==pr.from&&!q.hold&&Math.hypot(q.x-nx,q.y-ny)<.5);
  if(c){c.hold=pr.item;pr.dead=1;sfx('pick');continue}
  if(solid(Math.floor(nx),Math.floor(ny))){if(!land(tileAt(Math.floor(nx),Math.floor(ny)),pr.item)){dropFloor(pr.x,pr.y,pr.item);sfx('drop')}pr.dead=1;continue}
  pr.x=nx;pr.y=ny;if(pr.d>=pr.max){dropFloor(pr.x,pr.y,pr.item);sfx('drop');pr.dead=1}
 }
 G.proj=G.proj.filter(pr=>!pr.dead);
 for(const r of G.returns){r.t-=dt;if(r.t<=0){const d=G.tiles.find(x=>x.t==='dirty'&&x.side===r.side)||G.tiles.find(x=>x.t==='plates'&&x.side===r.side);if(d)d.n++;r.done=1}}
 G.returns=G.returns.filter(r=>!r.done);
 for(const o of G.orders)o.t-=dt;
 for(let i=G.orders.length-1;i>=0;i--)if(G.orders[i].t<=0){G.orders.splice(i,1);G.missed++;G.streak=[0,0];if(S.mode!=='vs')G.score[0]=Math.max(0,G.score[0]-10);G.missFlash=.8;sfx('miss')}
 if(G.orders.length<M.max){G.spawnT-=dt*(G.orders.length<2?2.5:1);if(G.spawnT<=0){spawnOrder();G.spawnT=M.spawn}}
}
function clientUpdate(dt){
 tickCommon(dt);
 G.missFlash=Math.max(0,G.missFlash-dt);
 for(const p of G.players)p.msgT=Math.max(0,p.msgT-dt);
 const me=G.players.find(p=>p.li===0);
 if(me&&G.count<=0&&!G.over)moveLocal(me,dt);
 const now=performance.now();
 for(const q of G.proj)if(q.vx!=null){q.x+=q.vx*dt*10;q.y+=q.vy*dt*10}
 if(me&&now-NET.lastIn>(NET.via==='relay'?80:50)){NET.lastIn=now;const m={t:'in',ts:Math.round(now),x:+me.x.toFixed(3),y:+me.y.toFixed(3),fx:+me.fx.toFixed(2),fy:+me.fy.toFixed(2),m:me.moving?1:0,d:me.dashT>0?1:0};if(NET.outbox.length)m.a=NET.outbox;netSend(m)}
}

/* ================= custom food art ================= */
// Drawn sprites for foods whose emoji are unclear. Keys start with '@'.
function paintCustom(g,k,cx,cy,px){
 const u=px/100;const E=(x,y,rx,ry,c)=>{g.fillStyle=c;ell(g,cx+x*u,cy+y*u,rx*u,ry*u);g.fill()};
 const LG=(y0,y1,a,b)=>lin(g,0,cy+y0*u,0,cy+y1*u,[a,b]);
 g.lineCap='round';g.lineJoin='round';
 switch(k){
  case '@bun':E(0,22,44,12,'#e7b46a');g.fillStyle=LG(-30,20,'#e59a45','#b8661f');g.beginPath();g.ellipse(cx,cy+18*u,44*u,40*u,0,Math.PI,0);g.fill();
   E(-14,-8,14,6,'rgba(255,255,255,.22)');for(const[x,y]of[[-18,-2],[-2,-12],[14,-4],[4,4],[-10,8],[22,8]]){g.save();g.translate(cx+x*u,cy+y*u);g.rotate(x/30);g.fillStyle='#fbf1d6';ell(g,0,0,3.4*u,1.8*u);g.fill();g.restore()}break;
  case '@patty':E(0,8,42,26,'#9e3445');E(0,4,42,26,'#d9576b');for(let i=0;i<12;i++)E(Math.cos(i*2.4)*30*((i%3+1)/3),4+Math.sin(i*2.4)*18*((i%3+1)/3),4,2.5,'#f39aa7');E(-12,-6,16,6,'rgba(255,255,255,.18)');break;
  case '@pattyC':E(0,8,42,26,'#3d1c0e');E(0,4,42,26,'#7a4325');g.strokeStyle='#3a1a0b';g.lineWidth=5*u;for(let i=-2;i<=2;i++){g.beginPath();g.moveTo(cx+(i*14-12)*u,cy+(-14)*u);g.lineTo(cx+(i*14+12)*u,cy+22*u);g.stroke()}E(-12,-8,14,5,'rgba(255,220,180,.2)');break;
  case '@rice':g.fillStyle=LG(-30,44,'#e4cb98','#b9955c');g.beginPath();g.moveTo(cx-26*u,cy-22*u);g.quadraticCurveTo(cx-44*u,cy+10*u,cx-36*u,cy+40*u);g.quadraticCurveTo(cx,cy+48*u,cx+36*u,cy+40*u);g.quadraticCurveTo(cx+44*u,cy+10*u,cx+26*u,cy-22*u);g.closePath();g.fill();
   g.strokeStyle='rgba(120,85,40,.35)';g.lineWidth=2*u;for(let i=-2;i<=2;i++){g.beginPath();g.moveTo(cx+i*12*u,cy-10*u);g.lineTo(cx+i*14*u,cy+40*u);g.stroke()}
   E(0,-24,28,10,'#c8a874');E(0,-26,24,8,'#fbfaf5');for(let i=0;i<9;i++)E(-16+i*4,-30+(i%3)*3,2.6,1.6,'#e9e6dc');
   g.strokeStyle='#8a5a2b';g.lineWidth=4*u;g.beginPath();g.moveTo(cx-24*u,cy-14*u);g.quadraticCurveTo(cx,cy-8*u,cx+24*u,cy-14*u);g.stroke();
   g.fillStyle='#fff';rr(g,cx-20*u,cy+4*u,40*u,20*u,5*u);g.fill();g.fillStyle='#c0392b';g.font=`700 ${Math.round(13*u)}px Fredoka, sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText('RICE',cx,cy+15*u);break;
  case '@salmon':g.fillStyle='#d9653a';g.beginPath();g.moveTo(cx-42*u,cy+14*u);g.quadraticCurveTo(cx-30*u,cy-28*u,cx+10*u,cy-24*u);g.quadraticCurveTo(cx+44*u,cy-18*u,cx+40*u,cy+6*u);g.quadraticCurveTo(cx+20*u,cy+30*u,cx-42*u,cy+14*u);g.fill();
   g.fillStyle='#f6935e';g.beginPath();g.moveTo(cx-36*u,cy+8*u);g.quadraticCurveTo(cx-26*u,cy-22*u,cx+8*u,cy-19*u);g.quadraticCurveTo(cx+36*u,cy-14*u,cx+33*u,cy+3*u);g.quadraticCurveTo(cx+16*u,cy+22*u,cx-36*u,cy+8*u);g.fill();
   g.strokeStyle='rgba(255,240,225,.9)';g.lineWidth=3*u;for(let i=-3;i<=2;i++){g.beginPath();g.moveTo(cx+(i*11)*u,cy-20*u);g.quadraticCurveTo(cx+(i*11+8)*u,cy-2*u,cx+(i*11+2)*u,cy+16*u);g.stroke()}break;
  case '@nori':g.save();g.translate(cx,cy);g.rotate(-.12);g.fillStyle='#0f2a18';rr(g,-38*u,-30*u,76*u,62*u,6*u);g.fill();g.fillStyle='#1e4a2a';rr(g,-35*u,-33*u,74*u,60*u,6*u);g.fill();
   g.fillStyle='rgba(120,200,140,.18)';for(let i=0;i<14;i++){circ(g,(hash(i,1)-.5)*64*u,(hash(1,i)-.5)*50*u,2*u);g.fill()}g.fillStyle='rgba(255,255,255,.12)';rr(g,-30*u,-28*u,30*u,6*u,3*u);g.fill();g.restore();break;
  case '@tortilla':E(0,6,44,30,'#c79a50');E(0,3,43,29,'#f2dca4');for(let i=0;i<9;i++)E((hash(i,3)-.5)*60,3+(hash(3,i)-.5)*38,4+hash(i,i)*3,2.5,'rgba(170,110,40,.55)');break;
  case '@mince':for(let i=0;i<26;i++){const a=i*2.4,r=(i%5)*7;E(Math.cos(a)*r,6+Math.sin(a)*r*.65,7,5,i%3?'#7a4325':'#5a2e15')}for(let i=0;i<8;i++)E(Math.cos(i*1.7)*18,Math.sin(i*1.7)*10,3,2,'#a8673c');break;
  case '@dough':E(0,20,40,10,'rgba(0,0,0,.18)');g.fillStyle=LG(-30,28,'#fff6e4','#e8d2a6');g.beginPath();g.ellipse(cx,cy+6*u,40*u,30*u,0,0,Math.PI*2);g.fill();E(-14,-8,14,7,'rgba(255,255,255,.7)');for(let i=0;i<7;i++)E((hash(i,5)-.5)*54,6+(hash(5,i)-.5)*34,1.8,1.8,'rgba(255,255,255,.9)');break;
  case '@crust':E(0,8,46,30,'#b86f2a');E(0,4,46,30,'#e3a24f');E(0,4,36,22,'#f6dca0');for(let i=0;i<5;i++)E((hash(i,7)-.5)*44,4+(hash(7,i)-.5)*26,4,2.5,'rgba(220,160,80,.6)');E(-18,-14,12,4,'rgba(255,255,255,.25)');break;
  case '@pasta':g.save();g.translate(cx,cy);g.rotate(-.5);for(let i=-5;i<=5;i++){g.strokeStyle=i%2?'#f1cf62':'#e2b84a';g.lineWidth=3.2*u;g.beginPath();g.moveTo(i*2.6*u,-44*u);g.lineTo(i*3.4*u,44*u);g.stroke()}
   g.fillStyle='#d8402a';rr(g,-20*u,-6*u,40*u,12*u,4*u);g.fill();g.fillStyle='rgba(255,255,255,.35)';g.fillRect(-18*u,-4*u,36*u,3*u);g.restore();break;
  case '@batter':E(0,22,40,10,'rgba(0,0,0,.18)');g.fillStyle=LG(-6,34,'#f3f6f8','#b9c4cc');g.beginPath();g.moveTo(cx-42*u,cy-6*u);g.quadraticCurveTo(cx-38*u,cy+34*u,cx,cy+34*u);g.quadraticCurveTo(cx+38*u,cy+34*u,cx+42*u,cy-6*u);g.closePath();g.fill();
   E(0,-6,42,14,'#dfe6ec');E(0,-6,36,10,'#f6dd96');E(-10,-9,12,3,'rgba(255,255,255,.6)');g.strokeStyle='#8a5a2b';g.lineWidth=4*u;g.beginPath();g.moveTo(cx+14*u,cy-8*u);g.lineTo(cx+36*u,cy-36*u);g.stroke();break;
  case '@crepe':E(0,8,46,24,'#c98b3c');E(0,5,45,23,'#f2c879');for(let i=0;i<10;i++)E((hash(i,13)-.5)*66,5+(hash(13,i)-.5)*30,5+hash(i,i)*4,2.5,'rgba(180,110,40,.5)');E(-16,-6,14,4,'rgba(255,255,255,.25)');break;
  case '@falafel':for(const[x,y,r]of[[-16,10,18],[16,12,18],[0,-8,20]]){E(x,y+4,r,r*.8,'#5d6b2e');E(x,y,r,r*.85,'#8a9b4a');for(let i=0;i<6;i++)E(x+(hash(i,x)-.5)*r*1.3,y+(hash(y,i)-.5)*r,2.4,2.4,'#c9d68a')}break;
  case '@noodles':E(0,14,40,14,'rgba(0,0,0,.15)');g.strokeStyle='#d9b24c';g.lineWidth=4*u;for(let i=0;i<7;i++){g.beginPath();g.ellipse(cx+(hash(i,9)-.5)*26*u,cy+4*u+(hash(9,i)-.5)*14*u,(26+i*2)*u,(16+i)*u,i*.5,0,Math.PI*2);g.stroke()}
   g.strokeStyle='#f6dc86';g.lineWidth=2.4*u;for(let i=0;i<6;i++){g.beginPath();g.ellipse(cx+(hash(i,11)-.5)*24*u,cy+2*u+(hash(11,i)-.5)*12*u,(22+i*2)*u,(13+i)*u,-i*.6,0,Math.PI*2);g.stroke()}break;
 }
}
const iconCache=new Map();
function iconHTML(e){
 if(e[0]!=='@')return e;
 let u=iconCache.get(e);
 if(!u){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');paintCustom(g,e,32,32,52);u=c.toDataURL();iconCache.set(e,u)}
 return `<img class="ic" src="${u}" alt="">`;
}

/* ================= food sprites ================= */
const fcache=new Map();
function foodSprite(e,size,mode){
 const px=Math.max(6,Math.round(size*DPR)),key=e+'|'+px+'|'+mode;
 let c=fcache.get(key);if(c)return c;
 const pad=Math.ceil(px*.3),S2=px+pad*2;
 const base=document.createElement('canvas');base.width=base.height=S2;const b=base.getContext('2d');
 if(e[0]==='@')paintCustom(b,e,S2/2,S2/2,px*.86);else{b.font=Math.round(px*.84)+'px '+EF;b.textAlign='center';b.textBaseline='middle';b.fillText(e,S2/2,S2/2+px*.06)}
 if(mode.includes('b')){b.globalCompositeOperation='source-atop';b.fillStyle='rgba(28,18,12,.86)';b.fillRect(0,0,S2,S2);b.globalCompositeOperation='source-over'}
 c=document.createElement('canvas');c.width=c.height=S2;const x=c.getContext('2d');
 x.shadowColor='rgba(0,0,0,.3)';x.shadowBlur=px*.07;x.shadowOffsetY=px*.05;
 if(mode.includes('c')){const n=3,sw=S2/n;
  for(let i=0;i<n;i++){x.save();x.translate(S2/2,S2/2);x.rotate((i-1)*.1);x.scale(.86,.86);x.translate(-S2/2+(i-1)*px*.12,-S2/2+(i===1?-px*.05:px*.04));x.drawImage(base,i*sw,0,sw,S2,i*sw,0,sw,S2);x.restore()}}
 else x.drawImage(base,0,0);
 if(mode.includes('k')&&!mode.includes('b')){x.shadowColor='transparent';x.strokeStyle='rgba(255,255,255,.85)';x.lineWidth=Math.max(1.5,px*.05);x.lineCap='round';
  for(const o of[-.16,.12]){x.beginPath();x.moveTo(S2/2+o*px,S2/2-px*.3);x.bezierCurveTo(S2/2+(o-.08)*px,S2/2-px*.4,S2/2+(o+.08)*px,S2/2-px*.46,S2/2+o*px,S2/2-px*.56);x.stroke()}}
 fcache.set(key,c);return c;
}
function drawFood(g,e,mode,x,y,size){const c=foodSprite(e,size,mode);const s=c.width/DPR;g.drawImage(c,x-s/2,y-s/2,s,s)}
function drawIng(g,id,st,burnt,x,y,size){
 const d=LV.ings[id];if(!d)return;
 const{e,ex}=lookOf(id,st);let ch=false,ck=false;
 for(let i=ex;i<st&&i<d.steps.length;i++){if(d.steps[i]==='chop')ch=true;else ck=true}
 if(ck&&!burnt){const gr=g.createRadialGradient(x,y,size*.1,x,y,size*.55);gr.addColorStop(0,'rgba(255,200,90,.5)');gr.addColorStop(1,'rgba(255,170,60,0)');g.fillStyle=gr;circ(g,x,y,size*.55);g.fill()}
 drawFood(g,e,(ch?'c':'')+(ck?'k':'')+(burnt?'b':''),x,y,size);
}
function drawPlate(g,items,x,y,size){
 g.fillStyle='rgba(0,0,0,.2)';ell(g,x,y+size*.13,size*.46,size*.27);g.fill();
 g.fillStyle=lin(g,0,y-size*.34,0,y+size*.34,['#ffffff','#dfe6ec']);ell(g,x,y,size*.47,size*.35);g.fill();
 g.strokeStyle='rgba(110,130,150,.35)';g.lineWidth=Math.max(1,size*.03);ell(g,x,y+size*.01,size*.32,size*.23);g.stroke();
 if(!items.length)return;
 const r=LV.recipes.find(r=>same(r.items,items));
 if(r){drawFood(g,r.e,'',x,y-size*.12,size*.98);return}
 const n=items.length;
 if(n===1)drawIng(g,items[0],99,false,x,y-size*.06,size*.78);
 else items.forEach((id,i)=>{const a=-Math.PI/2+i*Math.PI*2/n;drawIng(g,id,99,false,x+Math.cos(a)*size*.22,y-size*.05+Math.sin(a)*size*.14,size*.54)});
}
function drawItem(g,it,x,y,size){if(!it)return;if(it.k==='plate')drawPlate(g,it.items||[],x,y,size);else if(it.k==='vessel'){vesselArt(g,it.kind,x,y+size*.05,size*1.1);vesselContents(g,it,x,y+size*.05,size*1.1,false)}else if(it.k==='dirty')drawDirty(g,it.n|0,x,y,size);else if(it.k==='ext')drawExt(g,x,y,size);else drawIng(g,it.id,it.s|0,!!it.burnt,x,y,size)}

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
function topLabel(g,txt,cx,B,s){let fs=Math.max(9,s*.16);g.font=F(600,fs);while(fs>8&&g.measureText(txt).width>s*.86){fs-=.5;g.font=F(600,fs)}const w=g.measureText(txt).width+s*.16,h=s*.2;g.fillStyle='rgba(20,24,28,.6)';rr(g,cx-w/2,B-h-s*.04,w,h,h/2);g.fill();g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,cx,B-h/2-s*.04+1)}
function frontLabel(g,txt,cx,py,s){g.font=F(600,Math.max(9,s*.16));g.textAlign='center';g.textBaseline='middle';g.fillStyle='rgba(255,255,255,.9)';g.fillText(txt,cx,py+s*.88)}
function drawBlock(g,t,s,th){
 const px=L.ox+t.x*s,py=L.oy+t.y*s,T=py-s*.22,B=py+s*.74,cx=px+s/2,cy=py+s*.26;
 if(t.t==='wall'){g.fillStyle='#1d2a31';g.fillRect(px,T-s*.1,s,py+s-T+s*.1);g.fillStyle='#283a44';g.fillRect(px+s*.1,T-s*.1,s*.8,py+s-T);g.fillStyle='rgba(255,255,255,.06)';for(let k=0;k<4;k++)g.fillRect(px+s*.1,T+k*s*.28,s*.8,s*.04);return}
 const metal=t.t==='cook'||t.t==='trash'||t.t==='sink',serveT=t.t==='serve';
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
   g.fillStyle='#c38c51';g.fillRect(bx+s*.03,by+bh-s*.2,bw-s*.06,s*.15);g.fillStyle='#a9733f';g.fillRect(bx+s*.03,by+bh-s*.2,bw-s*.06,s*.025);topLabel(g,LV.ings[t.ing].n,cx,B,s);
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
   g.strokeStyle='rgba(90,100,110,.55)';g.lineWidth=Math.max(1,s*.03);rr(g,cx-s*.36,cy-s*.12,s*.72,s*.36,s*.08);g.stroke();
   topLabel(g,'Plates',cx,B,s);break}
  case 'dirty':{
   g.fillStyle='rgba(80,60,40,.25)';rr(g,cx-s*.38,cy-s*.16,s*.76,s*.42,s*.08);g.fill();
   topLabel(g,'Dirty plates',cx,B,s);break}
  case 'sink':{
   g.fillStyle='#8c96a1';rr(g,px+s*.08,T+s*.08,s*.84,B-T-s*.2,s*.1);g.fill();
   g.fillStyle=lin(g,0,T,0,B,['#78c4ea','#3f93c4']);rr(g,px+s*.14,T+s*.14,s*.72,B-T-s*.32,s*.08);g.fill();
   g.fillStyle='rgba(255,255,255,.35)';rr(g,px+s*.18,T+s*.18,s*.3,s*.06,s*.03);g.fill();
   g.fillStyle='#c9d1d8';rr(g,cx-s*.05,T-s*.04,s*.1,s*.16,s*.04);g.fill();rr(g,cx-s*.05,T+s*.08,s*.1,s*.06,s*.02);g.fill();
   topLabel(g,'Sink',cx,B,s);break}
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
 const grate=()=>{g.fillStyle='#24282d';ell(g,cx,cy+s*.06,s*.4,s*.28);g.fill();g.strokeStyle='#5a6169';g.lineWidth=Math.max(1.5,s*.04);g.beginPath();g.moveTo(cx-s*.36,cy+s*.06);g.lineTo(cx+s*.36,cy+s*.06);g.moveTo(cx,cy-s*.18);g.lineTo(cx,cy+s*.3);g.stroke()};
 if(k==='grill'){
  g.fillStyle='#1f2226';rr(g,px+s*.08,T+s*.06,s*.84,B-T-s*.14,s*.08);g.fill();
  g.fillStyle='#3a1c10';rr(g,px+s*.13,T+s*.11,s*.74,B-T-s*.24,s*.05);g.fill();
  g.strokeStyle='#8a929b';g.lineWidth=Math.max(1.5,s*.05);for(let i=0;i<5;i++){const y=T+s*.17+i*(B-T-s*.32)/4;g.beginPath();g.moveTo(px+s*.15,y);g.lineTo(px+s*.85,y);g.stroke()}
 }else if(MOV[k]){
  grate();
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
 if(send&&S.online&&NET.role==='host'&&G)G.ev.push(['c',tx,ty,ACTOR==null?-1:ACTOR]);
 const s=L.tile/40,x=L.ox+tx*L.tile,y=L.oy+ty*L.tile,cols=['#ff4f8b','#ffc83d','#3b8cff','#2fc46a','#ff9a1f','#ffffff'];
 for(let i=0;i<22;i++)emit({x,y,vx:rand(-90,90)*s,vy:rand(-160,-60)*s,g:260*s,r:rand(2,3.5)*s,life:rand(.7,1.1),max:1.1,sq:1,col:cols[i%cols.length],rot:rand(0,6),vr:rand(-12,12)});
}
function stepParts(dt){for(const p of parts){p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.g)p.vy+=p.g*dt;if(p.gr)p.r+=p.gr*dt;if(p.sq)p.rot+=p.vr*dt}parts=parts.filter(p=>p.life>0)}
function drawParts(){for(const p of parts){const k=p.life/p.max;if(p.sq){ctx.globalAlpha=Math.min(1,k*2);ctx.fillStyle=p.col;ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.rot);ctx.fillRect(-p.r,-p.r*.55,p.r*2,p.r*1.1);ctx.restore()}else{ctx.globalAlpha=1;ctx.fillStyle=`rgba(${p.col},${p.a*k})`;circ(ctx,p.x,p.y,p.r);ctx.fill()}}ctx.globalAlpha=1}

/* ================= dynamic drawing ================= */
function bar(x,y,w,h,f,col){ctx.fillStyle='rgba(15,15,18,.78)';rr(ctx,x-1.5,y-1.5,w+3,h+3,(h+3)/2);ctx.fill();ctx.fillStyle=col;rr(ctx,x,y,Math.max(h,w*clamp(f,0,1)),h,h/2);ctx.fill();ctx.fillStyle='rgba(255,255,255,.35)';rr(ctx,x+1,y+1,Math.max(0,w*clamp(f,0,1)-2),h*.35,h/4);ctx.fill()}
function vesselArt(g,k,cx,cy,s){
 if(k==='pan'){
  g.fillStyle='#111316';rr(g,cx+s*.26,cy-s*.05,s*.24,s*.1,s*.05);g.fill();g.fillStyle='#5b3a24';rr(g,cx+s*.34,cy-s*.045,s*.15,s*.09,s*.045);g.fill();
  g.fillStyle='#14161a';ell(g,cx-s*.04,cy+s*.05,s*.36,s*.27);g.fill();
  g.fillStyle='#2c3036';ell(g,cx-s*.04,cy+s*.02,s*.36,s*.26);g.fill();
  g.fillStyle=lin(g,cx-s*.3,cy-s*.2,cx+s*.25,cy+s*.22,['#545a63','#2a2e34']);ell(g,cx-s*.04,cy+s*.02,s*.29,s*.2);g.fill();
  g.strokeStyle='rgba(255,255,255,.28)';g.lineWidth=Math.max(1.5,s*.03);g.beginPath();g.ellipse(cx-s*.04,cy+s*.02,s*.33,s*.23,0,Math.PI*1.08,Math.PI*1.55);g.stroke();
 }else if(k==='pot'){
  g.fillStyle='#9aa4ae';rr(g,cx-s*.46,cy-s*.06,s*.12,s*.08,s*.04);g.fill();rr(g,cx+s*.34,cy-s*.06,s*.12,s*.08,s*.04);g.fill();
  g.fillStyle=lin(g,cx-s*.36,0,cx+s*.36,0,['#8f9aa5','#e6ecf1','#c3ccd4','#7f8a95']);g.fillRect(cx-s*.36,cy-s*.04,s*.72,s*.24);ell(g,cx,cy+s*.2,s*.36,s*.12);g.fill();
  g.fillStyle='#f4f7f9';ell(g,cx,cy-s*.04,s*.36,s*.16);g.fill();
  g.fillStyle='#2f3740';ell(g,cx,cy-s*.04,s*.3,s*.12);g.fill();
  g.fillStyle='rgba(255,255,255,.5)';g.fillRect(cx-s*.28,cy+s*.02,s*.05,s*.14);
 }else if(k==='steam'){
  g.fillStyle='#a87a33';ell(g,cx,cy+s*.16,s*.35,s*.13);g.fill();g.fillRect(cx-s*.35,cy-s*.04,s*.7,s*.2);
  g.fillStyle='#d6a85b';ell(g,cx,cy-s*.04,s*.35,s*.16);g.fill();
  g.strokeStyle='#9c6f2a';g.lineWidth=Math.max(1,s*.03);ell(g,cx,cy-s*.04,s*.25,s*.11);g.stroke();
  for(let i=-2;i<=2;i++){g.beginPath();g.moveTo(cx+i*s*.11,cy-s*.18);g.lineTo(cx+i*s*.11,cy+s*.1);g.stroke()}
  g.fillStyle='#8a5e22';circ(g,cx,cy-s*.05,s*.05);g.fill();
 }
}
function vesselContents(g,v,cx,cy,s,cooking){
 const it=v.item;if(!it)return;
 if(v.kind==='pot'){g.fillStyle=cooking?'#a9d8ee':'#93bccd';ell(g,cx,cy-s*.04,s*.3,s*.12);g.fill();drawItem(g,it,cx,cy-s*.14,s*.66)}
 else if(v.kind==='pan')drawItem(g,it,cx-s*.04,cy-s*.04,s*.7);
 else if(v.kind==='steam'){g.fillStyle='#efe2bf';ell(g,cx,cy-s*.04,s*.3,s*.13);g.fill();drawItem(g,it,cx,cy-s*.1,s*.64)}
}
function drawDirty(g,n,x,y,size){
 const k=Math.min(n,4);
 for(let i=0;i<k;i++){const yy=y+size*.12-i*size*.09;g.fillStyle='#a79f8e';ell(g,x,yy+size*.03,size*.42,size*.2);g.fill();g.fillStyle='#ddd6c6';ell(g,x,yy,size*.42,size*.2);g.fill()}
 const ty=y+size*.12-(k-1)*size*.09;g.fillStyle='rgba(120,80,40,.55)';for(const[a,b,r]of[[-.15,-.02,.07],[.12,.03,.05],[.02,-.06,.04]]){ell(g,x+a*size,ty+b*size,r*size,r*size*.6);g.fill()}
 if(n>1){g.fillStyle='#2a1a12';rr(g,x+size*.22,y-size*.42,size*.32,size*.26,size*.12);g.fill();g.fillStyle='#fff';g.font=F(700,size*.22);g.textAlign='center';g.textBaseline='middle';g.fillText(String(n),x+size*.38,y-size*.28)}
}
function drawExt(g,x,y,size){
 g.fillStyle='rgba(0,0,0,.2)';ell(g,x,y+size*.36,size*.2,size*.07);g.fill();
 g.fillStyle=lin(g,x-size*.18,0,x+size*.18,0,['#b51d1d','#ff4a3d','#a01515']);rr(g,x-size*.17,y-size*.22,size*.34,size*.58,size*.15);g.fill();
 g.fillStyle='#fff';g.fillRect(x-size*.17,y,size*.34,size*.08);
 g.fillStyle='#2b2b2b';rr(g,x-size*.07,y-size*.36,size*.14,size*.16,size*.03);g.fill();
 g.strokeStyle='#2b2b2b';g.lineWidth=Math.max(2,size*.06);g.lineCap='round';g.beginPath();g.moveTo(x+size*.05,y-size*.3);g.quadraticCurveTo(x+size*.32,y-size*.32,x+size*.3,y-size*.05);g.stroke();
}
function flame(x,y,w,h,c){ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(x,y-h);ctx.quadraticCurveTo(x+w,y-h*.35,x+w*.6,y);ctx.quadraticCurveTo(x,y+w*.35,x-w*.6,y);ctx.quadraticCurveTo(x-w,y-h*.35,x,y-h);ctx.fill()}
function drawFire(t,px,py,T,B,s){
 const f=t.fire;ctx.fillStyle=`rgba(30,10,0,${.35*f})`;ctx.fillRect(px,T,s,B-T);
 for(let i=0;i<5;i++){const fx=px+s*(.15+i*.175),ph=Math.sin(G.anim*(9+i*2)+i*1.7),h=s*(.35+.25*ph*.5+.2*(i%2))*f*1.3,w=s*.13;
  flame(fx,B-s*.08,w,h,'rgba(255,80,20,.9)');flame(fx,B-s*.08,w*.6,h*.6,'rgba(255,210,70,.95)')}
 if(Math.random()<.35)puff(px+rand(s*.1,s*.9),T,'smoke');
 if(Math.random()<.3)emit({x:px+rand(s*.1,s*.9),y:B-s*.2,vx:rand(-10,10),vy:rand(-60,-30),r:rand(1,2),life:.6,max:.6,col:'255,190,60',a:1});
}
function tileDyn(t,s,dt){
 const px=L.ox+t.x*s,py=L.oy+t.y*s,T=py-s*.22,B=py+s*.74,cx=px+s/2,cy=py+s*.26,it=t.item;
 t.pt=(t.pt||0)+dt;
 const bw=s*.78,bx=px+s*.11,by=T-s*.12,bh=Math.max(5,s*.12);
 if(t.t==='cook'){
  const k=t.kind,hd=holderOf(t),ing=hd?hd.item:null,cooking=!!(ing&&ing.k==='ing'&&!ing.burnt&&nextStep(ing)===k&&!t.fire),fl=.6+Math.sin(G.anim*14+t.x*3)*.25;
  if(cooking&&MOV[k]){for(let i=0;i<12;i++){const a=i/12*Math.PI*2+G.anim*1.5;ctx.fillStyle=i%2?`rgba(90,160,255,${.55+Math.sin(G.anim*22+i)*.3})`:`rgba(255,170,60,${.5+Math.sin(G.anim*18+i)*.3})`;circ(ctx,cx+Math.cos(a)*s*.38,cy+s*.08+Math.sin(a)*s*.25,s*.045);ctx.fill()}}
  if(MOV[k]){
   if(it){if(it.k==='vessel'){vesselArt(ctx,it.kind,cx,cy,s);vesselContents(ctx,it,cx,cy,s,cooking)}else drawItem(ctx,it,cx,cy-s*.02,s*.64)}
   if(cooking&&k==='pan'&&Math.random()<.3)puff(cx+rand(-s*.2,s*.15),cy+rand(-s*.1,s*.1),'bubble');
   if(cooking&&k==='pot')for(let i=0;i<3;i++){const ph=(G.anim*2+i*.33)%1;ctx.fillStyle=`rgba(255,255,255,${.75*(1-ph)})`;circ(ctx,cx+(i-1)*s*.15,cy-s*.04+Math.sin(i*2)*s*.04,s*.035*(1+ph));ctx.fill()}
  }else if(k==='grill'){if(cooking){ctx.strokeStyle=`rgba(255,${(110+fl*70)|0},30,${.5+fl*.35})`;ctx.lineWidth=Math.max(1.5,s*.05);for(let i=0;i<5;i++){const y=T+s*.17+i*(B-T-s*.32)/4+s*.02;ctx.beginPath();ctx.moveTo(px+s*.16,y);ctx.lineTo(px+s*.84,y);ctx.stroke()}if(t.pt>.12&&Math.random()<.5)puff(cx+rand(-s*.3,s*.3),cy,'spark')}
   if(it)drawItem(ctx,it,cx,cy-s*.04,s*.78)}
  else if(k==='fryer'){if(it)drawItem(ctx,it,cx,cy-s*.06,s*.66);if(cooking&&Math.random()<.5)puff(cx+rand(-s*.28,s*.28),cy+rand(-s*.15,s*.12),'bubble')}
  else if(k==='oven'){if(cooking){const gr=ctx.createRadialGradient(cx,B-s*.08,0,cx,B-s*.08,s*.3);gr.addColorStop(0,`rgba(255,180,60,${.7*fl+.2})`);gr.addColorStop(1,'rgba(255,90,20,0)');ctx.fillStyle=gr;circ(ctx,cx,B-s*.08,s*.3);ctx.fill()}
   if(it)drawItem(ctx,it,cx,B-s*.16,s*.5);if(cooking&&t.pt>.2&&Math.random()<.4)puff(cx+s*.24,T-s*.02,'smoke')}
  if(cooking&&t.pt>.16){t.pt=0;puff(cx+rand(-s*.14,s*.14),cy-s*.22,'steam')}
  if(hd&&!t.fire){
   if(hd.prog>0)bar(bx,by,bw,bh,hd.prog/STA[k].t,'#4ad66d');
   if(hd.done>BURN*.3&&ing&&!ing.burnt){bar(bx,by,bw,bh,hd.done/BURN,'#ff4b3a');
    if(hd.done>BURN*.45){if(t.pt>.15){t.pt=0;puff(cx,cy-s*.1,'smoke')}if(Math.sin(G.anim*16)>0){ctx.fillStyle='#ff3b2f';circ(ctx,px+s*.86,T,s*.17);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke();ctx.fillStyle='#fff';ctx.font=F(700,s*.26);ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('!',px+s*.86,T+1)}}}
   if(ing&&ing.burnt&&t.pt>.2){t.pt=0;puff(cx+rand(-s*.1,s*.1),cy-s*.15,'smoke')}
  }
 }else if(t.t==='plates'){
  const n=Math.min(t.n,6);
  for(let k=0;k<n;k++){const y=cy+s*.12-k*s*.06;ctx.fillStyle='#c6ced6';ell(ctx,cx,y+s*.025,s*.3,s*.14);ctx.fill();ctx.fillStyle=k===n-1?lin(ctx,0,y-s*.14,0,y+s*.14,['#ffffff','#e3e9ee']):'#f2f5f7';ell(ctx,cx,y,s*.3,s*.14);ctx.fill()}
  if(!t.n&&Math.sin(G.anim*5)>0){ctx.fillStyle='rgba(229,67,45,.85)';ctx.font=F(700,s*.2);ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('Empty',cx,cy)}
 }else if(t.t==='dirty'){if(t.n)drawDirty(ctx,t.n,cx,cy,s*.66)}
 else if(t.t==='sink'){
  if(t.n){ctx.save();ctx.translate(cx,cy);ctx.rotate(-.15);drawDirty(ctx,t.n,0,0,s*.56);ctx.restore()}
  const hit=Math.max(0,.25-(G.anim-(t.hit??-9)));if(hit>0&&Math.random()<.7)puff(cx+rand(-s*.25,s*.25),cy+rand(-s*.05,s*.12),'bubble');
  if(t.prog>0)bar(bx,by,bw,bh,t.prog,'#5ab8ff');
 }else if(it){
  const hit=t.t==='chop'?Math.max(0,.14-(G.anim-(t.hit??-9))):0;
  drawItem(ctx,it,cx+(hit?Math.sin(G.anim*90)*s*.02:0),cy-s*.04-hit*s*.5,s*.8*(1+hit*.5));
  if(hit>.06){ctx.strokeStyle=`rgba(255,255,255,${hit*6})`;ctx.lineWidth=Math.max(2,s*.05);ctx.lineCap='round';ctx.beginPath();ctx.moveTo(cx-s*.28,cy-s*.2);ctx.lineTo(cx+s*.28,cy+s*.14);ctx.stroke()}
  if(it.k==='ing'&&it.burnt&&t.pt>.25){t.pt=0;puff(cx,cy-s*.15,'smoke')}
 }
 if(t.t==='chop'&&t.prog>0)bar(bx,by,bw,bh,t.prog,'#4ad66d');
 if(t.fire>0)drawFire(t,px,py,T,B,s);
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
 const work=p.chop&&!p.hold?p.chop:null,washing=!!(work&&work.t==='sink'),q=p.chopAnim>0?1-p.chopAnim/.22:1,lift=work&&!washing?.75-.75*Math.sin(q*Math.PI):0;
 if(p.hold&&p.hold.k==='ext'&&p.sprayT>0)for(let i=0;i<3;i++)emit({x:x+fx*s*.4,y:y-s*.05+fy*s*.3,vx:fx*rand(90,150)*s/52+rand(-15,15),vy:fy*rand(90,150)*s/52+rand(-15,15),r:rand(3,5)*s/52,gr:14*s/52,life:.5,max:.5,col:'235,245,255',a:.7});
 if(p.dashT>0&&Math.random()<.7)puff(x+rand(-s*.1,s*.1),y+s*.28,'dust');
 if(p.moving&&Math.random()<.08)puff(x+rand(-s*.1,s*.1),y+s*.28,'dust');
 ctx.fillStyle='rgba(0,0,0,.26)';ell(ctx,x,y+s*.3,s*.27,s*.1);ctx.fill();
 const st=p.moving?Math.sin(wk)*s*.05:0;
 ctx.fillStyle='#2b2b33';ell(ctx,x-s*.1,y+s*.27+st*.5,s*.075,s*.045);ctx.fill();ell(ctx,x+s*.1,y+s*.27-st*.5,s*.075,s*.045);ctx.fill();
 const by=y-bob+(work&&!washing&&lift<.15?s*.025:0);
 if(back&&p.hold)drawItem(ctx,p.hold,x+s*.28,by-s*.12,s*.52);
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
  if(p.hold){const ix=x+fx*s*.16,iy=by-s*.04+fy*s*.07;drawItem(ctx,p.hold,ix,iy-s*.04,s*.6);hand(ix-s*.22,iy+s*.03);hand(ix+s*.22,iy+s*.03)}
  else if(washing){const sc=Math.sin(G.anim*22)*s*.07,hx=x+fx*s*.26,hy2=by-s*.02+fy*s*.08;hand(hx-s*.1+sc,hy2);hand(hx+s*.1-sc,hy2+s*.02)}
  else if(work){
   const side=fx<-.3?-1:1,kx=x+fx*s*.16+(Math.abs(fx)<.3?s*.17:0),ky=by-s*.04-lift*s*.24+fy*s*.05;
   hand(x+fx*s*.24-side*s*.14,by+s*.02+fy*s*.06);
   ctx.save();ctx.translate(kx,ky);ctx.scale(side,1);ctx.rotate(.35-lift*1.1);
   ctx.fillStyle='rgba(0,0,0,.25)';rr(ctx,s*.02,-s*.02,s*.32,s*.08,s*.03);ctx.fill();
   ctx.fillStyle=lin(ctx,0,-s*.04,0,s*.04,['#ffffff','#b7c1ca']);ctx.beginPath();ctx.moveTo(0,-s*.035);ctx.lineTo(s*.3,-s*.045);ctx.quadraticCurveTo(s*.36,-s*.01,s*.3,s*.045);ctx.lineTo(0,s*.035);ctx.closePath();ctx.fill();
   ctx.fillStyle='#4a2c19';rr(ctx,-s*.14,-s*.03,s*.15,s*.06,s*.025);ctx.fill();ctx.restore();
   hand(kx,ky);
  }
  else{const sw=p.moving?Math.sin(wk)*s*.04:0;hand(x-s*.22,by-s*.02+sw);hand(x+s*.22,by-s*.02-sw)}
 }else{hand(x-s*.22,by-s*.04);hand(x+s*.22,by-s*.04)}
}
function drawTag(p,s){
 const x=L.ox+p.x*s,y=L.oy+p.y*s-s*.36;
 if(G.np>1){const lbl=S.online?p.name:'P'+(p.slot+1);ctx.font=F(700,Math.max(10,s*.24));const w=ctx.measureText(lbl).width+s*.3,ty=y-s*1.08;ctx.fillStyle=p.dark;rr(ctx,x-w/2,ty-s*.14,w,s*.28,s*.14);ctx.fill();ctx.fillStyle='#fff';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(lbl,x,ty+1)}
 if(p.msgT>0&&p.msg){ctx.globalAlpha=Math.min(1,p.msgT*3);ctx.font=F(600,Math.max(12,s*.3));const w=ctx.measureText(p.msg).width+s*.44,ty=y-s*(G.np>1?1.5:1.15);
  const bx=clamp(x-w/2,4,W-w-4);ctx.fillStyle='rgba(0,0,0,.25)';rr(ctx,bx+1,ty-s*.2,w,s*.46,s*.2);ctx.fill();ctx.fillStyle='#fff';rr(ctx,bx,ty-s*.23,w,s*.46,s*.2);ctx.fill();
  ctx.beginPath();ctx.moveTo(clamp(x,bx+10,bx+w-10)-6,ty+s*.22);ctx.lineTo(clamp(x,bx+10,bx+w-10)+6,ty+s*.22);ctx.lineTo(clamp(x,bx+10,bx+w-10),ty+s*.34);ctx.fill();
  ctx.fillStyle='#2a1a12';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(p.msg,bx+w/2,ty+1);ctx.globalAlpha=1}
}
const STC={grill:'#e5432d',pan:'#7a6455',pot:'#3b8cff',fryer:'#e0a10a',oven:'#b5532f',steam:'#2fa36b'};
function badge(x,y,r,kind){
 ctx.fillStyle='rgba(0,0,0,.3)';circ(ctx,x,y+1,r+1);ctx.fill();
 if(kind==='chop'){ctx.fillStyle='#ffffff';circ(ctx,x,y,r);ctx.fill();ctx.lineCap='round';ctx.strokeStyle='#7d8893';ctx.lineWidth=Math.max(1.4,r*.38);ctx.beginPath();ctx.moveTo(x-r*.15,y+r*.15);ctx.lineTo(x+r*.5,y-r*.5);ctx.stroke();ctx.strokeStyle='#5b3a24';ctx.beginPath();ctx.moveTo(x-r*.55,y+r*.55);ctx.lineTo(x-r*.2,y+r*.2);ctx.stroke()}
 else{ctx.fillStyle=STC[kind]||'#ff8a3d';circ(ctx,x,y,r);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(x,y-r*.66);ctx.quadraticCurveTo(x+r*.6,y,x+r*.34,y+r*.45);ctx.quadraticCurveTo(x,y+r*.7,x-r*.34,y+r*.45);ctx.quadraticCurveTo(x-r*.6,y,x,y-r*.66);ctx.fill()}
}
function ticket(o,x,y,w,h){
 const f=clamp(o.t/o.lim,0,1),col=f>.5?'#3fbf5f':f>.25?'#f2b51d':'#e5432d';
 x+=(1-o.a)*50+(f<.2?Math.sin(G.anim*30)*1.5:0);ctx.globalAlpha=o.a;
 ctx.fillStyle='rgba(0,0,0,.35)';rr(ctx,x+2,y+3,w,h,7);ctx.fill();
 ctx.fillStyle='#fffaf0';rr(ctx,x,y,w,h,7);ctx.fill();
 ctx.save();rr(ctx,x,y,w,h,7);ctx.clip();ctx.fillStyle=col;ctx.fillRect(x,y,w,Math.max(4,h*.08));ctx.restore();
 ctx.fillStyle='#aeb8c1';rr(ctx,x+w/2-6,y-5,12,8,2);ctx.fill();
 const er=h*.2,ex=x+er+6,ey=y+h*.31;
 ctx.fillStyle='#f3e4c6';circ(ctx,ex,ey,er);ctx.fill();drawFood(ctx,o.r.e,'',ex,ey,er*1.8);
 const tx=ex+er+5,tw=x+w-6-tx;
 ctx.font=F(700,Math.max(10,h*.17));ctx.fillStyle='#2a1a12';ctx.textAlign='left';ctx.textBaseline='middle';let nm=o.r.n;while(nm.length>3&&ctx.measureText(nm).width>tw)nm=nm.slice(0,-2);if(nm!==o.r.n)nm=nm.trim()+'…';ctx.fillText(nm,tx,ey+1);
 const n=o.r.items.length,is=Math.min(h*.36,(w-12)/n/1.12),gap=is*1.12,iy=y+h*.68,x0=x+w/2-(gap*(n-1))/2;
 o.r.items.forEach((id,i)=>{const ix=x0+i*gap,st=LV.ings[id].steps;
  ctx.fillStyle='#f1e6cf';circ(ctx,ix,iy,is*.55);ctx.fill();
  drawIng(ctx,id,99,false,ix,iy,is);
  const br=Math.max(4,is*.22),ck=st.find(k=>k!=='chop');
  if(st.includes('chop'))badge(ix+(ck?-is*.38:is*.38),iy+is*.34,br,'chop');
  if(ck)badge(ix+is*.38,iy+is*.34,br,ck);
 });
 ctx.fillStyle='rgba(0,0,0,.1)';rr(ctx,x+5,y+h-5,w-10,3,1.5);ctx.fill();ctx.fillStyle=col;rr(ctx,x+5,y+h-5,(w-10)*f,3,1.5);ctx.fill();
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
  const sx=tm=>G.streak[tm]>1?' · tip x'+G.streak[tm]:'';
  scorePill(x0,py,pw,ph,tc(0),G.score[0],tn(0)+sx(0));x0+=pw+6;
  scorePill(x1-pw,py,pw,ph,tc(1),G.score[1],tn(1)+sx(1));x1-=pw+6;
 }else{const pw=Math.max(78,h*1.7);scorePill(x0,py,pw,ph,'#22323b',G.score[0],'Score'+(G.streak[0]>1?' · tip x'+G.streak[0]:''));x0+=pw+8}
 ctx.fillStyle='#8c969f';ctx.fillRect(x0,4,Math.max(0,x1-x0),3);
 const n=Math.max(G.orders.length,Math.min(M.max,4)),gap=6,tw=Math.min(h*2.8,(x1-x0-gap*(n-1))/n);
 G.orders.forEach((o,i)=>ticket(o,x0+i*(tw+gap),10,tw,h-16));
 if(S.online){const lbl=(NET.role==='host'?'Hosting'+(hasRelay()?' · relay':''):(NET.via==='relay'?'Relay':'Direct')+(NET.rtt?' · '+Math.round(NET.rtt)+' ms':''))+' · v'+BUILD;ctx.font=F(600,11);ctx.textAlign='center';ctx.textBaseline='bottom';const w=ctx.measureText(lbl).width+14;ctx.fillStyle='rgba(0,0,0,.45)';rr(ctx,W/2-w/2,H-18,w,16,8);ctx.fill();ctx.fillStyle=NET.rtt>250?'#ffb3a8':'rgba(255,255,255,.85)';ctx.fillText(lbl,W/2,H-4)}
 if(!G.orders.length&&G.count<=0){ctx.fillStyle='rgba(255,255,255,.5)';ctx.font=F(500,h*.26);ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillText('Orders incoming…',x0+6,h/2+3)}
}
function cbtn(b,col,active,label,ring){
 ctx.fillStyle='rgba(0,0,0,.25)';circ(ctx,b.x,b.y+3,b.r);ctx.fill();
 const gr=ctx.createRadialGradient(b.x-b.r*.3,b.y-b.r*.4,b.r*.1,b.x,b.y,b.r);gr.addColorStop(0,active?'#fff':'rgba(255,255,255,.32)');gr.addColorStop(1,active?col:'rgba(255,255,255,.08)');
 ctx.fillStyle=gr;circ(ctx,b.x,b.y,b.r);ctx.fill();ctx.lineWidth=3;ctx.strokeStyle='rgba(255,255,255,.3)';ctx.stroke();
 ctx.strokeStyle=col;if(ring==null)ctx.stroke();else{ctx.beginPath();ctx.arc(b.x,b.y,b.r,-Math.PI/2,-Math.PI/2+Math.PI*2*ring);ctx.stroke()}
 ctx.fillStyle='#fff';ctx.font=F(700,b.r*.4);ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(label,b.x,b.y+1);
}
function useLabel(p){const h=p.hold;if(h&&h.k==='ext')return'Spray';if(h&&h.k==='ing')return'Throw';const t=target(p);if(t&&t.t==='sink')return'Wash';return'Chop'}
function drawControls(){
 if(!isTouch)return;
 const sr=SR(),locals=G.players.filter(p=>p.li>=0);
 for(const p of locals){
  const C=ctl(p.li);
  cbtn(C.g,p.color,p.pressT>0,'Grab');
  cbtn(C.c,p.color,p.usePress>0,useLabel(p));
  cbtn(C.d,p.color,p.dashPress>0,'Dash',p.dashCd>0?1-p.dashCd/.75:null);
  const has=[...touches.values()].some(o=>o.pl===p.li&&o.kind==='stick');
  if(!has){const hx=!G.split||p.li===0?sr+26:W-sr-26,hy=H-sr-20;ctx.strokeStyle='rgba(255,255,255,.25)';ctx.lineWidth=2;ctx.setLineDash([6,6]);circ(ctx,hx,hy,sr);ctx.stroke();ctx.setLineDash([]);ctx.fillStyle='rgba(255,255,255,.18)';circ(ctx,hx,hy,sr*.42);ctx.fill();ctx.fillStyle='rgba(255,255,255,.55)';ctx.font=F(600,13);ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('Move',hx,hy)}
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
  for(const f of G.floor)if(clamp(Math.floor(f.y),0,ROWS-1)===r){const x=L.ox+f.x*s,y=L.oy+f.y*s;ctx.fillStyle='rgba(0,0,0,.22)';ell(ctx,x,y+s*.16,s*.26,s*.09);ctx.fill();drawItem(ctx,f.item,x,y-s*.04,s*.6)}
  rows[r].sort((a,b)=>a.y-b.y).forEach(p=>drawChef(p,s));
 }
 for(const q of G.proj){const x=L.ox+q.x*s,y=L.oy+q.y*s;ctx.fillStyle='rgba(0,0,0,.2)';ell(ctx,x,y+s*.2,s*.2,s*.07);ctx.fill();drawItem(ctx,q.item,x,y-(q.z||0)*s*1.6,s*.6)}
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
  if(S.online&&NET.role==='host'&&G&&!G.over&&ts-NET.lastSend>(hasRelay()?80:50)){NET.lastSend=ts;broadcast(snap())}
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
  const li=Object.keys(cnt).map(id=>{const d=lv.ings[id];return `<li>${iconHTML(d.e[0])} ${d.n}${cnt[id]>1?' ×'+cnt[id]:''}${d.steps.length?' <i>'+d.steps.map(stepName).join(' → ')+'</i>':''}</li>`}).join('');
  return `<div class="card rc"><div class="rt"><span class="re">${r.e}</span><b>${r.n}</b><em>${r.pts} pts</em></div><ul>${li}</ul></div>`}).join('');
 const two=S.mode!=='solo'&&!S.online;
 $('bkHint').textContent=isTouch
  ?(two?'Blue chef uses the left half, pink chef the right half. Grab picks up and puts down. Tap Chop again and again to chop or wash plates; it throws food or sprays the extinguisher when you hold them. Dash for speed.':'Drag on the left to move. Grab picks up and puts down. Tap Chop again and again to chop or wash plates; it throws food or sprays the extinguisher when you hold them. Dash for speed.')
  :(two?'Blue chef: WASD move, Space grab, F chop/throw, Q dash. Pink chef: arrows move, Enter grab, / chop/throw, right Shift dash. Served plates come back dirty: wash them at the sink. P pauses.':'WASD or arrows move, Space grab, F chop/throw/wash, Shift dash. Served plates come back dirty: wash them at the sink.');
 show('book');
}
function finish(){
 G.over=true;S.screen='results';$('pz').hidden=true;touches.clear();
 if(S.online&&NET.role==='host'){broadcast(snap());NET.lastEnd={t:'end',rid:G.rid,sc:G.score,sv:G.served,ms:G.missed};broadcast(NET.lastEnd);NET.lobby.phase='results'}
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
// Direct WebRTC link (PeerJS) when possible; falls back to a public MQTT relay over secure websockets.
const BROKERS=['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt'];
const FORCE_RELAY=/[?&]relay=1/.test(location.search);
const CID='k'+Math.random().toString(36).slice(2,10);
const inClaude=()=>/claude\.ai$|claudeusercontent|claude\.site/.test(location.hostname);
const CLAUDE_MSG="Online rooms can't connect inside Claude's preview. Open the GitHub Pages version to play online.";
function netAvailable(){return typeof window.Peer==='function'||(window.mqtt&&typeof window.mqtt.connect==='function')}
function genCode(){const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';let c='';for(let i=0;i<5;i++)c+=A[Math.floor(Math.random()*A.length)];return c}
const peerId=code=>'kitchenfrenzy-'+code.toLowerCase();
const topic=(...p)=>['kitchenfrenzy1',NET.code,...p].join('/');
function roomLink(){return location.href.split(/[?#]/)[0]+'?room='+NET.code}
function mqConnect(url){try{return window.mqtt.connect(url,{clientId:'kf_'+CID+'_'+Math.random().toString(36).slice(2,6),clean:true,connectTimeout:7000,reconnectPeriod:2500,keepalive:20,protocolVersion:4})}catch(e){return null}}
function mqPub(c,t,m){try{if(c&&c.connected)c.publish(t,JSON.stringify(m),{qos:0})}catch(e){}}
function netErr(m){resetNet();G=null;$('pz').hidden=true;S.screen='online';show('online');$('onStatus').textContent=m}
function errText(e){
 const t=e&&e.type;
 if(t==='browser-incompatible')return'This browser does not support online play.';
 if(inClaude())return CLAUDE_MSG;
 return"Couldn't reach the room. Check your connection and try again.";
}
function resetNet(){
 clearTimeout(NET.joinTimer);clearInterval(NET.beat);
 if(NET.role==='client'&&NET.conn)try{NET.conn.send({t:'bye'})}catch(e){}
 try{NET.peer&&NET.peer.destroy()}catch(e){}
 for(const c of NET.mq||[])try{c.end(true)}catch(e){}
 NET.role=null;NET.peer=null;NET.links=new Map();NET.conn=null;NET.code='';NET.mySlot=0;NET.mq=[];NET.joined=false;NET.via='';NET.relayTried=false;NET.lastHost=0;NET.p2pSend=null;NET.p2pConn=null;NET.seq=0;NET.pend={seq:0,tiles:new Set(),until:0};NET.rtt=0;NET.outbox=[];NET.lastHts=0;NET.gone=new Map();NET.lastSnap=0;NET.round=null;NET.lastEnd=null;NET.ended=new Set();S.online=false;
}
function leaveRoom(){resetNet();toMenu()}
function hasRelay(){for(const l of NET.links.values())if(l.kind==='relay')return true;return false}
function broadcast(m){
 const brokers=new Set();
 for(const l of NET.links.values()){if(l.kind==='p2p')l.send(m);else if(l.mq)brokers.add(l.mq)}
 for(const c of brokers)mqPub(c,topic('b'),m);
}
function netSend(m){if(NET.conn)NET.conn.send(m)}
function lobbyMsg(){return{t:'lobby',l:{players:NET.lobby.players,mode:NET.lobby.mode,lv:NET.lobby.lv,phase:NET.lobby.phase}}}

/* ---- host ---- */
function hostRoom(){
 if(inClaude()){$('onStatus').textContent=CLAUDE_MSG;return}
 if(!netAvailable()){$('onStatus').textContent='This browser does not support online play.';return}
 resetNet();store('kf_name',myName());
 NET.role='host';NET.code=genCode();NET.mySlot=0;S.online=true;
 NET.lobby={players:[{slot:0,name:myName()}],mode:NET.lobby.mode==='vs'?'vs':'coop',lv:S.lv,phase:'lobby'};
 $('onStatus').textContent='Creating room…';
 let opened=false;const code=NET.code;
 const ready=()=>{if(opened||NET.role!=='host'||NET.code!==code)return;opened=true;S.screen='lobby';show('lobby');renderLobby();$('lbStatus').textContent='Room is open. Keep this screen open while friends join.'};
 if(window.mqtt)BROKERS.forEach(url=>{
  const c=mqConnect(url);if(!c)return;NET.mq.push(c);
  c.on('connect',()=>{c.subscribe(topic('h'),{qos:0});ready()});
  c.on('message',(t,p)=>{let d;try{d=JSON.parse(p.toString())}catch(e){return}if(!d||typeof d.cid!=='string'||!d.m||typeof d.m!=='object')return;hostRelayMsg(c,d.cid.slice(0,24),d.m)});
  c.on('error',()=>{});
 });
 if(typeof window.Peer==='function'&&typeof RTCPeerConnection!=='undefined'){
  const peer=new window.Peer(peerId(code),{debug:0});NET.peer=peer;
  peer.on('open',ready);
  peer.on('error',e=>{if(e.type==='unavailable-id'&&!opened&&NET.code===code){hostRoom()}});
  peer.on('disconnected',()=>{try{if(!peer.destroyed)peer.reconnect()}catch(e){}});
  peer.on('connection',conn=>{
   const link={kind:'p2p',conn,cid:null,slot:null,last:performance.now(),send:m=>{if(conn.open)try{conn.send(m)}catch(e){}},close:()=>{try{conn.close()}catch(e){}}};
   conn.on('data',d=>{link.last=performance.now();hostData(link,d)});
   conn.on('close',()=>dropLink(link));
  });
 }
 NET.beat=setInterval(()=>{
  if(NET.role!=='host')return;
  if(S.screen==='results'&&NET.lastEnd)broadcast(NET.lastEnd);else if(S.screen!=='play'&&S.screen!=='paused'&&S.screen!=='book')broadcast(lobbyMsg());else if(S.screen==='book'&&S.bookFrom==='lobby')broadcast(lobbyMsg());
  const now=performance.now();for(const l of[...NET.links.values()])if(now-l.last>(l.kind==='relay'?15000:12000))dropLink(l);
 },2000);
 setTimeout(()=>{if(!opened&&NET.role==='host'&&NET.code===code)netErr("Couldn't open a room. Check your connection and try again.")},12000);
}
function hostRelayMsg(c,cid,m){
 let link=null;for(const l of NET.links.values())if(l.cid===cid){link=l;break}
 if(!link||link.kind!=='relay'){if(m.t!=='hello')return;link={kind:'relay',mq:c,cid,slot:null,last:0,send:x=>mqPub(link.mq,topic('c',cid),x),close:()=>mqPub(link.mq,topic('c',cid),{t:'err',m:'You left the room.'})}}
 link.mq=c;link.last=performance.now();hostData(link,m);
}
function hostData(link,d){
 if(!d||typeof d!=='object')return;
 if(d.t==='hello'){
  const cid=typeof d.cid==='string'?d.cid.slice(0,24):null;if(cid)link.cid=cid;
  if(link.cid&&NET.gone.has(link.cid)){const slot=NET.gone.get(link.cid);NET.gone.delete(link.cid);if(!NET.links.has(slot)&&NET.lobby.players.some(p=>p.slot===slot)){link.slot=slot;NET.links.set(slot,link);link.send({t:'welcome',slot,code:NET.code});link.send(lobbyMsg());return}}
  for(const[slot,old]of NET.links){if(link.cid&&old.cid===link.cid){
   if(old!==link){NET.links.set(slot,link);if(old.kind==='p2p')old.close()}
   link.slot=slot;link.send({t:'welcome',slot,code:NET.code});link.send(lobbyMsg());return}}
  if(S.screen!=='lobby'&&!(S.screen==='book'&&S.bookFrom==='lobby')){link.send({t:'err',m:'A round is in progress. Try again when it ends.'});return}
  const used=new Set(NET.lobby.players.map(p=>p.slot)),slot=[1,2,3].find(s=>!used.has(s));
  if(slot==null){link.send({t:'err',m:'That room is full (4 chefs max).'});return}
  link.slot=slot;NET.links.set(slot,link);NET.lobby.players.push({slot,name:cleanName(d.name)});
  link.send({t:'welcome',slot,code:NET.code});broadcast(lobbyMsg());renderLobby();playSfx('join');
  $('lbStatus').textContent=cleanName(d.name)+' joined';
  return;
 }
 if(link.slot==null||NET.links.get(link.slot)!==link)return;
 if(d.t==='bye'){dropLink(link);return}
 if(d.t==='ping'){link.send({t:'pong',ts:d.ts});return}
 if(!G)return;
 const p=G.players.find(q=>q.slot===link.slot);if(!p)return;
 const num=(v,a,b,dflt)=>Number.isFinite(v)?clamp(v,a,b):dflt;
 if(Array.isArray(d.a)&&(d.t==='acts'||d.t==='in')){
  const list=d.a.filter(a=>a&&Number.isFinite(a.seq)).sort((x,y)=>x.seq-y.seq);
  for(const a of list){
   if(a.seq<=(p.seq|0))continue;p.seq=a.seq;
   if(G.over||G.count>0)continue;
   {const nx=num(a.x,.3,COLS-.3,p.x),ny=num(a.y,.3,ROWS-.3,p.y);if(onFloor(nx,ny)){p.x=p.tx=nx;p.y=p.ty=ny}}p.fx=num(a.fx,-1,1,p.fx);p.fy=num(a.fy,-1,1,p.fy);p.buf=null;p.actT=performance.now()-(p.lagHi||0);
   ACTOR=p.slot;if(a.k==='use'){p.usePress=.15;use(p)}else{p.pressT=.15;grab(p)}ACTOR=null;
  }
 }
 if(d.t==='in'||d.t==='act'||d.t==='use'){{const nx=num(d.x,.3,COLS-.3,p.tx),ny=num(d.y,.3,ROWS-.3,p.ty);if(onFloor(nx,ny)){p.tx=nx;p.ty=ny}}if(d.t==='in')pushSample(p,+d.ts,p.tx,p.ty);else{p.x=p.tx;p.y=p.ty;p.buf=null;p.actT=performance.now()-(p.lagHi||0)}p.fx=num(d.fx,-1,1,p.fx);p.fy=num(d.fy,-1,1,p.fy);if(d.t==='in'){p.moving=!!d.m;p.dashT=d.d?.2:0;if(p.moving)p.walk+=.05}}
 if((d.t==='act'||d.t==='use')&&!G.over&&G.count<=0){ACTOR=p.slot;if(d.t==='act'){p.pressT=.15;grab(p)}else{p.usePress=.15;use(p)}ACTOR=null}
 if(d.t==='act'||d.t==='use')p.seq=Math.max(p.seq|0,d.seq|0);
}
function dropLink(link){
 if(link.slot==null||NET.links.get(link.slot)!==link)return;
 NET.links.delete(link.slot);const pl=NET.lobby.players.find(p=>p.slot===link.slot);
 if(G&&!G.over&&link.cid){NET.gone.set(link.cid,link.slot);const m=(pl?pl.name:'A chef')+' lost connection…';$('lbStatus').textContent=m;const h=G.players.find(p=>p.li===0);if(h){h.msg=m;h.msgT=2.5}return}
 NET.lobby.players=NET.lobby.players.filter(p=>p.slot!==link.slot);
 if(G)G.players=G.players.filter(p=>p.slot!==link.slot);
 broadcast(lobbyMsg());renderLobby();
 const m=(pl?pl.name:'A chef')+' left the room';$('lbStatus').textContent=m;
 if(G){const h=G.players.find(p=>p.li===0);if(h){h.msg=m;h.msgT=2.5}}
}
function hostStart(){for(const[cid,slot]of NET.gone){if(!NET.links.has(slot))NET.lobby.players=NET.lobby.players.filter(p=>p.slot!==slot)}NET.gone.clear();
 if(NET.lobby.mode==='vs'&&NET.lobby.players.length<2){$('lbStatus').textContent='Versus needs at least 2 chefs.';return}
 S.mode=NET.lobby.mode;S.lv=NET.lobby.lv;NET.lobby.phase='game';
 const pl=[...NET.lobby.players].sort((a,b)=>a.slot-b.slot),rid=Math.random().toString(36).slice(2,8);
 NET.round={rid,mode:S.mode,lv:S.lv,pl};NET.lastEnd=null;
 broadcast({t:'start',rid,mode:S.mode,lv:S.lv,pl});
 startGame(pl.map(p=>({slot:p.slot,name:p.name,li:p.slot===0?0:-1})));G.rid=rid;
 playSfx('go');
}
function backToRoom(){for(const[cid,slot]of NET.gone){if(!NET.links.has(slot))NET.lobby.players=NET.lobby.players.filter(p=>p.slot!==slot)}NET.gone.clear();NET.lobby.phase='lobby';G=null;$('pz').hidden=true;S.screen='lobby';broadcast(lobbyMsg());show('lobby');renderLobby()}
const r2=v=>Math.round(v*100)/100;
function snap(){
 return{t:'s',ri:NET.round?[NET.round.rid,NET.round.mode,NET.round.lv,NET.round.pl]:null,hts:Math.round(performance.now()),tm:r2(G.time),ct:r2(G.count),go:r2(G.goT),sc:G.score,sv:G.served,ms:G.missed,mf:r2(G.missFlash),
  o:G.orders.map(o=>[LV.recipes.indexOf(o.r),r2(o.t),r2(o.lim),o.id]),
  p:G.players.map(p=>[p.slot,r2(p.x),r2(p.y),r2(p.fx),r2(p.fy),p.hold,p.chop?p.chop.i:-1,p.msg,r2(p.msgT),p.moving?1:0,p.dashT>0?1:0,p.ca,p.sprayT>0?1:0,p.seq|0]),
  ti:G.tiles.filter(t=>t.item||t.prog||t.done||t.fire||t.n).map(t=>[t.i,t.item,r2(t.prog),r2(t.done),r2(t.fire||0),t.n|0]),
  fl:G.floor.map(f=>[r2(f.x),r2(f.y),f.item]),pj:G.proj.map(q=>[r2(q.x),r2(q.y),r2(q.z),q.item,q.vx,q.vy]),st:G.streak,
  ev:G.ev.splice(0)};
}

/* ---- client ---- */
function joinRoom(code){
 code=String(code||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,5);
 if(code.length<5){$('onStatus').textContent='Enter the 5-character room code.';return}
 if(inClaude()){$('onStatus').textContent=CLAUDE_MSG;return}
 if(!netAvailable()){$('onStatus').textContent='This browser does not support online play.';return}
 resetNet();store('kf_name',myName());
 NET.role='client';NET.code=code;S.online=true;
 const hello=()=>({t:'hello',name:myName(),cid:CID});
 const tryRelay=()=>{
  if(NET.role!=='client'||NET.code!==code||NET.joined||NET.relayTried)return;
  NET.relayTried=true;clearTimeout(NET.joinTimer);
  if(!window.mqtt){netErr("Couldn't connect to that room. Try again on another network.");return}
  $('onStatus').textContent='Connecting through the relay…';
  let bi=0;
  const attempt=()=>{
   if(NET.joined||NET.role!=='client'||NET.code!==code)return;
   if(bi>=BROKERS.length){netErr("Couldn't find that room. Check the code, and make sure the host has Kitchen Frenzy open on their screen.");return}
   for(const x of NET.mq)try{x.end(true)}catch(e){}
   const myBi=bi,c=mqConnect(BROKERS[bi]);if(!c){bi++;attempt();return}NET.mq=[c];
   let sent=0,iv=0;const next=()=>{clearInterval(iv);if(bi===myBi){bi++;attempt()}};
   NET.conn={kind:'relay',send:m=>mqPub(c,topic('h'),{cid:CID,m})};
   c.on('connect',()=>{c.subscribe([topic('b'),topic('c',CID)],{qos:0});clearInterval(iv);
    const say=()=>{if(NET.joined){clearInterval(iv);return}if(++sent>8){next();return}mqPub(c,topic('h'),{cid:CID,m:hello()})};say();iv=setInterval(say,2000)});
   c.on('message',(t,p)=>{if(NET.via==='p2p')return;let d;try{d=JSON.parse(p.toString())}catch(e){return}if(t===topic('b')&&!NET.joined)return;clientData(d,'relay')});
   c.on('error',()=>{});
   setTimeout(()=>{if(!c.connected&&!NET.joined)next()},8000);
  };
  attempt();
 };
 if(FORCE_RELAY||typeof window.Peer!=='function'||typeof RTCPeerConnection==='undefined'){tryRelay();return}
 $('onStatus').textContent='Joining room '+code+'…';
 const peer=new window.Peer({debug:0});NET.peer=peer;
 NET.joinTimer=setTimeout(tryRelay,7000);
 let tries=0;
 const p2p=()=>{
  if(NET.role!=='client'||NET.code!==code||NET.via==='p2p'||peer.destroyed)return;
  if(NET.p2pConn&&NET.p2pConn.open)return;
  const conn=peer.connect(peerId(code),{reliable:true});let opened=false,retried=false;
  const retry=()=>{if(retried||opened)return;retried=true;if(++tries<5&&NET.via!=='p2p')setTimeout(p2p,6000)};
  conn.on('open',()=>{if(NET.p2pConn&&NET.p2pConn!==conn&&NET.p2pConn.open){try{conn.close()}catch(e){}return}opened=true;NET.p2pConn=conn;NET.p2pSend=m=>{if(conn.open)try{conn.send(m)}catch(e){}};conn.send(hello())});
  conn.on('data',d=>{if(NET.p2pConn===conn&&d&&(d.t==='welcome'||NET.via==='p2p'||!NET.joined))clientData(d,'p2p')});
  conn.on('close',()=>{if(NET.p2pConn===conn){NET.p2pConn=null;if(NET.role==='client'&&NET.via==='p2p'){netErr('Lost the connection to the host.');return}}retry()});
  conn.on('error',retry);
  setTimeout(()=>{if(!opened){try{conn.close()}catch(e){}retry()}},9000);
 };
 peer.on('open',p2p);
 peer.on('error',e=>{if(e&&e.type==='browser-incompatible'&&!NET.joined){netErr(errText(e));return}if(!NET.joined)tryRelay()});
}
function startBeat(){
 clearInterval(NET.beat);NET.lastHost=performance.now();
 NET.beat=setInterval(()=>{
  if(NET.role!=='client'||!NET.joined)return;
  netSend({t:'ping',ts:Math.round(performance.now())});
  if(G&&!G.over&&S.screen==='play'&&NET.lastSnap&&performance.now()-NET.lastSnap>3000)netSend({t:'hello',name:myName(),cid:CID});
  if(performance.now()-NET.lastHost>25000)netErr('Lost the connection to the host. They may have closed the game.');
 },2000);
}
function clientStart(rid,mode,lv,pl){
 if(rid&&NET.ended.has(rid))return;if(G&&rid&&G.rid===rid)return;
 S.mode=mode==='vs'?'vs':'coop';S.lv=LEVELS[lv]?lv|0:0;pl=(Array.isArray(pl)?pl:[]).slice(0,4);
 startGame(pl.map(p=>({slot:(p.slot|0)%4,name:p.name,li:(p.slot|0)===NET.mySlot?0:-1})));G.rid=rid;playSfx('go');
}
function clientData(d,via){
 if(!d||typeof d!=='object')return;
 NET.lastHost=performance.now();
 switch(d.t){
  case 'welcome':
   if(NET.joined){
    if(via==='p2p'&&NET.via!=='p2p'&&NET.p2pSend){NET.via='p2p';NET.conn={kind:'p2p',send:NET.p2pSend};const old=NET.mq;NET.mq=[];setTimeout(()=>{for(const c of old)try{c.end(true)}catch(e){}},1500)}
    return}
   clearTimeout(NET.joinTimer);NET.joined=true;NET.via=via;NET.mySlot=d.slot|0;
   if(via==='p2p'&&NET.p2pSend)NET.conn={kind:'p2p',send:NET.p2pSend};
   S.screen='lobby';show('lobby');renderLobby();playSfx('join');startBeat();
   $('lbStatus').textContent='You joined room '+NET.code+(via==='relay'?' (via relay)':'');break;
  case 'lobby':{if(!NET.joined)return;const l=d.l||{};NET.lobby={players:Array.isArray(l.players)?l.players.slice(0,4).map(p=>({slot:(p.slot|0)%4,name:cleanName(p.name)})):[],mode:l.mode==='vs'?'vs':'coop',lv:LEVELS[l.lv]?l.lv|0:0,phase:l.phase};
   if(l.phase==='lobby'&&S.screen!=='lobby'&&!(S.screen==='book'&&S.bookFrom==='lobby')){G=null;$('pz').hidden=true;S.screen='lobby';show('lobby')}
   renderLobby();break}
  case 'start':if(!NET.joined)return;clientStart(d.rid,d.mode,d.lv,d.pl);break;
  case 's':if(!NET.joined)return;if(Array.isArray(d.ri)&&d.ri[0]&&(!G||G.rid!==d.ri[0])){if(NET.ended.has(d.ri[0]))return;clientStart(d.ri[0],d.ri[1],d.ri[2],d.ri[3])}applySnap(d);break;
  case 'pong':{const r=performance.now()-(+d.ts);if(Number.isFinite(r)&&r>=0)NET.rtt=NET.rtt?NET.rtt*.7+r*.3:r;break}
  case 'end':if(d.rid)NET.ended.add(d.rid);if(G&&!G.over&&(!d.rid||G.rid===d.rid)){G.over=true;S.screen='results';$('pz').hidden=true;showResults(d.sc||[0,0],d.sv||[0,0],d.ms|0)}break;
  case 'err':netErr(String(d.m||'The room refused the connection.').slice(0,120));break;
 }
}
function applySnap(d){
 if(!G||G.over)return;
 if(+d.hts&&NET.lastHts&&+d.hts<NET.lastHts)return;NET.lastHts=+d.hts||NET.lastHts;
 const mine=(d.p||[]).find(a=>a[0]===NET.mySlot),ack=mine?mine[13]|0:0,pd=NET.pend;
 NET.outbox=NET.outbox.filter(a=>a.seq>ack);
 const pending=pd.seq>ack&&performance.now()<pd.until;if(!pending)pd.tiles.clear();
 G.time=+d.tm||0;G.count=+d.ct||0;G.goT=+d.go||0;G.missed=d.ms|0;G.missFlash=Math.max(G.missFlash,+d.mf||0);
 if(!pending){
  G.score=d.sc||[0,0];G.served=d.sv||[0,0];if(Array.isArray(d.st))G.streak=d.st;
  const prev=new Map(G.orders.map(o=>[o.id,o]));
  G.orders=(d.o||[]).filter(o=>LV.recipes[o[0]]).map(o=>({r:LV.recipes[o[0]],t:+o[1],lim:+o[2]||1,id:o[3],a:prev.has(o[3])?prev.get(o[3]).a:0}));
  G.floor=(d.fl||[]).map(f=>({x:+f[0],y:+f[1],item:f[2]}));
  G.proj=(d.pj||[]).map(q=>({x:+q[0],y:+q[1],z:+q[2],item:q[3],vx:+q[4]||0,vy:+q[5]||0}));
 }else{const tm=new Map((d.o||[]).map(o=>[o[3],o]));for(const o of G.orders){const n=tm.get(o.id);if(n)o.t=+n[1]}}
 const ti=new Map((d.ti||[]).map(a=>[a[0],a]));
 for(const t of G.tiles){
  if(pending&&pd.tiles.has(t.i))continue;
  const a=ti.get(t.i);
  if(a){t.item=a[1];t.prog=+a[2]||0;t.done=+a[3]||0;t.fire=+a[4]||0;t.n=a[5]|0}else{t.item=null;t.prog=0;t.done=0;t.fire=0;t.n=0}
 }
 for(const a of d.p||[]){
  const p=G.players.find(q=>q.slot===a[0]);if(!p)continue;
  if(p.li<0){
   p.hold=a[5];p.chop=a[6]>=0?G.tiles[a[6]]||null:null;
   if(a[11]!=null&&a[11]!==p.ca){if(p.ca!=null&&p.chop){p.chopAnim=.22;chopFx(p.chop)}p.ca=a[11]}if(a[12])p.sprayT=.3;
   p.tx=+a[1];p.ty=+a[2];pushSample(p,+d.hts,+a[1],+a[2]);p.fx=+a[3];p.fy=+a[4];p.moving=!!a[9];if(a[10])p.dashT=.15;
  }else{
   if(!pending){p.hold=a[5];p.chop=a[6]>=0?G.tiles[a[6]]||null:null}
   if(G.count>0&&Math.hypot(p.x-a[1],p.y-a[2])>1){p.x=+a[1];p.y=+a[2]}
  }
  if(a[7]&&(a[7]!==p.msg||a[8]>p.msgT+.2)){p.msg=String(a[7]);p.msgT=+a[8]||0}
 }
 G.players=G.players.filter(p=>p.li===0||(d.p||[]).some(a=>a[0]===p.slot));
 NET.lastSnap=performance.now();
 if(!mine&&!G.over&&performance.now()-(NET.lastRelink||0)>2000){NET.lastRelink=performance.now();netSend({t:'hello',name:myName(),cid:CID})}
 for(const e of d.ev||[]){
  if(e[0]==='s'){if(e[3]===NET.mySlot)continue;if(e[2]<0||e[2]===NET.mySlot)playSfx(e[1])}
  else if(e[0]==='f'){if(e[5]===NET.mySlot)continue;G.floats.push({x:+e[1],y:+e[2],txt:String(e[3]).slice(0,8),c:String(e[4]),t:1.4})}
  else if(e[0]==='c'){if(e[3]===NET.mySlot)continue;confetti(+e[1],+e[2],false)}
 }
}
function renderLobby(){
 const l=NET.lobby,host=NET.role==='host';
 $('lbCode').textContent=NET.code||'…';
 $('lbLink').textContent=NET.code?'Invite link: '+roomLink():'';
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
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&NET.peer&&NET.peer.disconnected&&!NET.peer.destroyed)try{NET.peer.reconnect()}catch(e){}});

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
addEventListener('pagehide',()=>{if(NET.role)resetNet()});

addEventListener('resize',resize);
if(window.visualViewport)visualViewport.addEventListener('resize',resize);
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{fcache.clear();if(G)drawStatic()});

function boot(d){
 d=d||{};S.mode=['solo','coop','vs'].includes(d.mode)?d.mode:'coop';S.lv=LEVELS[d.lv]?d.lv:0;
 S.muted=store('kf_muted')==='1';$('pSnd').textContent='Sound: '+(S.muted?'off':'on');
 const nm=store('kf_name');if(nm)$('onName').value=cleanName(nm);
 resize();show('menu');requestAnimationFrame(frame);
 const bv=document.createElement('p');bv.className='small';bv.style.cssText='position:absolute;right:.8em;bottom:.4em;margin:0';bv.textContent='Version '+BUILD;$('menu').append(bv);
 const q=new URLSearchParams(location.search).get('room');
 if(q){S.screen='online';show('online');$('onCode').value=q.toUpperCase().slice(0,5);joinRoom(q)}
}
window.claude?.hot?.snapshot?.(()=>({mode:S.mode,lv:S.lv}));
window.claude?.hot?.ready?window.claude.hot.ready(boot):boot(window.claude?.hot?.data??{});
}
