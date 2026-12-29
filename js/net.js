/* オンライン対戦の通信。自前のサーバーを持たず、無料の公開中継（MQTT）を通して
   部屋ごとに「いま居る人とその状態」を共有する。複数の中継に同時につなぎ、先に届いたほうを使う */
(()=>{
const BROKERS=['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://test.mosquitto.org:8081/mqtt'];
const NS='shirokuro-k7x2v9/';
const me=Array.from(crypto.getRandomValues(new Uint32Array(3)),v=>v.toString(36)).join('').slice(0,16).padEnd(8,'0');
const rooms=new Map,clients=[];let first=null;
const live=()=>clients.filter(c=>c.connected),up=()=>live().length>0;
function send(R,extra){R.sent=Date.now();const m=JSON.stringify({n:R.n,s:R.mine,...extra});for(const c of live())try{c.publish(NS+R.name+'/'+me,m,{qos:0})}catch{}}
const quiet=R=>R.name==='lobby'&&!Object.keys(R.mine).length; // ロビーで何も出していない人は発信しない
function mk(name){
  const R={name,P:new Map,mine:{},n:1,fs:[],due:false,sent:0,timer:0,was:false};rooms.set(name,R);
  const peers=()=>[{peer:me,presence:R.mine,isMe:true,sameTab:true,kind:'viewer',guest:false,by:null},...[...R.P].map(([peer,p])=>({peer,presence:p.s,isMe:false,sameTab:false,kind:'viewer',guest:false,by:null}))];
  R.fire=()=>{if(R.due)return;R.due=true;setTimeout(()=>{R.due=false;if(rooms.get(name)===R)R.fs.forEach(f=>{try{f({peers:peers()})}catch(e){console.error(e)}})})};
  for(const c of live())sub(c,R);
  return{name,peers,connected:up,
    onPeers(f){R.fs.push(f);R.fire();return()=>{R.fs=R.fs.filter(g=>g!==f)}},
    async presence(p){const s={...R.mine};for(const k in p)p[k]===null?delete s[k]:s[k]=p[k];R.mine=s;R.n++;R.fire();
      if(quiet(R)){if(R.was){R.was=false;send(R,{bye:1})}return}R.was=true;
      const wait=70-(Date.now()-R.sent);clearTimeout(R.timer);if(wait<=0)send(R);else R.timer=setTimeout(()=>send(R),wait)}, // 1秒に14通まで
    async leave(){if(rooms.get(name)!==R)return;clearTimeout(R.timer);send(R,{bye:1});rooms.delete(name);for(const c of live())try{c.unsubscribe(NS+name+'/+')}catch{}}};
}
function sub(c,R){c.subscribe(NS+R.name+'/+',{qos:0},()=>{if(rooms.get(R.name)===R&&!quiet(R))send(R,{hi:1});else if(rooms.get(R.name)===R)try{c.publish(NS+R.name+'/'+me,JSON.stringify({hi:1,bye:1}),{qos:0})}catch{}})}
function got(topic,buf){
  if(buf.length>6000||!topic.startsWith(NS))return;const[name,id]=topic.slice(NS.length).split('/');const R=rooms.get(name);if(!R||!id||id===me)return;
  let m;try{m=JSON.parse(buf.toString())}catch{return}if(!m||typeof m!=='object')return;
  if(m.hi&&!quiet(R)){clearTimeout(R.timer);R.timer=setTimeout(()=>send(R),Math.random()*150)} // 来たばかりの人に自分の状態を知らせる
  if(m.bye){if(R.P.delete(id))R.fire();return}
  if(!m.s||typeof m.s!=='object'||Array.isArray(m.s)||!Number.isFinite(m.n))return;
  const p=R.P.get(id);if(p&&m.n<p.n)return;                     // 古い知らせは捨てる
  if(p&&m.n===p.n){p.t=Date.now();return}                       // 別の中継から届いた同じ知らせ
  R.P.set(id,{s:m.s,n:m.n,t:Date.now()});R.fire();
}
function start(){
  if(clients.length||!self.mqtt)return;
  for(const url of BROKERS){let c;try{c=mqtt.connect(url,{clientId:'sk'+me+clients.length,clean:true,keepalive:30,reconnectPeriod:2500,connectTimeout:8000,resubscribe:false})}catch{continue}
    clients.push(c);c.on('connect',()=>{for(const R of rooms.values())sub(c,R);first?.()});c.on('message',got);c.on('error',()=>{})}
}
/* 2秒ごとに自分の状態を送り直し、7秒音沙汰のない相手は居なくなったものとして扱う */
setInterval(()=>{const now=Date.now();for(const R of rooms.values()){if(!quiet(R)&&now-R.sent>1900)send(R);for(const[id,p]of R.P)if(now-p.t>7000){R.P.delete(id);R.fire()}}},1000);
addEventListener('pagehide',()=>{for(const R of rooms.values())if(!quiet(R))send(R,{bye:1})});
for(const ev of['online','pageshow','visibilitychange'])addEventListener(ev,()=>{if(document.visibilityState!=='hidden')for(const c of clients)if(!c.connected)try{c.reconnect()}catch{}});
let lobby=null;
window.claude={use:n=>n!=='room'?Promise.resolve(null):new Promise(res=>{
  if(lobby)return res(lobby);
  const done=v=>{first=null;clearTimeout(t);if(v){lobby=mk('lobby');lobby.join=async name=>mk(name)}res(v&&lobby)};
  const t=setTimeout(()=>done(false),10000);first=()=>done(true);start();if(up())done(true)})};
})();
/* GitHub Pages に置いたとき用の案内文 */
window.MB_MSG={noJoin:()=>t2('部屋に入れませんでした。','Couldn’t join the room.'),
  noRoom:()=>t2('サーバーにつながりませんでした。電波を確かめて、ページを読み込み直してください。「1台で2人」はそのまま遊べます。','Couldn’t reach the server. Check your connection and reload the page. You can still play on one device.'),
  online:()=>t2('ゲームを選ぶと部屋ができます。相手が同じリンクを開くと、ここにあなたの部屋が出ます。','Pick a game to open a room. When your opponent opens the same link, your room appears here.')};
