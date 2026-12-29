/* ---------- 盤・サイコロ・トランプ ---------- */

/* チンチロ: 役の強さ r、倍率 m。ヒフミは負けたうえに倍払い */
{const hand=d=>{const[a,b,c]=[...d].sort();if(a===c)return a===1?{r:100,m:5,k:'pz'}:{r:90+a,m:3,k:'zr',v:a};if(a===4&&b===5&&c===6)return{r:80,m:2,k:'sg'};if(a===1&&b===2&&c===3)return{r:-1,m:1,k:'hf'};if(a===b)return{r:10+c,m:1,k:'me',v:c};if(b===c)return{r:10+a,m:1,k:'me',v:a};return null};
const hn=h=>({pz:t2('ピンゾロ ×5','1-1-1 ×5'),zr:t2(`${h.v}のゾロ目 ×3`,`Triple ${h.v}s ×3`),sg:t2('シゴロ ×2','4-5-6 ×2'),hf:t2('ヒフミ 倍払い','1-2-3 pays double'),me:t2(`${h.v}の目`,`Point ${h.v}`),no:t2('目なし','No point')})[h.k];
G.push({id:'cc',name:'チンチロ',H:760,rule:'子が点を賭け、親と子がサイコロ3個を最大3回ずつ振る。ピンゾロ5倍、ゾロ目3倍、シゴロ2倍、ヒフミは倍払い。全6回戦。持ち点がなくなったら終わり。',en:['Chinchiro','The player bets, then dealer and player each roll three dice up to three times. 1-1-1 pays ×5, triples ×3, 4-5-6 ×2, and 1-2-3 pays double. Six rounds, or until someone runs out of points.'],
 init:(seed,f)=>({seed,pts:[1000,1000],rd:0,par:f,ph:0,bet:0,who:0,lr:-1,tries:0,h:[null,null],d:[null,null],k:0,turn:1-f,res:null}),
 apply(s,m){if(s.ph===0){if(!int(m,3))return false;s.bet=Math.min([100,200,300][m],s.pts[0],s.pts[1]);s.ph=1;s.who=s.turn=s.par;s.tries=0;s.lr=-1;s.h=[null,null];s.d=[null,null];s.res=null;return true}
  if(m!==3)return false;const d=[0,1,2].map(()=>1+(rnd(s.seed,s.k++)*6|0));s.d[s.who]=d;s.lr=s.who;s.tries++;let h=hand(d);if(!h&&s.tries>=3)h={r:0,m:1,k:'no'};
  if(!h)return true;s.h[s.who]=h;
  if(s.who===s.par){s.who=s.turn=1-s.par;s.tries=0;return true}
  const a=s.h[s.par],b=s.h[1-s.par],w=a.r>b.r?s.par:b.r>a.r?1-s.par:-1;let pay=0;
  if(w>=0){pay=Math.min(s.bet*s.h[w].m*(s.h[1-w].k==='hf'?2:1),s.pts[1-w]);s.pts[w]+=pay;s.pts[1-w]-=pay}
  s.res={w,pay};s.rd++;s.par=1-s.par;s.ph=0;s.turn=1-s.par;
  if(s.pts[0]<=0)s.win=1;else if(s.pts[1]<=0)s.win=0;else if(s.rd>=6)s.win=s.pts[0]>s.pts[1]?0:s.pts[1]>s.pts[0]?1:-1;
  return true},
 hit:(x,y,s)=>s.ph===0?(y>560&&y<700?clamp(x/200|0,0,2):-1):(y>540?3:-1),
 hold:()=>750,info:s=>bw(s.pts[0],s.pts[1]),
 draw(c,s,v){text(c,t2(`${Math.min(s.rd+1,6)}回戦目（全6回）`,`Round ${Math.min(s.rd+1,6)} of 6`),300,38,26);
  for(const i of[0,1]){const y=80+i*200,col=i?B:W,tum=s.lr===i&&v.t<550;c.fillStyle=i?W:B;c.fillRect(20,y,560,180);c.lineWidth=5;c.strokeStyle=B;c.strokeRect(20,y,560,180);
   text(c,side(i)+(s.par===i?t2('（親）',' (dealer)'):t2('（子）',' (player)')),120,y+40,22,col);text(c,s.pts[i],120,y+110,54,col);
   const d=s.d[i];if(d){d.forEach((n,j)=>die(c,300+j*96,y+72+(tum?Math.sin(v.t/40+j)*10:0),78,tum?1+((v.t/70|0)+j*2)%6:n));
    if(!tum)text(c,s.h[i]?hn(s.h[i]):t2(`目なし（${s.tries}/3回）`,`No point (${s.tries} of 3)`),396,y+148,24,col)}}
  if(s.res&&s.ph===0&&v.t>550)text(c,s.res.w<0?t2('引き分け','Push'):side(s.res.w)+t2(`の勝ち +${s.res.pay}`,` wins +${s.res.pay}`),300,512,36);
  else if(s.ph===1)text(c,t2(`賭け ${s.bet}`,`Bet ${s.bet}`),300,512,30);
  if(v.can){if(s.ph===0)[100,200,300].forEach((b,j)=>btn(c,20+j*190,570,180,120,String(Math.min(b,s.pts[0],s.pts[1])),true,48));else btn(c,100,570,400,150,t2('振る','Roll'),true,64)}
  else if(s.win===undefined)text(c,s.ph===0?t2('子が賭ける点を選んでいます','The player is choosing a bet'):t2('サイコロを振っています','Rolling'),300,640,26,'#777')}})}

/* ミニ将棋（5×5）。駒は {t:種類, o:持ち主, p:成り}。黒は上へ、白は下へ進む */
{const ST={K:[[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1]],G:[[0,-1],[1,-1],[-1,-1],[1,0],[-1,0],[0,1]],S:[[0,-1],[1,-1],[-1,-1],[1,1],[-1,1]],P:[[0,-1]]};
const HT='GSBRP',JA={K:'王',G:'金',S:'銀',B:'角',R:'飛',P:'歩',pS:'全',pB:'馬',pR:'龍',pP:'と'},X4=[[1,1],[1,-1],[-1,1],[-1,-1]],P4=[[0,1],[0,-1],[1,0],[-1,0]];
function moves(b,i){const p=b[i],x=i%5,y=i/5|0,f=p.o?-1:1,out=[];
  const step=(dx,dy)=>{const X=x+dx,Y=y+dy*f;if(X<0||X>4||Y<0||Y>4)return false;const q=b[Y*5+X];if(q&&q.o===p.o)return false;out.push(Y*5+X);return!q};
  const slide=ds=>{for(const[dx,dy]of ds)for(let k=1;k<5&&step(dx*k,dy*k);k++);};
  if(p.t==='B'){slide(X4);if(p.p)P4.forEach(d=>step(...d))}else if(p.t==='R'){slide(P4);if(p.p)X4.forEach(d=>step(...d))}else(p.p?ST.G:ST[p.t]).forEach(d=>step(...d));
  return out}
function drops(s,ti){const o=s.turn,out=[];for(let i=0;i<25;i++){if(s.b[i])continue;if(ti===4){if((i/5|0)===(o?4:0))continue;let dup=false;for(let y=0;y<5;y++){const q=s.b[y*5+i%5];if(q&&q.o===o&&q.t==='P'&&!q.p)dup=true}if(dup)continue}out.push(i)}return out}
function piece(c,x,y,t,o,p,r){c.save();c.translate(x,y);if(o)c.rotate(Math.PI);c.beginPath();c.moveTo(0,-r);c.lineTo(r*.78,-r*.5);c.lineTo(r*.92,r);c.lineTo(-r*.92,r);c.lineTo(-r*.78,-r*.5);c.closePath();c.fillStyle=o?W:B;c.fill();c.lineWidth=4;c.strokeStyle=B;c.stroke();
  text(c,en?(p?'+':'')+t:JA[p?'p'+t:t],0,r*.22,en?r*.8:r*.95,o?B:W);if(p){c.beginPath();c.moveTo(-r*.5,r*.82);c.lineTo(r*.5,r*.82);c.lineWidth=5;c.strokeStyle=o?B:W;c.stroke()}c.restore()}
G.push({id:'sg',name:'ミニ将棋',H:800,rot:true,rule:'5×5の将棋。駒をタップしてから行き先をタップ。取った駒は持ち駒として打てる。いちばん奥の段で自動的に成る。王を取れば勝ち。',en:['Mini shogi','Shogi on a 5×5 board. Tap a piece, then where it goes. Captured pieces can be dropped back in. Pieces promote on the far row. Capture the king to win.'],
 init(_,f){const b=Array(25).fill(null),P=(i,t,o)=>b[i]={t,o,p:0};[...'RBSGK'].forEach((t,i)=>P(i,t,1));P(9,'P',1);[...'KGSBR'].forEach((t,i)=>P(20+i,t,0));P(15,'P',0);return{b,hand:[[0,0,0,0,0],[0,0,0,0,0]],turn:f,n:0}},
 apply(s,m){if(!Array.isArray(m)||m.length!==2||!int(m[1],25)||!int(m[0],30))return false;const[fr,to]=m,o=s.turn;
  if(fr>=25){const ti=fr-25;if(!s.hand[o][ti]||!drops(s,ti).includes(to))return false;s.hand[o][ti]--;s.b[to]={t:HT[ti],o,p:0}}
  else{const p=s.b[fr];if(!p||p.o!==o||!moves(s.b,fr).includes(to))return false;const q=s.b[to];
   if(q){if(q.t==='K')s.win=o;else s.hand[o][HT.indexOf(q.t)]++}
   const zy=o?4:0;if(p.t!=='K'&&p.t!=='G'&&((to/5|0)===zy||(fr/5|0)===zy))p.p=1;s.b[to]=p;s.b[fr]=null}
  s.last=to;s.n++;if(s.win===undefined&&s.n>=160)s.win=-1;s.turn=1-o;return true},
 tap(x,y,s,ui){const o=s.turn;if(inR(x,y,50,o?30:670,500,100)){const ti=(x-50)/100|0;ui.sel=s.hand[o][ti]?25+ti:undefined;return null}
  if(!inR(x,y,50,150,500,500)){ui.sel=undefined;return null}const t=((y-150)/100|0)*5+((x-50)/100|0);
  if(ui.sel!==undefined&&(ui.sel>=25?drops(s,ui.sel-25):moves(s.b,ui.sel)).includes(t))return[ui.sel,t];
  ui.sel=s.b[t]&&s.b[t].o===o?t:undefined;return null},
 draw(c,s,v){c.fillStyle='#ddd';c.fillRect(50,150,500,500);const sel=v.can?v.ui.sel:undefined,cell=(i,col)=>{c.fillStyle=col;c.fillRect(52+i%5*100,152+(i/5|0)*100,96,96)};
  if(s.last!==undefined)cell(s.last,'#b8b8b8');if(sel!==undefined&&sel<25)cell(sel,'#888');
  for(let i=0;i<=5;i++){line(c,50+i*100,150,50+i*100,650,3);line(c,50,150+i*100,550,150+i*100,3)}
  s.b.forEach((p,i)=>{if(p)piece(c,100+i%5*100,200+(i/5|0)*100,p.t,p.o,p.p,42)});
  if(sel!==undefined)for(const t of(sel>=25?drops(s,sel-25):moves(s.b,sel))){c.beginPath();c.arc(100+t%5*100,200+(t/5|0)*100,13,0,TAU);c.fillStyle=s.b[t]?W:'#666';c.fill();c.lineWidth=3;c.strokeStyle=B;c.stroke()}
  for(const o of[0,1])s.hand[o].forEach((n,ti)=>{if(!n)return;const x=100+ti*100,y=o?80:720;if(s.turn===o&&sel===25+ti){c.fillStyle='#bbb';c.fillRect(x-48,y-48,96,96)}piece(c,x,y,HT[ti],o,0,36);if(n>1)text(c,n,x+(o?-40:40),y+(o?-28:28),22,B,o?Math.PI:0)})}})}

G.push({id:'gm',name:'五目並べ',H:600,rule:'交互に石を置く。たて・よこ・ななめに5つ並べたら勝ち。',en:['Five in a row','Take turns placing stones. Line up five in any direction to win.'],
 init:(_,f)=>({b:Array(121).fill(-1),turn:f,n:0}),
 apply(s,m){if(!int(m,121)||s.b[m]>=0)return false;const p=s.turn,x=m%11,y=m/11|0;s.b[m]=p;s.last=m;s.n++;
  for(const[dx,dy]of[[1,0],[0,1],[1,1],[1,-1]]){const r=[m];for(const g of[1,-1]){let X=x+dx*g,Y=y+dy*g;while(X>=0&&X<11&&Y>=0&&Y<11&&s.b[Y*11+X]===p){r.push(Y*11+X);X+=dx*g;Y+=dy*g}}if(r.length>4){s.win=p;s.ln=r}}
  if(s.win===undefined&&s.n>=121)s.win=-1;s.turn=1-p;return true},
 hit:(x,y)=>{const X=Math.round((x-50)/50),Y=Math.round((y-50)/50);return X<0||X>10||Y<0||Y>10?-1:Y*11+X},
 draw(c,s,v){c.fillStyle='#ccc';c.fillRect(0,0,600,600);for(let i=0;i<11;i++){line(c,50+i*50,50,50+i*50,550,2);line(c,50,50+i*50,550,50+i*50,2)}
  s.b.forEach((p,i)=>{if(p<0)return;const x=50+i%11*50,y=50+(i/11|0)*50;disc(c,x,y,21,p);if(i===s.last||s.ln&&s.ln.includes(i)){c.fillStyle='#888';c.fillRect(x-5,y-5,10,10)}});
  if(v.can&&v.ptr){const m=this.hit(...v.ptr);if(m>=0&&s.b[m]<0){c.globalAlpha=.4;disc(c,50+m%11*50,50+(m/11|0)*50,21,s.turn);c.globalAlpha=1}}}});

/* マンカラ: 0〜5 が黒の穴、6 が黒のゴール、7〜12 が白の穴、13 が白のゴール */
{const xy=i=>i<6?[140+i*64,470]:i===6?[540,400]:i<13?[460-(i-7)*64,330]:[60,400];
G.push({id:'mc',name:'マンカラ',H:800,rot:true,rule:'自分の側の穴を選ぶと、中の石を1つずつ反時計回りにまく。最後の石が自分のゴールに入ればもう一度。自分の空の穴に入れば、向かいの石も取れる。石が多いほうが勝ち。',en:['Mancala','Pick a pit on your side to sow its stones one by one, counter-clockwise. End in your store to go again. End in your own empty pit to capture the stones opposite. Most stones wins.'],
 init:(_,f)=>({b:[3,3,3,3,3,3,0,3,3,3,3,3,3,0],turn:f}),
 apply(s,m){if(!int(m,6))return false;const p=s.turn,st=p?13:6,os=p?6:13;let i=p?7+m:m,n=s.b[i];if(!n)return false;s.b[i]=0;s.last=i;
  while(n){i=(i+1)%14;if(i===os)continue;s.b[i]++;n--}
  if((p?i>6&&i<13:i<6)&&s.b[i]===1&&s.b[12-i]){s.b[st]+=s.b[12-i]+1;s.b[12-i]=0;s.b[i]=0}
  if(s.b.slice(0,6).every(v=>!v)||s.b.slice(7,13).every(v=>!v)){for(let j=0;j<6;j++){s.b[6]+=s.b[j];s.b[j]=0;s.b[13]+=s.b[7+j];s.b[7+j]=0}s.win=s.b[6]>s.b[13]?0:s.b[13]>s.b[6]?1:-1}
  if(i!==st)s.turn=1-p;return true},
 hit(x,y,s){const p=s.turn;if(p?y>400:y<400)return -1;const j=Math.round(p?(460-x)/64:(x-140)/64);return int(j,6)&&s.b[p?7+j:j]?j:-1},
 info:s=>bw(s.b[6],s.b[13]),
 draw(c,s,v){c.fillStyle=B;c.beginPath();c.roundRect(10,240,580,320,44);c.fill();
  for(let i=0;i<14;i++){const[x,y]=xy(i),st=i===6||i===13,o=i>6?1:0,can=v.can&&!st&&o===s.turn&&s.b[i]>0;c.beginPath();st?c.roundRect(x-36,y-120,72,240,36):c.arc(x,y,29,0,TAU);c.fillStyle=can?W:i===s.last?'#777':'#444';c.fill();
   if(st){c.lineWidth=4;c.strokeStyle=W;c.stroke()}text(c,s.b[i],x,y+2,st?40:28,can?B:W,o?Math.PI:0)}
  for(const o of[0,1])text(c,side(o)+' →',o?150:450,o?270:530,22,W,o?Math.PI:0)}})}

/* あっち向いてホイ: じゃんけん（0グー 1チョキ 2パー）のあと、方向（0上 1右 2下 3左）を選ぶ。先に選んだ手は相手に見せない */
{const JK=[['グー','Rock'],['チョキ','Scissors'],['パー','Paper']],AR=['↑','→','↓','←'],DV=[[0,-1],[1,0],[0,1],[-1,0]];
G.push({id:'ah',name:'あっち向いてホイ',H:800,rule:'じゃんけんで勝ったら指をさす方向を、負けたら顔を向ける方向を選ぶ。同じ方向なら1点。3点先取。',localRule:'選ぶときは相手に見えないように。',en:['Look away','Win rock-paper-scissors, then point. The loser picks where to look. Same direction scores a point. First to 3.',' Hide your pick from the other player.'],
 init:(_,f)=>({pts:[0,0],ph:0,fp:f,turn:f,jk:[0,0],dr:[0,0],atk:0,res:null}),
 apply(s,m){const t=s.turn;if(s.ph<2){if(!int(m,3))return false;s.jk[t]=m;if(s.ph===0){s.ph=1;s.turn=1-t;s.res=null;return true}
   const[a,b]=s.jk;s.res={jk:[a,b]};if(a===b){s.ph=0;s.fp=1-s.fp;s.turn=s.fp;return true}
   s.atk=(b-a+3)%3===1?0:1;s.ph=2;s.turn=s.atk;return true}
  if(!int(m,4))return false;s.dr[t]=m;if(s.ph===2){s.ph=3;s.turn=1-t;return true}
  const hit=s.dr[0]===s.dr[1];s.res={jk:[...s.jk],dr:[...s.dr],atk:s.atk,hit};if(hit&&++s.pts[s.atk]>=3)s.win=s.atk;s.ph=0;s.fp=1-s.fp;s.turn=s.fp;return true},
 hit:(x,y,s)=>s.ph<2?(y>600&&y<760?clamp(x/200|0,0,2):-1):inR(x,y,220,550,160,80)?0:inR(x,y,400,635,160,80)?1:inR(x,y,220,720,160,80)?2:inR(x,y,40,635,160,80)?3:-1,
 hold:s=>s.res&&s.ph===0?1400:s.ph===2?900:0,info:s=>bw(s.pts[0],s.pts[1]),
 draw(c,s,v){const me=v.me,r=s.res;
  for(const[o,y]of[[1-me,125],[me,385]]){const[dx,dy]=r&&r.dr&&o!==r.atk?DV[r.dr[o]]:[0,0],col=o?B:W;
   c.beginPath();c.arc(300,y,84,0,TAU);c.fillStyle=o?W:B;c.fill();c.lineWidth=6;c.strokeStyle=B;c.stroke();
   c.fillStyle=col;for(const ex of[-28,28]){c.beginPath();c.arc(300+ex+dx*30,y-12+dy*26,10,0,TAU);c.fill()}
   c.lineWidth=6;c.strokeStyle=col;c.beginPath();c.arc(300+dx*30,y+18+dy*26,22,.15*Math.PI,.85*Math.PI);c.stroke();
   text(c,side(o),100,y-22,26);text(c,s.pts[o],100,y+28,54);
   if(r){text(c,t2(...JK[r.jk[o]]),494,y-(r.dr&&o===r.atk?36:0),en?24:32);if(r.dr&&o===r.atk)text(c,AR[r.dr[o]],494,y+30,72)}}
  text(c,r&&r.dr?(r.hit?t2('ホイ！ 当たり','Got you!'):t2('ホイ！ はずれ','Missed')):r&&s.ph===0?t2('あいこ','Tie'):s.ph>=2?side(s.atk)+t2('の攻め',' attacks'):t2('じゃんけん','Rock, paper, scissors'),300,256,34);
  if(v.can){if(s.ph<2)JK.forEach((j,i)=>btn(c,10+i*197,610,187,140,t2(...j),true,en?24:40));
   else{[[220,550],[400,635],[220,720],[40,635]].forEach(([x,y],i)=>btn(c,x,y,160,80,AR[i],true,54));text(c,s.turn===s.atk?t2('指さす','Point'):t2('向く','Look'),300,675,24)}}
  else if(s.win===undefined)text(c,t2('相手が選んでいます','They are choosing'),300,670,26,'#777')}})}

/* ババ抜き: 1〜10 の ♠♥ とジョーカーの21枚 */
{const mate=(h,c)=>h.findIndex(q=>q!==52&&c!==52&&q%13===c%13);
const X=(n,i)=>{const sp=Math.min(92,436/Math.max(1,n-1));return 300-(sp*(n-1)+84)/2+i*sp};
G.push({id:'bb',name:'ババ抜き',H:800,rule:'相手の手札から1枚引く。同じ数字がそろえば捨てられる。先に手札がなくなったほうが勝ち。最後にジョーカーを持っていたら負け。',en:['Old maid','Draw one card from the other hand. Matching numbers are discarded. Empty your hand first to win. Whoever is left holding the joker loses.'],
 init(seed,f){const h=[[],[]];shuf(seed,21).forEach((v,i)=>{const hd=h[i%2?1-f:f],c=v<20?(v>>1)+13*(v&1):52,j=mate(hd,c);j>=0?hd.splice(j,1):hd.push(c)});const s={seed,h,turn:f,k:0,last:null};for(const o of[0,1])if(!h[o].length)s.win=o;return s},
 apply(s,m){const t=s.turn,o=1-t;if(!int(m,s.h[o].length))return false;const c=s.h[o].splice(m,1)[0],j=mate(s.h[t],c);s.last={c,by:t,pair:j>=0};j>=0?s.h[t].splice(j,1):s.h[t].push(c);
  const h=s.h[t];for(let i=h.length-1;i>0;i--){const r=rnd(s.seed,1000+s.k++)*(i+1)|0;[h[i],h[r]]=[h[r],h[i]]} // 次に引かれる手札を切る
  if(!s.h[t].length)s.win=t;else if(!s.h[o].length)s.win=o;s.turn=o;return true},
 hit(x,y,s){if(y<60||y>230)return -1;const n=s.h[1-s.turn].length;for(let i=n-1;i>=0;i--)if(x>=X(n,i)&&x<X(n,i)+84)return i;return -1},
 hold:()=>900,
 draw(c,s,v){const bot=v.local?(s.win===undefined?s.turn:0):v.me,row=(o,y,up)=>{const h=s.h[o],n=h.length;h.forEach((cd,i)=>card(c,X(n,i),y,84,cd,up));text(c,side(o)+t2(` ${n}枚`,`: ${n}`),300,y+(up?158:-32),26)};
  row(1-bot,80,false);row(bot,540,true);
  const l=s.last;if(l){text(c,side(l.by)+(l.pair?t2('がペアを捨てた',' discarded a pair'):t2('が1枚引いた',' drew a card')),300,300,28);card(c,258,326,84,l.c,l.pair||v.local||l.by===v.me)}
  if(v.can)text(c,t2('上の札から1枚選ぶ','Pick a card from the top row'),300,496,22,'#777')}})}

/* ブラックジャック: 札は全部見せて、交互に引くか止めるかを選ぶ */
{const tot=h=>{let t=0,a=0;for(const c of h){const r=c%13;t+=r===0?11:r>9?10:r+1;if(r===0)a++}while(t>21&&a){t-=10;a--}return t};
const deal=s=>{for(let n=0;n<20;n++){s.dk=shuf(s.seed,52,s.rd*100+n*7);s.h=[[s.dk[0],s.dk[2]],[s.dk[1],s.dk[3]]];s.di=4;s.st=[0,1].map(o=>tot(s.h[o])===21?1:0);if(!(s.st[0]&&s.st[1]))break}s.turn=s.st[s.st0]?1-s.st0:s.st0};
G.push({id:'bj',name:'ブラックジャック',H:800,rule:'交互に「引く」か「止める」を選ぶ。21に近いほうがその回の勝ち。21を超えたら負け。3勝先取。',en:['Blackjack duel','Take turns to hit or stand. Closest to 21 wins the round. Go over 21 and you lose it. First to 3 rounds.'],
 init(seed,f){const s={seed,pts:[0,0],rd:0,st0:f,prev:null};deal(s);return s},
 apply(s,m){if(m!==0&&m!==1)return false;const t=s.turn,o=1-t;s.prev=null;let w;
  if(m===0){s.h[t].push(s.dk[s.di++]);const v=tot(s.h[t]);if(v>21)w=o;else if(v===21)s.st[t]=1}else s.st[t]=1;
  if(w===undefined&&s.st[0]&&s.st[1]){const a=tot(s.h[0]),b=tot(s.h[1]);w=a>b?0:b>a?1:-1}
  if(w===undefined){if(!s.st[o])s.turn=o;return true}
  s.prev={h:s.h,w};if(w>=0)s.pts[w]++;s.rd++;if(w>=0&&s.pts[w]>=3)s.win=w;else if(s.rd>=9)s.win=s.pts[0]>s.pts[1]?0:s.pts[1]>s.pts[0]?1:-1;else{s.st0=1-s.st0;deal(s)}return true},
 hit:(x,y)=>y>680?(x<300?0:1):-1,hold:s=>s.prev?1800:300,info:s=>bw(s.pts[0],s.pts[1]),
 draw(c,s,v){const P=s.prev&&(v.t<1800||s.win!==undefined)?s.prev:null,H=P?P.h:s.h,me=v.me;
  for(const[o,y]of[[1-me,70],[me,400]]){const h=H[o],n=h.length,sp=Math.min(100,430/Math.max(1,n-1));h.forEach((cd,i)=>card(c,30+i*sp,y,110,cd,true));const tt=tot(h);
   text(c,side(o)+' '+tt+(tt>21?t2(' バースト',' bust'):!P&&s.st[o]?t2(' 止め',' stands'):''),260,y+192,30);pips(c,470,y+192,s.pts[o],3,34,11)}
  if(P)text(c,P.w<0?t2('引き分け','Push'):side(P.w)+t2('の勝ち',' wins the round'),300,336,34);
  else if(v.can){btn(c,20,690,270,100,t2('引く','Hit'),true,44);btn(c,310,690,270,100,t2('止める','Stand'),false,44)}}})}

G.push({id:'hl',name:'ハイ＆ロー',H:760,rule:'次の札が今の札より大きいか小さいかを当てる。当たれば1点。同じ数字は点なし。7回ずつ答えて、点が多いほうが勝ち。Aがいちばん小さく、Kがいちばん大きい。',en:['High-low','Guess whether the next card is higher or lower. A right guess scores 1, and equal cards score nothing. Seven guesses each. Ace is low and king is high.'],
 init:(seed,f)=>({dk:shuf(seed,52),i:0,pts:[0,0],n:0,turn:f,last:null}),
 apply(s,m){if(m!==0&&m!==1||s.n>=14)return false;const a=s.dk[s.i]%13,b=s.dk[++s.i]%13,ok=a!==b&&(b>a)===(m===0);s.last={ok,tie:a===b,by:s.turn};if(ok)s.pts[s.turn]++;s.n++;s.turn=1-s.turn;if(s.n>=14)s.win=s.pts[0]>s.pts[1]?0:s.pts[1]>s.pts[0]?1:-1;return true},
 hit:(x,y)=>y>560?(x<300?0:1):-1,hold:()=>900,info:s=>bw(s.pts[0],s.pts[1]),
 draw(c,s,v){const fl=s.last&&v.t<350;if(s.i>0){c.globalAlpha=.35;card(c,40,150,170,s.dk[s.i-1],true);c.globalAlpha=1}
  card(c,200,100,200,s.dk[s.i],!fl);card(c,446,190,110,0,false);text(c,t2(`残り${14-s.n}回`,`${14-s.n} left`),500,380,22);
  if(s.last&&!fl)text(c,s.last.tie?t2('同じ数字','Same number'):side(s.last.by)+(s.last.ok?t2(' 当たり',' is right'):t2(' はずれ',' is wrong')),300,470,34);
  if(v.can){btn(c,20,580,270,150,t2('ハイ ▲','Higher'),true,46);btn(c,310,580,270,150,t2('ロー ▼','Lower'),false,46)}}});
