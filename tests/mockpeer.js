(()=>{const C=window.__net||{p2p:true,lat:[0,0]};const bc=()=>new BroadcastChannel('mockpeer');
const lat=()=>C.lat[0]+Math.random()*(C.lat[1]-C.lat[0]);
class Conn{constructor(peer,remote,id){this.peer=peer;this.remote=remote;this.id=id;this.open=false;this.h={};this.t=0;this.ch=bc();this.ch.onmessage=e=>{const m=e.data;if(m.cid!==this.id||m.to!==this.peer.id)return;if(m.k==='open'){if(!this.open){this.open=true;this.emit('open')}}else if(m.k==='data'){if(this.open)this.emit('data',m.d)}else if(m.k==='close'){if(this.open){this.open=false;this.emit('close')}}}}
 on(e,f){(this.h[e]=this.h[e]||[]).push(f)} emit(e,...a){(this.h[e]||[]).forEach(f=>f(...a))}
 send(d){if(window.__block)return;const m={cid:this.id,to:this.remote,k:'data',d:JSON.parse(JSON.stringify(d))};const now=performance.now();this.t=Math.max(this.t+.01,now+lat());setTimeout(()=>this.ch.postMessage(m),this.t-now)}
 close(){if(!this.open)return;this.ch.postMessage({cid:this.id,to:this.remote,k:'close'});this.open=false;this.emit('close')}}
class Peer{constructor(id){if(typeof id!=='string')id='c'+Math.random().toString(36).slice(2);this.id=id;this.h={};this.destroyed=false;this.disconnected=false;this.ch=bc();
 this.ch.onmessage=e=>{const m=e.data;if(m.k==='connect'&&m.to===this.id){if(!C.p2p)return;const c=new Conn(this,m.from,m.cid);this.emit('connection',c);setTimeout(()=>{c.open=true;c.ch.postMessage({cid:m.cid,to:m.from,k:'open'});c.emit('open')},lat())}};
 setTimeout(()=>this.emit('open',this.id),30)}
 on(e,f){(this.h[e]=this.h[e]||[]).push(f)} emit(e,...a){(this.h[e]||[]).forEach(f=>f(...a))}
 connect(id){const cid=Math.random().toString(36).slice(2);const c=new Conn(this,id,cid);if(C.p2p)setTimeout(()=>this.ch.postMessage({k:'connect',to:id,from:this.id,cid}),10);return c}
 destroy(){this.destroyed=true} reconnect(){}}
window.Peer=Peer;})();
