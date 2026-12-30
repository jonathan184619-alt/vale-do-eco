import{Peer}from'peerjs';
const PRE='paintball-vde-';
export class Net{constructor(on){this.on=on;this.role=null;this.c=null;this.last=0}
 opts(){return window.PEER_OPTS||{}}
 host(){this.role='host';this.code=String(1000+Math.floor(Math.random()*9000));this.open()}
 open(){const p=this.p=new Peer(PRE+this.code,this.opts());p.on('open',()=>this.on.code(this.code));p.on('connection',c=>{c.on('open',()=>{if(this.live()&&this.c!==c&&performance.now()-this.last<4000){c.send({full:1});setTimeout(()=>c.close(),400);return}this.c?.close();this.bind(c)})});
  clearInterval(this.wd);this.wd=setInterval(()=>{if(this.p!==p||this.role!='host')return clearInterval(this.wd);if(!p.open&&!p.destroyed&&!document.hidden){this.on.err('server-error');if(p.disconnected)try{p.reconnect()}catch{}else{p.destroy();this.open()}}},9000);p.on('disconnected',()=>setTimeout(()=>{if(!p.destroyed&&this.p===p)try{p.reconnect()}catch{}},1500));p.on('error',e=>{if(e.type=='unavailable-id'){p.destroy();this.code=String(1000+Math.floor(Math.random()*9000));this.open()}else if(e.type!='peer-unavailable')this.on.err(e.type)})}
 join(code){this.role='guest';this.code=code;this.dial()}
 dial(){clearTimeout(this.t);this.p?.destroy();const p=this.p=new Peer(this.opts());const retry=()=>{if(this.p===p&&this.role=='guest'){clearTimeout(this.t);this.t=setTimeout(()=>this.dial(),2500)}};
  p.on('open',()=>{const c=p.connect(PRE+this.code,{serialization:'json',reliable:true});c.on('open',()=>{clearTimeout(this.t);this.bind(c)});this.t=setTimeout(()=>{if(!c.open)this.dial()},12000)});p.on('error',e=>{if(this.p!==p)return;if(this.live())return;this.on.err(e.type);retry()})}
 bind(c){this.c=c;this.last=performance.now();c.on('data',d=>{if(this.c!==c||!d||typeof d!='object')return;this.last=performance.now();if(d.full){this.role=null;this.on.err('full');return}this.on.data(d)});c.on('close',()=>{if(this.c===c){this.c=null;this.on.lost();if(this.role=='guest')this.dial()}});this.on.up()}
 wake(){const p=this.p;if(p&&p.disconnected&&!p.destroyed)try{p.reconnect()}catch{}if(this.role=='guest'&&!this.live())this.dial()}
 live(){return!!(this.c&&this.c.open)}
 send(o){if(this.live())try{this.c.send(o)}catch{}}
 tick(){if(this.c&&performance.now()-this.last>9000){const c=this.c;this.c=null;c.close();this.on.lost();if(this.role=='guest')this.dial()}}
 stop(){this.role=null;clearTimeout(this.t);this.c?.close();this.c=null;this.p?.destroy();this.p=null}}
