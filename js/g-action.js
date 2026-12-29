/* ---------- 同時に動くゲーム。自分の側の当たり判定は自分の端末が決める ---------- */
const lane=(c,o,f)=>{c.save();c.beginPath();c.rect(o*300,0,300,800);c.clip();c.translate(o*300,0);f();c.restore()};
const man=(c,x,y,fill)=>{c.fillStyle=fill;c.strokeStyle=B;c.lineWidth=4;c.beginPath();c.roundRect(x-18,y,36,60,12);c.fill();c.stroke();c.beginPath();c.arc(x,y-18,17,0,TAU);c.fill();c.stroke()};
const fxSeen=(x,label)=>{for(const s of[0,1])if(x.L[s].fxn>x.sf[s]){x.sf[s]=x.L[s].fxn;fxOn(label)}}; // どちらかが必殺技を使ったら演出を出す

/* ホームラン競争: 球は fr が t0 のときに投げられ、t1 に手元へ届く */
{const pitch=(seed,p)=>{const t0=70+p*135;return[t0,t0+44+(rnd(seed,p+7)*34|0)]},far=e=>e<=2?130:e<=5?100:e<=9?60:e<=13?25:0,sum=a=>a.reduce((p,v)=>p+v,0);
G.push({id:'hr',name:'ホームラン競争',H:800,rt:true,split:'x',rule:'球が手元に来た瞬間にタップして打つ。ぴったりなほど遠くへ飛ぶ。8球の合計飛距離で勝負。必殺フルスイングは次に当てた球の飛距離が2倍。2回まで。',localRule:'左が黒、右が白。',en:['Home run derby','Tap the moment the ball reaches the plate. Better timing sends it farther. Eight pitches, and the longest total wins. A full swing doubles your next hit, twice per match.',' Black is on the left and white on the right.'],
 sp:['必殺フルスイング','Full swing'],spOk:(x,i)=>x.L[i].sp>0&&!x.L[i].arm&&!x.L[i].z,spOn:(x,i)=>!!x.L[i].arm,spUse(x,i){x.L[i].arm=1;x.L[i].sp--},
 live:()=>({a:[],sp:2,arm:0,z:0,fxn:0}),begin(x){x.sw=[-99,-99];x.rt=[-999,-999];x.pl=[0,0];x.sf=[0,0]},
 press(x,s){const l=x.L[s],p=l.a.length;if(p>=8)return;const[t0,t1]=pitch(x.seed,p);if(x.fr<t0)return;let d=far(Math.abs(x.fr-t1)*(l.arm?.65:1));x.sw[s]=x.fr;if(l.arm){l.arm=0;if(d){d*=2;l.fxn++}}l.a.push(d)},
 step(x){for(const s of x.mine){const l=x.L[s],p=l.a.length;if(p>=8)l.z=1;else if(x.fr>pitch(x.seed,p)[1]+14)l.a.push(0)}
  for(const s of[0,1]){const n=x.L[s].a.length;if(n>x.pl[s]){x.pl[s]=n;x.rt[s]=x.fr;if(!x.mine.includes(s))x.sw[s]=x.fr}}fxSeen(x,['必殺フルスイング','FULL SWING'])},
 clean:l=>({a:Array.isArray(l.a)?l.a.slice(0,8).map(v=>clamp(num(v),0,260)):[],sp:clamp(num(l.sp)|0,0,2),arm:l.arm?1:0,z:l.z?1:0,fxn:num(l.fxn)}),
 result([a,b]){if(a.z&&b.z){const p=sum(a.a),q=sum(b.a);return p>q?0:q>p?1:-1}},
 draw(c,x){for(const o of[0,1])lane(c,o,()=>{const l=x.L[o],p=l.a.length;c.fillStyle=o?W:'#e4e4e4';c.fillRect(0,0,300,800);c.beginPath();c.moveTo(150,720);c.lineTo(-60,300);c.lineTo(360,300);c.closePath();c.fillStyle=o?'#e4e4e4':W;c.fill();
   man(c,150,120,'#999');if(p<8){const[t0,t1]=pitch(x.seed,p);if(x.fr>=t0&&x.fr<=t1+14){c.beginPath();c.arc(150,190+(x.fr-t0)/(t1-t0)*450,11,0,TAU);c.fillStyle=W;c.fill();c.lineWidth=3;c.strokeStyle=B;c.stroke()}}
   c.fillStyle=B;c.fillRect(126,634,48,12);man(c,92,640,o?W:B);const sa=x.fr-x.sw[o];c.save();c.translate(112,668);c.rotate(sa<10?-2.2+sa*.42:-1.9);c.fillStyle=B;c.fillRect(0,-5,84,10);c.restore();
   const since=x.fr-x.rt[o];if(p&&since<70){const d=l.a[p-1];text(c,d?d+'m':t2('空振り','Miss'),150,430,d>=200?64:48);if(d>=100)text(c,t2('ホームラン','HOME RUN'),150,490,26);if(d&&since<40){const q=since/40;c.beginPath();c.arc(150+(o?-1:1)*q*70,640-q*(200+d*2),10,0,TAU);c.fillStyle=B;c.fill()}}
   text(c,sum(l.a)+'m',150,48,40);pips(c,45,92,p,8,30,8);if(l.arm)text(c,t2('フルスイング準備OK','Full swing ready'),150,770,20)});
  line(c,300,0,300,800,4)}})}

/* フリースロー: ゲージが印（0.72）に近いときに投げると入る */
G.push({id:'fs',name:'フリースロー',H:800,rt:true,split:'x',rule:'横のゲージが印に重なったときにタップして投げる。30秒で多く入れたほうが勝ち。3回続けて入れると必殺シュートが使え、必ず入って3点。',localRule:'左が黒、右が白。',en:['Free throws','Tap when the gauge is on the mark to shoot. Most points in 30 seconds wins. Three in a row unlocks a power shot that always scores 3.',' Black is on the left and white on the right.'],
 sp:['必殺シュート','Power shot'],spOk:(x,i)=>x.L[i].st>=3&&!x.L[i].arm&&!x.L[i].z,spOn:(x,i)=>!!x.L[i].arm,spUse(x,i){x.L[i].arm=1},
 live:()=>({sc:0,n:0,st:0,arm:0,z:0,fxn:0}),begin(x){x.sh=[null,null];x.sf=[0,0]},
 pw:(x,o)=>{const p=(x.fr*(1.6+x.L[o].sc*.04)+o*37)%140;return p<70?p/70:(140-p)/70},
 press(x,s){const l=x.L[s];if(l.z||x.sh[s]||x.el>=30000)return;const p=this.pw(x,s),sp=!!(l.arm&&l.st>=3);x.sh[s]={t:x.fr,ok:sp||Math.abs(p-.72)<.085,p,sp};if(sp){l.arm=0;l.fxn++}},
 step(x){for(const s of x.mine){const l=x.L[s],h=x.sh[s];if(h&&x.fr-h.t>=46){l.n++;if(h.ok){l.sc+=h.sp?3:1;l.st=h.sp?0:Math.min(3,l.st+1)}else l.st=0;x.sh[s]=null}}fxSeen(x,['必殺シュート','POWER SHOT'])},
 frame(x){if(x.el>=30000)for(const s of x.mine)if(!x.sh[s])x.L[s].z=1},
 clean:l=>({sc:clamp(num(l.sc)|0,0,300),n:num(l.n),st:clamp(num(l.st)|0,0,3),arm:l.arm?1:0,z:l.z?1:0,fxn:num(l.fxn)}),
 result([a,b]){if(a.z&&b.z)return a.sc>b.sc?0:b.sc>a.sc?1:-1},
 draw(c,x){for(const o of[0,1])lane(c,o,()=>{const l=x.L[o],h=x.sh[o];c.fillStyle=o?W:'#e4e4e4';c.fillRect(0,0,300,800);
   c.fillStyle=W;c.fillRect(70,90,160,110);c.lineWidth=5;c.strokeStyle=B;c.strokeRect(70,90,160,110);c.strokeRect(120,130,60,50);line(c,112,200,188,200,8);for(let i=0;i<5;i++)line(c,116+i*17,204,124+i*13,250,2);
   man(c,150,660,o?W:B);let bx=150,by=600;
   if(h){const q=(x.fr-h.t)/46,tx=h.ok?150:150+(h.p>.72?74:-74),ty=h.ok?215:150;bx=150+(tx-150)*q;by=600+(ty-600)*q-Math.sin(q*Math.PI)*190;
    if(h.sp)for(let i=1;i<5;i++){const p=Math.max(0,q-.05*i);c.globalAlpha=.5-.1*i;c.beginPath();c.arc(150+(tx-150)*p,600+(ty-600)*p-Math.sin(p*Math.PI)*190,20,0,TAU);c.fillStyle=B;c.fill()}c.globalAlpha=1}
   c.beginPath();c.arc(bx,by,20,0,TAU);c.fillStyle=h&&h.sp?B:W;c.fill();c.lineWidth=4;c.strokeStyle=B;c.stroke();line(c,bx-20,by,bx+20,by,2,h&&h.sp?W:B);
   if(x.mine.includes(o)&&!l.z){const p=this.pw(x,o);c.fillStyle=W;c.fillRect(250,330,26,360);c.lineWidth=4;c.strokeStyle=B;c.strokeRect(250,330,26,360);c.fillStyle='#999';c.fillRect(252,330+360*(1-.72-.085),22,360*.17);c.fillStyle=B;c.fillRect(242,330+360*(1-p)-6,42,12)}
   text(c,l.sc,150,48,56);pips(c,120,300,l.st,3,30,8);if(l.arm)text(c,t2('必殺シュート準備OK','Power shot ready'),150,775,20)});
  line(c,300,0,300,800,4);c.fillStyle=W;c.beginPath();c.arc(300,400,38,0,TAU);c.fill();c.lineWidth=5;c.strokeStyle=B;c.stroke();text(c,Math.ceil((30000-clamp(x.el,0,30000))/1000),300,402,34)}});

/* 100m走 */
G.push({id:'rn',name:'100m走',H:800,rt:true,split:'x',rule:'左と右を交互にタップして走る。同じ側を続けて押すとつまずく。先にゴールしたほうが勝ち。走るとたまるゲージが満タンになると、必殺ダッシュが使える。',localRule:'左のレーンが黒、右が白。自分のレーンの左右をタップ。',en:['100 m dash','Tap left and right in turn to run. Tapping the same side twice makes you stumble. First across the line wins. Running fills a gauge that unlocks a dash.',' Black runs on the left and white on the right. Tap the two sides of your own lane.'],
 sp:['必殺ダッシュ','Dash'],spOk:(x,i)=>x.L[i].g>=18&&!x.L[i].z,spOn:(x,i)=>x.bo[i]>0,spUse(x,i){x.L[i].g=0;x.bo[i]=110;x.L[i].fxn++},
 live:()=>({d:0,t:0,g:0,z:0,f:0,fxn:0}),begin(x){x.v=[0,0];x.ls=[-1,-1];x.bo=[0,0];x.sf=[0,0]},
 down(x,s,px){const l=x.L[s];if(l.z)return;const sd=px<(x.mine.length>1?s*300+150:300)?0:1;if(sd!==x.ls[s]){x.v[s]=Math.min(9,x.v[s]+1.15);l.g=Math.min(18,l.g+1)}else x.v[s]*=.6;x.ls[s]=sd},
 step(x){for(const s of x.mine){const l=x.L[s];l.f=x.fr;if(l.z)continue;x.v[s]*=.975;if(x.bo[s]>0)x.bo[s]--;l.d+=x.v[s]*.021*(x.bo[s]>0?1.8:1);if(l.d>=100){l.d=100;l.z=1;l.t=x.fr}}fxSeen(x,['必殺ダッシュ','DASH'])},
 clean:l=>({d:clamp(num(l.d),0,100),t:num(l.t),g:clamp(num(l.g)|0,0,18),z:l.z?1:0,f:num(l.f),fxn:num(l.fxn)}),
 result([a,b]){if(a.z&&b.z)return a.t<b.t?0:b.t<a.t?1:-1;if(a.z&&b.f>a.t+30)return 0;if(b.z&&a.f>b.t+30)return 1},
 draw(c,x){c.fillStyle='#ccc';c.fillRect(0,0,600,800);for(const o of[0,1])lane(c,o,()=>{const l=x.L[o],y=716-l.d*6.1,ph=Math.sin(l.d*1.6);c.fillStyle=o?W:'#eee';c.fillRect(30,60,240,700);
   for(let m=0;m<=100;m+=10)line(c,30,716-m*6.1,270,716-m*6.1,m%50?1:3,'#999');for(let i=0;i<12;i++){c.fillStyle=i%2?B:W;c.fillRect(30+i*20,94,20,12)}
   if(x.bo[o]>0)for(let i=0;i<4;i++)line(c,96+i*36,y+40+i%2*16,96+i*36,y+100+i%2*30,5,'#888');
   line(c,150,y+14,150-ph*18,y+46,8);line(c,150,y+14,150+ph*18,y+46,8);c.fillStyle=o?W:B;c.lineWidth=4;c.strokeStyle=B;c.beginPath();c.roundRect(134,y-22,32,42,10);c.fill();c.stroke();c.beginPath();c.arc(150,y-38,15,0,TAU);c.fill();c.stroke();
   text(c,Math.floor(l.d)+'m',150,34,30);c.lineWidth=3;c.strokeStyle=B;c.strokeRect(40,772,220,16);c.fillStyle=B;c.fillRect(40,772,220*l.g/18,16);
   if(x.mine.includes(o)&&!l.z)for(const k of[0,1]){c.beginPath();c.arc(k?232:68,734,20,0,TAU);c.lineWidth=4;c.strokeStyle=B;c.fillStyle=B;x.ls[o]===k?c.stroke():c.fill()}});
  line(c,300,0,300,800,4)}});

/* タンク: 弾は [番号,x,y,vx,vy,はね返った回数]。当たったかどうかは撃たれた側が決め、番号を hit に入れて知らせる */
{const WL=[[200,250,200,40],[200,510,200,40],[50,385,120,30],[430,385,120,30]];
function shove(o,r){o.x=clamp(o.x,r,600-r);o.y=clamp(o.y,r,800-r);for(const[x,y,w,h]of WL){const cx=clamp(o.x,x,x+w),cy=clamp(o.y,y,y+h),dx=o.x-cx,dy=o.y-cy,d2=dx*dx+dy*dy;if(d2>=r*r)continue;if(d2===0){o.y=o.y<y+h/2?y-r:y+h+r;continue}const d=Math.sqrt(d2);o.x=cx+dx/d*r;o.y=cy+dy/d*r}}
function fly(b){b[1]+=b[3];b[2]+=b[4];let hit=0;if(b[1]<6||b[1]>594){b[3]=-b[3];b[1]=clamp(b[1],6,594);hit=1}if(b[2]<6||b[2]>794){b[4]=-b[4];b[2]=clamp(b[2],6,794);hit=1}
  for(const[x,y,w,h]of WL)if(b[1]>x-6&&b[1]<x+w+6&&b[2]>y-6&&b[2]<y+h+6){const px=b[1]-b[3],py=b[2]-b[4];if(px<=x-6||px>=x+w+6)b[3]=-b[3];else b[4]=-b[4];b[1]=px;b[2]=py;hit=1}
  return!(hit&&++b[5]>1)}
G.push({id:'tk',name:'タンク',H:800,rt:true,split:'y',flip:true,rule:'指を置いてずらすと、その方向に進む。タップしたところへ弾を撃つ。弾は壁で1回はね返る。3発当てたほうが勝ち。',localRule:'下半分が黒、上半分が白の操作。弾は戦車の向きに飛ぶ。',en:['Tanks','Hold and drag to drive that way. Tap where you want to fire. Shells bounce off a wall once. Land three hits to win.',' Black steers in the bottom half and white in the top half. Shells fly the way the tank faces.'],
 live:s=>({x:300,y:s?100:700,a:s?1.57:-1.57,hp:3,b:[],hit:[],k:0}),
 begin(x){x.tc=[null,null];x.joy=[null,null];x.cd=[0,0];x.inv=[0,0];x.vis=[null,null];x.lhp=[3,3];x.boom=null},
 fire(x,s,tx,ty){const l=x.L[s];if(l.hp<=0||x.cd[s]>0||l.b.length>=3)return;const a=tx===undefined?l.a:Math.atan2(ty-l.y,tx-l.x),dx=Math.cos(a),dy=Math.sin(a);l.a=Math.round(a*100)/100;l.b.push([++l.k,l.x+dx*30,l.y+dy*30,dx*5.5,dy*5.5,0]);x.cd[s]=24},
 down(x,s,px,py,id){x.tc[s]={id,sx:px,sy:py,t:x.now,mv:0}},
 move(x,s,px,py,id){const t=x.tc[s];if(!t||t.id!==id)return;const dx=px-t.sx,dy=py-t.sy,d=Math.hypot(dx,dy);if(d>14){t.mv=1;x.joy[s]=[dx/d,dy/d]}},
 up(x,s,px,py,id){const t=x.tc[s];if(!t||t.id!==id)return;if(!t.mv&&x.now-t.t<350)x.mine.length>1?this.fire(x,s):this.fire(x,s,px,py);x.tc[s]=null;x.joy[s]=null},
 step(x){for(const s of[0,1]){const l=x.L[s];if(x.mine.includes(s)&&l.hp>0){if(x.cd[s]>0)x.cd[s]--;if(x.inv[s]>0)x.inv[s]--;const j=x.joy[s];if(j){l.x+=j[0]*2.5;l.y+=j[1]*2.5;l.a=Math.round(Math.atan2(j[1],j[0])*100)/100;shove(l,22)}}
   l.b=l.b.filter(fly);if(l.hp<x.lhp[s])x.boom=[l.x,l.y,x.fr];x.lhp[s]=l.hp}
  for(const s of x.mine){const l=x.L[s],o=x.L[1-s];if(o.hit.length)l.b=l.b.filter(b=>!o.hit.includes(b[0]));
   if(l.hp>0)for(const b of o.b){if(l.hit.includes(b[0]))continue;const dx=b[1]-l.x,dy=b[2]-l.y;if(dx*dx+dy*dy<784){l.hit.push(b[0]);if(l.hit.length>8)l.hit.shift();if(x.inv[s]<=0){l.hp--;x.inv[s]=60}}}}},
 clean:l=>({x:clamp(num(l.x,300),0,600),y:clamp(num(l.y,400),0,800),a:num(l.a),hp:clamp(num(l.hp)|0,0,3),k:num(l.k),hit:Array.isArray(l.hit)?l.hit.slice(-8).map(v=>num(v)):[],b:Array.isArray(l.b)?l.b.slice(0,4).filter(b=>Array.isArray(b)&&b.length===6&&b.every(Number.isFinite)).map(b=>b.slice()):[]}),
 result([a,b]){if(a.hp<=0&&b.hp<=0)return -1;if(a.hp<=0)return 1;if(b.hp<=0)return 0},
 draw(c,x){const f=x.mine.length===1&&x.mine[0]===1;c.fillStyle='#ddd';c.fillRect(0,0,600,800);c.save();if(f){c.translate(600,800);c.rotate(Math.PI)}
  for(let i=1;i<8;i++)line(c,0,i*100,600,i*100,1,'#c8c8c8');for(let i=1;i<6;i++)line(c,i*100,0,i*100,800,1,'#c8c8c8');
  c.fillStyle=B;for(const[a,b,w,h]of WL)c.fillRect(a,b,w,h);c.lineWidth=8;c.strokeStyle=B;c.strokeRect(4,4,592,792);
  for(const s of[0,1]){const l=x.L[s];let v=x.vis[s];if(!v||x.mine.includes(s))v=x.vis[s]={x:l.x,y:l.y};else{v.x+=(l.x-v.x)*.3;v.y+=(l.y-v.y)*.3}
   if(l.hp>0&&!(x.inv[s]>0&&(x.fr>>2)%2)){c.save();c.translate(v.x,v.y);c.rotate(l.a);c.fillStyle=s?W:B;c.strokeStyle=B;c.lineWidth=4;c.fillRect(-24,-18,48,36);c.strokeRect(-24,-18,48,36);c.fillStyle=B;c.fillRect(-27,-25,54,8);c.fillRect(-27,17,54,8);
    c.fillStyle=s?B:W;c.fillRect(6,-5,30,10);c.lineWidth=2;c.strokeRect(6,-5,30,10);c.beginPath();c.arc(0,0,12,0,TAU);c.fill();c.lineWidth=3;c.stroke();c.restore()}
   for(let i=0;i<3;i++){c.fillStyle=i<l.hp?(s?W:B):'#aaa';c.fillRect(v.x-23+i*16,v.y+(s?-48:38),12,8);c.lineWidth=2;c.strokeStyle=B;c.strokeRect(v.x-23+i*16,v.y+(s?-48:38),12,8)}
   for(const b of l.b){c.beginPath();c.arc(b[1],b[2],6,0,TAU);c.fillStyle=s?W:B;c.fill();c.lineWidth=3;c.strokeStyle=B;c.stroke()}}
  if(x.boom&&x.fr-x.boom[2]<24){const k=(x.fr-x.boom[2])/24;c.beginPath();c.arc(x.boom[0],x.boom[1],20+k*56,0,TAU);c.lineWidth=12*(1-k);c.strokeStyle=B;c.stroke()}
  c.restore()}})}

/* ポカポカハンマー: たたいた回数 sw、ガード中 g、当てられた回数 dmg、防いだ回数 blk。当たったかどうかは、たたかれた側が決める */
G.push({id:'hm',name:'ポカポカハンマー',H:800,rt:true,split:'y',rule:'右側をタップでたたく。左側を押している間はガード。ガードされると、しばらく動けない。ガードは押し続けると破れる。先に5回当てたほうが勝ち。',localRule:'下のボタンが黒、上のボタンが白。',en:['Hammer bonk','Tap the right side to hit. Hold the left side to guard. A blocked hit leaves you stunned, and a guard held too long breaks. First to land five hits wins.',' Black uses the bottom buttons and white the top ones.'],
 live:()=>({sw:0,g:0,dmg:0,blk:0}),
 begin(x){x.h=[0,1].map(()=>({cd:0,stun:0,gcd:0,gt:0,gid:null,seen:0,sblk:0,imp:0,swT:-99,hitT:-99,blkT:-99,rs:0,rd:0,rb:0}))},
 down(x,s,px,py,id){const l=x.L[s],h=x.h[s];if(h.stun>0)return;if(x.mine.length>1&&s===1?px>300:px<300){if(h.gcd<=0){l.g=1;h.gt=0;h.gid=id}}else if(h.cd<=0&&!l.g){l.sw++;h.cd=36;h.swT=x.fr}},
 up(x,s,px,py,id){const h=x.h[s];if(h.gid===id){x.L[s].g=0;h.gid=null;h.gcd=14}},
 step(x){for(const s of[0,1]){const l=x.L[s],h=x.h[s],o=x.L[1-s];
   if(!x.mine.includes(s)){if(l.sw>h.rs)h.swT=x.fr;h.rs=l.sw;if(l.dmg>h.rd)h.hitT=x.fr;h.rd=l.dmg;if(l.blk>h.rb)h.blkT=x.fr;h.rb=l.blk;continue}
   if(h.cd>0)h.cd--;if(h.stun>0)h.stun--;if(h.gcd>0)h.gcd--;if(l.g&&++h.gt>50){l.g=0;h.gid=null;h.gcd=60}
   if(o.sw>h.seen){h.seen=o.sw;h.imp=10}
   if(h.imp>0&&--h.imp===0){if(l.g){l.blk++;h.blkT=x.fr}else{l.dmg=Math.min(5,l.dmg+1);h.hitT=x.fr}}
   if(o.blk>h.sblk){h.sblk=o.blk;h.stun=55;l.g=0;h.gid=null}}},
 clean:l=>({sw:num(l.sw),g:l.g?1:0,dmg:clamp(num(l.dmg)|0,0,5),blk:num(l.blk)}),
 result([a,b]){if(a.dmg>=5&&b.dmg>=5)return -1;if(a.dmg>=5)return 1;if(b.dmg>=5)return 0},
 draw(c,x){const loc=x.mine.length>1;c.fillStyle=W;c.fillRect(0,0,600,800);line(c,0,570,600,570,6);
  for(const s of[0,1]){const l=x.L[s],h=x.h[s],d=s?-1:1,bx=s?420:180,sw=x.fr-h.swT,hit=x.fr-h.hitT,blk=x.fr-h.blkT,stun=x.mine.includes(s)&&h.stun>0,ec=s?B:W;
   c.fillStyle=s?W:B;c.strokeStyle=B;c.lineWidth=6;c.beginPath();c.roundRect(bx-45,410,90,160,24);c.fill();c.stroke();
   const hy=355-(l.dmg>=5?96:l.dmg*9)+(hit<8?12:0);line(c,bx,410,bx,hy+40,10);c.fillStyle=s?W:B;c.beginPath();c.arc(bx,hy,44,0,TAU);c.fill();c.lineWidth=6;c.strokeStyle=B;c.stroke(); // 当てられるほど首が伸びる
   if(hit<26||l.dmg>=5)for(const ex of[-16,16]){line(c,bx+ex-8,hy-12,bx+ex+8,hy+4,5,ec);line(c,bx+ex+8,hy-12,bx+ex-8,hy+4,5,ec)}else{c.fillStyle=ec;for(const ex of[-16,16]){c.beginPath();c.arc(bx+ex+d*4,hy-4,7,0,TAU);c.fill()}}
   if(l.g||blk<10){c.beginPath();c.arc(bx,hy,62,Math.PI*1.05,Math.PI*1.95);c.lineWidth=18;c.strokeStyle=B;c.stroke();c.lineWidth=7;c.strokeStyle=W;c.stroke()}
   c.save();c.translate(bx+d*40,440);c.scale(d,1);c.rotate((sw<10?-1+sw*.2:sw<18?1-(sw-10)*.25:-1)+(stun?-.7:0));line(c,0,0,0,-150,12);c.fillStyle=B;c.fillRect(-18,-190,96,56);c.fillStyle=W;c.fillRect(60,-182,10,40);c.restore();
   pips(c,bx-56,606,x.L[1-s].dmg,5,28,10);if(blk<18)text(c,t2('ガード！','Blocked!'),bx,205,30);else if(stun)text(c,t2('しびれた','Stunned'),bx,205,26)}
  const pad=(y0,rot)=>{c.save();if(rot){c.translate(600,y0*2+150);c.rotate(Math.PI)}btn(c,20,y0,270,150,t2('ガード','Guard'),false,40);btn(c,310,y0,270,150,t2('たたく','Hit'),true,40);c.restore()};
  pad(640,0);if(loc)pad(10,1)}});

/* ライトバイク: 30×40 のマス目。p は曲がった地点の列、(hx,hy) が今いるマス */
{const DV=[[0,-1],[1,0],[0,1],[-1,0]];
G.push({id:'sn',name:'ライトバイク',H:800,rt:true,split:'y',flip:true,rule:'バイクは止まらずに走り続け、通った跡が壁になる。画面の左右をタップして曲がる。壁か跡にぶつかったら負け。',localRule:'下半分が黒、上半分が白の操作。',en:['Light bikes','Your bike never stops and leaves a wall behind it. Tap the left or right of the screen to turn. Hit a wall or a trail and you lose.',' Black steers in the bottom half and white in the top half.'],
 live:s=>({p:[[15,s?4:35]],d:s?2:0,hx:15,hy:s?4:35,dead:0,f:0}),
 begin(x){x.occ=[new Set,new Set];x.nd=[null,null];x.rk=['','']},
 down(x,s,px){const l=x.L[s];if(l.dead||x.nd[s]!==null)return;x.nd[s]=(l.d+((s===1?px>300:px<300)?3:1))%4},
 cells(x,s){if(x.mine.includes(s))return x.occ[s];const l=x.L[s],key=l.p.length+':'+l.hx+':'+l.hy;if(x.rk[s]!==key){x.rk[s]=key;const S=new Set,pts=[...l.p,[l.hx,l.hy]];
   for(let i=0;i<pts.length-1;i++){let[a,b]=pts[i];const[e,g]=pts[i+1],dx=Math.sign(e-a),dy=Math.sign(g-b);for(let n=0;n<60;n++){S.add(a+b*30);if(a===e&&b===g)break;a+=dx;b+=dy}}S.add(l.hx+l.hy*30);x.occ[s]=S}return x.occ[s]},
 step(x){if(x.fr%6)return;for(const s of x.mine){const l=x.L[s];if(l.dead)continue;if(x.nd[s]!==null&&l.p.length<300){l.d=x.nd[s];l.p.push([l.hx,l.hy])}x.nd[s]=null;
   x.occ[s].add(l.hx+l.hy*30);const nx=l.hx+DV[l.d][0],ny=l.hy+DV[l.d][1],k=nx+ny*30;
   if(nx<0||nx>29||ny<0||ny>39||x.occ[s].has(k)||this.cells(x,1-s).has(k)){l.dead=1;continue}l.hx=nx;l.hy=ny;l.f++}},
 clean:l=>({p:Array.isArray(l.p)?l.p.slice(0,302).filter(q=>Array.isArray(q)&&int(q[0],30)&&int(q[1],40)).map(q=>[q[0],q[1]]):[],d:int(l.d,4)?l.d:0,hx:clamp(num(l.hx)|0,0,29),hy:clamp(num(l.hy)|0,0,39),dead:l.dead?1:0,f:num(l.f)}),
 result([a,b]){if(a.dead&&b.dead)return a.f>b.f?0:b.f>a.f?1:-1;if(a.dead&&b.f>a.f+3)return 1;if(b.dead&&a.f>b.f+3)return 0},
 draw(c,x){const f=x.mine.length===1&&x.mine[0]===1;c.fillStyle='#bbb';c.fillRect(0,0,600,800);c.save();if(f){c.translate(600,800);c.rotate(Math.PI)}
  for(let i=1;i<30;i++)line(c,i*20,0,i*20,800,1,'#aaa');for(let i=1;i<40;i++)line(c,0,i*20,600,i*20,1,'#aaa');c.lineCap='square';
  for(const s of[0,1]){const l=x.L[s],pts=[...l.p,[l.hx,l.hy]];for(const[w,col]of[[16,B],[s?9:16,s?W:B]]){c.beginPath();pts.forEach(([a,b],i)=>i?c.lineTo(a*20+10,b*20+10):c.moveTo(a*20+10,b*20+10));c.lineWidth=w;c.strokeStyle=col;c.stroke()}
   const hx=l.hx*20+10,hy=l.hy*20+10;c.fillStyle=s?W:B;c.fillRect(hx-13,hy-13,26,26);c.lineWidth=4;c.strokeStyle=B;c.strokeRect(hx-13,hy-13,26,26);if(l.dead){line(c,hx-24,hy-24,hx+24,hy+24,8);line(c,hx+24,hy-24,hx-24,hy+24,8)}}
  c.lineCap='butt';c.lineWidth=8;c.strokeStyle=B;c.strokeRect(0,0,600,800);c.restore()}})}

/* おばけたたき: 出る順番は種から決まり、2人とも同じ。白の側は180度回した配置 */
{const list=seed=>{const o=[];let h=0;for(let i=0;i<36;i++){h=(h+1+(rnd(seed,i)*5|0))%6;o.push({h,t:50+i*34,d:Math.max(30,56-i),bomb:i%7===5})}return o},xy=h=>[110+h%3*190,530+(h/3|0)*160];
G.push({id:'mg',name:'おばけたたき',H:800,rt:true,split:'y',flip:true,rule:'穴から出たおばけをタップ。爆弾をたたくと1点減る。2人とも同じ順番で出てくる。多くたたいたほうが勝ち。',localRule:'下半分が黒、上半分が白。',en:['Ghost bop','Tap the ghosts as they pop up. Hitting a bomb costs a point. Both sides get the same sequence, and the most hits wins.',' Black plays the bottom half and white the top half.'],
 live:()=>({sc:0,z:0}),begin(x){x.gl=list(x.seed);x.hs=[new Set,new Set]},
 down(x,s,px,py){const l=x.L[s];if(l.z)return;if(s){px=600-px;py=800-py}for(let i=0;i<x.gl.length;i++){const g=x.gl[i];if(x.fr<g.t||x.fr>g.t+g.d||x.hs[s].has(i))continue;const[gx,gy]=xy(g.h);if(Math.abs(px-gx)<92&&Math.abs(py-gy)<80){x.hs[s].add(i);l.sc=Math.max(0,l.sc+(g.bomb?-1:1));return}}},
 step(x){const e=x.gl.at(-1);if(x.fr>e.t+e.d+20)for(const s of x.mine)x.L[s].z=1},
 clean:l=>({sc:clamp(num(l.sc)|0,0,99),z:l.z?1:0}),
 result([a,b]){if(a.z&&b.z)return a.sc>b.sc?0:b.sc>a.sc?1:-1},
 draw(c,x){const on=x.mine.length===1,f=on&&x.mine[0]===1;c.fillStyle=W;c.fillRect(0,0,600,800);c.save();if(f){c.translate(600,800);c.rotate(Math.PI)}c.fillStyle=B;c.fillRect(0,400,600,400);
  for(const s of[0,1]){c.save();if(s){c.translate(600,800);c.rotate(Math.PI)}const col=s?B:W,bg=s?W:B;
   for(let h=0;h<6;h++){const[gx,gy]=xy(h);c.beginPath();c.ellipse(gx,gy+44,74,20,0,0,TAU);c.fillStyle=col;c.fill()}
   x.gl.forEach((g,i)=>{if(x.fr<g.t||x.fr>g.t+g.d+8)return;const[gx,gy]=xy(g.h),hit=x.hs[s].has(i),y=gy+44-Math.min(1,(x.fr-g.t)/6,(g.t+g.d+8-x.fr)/8)*(hit?34:84);
    c.save();c.beginPath();c.rect(gx-80,gy-130,160,174);c.clip();
    if(g.bomb){c.beginPath();c.arc(gx,y+4,34,0,TAU);c.fillStyle=col;c.fill();line(c,gx+16,y-26,gx+34,y-46,6,col);text(c,hit?'×':'!',gx,y+6,34,bg)}
    else{c.beginPath();c.arc(gx,y-6,38,Math.PI,0);c.lineTo(gx+38,y+44);for(let k=0;k<4;k++)c.quadraticCurveTo(gx+28.5-k*19,y+28,gx+19-k*19,y+44);c.closePath();c.fillStyle=col;c.fill();
     if(hit)text(c,'××',gx,y-4,26,bg);else{c.fillStyle=bg;for(const ex of[-13,13]){c.beginPath();c.ellipse(gx+ex,y-8,7,10,0,0,TAU);c.fill()}}}
    c.restore()});
   text(c,x.L[s].sc,530,444,48,col,on&&s!==x.mine[0]?Math.PI:0);c.restore()}
  c.restore()}})}
