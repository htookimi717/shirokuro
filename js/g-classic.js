/* ---------- 定番の10種 ---------- */
const LINES=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
const D8=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]];
const oFlips=(b,m,p)=>{if(b[m]>=0)return[];const out=[];for(const[dx,dy]of D8){let x=m%8+dx,y=(m>>3)+dy,r=[];while(x>=0&&x<8&&y>=0&&y<8&&b[y*8+x]===1-p){r.push(y*8+x);x+=dx;y+=dy}if(r.length&&x>=0&&x<8&&y>=0&&y<8&&b[y*8+x]===p)out.push(...r)}return out};
const oAny=(b,p)=>b.some((v,i)=>v<0&&oFlips(b,i,p).length);

G.push({id:'ox',name:'丸バツ',H:600,rule:'たて・よこ・ななめに3つ並べたら勝ち。',en:['Tic-tac-toe','Get three in a row to win.'],
 init:(_,f)=>({b:Array(9).fill(-1),turn:f}),
 apply(s,m){if(!int(m,9)||s.b[m]>=0)return false;s.b[m]=s.turn;s.ln=LINES.find(l=>l.every(i=>s.b[i]===s.turn));if(s.ln)s.win=s.turn;else if(!s.b.includes(-1))s.win=-1;s.last=m;s.turn=1-s.turn;return true},
 hit:(x,y)=>(y/200|0)*3+(x/200|0),
 draw(c,s,v){for(const i of[200,400]){line(c,i,20,i,580,8);line(c,20,i,580,i,8)}
  s.b.forEach((p,i)=>{if(p<0)return;const x=i%3*200+100,y=(i/3|0)*200+100,k=i===s.last?Math.min(1,v.t/180):1;
   if(p){line(c,x-55,y-55,x-55+110*k,y-55+110*k,20);line(c,x+55,y-55,x+55-110*k,y-55+110*k,20)}else{c.beginPath();c.arc(x,y,58,-1.57,-1.57+TAU*k);c.lineWidth=20;c.strokeStyle=B;c.stroke()}});
  if(s.ln&&v.t>200){const[a,,b]=s.ln,p=i=>[i%3*200+100,(i/3|0)*200+100];line(c,...p(a),...p(b),6,'#888')}}});

G.push({id:'rv',name:'オセロ',H:600,rule:'はさんで裏返し、多いほうが勝ち。置ける場所がなければ自動でパス。',en:['Reversi','Trap discs to flip them. Most discs wins. You pass automatically if you have no move.'],
 init(_,f){const b=Array(64).fill(-1);b[27]=b[36]=1;b[28]=b[35]=0;return{b,turn:f}},
 apply(s,m){if(!int(m,64))return false;const f=oFlips(s.b,m,s.turn);if(!f.length)return false;const p=s.turn;s.b[m]=p;f.forEach(i=>s.b[i]=p);s.fl=f;s.last=m;s.pass=false;
  if(oAny(s.b,1-p))s.turn=1-p;else if(oAny(s.b,p))s.pass=true;else{const a=s.b.filter(v=>v===0).length,b=s.b.filter(v=>v===1).length;s.win=a>b?0:b>a?1:-1}return true},
 hit:(x,y)=>(y/75|0)*8+(x/75|0),
 info:s=>bw(s.b.filter(v=>v===0).length,s.b.filter(v=>v===1).length)+(s.pass?t2('（パス）',' (pass)'):''),
 draw(c,s,v){c.fillStyle='#bbb';c.fillRect(0,0,600,600);for(let i=0;i<=8;i++){line(c,i*75,0,i*75,600,2);line(c,0,i*75,600,i*75,2)}
  s.b.forEach((p,i)=>{const x=i%8*75+37.5,y=(i>>3)*75+37.5;if(p<0){if(v.can&&oFlips(s.b,i,s.turn).length){c.beginPath();c.arc(x,y,8,0,TAU);c.fillStyle=s.turn?W:B;c.fill()}return}
   const k=s.fl&&s.fl.includes(i)?clamp(v.t/260,0,1):1,q=k<.5?1-p:p;c.save();c.translate(x,y);c.scale(Math.max(.05,Math.abs(1-2*k)),1);disc(c,0,0,30,q);c.restore();
   if(i===s.last){c.fillStyle='#888';c.fillRect(x-5,y-5,10,10)}})}});

G.push({id:'c4',name:'四目並べ',H:600,rule:'列をタップしてコマを落とす。4つつながれば勝ち。',en:['Four in a row','Tap a column to drop a disc. Connect four to win.'],
 init:(_,f)=>({b:Array(42).fill(-1),turn:f}),
 apply(s,m){if(!int(m,7))return false;let y=5;while(y>=0&&s.b[y*7+m]>=0)y--;if(y<0)return false;const p=s.turn;s.b[y*7+m]=p;s.last=y*7+m;
  for(const[dx,dy]of[[1,0],[0,1],[1,1],[1,-1]]){const r=[s.last];for(const g of[1,-1]){let X=m+dx*g,Y=y+dy*g;while(X>=0&&X<7&&Y>=0&&Y<6&&s.b[Y*7+X]===p){r.push(Y*7+X);X+=dx*g;Y+=dy*g}}if(r.length>3){s.win=p;s.ln=r}}
  if(s.win===undefined&&!s.b.includes(-1))s.win=-1;s.turn=1-p;return true},
 hit:x=>clamp((x-6)/84|0,0,6),
 draw(c,s,v){c.fillStyle='#bbb';c.beginPath();c.roundRect(0,60,600,516,16);c.fill();
  if(v.can&&v.ptr)disc(c,48+this.hit(v.ptr[0])*84,28,24,s.turn);
  for(let i=0;i<42;i++){const x=48+i%7*84,y=108+(i/7|0)*84,p=s.b[i];c.beginPath();c.arc(x,y,35,0,TAU);c.fillStyle='#e8e8e8';c.fill();if(p<0)continue;
   const Y=i===s.last?Math.min(y,20+v.t*v.t*.004):y;disc(c,x,Y,33,p);if(s.ln&&s.ln.includes(i)&&v.t>350){c.fillStyle='#888';c.fillRect(x-9,y-9,18,18)}}}});

{const Q=100,O=50;
const edgeBoxes=m=>{const out=[];if(m<30){const x=m%5,y=m/5|0;if(y>0)out.push((y-1)*5+x);if(y<5)out.push(y*5+x)}else{const k=m-30,x=k%6,y=k/6|0;if(x>0)out.push(y*5+x-1);if(x<5)out.push(y*5+x)}return out};
const boxEdges=b=>{const x=b%5,y=b/5|0;return[y*5+x,(y+1)*5+x,30+y*6+x,30+y*6+x+1]};
const edgeXY=m=>m<30?[O+m%5*Q,O+(m/5|0)*Q,O+(m%5+1)*Q,O+(m/5|0)*Q]:[O+(m-30)%6*Q,O+((m-30)/6|0)*Q,O+(m-30)%6*Q,O+((m-30)/6|0)*Q+Q];
G.push({id:'db',name:'点と箱',H:600,rule:'順番に線を1本引く。箱を閉じると自分の陣地になり、もう一度引ける。',en:['Dots and boxes','Take turns drawing one line. Close a box to claim it and go again.'],
 init:(_,f)=>({e:Array(60).fill(-1),b:Array(25).fill(-1),turn:f}),
 apply(s,m){if(!int(m,60)||s.e[m]>=0)return false;s.e[m]=s.turn;s.last=m;let got=0;for(const b of edgeBoxes(m))if(boxEdges(b).every(e=>s.e[e]>=0)){s.b[b]=s.turn;got=1}
  if(!s.b.includes(-1))s.win=s.b.filter(v=>v===0).length>12?0:1;if(!got)s.turn=1-s.turn;return true},
 hit(x,y,s){let best=60,r=-1;for(let m=0;m<60;m++){if(s.e[m]>=0)continue;const[a,b,p,q]=edgeXY(m),d=Math.abs(x-(a+p)/2)+Math.abs(y-(b+q)/2);if(d<best){best=d;r=m}}return r},
 info:s=>bw(s.b.filter(v=>v===0).length,s.b.filter(v=>v===1).length),
 draw(c,s,v){s.b.forEach((p,i)=>{if(p<0)return;const x=O+i%5*Q,y=O+(i/5|0)*Q;if(p){hatch(c,x+14,y+14,Q-28,Q-28)}else{c.fillStyle=B;c.fillRect(x+10,y+10,Q-20,Q-20)}});
  const h=v.can&&v.ptr?this.hit(...v.ptr,s):-1;for(let m=0;m<60;m++){const e=edgeXY(m);if(s.e[m]>=0)line(c,...e,m===s.last?12:7);else if(m===h)line(c,...e,10,'#bbb');else line(c,...e,2,'#ccc')}
  for(let i=0;i<36;i++){c.beginPath();c.arc(O+i%6*Q,O+(i/6|0)*Q,10,0,TAU);c.fillStyle=B;c.fill()}}})}

{const SH=[(c,r)=>{c.arc(0,0,r,0,TAU);c.fill()},(c,r)=>{c.arc(0,0,r*.85,0,TAU);c.lineWidth=9;c.stroke()},(c,r)=>{c.rect(-r*.85,-r*.85,r*1.7,r*1.7);c.fill()},(c,r)=>{c.rect(-r*.75,-r*.75,r*1.5,r*1.5);c.lineWidth=9;c.stroke()},
 (c,r)=>{c.moveTo(0,-r);c.lineTo(r,r*.8);c.lineTo(-r,r*.8);c.fill()},(c,r)=>{c.moveTo(-r*.8,-r*.8);c.lineTo(r*.8,r*.8);c.moveTo(r*.8,-r*.8);c.lineTo(-r*.8,r*.8);c.lineWidth=14;c.stroke()},
 (c,r)=>{star(c,r);c.fill()},(c,r)=>{c.arc(0,-r*.3,r,0,Math.PI);c.fill()},
 (c,r)=>{for(const y of[-.7,0,.7]){c.moveTo(-r,y*r);c.lineTo(r,y*r)}c.lineWidth=10;c.stroke()},(c,r)=>{for(const[x,y]of[[-.6,-.6],[.6,-.6],[-.6,.6],[.6,.6]]){c.moveTo(x*r+r*.3,y*r);c.arc(x*r,y*r,r*.3,0,TAU)}c.fill()}];
G.push({id:'mm',name:'神経衰弱',H:750,rule:'2枚めくって同じ形なら自分のもの。そろえた人は続けてめくれる。',en:['Memory','Flip two cards. A match is yours, and you go again.'],
 init(seed,f){return{d:shuf(seed,20).map(i=>i>>1),own:Array(20).fill(-1),up:[],turn:f,p:[0,0]}},
 apply(s,m){if(!int(m,20)||s.own[m]>=0)return false;if(s.up.length===2)s.up=[];if(s.up.includes(m))return false;s.up.push(m);
  if(s.up.length===2){const[a,b]=s.up;if(s.d[a]===s.d[b]){s.own[a]=s.own[b]=s.turn;s.p[s.turn]++;s.up=[];if(!s.own.includes(-1))s.win=s.p[0]>s.p[1]?0:s.p[1]>s.p[0]?1:-1}else s.turn=1-s.turn}return true},
 hit:(x,y)=>(y/150|0)*4+(x/150|0),hold:s=>s.up.length===2?1100:0,
 info:s=>t2(`黒${s.p[0]}組 白${s.p[1]}組`,bw(...s.p)),
 draw(c,s,v){for(let i=0;i<20;i++){const x=i%4*150+75,y=(i/4|0)*150+75,o=s.own[i],open=o>=0||s.up.includes(i)&&!(s.up.length===2&&v.t>1100);
  c.beginPath();c.roundRect(x-64,y-64,128,128,12);c.fillStyle=open?(o===0?B:W):'#bbb';c.fill();c.lineWidth=4;c.strokeStyle=B;c.stroke();
  if(open){c.save();c.translate(x,y);c.fillStyle=c.strokeStyle=o===0?W:B;c.beginPath();SH[s.d[i]](c,36);c.restore()}}}})}

/* 消しゴムの物理: 三角関数を使わず、どの端末でも同じ結果になるようにする */
{const EW=74,EH=120,ESK=[45,45,555,755];
const corners=e=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>{const x=a*EW/2,y=b*EH/2;return[e.x+x*e.c-y*e.s,e.y+x*e.s+y*e.c]});
const inside=(e,[px,py])=>{const x=px-e.x,y=py-e.y;return Math.abs(x*e.c+y*e.s)<=EW/2+.01&&Math.abs(-x*e.s+y*e.c)<=EH/2+.01};
function eStep(es){
  let live=false;
  for(const e of es){
    if(e.out){e.out++;continue}
    e.x+=e.vx;e.y+=e.vy;
    const c=e.c-e.s*e.w,s=e.s+e.c*e.w,l=Math.sqrt(c*c+s*s);e.c=c/l;e.s=s/l;
    const v=Math.sqrt(e.vx*e.vx+e.vy*e.vy);if(v<=.2){e.vx=e.vy=0}else{e.vx-=e.vx/v*.2;e.vy-=e.vy/v*.2}
    e.w=e.w>.002?e.w-.002:e.w<-.002?e.w+.002:0;
    if(e.x<ESK[0]||e.x>ESK[2]||e.y<ESK[1]||e.y>ESK[3])e.out=1;
    if(e.vx||e.vy||e.w)live=true;
  }
  const[a,b]=es;if(a.out||b.out)return live;
  const ca=corners(a),cb=corners(b);let best=1e9,nx=0,ny=0;
  for(const[ax,ay]of[[a.c,a.s],[-a.s,a.c],[b.c,b.s],[-b.s,b.c]]){
    const pa=ca.map(p=>p[0]*ax+p[1]*ay),pb=cb.map(p=>p[0]*ax+p[1]*ay);
    const o=Math.min(Math.max(...pa),Math.max(...pb))-Math.max(Math.min(...pa),Math.min(...pb));
    if(o<=0)return live;
    if(o<best){best=o;const f=(b.x-a.x)*ax+(b.y-a.y)*ay<0?-1:1;nx=ax*f;ny=ay*f}
  }
  let pts=[...ca.filter(p=>inside(b,p)),...cb.filter(p=>inside(a,p))];if(!pts.length)pts=[[(a.x+b.x)/2,(a.y+b.y)/2]];
  const px=pts.reduce((t,p)=>t+p[0],0)/pts.length,py=pts.reduce((t,p)=>t+p[1],0)/pts.length;
  a.x-=nx*best/2;a.y-=ny*best/2;b.x+=nx*best/2;b.y+=ny*best/2;
  const rax=px-a.x,ray=py-a.y,rbx=px-b.x,rby=py-b.y,I=(EW*EW+EH*EH)/12;
  const rv=(b.vx-b.w*rby-a.vx+a.w*ray)*nx+(b.vy+b.w*rbx-a.vy-a.w*rax)*ny;
  if(rv<0){const ka=rax*ny-ray*nx,kb=rbx*ny-rby*nx,j=-1.6*rv/(2+ka*ka/I+kb*kb/I);
    a.vx-=j*nx;a.vy-=j*ny;a.w-=j*ka/I;b.vx+=j*nx;b.vy+=j*ny;b.w+=j*kb/I}
  return true;
}
const eShoot=(e,m)=>{const k=m[4]?.225:.135;e.vx=m[0]*k;e.vy=m[1]*k;e.w=clamp((m[2]*m[1]-m[3]*m[0])*.00002,-.16,.16)};
const eraser=(c,e,seat)=>{const k=e.out?Math.max(0,1-e.out/22):1;if(!k)return;c.save();c.translate(e.x,e.y);c.transform(e.c,e.s,-e.s,e.c,0,0);c.scale(k,k);
  c.lineWidth=4;c.strokeStyle=B;c.fillStyle=W;c.beginPath();c.roundRect(-EW/2,-EH/2,EW,EH,10);c.fill();c.stroke();
  c.fillStyle=seat?W:B;c.fillRect(-EW/2,-EH/2+30,EW,EH-30-2);c.strokeRect(-EW/2,-EH/2+30,EW,EH-32);
  c.fillStyle=seat?B:W;c.fillRect(-EW/2+2,-EH/2+48,EW-4,8);c.fillRect(-EW/2+2,EH/2-24,EW-4,8);text(c,t2('消','E'),0,14,30,seat?B:W);c.restore()};
G.push({id:'er',name:'消しゴム落とし',H:800,rule:'自分の消しゴムを後ろに引いて離すと飛ぶ。相手を机から落とせば勝ち。端を引くと回転する。必殺ショットは強く飛ぶ。1試合に1回。',en:['Eraser flick','Pull your eraser back and let go. Knock the other one off the desk. Pull from an edge to spin it. A power shot flies harder, once per match.'],
 sp:['必殺ショット','Power shot'],spOk:(s,i)=>s.sp[i]>0,
 init:(_,f)=>({e:[{x:300,y:610,c:1,s:0,vx:0,vy:0,w:0,out:0},{x:300,y:190,c:-1,s:0,vx:0,vy:0,w:0,out:0}],turn:f,sp:[1,1]}),
 apply(s,m){if(!okFlick(m)||m.length<4||m.length>5||(m[4]!==undefined&&(m[4]!==1||!s.sp[s.turn])))return false;
  if(m[4]){s.sp[s.turn]--;s.fx=['必殺ショット','POWER SHOT']}
  eShoot(s.e[s.turn],m);for(let i=0;i<900&&eStep(s.e);i++);const[a,b]=s.e;for(const e of s.e)e.vx=e.vy=e.w=0;
  if(a.out&&b.out)s.win=1-s.turn;else if(a.out)s.win=1;else if(b.out)s.win=0;s.turn=1-s.turn;return true},
 anim(p,m){const s=structuredClone(p),sh=s.e[s.turn];eShoot(sh,m);if(m[4]){s.tr=[];s.trS=s.turn}let tail=0;
  return{s,step(){if(s.tr&&!sh.out){s.tr.push({x:sh.x,y:sh.y,c:sh.c,s:sh.s});if(s.tr.length>6)s.tr.shift()}const l=eStep(s.e);if(s.e.some(e=>e.out>50))return false;if(l)return true;return s.e.some(e=>e.out)&&++tail<30}}},
 drag:true,grab:(x,y,s)=>{const e=s.e[s.turn];return Math.abs(x-e.x)<80&&Math.abs(y-e.y)<80?[clamp(Math.round(x-e.x),-60,60),clamp(Math.round(y-e.y),-60,60)]:null},
 release(d,ui){const m=flick(d);return m?[...m,...d.o,...(ui.sp?[1]:[])]:null},
 draw(c,s,v){c.fillStyle=B;c.fillRect(0,0,600,800);c.fillStyle='#ddd';c.fillRect(ESK[0],ESK[1],510,710);
  for(let x=130;x<540;x+=85)line(c,x,ESK[1],x,ESK[3],2,'#c4c4c4');
  if(s.tr)s.tr.forEach((t,i)=>{c.globalAlpha=.1+i*.07;eraser(c,t,s.trS)});c.globalAlpha=1;
  s.e.forEach((e,i)=>{if(e.out)eraser(c,e,i)});s.e.forEach((e,i)=>{if(!e.out)eraser(c,e,i)});
  if(v.can){const e=s.e[s.turn];if(v.drag){const m=flick(v.drag);if(m){aim(c,e.x,e.y,m[0],m[1]);text(c,Math.round(Math.hypot(m[0],m[1]))+'%',300,775,24,W)}}
   else{c.setLineDash([10,10]);c.beginPath();c.arc(e.x,e.y,88,0,TAU);c.lineWidth=v.ui.sp?10:4;c.strokeStyle=v.ui.sp?B:'#777';c.stroke();c.setLineDash([])}}}})}

G.push({id:'fb',name:'フラッピー',H:800,rt:true,split:'x',rule:'タップで羽ばたく。同じコースを同時に飛び、先に落ちたほうが負け。',localRule:'左半分が黒、右半分が白の鳥。',en:['Flappy','Tap to flap. You both fly the same course, and the first to crash loses.',' Left half is black, right half is white.'],
 live:()=>({f:0,y:360,v:0,d:0}),
 gate:(seed,i)=>{const g=Math.max(165,250-i*6);return[600+i*270,100+rnd(seed,i)*(520-g)+g/2,g]},
 press(x,s){const l=x.L[s];if(!l.d)l.v=-9.2},
 step(x){for(const s of x.mine){const l=x.L[s];if(l.d)continue;l.f++;l.v+=.5;l.y+=l.v;if(l.y<20){l.y=20;l.v=0}
   if(l.y>705)l.d=1;const i0=Math.max(0,((l.f*3.4-460)/270|0)-1);for(let i=i0;i<i0+4;i++){const[gx,gy,g]=this.gate(x.seed,i),px=gx-l.f*3.4;if(px<184&&px+76>136&&(l.y-20<gy-g/2||l.y+20>gy+g/2))l.d=1}}},
 clean:l=>({f:num(l.f),y:clamp(num(l.y),0,800),v:num(l.v),d:l.d?1:0}),
 result([a,b]){if(a.d&&b.d)return a.f>b.f?0:b.f>a.f?1:-1;if(a.d&&b.f>a.f)return 1;if(b.d&&a.f>b.f)return 0},
 draw(c,x){const me=x.mine.length>1?(x.L[0].d?1:0):x.mine[0],f=x.L[me].f,cam=f*3.4;c.fillStyle='#e8e8e8';c.fillRect(0,0,600,800);
  c.fillStyle=W;for(let i=0;i<4;i++){const q=((i*220-cam*.3)%880+880)%880-140;c.beginPath();c.arc(q,150+i%2*110,34,0,TAU);c.arc(q+42,135+i%2*110,46,0,TAU);c.arc(q+90,150+i%2*110,34,0,TAU);c.fill()}
  const i0=Math.max(0,((cam-700)/270|0));for(let i=i0;i<i0+6;i++){const[gx,gy,g]=this.gate(x.seed,i),q=gx-cam;c.fillStyle=B;c.fillRect(q,0,76,gy-g/2);c.fillRect(q,gy+g/2,76,725-gy-g/2);c.fillRect(q-8,gy-g/2-26,92,26);c.fillRect(q-8,gy+g/2,92,26);c.fillStyle=W;c.fillRect(q+12,0,6,gy-g/2-34);c.fillRect(q+12,gy+g/2+34,6,Math.max(0,691-gy-g/2))}
  c.fillStyle=B;c.fillRect(0,725,600,75);for(let q=-(cam%40);q<600;q+=40)line(c,q,800,q+30,735,4,W);
  for(const s of[1-me,me]){const l=x.L[s],px=clamp(160+(l.f-f)*3.4,-60,660);c.save();c.translate(px,l.y);c.rotate(clamp(l.v*.05,-.5,1.2));c.lineWidth=4;c.strokeStyle=B;
   c.fillStyle=s?W:B;c.beginPath();c.ellipse(0,0,27,22,0,0,TAU);c.fill();c.strokeStyle=s?B:W;c.stroke();c.fillStyle=s?B:W;c.beginPath();c.arc(11,-7,5,0,TAU);c.fill();
   c.fillStyle='#999';c.strokeStyle=B;c.beginPath();c.moveTo(24,-4);c.lineTo(42,3);c.lineTo(23,9);c.closePath();c.fill();c.stroke();c.fillStyle=s?W:B;c.strokeStyle=s?B:W;c.beginPath();c.ellipse(-10,4,13,l.v<0?5:10,-.3,0,TAU);c.fill();c.stroke();c.restore()}
  const n=Math.max(0,Math.floor((cam-516)/270)+1);text(c,n,300,765,40,W)}});

G.push({id:'pp',name:'ピンポン',H:800,rt:true,split:'y',flip:true,rule:'指でラケットを左右に動かす。ラケットの端で打つほど、球に角度がつく。3回打ち返すと必殺スマッシュが使える。5点先取。',localRule:'下が黒、上が白。',en:['Ping-pong','Slide your finger to move the paddle. Hit with the edge of the paddle to angle the ball. Three returns unlock a smash. First to 5 wins.',' Black plays at the bottom, white at the top.'],
 sp:['必殺スマッシュ','Smash'],spOk:(x,i)=>x.L[i].g>=3&&!x.L[i].arm,spOn:(x,i)=>!!x.L[i].arm,spUse(x,i){x.L[i].arm=1},
 live:()=>({x:300,k:0,b:null,ms:0,g:0,arm:0,fxn:0}),
 begin(x){const d=x.first?-1:1;x.ball={x:300,y:400,vx:rnd(x.seed,1)*4-2,vy:5.5*d,k:0,wait:30,sm:0};x.pv=[0,0];x.px=[300,300];x.sf=[0,0];x.tr=[]},
 point(x,s,px){x.L[s].x=clamp(px,60,540)},
 keys(x,s,d){x.L[s].x=clamp(x.L[s].x+d*9,60,540)},
 step(x){const o=x.ball;for(const l of x.L)if(l.b&&l.k>o.k){[o.x,o.y,o.vx,o.vy,o.wait,o.sm]=l.b;o.k=l.k}
  for(const s of[0,1]){x.pv[s]=x.pv[s]*.6+(x.L[s].x-x.px[s])*.4;x.px[s]=x.L[s].x;if(x.L[s].fxn>x.sf[s]){x.sf[s]=x.L[s].fxn;fxOn(['必殺スマッシュ','SMASH'])}}
  if(o.sm&&!o.wait){x.tr.push([o.x,o.y]);if(x.tr.length>9)x.tr.shift()}else x.tr.length=0;
  if(o.wait>0){o.wait--;return}
  o.x+=o.vx;o.y+=o.vy;if(o.x<12){o.x=24-o.x;o.vx=Math.abs(o.vx)}if(o.x>588){o.x=1176-o.x;o.vx=-Math.abs(o.vx)}
  const s=o.vy>0?0:1,ly=s?62:738;if(s?o.y>ly:o.y<ly)return;
  if(!x.mine.includes(s)){o.y=ly;o.x-=o.vx;return} // 相手側の判定を待つ
  const l=x.L[s],off=o.x-l.x;o.k++;
  if(Math.abs(off)<74){let v=Math.min(16,Math.hypot(o.vx,o.vy)*1.05);if(o.sm)v=Math.min(v,10);o.sm=0;l.g=Math.min(3,l.g+1);
   if(l.arm&&l.g>=3){v=Math.min(25,v*1.8);o.sm=1;l.arm=0;l.g=0;l.fxn++}
   const a=clamp(off/66*.95+x.pv[s]*.03,-1.1,1.1);o.y=ly;o.vx=v*Math.sin(a);o.vy=(s?1:-1)*v*Math.cos(a)} // 当たった位置とラケットの動きで角度がつく
  else{l.ms++;o.sm=0;o.x=300;o.y=400;o.vx=rnd(x.seed,o.k)*4-2;o.vy=s?-5.5:5.5;o.wait=50}
  l.k=o.k;l.b=[o.x,o.y,o.vx,o.vy,o.wait,o.sm]},
 clean:l=>({x:clamp(num(l.x,300),60,540),k:num(l.k),ms:num(l.ms),g:clamp(num(l.g)|0,0,3),arm:l.arm?1:0,fxn:num(l.fxn),b:Array.isArray(l.b)&&l.b.length===6&&l.b.every(Number.isFinite)?l.b.slice():null}),
 result([a,b]){if(b.ms>=5)return 0;if(a.ms>=5)return 1},
 draw(c,x){const f=x.mine.length===1&&x.mine[0]===1;c.fillStyle=W;c.fillRect(0,0,600,800);c.fillStyle=B;c.fillRect(0,f?0:400,600,400);
  const L=x.L;text(c,L[1].ms,300,f?200:600,150,'#333');text(c,L[0].ms,300,f?600:200,150,'#ddd',x.mine.length>1?Math.PI:0);
  c.save();if(f){c.translate(600,800);c.rotate(Math.PI)}
  for(const s of[0,1]){const col=s?B:W,px=L[s].x,py=s?34:744;c.fillStyle=col;c.beginPath();c.roundRect(px-60,py,120,20,10);c.fill();pips(c,px-22,s?16:784,L[s].g,3,22,6,col);
   if(L[s].arm){c.lineWidth=4;c.strokeStyle=col;c.beginPath();c.roundRect(px-68,py-8,136,36,18);c.stroke()}}
  c.lineWidth=6;c.strokeStyle=B;c.strokeRect(3,3,594,794);const o=x.ball;c.globalCompositeOperation='difference';c.fillStyle=W;
  x.tr.forEach((p,i)=>{c.beginPath();c.arc(p[0],p[1],13*(i+1)/10,0,TAU);c.fill()});c.beginPath();c.arc(o.x,o.y,13,0,TAU);c.fill();c.restore()}});

/* 早撃ち: 向かい合った2丁の銃 */
function gun(c,x,y,k,up,col,alt,flash){c.save();c.translate(x,y);c.rotate(up?-Math.PI/2:Math.PI/2);if(!up)c.scale(1,-1);c.scale(k,k);c.fillStyle=col;c.lineJoin='round';
  if(flash){c.save();c.translate(214,-9);c.beginPath();for(let i=0;i<16;i++){const q=i%2?18:46,a=i*Math.PI/8;c.lineTo(Math.cos(a)*q,Math.sin(a)*q)}c.fill();c.restore()}
  c.fillRect(20,-20,150,22);c.beginPath();c.moveTo(156,-20);c.lineTo(170,-34);c.lineTo(170,-20);c.fill(); // 銃身と照星
  c.beginPath();c.roundRect(-46,-30,84,54,8);c.fill(); // 機関部
  c.beginPath();c.moveTo(-40,-8);c.quadraticCurveTo(-78,20,-92,92);c.lineTo(-44,104);c.quadraticCurveTo(-36,50,-2,24);c.closePath();c.fill(); // 握り
  c.beginPath();c.moveTo(-46,-28);c.lineTo(-68,-48);c.lineTo(-38,-34);c.fill(); // 撃鉄
  c.beginPath();c.arc(8,26,20,0,Math.PI);c.lineWidth=6;c.strokeStyle=col;c.stroke();line(c,6,24,1,40,5,col); // 用心金と引き金
  c.fillStyle=alt;c.beginPath();c.roundRect(-30,-24,52,42,6);c.fill();c.fillStyle=col;for(const q of[-15,-4,7])c.fillRect(-26,q,44,5); // 弾倉
  c.restore()}
G.push({id:'qd',name:'早撃ち',H:800,rt:true,split:'y',rule:'画面が黒く反転したらすぐタップして撃つ。先に押すとお手つき。3本先取。',localRule:'下半分が黒、上半分が白。',en:['Quick draw','Tap to fire the moment the screen turns black. Too early loses the round. First to 3 wins.',' Bottom half is black, top half is white.'],
 live:()=>({a:[]}),
 pts(L){const p=[0,0],n=Math.min(L[0].a.length,L[1].a.length);for(let i=0;i<n;i++){const d=L[0].a[i]-L[1].a[i];if(d<0)p[0]++;if(d>0)p[1]++}return[p,n]},
 result(L){const[p,n]=this.pts(L);if(p[0]>2)return 0;if(p[1]>2)return 1;if(n>=12)return p[0]>p[1]?0:p[1]>p[0]?1:-1},
 press(x,s){const l=x.L[s],i=x.i;if(i===undefined||l.a.length!==i||x.now<x.t0)return;l.a.push(x.sig?Math.max(1,Math.round(performance.now()-x.sig)):9999)},
 step(){},
 frame(x){const n=this.pts(x.L)[1];if(x.i!==n){x.i=n;x.sig=0;x.t0=x.now+(n?2000:0);x.at=x.t0+1300+rnd(x.seed,n)*3500}
  for(const s of x.mine){const l=x.L[s],o=x.L[1-s];if(l.a.length===x.i&&(o.a[x.i]===9999||x.sig&&x.now-x.sig>3000))l.a.push(5000)}
  if(!x.sig&&x.now>=x.at&&x.mine.some(s=>x.L[s].a.length===x.i))x.sig=x.now},
 clean:l=>({a:Array.isArray(l.a)?l.a.slice(0,12).map(v=>num(v,9999)):[]}),
 draw(c,x){const on=x.sig,rest=x.now<x.t0&&x.i>0,loc=x.mine.length>1,lo=!loc&&x.mine[0]===1?1:0,hi=1-lo,r=rest?x.i-1:x.i;
  c.fillStyle=on?B:W;c.fillRect(0,0,600,800);const col=on?W:B,alt=on?B:W,[p]=this.pts(x.L);c.lineWidth=6;c.strokeStyle=col;c.strokeRect(12,12,576,776);
  const say=a=>a===9999?t2('お手つき','Too soon'):a>=3000?'—':(a/1000).toFixed(3)+t2('秒',' s');
  for(const[s,gy,up]of[[lo,650,1],[hi,150,0]]){const a=x.L[s].a[r],b=x.L[1-s].a[r],shot=a!==undefined&&a<3000,lost=a===9999||rest&&!(a<b),my=gy+(up?40:-40);
   c.save();if(lost){c.translate(140,my);c.rotate(up?.55:-.55);c.translate(-140,-my)}gun(c,140,my,1,up,col,alt,shot&&!lost);c.restore();
   if(a!==undefined)text(c,say(a),400,gy,a===9999&&en?32:40,col,loc&&!up?Math.PI:0);
   text(c,side(s),400,gy+(up?60:-60),26,col,loc&&!up?Math.PI:0);pips(c,300,gy+(up?108:-108),p[s],3,44,13,col)}
  const m=x.mine.every(s=>x.L[s].a.length>x.i),w=rest?p[lo]+t2(' 対 ',' – ')+p[hi]:on?(m?t2('相手を待っています','Waiting for them'):t2('撃て','FIRE')):m?t2('お手つき','Too soon'):t2('まだ','Wait');
  const z=w.length>5?38:on&&!rest?(en?120:150):84;if(loc&&!rest){text(c,w,400,455,z*.6,col);text(c,w,400,345,z*.6,col,Math.PI)}else text(c,w,rest?300:400,400,rest?z:z*.8,col)}});

G.push({id:'tg',name:'綱引き',H:800,rt:true,split:'y',flip:true,rule:'10秒間、とにかく連打。多くタップしたほうが勝ち。',localRule:'下半分が黒、上半分が白。',en:['Tug of war','Tap as fast as you can for 10 seconds. Most taps wins.',' Bottom half is black, top half is white.'],
 live:()=>({n:0,z:0}),
 press(x,s){if(!x.L[s].z&&x.el<10000){x.L[s].n++;x.hit=x.now}},step(){},
 frame(x){if(x.el>=10000)for(const s of x.mine)x.L[s].z=1},
 clean:l=>({n:clamp(num(l.n),0,999),z:l.z?1:0}),
 result([a,b]){if(a.z&&b.z)return a.n>b.n?0:b.n>a.n?1:-1},
 draw(c,x){const f=x.mine.length===1&&x.mine[0]===1,loc=x.mine.length>1,L=x.L;let y=400-clamp((L[0].n-L[1].n)*9,-300,300);c.fillStyle=W;c.fillRect(0,0,600,800);
  c.save();if(f){c.translate(600,800);c.rotate(Math.PI)}c.fillStyle=B;c.fillRect(0,y,600,800-y);
  const j=x.now-(x.hit||0)<60?4:0;c.lineWidth=26;c.strokeStyle='#999';c.beginPath();c.moveTo(300+j,0);c.lineTo(300-j,800);c.stroke();c.lineWidth=4;c.strokeStyle=W;for(let q=(y%28)-28;q<800;q+=28){c.beginPath();c.moveTo(288,q+10);c.lineTo(312,q-6);c.stroke()}
  c.fillStyle='#999';c.beginPath();c.moveTo(300,y-34);c.lineTo(350,y);c.lineTo(300,y+34);c.lineTo(250,y);c.fill();c.lineWidth=5;c.strokeStyle=W;c.stroke();c.restore();
  const my=f?800-y:y,lo=f?1:0,put=(s,Y,dark,r)=>text(c,L[s].n,130,Y,84,dark?W:B,r);
  put(lo,Math.max(my+70,680),!f,0);put(1-lo,Math.min(my-70,120),f,loc?Math.PI:0);
  const left=Math.ceil((10000-Math.min(10000,x.el))/1000);c.fillStyle=W;c.beginPath();c.arc(500,400,52,0,TAU);c.fill();c.lineWidth=5;c.strokeStyle=B;c.stroke();text(c,left,500,400,46)}});
