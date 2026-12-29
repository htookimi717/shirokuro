/* ---------- 対戦の進行と画面 ---------- */
const gn=g=>en?g.en[0]:g.name,gr=(g,l)=>en?g.en[1]+(l&&g.en[2]||''):g.rule+(l&&g.localRule||'');
const store={get(a,k){try{return JSON.parse(a.getItem(k))}catch{return null}},set(a,k,v){try{v===null?a.removeItem(k):a.setItem(k,JSON.stringify(v))}catch{}}};
const LS=(()=>{try{return localStorage}catch{return null}})(),SS=(()=>{try{return sessionStorage}catch{return null}})();
let room=null,mode='on',M=null,picking=false,wait=true; // M: 進行中の対戦
const myName=()=>$('name').value.trim().slice(0,10);
const cleanName=v=>typeof v==='string'?v.slice(0,10):'';
const okM=m=>m&&int(m.g,G.length)&&Number.isInteger(m.r)&&Number.isInteger(m.seed)&&(m.first===0||m.first===1)&&Array.isArray(m.w)&&m.w.length===2&&m.w.every(Number.isInteger);
function fxOn(l){if(l&&M){M.fxT=performance.now();M.fxL=l}} // 必殺技の演出を始める

function newMatch(o){M={online:false,seat:0,mine:[0,1],room:null,names:null,opp:null,peer:null,again:0,theirs:0,m:null,...o};picking=false;view()}
function startRound(g,w){const r=(M.m?M.m.r:0)+1;setRound({g,r,seed:Math.random()*2147483647|0,first:(r-1)%2,w:w||(M.m?M.m.w:[0,0])});push()}
function setRound(m){M.m=m;M.g=G[m.g];M.log=[];M.done=undefined;M.settled=false;M.again=0;M.want=null;M.drag=null;M.ptr=null;M.anim=null;M.fxT=0;M.tm=performance.now()-5000;M.ui={t0:performance.now()};picking=false;
  if(M.g.rt){M.x={L:[M.g.live(0),M.g.live(1)],mine:M.mine,seed:m.seed,first:m.first,now:0,el:0,acc:0,fr:0,go:0};M.g.begin?.(M.x)}else M.s=M.g.init(m.seed,m.first);
  size();view()}
const move=(g,s,m)=>{s.fx=undefined;return g.apply(s,m)};
const replay=log=>{const s=M.g.init(M.m.seed,M.m.first);for(const m of log)if(s.win!==undefined||!move(M.g,s,m))return null;return s};
function play(m){if(M.s.win!==undefined)return;const prev=M.g.anim?structuredClone(M.s):null;if(!move(M.g,M.s,m))return;M.log.push(m);if(prev)M.anim=M.g.anim(prev,m);M.tm=performance.now();M.ui={t0:M.tm};fxOn(M.s.fx);push();hud()}
function save(){store.set(SS,'sk-match',M&&M.online?{room:M.room.name,seat:M.seat,m:M.m,log:M.log}:null)}

/* 通信はすべて「在室情報」に最新の状態を載せる方式。取りこぼしても次の更新で追いつく */
let lastSent='',lastPush=0;
function push(){if(!M||!M.online)return;const p={seat:M.seat,name:myName(),r:M.m?M.m.r:0,again:M.again,want:M.want||null,log:M.g&&!M.g.rt?M.log:null,L:M.g&&M.g.rt?structuredClone(M.x.L[M.seat]):null,m:M.seat===0?M.m:null,opp:M.seat===0?M.opp:null};
  const j=JSON.stringify(p);if(j===lastSent)return;lastSent=j;lastPush=performance.now();M.room.presence(p).catch(()=>{});save()}
function sync(){
  if(!M||!M.online)return;const ps=M.room.peers().filter(p=>!p.sameTab&&p.kind==='viewer');
  if(M.seat===0){const g=ps.filter(p=>p.presence.seat===1);if(!g.some(p=>p.peer===M.opp))M.opp=g.length?g[0].peer:null}
  const o=M.seat===0?ps.find(p=>p.peer===M.opp):ps.find(p=>p.presence.seat===0);
  if(M.seat===1&&o&&typeof o.presence.opp==='string'){const me=M.room.peers().find(p=>p.sameTab);if(me&&o.presence.opp!==me.peer&&ps.some(p=>p.peer===o.presence.opp)){leave(t2('その部屋は満員でした。','That room is full.'));return}}
  if(o){M.gone=0;M.peer=o.peer}else if(M.peer&&!M.gone)M.gone=performance.now();
  if(o){const q=o.presence;M.names[1-M.seat]=cleanName(q.name);
    if(M.seat===1&&okM(q.m)&&(!M.m||q.m.r!==M.m.r))setRound({...q.m,w:[...q.m.w]});
    else if(M.seat===1&&okM(q.m))M.m.w=[...q.m.w];
    if(M.m&&q.r===M.m.r){M.ready=q.r;M.theirs=q.again===M.m.r?M.m.r:0;
      if(M.g.rt){if(q.L&&typeof q.L==='object')M.x.L[1-M.seat]=M.g.clean(q.L)}
      else if(Array.isArray(q.log)&&q.log.length>M.log.length&&q.log.length<400){const s=replay(q.log);if(s){const one=q.log.length===M.log.length+1,prev=M.s;M.log=structuredClone(q.log);M.s=s;M.anim=one&&M.g.anim?M.g.anim(prev,M.log.at(-1)):null;M.tm=performance.now();M.ui={t0:M.tm};if(one)fxOn(s.fx)}}
      if(M.seat===0){if(q.want&&q.want.r===M.m.r&&int(q.want.g,G.length)){startRound(q.want.g);return}if(M.again===M.m.r&&M.theirs){startRound(M.m.g);return}}}
  }
  M.names[M.seat]=myName();push();hud()}

const lobby=v=>room?.presence({wait:v}).catch(()=>{});
async function enter(name,seat,g,saved){
  $('note').textContent=t2('部屋に入っています…','Joining the room…');
  try{const r=await room.join(name);newMatch({online:true,seat,mine:[seat],room:r,names:['','']});lastSent='';
    r.onPeers(sync,()=>{if(M&&M.room===r)leave(t2('部屋との接続が切れました。もう一度入ってください。','The connection to the room was lost. Join again.'))});
    if(seat===0){if(saved&&okM(saved.m)){setRound(saved.m);const s=!M.g.rt&&Array.isArray(saved.log)&&replay(saved.log);if(s){M.s=s;M.log=saved.log;if(s.win!==undefined)M.settled=true}else if(M.g.rt)startRound(saved.m.g)}else startRound(g)}
    else if(saved&&saved.m&&G[saved.m.g]?.rt)M.rejoin=true;
    sync()}
  catch(e){note(e&&e.code==='not_permitted'?MSG.noJoin():t2('部屋に入れませんでした。少し待ってからもう一度押してください。','Couldn’t join the room. Wait a moment, then tap again.'))}}
function leave(msg){const r=M&&M.room;M=null;picking=false;store.set(SS,'sk-match',null);r?.leave().catch(()=>{});lobby(null);view();note(msg)}

/* ---------- 画面 ---------- */
/* 置き場所によって変わる案内文。別の置き場所では、読み込みの前に window.MB_MSG で差し替える */
const MSG={noJoin:()=>t2('このアカウントでは部屋に入れません。「1台で2人」なら遊べます。','This account can’t join rooms. You can still play on one device.'),
  noRoom:()=>t2('この画面ではオンラインにつながりません。Claudeにログインし、ページに招待されている必要があります。「1台で2人」はそのまま遊べます。','Online play isn’t available here. You need to be signed in to Claude and invited to this page. You can still play on one device.'),
  online:()=>t2('ゲームを選ぶと部屋ができます。相手がこのページを開くと、下の一覧にあなたの部屋が出ます。','Pick a game to open a room. When your opponent opens this page, your room appears in the list below.'),...(window.MB_MSG||{})};
function note(m){$('note').textContent=m||(picking?t2('遊びたいゲームを選ぶと、すぐ始まります。','Pick a game and it starts right away.'):mode==='lo'?t2('ゲームを選ぶと始まります。1つの画面を2人で使います。','Pick a game to start. You both play on this screen.'):room?MSG.online():wait?t2('接続しています…','Connecting…'):MSG.noRoom())}
function view(){const h=!M||picking;$('home').hidden=!h;$('play').hidden=h;$('back').hidden=!picking;$('ttl').textContent=picking?t2('ゲームを選ぶ','Pick a game'):t2('モノクロバトル','Mono Battle');
  document.querySelector('.seg').hidden=$('nameBox').hidden=picking;$('open').hidden=picking||mode==='lo';if(h)note();else{hud();size()}
  if(M&&M.online)lobby(M.seat===0?{room:M.room.name,name:myName(),g:M.m?M.m.g:0,full:M.opp?1:0}:null)}
let openKey='';
function rooms(){if(!room)return;const l=room.peers().filter(p=>!p.sameTab&&p.presence.wait&&typeof p.presence.wait==='object').map(p=>p.presence.wait).filter(w=>typeof w.room==='string'&&/^g-[a-z0-9]{6}$/.test(w.room)&&int(w.g,G.length)&&!w.full);
  const k=JSON.stringify(l);if(k===openKey)return;openKey=k;$('open').replaceChildren(...l.map(w=>{const li=document.createElement('li'),s=document.createElement('span'),b=document.createElement('button');s.textContent=t2(`${cleanName(w.name)||'ななし'}さんが「${G[w.g].name}」で待っています`,`${cleanName(w.name)||'Guest'} is waiting to play ${gn(G[w.g])}`);b.textContent=t2('対戦する','Play');b.className='main';b.onclick=()=>enter(w.room,1);li.append(s,b);return li}))}
let lobbyKey='';
function hud(){
  if(!M)return;const lk=M.online&&M.seat===0?`${M.m&&M.m.g}|${!!M.opp}|${myName()}`:'';if(lk&&lk!==lobbyKey){lobbyKey=lk;lobby({room:M.room.name,name:myName(),g:M.m?M.m.g:0,full:M.opp?1:0})}
  if(!M.m){$('msg').textContent=t2('相手の画面とつないでいます…','Connecting to your opponent…');$('gname').textContent='';$('rule').textContent='';$('acts').hidden=$('sp0').hidden=$('sp1').hidden=true;return}
  const g=M.g,win=g.rt?g.result(M.x.L):M.s.win,alone=M.online&&!M.peer,gone=M.online&&M.gone&&performance.now()-M.gone>3000;
  const busy=M.anim||(!g.rt&&performance.now()-M.tm<400);
  if(win!==undefined&&!M.settled&&!busy){M.settled=true;if(win>=0&&(!M.online||M.seat===0)){M.m.w[win]++;push()}}
  M.done=M.settled&&win!==undefined?win:undefined;const over=M.done!==undefined;
  const turn=!g.rt&&!over&&!alone?M.s.turn:-1;
  for(const i of[0,1]){const e=$('p'+i);e.className=turn===i?'now':'';e.children[0].textContent=M.online&&i!==M.seat&&alone?t2('待機中','Waiting'):(i?'○ ':'● ')+(M.names?M.names[i]||t2('ななし','Guest'):side(i));e.children[1].textContent=M.m.w[i]}
  $('gname').textContent=gn(g);const ru=gr(g,!M.online);if($('rule').textContent!==ru)$('rule').textContent=ru;
  let t;if(alone)t=t2('相手を待っています','Waiting for an opponent');else if(gone)t=t2('相手の接続が切れました。戻るのを待っています','Opponent disconnected. Waiting for them to return');
  else if(over)t=win<0?t2('引き分け','Draw'):M.online?(win===M.seat?t2('あなたの勝ち','You win'):t2('あなたの負け','You lose')):(win?t2('白の勝ち','White wins'):t2('黒の勝ち','Black wins'));
  else if(g.rt)t=M.online?(M.seat?t2('あなたは白','You are white'):t2('あなたは黒','You are black')):t2('黒 対 白','Black vs white');
  else t=(M.online?(M.s.turn===M.seat?t2('あなたの番','Your turn'):t2('相手の番','Their turn')):(M.s.turn?t2('白の番','White’s turn'):t2('黒の番','Black’s turn')));
  if(!g.rt&&g.info&&!alone&&!gone)t+=t2('　','. ')+g.info(M.s);
  if(over&&M.online&&!gone){if(M.again===M.m.r)t+=t2('　相手の返事待ち','. Waiting for their reply');else if(M.theirs)t+=t2('　相手はもう一回を希望','. They want a rematch')}
  if($('msg').textContent!==t)$('msg').textContent=t;$('acts').hidden=!over;$('again').disabled=M.again===M.m.r;
  // 必殺技のボタン。1台で遊ぶときは黒と白の2つを出す
  for(const i of[0,1]){const b=$('sp'+i),show=!!g.sp&&M.mine.includes(i)&&!over&&!alone;if(b.hidden!==!show){b.hidden=!show;if(show)size()}if(!show)continue;
    const on=g.rt?!!g.spOn?.(M.x,i):!!M.ui.sp&&M.s.turn===i,ok=g.rt?running()&&g.spOk(M.x,i):canMove()&&M.s.turn===i&&g.spOk(M.s,i),lb=(M.online?'':side(i)+t2('の',': '))+t2(...g.sp)+(on?t2(' 準備OK',' ready'):'');
    b.disabled=!ok&&!on;b.className=on?'on':'';if(b.textContent!==lb)b.textContent=lb}
}
function spTap(i){if(!M||!M.g||!M.g.sp)return;const g=M.g;if(g.rt){if(running()&&g.spOk(M.x,i)){g.spUse(M.x,i);push()}}else if(canMove()&&M.s.turn===i&&(M.ui.sp||g.spOk(M.s,i)))M.ui.sp=!M.ui.sp;hud()}
$('rule').onclick=()=>{$('rule').classList.toggle('open');size()};
$('sp0').onclick=()=>spTap(0);$('sp1').onclick=()=>spTap(1);

$('tiles').innerHTML=G.map((g,i)=>`<button data-g="${i}"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${ICONS[g.id]}</svg><b></b></button>`).join('');
function setLang(v){en=v;document.documentElement.lang=en?'en':'ja';
  for(const[i,ja,e]of[['nameL','名前','Name'],['mOn','オンライン','Online'],['mLo','1台で2人','One device'],['back','対戦にもどる','Back to match'],['quit','退出','Leave'],['chg','ゲームを変える','Change game'],['again','もう一回','Play again'],['other','ほかのゲーム','Other games'],['lang','English','日本語']])$(i).textContent=t2(ja,e);
  $('name').placeholder=t2('ななし','Guest');$('lang').lang=en?'ja':'en';$('lang').setAttribute('aria-label',t2('Switch to English','日本語に切り替える'));document.title=t2('モノクロバトル','Mono Battle');
  cv.setAttribute('aria-label',t2('ゲーム画面','Game board'));$('open').setAttribute('aria-label',t2('待っている部屋','Open rooms'));document.querySelector('.seg').setAttribute('aria-label',t2('遊び方','How to play'));
  document.querySelectorAll('#tiles b').forEach((b,i)=>b.textContent=gn(G[i]));openKey='';rooms();view()}
$('lang').onclick=()=>{setLang(!en);store.set(LS,'sk-lang',en?'en':'ja')};
$('tiles').onclick=e=>{const b=e.target.closest('button');if(!b)return;const g=+b.dataset.g;
  if(picking){if(M.online&&M.seat===1){M.want={g,r:M.m.r};picking=false;push();view()}else startRound(g);return}
  if(mode==='lo'){newMatch({});startRound(g)}
  else if(room){let c;do c='g-'+Array.from({length:6},()=>'abcdefghjkmnpqrstuvwxyz23456789'[Math.random()*31|0]).join('');while(room.peers().some(p=>p.presence.wait?.room===c));enter(c,0,g)}
  else note()};
const setMode=v=>{mode=v;$('mOn').className=v==='on'?'on':'';$('mLo').className=v==='lo'?'on':'';$('mOn').setAttribute('aria-pressed',v==='on');$('mLo').setAttribute('aria-pressed',v==='lo');view()};
$('mOn').onclick=()=>setMode('on');$('mLo').onclick=()=>setMode('lo');
$('name').value=store.get(LS,'sk-name')||'';$('name').oninput=()=>store.set(LS,'sk-name',$('name').value);
$('quit').onclick=()=>leave();$('back').onclick=()=>{picking=false;view()};
$('chg').onclick=$('other').onclick=()=>{if(!M.m)return;picking=true;view();$('home').scrollIntoView()};
$('again').onclick=()=>{if(!M.online)return startRound(M.m.g);M.again=M.m.r;push();sync()};

/* ---------- キャンバスと入力 ---------- */
const cv=$('cv'),cx=cv.getContext('2d');let sc=1;
function size(){if(!M||!M.g||$('play').hidden)return;const r=$('wrap').getBoundingClientRect(),H=M.g.H,k=Math.min((r.width-16)/600,(r.height-16)/H);if(k<=0)return;const d=Math.min(3,devicePixelRatio||1);cv.style.width=600*k+'px';cv.style.height=H*k+'px';cv.width=Math.round(600*k*d);cv.height=Math.round(H*k*d);sc=k*d}
const ro=new ResizeObserver(size);ro.observe($('wrap'));
const flipped=()=>M.online&&M.seat===1&&(M.g.rt?M.g.flip:M.g.rot); // 白の人には盤を180度回して見せるゲーム
const raw=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*600,(e.clientY-r.top)/r.height*M.g.H]};
const pos=e=>{const[x,y]=raw(e);return[clamp(x,0,599.9),clamp(y,0,M.g.H-.1)]};
const world=(x,y)=>flipped()?[600-x,M.g.H-y]:[x,y];
const ready=()=>M&&M.m&&!picking&&!(M.online&&(!M.peer||M.gone));
const canMove=()=>ready()&&!M.g.rt&&M.s.win===undefined&&!M.anim&&M.mine.includes(M.s.turn)&&performance.now()-M.tm>=(M.g.hold?M.g.hold(M.s):0);
const running=()=>ready()&&M.g.rt&&M.x.go&&M.x.el>=0&&M.done===undefined;
const seatAt=(x,y)=>M.online?M.seat:M.g.split==='x'?(x<300?0:1):(y<M.g.H/2?1:0);
const holds=new Map;
cv.addEventListener('pointerdown',e=>{if(!M||!M.g)return;e.preventDefault();const[x,y]=pos(e);try{cv.setPointerCapture(e.pointerId)}catch{}
  if(M.g.rt){const s=seatAt(x,y);holds.set(e.pointerId,s);if(running()){M.g.press?.(M.x,s);slide(s,x);M.g.down?.(M.x,s,...world(x,y),e.pointerId)}}
  else if(canMove()){const[wx,wy]=world(x,y);if(M.g.drag){const o=M.g.grab(wx,wy,M.s);if(o)M.drag={x0:wx,y0:wy,x:wx,y:wy,o,id:e.pointerId}}else M.ptr=[wx,wy]}});
const slide=(s,x)=>M.g.point?.(M.x,s,M.online&&M.seat===1?600-x:x);
cv.addEventListener('pointermove',e=>{if(!M||!M.g)return;if(M.g.rt){const s=holds.get(e.pointerId)??(e.pointerType==='mouse'&&M.online?M.seat:undefined);if(s!==undefined&&running()){const[x,y]=pos(e);slide(s,x);if(holds.has(e.pointerId))M.g.move?.(M.x,s,...world(x,y),e.pointerId)}}
  else if(M.drag){if(e.pointerId===M.drag.id)[M.drag.x,M.drag.y]=world(...raw(e))}else M.ptr=world(...pos(e))});
cv.addEventListener('pointerup',e=>{const s=holds.get(e.pointerId);holds.delete(e.pointerId);if(!M||!M.g)return;
  if(M.g.rt){if(s!==undefined&&M.x)M.g.up?.(M.x,s,...world(...pos(e)),e.pointerId);return}
  if(M.drag){if(e.pointerId!==M.drag.id)return;const m=M.g.release(M.drag,M.ui);M.drag=null;if(m&&canMove())play(m)}
  else if(!M.g.drag&&canMove()&&M.ptr){const p=world(...pos(e));if(e.pointerType!=='mouse')M.ptr=null;M.ui.me=M.online?M.seat:0;M.ui.local=!M.online;const m=M.g.tap?M.g.tap(p[0],p[1],M.s,M.ui):M.g.hit(p[0],p[1],M.s);if(m!=null&&!(typeof m==='number'&&m<0))play(m)}});
cv.addEventListener('pointercancel',e=>{const s=holds.get(e.pointerId);holds.delete(e.pointerId);if(M){if(s!==undefined&&M.g&&M.g.rt&&M.x)M.g.up?.(M.x,s,0,0,e.pointerId);M.drag=null;M.ptr=null}});
cv.addEventListener('pointerleave',()=>{if(M&&!M.drag)M.ptr=null});
$('play').addEventListener('touchmove',e=>e.preventDefault(),{passive:false});$('play').addEventListener('contextmenu',e=>e.preventDefault()); // iPhone: 画面の揺れと長押しメニューを止める
const down=new Set;
addEventListener('keydown',e=>{if(!M||!M.g||!M.g.rt||picking||/INPUT|BUTTON/.test(e.target.tagName)&&e.code!=='ArrowLeft'&&e.code!=='ArrowRight')return;down.add(e.code);const s=e.code==='Space'?M.mine[0]:e.code==='Enter'&&!M.online?1:-1;if(s<0)return;e.preventDefault();if(!e.repeat&&running())M.g.press?.(M.x,s)});
addEventListener('keyup',e=>down.delete(e.code));addEventListener('blur',()=>down.clear());

/* ---------- 毎フレーム ---------- */
let prevT=0,hudT=0;
function frame(now){requestAnimationFrame(frame);const dt=Math.min(100,now-prevT);prevT=now;if(!M||!M.g||$('play').hidden)return;
  const g=M.g,c=cx;
  if(g.rt){const x=M.x;x.now=now;const ok=ready()&&(!M.online||M.ready===M.m.r);
    if(ok&&!x.go){x.go=1;x.el=-2400}
    if(M.rejoin&&ok){M.rejoin=false;M.want={g:M.m.g,r:M.m.r};push()}
    if(ok&&M.done===undefined){x.el+=dt;if(x.el>=0){g.frame?.(x);x.acc+=dt;while(x.acc>=1000/60){x.acc-=1000/60;
      if(g.keys)for(const s of M.mine){const f=M.online&&M.seat===1?-1:1,[l,r]=s===M.mine[0]?['ArrowLeft','ArrowRight']:['KeyA','KeyD'];if(down.has(l))g.keys(x,s,-f);if(down.has(r))g.keys(x,s,f)}
      if(g.result(x.L)===undefined){x.fr++;g.step(x)}}}}
    if(M.online&&now-lastPush>40)push();
  }else if(M.anim){M.acc=(M.acc||0)+dt;while(M.anim&&M.acc>=1000/60){M.acc-=1000/60;if(!M.anim.step()){M.anim=null;M.tm=now}}}
  const fa=M.fxT?now-M.fxT:9e9;
  c.setTransform(sc,0,0,sc,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.fillStyle=W;c.fillRect(0,0,600,g.H);c.lineCap='butt';c.lineJoin='round';c.setLineDash([]);
  c.save();if(fa<380&&!calm)c.translate((Math.random()-.5)*16,(Math.random()-.5)*16); // 必殺技の直後は画面を揺らす
  if(g.rt){g.draw(c,M.x);const e=M.x.el;if(M.x.go&&e<0){c.fillStyle=W;c.beginPath();c.arc(300,g.H/2,110,0,TAU);c.fill();c.lineWidth=8;c.strokeStyle=B;c.stroke();text(c,Math.ceil(-e/800),300,g.H/2,120)}}
  else{if(flipped()){c.translate(600,g.H);c.rotate(Math.PI)}g.draw(c,M.anim?M.anim.s:M.s,{t:now-M.tm,now,can:canMove(),ptr:M.ptr,drag:M.drag,ui:M.ui,me:M.online?M.seat:0,local:!M.online})}
  c.restore();c.globalAlpha=1;c.globalCompositeOperation='source-over';
  if(fa<1100)fxDraw(c,g.H,fa,t2(...M.fxL));
  if(now-hudT>120){hudT=now;hud()}}
requestAnimationFrame(frame);
setInterval(()=>{if(M&&M.online)sync()},1000);
{const l=store.get(LS,'sk-lang');setLang(l?l==='en':!/^ja/i.test(navigator.language||'ja'))}

/* ---------- オンライン接続 ---------- */
(async()=>{let r=null;try{r=await window.claude?.use?.('room')}catch{}wait=false;if(!r){if(!M)setMode('lo');note();return}
  room=r;r.onPeers(rooms,()=>{room=null;openKey='';$('open').replaceChildren();if(M&&M.online)leave();note(t2('オンライン接続が切れました。「1台で2人」はそのまま遊べます。','The online connection was lost. You can still play on one device.'))});
  if(!M){note();const s=store.get(SS,'sk-match');if(s&&/^g-[a-z0-9]{6}$/.test(s.room)&&(s.seat===0||s.seat===1))enter(s.room,s.seat,0,s)}})();
