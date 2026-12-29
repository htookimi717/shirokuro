/* モノクロバトル: どのゲームも使う道具。白と黒だけで描く */
let en=false;
const t2=(ja,e)=>en?e:ja; // 表示中の言語で文を選ぶ
const $=i=>document.getElementById(i),TAU=Math.PI*2,FONT='"Dela Gothic One","Hiragino Kaku Gothic StdN",sans-serif';
/* 種と番号から決まる乱数。2台の端末で同じ値になる */
const rnd=(seed,i)=>{let t=(seed+Math.imul(i+1,0x6D2B79F5))|0;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};
const shuf=(seed,n,salt=0)=>{const d=Array.from({length:n},(_,i)=>i);for(let i=n-1;i>0;i--){const j=rnd(seed,salt+i)*(i+1)|0;[d[i],d[j]]=[d[j],d[i]]}return d};
const clamp=(v,a,b)=>v<a?a:v>b?b:v,num=(v,d=0)=>Number.isFinite(v)?v:d,int=(m,n)=>Number.isInteger(m)&&m>=0&&m<n;
const inR=(x,y,a,b,w,h)=>x>=a&&x<a+w&&y>=b&&y<b+h;
const B='#000',W='#fff';
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const bw=(a,b)=>t2(`黒${a} 白${b}`,`Black ${a}, White ${b}`);
const side=o=>o?t2('白','White'):t2('黒','Black');

/* ---------- 描画 ---------- */
const line=(c,x1,y1,x2,y2,w=4,col=B)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke()};
const disc=(c,x,y,r,seat)=>{c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=seat?W:B;c.fill();c.lineWidth=4;c.strokeStyle=B;c.stroke()};
const text=(c,s,x,y,size,col=B,rot=0)=>{c.save();c.translate(x,y);c.rotate(rot);c.font=size+'px '+FONT;c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;c.fillText(s,0,0);c.restore()};
const hatch=(c,x,y,w,h)=>{c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.beginPath();for(let i=-h;i<w;i+=12){c.moveTo(x+i,y+h);c.lineTo(x+i+h,y)}c.lineWidth=3;c.strokeStyle=B;c.stroke();c.restore()};
const pips=(c,x,y,n,of,gap=30,r=9,col=B)=>{for(let i=0;i<of;i++){c.beginPath();c.arc(x+i*gap,y,r,0,TAU);c.lineWidth=3;c.strokeStyle=col;c.fillStyle=col;i<n?c.fill():c.stroke()}};
function btn(c,x,y,w,h,label,on,size=34){c.fillStyle=on?B:W;c.fillRect(x,y,w,h);c.lineWidth=5;c.strokeStyle=B;c.strokeRect(x,y,w,h);text(c,label,x+w/2,y+h/2+2,size,on?W:B)}
function star(c,r){for(let i=0;i<10;i++){const q=i%2?r*.45:r*1.1,a=i*Math.PI/5-Math.PI/2;c.lineTo(Math.cos(a)*q,Math.sin(a)*q)}c.closePath()}
function die(c,x,y,z,n){c.fillStyle=W;c.beginPath();c.roundRect(x-z/2,y-z/2,z,z,z*.18);c.fill();c.lineWidth=5;c.strokeStyle=B;c.stroke();
  const q=z*.27,P=[[],[[0,0]],[[-1,-1],[1,1]],[[-1,-1],[0,0],[1,1]],[[-1,-1],[1,-1],[-1,1],[1,1]],[[-1,-1],[1,-1],[0,0],[-1,1],[1,1]],[[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]]][n]||[];
  c.fillStyle=B;for(const[a,b]of P){c.beginPath();c.arc(x+a*q,y+b*q,n===1?z*.16:z*.09,0,TAU);c.fill()}}
/* トランプ。札は 0〜51（数字=id%13 で A が 0、マーク=id/13 で ♠♥♦♣）、52 がジョーカー。赤いマークは白抜きで描く */
function suit(c,k,x,y,r){c.save();c.translate(x,y);c.beginPath();
  if(k===2){c.moveTo(0,-r*1.2);c.lineTo(r*.9,0);c.lineTo(0,r*1.2);c.lineTo(-r*.9,0);c.closePath()}
  else if(k===1){c.moveTo(0,r);c.bezierCurveTo(-r*1.6,-r*.1,-r*.7,-r*1.3,0,-r*.45);c.bezierCurveTo(r*.7,-r*1.3,r*1.6,-r*.1,0,r)}
  else if(k===0){c.moveTo(0,-r*1.1);c.bezierCurveTo(r*1.6,0,r*.7,r*1.2,0,r*.35);c.bezierCurveTo(-r*.7,r*1.2,-r*1.6,0,0,-r*1.1);c.moveTo(0,r*.1);c.lineTo(r*.4,r*1.15);c.lineTo(-r*.4,r*1.15);c.closePath()}
  else{for(const[a,b]of[[0,-.55],[-.55,.15],[.55,.15]]){c.moveTo(a*r+r*.5,b*r);c.arc(a*r,b*r,r*.5,0,TAU)}c.moveTo(0,0);c.lineTo(r*.4,r*1.15);c.lineTo(-r*.4,r*1.15);c.closePath()}
  if(k===1||k===2){c.fillStyle=W;c.fill();c.lineWidth=Math.max(3,r*.16);c.strokeStyle=B;c.lineJoin='round';c.stroke()}else{c.fillStyle=B;c.fill()}c.restore()}
function card(c,x,y,w,id,up=true){const h=w*1.45;c.beginPath();c.roundRect(x,y,w,h,w*.1);c.fillStyle=up?W:B;c.fill();c.lineWidth=4;c.strokeStyle=B;c.stroke();
  if(!up){c.save();c.beginPath();c.rect(x+w*.12,y+w*.12,w*.76,h-w*.24);c.clip();c.beginPath();for(let i=-h;i<w;i+=w*.18){c.moveTo(x+i,y+h);c.lineTo(x+i+h,y)}c.lineWidth=3;c.strokeStyle=W;c.stroke();c.restore();c.lineWidth=3;c.strokeStyle=W;c.strokeRect(x+w*.12,y+w*.12,w*.76,h-w*.24);return}
  if(id===52){text(c,'JOKER',x+w/2,y+h*.18,w*.19);c.save();c.translate(x+w/2,y+h*.6);c.fillStyle=B;c.beginPath();star(c,w*.26);c.fill();c.restore();return}
  text(c,['A','2','3','4','5','6','7','8','9','10','J','Q','K'][id%13],x+w*.27,y+w*.3,w*.34);suit(c,id/13|0,x+w/2,y+h*.63,w*.24)}
/* 引っぱって飛ばす操作。引いた向きの逆に、強さ100までの手を返す */
const flick=d=>{let dx=(d.x0-d.x)*.5,dy=(d.y0-d.y)*.5,l=Math.hypot(dx,dy);if(l<6)return null;if(l>100){dx*=100/l;dy*=100/l}return[Math.trunc(dx),Math.trunc(dy)]};
const okFlick=m=>Array.isArray(m)&&m.length>=2&&m.every(v=>Number.isInteger(v)&&Math.abs(v)<=100)&&m[0]*m[0]+m[1]*m[1]<=10201;
function aim(c,x,y,dx,dy,k=2.2){line(c,x,y,x+dx*k,y+dy*k,10,'#777');c.save();c.translate(x+dx*k,y+dy*k);c.rotate(Math.atan2(dy,dx));c.fillStyle='#777';c.beginPath();c.moveTo(24,0);c.lineTo(-10,-18);c.lineTo(-10,18);c.fill();c.restore()}
/* 丸い物どうしの物理。三角関数を使わず、どの端末でも同じ結果になる。動いている物があれば true */
function cStep(os){let live=false;
  for(const o of os){if(o.out)continue;o.x+=o.vx;o.y+=o.vy;const v=Math.sqrt(o.vx*o.vx+o.vy*o.vy);if(v<=o.f){o.vx=o.vy=0}else{o.vx-=o.vx/v*o.f;o.vy-=o.vy/v*o.f;live=true}}
  for(let i=0;i<os.length;i++)for(let j=i+1;j<os.length;j++){const a=os[i],b=os[j];if(a.out||b.out)continue;const dx=b.x-a.x,dy=b.y-a.y,d2=dx*dx+dy*dy,R=a.r+b.r;if(d2>=R*R||d2===0)continue;
    const d=Math.sqrt(d2),nx=dx/d,ny=dy/d,ov=R-d,ma=a.m,mb=b.m;a.x-=nx*ov*mb/(ma+mb);a.y-=ny*ov*mb/(ma+mb);b.x+=nx*ov*ma/(ma+mb);b.y+=ny*ov*ma/(ma+mb);
    const rv=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;if(rv<0){const k=-1.85*rv/(1/ma+1/mb);a.vx-=k/ma*nx;a.vy-=k/ma*ny;b.vx+=k/mb*nx;b.vy+=k/mb*ny;a.hit=b.hit=1;live=true}}
  return live}
/* 必殺技の演出: 一瞬の反転、集中線、斜めの帯に技の名前 */
function fxDraw(c,H,a,label){const k=a/1100;c.save();
  if(a<90&&!calm){c.globalCompositeOperation='difference';c.fillStyle=W;c.fillRect(0,0,600,H);c.globalCompositeOperation='source-over'}
  c.translate(300,H/2);
  if(!calm)for(let i=0;i<28;i++){const g=i*TAU/28+((a/90|0)%2)*.11,r0=190+(i*53)%70+k*80,r1=560;c.beginPath();c.moveTo(Math.cos(g-.022)*r1,Math.sin(g-.022)*r1);c.lineTo(Math.cos(g)*r0,Math.sin(g)*r0);c.lineTo(Math.cos(g+.022)*r1,Math.sin(g+.022)*r1);c.fillStyle=i%2?B:W;c.globalAlpha=Math.max(0,1-k*1.1);c.fill()}
  const s=a<160&&!calm?2.2-1.2*(a/160):1;c.globalAlpha=a>850?Math.max(0,1-(a-850)/250):1;c.rotate(-.07);c.scale(s,s);
  c.fillStyle=B;c.fillRect(-340,-64,680,128);c.fillStyle=W;c.fillRect(-340,-56,680,5);c.fillRect(-340,51,680,5);text(c,label,0,2,label.length>8?44:label.length>5?60:84,W);c.restore()}

/* ゲームの一覧。各ファイルがここに足す。
   手番制: init(seed,first) / apply(s,m)→合法ならtrue / hit か tap が手を返す / draw(c,s,v)。状態は手の履歴から必ず再現できる
   同時進行(rt): 各自が自分の L だけを更新し、勝敗は両方の L から決まる */
const G=[];
