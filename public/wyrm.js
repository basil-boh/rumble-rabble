// Morrakh as you see her in the fight. She is painted once, in pieces, and the pieces move: the neck bends, the jaws open, the wings beat.
// Everything is measured in a 1280 x 720 picture that stands at the right end of her cave. What she does is worked out in dragon.js.
import { LANES } from './dragon.js';
import { FLAT, TOP, BACK } from './world.js';
let g; const INK='#0d0b10',T=Math.PI*2; let sd=5; const R=()=>(sd=(sd*16807)%2147483647)/2147483647, rr=(a,b)=>a+R()*(b-a);
const lin=(x0,y0,x1,y1,...c)=>{const d=g.createLinearGradient(x0,y0,x1,y1);c.forEach((k,i)=>d.addColorStop(i/(c.length-1),k));return d};
const glow=(x,y,r,c,a=1)=>{g.save();g.globalCompositeOperation='lighter';g.globalAlpha=a;const d=g.createRadialGradient(x,y,0,x,y,r);d.addColorStop(0,c);d.addColorStop(1,c.slice(0,7)+'00');g.fillStyle=d;g.fillRect(x-r,y-r,2*r,2*r);g.restore()};
// One form: base colour, then planes of shadow and light kept inside it, then a thin line round it.
function F(d,c,planes=[],w=1.5){const p=new Path2D(d);g.fillStyle=c;g.fill(p);if(planes.length){g.save();g.clip(p);for(const [k,col,lw] of planes){const q=new Path2D(k);if(lw){g.strokeStyle=col;g.lineWidth=lw;g.stroke(q)}else{g.fillStyle=col;g.fill(q)}}g.restore()}if(w){g.strokeStyle=INK;g.lineWidth=w;g.stroke(p)}}
const L=(d,c,w=1.2)=>{g.strokeStyle=c;g.lineWidth=w;g.stroke(new Path2D(d))};
const at=(x,y,k,fn,rot=0,kx=k)=>{g.save();g.translate(x,y);g.rotate(rot);g.scale(kx,k);fn();g.restore()};
const floorShadow=(x,y,a,b)=>{g.fillStyle='#0007';g.beginPath();g.ellipse(x,y,a,b,0,0,T);g.fill()};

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
// The head in three layers, because fire and the lower jaw go in between. Snout tip near -210,-10; joins the neck at 60,30.
function headFar(){
  // far horn, far jaw
  F('M20 -62Q80 -120 176 -128Q112 -98 70 -34Z','#2c2024',[],2);
  F('M-150 8Q-90 10 -40 12L40 30L50 60L10 62Q-60 60 -110 58Z','#2a060c',[['M-60 14L40 34L30 70L-50 50Z','#7a1a1c']],0);glow(-20,34,70,'#ff8a2a',.55);
}
function headJaw(){
    F('M34 -18Q-20 -2 -84 6Q-140 12 -176 -4Q-188 4 -176 20Q-130 44 -62 46Q0 50 44 34Z',C.b,[['M-190 14Q-120 30 -50 26Q0 24 50 8L50 60L-190 60Z',C.d],['M-176 6Q-130 20 -60 16','#d1502a',3]],2.2);F('M24 -10Q-30 6 -88 10Q-136 14 -166 2Q-130 -10 -80 -10Q-20 -14 24 -24Z','#5e1016',[['M0 -10Q-60 6 -140 2Q-90 -8 -30 -10Z','#c2453a']],1.4);
    for(const [x,h,l,w] of [[-170,37,-9,9],[-156,15,3,6],[-143,27,-7,8],[-129,12,4,6],[-116,31,5,8],[-101,14,-5,6],[-88,24,-8,8],[-74,11,3,6],[-61,20,5,7],[-47,10,-3,6],[-35,14,-4,6]])fang(x,5,-h,l,w);
    for(const [x,y] of [[-60,44],[-20,48],[18,42]])F(`M${x-10} ${y-4}L${x+18} ${y+34}L${x+16} ${y-6}Z`,'#4a3a3c',[[`M${x-10} ${y-4}L${x+18} ${y+34}L${x+4} ${y-6}Z`,'#a08a78']],1.6);
}
function headTop(lid){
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
function hoard(x,y,w,h,seed){sd=seed;F(`M${x-w} ${y}Q${x-w*.5} ${y-h*.9} ${x} ${y-h}Q${x+w*.6} ${y-h*.8} ${x+w} ${y}Z`,lin(0,y-h,0,y,'#f0b53a','#a8680f','#4c2a08'),[],1.6);for(let i=0;i<w*h/60;i++){const u=rr(-1,1),v=rr(0,1)*(1-Math.abs(u)**1.6),X=x+u*w*.95,Y=y-v*h*.95;g.beginPath();g.ellipse(X,Y,5.4,3,rr(-.4,.4),0,T);g.fillStyle=['#ffd95a','#e09a22','#b87414','#fff0a0'][i%4];g.fill();g.strokeStyle='#5a340a';g.lineWidth=.8;g.stroke()}}

// ---------- the pieces ----------
const phone = typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches, S = phone ? 1 : 1.5, AT = { x: 480, y: -50 }; // where the picture stands in the cave
const piece = (x, y, w, h, fn, k = S) => { const c = document.createElement('canvas'); c.width = Math.ceil(w * k); c.height = Math.ceil(h * k); g = c.getContext('2d'); g.scale(k, k); g.translate(-x, -y); g.lineJoin = g.lineCap = 'round'; fn(); return { c, x, y, w, h }; };
const NECK = [[1150, 428, 146], [1040, 362, 116], [958, 268, 88], [888, 204, 73], [812, 198, 64], [756, 236, 55]], FOLLOW = [0, 0.1, 0.35, 0.7, 1, 1], M = 90;
const curve = (dx, dy) => { const s = spine(NECK.map(([x, y, r], i) => [x + dx * FOLLOW[i], y + dy * FOLLOW[i], r]), M); let d = 0; s.forEach((q, i) => { if (i) d += Math.hypot(q.x - s[i - 1].x, q.y - s[i - 1].y); q.d = d; }); return s; };
const rest = curve(0, 0), LONG = rest[M].d, CUTS = 48, HIGH = 250;
const MAKE = {
  far: () => piece(520, -30, 560, 440, () => wing(1010, 330, [[560, 86], [640, 214], [752, 300], [880, 344]], [846, 40], true)),
  back: () => piece(830, 370, 500, 370, () => { hoard(1210, 732, 230, 190, 4); limb([[1040, 410, 20], [1015, 450, 56], [950, 520, 46], [930, 590, 34], [916, 640, 30]], { n: 26 }); foot(912, 652, 0.9); }),
  near: () => piece(1040, -140, 300, 640, () => wing(1120, 400, [[1390, -120], [1400, 90], [1370, 270], [1290, 390]], [1090, 14], false)),
  body: () => piece(1040, 200, 300, 540, () => limb([[1520, 600, 120], [1400, 500, 150], [1280, 452, 158], [1150, 428, 146], [1096, 398, 132]], { n: 48, belly: true, turn: true, flip: true, spikes: 4, tall: 0.62, rim: '#ff9a4acc' })),
  neck: () => piece(-20, -HIGH, LONG + 40, HIGH * 2, () => limb(Array.from({ length: 13 }, (_, i) => { const q = rest[Math.round(i / 12 * M)]; return [q.d, 0, q.r]; }), { n: 72, belly: true, spikes: 5, tall: 0.62, rim: '#ff9a4acc' })),
  leg: () => piece(980, 340, 260, 400, () => { limb([[1200, 372, 24], [1176, 410, 86], [1146, 470, 96], [1090, 550, 68], [1066, 610, 46], [1046, 668, 36]], { n: 40, turn: true, flip: true, rim: '#ff9a4a90' }); foot(1040, 690, 1.15); }),
  headFar: () => piece(-240, -190, 500, 380, headFar), jaw: () => piece(-240, -80, 340, 200, headJaw), headTop: () => piece(-240, -190, 500, 380, () => headTop(0)), shut: () => piece(-240, -190, 500, 380, () => headTop(1)),
};
const made = {}, get = (k) => (made[k] ??= MAKE[k]()), put = (c, k) => { const p = get(k); c.drawImage(p.c, p.x, p.y, p.w, p.h); if (sore > 0) { c.save(); c.globalAlpha *= sore; c.drawImage(redOf(p), p.x, p.y, p.w, p.h); c.restore(); } };
let sore = 0; // how red she glows from the last blow
const redOf = (p) => { if (p.red) return p.red; const r = p.red = document.createElement('canvas'); r.width = Math.ceil(p.c.width / 3); r.height = Math.ceil(p.c.height / 3); const q = r.getContext('2d'); q.drawImage(p.c, 0, 0, r.width, r.height); q.globalCompositeOperation = 'source-atop'; q.fillStyle = '#ff1e14'; q.fillRect(0, 0, r.width, r.height); return r; };
export function ready(ms = 8) { const t = performance.now(); for (const k in MAKE) if (!made[k]) { get(k); if (performance.now() - t > ms) return false; } return true; } // painted a piece at a time while you fight your way down

// Rolling fire along one line: a dark red edge, an orange body and a white heart.
const soft = {}, orb = (c) => (soft[c] ??= (() => { const v = document.createElement('canvas'); v.width = v.height = 64; const q = v.getContext('2d'), d = q.createRadialGradient(32, 32, 0, 32, 32, 32); d.addColorStop(0, c); d.addColorStop(0.45, c + 'aa'); d.addColorStop(1, c + '00'); q.fillStyle = d; q.fillRect(0, 0, 64, 64); return v; })()), hash = (n) => { const v = Math.sin(n * 127.1) * 43758.5; return v - Math.floor(v); };
function fire(c, x, y, a, N, w0, w1, k, t, many = 1) {
  c.save(); c.translate(x, y); c.rotate(a);
  for (const [col, w, al, n, how] of [['#7a1404', 1.3, 0.5, 26, 'source-over'], ['#e8400c', 1, 0.62, 34, 'source-over'], ['#ff8a1c', 0.74, 0.6, 32, 'lighter'], ['#ffd050', 0.44, 0.62, 28, 'lighter'], ['#fff6d8', 0.2, 0.75, 20, 'lighter']]) {
    c.globalCompositeOperation = how; const p = orb(col); for (let i = 0; i < n * many * (phone ? 0.6 : 1); i++) { const u = (t * 1.9 + (i * 0.618 + hash(i) * 0.06)) % 1, sp = (w0 + (w1 - w0) * u) * w, r = sp * (0.9 + hash(i + 31) * 0.7) + 6; c.globalAlpha = al * k * Math.min(1, u * 14) * (1 - u) ** 0.45; c.drawImage(p, u * N - r, (hash(i + 7) * 2 - 1) * sp * 0.7 + Math.sin(t * 9 + i) * sp * 0.12 - r, r * 2, r * 2); }
  } c.restore();
}
const shine = (c, x, y, r, col, a) => { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = a; c.drawImage(orb(col), x - r, y - r, r * 2, r * 2); c.restore(); };

// ---------- how she holds herself ----------
const POSE = { dx: -90, dy: 300, tilt: 0.42, jaw: 0, flap: 0, heat: 0, stamp: 0 }, IDLE = { dx: 0, dy: 0, tilt: 0, jaw: 0.14, flap: 1, heat: 0, stamp: 0 };
let me = { ...POSE }, was = 0, id = null, blow = null, awake = false, hp = 0, sting = -9;
const floorAt = (y) => BACK + (y - TOP) * FLAT - AT.y; // a place on the cave floor, in the picture
function think(m, s, time) {
  const dt = Math.min(0.1, Math.max(0, time - was)); if (time < was || time - was > 1.5) { me = { ...(m ? IDLE : POSE) }; blow = null; } was = time;
  let want = { ...POSE }, fast = 2.2; awake = !!m;
  if (m) {
    if (m.id !== id) { id = m.id; hp = m.hp; } if (m.hp < hp - 0.5) sting = time; hp = m.hp;
    want = { ...IDLE, dx: Math.sin(time * 0.7) * 14, dy: Math.sin(time * 1.4) * 6 }; fast = 4; const z = s.zones.filter((q) => q.raid && q.m === m.id).sort((a, b) => a.t - b.t)[0];
    if (z) {
      const u = 1 - z.t / z.full, soon = z.t < 0.16;
      if (z.k === 'sear' || z.k === 'inferno') { want = { dx: 54, dy: -34, tilt: 0.2, jaw: 0.4, flap: 1.4, heat: u }; fast = 6; if (soon) blow = { until: time + (z.k === 'sear' ? 0.62 : 0.9), all: z.k === 'inferno', lanes: s.zones.filter((q) => q.k === 'sear' && Math.abs(q.t - z.t) < 0.05).map((q) => q.y) }; }
      if (z.k === 'pound' && z.x > 1200) { want = { ...IDLE, dx: 40, dy: -30, tilt: 0.2, jaw: 0.6, stamp: z.t > 0.12 ? u : 0 }; fast = z.t > 0.12 ? 6 : 26; }
      else if (z.k === 'pound') { const x = z.x - AT.x + 170, y = floorAt(z.y) - 40; want = z.t > 0.24 ? { dx: 40 + u * 30, dy: -40, tilt: 0.34, jaw: 0.75, flap: 1, heat: 0.2 } : { dx: x - 712, dy: y - 252, tilt: 0.1, jaw: z.t < 0.05 ? 0.05 : 0.95, flap: 1, heat: 0 }; fast = z.t > 0.24 ? 7 : 17; }
      if (z.k === 'ring') { fast = 3; want = { ...IDLE, dx: me.dx * 0.97, dy: me.dy * 0.97 }; }
      if (z.k === 'gale') { want = { dx: 50, dy: -50, tilt: 0.3, jaw: 0.6, flap: 3.4, heat: 0 }; fast = 6; }
    } else if (s.zones.some((q) => q.k === 'rock' && q.t > 0.5)) { want = { dx: 30, dy: -44, tilt: 0.62, jaw: 1, flap: 2, heat: 0 }; fast = 7; }
    if (blow && time < blow.until) { const y = blow.all ? 600 : blow.lanes?.length ? blow.lanes.reduce((a, b) => a + b, 0) / blow.lanes.length : 600; want = { dx: -46, dy: 10 + (y - 600) * 0.16, tilt: (600 - y) * 0.0011 - 0.02, jaw: 1, flap: 1.6, heat: 1 }; fast = 12; }
    else if (m.dizzy > 0) { want = { dx: -40, dy: 215, tilt: 0.36, jaw: 0.35, flap: 0.3, heat: 0 }; fast = 3.4; }
  } else if (blow) blow = null;
  const e = 1 - Math.exp(-dt * fast); for (const k in me) me[k] += ((want[k] ?? 0) - me[k]) * e;
}
// Draws her into the floor's own space, where everything standing is sorted by depth. m is missing while she sleeps, and once she is beaten.
const space = (c, fn) => { c.save(); c.scale(1, 1 / FLAT); c.translate(AT.x, AT.y - (BACK - TOP * FLAT)); fn(); c.restore(); };
export function drawMorrakh(c, m, s, time, calm) { think(m, s, time); sore = m ? Math.max(0, 1 - (time - sting) / 0.24) * 0.5 : 0; space(c, () => figure(c, m, time, calm)); sore = 0; }
function figure(c, m, time, calm) {
  const beat = Math.sin(time * (me.flap > 2.4 ? 9 : 2.1)) * 0.035 * me.flap * (calm ? 0.4 : 1), sleepy = !m, breath = Math.sin(time * (sleepy ? 0.9 : 1.4));
  const turn = (k, x, y, a, sy) => { c.save(); c.translate(x, y); c.rotate(a); c.scale(1, sy); c.translate(-x, -y); put(c, k); c.restore(); }, low = sleepy ? Math.min(1, Math.max(0, me.dy / 300)) : 0;
  turn('far', 1010, 330, beat - low * 0.3, 1 + beat * 0.8 - low * 0.25); put(c, 'back'); turn('near', 1120, 400, -beat + low * 0.15, 1 + beat * 0.8 - low * 0.2);
  c.save(); c.translate(1280, 600); c.scale(1, 1 + breath * 0.006); c.translate(-1280, -600); put(c, 'body'); c.restore();
  const l = curve(me.dx, me.dy + (sleepy ? breath * 4 : 0)), N = get('neck'), k = N.c.width / N.w, step = LONG / CUTS, spot = (d) => { let i = 1; while (i < M && l[i].d < d) i++; const a = l[i - 1], b = l[i], u = Math.min(1, (d - a.d) / (b.d - a.d || 1)); return [a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * u]; }, stretch = l[M].d / LONG;
  for (let i = 0; i < CUTS; i++) { const d = i * step, [x, y] = spot(d * stretch), [x1, y1] = spot(Math.min(LONG, d + step) * stretch), [x0, y0] = spot(Math.max(0, d - step) * stretch), n = Math.hypot(x1 - x0, y1 - y0) || 1, tx = (x1 - x0) / n, ty = (y1 - y0) / n, wide = Math.min(step + 11, LONG - d + 4), src = Math.max(4, d); c.save(); c.transform(tx, ty, ty, -tx, x, y); c.scale(stretch, 1); c.drawImage(N.c, (src - N.x) * k, 0, wide * k, N.c.height, 0, -HIGH, wide, HIGH * 2); if (sore > 0) { const R = redOf(N), z = R.width / N.c.width; c.globalAlpha *= sore; c.drawImage(R, (src - N.x) * k * z, 0, wide * k * z, R.height, 0, -HIGH, wide, HIGH * 2); } c.restore(); }
  c.save(); c.translate(0, -me.stamp * 46); turn('leg', 1180, 400, me.stamp * 0.16, 1); c.restore();
  const j = 0.02 + me.jaw * 0.42 + (me.jaw > 0.8 ? Math.sin(time * 34) * 0.012 : 0), a = -0.32 + me.tilt, hx = 712 + me.dx, hy = 252 + me.dy + (sleepy ? breath * 4 : 0), on = blow && time < blow.until;
  c.save(); c.translate(hx, hy); c.rotate(a); c.scale(1.03, 1.03); put(c, 'headFar'); if (me.heat > 0.05) shine(c, -40, 26, 60 + me.heat * 90, '#ff8a1c', me.heat);
  if (on) { const lanes = blow.all ? LANES : blow.lanes; for (const y of lanes) { const px = blow.all ? 200 : 330, py = floorAt(y) - 10, q = local(px, py, hx, hy, a), n = Math.hypot(q[0] + 30, q[1] - 30); fire(c, -30, 30, Math.atan2(q[1] - 30, q[0] + 30), n * 1.12, 13, 82, Math.min(1, (blow.until - time) * 5), time, lanes.length > 1 ? 0.7 : 1.1); } }
  c.save(); c.translate(18, 30); c.rotate(-j); put(c, 'jaw'); c.restore(); put(c, sleepy && me.dy > 150 ? 'shut' : 'headTop');
  if (m) { shine(c, -20, -26, 30 + Math.sin(time * 3) * 3 + me.heat * 16, '#ffb52e', 0.55); shine(c, -14, -80, 46, '#ffd23a', 0.3 + Math.sin(time * 2) * 0.08); }
  c.restore();
  if (m?.dizzy > 0) for (let i = 0; i < 5; i++) { const q = time * 4 + i * 1.257; c.beginPath(); c.arc(hx + 30 + Math.cos(q) * 90, hy - 150 + Math.sin(q) * 18, 7, 0, T); c.fillStyle = '#ffe27a'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke(); }
}
const local = (x, y, hx, hy, a) => { const u = (x - hx) / 1.03, v = (y - hy) / 1.03, c = Math.cos(-a), s = Math.sin(-a); return [u * c - v * s, u * s + v * c]; };
// Where her breath meets the floor it runs on to the far wall. One of these for each lane, so people can stand in front of it.
export const lanesOn = (time) => (blow && time < blow.until ? (blow.all ? LANES : blow.lanes) : []);
export const drawLane = (c, y, time) => space(c, () => fire(c, 520, floorAt(y) - 8, Math.PI, 1060, 44, 50, Math.min(1, (blow.until - time) * 5), time + y, blow.all ? 1.6 : 2.4));

// Her face, for when she talks, and the whole of her for the quest's picture.
export function face(cv) { const c = cv.getContext('2d'), k = cv.width / 330; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.translate(cv.width * 0.64, cv.height * 0.56); c.scale(k, k); c.rotate(-0.12); put(c, 'headFar'); c.save(); c.translate(18, 30); c.rotate(-0.14); put(c, 'jaw'); c.restore(); put(c, 'headTop'); shine(c, -20, -26, 34, '#ffb52e', 0.6); }
export function portrait(c, time) { const keep = [me, blow]; me = { ...IDLE, jaw: 0.7, heat: 0.5 }; blow = null; figure(c, { dizzy: 0 }, time, true); [me, blow] = keep; }
