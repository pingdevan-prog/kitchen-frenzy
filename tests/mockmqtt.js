(()=>{const C=window.__net||{rlat:[0,0],loss:0};window.mqtt={connect(url,opts){const ch=new BroadcastChannel('mockmqtt');const subs=new Set();const h={};let t=0;
 const c={connected:false,on(e,f){(h[e]=h[e]||[]).push(f);return c},emit(e,...a){(h[e]||[]).forEach(f=>f(...a))},
  subscribe(ts){(Array.isArray(ts)?ts:[ts]).forEach(x=>subs.add(x))},
  publish(topic,payload){if(window.__block)return;if(Math.random()<C.loss)return;const now=performance.now();t=Math.max(t+.01,now+C.rlat[0]+Math.random()*(C.rlat[1]-C.rlat[0]));setTimeout(()=>ch.postMessage({topic,payload}),t-now)},
  end(){ch.close();c.connected=false}};
 ch.onmessage=e=>{if(subs.has(e.data.topic))c.emit('message',e.data.topic,{toString:()=>e.data.payload})};
 setTimeout(()=>{c.connected=true;c.emit('connect')},150);return c}}})();
