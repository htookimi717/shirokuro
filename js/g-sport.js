/* ---------- ミニスポーツ（手番制）。必殺技は1試合に1回 ---------- */

/* PK戦: ゴールの5か所（0左上 1右上 2左下 3右下 4中央）。手は 場所+必殺なら5 */
{const Z=[[150,150],[450,150],[150,310],[450,310],[300,230]];
G.push({id:'pk',name:'PK戦',H:800,rule:'ける人がゴールの5か所から1つ選び、守る人も1か所選ぶ。同じ場所なら止められる。5本ずつ。必殺シュートは同じ場所でも入り、必殺セーブは普通のシュートを必ず止める。必殺技は1試合に1回。',localRule:'選ぶときは相手に見えないように。',en:['Penalties','The kicker picks one of five spots and the keeper picks one too. Same spot means a save. Five kicks each. A power shot scores even on the same spot, and a super save stops any normal shot. One special per match.',' Hide your pick from the other player.'],
 sp:['必殺技','Special'],spOk:(s,i)=>s.sp[i]>0,
 init:(_,f)=>({sc:[0,0],kn:[0,0],hist:[[],[]],kicker:f,ph:0,z:0,zs:0,sp:[1,1],turn:f,res:null}),
 apply(s,m){if(!int(m,10))return false;const z=m%5,spc=m>4?1:0,t=s.turn;if(spc&&!s.sp[t])return false;if(spc)s.sp[t]--;
  if(s.ph===0){s.z=z;s.zs=spc;s.ph=1;s.turn=1-t;s.res=null;return true}
  const k=s.kicker,goal=s.zs?!(spc&&z===s.z):!(spc||z===s.z);
  s.res={kz:s.z,gz:z,ks:s.zs,gs:spc,goal,k};if(goal)s.sc[k]++;s.kn[k]++;s.hist[k].push(goal?1:0);
  if(s.zs||spc)s.fx=s.zs&&spc?['必殺対決','SPECIAL CLASH']:s.zs?['必殺シュート','POWER SHOT']:['必殺セーブ','SUPER SAVE'];
  s.ph=0;s.kicker=1-k;s.turn=s.kicker;const[a,b]=s.kn;
  if(a===b&&a>=5&&s.sc[0]!==s.sc[1])s.win=s.sc[0]>s.sc[1]?0:1;else if(a===b&&a>=10)s.win=-1;
  else if(a<=5&&b<=5){if(s.sc[0]>s.sc[1]+5-b)s.win=0;else if(s.sc[1]>s.sc[0]+5-a)s.win=1}
  return true},
 tap(x,y,s,ui){const z=Math.hypot(x-300,y-230)<62?4:inR(x,y,60,80,480,300)?(y<230?0:2)+(x<300?0:1):-1;return z<0?-1:z+(ui.sp?5:0)},
 hold:s=>s.res&&s.ph===0?1900:0,info:s=>bw(s.sc[0],s.sc[1]),
 draw(c,s,v){const r=s.res&&s.ph===0?s.res:null,t=r?v.t:0,ks=r?r.k:s.kicker;
  c.fillStyle='#ddd';c.fillRect(0,400,600,400);for(let i=1;i<12;i++)line(c,60+i*40,80,60+i*40,380,1,'#bbb');for(let i=1;i<8;i++)line(c,60,80+i*38,540,80+i*38,1,'#bbb');
  c.lineWidth=12;c.strokeStyle=B;c.strokeRect(60,80,480,300);line(c,0,400,600,400,4);
  if(v.can)Z.forEach(([x,y],i)=>{c.beginPath();c.arc(x,y,i===4?56:62,0,TAU);c.setLineDash([10,8]);c.lineWidth=v.ui.sp?8:4;c.strokeStyle=B;c.stroke();c.setLineDash([])});
  // 守る人
  const gk=r?Z[r.gz]:[300,250],q=r?Math.min(1,t/450):0,gx=300+(gk[0]-300)*q,gy=270+(gk[1]-250)*q*.9;
  c.save();c.translate(gx,gy);c.rotate(r?(gk[0]-300)/150*.9*q:0);c.fillStyle=ks?B:W;c.strokeStyle=B;c.lineWidth=5;c.beginPath();c.roundRect(-26,-40,52,90,16);c.fill();c.stroke();c.beginPath();c.arc(0,-62,22,0,TAU);c.fill();c.stroke();line(c,-26,-28,-62,-64,10);line(c,26,-28,62,-64,10);c.restore();
  if(r&&r.gs&&t<1500){c.beginPath();c.arc(gx,gy,120,0,TAU);c.lineWidth=8;c.strokeStyle=B;c.setLineDash([16,10]);c.stroke();c.setLineDash([])}
  // 球
  let bx=300,by=640,br=26;if(r){const[zx,zy]=Z[r.kz];bx=300+(zx-300)*q;by=640+(zy-640)*q;br=26-10*q;if(!r.goal&&t>450){const u=Math.min(1,(t-450)/500);by=zy+u*210;bx=zx+(zx<300?-1:1)*u*70}
   if(r.ks&&t<600)for(let i=1;i<6;i++){const p=Math.max(0,q-.07*i);c.globalAlpha=.5-.08*i;c.beginPath();c.arc(300+(zx-300)*p,640+(zy-640)*p,26-10*p,0,TAU);c.fillStyle=B;c.fill()}c.globalAlpha=1}
  c.beginPath();c.arc(bx,by,br,0,TAU);c.fillStyle=W;c.fill();c.lineWidth=4;c.strokeStyle=B;c.stroke();c.fillStyle=B;c.beginPath();c.arc(bx,by,br*.38,0,TAU);c.fill();
  // ける人
  if(!r||t<200){c.fillStyle=ks?W:B;c.strokeStyle=B;c.lineWidth=5;c.beginPath();c.roundRect(214,640,44,80,14);c.fill();c.stroke();c.beginPath();c.arc(236,618,20,0,TAU);c.fill();c.stroke()}
  if(r&&t>500)text(c,r.goal?t2('ゴール！','GOAL!'):t2('セーブ！','SAVED!'),300,500,64);
  else if(v.can)text(c,s.ph===0?t2('ける場所を選ぶ','Pick where to kick'):t2('守る場所を選ぶ','Pick where to dive'),300,440,28);else if(!r&&s.win===undefined)text(c,t2('相手が選んでいます','They are choosing'),300,440,26,'#777');
  for(const o of[0,1]){const y=726+o*38;text(c,side(o),en?64:50,y,20);for(let i=0;i<Math.max(5,s.kn[o]);i++){const h=s.hist[o][i],x=150+i*34;c.beginPath();c.arc(x,y,11,0,TAU);c.lineWidth=3;c.strokeStyle=B;if(h===1){c.fillStyle=B;c.fill()}else c.stroke();if(h===0){line(c,x-7,y-7,x+7,y+7,3);line(c,x+7,y-7,x-7,y+7,3)}}}}})}

/* カーリング: 手は [dx,dy,必殺なら1] */
{const stone0=(o,sp)=>({x:300,y:700,vx:0,vy:0,r:sp?32:24,m:sp?3:1,f:.11,o,sp:sp?1:0});
const shoot=(s,m)=>{const b=stone0(s.turn,m[2]),k=m[2]?.17:.15;b.vx=m[0]*k;b.vy=m[1]*k;s.st.push(b);if(m[2])s.sp[s.turn]--;s.n[s.turn]--};
const near=s=>{let best=1e9,w=null;for(const b of s.st){const d=(b.x-300)*(b.x-300)+(b.y-200)*(b.y-200);if(d<best){best=d;w=b}}return w};
G.push({id:'cu',name:'カーリング',H:800,rule:'下のストーンを後ろに引いて離す。4個ずつ投げ、円の中心にいちばん近いストーンの持ち主が勝ち。必殺ストーンは大きくて重い。1試合に1回。',en:['Curling','Pull the stone back and let go. Four stones each. Whoever owns the stone closest to the centre wins. The power stone is bigger and heavier, once per match.'],
 sp:['必殺ストーン','Power stone'],spOk:(s,i)=>s.sp[i]>0,
 init:(_,f)=>({st:[],n:[4,4],sp:[1,1],turn:f}),
 apply(s,m){if(!okFlick(m)||m.length>3||m[1]>=0||(m[2]!==undefined&&(m[2]!==1||!s.sp[s.turn])))return false;if(m[2])s.fx=['必殺ストーン','POWER STONE'];
  shoot(s,m);for(let i=0;i<3000&&cStep(s.st);i++);
  s.st=s.st.filter(b=>!(b.x<b.r||b.x>600-b.r||b.y<b.r||b.y>560));for(const b of s.st){b.vx=b.vy=0;b.hit=0}const t=s.turn; // 枠の外と、手前の線を越えなかった石は取り除く
  if(s.n[0]+s.n[1]===0){const w=near(s);s.win=w?w.o:-1}s.turn=s.n[1-t]>0?1-t:t;return true},
 anim(p,m){const s=structuredClone(p);shoot(s,m);return{s,step:()=>cStep(s.st)}},
 drag:true,grab:(x,y)=>Math.hypot(x-300,y-700)<110?[]:null,
 release(d,ui){const m=flick(d);return m&&m[1]<0?(ui.sp?[...m,1]:m):null},
 info:s=>t2(`残り 黒${s.n[0]}個 白${s.n[1]}個`,`Stones left: Black ${s.n[0]}, White ${s.n[1]}`),
 draw(c,s,v){c.fillStyle='#eee';c.fillRect(0,0,600,800);for(const[r,f]of[[150,B],[100,W],[50,'#999'],[14,W]]){c.beginPath();c.arc(300,200,r,0,TAU);c.fillStyle=f;c.fill();c.lineWidth=3;c.strokeStyle=B;c.stroke()}
  line(c,0,560,600,560,4,'#999');c.lineWidth=8;c.strokeStyle=B;c.strokeRect(4,4,592,792);
  const stone=b=>{c.beginPath();c.arc(b.x,b.y,b.r,0,TAU);c.fillStyle=b.o?W:B;c.fill();c.lineWidth=5;c.strokeStyle=B;c.stroke();c.beginPath();c.arc(b.x,b.y,b.r*.5,0,TAU);c.lineWidth=4;c.strokeStyle=b.o?B:W;c.stroke();if(b.sp){c.beginPath();c.arc(b.x,b.y,b.r*.2,0,TAU);c.fillStyle=b.o?B:W;c.fill()}};
  s.st.forEach(stone);
  if(s.win!==undefined&&s.win>=0){const b=near(s);c.beginPath();c.arc(b.x,b.y,b.r+12,0,TAU);c.setLineDash([8,6]);c.lineWidth=5;c.strokeStyle='#777';c.stroke();c.setLineDash([])}
  if(v.can){stone(stone0(s.turn,v.ui.sp));if(v.drag){const m=flick(v.drag);if(m&&m[1]<0)aim(c,300,700,m[0],m[1])}else{c.setLineDash([10,10]);c.beginPath();c.arc(300,700,70,0,TAU);c.lineWidth=4;c.strokeStyle='#777';c.stroke();c.setLineDash([])}}}})}

/* ボウリング: 3フレーム、1フレーム2投。ストライクは+5点、スペアは+2点 */
{const pins=()=>{const o=[];for(let r=0;r<4;r++)for(let i=0;i<=r;i++)o.push({x:300+(i-r/2)*58,y:250-r*50,vx:0,vy:0,r:15,m:.5,f:.22,pin:1});return o};
const sim=(s,m)=>{const sp=m[2],os=[{x:300,y:720,vx:m[0]*.2,vy:m[1]*.2,r:sp?46:27,m:sp?9:4,f:.012,ball:1}];pins().forEach((p,i)=>{if(s.st[i]){p.i=i;os.push(p)}});return os};
const step=os=>{const l=cStep(os);for(const o of os)if(!o.out&&(o.y<30||o.y>830||o.x<100||o.x>500))o.out=1;return l&&os.some(o=>!o.out&&(o.vx||o.vy))};
G.push({id:'bw',name:'ボウリング',H:800,rule:'下の球を後ろに引いて離す。3フレームずつ、1フレーム2投。倒したピンの数が点になり、ストライクは5点、スペアは2点のおまけ。必殺メガボールは球が大きくなる。1試合に1回。',en:['Bowling','Pull the ball back and let go. Three frames each, two balls a frame. Each pin is a point, with 5 extra for a strike and 2 for a spare. The mega ball is much bigger, once per match.'],
 sp:['必殺メガボール','Mega ball'],spOk:(s,i)=>s.sp[i]>0,
 init:(_,f)=>({st:Array(10).fill(true),fr:[0,0],th:0,sc:[0,0],sp:[1,1],turn:f,msg:0}),
 apply(s,m){if(!okFlick(m)||m.length>3||m[1]>=0||(m[2]!==undefined&&(m[2]!==1||!s.sp[s.turn])))return false;const t=s.turn;if(m[2]){s.sp[t]--;s.fx=['必殺メガボール','MEGA BALL']}
  const os=sim(s,m);for(let i=0;i<2500&&step(os);i++);let n=0;for(const o of os)if(o.pin&&o.hit){s.st[o.i]=false;n++}
  const all=s.st.every(v=>!v);s.sc[t]+=n+(all?(s.th===0?5:2):0);s.msg=all?(s.th===0?1:2):0;s.down=n;
  if(all||s.th===1){s.st=Array(10).fill(true);s.th=0;s.fr[t]++;if(s.fr[1-t]<3)s.turn=1-t;else if(s.fr[t]>=3)s.win=s.sc[0]>s.sc[1]?0:s.sc[1]>s.sc[0]?1:-1}else s.th=1;return true},
 anim(p,m){const s=structuredClone(p);s.os=sim(p,m);return{s,step:()=>step(s.os)}},
 drag:true,grab:(x,y)=>Math.hypot(x-300,y-720)<110?[]:null,
 release(d,ui){const m=flick(d);return m&&m[1]<0?(ui.sp?[...m,1]:m):null},
 info:s=>bw(s.sc[0],s.sc[1])+(s.win===undefined?t2(`　${s.fr[s.turn]+1}フレーム目の${s.th+1}投目`,`. Frame ${s.fr[s.turn]+1}, ball ${s.th+1}`):''),
 draw(c,s,v){c.fillStyle=B;c.fillRect(0,0,600,800);c.fillStyle='#777';c.fillRect(48,0,44,800);c.fillRect(508,0,44,800);c.fillStyle='#e6e6e6';c.fillRect(100,0,400,800);for(let x=150;x<500;x+=50)line(c,x,0,x,800,1,'#ccc');
  const pin=(x,y,dn)=>{c.beginPath();c.arc(x,y,15,0,TAU);c.fillStyle=dn?'#999':W;c.fill();c.lineWidth=4;c.strokeStyle=B;c.stroke();if(!dn){c.beginPath();c.arc(x,y,6,0,TAU);c.fillStyle=B;c.fill()}};
  const ball=(x,y,r)=>{c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=B;c.fill();c.lineWidth=3;c.strokeStyle=W;c.stroke();c.fillStyle=W;for(const[a,b]of[[-.3,-.3],[.25,-.35],[0,.1]]){c.beginPath();c.arc(x+a*r,y+b*r,r*.14,0,TAU);c.fill()}};
  if(s.os){for(const o of s.os)if(!o.out)o.ball?ball(o.x,o.y,o.r):pin(o.x,o.y,o.hit)}
  else{pins().forEach((p,i)=>s.st[i]&&pin(p.x,p.y));if(s.down!==undefined&&v.t<1500&&s.win===undefined||s.win!==undefined&&s.down!==undefined)text(c,s.msg===1?t2('ストライク','STRIKE'):s.msg===2?t2('スペア','SPARE'):t2(`${s.down}本`,`${s.down} down`),300,440,s.msg?64:48);
   if(v.can){ball(300,720,v.ui.sp?46:27);if(v.drag){const m=flick(v.drag);if(m&&m[1]<0)aim(c,300,720,m[0],m[1])}}}}})}

/* パターゴルフ: 3ホールの合計打数。壁は長方形 */
{const CS=[{s:[300,700],h:[300,130],w:[[220,390,160,36]]},{s:[110,710],h:[490,120],w:[[0,450,380,34],[220,250,380,34]]},{s:[300,720],h:[300,110],w:[[90,540,170,30],[340,540,170,30],[215,340,170,30],[60,200,150,30],[390,200,150,30]]}];
const set=s=>{const[x,y]=CS[s.hl].s;s.b=[{x:x-18,y,vx:0,vy:0,n:0,in:0},{x:x+18,y,vx:0,vy:0,n:0,in:0}];s.turn=s.f0};
function tick(b,H){ // 1コマ進める。球が動いていれば true
  for(let k=0;k<2;k++){b.x+=b.vx/2;b.y+=b.vy/2;
   if(b.x<32){b.x=64-b.x;b.vx=-b.vx*.8}if(b.x>568){b.x=1136-b.x;b.vx=-b.vx*.8}if(b.y<32){b.y=64-b.y;b.vy=-b.vy*.8}if(b.y>768){b.y=1536-b.y;b.vy=-b.vy*.8}
   for(const[x,y,w,h]of H.w){const cx=b.x<x?x:b.x>x+w?x+w:b.x,cy=b.y<y?y:b.y>y+h?y+h:b.y,dx=b.x-cx,dy=b.y-cy,d2=dx*dx+dy*dy;if(d2>=144||d2===0)continue;const d=Math.sqrt(d2),nx=dx/d,ny=dy/d;b.x=cx+nx*12;b.y=cy+ny*12;const vn=b.vx*nx+b.vy*ny;if(vn<0){b.vx-=1.8*vn*nx;b.vy-=1.8*vn*ny}}}
  const hx=b.x-H.h[0],hy=b.y-H.h[1],v2=b.vx*b.vx+b.vy*b.vy;if(hx*hx+hy*hy<324&&v2<64){b.in=1;b.vx=b.vy=0;b.x=H.h[0];b.y=H.h[1];return false}
  const v=Math.sqrt(v2);if(v<=.12){b.vx=b.vy=0;return false}b.vx-=b.vx/v*.12;b.vy-=b.vy/v*.12;return true}
G.push({id:'gf',name:'パターゴルフ',H:800,rule:'自分の球を後ろに引いて離す。穴に入れるまで交互に打つ。3ホールの合計で、打数が少ないほうが勝ち。1ホール6打まで。',en:['Mini golf','Pull your ball back and let go. Take turns until both are in the hole. Three holes, and the fewest strokes wins. Six strokes a hole at most.'],
 init(_,f){const s={hl:0,tot:[0,0],f0:f};set(s);return s},
 apply(s,m){if(!okFlick(m)||m.length!==2)return false;const t=s.turn,b=s.b[t],H=CS[s.hl];b.vx=m[0]*.16;b.vy=m[1]*.16;b.n++;for(let i=0;i<3000&&tick(b,H);i++);b.vx=b.vy=0;
  if(!b.in&&b.n>=6){b.in=1;b.n=7}
  if(s.b[0].in&&s.b[1].in){s.tot[0]+=s.b[0].n;s.tot[1]+=s.b[1].n;if(s.hl>=2){s.fin=1;s.win=s.tot[0]<s.tot[1]?0:s.tot[1]<s.tot[0]?1:-1}else{s.hl++;s.f0=1-s.f0;set(s)}}
  else if(!s.b[1-t].in)s.turn=1-t;return true},
 anim(p,m){const s=structuredClone(p),b=s.b[s.turn],H=CS[s.hl];b.vx=m[0]*.16;b.vy=m[1]*.16;return{s,step:()=>tick(b,H)}},
 drag:true,grab(x,y,s){const b=s.b[s.turn];return Math.hypot(x-b.x,y-b.y)<90?[]:null},release:d=>flick(d),
 info:s=>t2(`${s.hl+1}ホール目　黒${s.tot[0]+(s.fin?0:s.b[0].n)}打 白${s.tot[1]+(s.fin?0:s.b[1].n)}打`,`Hole ${s.hl+1}. Strokes: Black ${s.tot[0]+(s.fin?0:s.b[0].n)}, White ${s.tot[1]+(s.fin?0:s.b[1].n)}`),
 draw(c,s,v){const H=CS[s.hl],[hx,hy]=H.h;c.fillStyle=B;c.fillRect(0,0,600,800);c.fillStyle='#ddd';c.fillRect(20,20,560,760);c.fillStyle=B;for(const[x,y,w,h]of H.w)c.fillRect(x,y,w,h);
  c.beginPath();c.arc(hx,hy,20,0,TAU);c.fill();line(c,hx,hy,hx,hy-74,4);c.beginPath();c.moveTo(hx,hy-74);c.lineTo(hx+42,hy-60);c.lineTo(hx,hy-46);c.fillStyle=B;c.fill();
  s.b.forEach((b,o)=>{if(b.in)return;c.beginPath();c.arc(b.x,b.y,12,0,TAU);c.fillStyle=o?W:B;c.fill();c.lineWidth=4;c.strokeStyle=B;c.stroke()});
  if(v.can){const b=s.b[s.turn];if(v.drag){const m=flick(v.drag);if(m)aim(c,b.x,b.y,m[0],m[1],1.6)}else{c.setLineDash([8,8]);c.beginPath();c.arc(b.x,b.y,44,0,TAU);c.lineWidth=4;c.strokeStyle='#777';c.stroke();c.setLineDash([])}}}})}

/* ダーツ: 手は [x,y,必殺なら1]。照準の位置は時刻から決まる */
{const sight=(ui,now)=>{const p=(now-ui.t0)/1000*(ui.sp?.9:2.6);return[300+235*Math.sin(p*1.7+1),300+235*Math.sin(p*2.3)]};
const score=(x,y)=>{const d=Math.hypot(x-300,y-300);return d<16?15:d>=220?0:10-(d/22|0)};
G.push({id:'dt',name:'ダーツ',H:800,rule:'動く照準が的に重なったときにタップして投げる。中心ほど高得点で、ど真ん中は15点。5本ずつ。必殺の集中を使うと照準がゆっくりになる。1試合に1回。',en:['Darts','Tap to throw when the moving sight is over the target. The centre scores most, and the bullseye is 15. Five darts each. Focus slows the sight down, once per match.'],
 sp:['必殺・集中','Focus'],spOk:(s,i)=>s.sp[i]>0,
 init:(_,f)=>({d:[],n:[5,5],sc:[0,0],sp:[1,1],turn:f}),
 apply(s,m){if(!Array.isArray(m)||m.length<2||m.length>3||!int(m[0],601)||!int(m[1],601)||(m[2]!==undefined&&(m[2]!==1||!s.sp[s.turn])))return false;const t=s.turn,p=score(m[0],m[1]);if(m[2]){s.sp[t]--;s.fx=['必殺・集中','FOCUS']}
  s.d.push([m[0],m[1],t,p]);s.sc[t]+=p;s.n[t]--;if(s.n[0]+s.n[1]===0)s.win=s.sc[0]>s.sc[1]?0:s.sc[1]>s.sc[0]?1:-1;else if(s.n[1-t]>0)s.turn=1-t;return true},
 tap(x,y,s,ui){const[a,b]=sight(ui,performance.now()).map(Math.round);return ui.sp?[a,b,1]:[a,b]},
 hold:()=>700,info:s=>bw(s.sc[0],s.sc[1]),
 draw(c,s,v){for(let i=10;i>0;i--){c.beginPath();c.arc(300,300,i*22,0,TAU);c.fillStyle=i%2?W:B;c.fill()}c.beginPath();c.arc(300,300,220,0,TAU);c.lineWidth=5;c.strokeStyle=B;c.stroke();c.beginPath();c.arc(300,300,16,0,TAU);c.fillStyle='#888';c.fill();
  s.d.forEach(([x,y,o],i)=>{const k=i===s.d.length-1?Math.min(1,v.t/160):1;c.beginPath();c.arc(x,y,10+14*(1-k),0,TAU);c.fillStyle=o?W:B;c.fill();c.lineWidth=5;c.strokeStyle='#888';c.stroke()});
  const l=s.d.at(-1);if(l&&v.t<1200)text(c,'+'+l[3],300,572,60);
  for(const o of[0,1]){text(c,side(o)+' '+s.sc[o],150+o*300,650,34);pips(c,90+o*300,700,s.n[o],5)}
  if(v.can){const[a,b]=sight(v.ui,v.now);c.lineWidth=5;c.strokeStyle='#888';c.beginPath();c.arc(a,b,26,0,TAU);c.stroke();line(c,a-42,b,a+42,b,4,'#888');line(c,a,b-42,a,b+42,4,'#888');text(c,t2('タップで投げる','Tap to throw'),300,760,24,'#777')}}})}
