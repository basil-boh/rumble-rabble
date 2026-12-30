// Morrakh, the dragon under the fort, and her cave. Painted for a 1280 x 720 picture. Taken from art/full.js.
let g; const INK='#0d0b10',T=Math.PI*2; let sd=5; const R=()=>(sd=(sd*16807)%2147483647)/2147483647, rr=(a,b)=>a+R()*(b-a);
const lin=(x0,y0,x1,y1,...c)=>{const d=g.createLinearGradient(x0,y0,x1,y1);c.forEach((k,i)=>d.addColorStop(i/(c.length-1),k));return d};
const glow=(x,y,r,c,a=1)=>{g.save();g.globalCompositeOperation='lighter';g.globalAlpha=a;const d=g.createRadialGradient(x,y,0,x,y,r);d.addColorStop(0,c);d.addColorStop(1,c.slice(0,7)+'00');g.fillStyle=d;g.fillRect(x-r,y-r,2*r,2*r);g.restore()};
// One form: base colour, then planes of shadow and light kept inside it, then a thin line round it.
function F(d,c,planes=[],w=1.5){const p=new Path2D(d);g.fillStyle=c;g.fill(p);if(planes.length){g.save();g.clip(p);for(const [k,col,lw] of planes){const q=new Path2D(k);if(lw){g.strokeStyle=col;g.lineWidth=lw;g.stroke(q)}else{g.fillStyle=col;g.fill(q)}}g.restore()}if(w){g.strokeStyle=INK;g.lineWidth=w;g.stroke(p)}}
const L=(d,c,w=1.2)=>{g.strokeStyle=c;g.lineWidth=w;g.stroke(new Path2D(d))};
const at=(x,y,k,fn,rot=0,kx=k)=>{g.save();g.translate(x,y);g.rotate(rot);g.scale(kx,k);fn();g.restore()};
const floorShadow=(x,y,a,b)=>{g.fillStyle='#0007';g.beginPath();g.ellipse(x,y,a,b,0,0,T);g.fill()};

// ---------- people: feet at 0,0, about 190 tall, turned three-quarters to the right ----------
// ---------- the dragon, facing left. Drawn for a 1280 x 720 picture ----------
function spine(pts,n=60){const o=[];for(let i=0;i<=n;i++){const u=i/n*(pts.length-1),k=Math.min(pts.length-2,Math.floor(u)),f=u-k,p=(j)=>pts[Math.max(0,Math.min(pts.length-1,j))],c=(q)=>{const a=p(k-1)[q],b=p(k)[q],d=p(k+1)[q],e=p(k+2)[q];return .5*(2*b+(d-a)*f+(2*a-5*b+4*d-e)*f*f+(3*b-a-3*d+e)*f*f*f)};o.push({x:c(0),y:c(1),r:c(2)})}o.forEach((q,i)=>{const a=o[Math.max(0,i-1)],b=o[Math.min(n,i+1)],l=Math.hypot(b.x-a.x,b.y-a.y)||1;q.nx=(b.y-a.y)/l;q.ny=-(b.x-a.x)/l});return o}
const side=(s,u)=>[s.x+s.nx*s.r*u,s.y+s.ny*s.r*u];
const poly=(l)=>'M'+l.map(([x,y])=>`${x.toFixed(1)} ${y.toFixed(1)}`).join('L')+'Z';
const C={d:'#2a0a12',s:'#5a1420',b:'#94261f',l:'#d1502a',h:'#ff9a4a',belly:'#d9a860',bs:'#8c5a34'};
function limb(pts,o={}){ // a scaled tube; u=1 is the back, u=-1 the belly
  const s=spine(pts,o.n??70);if(o.turn)s.forEach(q=>{q.nx*=-1;q.ny*=-1});const a=s.map(q=>side(q,1)),b=s.map(q=>side(q,-1)),d=poly([...a,...[...b].reverse()]),p=new Path2D(d);
  if(o.spikes)for(let i=3;i<s.length-3;i+=o.spikes){const q=s[i],e=s[Math.min(s.length-1,i+3)],[x0,y0]=side(q,.86),[x1,y1]=side(e,.86),h=q.r*(o.tall??.75),mx=(x0+x1)/2+q.nx*h+(e.x-q.x)*1.5,my=(y0+y1)/2+q.ny*h+(e.y-q.y)*1.5;F(`M${x0} ${y0}L${mx} ${my}L${x1} ${y1}Z`,'#4a3a3c',[[`M${x0} ${y0}L${mx} ${my}L${(x0+x1)/2} ${(y0+y1)/2}Z`,'#b39a86']],1.6)}
  g.fillStyle=C.b;g.fill(p);g.save();g.clip(p);
  const band=(u0,u1,c)=>{g.fillStyle=c;g.fill(new Path2D(poly([...s.map(q=>side(q,u0)),...s.map(q=>side(q,u1)).reverse()])))};
  band(.45,.8,C.l+'70');band(.8,1.1,C.s);band(-.05,-1.1,C.s);band(-.45,-1.1,C.d);
  for(let i=1;i<s.length;i+=2)for(let k=0;k<9;k++){const u=-.42+k*.17+(i%4===1?.085:0),q=s[i],[x,y]=side(q,u),z=q.r*.13,t=Math.atan2(q.ny,q.nx)+Math.PI/2+(o.flip?Math.PI:0);g.save();g.translate(x,y);g.rotate(t);g.beginPath();g.moveTo(-z*.2,-z);g.quadraticCurveTo(z*1.5,-z*.7,z*1.6,0);g.quadraticCurveTo(z*1.5,z*.7,-z*.2,z);g.strokeStyle=u<0?'#1a060c90':'#3a0c1499';g.lineWidth=1.7;g.stroke();if(u>.1&&u<.8){g.beginPath();g.moveTo(z*.3,-z*.5);g.quadraticCurveTo(z*1.1,-z*.4,z*1.2,0);g.strokeStyle='#ff9a4a50';g.lineWidth=1.5;g.stroke()}g.restore()}
  if(o.belly)for(let i=0;i<s.length-1;i+=3){const q=s[i],e=s[Math.min(s.length-1,i+3)],m=s[Math.min(s.length-1,i+1)],[x0,y0]=side(q,-1.1),[x1,y1]=side(q,-.42),[x2,y2]=side(e,-.42),[x3,y3]=side(e,-1.1);g.fillStyle=lin(...side(m,-.42),...side(m,-1),C.bs,C.belly,'#7a4a2c');g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.lineTo(x2,y2);g.lineTo(x3,y3);g.closePath();g.fill();g.strokeStyle='#3a1a10';g.lineWidth=2;g.stroke()}
  g.restore();if(o.rim){g.strokeStyle=o.rim;g.lineWidth=2.6;g.beginPath();s.forEach((q,i)=>{const [x,y]=side(q,.95);i?g.lineTo(x,y):g.moveTo(x,y)});g.stroke()}g.strokeStyle=INK;g.lineWidth=2.2;g.stroke(p);return s;
}
function wing(x,y,tips,wrist,dark){ // arm to the wrist, then long fingers with skin between
  const [wx,wy]=wrist;let d=`M${x} ${y}Q${(x+wx)/2+30} ${(y+wy)/2-20} ${wx} ${wy}L${tips[0]}`;for(let i=1;i<tips.length;i++){const [a,b]=tips[i-1],[c,e]=tips[i];d+=`Q${(a+c)/2+(wx-(a+c)/2)*.24} ${(b+e)/2+(wy-(b+e)/2)*.24} ${c} ${e}`}d+=`Q${(tips.at(-1)[0]+x)/2} ${(tips.at(-1)[1]+y)/2-30} ${x+40} ${y+60}Z`;
  const [m0,m1,m2]=dark?['#1c070d','#451019','#5e1a1c']:['#4a0f18','#9a3222','#dd7436'],far=tips.at(-1);F(d,lin(wx,wy,far[0],far[1]+80,m0,m1,m2),tips.slice(1).map(([a,b],i)=>[`M${wx} ${wy}L${tips[i][0]} ${tips[i][1]}L${(a+tips[i][0])/2} ${(b+tips[i][1])/2}Z`,'#12040a55']),2.2);
  g.save();g.clip(new Path2D(d));for(const [a,b] of tips)for(let i=1;i<5;i++){const u=i/5,px=wx+(a-wx)*u,py=wy+(b-wy)*u;L(`M${px} ${py}Q${px+26} ${py+22} ${px+30+i*4} ${py+58}`,dark?'#2a0a1260':'#5a14205c',2)}g.restore();
  for(const [a,b] of tips){const n=Math.hypot(a-wx,b-wy),ux=-(b-wy)/n,uy=(a-wx)/n;F(`M${wx+ux*9} ${wy+uy*9}Q${(wx+a)/2+ux*13} ${(wy+b)/2+uy*13} ${a} ${b}Q${(wx+a)/2-ux*2} ${(wy+b)/2-uy*2} ${wx-ux*9} ${wy-uy*9}Z`,dark?C.d:C.s,dark?[]:[[`M${wx+ux*3} ${wy+uy*3}Q${(wx+a)/2+ux*9} ${(wy+b)/2+uy*9} ${a} ${b}`,C.l,3]],1.8)}
  F(`M${wx-8} ${wy+6}L${wx-26} ${wy-44}L${wx+12} ${wy-6}Z`,'#cbb79c',[[`M${wx+2} ${wy}L${wx-26} ${wy-44}L${wx+12} ${wy-6}Z`,'#5e4a40']],2);
}
const claw=(x,y,k,r=0)=>at(x,y,k,()=>F('M-9 -8Q-24 0 -34 22Q-14 14 6 8Q12 0 6 -9Z','#d9c8a8',[['M-34 22Q-14 14 6 8L12 -2Q-10 4 -34 22Z','#6e5946'],['M-9 -5Q-20 2 -28 14','#fff6dc',2]],1.8),r);
function foot(x,y,k){at(x,y,k,()=>{for(const [a,b,r] of [[-64,2,.1],[-44,14,-.05],[-14,18,-.3]]){F(`M${a+58} ${b-44}Q${a+18} ${b-46} ${a-2} ${b-18}Q${a-10} ${b+2} ${a+8} ${b+8}Q${a+40} ${b+8} ${a+70} ${b-6}Z`,C.b,[[`M${a-10} ${b+10}L${a} ${b-8}Q${a+30} ${b-8} ${a+74} ${b-20}L${a+74} ${b+12}Z`,C.d],[`M${a+4} ${b-20}Q${a+22} ${b-40} ${a+48} ${b-40}`,C.h,3],[`M${a+16} ${b-36}Q${a+22} ${b-26} ${a+20} ${b-14}M${a+30} ${b-42}Q${a+36} ${b-30} ${a+34} ${b-14}`,'#3a0c14',2]],2);claw(a+2,b-6,.9,r)}})}
// one tooth: root at x,y, length h (minus is up), tip leaning l, with chipped edges
function fang(x,y,h,l,w){const p=(u,v)=>`${(x+u*w+l*v).toFixed(1)} ${(y+h*v).toFixed(1)}`;F(`M${p(-1,-.12)}L${p(-.82,.3)}L${p(-.42,.36)}L${p(-.5,.64)}L${p(-.16,.7)}L${p(0,1)}L${p(.3,.6)}L${p(.62,.5)}L${p(.5,.26)}L${p(1,-.12)}Z`,'#f3e6c4',[[`M${p(.12,-.2)}L${p(.2,.4)}L${p(0,1)}L${p(1.2,1)}L${p(1.2,-.2)}Z`,'#a5865c'],[`M${p(-1.2,-.2)}L${p(1.2,-.2)}L${p(1,.08)}L${p(-1,.1)}Z`,'#8f4a34']],1.3)}
function dragonHead(t,{jaw=.5,blast=0,lid=0}={}){ // snout tip near -210,-10; joins the neck at 60,30
  const j=.02+jaw*.42;
  // far horn, far jaw
  F('M20 -62Q80 -120 176 -128Q112 -98 70 -34Z','#2c2024',[],2);
  F('M-150 8Q-90 10 -40 12L40 30L50 60L10 62Q-60 60 -110 58Z','#2a060c',[['M-60 14L40 34L30 70L-50 50Z','#7a1a1c']],0);glow(-20,34,70,'#ff8a2a',.55);
  if(blast>0)blaze(-20,34,Math.PI-(.06+j/2),blast,t);
  at(18,30,1,()=>{ // lower jaw
    F('M34 -18Q-20 -2 -84 6Q-140 12 -176 -4Q-188 4 -176 20Q-130 44 -62 46Q0 50 44 34Z',C.b,[['M-190 14Q-120 30 -50 26Q0 24 50 8L50 60L-190 60Z',C.d],['M-176 6Q-130 20 -60 16','#d1502a',3]],2.2);F('M24 -10Q-30 6 -88 10Q-136 14 -166 2Q-130 -10 -80 -10Q-20 -14 24 -24Z','#5e1016',[['M0 -10Q-60 6 -140 2Q-90 -8 -30 -10Z','#c2453a']],1.4);
    for(const [x,h,l,w] of [[-170,37,-9,9],[-156,15,3,6],[-143,27,-7,8],[-129,12,4,6],[-116,31,5,8],[-101,14,-5,6],[-88,24,-8,8],[-74,11,3,6],[-61,20,5,7],[-47,10,-3,6],[-35,14,-4,6]])fang(x,5,-h,l,w);
    for(const [x,y] of [[-60,44],[-20,48],[18,42]])F(`M${x-10} ${y-4}L${x+18} ${y+34}L${x+16} ${y-6}Z`,'#4a3a3c',[[`M${x-10} ${y-4}L${x+18} ${y+34}L${x+4} ${y-6}Z`,'#a08a78']],1.6);
  },-j);
  // frill behind the jaw
  F('M34 34Q74 40 104 86Q88 78 80 82Q92 104 92 126Q70 98 48 92Q54 110 48 124Q26 84 14 52Z',lin(20,40,90,120,'#94261f','#e0813c'),[['M30 44L92 88M26 50L80 108M22 54L48 112','#4a0f18',3]],2);
  // skull and snout
  F('M66 34Q88 -30 46 -66Q10 -84 -34 -66Q-62 -54 -88 -44Q-140 -38 -176 -34Q-206 -30 -212 -10Q-214 6 -202 12Q-176 6 -150 12Q-120 20 -90 12Q-60 8 -34 24Q-4 44 34 48Z',C.b,[
    ['M-214 -2Q-160 -4 -110 0Q-60 -4 -20 14L70 60L-40 50L-214 26Z',C.d],['M-210 -8Q-160 -14 -116 -10Q-70 -14 -30 -2Q0 8 26 34L70 40L80 -20L30 -26Q-20 -20 -70 -22Q-140 -20 -210 -14Z',C.s],
    ['M-176 -31Q-120 -36 -84 -41Q-50 -54 -30 -62Q0 -74 34 -64',C.h,4],['M-60 -40Q-30 -56 6 -58','#e9743a',9],
    ['M-168 -22Q-150 -30 -140 -20M-132 -26Q-116 -32 -106 -22M-98 -30Q-84 -36 -74 -26M-150 -8Q-136 -14 -126 -6M-112 -10Q-98 -16 -88 -8M30 -44Q48 -44 52 -28M36 -20Q54 -20 56 -2M22 -4Q42 -4 46 14M44 8Q60 8 60 26','#2a0a12aa',2.2]],2.2);
  F('M-200 -22Q-186 -32 -174 -24Q-182 -14 -196 -14Z','#12040a',[['M-198 -20Q-186 -30 -176 -24','#d1502a',2.4]],1.4);
  for(const [x,h,l,w] of [[-203,21,-5,7],[-190,43,5,10],[-174,17,-4,6],[-161,32,-8,9],[-147,14,4,6],[-134,38,4,10],[-118,16,-5,6],[-105,28,6,8],[-91,13,-3,6],[-78,25,-7,8],[-64,11,3,6],[-52,19,4,7],[-40,10,-3,5]])fang(x,7,h,l,w);
  // brow, eye
  F('M-45 -33Q-24 -42 3 -33Q-2 -17 -22 -15Q-37 -19 -45 -33Z','#8a1f14',[],0);F('M-41 -32Q-22 -39 -1 -31Q-6 -18 -22 -16.500Q-34 -20 -41 -32Z','#ffc928',[['M-41 -34L0 -34L-3 -27Q-22 -31 -38 -27Z','#ff8a1c'],['M-32 -25Q-22 -28 -10 -25Q-14 -19 -22 -18.500Q-29 -20 -32 -25Z','#fff6b0']],0);if(lid>0){F(`M-48 -40L6 -40L6 ${-33+lid*9}Q-22 ${-37+lid*13} -48 ${-32+lid*8}Z`,'#a8301f',[],0);F(`M-48 -10L6 -10L6 ${-15-lid*9}Q-22 ${-13-lid*10} -48 ${-15-lid*9}Z`,'#7a1c16',[],0);L(`M-44 ${-31+lid*7}Q-22 ${-36+lid*12} 2 ${-32+lid*8}`,'#2a0a12',2)}glow(-20,-26,54,'#ffb52e',.6*(1-lid));
  F('M-64 -34Q-36 -64 14 -60Q30 -56 40 -40Q10 -46 -20 -38Q-44 -30 -64 -34Z',C.b,[['M-64 -34Q-44 -32 -20 -40Q10 -48 40 -40L40 -34L-64 -28Z',C.d],['M-52 -42Q-30 -58 10 -57',C.h,3.4]],2);
  // horns
  for(const [d,s,li] of [['M18 -66Q60 -140 168 -166Q214 -172 236 -160Q170 -148 128 -112Q92 -78 64 -30Z','M30 -46Q90 -112 236 -160Q170 -148 128 -112Q92 -78 64 -30Z','M30 -70Q74 -136 170 -160'],['M44 -30Q104 -58 164 -44Q122 -34 96 -14Q78 0 62 14Z','M54 -8Q100 -44 164 -44Q122 -34 96 -14Q78 0 62 14Z','M54 -30Q100 -50 140 -46']]){F(d,'#8f7a6c',[[s,'#33262a'],[li,'#f2dfc4',4]],2.2)}
  g.save();g.clip(new Path2D('M18 -66Q60 -140 168 -166Q214 -172 236 -160Q170 -148 128 -112Q92 -78 64 -30Z'));for(let i=0;i<9;i++)L(`M${34+i*18} ${-104-i*9}Q${52+i*18} ${-84-i*7} ${70+i*17} ${-50-i*11}`,'#1a1014a0',2.2);g.restore();
  for(const [x,y,h] of [[-120,-38,16],[-96,-43,20],[-70,-52,24]])F(`M${x-10} ${y+2}L${x+14} ${y-h}L${x+14} ${y+2}Z`,'#8f7a6c',[[`M${x+2} ${y+4}L${x+14} ${y-h}L${x+14} ${y+4}Z`,'#33262a']],1.6);
  // the piece of the crown, grown into the brow
  at(-14,-66,1,()=>{F('M-20 8L-24 -20L-10 -8L0 -34L9 -9L24 -22L20 8Q0 -2 -20 8Z',lin(0,-34,0,8,'#fff3b0','#f0b52e','#93590f'),[['M4 -40L9 -9L24 -22L22 10L4 6Z','#a5660f'],['M-20 -14L-10 -5L0 -29','#fffbe0',1.8]],1.8);F('M0 -14L6 -6L0 2L-6 -6Z','#ff4b4b',[['M0 -14L-6 -6L0 -6Z','#ffc9c0']],1.2)},-.16);glow(-14,-78,58,'#ffd23a',.5);
}
const soft={};const orb=(c)=>soft[c]??=(()=>{const v=document.createElement('canvas');v.width=v.height=64;const q=v.getContext('2d'),d=q.createRadialGradient(32,32,0,32,32,32);d.addColorStop(0,c);d.addColorStop(.45,c+'aa');d.addColorStop(1,c+'00');q.fillStyle=d;q.fillRect(0,0,64,64);return v})();
// Rolling dragon fire: a dark red edge, orange body and a white heart, thrown out along one line
function blaze(x,y,a,k,t){g.save();g.translate(x,y);g.rotate(a);const N=760*k,h=(n)=>{const v=Math.sin(n*127.1)*43758.5;return v-Math.floor(v)};
  for(const [c,w,al,n,how] of [['#7a1404',1.3,.5,70,'source-over'],['#e8400c',1,.62,90,'source-over'],['#ff8a1c',.74,.6,90,'lighter'],['#ffd050',.44,.62,80,'lighter'],['#fff6d8',.2,.75,60,'lighter']]){g.globalCompositeOperation=how;const p=orb(c);for(let i=0;i<n;i++){const u=(t*(1.5+h(i)*.5)+h(i+99))%1,X=u*N,sp=(12+u**.8*105)*w,Y=(h(i+7)*2-1)*sp*.8+Math.sin(t*9+i)*sp*.12,r=(16+u**.7*78)*(.7+h(i+31)*.7)*(w*.6+.4);g.globalAlpha=al*Math.min(1,u*14)*(1-u)**.55;g.drawImage(p,X-r,Y-r,r*2,r*2)}}
  g.restore();for(let i=0;i<4;i++)glow(x+Math.cos(a)*N*i/4,y+Math.sin(a)*N*i/4,120+i*50,'#ff7a1c',.22*k)}

// ---------- the dragon's cave ----------
function cave(){
  sd=11;g.fillStyle=lin(0,0,0,430,'#120b18','#3a1a26','#8a3420');g.fillRect(0,0,1280,720);glow(520,400,520,'#ff6a1c',.5);
  const rocks=(y,n,h,a,b,c,seed)=>{sd=seed;for(let i=0;i<n;i++){const x=i*1280/(n-1)+rr(-30,30),w=rr(70,130),H=h*rr(.6,1.15),q=rr(-.3,.3)*w;F(`M${x-w} ${y}L${x-w*.55} ${y-H*.72}L${x+q} ${y-H}L${x+w*.45} ${y-H*.8}L${x+w} ${y}Z`,b,[[`M${x-w} ${y}L${x-w*.55} ${y-H*.72}L${x+q} ${y-H}L${x-w*.1} ${y-H*.5}L${x-w*.2} ${y}Z`,a],[`M${x+w*.45} ${y-H*.8}L${x+w*.3} ${y-H*.35}L${x+w*.5} ${y}L${x+w} ${y}Z`,c],[`M${x-w*.55} ${y-H*.72}L${x+q} ${y-H}`,'#ff9a5c60',2]],0)}};
  rocks(430,9,330,'#4a2028','#341822','#24111b',3);
  for(const [x,w] of [[330,26],[700,16]]){g.fillStyle=lin(0,150,0,430,'#ff8a2a','#ffd250','#ff6a1c');g.beginPath();g.moveTo(x-w*.5,150);g.quadraticCurveTo(x-w*.8,300,x-w,430);g.lineTo(x+w,430);g.quadraticCurveTo(x+w*.6,300,x+w*.5,150);g.fill();L(`M${x-2} 156Q${x-5} 300 ${x-4} 428`,'#fff3b8',w*.24);glow(x,390,170,'#ff8a2a',.6)}
  rocks(440,8,170,'#33202a','#251620','#170d15',29);
  for(let i=0;i<13;i++){const x=i*104+rr(-20,20),h=rr(70,170);F(`M${x-44} -4L${x+rr(-8,8)} ${h}L${x+44} -4Z`,'#1c111a',[[`M${x-44} -4L${x} ${h}L${x-8} -4Z`,'#33202a']],0)}
  g.fillStyle=lin(0,418,0,720,'#5a3230','#3a242a','#1c1218');g.beginPath();g.moveTo(0,424);for(let x=0;x<=1280;x+=40)g.lineTo(x,420+rr(-7,7));g.lineTo(1280,720);g.lineTo(0,720);g.fill();
  sd=77;for(let i=0;i<70;i++){const y=rr(436,716),k=(y-400)/200,x=rr(-20,1300),w=rr(26,80)*k,h=w*.2;g.fillStyle=i%3?'#2a1a20a0':'#74463c66';g.beginPath();g.moveTo(x-w,y);g.lineTo(x-w*.4,y-h);g.lineTo(x+w*.5,y-h*.8);g.lineTo(x+w,y+h*.1);g.lineTo(x+w*.2,y+h);g.closePath();g.fill()}
  const crack=(pts,w)=>{for(const [k,c] of [[2,'#1a0c10'],[1.25,'#c23a12'],[.75,'#ff8a24'],[.3,'#ffe27a']]){g.strokeStyle=c;g.lineWidth=w*k;g.lineJoin='miter';g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()}for(const [x,y] of pts)glow(x,y,w*9,'#ff7a1c',.22)};
  crack([[-20,500],[90,486],[170,508],[300,492],[390,512],[520,494],[640,516]],7);crack([[300,492],[340,466],[430,458]],4);crack([[390,512],[430,566],[380,622],[460,680],[440,740]],11);crack([[430,566],[560,590],[640,570]],6);crack([[90,486],[60,560],[-20,590]],8);crack([[640,516],[760,500],[880,520]],6);g.lineJoin='round';
  sd=9;for(let i=0;i<26;i++){const y=rr(440,712),k=(y-380)/260,x=rr(0,1280),w=rr(8,24)*k;floorShadow(x+w*.3,y+2,w*1.2,w*.3);F(`M${x-w} ${y}L${x-w*.6} ${y-w*.8}L${x+w*.1} ${y-w*1.1}L${x+w*.8} ${y-w*.6}L${x+w} ${y}L${x} ${y+w*.2}Z`,'#54393c',[[`M${x-w} ${y}L${x-w*.6} ${y-w*.8}L${x-w*.1} ${y-w*.4}L${x} ${y+w*.2}Z`,'#8a5c50'],[`M${x+w*.8} ${y-w*.6}L${x+w*.2} ${y-w*.3}L${x+w*.2} ${y+w*.2}L${x+w} ${y}Z`,'#28181e']],1)}
}
function hoard(x,y,w,h,seed){sd=seed;F(`M${x-w} ${y}Q${x-w*.5} ${y-h*.9} ${x} ${y-h}Q${x+w*.6} ${y-h*.8} ${x+w} ${y}Z`,lin(0,y-h,0,y,'#f0b53a','#a8680f','#4c2a08'),[],1.6);for(let i=0;i<w*h/60;i++){const u=rr(-1,1),v=rr(0,1)*(1-Math.abs(u)**1.6),X=x+u*w*.95,Y=y-v*h*.95;g.beginPath();g.ellipse(X,Y,5.4,3,rr(-.4,.4),0,T);g.fillStyle=['#ffd95a','#e09a22','#b87414','#fff0a0'][i%4];g.fill();g.strokeStyle='#5a340a';g.lineWidth=.8;g.stroke()}}
let bgc=null;
// o: jaw, blast, lid, dx/dy (the head reaching forward), front(ctx): drawn between the cave and her near foot
export function morrakh(ctx,t,o={}){
  if(!bgc){bgc=document.createElement('canvas');bgc.width=2880;bgc.height=1620;g=bgc.getContext('2d');g.scale(2.25,2.25);g.lineJoin=g.lineCap='round';cave()}
  g=ctx;g.lineJoin=g.lineCap='round';g.drawImage(bgc,0,0,1280,720);const b=Math.sin(t*1.4)*5+(o.dy??0),dx=o.dx??0,fl=Math.sin(t*2.1)*(o.flap??14);
  g.save();g.translate(0,b*.3);wing(1010,330,[[560,86-fl],[640,214-fl*.7],[752,300],[880,344]],[846,40-fl],true);g.restore();
  hoard(1210,732,230,190,4);
  limb([[1040,410,20],[1015,450,56],[950,520,46],[930,590,34],[916,640,30]],{n:26});foot(912,652,.9);
  g.save();g.translate(0,b*.3);wing(1120,400,[[1390,-120-fl],[1400,90-fl],[1370,270],[1290,390]],[1090,14-fl],false);g.restore();
  limb([[1520,600,120],[1400,500,150],[1280,452,158],[1150,428,146],[1040+dx*.1,362+b*.1,116],[958+dx*.35,268+b*.35,88],[888+dx*.7,204+b*.7,73],[812+dx,198+b,64],[756+dx,236+b,55]],{n:96,belly:true,turn:true,flip:true,spikes:5,tall:.62,rim:'#ff9a4acc'});
  limb([[1200,372,24],[1176,410,86],[1146,470,96],[1090,550,68],[1066,610,46],[1046,668,36]],{n:40,turn:true,flip:true,rim:'#ff9a4a90'});foot(1040,690,1.15);
  at(712+dx,252+b,1.03,()=>dragonHead(t,o),-.32+(o.tilt??0));
}
