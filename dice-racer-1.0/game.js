(()=>{
const songBank={"adventure": "adventure.mp3", "build": "build.mp3", "bull1": "bull1.mp3", "bull1Drums": "bull1Drums.mp3", "bull2": "bull2.mp3", "bull2Drums": "bull2Drums.mp3", "coast": "coast.mp3", "coastDrums": "coastDrums.mp3", "desert": "desert.mp3", "desertDrums": "desertDrums.mp3", "garage": "garage.mp3", "gate": "gate.mp3", "hit": "hit.mp3", "hound1": "hound1.mp3", "hound1Drums": "hound1Drums.mp3", "hound2": "hound2.mp3", "hound2Drums": "hound2Drums.mp3", "lose": "lose.mp3", "machine": "machine.mp3", "menu": "menu-sunrise.mp3", "prep": "prep.mp3", "sea": "sea.mp3", "snake1": "snake1.mp3", "snake1Drums": "snake1Drums.mp3", "snake2": "snake2.mp3", "snake2Drums": "snake2Drums.mp3", "staff": "staff.mp3", "sun": "sun.mp3", "wheel": "wheel.mp3", "win": "win.mp3", "wing": "wing.mp3"};
function webHost(){
return {
node:id=>document.getElementById(id),surface:()=>document.createElement('canvas'),
home:()=>{location.href=location.pathname},
hidden:()=>document.hidden,query:'',
reduced:!!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
on:(k,fn)=>k==='visibilitychange'?document.addEventListener(k,fn):globalThis.addEventListener?.(k,fn),
frame:cb=>requestAnimationFrame(cb),wait:(fn,ms)=>setTimeout(fn,ms),
load:k=>localStorage.getItem('test160:'+k)??localStorage.getItem(k),save:(k,v)=>localStorage.setItem('test160:'+k,v),
buzz:v=>globalThis.navigator?.vibrate?.(v),
audio:()=>new (globalThis.AudioContext||globalThis.webkitAudioContext)(),
bounds:board=>board.getBoundingClientRect(),
ask:(label,value)=>globalThis.prompt?.(label,value),
async copy(text){
try{await globalThis.navigator.clipboard.writeText(text);notifyHub('名片已复制')}
catch{globalThis.prompt?.('长按复制名片',text)}
},
confirm:s=>globalThis.confirm(s),
download(name,data){
const link=document.createElement('a'),url=URL.createObjectURL(new Blob([data],{type:'application/json'}))
link.href=url;link.download=name;document.body.appendChild(link);link.click();link.remove()
setTimeout(()=>URL.revokeObjectURL(url),30000)
}
}
}
const deviceIO=typeof suppliedHost==='undefined'?webHost():suppliedHost
function context2D(c){
let q
try{q=c.getContext('2d',{colorSpace:'srgb'})}catch{}
if(!q)q=c.getContext('2d')
if(!q)throw Error('需要 Canvas 2D')
return q
}
function gameRect(width,height,insets={}){
const l=insets.left||0,r=insets.right||0,t=insets.top||0,b=insets.bottom||0
const unit=Math.min((width-l-r)/360,(height-t-b)/720)
if(!(unit>0))throw Error('无效的显示区域')
return {left:l+(width-l-r-360*unit)/2,top:t+(height-t-b-720*unit)/2,width:360*unit,height:720*unit}
}
function logicalPoint(x,y,box){
return [(x-box.left)*360/box.width,(y-box.top)*720/box.height]
}
const wholeFrame=c=>deviceIO.bounds(c)
function stream(s){return ()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)}
const checkFrame=/(?:^|[?&])check=(moon|rain|day|boss)(?:&|$)/.exec(deviceIO.query||'')?.[1]
if(checkFrame)Object.assign(deviceIO,{seed:660272,wait:()=>{},reduced:false,load:()=>null,save:()=>{},buzz:()=>{},frame:()=>{}})
const gameRandom=deviceIO.seed==null?()=>Math.random():stream(deviceIO.seed)
const cosmeticRandom=stream(180384975),soundRandom=stream(930267)
const circuitSeed=()=>deviceIO.seed==null?Date.now():Math.floor(gameRandom()*4294967296)
/*MIT License
Copyright (c) 2026 Patch
Copyright (c) 2026 Hugo Duprez
Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:
The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.
THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
const FX=(()=>{// Numbers, easing, randomness and noise. Everything here is pure and deterministic,
const TAU = Math.PI * 2;
const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
const lerp = (a, b, t) => a + (b - a) * t;
const invLerp = (a, b, x) => (b === a ? 0 : (x - a) / (b - a));
const remap = (x, a0, a1, b0, b1) => lerp(b0, b1, invLerp(a0, a1, x));
const fract = (x) => x - Math.floor(x);
const wrap = (x, m) => ((x % m) + m) % m;
/** Progress 0..1 of t through the window [t0, t1]: 0 before it, 1 after it. */
const seg = (t, t0, t1) => clamp((t - t0) / (t1 - t0));
/** Hermite smoothstep of x between e0 and e1. */
const smooth = (e0, e1, x) => {
const t = seg(x, e0, e1);
return t * t * (3 - 2 * t);
};
/** 0 → 1 → 0 over the window [t0, t1] (sine bump). */
const bump = (t, t0, t1) => (t <= t0 || t >= t1 ? 0 : Math.sin(Math.PI * seg(t, t0, t1)));
const pingpong = (x) => 1 - Math.abs(wrap(x, 2) - 1);
const dist = (x0, y0, x1, y1) => Math.hypot(x1 - x0, y1 - y0);
const angleTo = (x0, y0, x1, y1) => Math.atan2(y1 - y0, x1 - x0);
/** Easing curves: input 0..1, output 0..1 (back and elastic overshoot). */
const ease = {
linear: (t) => t,
inQuad: (t) => t * t,
outQuad: (t) => 1 - (1 - t) * (1 - t),
inOutQuad: (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
inCubic: (t) => t * t * t,
outCubic: (t) => 1 - Math.pow(1 - t, 3),
inOutCubic: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
inQuart: (t) => t * t * t * t,
outQuart: (t) => 1 - Math.pow(1 - t, 4),
inExpo: (t) => (t <= 0 ? 0 : Math.pow(2, 10 * t - 10)),
outExpo: (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t)),
inSine: (t) => 1 - Math.cos((t * Math.PI) / 2),
outSine: (t) => Math.sin((t * Math.PI) / 2),
inOutSine: (t) => -(Math.cos(Math.PI * t) - 1) / 2,
inBack: (t, s = 1.70158) => (t <= 0 ? 0 : t >= 1 ? 1 : (s + 1) * t * t * t - s * t * t),
outBack: (t, s = 1.70158) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2)),
outElastic: (t) => (t <= 0 ? 0 : t >= 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * ((2 * Math.PI) / 3)) + 1),
outBounce: (t) => {
const n = 7.5625, d = 2.75;
if (t < 1 / d) return n * t * t;
if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75;
if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375;
return n * (t -= 2.625 / d) * t + 0.984375;
},
};
/** 32-bit integer hash of any number of integers. */
function hash(...ns) {
let h = 0x9e3779b9;
for (const n of ns) {
h = Math.imul(h ^ (n | 0), 0x85ebca6b);
h ^= h >>> 13;
h = Math.imul(h, 0xc2b2ae35);
h ^= h >>> 16;
}
return h >>> 0;
}
/** Deterministic random number in [0, 1) from integers (seed, particle index, which value...). */
const rand = (...ns) => hash(...ns) / 4294967296;
/** Seeded random generator (mulberry32). */
class Rng {
constructor(seed = 1) {
this.s = seed >>> 0 || 1;
}
next() {
let t = (this.s = (this.s + 0x6d2b79f5) >>> 0);
t = Math.imul(t ^ (t >>> 15), t | 1);
t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
range(a, b) {
return a + (b - a) * this.next();
}
int(a, b) {
return Math.floor(this.range(a, b + 1));
}
chance(p) {
return this.next() < p;
}
sign() {
return this.next() < 0.5 ? -1 : 1;
}
pick(list) {
return list[Math.floor(this.next() * list.length)];
}
/** Roughly normal, mean 0, sd 1. */
gauss() {
return (this.next() + this.next() + this.next() + this.next() - 2) * 1.732;
}
}
/** A generator for one particle: rng(seed, i) gives the same numbers every frame. */
const rng = (...ns) => new Rng(hash(...ns));
/** Smooth 1D value noise in [-1, 1]. */
function noise(x, seed = 0) {
const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f);
return lerp(rand(i, seed), rand(i + 1, seed), u) * 2 - 1;
}
/** Smooth 2D value noise in [-1, 1]. */
function noise2(x, y, seed = 0) {
const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
const a = rand(ix, iy, seed), b = rand(ix + 1, iy, seed), c = rand(ix, iy + 1, seed), d = rand(ix + 1, iy + 1, seed);
return lerp(lerp(a, b, ux), lerp(c, d, ux), uy) * 2 - 1;
}
/** Fractal 2D noise in about [-1, 1]. */
function fbm(x, y, seed = 0, octaves = 3) {
let s = 0, a = 0.5, n = 0;
for (let o = 0; o < octaves; o++) {
s += noise2(x, y, seed + o * 101) * a;
n += a;
x *= 2.03;
y *= 2.03;
a *= 0.5;
}
return s / n;
}
/**
* 2D value noise whose lattice repeats every px cells in x and py cells in y (0: no repeat). Scroll it by
* exactly py cells over a loop and the loop has no seam: tileNoise(x, y + phase * py, 0, py).
*/
function tileNoise(x, y, px = 0, py = 0, seed = 0) {
const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
const x0 = px ? wrap(ix, px) : ix, x1 = px ? wrap(ix + 1, px) : ix + 1;
const y0 = py ? wrap(iy, py) : iy, y1 = py ? wrap(iy + 1, py) : iy + 1;
const a = rand(x0, y0, seed), b = rand(x1, y0, seed), c = rand(x0, y1, seed), d = rand(x1, y1, seed);
return lerp(lerp(a, b, ux), lerp(c, d, ux), uy) * 2 - 1;
}
/** Fractal tileNoise: every octave keeps the repeat, so scrolled fields still loop. */
function tileFbm(x, y, px = 0, py = 0, seed = 0, octaves = 3) {
let s = 0, a = 0.5, n = 0, k = 1;
for (let o = 0; o < octaves; o++) {
s += tileNoise(x * k, y * k, px * k, py * k, seed + o * 101) * a;
n += a;
a *= 0.5;
k *= 2;
}
return s / n;
}
/** Noise that loops: the same value at phase 0 and phase 1 (for seamless loops). */
function loopNoise(phase, radius = 1, seed = 0) {
const a = phase * TAU;
return noise2(Math.cos(a) * radius + 50, Math.sin(a) * radius + 50, seed);
}
return {ease,fbm}})()
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],sub=(a,b)=>add(a,mul(b,-1)),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>Math.sqrt(dot(a,a)),unit=a=>mul(a,1/(norm(a)||1)),mix=(a,b,t)=>add(mul(a,1-t),mul(b,t))
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],zero=()=>[0,0,0]
function rot(a,n,t){let c=Math.cos(t);return add(add(mul(a,c),mul(cross(n,a),Math.sin(t))),mul(n,dot(n,a)*(1-c)))}
function axes(a){return [rot(X,Z,a),rot(Y,Z,a),Z]}
const pips=[3,4,2,5,1,6]
function upperFace(R){let best=0,index=0;for(let i=0;i<3;i++)if(Math.abs(R[i][2])>best){best=Math.abs(R[i][2]);index=i*2+(R[i][2]<0?1:0)}return pips[index]}
function support(b,d,center=false){let p=b.p;for(let a of b.R){let k=dot(a,d);if(!center||Math.abs(k)>.025)p=add(p,mul(a,k>=0?.5:-.5))}return p}
function impulse(b,r,j){if(!b)return;b.v=add(b.v,j);b.w=add(b.w,mul(cross(r,j),6))}
function contact(a,b,n,pt,depth){
let ra=sub(pt,a.p),rb=b?sub(pt,b.p):zero(),free=!!b,inv=free?2:1
const velocity=()=>sub(add(a.v,cross(a.w,ra)),free?add(b.v,cross(b.w,rb)):zero())
const mass=d=>inv+6*(dot(cross(ra,d),cross(ra,d))+(free?dot(cross(rb,d),cross(rb,d)):0))
let impact=-dot(velocity(),n)
if(impact>0){
let j=impact*(impact>1.25?(b?1.51:n===Z?1.395:1.64):1)/mass(n)
const push=q=>{impulse(a,ra,q);impulse(b,rb,mul(q,-1))}
push(mul(n,j))
let v=velocity(),s=sub(v,mul(n,dot(v,n))),t=unit(s)
push(mul(t,-Math.min(j*(n===Z?.32:.17),norm(s)/mass(t))))
}
let shift=mul(n,.8*depth/inv)
a.p=add(a.p,shift);if(free)b.p=sub(b.p,shift)
return impact
}
function clash(a,b){
const d=sub(a.p,b.p);if(dot(d,d)>3)return 0
let best=Infinity,n
const radius=(p,q)=>p.R.reduce((s,v)=>s+.5*Math.abs(dot(v,q)),0)
for(let v of [...a.R,...b.R,...a.R.flatMap(u=>b.R.map(w=>cross(u,w)))]){
if(norm(v)<.001)continue
let q=unit(v),s=dot(d,q),overlap=radius(a,q)+radius(b,q)-Math.abs(s)
if(overlap<=0)return 0
if(overlap<best){best=overlap;n=mul(q,s>=0?1:-1)}
}
return contact(a,b,n,mix(support(a,mul(n,-1),true),support(b,n,true),.5),best)
}
const table={cx:149,cy:636,sx:29,sy:26.5,sz:11,halfX:2.94,halfY:2.55}
const walls=[[Z,0],[X,-table.halfX],[[-1,0,0],-table.halfX],[Y,-table.halfY],[[0,-1,0],-table.halfY]]
function constrain(b){
for(let [n,l] of walls){
let depth=l-dot(support(b,mul(n,-1)),n)
if(depth>0)b.p=add(b.p,mul(n,depth))
}
}
function restingPose(b){
const R=b.R,a=R.reduce((u,v)=>Math.abs(u[2])>Math.abs(v[2])?u:v)
let n=mul(Z,Math.sign(a[2])),q=unit(cross(a,n))
let flat=R.map(v=>rot(v,q,Math.acos(Math.min(1,dot(a,n)))))
const pose={p:[b.p[0],b.p[1],.5],R:flat}
constrain(pose)
return pose
}
let fastTrip=false
const $=s=>deviceIO.node(s),cv=$('board'),{cos,sin,round,min,max,floor,PI}=Math
let g=context2D(cv);g.imageSmoothingEnabled=false
const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(round(x),round(y),round(w),round(h))}
function shape(p,c){g.fillStyle=c;g.beginPath();for(let [x,y]of p)g.lineTo(x,y);g.closePath();g.fill()}
function seg(x,y,u,v,c,w=1){
if(fastTrip){
g.fillStyle=c
if(y===v){g.fillRect(round(min(x,u)),round(y),round(Math.abs(u-x))+w,w);return}
if(x===u){g.fillRect(round(x),round(min(y,v)),w,round(Math.abs(v-y))+w);return}
}
let n=max(1,Math.ceil(max(Math.abs(x-u),Math.abs(y-v))));for(let i=0;i<=n;i++)rect(x+(u-x)*i/n,y+(v-y)*i/n,w,w,c)}
function ellipse(x,y,w,h,c){
if(fastTrip&&h>=3&&w>0){
g.fillStyle=c;g.beginPath();g.ellipse(x+.5,y+.5,w+.5,h+.5,0,0,2*PI);g.fill();return
}
for(let j=-h;j<=h;j++){let k=round(w*Math.sqrt(1-(j/(h+.1))**2));rect(x-k,y+j,k*2+1,1,c)}}
const dark='#101220',cyan='#65ffeb',golden='#ffce46'
function bevel(x,y,w,h,k,c){shape([[x+k,y],[x+w-k,y],[x+w,y+k],[x+w,y+h-k],[x+w-k,y+h],[x+k,y+h],[x,y+h-k],[x,y+k]],c)}
function screw(x,y){ellipse(x,y,4,4,'#060914');ellipse(x,y-1,3,3,'#8e99aa');rect(x-2,y-2,4,2,'#283347')}
const point=([x,y,z])=>[table.cx+x*table.sx,table.cy-y*table.sy-z*table.sz]
const shades=[['#63708b','#9aa8c0','#f2ead8','#fff9df','#ffffff'],['#8c212f','#b91d34','#f43d32','#ff6441','#ffb271'],['#142f52','#15577c','#217ea6','#369ac1','#83c3de']]
const twinLivery=[
{tones:['#85521b','#c68218','#f0ad1c','#ffd041','#fff3a7'],pip:'#282133',edge:'#fff199',flash:'#ffe56b'},
{tones:['#113862','#155687','#198ac2','#26afe5','#8ceaff'],pip:'#f4fcff',edge:'#0c3966',flash:'#168bc4'}
]
function face(b,k,i,n,team=null){
const dye=b.ghost?null:twinLivery[team]
let c=add(b.p,mul(n,.5)),a=b.R[(i+1)%3],d=b.R[(i+2)%3]
let project=(x,y)=>point(add(add(c,mul(a,x)),mul(d,y)))
let oct=(r,cut)=>[[-r+cut,-r],[r-cut,-r],[r,-r+cut],[r,r-cut],[r-cut,r],[-r+cut,r],[-r,r-cut],[-r,-r+cut]].map(v=>project(...v))
let light=dot(n,[-.42,-.18,.88]),s=dye?dye.tones:shades[k]
if(b.ghost){
const lit=b.glow>0
const edge=oct(.5,.05)
g.beginPath();for(const [x,y] of edge)g.lineTo(x,y);g.closePath()
g.lineWidth=b.ultimate?2:1.4;g.strokeStyle=b.ultimate&&light>.38?'#f0ffff':light>.44?'#bdffff':'#67e5ff';g.stroke()
shape(oct(.445,.07),lit?'#17b7dcdd':light>.44?'#136c90bc':'#164064da')
const outline=oct(.386,.04)
g.save();g.beginPath();for(const [x,y] of outline)g.lineTo(x,y);g.closePath();g.clip()
const [cx,cy]=point(c)
for(let j=-22;j<=22;j++)if((j+round(cy))%(b.ultimate?4:6)===0)rect(cx-24,cy+j,49,1,b.ultimate?'#8cf6ff9d':'#66e7ff54')
if(b.ultimate&&!reduceMotion)rect(cx-24,cy+(round(now*42)%36)-18,49,2,'#e1ffff7a')
g.restore()
}else{
shape(oct(.5,.05),s[light>.6?4:light>0?2:0]);shape(oct(.475,.072),s[light>.67?3:light>.44?2:light>-.1?1:0])
}
let value=pips[i*2+(dot(n,b.R[i])<0?1:0)]
if(!b.ghost&&b.stamp?.value===value&&b.glow>0){
shape(oct(.49,.06),dye?'#fffeee':'#fff3b0');shape(oct(.414,.05),dye?dye.flash:k===2?'#389fc8':k?'#ff613b':'#ffcc53')
}
let dots=value%2?[[0,0]]:[]
if(value>1)dots.push([-1,-1],[1,1])
if(value>3)dots.push([1,-1],[-1,1])
if(value===6)dots.push([-1,0],[1,0])
for(let [x,y] of dots){
let r=value===1?.138:.085
for(let pass of [0,1])shape(Array.from({length:14},(_,j)=>project(x*.267+r*cos(j*.449),y*.267+r*sin(j*.449)+(pass?.018:-.014))),dye?(pass?dye.pip:dye.edge):pass?(b.ghost?'#efffff':k?'#fff6cc':value===1?'#d93630':'#121426'):b.ghost?'#043853':k===2?'#173951':k?'#992638':'#aba6a1')
}
}
function dice(pair,liftOffset=0,team=null){
for(let b of pair){
if(b.float)continue
let [x]=point(b.p),lift=max(0,b.p[2]-.5)
if(b.ghost){ellipse(x,table.cy-b.p[1]*table.sy,16,9,'#77edff50');continue}
ellipse(x+lift*1.8,table.cy-b.p[1]*table.sy+3,15,10,lift>.75?'#05071370':'#03050cc9')
}
for(let k of pair.map((_,i)=>i).sort((a,b)=>dot(sub(pair[a].p,pair[b].p),[0,-.395,.919]))){
let b=pair[k];if(b.float)continue;let [x,y]=point(b.p)
if(liftOffset){b={...b,p:[...b.p]};b.p[2]+=liftOffset;[x,y]=point(b.p)}
g.save();g.translate(x,y);g.scale(.965*(b.zoom??1),.965*(b.zoom??1));g.translate(-x,-y)
let normals=b.R.map((n,i)=>({i,n:dot(n,[0,-.395,.919])>0?n:mul(n,-1)}))
normals.sort((a,b)=>dot(sub(a.n,b.n),[0,-.395,.919]))
for(let a of normals)face(b,k,a.i,a.n,team)
g.restore()
}
}
function bodySpans(arr,size){
const h=size/2,rows=new Int16Array(size*2),cols=new Int16Array(size*2)
rows.fill(-999);cols.fill(-999)
for(let y=0;y<size;y++)for(let x=0;x<size;x++)if(arr[y*size+x]){
rows[y*2]=max(rows[y*2],h-x);rows[y*2+1]=x-h
cols[x*2]=max(cols[x*2],h-y);cols[x*2+1]=y-h
}
return {rows,cols}
}
function spaceKarts(batch,f){
function depth(a,b,side,dir,offset,gap){
const A=a.a.hull[side],B=b.a.hull[side],delta=a.a.origin-b.a.origin+offset
let n=0
for(let k=max(0,delta);k<min(A.length/2,B.length/2+delta);k++)
n=max(n,A[k*2+dir]+B[(k-delta)*2+1-dir]+2-gap)
return n
}
for(let p of batch)p.base=round(p.c.z+p.c.bob)
for(let pass=0;pass<12;pass++){
let moved=false
for(let i=0;i<batch.length;i++)for(let j=i+1;j<batch.length;j++){
const a=batch[i],b=batch[j],x=b.x-a.x,y=b.y-b.base-a.y+a.base
if(Math.abs(x)>130||Math.abs(y)>130||!f.world.sameLevel(a.c,b.c))continue
const dx=depth(a,b,'rows',+(x>=0),y,Math.abs(x))
if(!dx)continue
const dy=depth(a,b,'cols',+(y>=0),x,Math.abs(y))
if(!dy)continue
const axis=dx<=dy?'x':'y',sign=(axis==='x'?x:y)>=0?1:-1,n=min(dx,dy)
const half=(n>>1)+(n%2&&((pass+i+j)%2))
a[axis]-=sign*half;b[axis]+=sign*(n-half);moved=true
}
if(!moved)break
}
}
const showBase=[0,2,6,1,3,5,6,4,0,2,3,4,3,2,1,6,1,4,0,6]
const customAxles=[
[[14,-21,7,7],[17,19,9,9]],[[17,-24,7,6],[21,20,13,12]],
[[20,-18,12,11],[20,19,12,11]],[[19,-20,11,9],[20,19,11,9]],[[21,-19,9,8],[21,20,11,9]],
[[19,-19,9,8],[20,19,11,9]],[[19,-19,11,8],[20,18,12,10]],[[21,-20,9,8],[21,20,12,10]],[[21,-22,12,11],[21,1,11,10],[22,22,13,11]]
]
const seriesNames=['浪花','荒原','蓝调','赤焰','极光','砂暴','雷鸟','银梭','深海','烈阳','夜枭','音爆','磁暴','熔炉','深潜','天穹','青龙','白虎','朱雀','玄武']
const seriesNotes=[
'盐湖极速车 · 双进气道与可变尾鳍','直线加速车 · 双轨电磁线圈','沙漠拉力卡车 · 外置熔炉','宽体漂移车 · 环形深潜推进器','耐力原型车 · 航天陶瓷隔热板',
'青玉超跑 · 龙鳞进气片','宽体肌肉车 · 机械增压器','方程式赛车 · 三层赤羽尾翼','六轮装甲车 · 破浪重盾与双弹轨'
]
const traceColors=['#35f2d1','#cfe9ff','#ff7945','#60bdff']
function seriesBody(index,step,ext,up,{box,face,tyre,tag}){
const k=index-11,axes=customAxles[k],E=step/7,F=max(0,step-4)/3
const K='#111627',S='#3e506a',M='#92aabe',W='#fff8de',G='#ffb43f',H='#ffec97',L='#78f6ff',T='#ee433a'
const [A,B,C]=[
['#dde7ec','#5a7591','#ff6332'],['#aa76ff','#4d336f','#6ffff9'],['#f46b26','#964333','#ffdd6c'],['#0c909c','#193b5e','#e6ae58'],['#f5eee3','#526991','#ff6728'],
['#11c5a0','#066266','#7dffe5'],['#f5f4f1','#8896b1','#ffffff'],['#ec3725','#9e1f3a','#ffbb32'],['#355eae','#1c2c53','#65deff']
][k]
const part=(x,y,z,w,l,h,c,side=B,front=side)=>box(x-w/2,y-l/2,z,w,l,h,c,side,front)
const sides=fn=>{for(const d of [-1,1])fn((x,...rest)=>part(x*d,...rest),(c,...p)=>face(c,...p.map(([x,y,z])=>[d*x,y,z])),d)}
const blade=(c,w,y,z,v,t,h)=>face(c,[-w,y,z],[w,y,z],[v,t,h],[-v,t,h])
let exhaust=[9,32,9],jets=null
part(0,0,3,21,42,6,K,K)
for(const [x,y,w,r] of axes){
part(0,y,5,x*2,3,3,S,K)
for(const d of [-1,1])tyre(d*x,y,w,r)
}
if(k>=5)return orientalBody(k-5,E,F,ext,up,{part,sides,face,tag,blade})
part(0,0,6,24,27,9,A);part(0,1,14,20,23,2,K,K)
part(0,20,6,22,17,7,B,K)
sides(b=>{b(12,0,10,4,24,6,A);b(9,26,8,7,10,5,S,K);b(9,31,9,5,2,3,T,K,T)})
if(k===0){
part(0,-23,6,12,24,4,B)
blade(A,11,-11,16,1,-40,7);blade(C,3,-13,16.5,1,-39,7.6)
part(0,21,10,14,22,8,A)
sides((b,f)=>{
b(12,9,9,9,35,5,S,K);b(12,19,14,8,25,5,A)
b(12,-3,14,8,4,3,K);b(12,-4,17,5,1,1,L)
f(A,[6,3,14],[25+5*F,23,15],[11,24,17]);f(C,[8,4,15],[26+5*F,23,16],[21+5*F,21,17])
f(C,[6,15,17],[9+E*6,31,32],[10+E*6,31,16]);b(12,31,11,8,4,6,K,K);b(12,33,13,5,2,2,C,K,C)
})
exhaust=[12,34,13]
}else if(k===1){
part(0,-27,5,17,22,4,K,K);part(0,-35,6,36,4,3,A)
sides(b=>{
b(8,-22,9,6,28,5,S,K)
for(let n=0;n<5;n++){b(8,-13-n*5,14,8,3,2,A);b(8,-13-n*5,16,4,2,1,C)}
b(15,1,7,6,18,7,A);b(15,3,14,4,8,1,B)
b(10,23,9,3,6,15,S);b(17,25,22+E*4,3,14,9,A)
})
part(0,26,24+E*4,36,10,3,A);part(0,25,27+E*4,30,3,1,C)
}else if(k===2){
part(0,-22,6,34,18,13,A);part(0,-30,7,27,5,7,K,K)
for(let j=-3;j<=3;j++)part(j*3,-33,7,1,2,6,M,S,M)
part(0,-33,4,44,4,3,S,K);part(0,-21,19,21,11,2,K)
for(let n=-1;n<=1;n++)part(n*6,-21,21,4,8,1,C)
part(0,21,11,28,22,10,K,K)
for(let n=0;n<4;n++)part(0,14+n*4,21,22,2,2,n%2?C:'#ff5125')
sides(b=>{
for(let y of [-18,19]){b(20,y,21,13,19,3,A);b(20,y,24,9,2,1,K)}
b(15,-29,12,7,5,4,W,S,W);b(15,0,5,9,15,6,S,K)
b(15,11,12,6,6,18+E*4,M,S);b(15,11,30+E*4,7,7,2,K);b(15,11,32+E*4,4,4,1,C)
})
}else if(k===3){
part(0,-21,5,34,22,10,A);part(0,-31,5,42,5,3,C,S);part(0,19,10,33,19,8,A)
part(0,-21,15,19,13,2,K)
for(let j=-2;j<=2;j++)part(j*3,-21,17,2,10,1,L)
sides(b=>{
for(let y of [-18,19]){b(19,y,16,11,15,4,A);b(22,y,20,3,13,1,C)}
b(17,0,7,9,22,9,B);b(19,0,16,4,19,2,C)
b(14,-29,13,8,7,5,C);b(14,-31,18,5,3,1,L)
for(const [n,w,c] of [[0,15,C],[1,12,K],[2,8,L],[3,4,A]]){
b(13,21,18+n*2,w,w,2,c,K)
}
b(14,29,10,11,5,7,S,K);b(14,32,12,8,3,4,L,B,L)
})
exhaust=[14,34,13]
}else if(k===4){
part(0,-24,5,46,16,3,K,K);blade(W,10,-11,15,7,-34,8);blade(C,3,-11,16,2,-34,9)
sides((b,f)=>{
b(19,-22,13,13,23,5,A);b(19,-26,18,9,8,1,K);b(19,-28,19,7,2,1,L)
b(17,0,7,9,21,6,K,K);b(18,2,13,7,10,1,C)
f(A,[12,-11,17],[27+4*F,26,23],[10,21,22])
f(C,[16,0,20],[27+4*F,26,24],[24+4*F,26,24])
b(10,22,14,10,20,8,S,K);b(10,30,12,12,6,8,K);b(10,33,14,8,2,5,C,B,C)
})
part(0,21,15,3,20,15,C);exhaust=[10,34,16]
}
if(E>0){
const u=11+6*E,z=13+11*E,y=26+5*F
tag(1)
sides(b=>{
b(u,y,z-5,8*E,13,7,A,B);b(u,y,z+2,6*E,9,2,C)
b(u,y+6,z-4,8*E,4,6,K,K);b(u,y+8,z-3,6*E,2,3,C,C,C)
})
jets=[u,y+9,z-2]
tag(0)
}
let bladeTip=null
if(ext){
const y=-31-1.8*ext,z=6+up*1.6
part(0,y,z,40+ext,6,5,S,K);part(0,y-2,z+5,40+ext,3,2,C)
sides(b=>b(13,(y-25)/2,z,4,-y-20,4,M,S))
bladeTip=[0,y-4,z]
}
return {blade:bladeTip,exhaust,jets,nose:35,span:19}
}
const regalia=[
['#ff6029','#b1e4ff','#edf8ff','#9fb6d2','#587796','#314465','#182039'],
['#63fcff','#fff5c6','#deafff','#b17af6','#5b3bac','#361a66','#1f1144'],
['#ffd049','#fffad9','#ffc252','#fb6a18','#cc3718','#841c26','#411627'],
['#56ffff','#ffb848','#beffff','#29d9c3','#118997','#125471','#092643'],
['#ff572b','#fff5c6','#ffffff','#dbeeff','#87aec6','#385781','#182039'],
['#47ffdc','#ffc151','#dbfff4','#22ebb7','#08a68e','#085567','#062540'],
['#ff9f23','#ffcc6a','#ffffff','#e0ecff','#90a9c8','#405477','#1d2544'],
['#ff722a','#ffcc43','#ffefa2','#ff7025','#ed3220','#ae1538','#5a1335'],
['#55deff','#f7b04a','#91ecff','#326dc0','#293b83','#162557','#0c1631']
]
function orientalBody(k,E,F,ext,up,{part,sides,face,tag,blade}){
const [C,G,white,A,B,D,N]=regalia[k+5]
const K='#0b1024',S='#283853',P='#6985a7',H='#fff4ae',W='#fffceb',O='#cc6219',V='#ffd95d',dark='#171b2c'
function panel(f,fill,edge,thickness,...pts){
const under=pts.map(([x,y,z])=>[x,y,z-thickness])
for(let j=0;j<pts.length;j++){const n=(j+1)%pts.length;f(edge,pts[j],pts[n],under[n],under[j])}
f(fill,...pts)
}
function gem(f,x,y,z,r,h,fill,shade,rim){
const p=[x,y-r,z],q=[x+r*.83,y,z],s=[x,y+r,z],v=[x-r*.83,y,z],m=[x,y,z+h]
f(rim,v,p,m);f(fill,p,q,m);f(shade,q,s,m);f(fill,s,v,m)
}
function both(fn){sides((b,f,d)=>fn(b,f,(...p)=>panel(f,...p),d))}
function plate(f,x,y,z,w,l,h,c,r,u=.23){
const points=(v,t)=>[[-1+u,-1],[1-u,-1],[1,-1+u],[1,1-u],[1-u,1],[-1+u,1],[-1,1-u],[-1,-1+u]].map(([a,b])=>[x+a*w*v/2,y+b*l*v/2,z+t])
const l0=points(1,0),l1=points(.9,h)
for(let j=0;j<8;j++)f(j%2===0?r:j===1||j===7?P:S,l0[j],l0[(j+1)%8],l1[(j+1)%8],l1[j])
f(c,...l1)
}
let nozzle,jets,tip=null
part(0,3,8,24,26,8,N,K)
part(0,3,16,19,18,2,K,K)
both((b,f,p)=>{
b(12,1,13,4,20,4,B,D)
b(12,1,17,1.5,19,1,G,O)
p(K,N,3,[9,-15,11],[15,-9,9],[19,15,9],[8,17,11])
b(9,12,14,3,4,9,S,K)
})
if(k===0){
nozzle=[13,35,13];jets=[13+E*3,37,14+E*5]
blade(D,12,-11,17,2,-39,7)
blade(A,9,-12,18,1,-38,8)
both((b,f,p)=>{
p(N,K,4,[0,-40,6],[20,-33,6],[26,-26,6],[22,-16,6],[0,-24,6])
p(G,O,1.5,[1,-39.8,7],[21,-33,7],[26,-26,7],[17,-30,8])
f(K,[1,-38,8],[18,-31,10],[19,-24,16],[9,-18,16])
p(B,D,4,[1,-37,8],[12,-30,12],[16,-17,19],[9,-9,18],[0,-13,18])
f(A,[0,-36,9],[10,-27,13],[6,-15,18],[0,-13,19])
f(C,[0,-36,10],[3,-26,15],[0,-17,19])
p(A,D,5,[10,-30,13],[21,-31,15],[25,-19,20],[22,-10,20],[14,-10,17])
p(B,N,2,[17,-30,15],[22,-29,16],[26,-18,21],[23,-11,21],[19,-14,20])
p(G,O,1.3,[10,-31,14],[18,-33,15],[24,-22,21],[20,-24,20])
f(K,[7,-30,14],[19,-32,16],[23,-24,19],[16,-28,17])
f(W,[9,-30,15],[18,-31,17],[21,-27,19],[16,-29,17])
f(C,[19,-29,18],[25,-23,20],[22,-20,21])
p(G,O,2,[19,-18,19],[23,-20,21],[25+3*E,-1,27+5*E],[22,-8,22])
f(H,[21,-17,22],[23,-18,22],[25+3*E,-1,28+5*E])
b(16,2,5,10,26,9,N,K)
p(A,D,3,[13,-9,16],[22,-11,16],[19,8,15],[13,13,17])
p(G,O,2,[19,-11,6],[22,-7,6],[27,13,10],[23,9,10])
for(let j=0;j<3;j++){
let y=-11+6*j,x=24+j+4*E,h=18+j+3*E
p(j===1?B:A,N,2,[15,y,17],[20,y-1,18],[x,y+7,h],[18,y+4,18])
f(C,[16,y,18],[21,y,19],[x,y+7,h+.6])
}
b(13+3*E,24,7+5*E,12,23,11,N,K)
b(13+3*E,35,10+5*E,10,2,6,G,O,G)
b(13+3*E,36,11+5*E,8,2,4,C,C,C)
p(B,D,5,[8,11,19],[21,8,21],[26,18,21],[21,29,19],[8,30,19])
for(let j=0;j<3;j++){
const y=12+j*5
p(j===2?B:A,N,2,[7,y,21],[19,y-2,22],[22,y+4,22],[10,y+5,21])
f(j===1?G:C,[9,y,22],[19,y-1,23],[20,y,23],[11,y+1,22])
}
for(let j=0;j<2;j++){
const x=26+12*E-4*j,z=29+7*E+j*2,y=30+j*7
p(j?D:B,N,2,[10,12+j*4,20],[19,11+j*4,22],[x,y,z],[x-6,y-1,z-3])
f(j?G:C,[12,12+j*4,22],[18,12+j*4,23],[x,y,z+1],[x-4,y-1,z-1])
f(H,[16,12+j*4,23],[19,12+j*4,23],[x,y,z+1.1])
}
})
plate(face,0,21,13,14,22,5,D,K)
for(let j=0;j<4;j++)blade(j===3?G:A,6,13+5*j,21,2,19+5*j,18)
gem(face,0,-24,15,4,4,G,O,H)
gem(face,0,22,22,5+2*E,4+5*E,C,B,W)
}else if(k===1){
nozzle=[15,32,9];jets=[19+4*E,33,13+8*E]
part(0,-22,5,38,22,10,A,B)
part(0,-32,6,39,4,8,S,K)
part(0,-34,5,43,4,2,K,K)
part(0,-35,7,34,1,1,G,O)
part(0,-34,12,36,2,1,P)
part(0,-22,15,13,22,2,N,K)
part(0,20,8,38,20,10,A,D)
for(let j=0;j<4;j++)part(0,13+j*4,18,12,3,2,K,S)
both((b,f,p)=>{
b(17,-21,12,14,20,6,A,B)
p(A,B,4,[11,-33,15],[21,-33,15],[26,-27,20],[25,-13,20],[13,-12,19])
p(white,B,3,[11,-30,17],[19,-31,18],[24,-24,21],[21,-13,21],[13,-10,19])
p(K,D,3,[10,-33,14],[22,-34,15],[24,-30,18],[11,-29,17])
p(C,O,1,[11,-33,15],[21,-34,16],[22,-32,17],[12,-32,16])
f(W,[13,-33,16],[21,-34,17],[20,-33,17.5])
p(W,P,2,[10,-36,14],[14,-36,14],[13,-37,10],[11,-38,3])
b(18,-33,5,9,4,3,D,K)
b(19,-35,6,6,1,1,C,O)
b(11,1,15,3,33,2,N,K)
b(16,1,6,10,24,10,D,K)
b(16,1,15,10,24,3,white,B)
for(let j=0;j<3;j++){
const y=-28+5*j
f(N,[23,y,21.2],[25,y+2,21.2],[13-j,y+7,21.2],[16,y+3,21.2])
f(j===1?C:B,[23,y+2,21.6],[25,y+3,21.6],[13-j,y+7.5,21.6])
f(K,[13,-9+j*6,19],[21,-10+j*6,19],[21,-7+j*6,19],[15,-4+j*6,19])
const x=21+2.4*j+2*E
b(x,0,5+2*j,3.2,19,3,W,P)
b(x,8,5+2*j,3.4,4,3,K,K)
b(x,10.4,5+2*j,2.7,1,2,C,C,C)
}
plate(f,18,19,15,16,23,6,white,B)
for(let j=0;j<3;j++){
const y=10+j*5
f(N,[11,y+1,22],[14,y-1,22],[26,y+5,22],[20,y+5,22])
f(C,[12,y+2,22.5],[14,y+1,22.5],[24,y+5,22.5])
}
b(15,27,4,12,10,8,N,K)
for(let j=-1;j<=1;j++)b(15+j*3.5,32,8,2,2,5,C,O,C)
b(14,24,17,3,6,9+E*5,D,K)
p(N,K,3,[0,24,25+E*5],[22+E*6,23,25+E*5],[25+E*6,30,27+E*5],[0,30,27+E*5])
f(A,[0,24,25.6+E*5],[19+E*6,23,25.6+E*5],[18+E*6,27,27+E*5],[0,28,27+E*5])
for(let j=0;j<3;j++){
const x=13+j*4+E*5
p(j===2?C:W,D,2,[x,25,27+E*5],[x+2,24,27+E*5],[x+5,33+5*E,29+E*8],[x+2,30,28+E*7])
}
if(E>0)for(let j=0;j<2;j++){
const x=18+5*j+5*E,y=-12-7*E
p(P,S,3,[15+4*j,-6,18],[18+4*j,-6,18],[x+2,y,22],[x-2,y,22])
b(x,y,20,5,6,3,C,O)
}
})
const h=19+4*E
plate(face,0,-22,16,16,13,h-16,P,D)
plate(face,0,-22,h,18,12,5,N,K)
for(let j=-1;j<=1;j++){
part(j*5,-26,h+4,4,7,2,'#fb4723',O)
part(j*5,-27,h+6,2.8,4,1,W,C)
}
part(0,-20,h+5,15,2,1,P)
for(let j=-2;j<=2;j++)part(j*3,-20,h+6,1,6,1.3,white,B)
}else if(k===2){
nozzle=[7,31,11];jets=[9,33,13+E*6]
part(0,-28,5,9,21,4,D,K)
part(0,16,8,14,29,10,D,K)
const fold=limit(E*1.42,0,1),reach=limit((E-.24)/.76,0,1)
const nose=-40-13*reach,root=-24,span=23-12*fold
blade(D,8,-14,14,.6,nose,5)
both((b,f,p)=>{
for(let y of [-19,20])for(let d of [-1,1])p(P,K,2,[5,y+d*9,10],[18,y,8],[16,y-d*2,8],[5,y+d*5,9])
const sideY=-39+10*fold,heel=sideY+8-3*fold
p(B,N,3,[1,-37,7],[span,sideY,9],[span-2,heel,8],[2,-31,7])
p(G,O,1.5,[2,-37,8],[span-.4,sideY+.2,10],[span-2,sideY+2.3,10],[3,-35,9])
b(span-1,sideY+4,5,2,10-4*fold,8-5*fold,A,N)
p(D,K,2,[3,-31,7],[span-4,sideY+4,9],[span-4,heel+2,9],[6,-26,9])
p(B,N,4,[0,-13,17],[10,-13,16],[8,-24,15],[3,nose+7,10],[0,nose,6])
f(A,[0,-13,19],[8,-15,18],[6,-25,16],[0,nose,7])
p(G,O,1.6,[0,root,18],[5,root-2,16.5],[3,nose+10,13],[0,nose,6.7])
f(H,[0,root,18.8],[1.7,root-1,18],[1.2,nose+9,13.5],[0,nose,7.2])
f(K,[4,-26,17],[11,-16,18],[8,-23,17],[4,nose+12,14])
f(W,[5,-27,17.4],[10,-18,18.6],[8,-23,18])
p(B,D,6,[10,-8,15],[17,-11,15],[20,2,17],[10,16,17])
p(G,O,2,[12,-6,16],[17,-9,17],[18,3,18],[12,11,20])
f(N,[13,-5,17],[16,-7,18],[17,2,19],[14,6,19])
let u=limit(E/.49,0,1),v=limit((E-.22)/.78,0,1),x=13+6*u,z=20+8*u
b(10,16,13,4,8,9+9*u,K,S)
p(A,D,3,[7,15,20],[9,10,20],[x+2,9,z],[x+2,17,z])
plate(f,x,13,z-1,8,8,4,G,O,.54)
for(let j=0;j<5;j++){
const r=14-j*1.25+v*(19-j),a=.5+j*.24+v*(-.93+.23*j),X=x+r*cos(a),Y=13+r*sin(a)+6-j*.3,Z=z+6+6*v-j*.8
const tx=-sin(a),ty=cos(a),m=3.3+v*1.3,base=[x,13+j*.8,z+2-j*.5]
const h=[x+.57*(X-x),13+.56*(Y-13),Z-4]
const l=[h[0]+tx*m,h[1]+ty*m,h[2]],q=[h[0]-tx*m,h[1]-ty*m,h[2]+.5],end=[X,Y,Z]
p(j%2?A:B,D,1.8,base,q,end,l)
f(j%2?G:C,base,l,end)
f(H,[x+1,14,z+3-j*.5],[h[0],h[1],Z-2],[X,Y,Z+.6])
}
for(let j=0;j<3;j++){
let Y=23+j*4,X=22-j*3+E*10
p(j===1?G:B,N,2,[0,Y-4,20+j],[X,Y-1,23+j+E*3],[X-3,Y+4,22+j+E*4],[0,Y,19+j])
f(j===1?W:G,[0,Y-4,21+j],[X,Y-1,24+j+E*3],[X-4,Y+1,23+j+E*4])
}
b(7,29,7,8,7,6,S,K);b(7,33,8,6,1,4,C,O,C)
})
gem(face,0,-22,16,4,4,C,O,H)
}else{
const open=limit(E*1.75,0,1),turn=limit((E-.18)*1.37,0,1)
const jade='#14848c',deep='#153557',ink='#071322',brass='#ad6929',glow='#74fff2',steel='#496e8c',night='#0f2139'
nozzle=[14,34,12];jets=[17+4*E,34,16+4*E]
plate(face,0,1,4,34,63,9,night,ink)
plate(face,0,0,12,27,31,4,steel,ink,.51)
plate(face,0,0,16,23,26,2,ink,N,.49)
part(0,30,6,37,7,8,deep,ink)
part(0,33,10,32,2,2,'#ff5129',O,'#ff5626')
for(let j=-2;j<=2;j++)part(j*3.2,34,3,1.4,5,6,steel,ink)
both((b,f,p)=>{
b(13,0,7,6,49,7,deep,ink)
p(steel,deep,4,[8,-12,15],[15,-17,18],[21,-11,18],[16,12,17],[9,14,17])
p(ink,night,2,[11,-10,18],[17,-13,20],[19,-8,20],[15,11,19],[11,13,19])
for(let j=0;j<3;j++){
const y=-7+j*5
f(j===1?glow:jade,[12,y+2,20],[18,y-1,21],[17,y+1,21],[12,y+4,20])
}
b(12,6,13,2.2,14,7,G,brass)
p(deep,ink,6,[9,-31,16],[19,-34,16],[24,-29,19],[23,-13,21],[14,-9,19],[10,-18,18])
p(steel,night,2,[13,-30,17],[20,-33,17],[23,-27,21],[19,-13,23],[15,-15,21])
f(jade,[12,-30,18],[20,-32,18],[18,-15,23],[14,-12,21])
f(H,[20,-32,18.5],[22,-29,20],[19,-14,24],[18,-18,23])
for(let j=0;j<3;j++){
const y=-28+j*4
f(ink,[13,y+1,21+j],[19,y-1,21+j],[19,y+1,21+j],[14,y+3,21+j])
}
p(deep,ink,2,[14,-29,21],[21,-30,21],[25,-23,23],[23,-14,22],[15,-11,21])
f(jade,[15,-28,22],[20,-29,22],[19,-14,24],[15,-12,22])
f(G,[20,-29,22],[22,-28,22],[23,-17,24],[20,-13,24])
for(let j=0;j<3;j++)f(ink,[15,-25+j*4,24],[20,-26+j*4,24],[20,-24+j*4,24],[15,-23+j*4,24])
const x=21+7*open,z=24+11*turn
p(deep,ink,6,[9,11,18],[18,7,20],[24,13,20],[24,26,21],[17,32,18],[10,29,17])
p(steel,night,3,[11,12,20],[17,9,21],[22,13,22],[19,29,23],[11,26,21])
b(14,28,6,11,9,8,N,ink);b(14,33,8,8,2,4,C,C,glow)
p(ink,deep,3,[13,12,19],[18,10,20],[x,25,z],[x-6,31,z],[11,24,21])
p(jade,deep,3,[15,12,21],[19,11,21],[x+3,30,z+4],[x-2,27,z+4])
f(G,[18,11,22],[20,13,23],[x+3,30,z+5],[x,27,z+5])
p(deep,ink,3,[11,14,20],[16,13,22],[x-1,33,z+5],[x-8,37,z+6])
f(glow,[12,16,22],[15,15,23],[x-4,33,z+6],[x-7,35,z+6])
f(W,[13,18,23],[14,18,23],[x-6,34,z+6.5])
if(turn>0){
p(steel,night,3,[10,25,23],[17,24,z],[x+5,30,z+3],[x+6,36,z+4],[13,33,z+1])
f(G,[13,31,z+1],[x+5,33,z+5],[x+6,36,z+5],[13,34,z+2])
}
const u=24+7*turn,v=-35-10*turn,h=11+8*turn
p(ink,night,4,[0,v-5,6],[u-2,v,7],[u+2,v+7,7],[u,v+13,7],[0,v+8,6])
p(G,brass,1.4,[0,v-5,7],[u-2,v,8],[u+1,v+6,8],[u-4,v+2,8],[0,v-3,7])
p(deep,ink,7,[0,v-2,h+2],[u-4,v+2,h+1],[u,v+8,h+4],[u-5,v+11,h+4],[0,-13,17])
p(ink,N,2,[0,v-3,h],[u-4,v+1,h],[u,v+7,h+3],[u-7,v+5,h+1],[0,v+1,h+1])
f(glow,[8,v,h+1],[u-4,v+2,h+1],[u-1,v+6,h+4],[u-6,v+4,h+3])
f(W,[11,v+.6,h+1.5],[u-4,v+2,h+1.8],[u-6,v+3,h+2.3])
p(jade,deep,3,[0,v-1,h+4],[u-7,v+4,h+4],[u-2,v+11,h+8],[11,-14,21],[0,-12,20])
p(night,ink,2,[0,v-1,h+5],[u-11,v+6,h+6],[10,-14,22],[0,-11,22])
f(G,[0,v-2,h+6],[u-7,v+3,h+5],[u-5,v+6,h+6],[0,v+1,h+7])
f(steel,[1,v+2,h+6],[9,v+7,h+7],[8,-15,23],[1,-12,23])
for(let j=0;j<3;j++){
const q=v+6+j*4
f(ink,[2,q,h+9],[8,q+2,h+9],[8,q+4,h+9],[2,q+1,h+9])
}
const bow=(x,z,gap=0)=>[x,v-3.55+x*4/(u-4)-gap,z+x*.04]
f(steel,bow(1,h),bow(u-5,h),bow(u-5,8),bow(1,8))
f(ink,bow(2,h-.8,.3),bow(u-6,h-.8,.3),bow(u-6,8.3,.3),bow(2,8.3,.3))
f(glow,bow(7,h-.7,.72),bow(u-5,h-.7,.72),bow(u-6,h-3,.72),bow(11,h-2.6,.72))
if(turn>0){
for(let j=0;j<4;j++){
const m=7+4*j
f(j===3?C:steel,bow(m,9,.6),bow(m+1.7,9,.6),bow(m+4,h-4,.6),bow(m+2.7,h-4,.6))
}
p(deep,ink,2,bow(0,h+5,1),bow(7,h,1),bow(5,10,1),bow(0,7,1))
f(G,bow(0,h+3,1.6),bow(5,h-1,1.6),bow(0,10,1.6))
f(C,bow(0,h,2),bow(2.5,h-2,2),bow(0,13,2))
const Z=h+11*turn
p(deep,ink,4,[12,v+7,h+6],[u-6,v+4,h+6],[u+2,v+14,Z+6],[u-4,v+20,Z+5])
f(G,[u-5,v+4,h+7],[u-3,v+6,h+8],[u+2,v+14,Z+7],[u,v+14,Z+7])
f(C,[14,v+8,h+7],[u-7,v+6,h+7],[u-2,v+16,Z+6])
}
if(open>0){
const u=18+19*open
for(let j of [-1,1]){
b(19+9*open,14*j,16,6+18*open,6,4,P,ink)
b(20+9*open,14*j,20,6+18*open,2,2,G,brass)
plate(f,u,14*j,18,10,9,4,D,ink,.4)
}
b(u,0,17,9,42,5,N,ink)
for(let l of [-1,1]){
b(u+4*l,0,21,2,41,2,G,brass)
b(u+4*l,0,23,1,36,1,H,O)
}
for(let j=-4;j<=4;j++)b(u,j*4,21,5,2,1.6,j%2?jade:C,D)
}
})
const y=21,z=21+10*turn
plate(face,0,y,12,19,22,z-12,N,ink,.45)
const hex=(r,h)=>Array.from({length:6},(_,j)=>[r*sin(j*PI/3),y+r*cos(j*PI/3),z+h])
for(const [r,h,c] of [[12,0,ink],[11,1,G],[9.8,1.4,deep],[8,2,ink],[6.6,2.5,glow],[5,3,night]])face(c,...hex(r,h))
gem(face,0,y,z+3,4.8,4,glow,jade,W)
gem(face,0,-22-8*turn,23+6*turn,4.8,3,G,brass,H)
}
if(E>0){
tag(1)
both((b,f,p)=>{
const [x,y,z]=jets
b(x,22,10,6,9,max(3,z-8),D,K)
plate(f,x,y-7,z-5,11,13,9,N,K)
b(x,y-7,z+4,7,9,1.1,G,O)
b(x,y-7,z+5,4,6,1.2,C,D)
b(x,y,z-3,10,2,6,G,O,G)
b(x,y+1,z-2,7,2,4,C,C,C)
})
tag(0)
if(k===0)both((b,f,p)=>{
let x=21+14*E,z=20+7*E
p(B,D,4,[14,5,15],[20,-7,16],[x,-17,z],[x-3,9,z-2])
p(A,N,2,[19,-7,18],[x,-17,z],[x+2,11,z+3],[x-6,23,z])
f(G,[x,-17,z+1],[x+3,12,z+4],[x-1,15,z+3])
f(C,[21,-4,21],[x-2,-11,z+2],[x-6,22,z+1])
p(G,O,2,[11,-28,14],[15,-27,16],[22+6*E,-36,14+8*E],[23,-32,17])
})
if(k===1)both((b,f,p)=>{
let x=17+12*E
b((x+16)/2,12,18,x-10,7,4,S,K)
plate(f,x,12,17,12,23,8,N,K)
p(white,B,3,[x-6,7,24],[x+6,-3,26],[x+7,18,26],[x-5,21,24])
for(let j=0;j<3;j++)f(j===0?G:N,[x-6,8+j*4,26],[x+6,2+j*4,27],[x+7,5+j*4,27],[x-4,10+j*4,26])
for(let j=0;j<3;j++){
const y=4-j*7
b(x+3,y,14,5,6,8+E*5,P,D);b(x+3,y,22+E*5,5,6,1,C,O)
}
})
}
for(const d of [-1,1]){
if(k===0)plate(face,d*21,-27,15,5,6,3,G,O,.45)
if(k===2)plate(face,d*10,27,23,5,6,3,G,O,.45)
}
if(k===1){
part(0,29,11,19,6,9,N,K)
for(const d of [-1,1]){
part(7*d,31,13,3,7,10,P,S)
part(7*d,33,21,3,3,2,A,B)
}
const collar=(y,r,w,c)=>{
const q=(j,v)=>[r*cos(j*PI/6),v,18+r*sin(j*PI/6)]
for(let j=0;j<12;j++)face(j>6?D:c,q(j,y),q(j+1,y),q(j+1,y+w),q(j,y+w))
face(K,...Array.from({length:12},(_,j)=>q(j,y+w)))
}
collar(30,6.55,2.8,D);collar(32.8,5.85,1.4,G);collar(34.2,5,1.3,N)
}
if(E>.01&&k===1){
both((b,f,p,d)=>{
const u=limit(E*1.65,0,1),v=limit(E*1.85-.85,0,1),x=15+12*u,y=-15-11*u
b(16+6*u,y,12,13+9*u,8,6,S,N)
plate(f,x,y+1,14,21,13,8,D,K,.39)
plate(f,x,y+2,21,21,8,2,A,B,.44)
for(let j=-1;j<=1;j++){
const r=x+j*6.8,length=10+v*(j===0?8:5),sy=y-3
plate(f,r,y,21,6.2,9,5.5,N,K,.41)
plate(f,r,y,25,5.6,6,3,B,D,.44)
b(r,y+.9,28,3.7,1.6,1,G,O)
b(r,sy,23,6,2.7,3.6,P,D)
let last
for(const [t,w,h,thick] of [[0,2.59,26,4.7],[.26,2.63,28.5,5],[.56,2.1,28,4.7],[.81,1.52,25,3.9],[.96,1.06,21.8,2.8],[1,.81,19.4,1.5]]){
const u=r+j*t*1.33,q=sy-length*t,z=h-2*Math.abs(j)*t
const cross=[[u-w,q,z-1.2],[u-w*.54,q,z+.19],[u,q,z+1.38],[u+w*.61,q,z+.1],[u+w,q,z-1.56],[u+w*.62,q+.75,z-thick],[u-w*.64,q+.75,z-thick]]
if(last)for(let n=0;n<7;n++){
const m=(n+1)%7
f([P,W,t>.85?H:A,B,D,N,D][n],last[n],last[m],cross[m],cross[n])
}
last=cross
}
f(P,...last)
}
})
}
if(ext&&k===2){
const y=-41-1.55*ext,z=7+up*1.3
both((b,f,p)=>{
p(B,N,3,[0,-24,10],[8,-23,12],[7,y+12,z+1],[0,y,z])
f(G,[0,y,z+1],[6,y+12,z+3],[0,y+14,z+4])
})
tip=[0,y,z+1]
}else if(ext){
const y=-34-1.53*ext,z=6+up*1.6
both((b,f,p)=>{
b(12,(y-26)/2,z,4,-y-24,4,P,S)
p(D,K,4,[0,y-3,z+4],[24,y+4,z+4],[23,y+9,z+5],[0,y+4,z+4])
f(G,[0,y-3,z+5],[24,y+4,z+5],[22,y+6,z+5],[0,y,z+5])
});tip=[0,y-3,z+2]
}
return {blade:tip,exhaust:nozzle,jets:E>0?jets:null,nose:36,span:20}
}
const beastRig=(()=>{
const rigs=new WeakMap(),preview={}
const ease=x=>{x=limit(x,0,1);return x*x*(3-2*x)}
const wrap=a=>Math.atan2(sin(a),cos(a))
function pose(owner,skin,time,yaw,speed,side){
const k=skin-16
let s=rigs.get(owner)
if(!s||s.skin!==skin||time-s.time>.37||time<s.time){
s={skin,time,yaw,speed,side,joints:Array.from({length:18},()=>({bend:0,omega:0,rise:0,up:0}))}
rigs.set(owner,s)
}
const target=ease((speed-305)/124)
if(k===1&&s.tension==null)s.tension=target
const dt=time-s.time
if(dt<=0)return s
if(k===1)s.tension+=(target-s.tension)*(1-Math.exp(-dt/(target>s.tension?.13:.30)))
if(reduceMotion){Object.assign(s,{time,yaw,speed,side});return s}
const count=Math.ceil(dt*120),h=dt/count
const turn=limit(wrap(yaw-s.yaw)/dt,-6,6)
const lateral=limit((side-s.side)/dt,-1400,1400)
const braking=limit((s.speed-speed)/dt,-1200,1200)
const pull=limit(-turn*.21+lateral*.00062+side*.00166,-1.35,1.35)
for(let j=0;j<count;j++){
for(let i=0;i<s.joints.length;i++){
const m=s.joints[i],p=s.joints[i-1],u=(i+1)/18
const hz=[25,17,21,15][k]*(1-.47*u)
const r=[.83,1.12,.84,.69][k],w=hz*hz
const damp=[1.05,.96,1.12,1.07][k]*hz
const aim=p?.bend||0,lift=p?.rise||0
m.omega+=(w*(pull*r*(.16+u*.76)-m.bend+.68*(aim-m.bend))-damp*m.omega)*h
m.bend=limit(m.bend+m.omega*h,-1.02,1.02)
m.up+=(w*(braking*.00038*u-m.rise+.48*(lift-m.rise))-damp*m.up)*h
m.rise=limit(m.rise+m.up*h,-.46,.46)
}
}
Object.assign(s,{time,yaw,speed,side})
return s
}
function advance(c,mirror){
if(!(c.paintKit>=16))return
const m=c.mod
const open=m?.ultimate&&m.phase!=='off'&&m.phase!=='close'
c.morph=limit((c.morph||0)+(open?1.06:-1.95)/tickRate,0,1)
if(!c.morph){rigs.delete(c);return}
const dt=1/tickRate
c.rigTime=(c.rigTime||0)+dt
const yaw=mirror*(c.theta+c.spin)
const s=pose(c,c.paintKit,c.rigTime,yaw,c.v,(c.side+(c.slide||0)*88)*mirror)
s.lean=mirror*c.lean
}
function path(points,t){
const n=points.length-1,b=min(n-1,floor(t*n)),q=t*n-b
const A=points[max(b-1,0)],B=points[b],C=points[b+1],D=points[min(b+2,n)]
return B.map((v,i)=>v+.5*q*(C[i]-A[i]+q*(2*A[i]-5*v+4*C[i]-D[i]+q*(3*(v-C[i])+D[i]-A[i]))))
}
function tigerTail(s,points,time,spread,wind){
const tight=s.tension,line=[points[0]]
const slip=limit(Math.atan2(s.side,2*max(80,s.speed))-s.yaw,-.44,.44)
for(let i=1;i<=18;i++){
const u=i/18,j=s.joints[i-1],free=ease((u-.04)/.42)
const wake=reduceMotion?0:sin(time*4.3-5.2*u)+.38*sin(time*6.3-7.2*u)
const flick=reduceMotion?0:sin(time*9-7*u)+.37*sin(time*14-11*u)
const bend=(1-tight)*(.38*sin(6*u-.32)+.22*wake*u)
const sweep=bend+free*(j.bend*(.52+.39*u)+slip*tight)
const yaw=limit(sweep,-.83,.83)+u*u*flick*(.04+.092*tight)
const pitch=limit(.085+(1-tight)*(.09+.104*sin(5*u-.5))+.026*u+j.rise*.14+.028*flick*u,.018,.36)
const len=spread*2.56,last=line[i-1],planar=len*cos(pitch)
line.push([last[0]-planar*sin(yaw),last[1]+planar*cos(yaw),last[2]+len*sin(pitch)])
}
return line
}
function spine(s,points,time,spread,sign,k,wind){
if(k===1)return tigerTail(s,points,time,spread,wind)
let prev=points[0],list=[prev],last=prev
for(let i=1;i<=18;i++){
const m=s.joints[i-1],u=i/18
const rest=path(points,u*spread)
const x=rest[0]-prev[0],y=rest[1]-prev[1],z=rest[2]-prev[2]
const wave=reduceMotion?0:sin(time*[4.5,2.5,5.9,2.3][k]-u*[6,3.6,5,3][k]+sign*1.32)
const yaw=m.bend+u*wave*[.42,.45,.37,.26][k]*(1+.24*wind)
const pitch=m.rise+u*wave*[.13,.16,.21,.11][k]
const dy=x*sin(yaw)+y*cos(yaw)
last=[last[0]+x*cos(yaw)-y*sin(yaw),last[1]+dy*cos(pitch)-z*sin(pitch),last[2]+dy*sin(pitch)+z*cos(pitch)]
list.push(last);prev=rest
}
return list
}
function paths(k,wind,t){
if(k===0)return [-1,1].map(d=>[d,[[21,-27,17],[29,-38,19],[40,-36,24],[45,-16,28],[43,6,22],[51,23,20],[49,39+wind*14,28]].map(([x,y,z])=>[d*x,y,z])])
if(k===1)return [[0,[[0,34,18]]]]
if(k===2)return [-1,0,1].map(d=>[d,[[d*10,26,25],[d*14,33,27],[d*21,41,30],[d*30,45,27],[d*35,51,19],[d*34,d?58:69,d?16:19]].map(([x,y,z],i)=>[x*(1-.21*wind),y+i*wind*5.7,z-1.6*i*wind])])
return []
}
const temp=new Map(),colours=new Map()
function rgb(hex){
if(!colours.has(hex)){
const n=parseInt(hex.slice(1),16)
colours.set(hex,(0xff000000|(n>>16)|(n&0xff00)|((n&255)<<16))>>>0)
}
return colours.get(hex)
}
const lamps=new Map()
function lamp(x,y,r,w,c,alpha){
if(!lamps.has(c)){
const cv=deviceIO.surface();cv.width=cv.height=64
const g=context2D(cv)
for(let j=0;j<64;j++)for(let i=0;i<64;i++){
const k=max(0,1-Math.hypot(j-32,i-32)/32)
if(k>0){g.globalAlpha=round(k*k*32)/32;g.fillStyle=c;g.fillRect(i,j,1,1)}
}
lamps.set(c,cv)
}
const s=g.globalAlpha;g.globalAlpha=s*alpha;g.drawImage(lamps.get(c),round(x-r),round(y-w),round(r*2),round(w*2));g.globalAlpha=s
}
function stage(x,y,k,t,v,garage){
const col=traceColors[k],c=['#15ffc2','#ffab3d','#ff3c1b','#3b83ff'][k]
const f=reduceMotion?0:t
const z=garage?1:.36
g.save();g.translate(x,y);g.scale(z,z)
if(garage){
ellipse(0,0,121,88,'#10172dbd')
ellipse(0,0,119,86,col+'14')
ellipse(0,0,116,84,'#0b1224a6')
for(let j=0;j<48;j++){
const a=j*PI/24+f*.18
const p=(r,delta=0)=>[cos(a+delta)*r,sin(a+delta)*r*.73]
shape([p(111),p(119),p(119,.119),p(111,.119)],j%6===0?col+'98':j%3===0?col+'39':'#67839d29')
if(j%6===0){
const q=p(115,.06)
lamp(q[0],q[1],23,16,c,.68)
rect(q[0]-2,q[1]-1,5,2,'#fffee0')
}
}
for(let j=0;j<4;j++){
const a=f*.46+j*PI*.5
for(let b=0;b<12;b++){
const r=108+v*7
rect(r*cos(a+b*.014)-2,.73*r*sin(a+b*.014),5,2,b>8?'#fffdd2':col)
}
}
for(let j=0;j<16;j++){
const h=(.618*j+.44*f)%1,a=j*1.23+.2*f
const x=cos(a)*(93+33*h),y=sin(a)*65-86*h
if(y<-136)continue
g.globalAlpha=(.22+.68*v)*sin(h*PI)
rect(x,y,2,2+j%4,col)
if(v>.55&&j%3===0)rect(x-2,y+1,6,1,'#f4ffed')
}
g.globalAlpha=1
}
g.globalCompositeOperation='lighter'
lamp(0,0,135,108,c,garage?.28+.26*v:.19+.25*v)
for(let j=0;j<3;j++){
const a=f*1.24+j*2*PI/3
lamp(76*cos(a),54*sin(a),46,31,c,.23+.31*v)
}
if(v>.04&&v<1){
const w=70+70*v
for(let j=0;j<56;j++){
const a=j*PI/28,h=w+(j%3)*2
g.globalAlpha=.58*sin(v*PI)
rect(h*cos(a)-2,h*.73*sin(a)-1,j%2?3:6,2,col)
}
}
g.restore()
}
function draw(sprite,skin,x,y,z,a,t,power,c=null,pitch=0){
if(!(skin>=16&&power>.05))return
const k=skin-16,d=c?1:2,n=d*(c?260:216),o=n>>1
const s=c?rigs.get(c):pose(preview,skin,t,a,0,0)
if(!s||s.skin!==skin)return
const dt=reduceMotion?0:t,wind=c?limit(c.v/370,0,1):0
const angle=round(a*18)/18,co=cos(angle),si=sin(angle),cp=cos(pitch),sp=sin(pitch)
const amount=ease((power-.07)/.88)
let tmp=temp.get(d)
if(!tmp){
let cv=deviceIO.surface();cv.width=cv.height=n
const ctx=context2D(cv),im=ctx.createImageData(n,n)
tmp={cv,ctx,im,px:new Uint32Array(im.data.buffer),dep:new Float32Array(n*n)}
temp.set(d,tmp)
}
const {cv,ctx,im,px,dep}=tmp,ref=sprite.depthMap,len=sprite.surface.width,offset=o-sprite.origin
px.fill(0);dep.fill(-1000)
const [C,G]=regalia[k+5],dark='#0b1328',white='#fffce2',ice='#e4ffff',cream='#ffd879',amber='#ff8b20'
function project([u,v,h]){
let q=v*cp+(h-7)*sp,r=7+(h-7)*cp-v*sp-(s.lean||0)*u*.045
let w=u*si+q*co
return [o+d*(u*co-q*si),o+d*(w*.73-r*.683),w*.683+r*.73]
}
function dot(P,r,clr,extra=0,ox=0,oy=0){
const x=round(P[0]+ox*d),y=round(P[1]+oy*d),rad=max(.51,r*d),v=rad*rad
const color=rgb(clr)
for(let j=-floor(rad);j<=rad;j++){
const w=floor(Math.sqrt(v-j*j)+.08),my=y+j,dy=my-offset
if(my<0||my>=n)continue
for(let i=-w;i<=w;i++){
const mx=x+i,dx=mx-offset,idx=mx+my*n
if(mx<0||mx>=n)continue
const depth=P[2]+extra+.21*r
if(dep[idx]>depth||ref&&dx>=0&&dy>=0&&dx<len&&dy<len&&ref[dx+len*dy]>depth+.48)continue
px[idx]=color;dep[idx]=depth
}
}
}
const lights=[]
const yOffset=y
if(k===3){
const fold=limit(round(power*7)/7*1.75,0,1),rise=ease((power-.12)/.57)
const rail=18+19*fold
for(const dir of [-1,1]){
const roundFired=c?.four?.shots?.find(r=>r.side*(c?field.mirror:1)===dir)
const age=roundFired?.time??-1
const recoil=age>=0&&age<.42?7*sin(age*13)*Math.exp(-age*6):0
const shift=reduceMotion?0:limit(-dir*(19*s.joints[10].bend+3*(s.lean||0))-s.joints[9].rise*20+recoil,-10,10)
const y=shift*rise
const p=(u,v,h)=>project([dir*(rail+u),y+v,20+rise*(h+3)])
const beam=(x,y1,y2,h,r,col,dep=0)=>{
for(let j=0,n=Math.ceil(Math.abs(y1-y2)*d*1.38);j<=n;j++)
dot(p(x,y1+(y2-y1)*j/max(n,1),h),r*rise,col,dep)
}
if(rise<.09)continue
for(let side of [-1,1]){
beam(side*3,-10,10,1,3.9,dark)
beam(side*3,-9,9,4,3.2,'#285795')
beam(side*4,-8,8,6,1.7,side===-1?G:cream)
beam(side*5,-4,6,6,1,C,1)
for(let j=-1;j<2;j++)dot(p(side*5,j*4,6.8),1.16*rise,white,2)
}
beam(0,-11,12,4,4.8,dark)
if(age<0){
beam(0,-11,9,7,4,dark)
beam(0,-11,9,8,3.3,'#8cadcc')
beam(-1,-10,8,10,2.1,ice)
beam(0,-12,-10,9,3.4,G,2)
for(let j=0;j<7;j++)dot(p(0,-12-j,9),max(.7,3.4-.43*j)*rise,j<2?'#db3720':'#ff6737',2)
beam(-1,-15,-12,11,1,'#ffecb7',3)
for(let d of [-1,1])beam(3*d,7,11,8,1.9,G,1)
beam(0,10,12,8,2.6,C,2)
}else{
beam(0,-9,10,6,1.4,'#477c9d')
beam(0,-5,8,6,.8,C,1)
beam(0,9,10,6,3,G,1)
if(age<.19)lights.push([p(0,-16,9),cream,13])
}
const muzzle=p(0,-17,9)
if(c){
c.rackPort??={}
c.rackPort[dir]=[x+(muzzle[0]-o)*z/d,yOffset+(muzzle[1]-o)*z/d]
}
}
}
for(const [dir,points] of paths(k,wind,t)){
const spine3=spine(s,points,dt,amount,dir,k,wind)
if(k===1&&c&&sp>0)for(const point of spine3)
point[2]+=(point[1]-spine3[0][1])*sp/cp
const pts=spine3.map(project)
const scale=min(1,2.8*amount),wt=k===0?6:k===1?7:k===2?10:7
for(let j=1;j<pts.length;j++){
const A=pts[j-1],B=pts[j],vx=B[0]-A[0],vy=B[1]-A[1],ss=max(.0001,vx*vx+vy*vy)
const gap=wt*d
for(let Y=max(0,floor(min(A[1],B[1])-gap));Y<=min(n-1,max(A[1],B[1])+gap);Y++)
for(let X=max(0,floor(min(A[0],B[0])-gap));X<=min(n-1,max(A[0],B[0])+gap);X++){
const f=limit(((X-A[0])*vx+(Y-A[1])*vy)/ss,0,1)
const dx=(X-A[0]-vx*f)/d,dy=(Y-A[1]-vy*f)/d
const q=(j-1+f)/18,fin=Math.max(0,(q-.47)/.53),spear=Math.sin(fin*Math.PI)
const r=scale*(k===0?1.89-1.23*q+2.15*max(0,1-Math.abs(q-.91)*12):
k===1?4.54-q*2.02+.56*max(0,1-Math.abs(q-.85)*9):
k===2?2.8-q*2.45+(dir?4.35:5.92)*spear:
5.54-1.48*q+max(0,1-Math.abs(q-.86)*7)*1.8)
const rr=dx*dx+dy*dy
if(rr>(r+.6)**2)continue
const idx=Y*n+X,ix=X-offset,iy=Y-offset,h=Math.sqrt(max(0,r*r-rr))
const depth=A[2]+(B[2]-A[2])*f+h-rr*1.25
if(dep[idx]>=depth||ref&&ix>=0&&iy>=0&&ix<len&&iy<len&&ref[ix+len*iy]>depth+rr*1.25+.4)continue
let color=k===0?"#15aa94":k===2?"#941537":dark
if(rr<r*r){
const v=Math.sqrt(rr)/max(.01,r),l=(.56*h-.55*dx-.76*dy)/r
if(k===0){
const finial=q<.11||q>.78&&q<.823
color=finial?(v>.59?'#dd721a':cream):v<.49?ice:v<.8?'#4bffdc':'#0ecebb'
if(q>.84&&q<.96&&v>.68)color=cream
}else if(k===1){
const band=(q*4.6+v*.19+.1)%1
const black=band<.35||q>.87
color=black?l>.98?'#8994b8':l>.61?'#343d59':l>.04?'#1f2a45':'#0c1427':
l>.7?'#ffffff':l>.24?'#e7ecff':l>-.22?'#98abc6':'#536483'
if(q<.055||q>.91&&q<.944||band<.039)color=l>.6?cream:l>.01?G:'#8c431d'
}else if(k===2){
const edge=fin>.02&&((fin*6.4+v*.9)%1>.79)
color=v<.17?'#fffde2':v<.38?'#ffdf52':edge?'#ac1631':v<.8?'#ff7417':'#ef2526'
if(q>.7&&q<.85&&v<.64)color=v<.27?'#fffdeb':v<.53?'#ffc445':'#d71729'
}else{
const band=(q*10+v*.27)%1
color=band<.14?(l>.4?cream:G):band<.28?dark:v<.21?C:l>.6?'#5297e8':l>.12?'#254c98':'#131d48'
}
}
px[idx]=rgb(color);dep[idx]=depth
}
if(j%4===0&&k===0)lights.push([B,C,5])
if(k===2&&j%5===0)lights.push([B,'#ff8522',5])
}
const tip=pts[18],end=spine3[18]
if(k===1){dot(tip,1.1*amount,'#fff6cc',2)}
if(k!==1&&k!==3)lights.push([tip,C,k===2?4:3])
}
ctx.putImageData(im,0,0)
g.save()
for(const [P,c,r] of lights){
const i=round(P[0]),j=round(P[1])
if(!px[i+n*j])continue
const X=x+(P[0]-o)*z/d,Y=y+(P[1]-o)*z/d
lamp(X,Y,3.15*r*z,3*r*z,c,.66)
}
if(k===0||k===2)for(const [point,col,r] of lights){
const X=x+(point[0]-o)*z/d,Y=y+(point[1]-o)*z/d
if(!px[round(point[0])+n*round(point[1])])continue
const f=(dt*2.3+point[0]*.01)%1
g.globalAlpha=.68*(1-f)
rect(X+f*8*sin(point[1]),Y-10*f,z,z*1.2,k===0?ice:cream)
}
g.globalAlpha=1
g.imageSmoothingEnabled=false
g.drawImage(cv,round(x-o*z/d),round(y-o*z/d),round(n*z/d),round(n*z/d))
g.restore()
}
return {draw,advance,pose,spine,stage}
})()
let testSkin=-1,testReturn=null
function testSeries(i){
testReturn={selected,course,pitSky,inspectFrom}
const deploy=showKit&&i>=16
testSkin=i;selected=showBase[i];course=(i===17||i===19)?3:1;pitSky=0;practiceStart()
if(deploy)field.deployAt=.67
}
function returnSeries(){
const i=testSkin,back=testReturn
testSkin=-1;testReturn=null
if(back){selected=back.selected;course=back.course;pitSky=back.pitSky}
wardrobe(i,false,back?.inspectFrom||'garage')
}
function modelStage(i,gun,y,a,t,level=0){
turntable(y,a)
if(gun||i>=16){
beastRig.stage(180,y,gun?i:i-16,t,level,true)
for(let j=0;j<64;j++){
const b=j*PI/32
const c=j%8===0?'#ffe3a1':j%2?'#806333':'#c6a064'
rect(177+126*cos(b),y+92*sin(b),6,2,c)
}
}
if(gun){
const phase=t*[1.99,2.62,2.29,1.63][i]+i*.72
const lift=reduceMotion?0:[9,6,10,6.5][i]*sin(phase)+1.25*sin(phase*2+.27)
const sway=reduceMotion?0:[4,2.5,3,1.6][i]*cos(phase)
const bank=reduceMotion?0:[.063,.043,.082,.029][i]*sin(phase+.92)
g.save()
if(screenId==='wardrobe'){g.beginPath();g.rect(5,70,350,268);g.clip()}
g.translate(180+sway,y-19-lift);g.rotate(bank)
if(screenId==='wardrobe'&&!reduceMotion)exhibitPose=relicPose(i)
try{weaponRig.display(i+36,0,0,a,0)}finally{exhibitPose=null}
g.restore()
return
}
if(i===17)y+=16*level*max(0,-cos(a))**4
const base=showBase[i],z=i>=16?2.48-.47*level:2.31
if(i<11)wheelContact(base,180,y,z,a)
else{
const b=round((a%(2*PI))*18)/18
for(const [x,v,w,r] of customAxles[i-11])for(const d of [-1,1]){
const u=180+z*(x*d*cos(b)-v*sin(b)),q=y+.73*z*(x*d*sin(b)+v*cos(b))
ellipse(u,q,round(w*1.55),round(r*.71),'#030919ad')
ellipse(u,q,round(w*.96),round(r*.38),'#030919c9')
}
}
const p=motorPool.sprite(base,a%(2*PI),0,0,0,0,round(7*level),level>0,i>=16?0:min(1,level*2),0,false,2,true,true,i)
const w=round(p.origin*z/2)
g.drawImage(p.surface,180-w,y-w,2*w,2*w)
if(i>=16){
g.save();g.beginPath();g.rect(6,69,348,285);g.clip()
beastRig.draw(p,i,180,y,w*2/p.origin,a,t,level)
g.restore()
}
}
function wardrobeUI(t){
const i=focusItem,gun=showcase===1,bag=gun?book.relicKit:book.fleet,slot=gun?'guardGun':'paintKit',own=bag.includes(i),current=book[slot]===i
const tier=gun?5:visualGrade(fleetGrade(i)),limited=tier===5,c=tierShade(tier)
const group=gun?[0,1,2,3]:paintFleet.map((_,j)=>j).filter(j=>visualGrade(fleetGrade(j))===tier)
pageTop(itemName(i,gun),gradeTags[tier],()=>transition(()=>inspectFrom==='garage'?showPage('garage'):vault()))
modelStage(i,gun,216,angleShow,t,form)
if(limited&&!gun&&(pairDemo||book.guardGun===i-16))floatingGun(i+20,297,162+sin(t*3)*4,.2,1.04,-1,true)
handleSpin(t)
if(limited&&!gun&&showKit)captionAt(fourSkills[i-16].trait,180,349,14,'#e1f4ff')
else captionAt(gun&&!reduceMotion?'轻触展开  ·  左右滑动旋转':'左右滑动旋转',180,350,13,dimUI)
pad(15,371,330,199,'#1e2c44','#3e5470')
captionAt(gun?guardianText[i]:limited&&showKit?'666   /   '+fourSkills[i-16].part:i>=11?seriesNotes[i-11]:'竞速涂装  ·  性能不变',180,396,16,ivoryMenu)
if(limited){
paneButton(25,419,151,35,gun?'查看配套赛车':'查看配套武器',()=>wardrobe(gun?16+i:i-16,!gun,inspectFrom),c,false,14)
paneButton(184,419,151,35,'预览揭幕',()=>demoReveal(i,gun),c,false,14)
}else captionAt('竞速扭蛋  ·  仅改变外观',180,436,14,dimUI)
const w=min(80,318/group.length)
group.forEach((n,j)=>{
const x=180+(j-group.length/2)*w+2
exhibitTile(n,gun,x,465,w-4,91,c,n===i,bag.includes(n),t)
bind(x,465,w-4,91,()=>{focusItem=n;angleShow=2.32;velocity=0;showKit=false;form=0},itemName(n,gun))
})
if(limited&&!gun&&book.guardGun!==i-16)paneButton(52,576,256,39,pairDemo?'关闭配套预览':book.guardGun===i-16?'已配套 · '+guardianGuns[i-16]:'预览配套 · '+guardianGuns[i-16],()=>pairDemo=!pairDemo,c,pairDemo);else captionAt(limited&&!gun&&book.guardGun===i-16?'配套 · '+guardianGuns[i-16]:own?(current?'当前已装备':'已收藏'):'尚未收藏',180,595,14,own?c:dimUI)
if(!gun){
paneButton(15,628,95,58,showKit?'恢复原型':'666 变形',()=>{showKit=!showKit;formStart=t;play(120,showKit?670:70,.3,.08)},skyUI,false,14)
paneButton(116,628,87,58,'去试车',()=>transition(()=>testSeries(i)),skyUI,false,15)
}
paneButton(gun?15:209,628,gun?330:136,58,own?(current?'卸下':'装备'+itemName(i,gun)):'前往'+(limited?'限定':'竞速')+'扭蛋',()=>{
if(!own){poolTab=limited?2:1;return vault()}
book[slot]=current?-1:i;saveGame();play(467,932,.19)
},c,true,gun?18:15)
}
function seasonTracks(car,X,Y){
const k=car.paintKit-16,tr=car.trail
if(!(k>=0&&k<4)||car.v<18||tr.length<2)return
const [dx,dy]=customAxles[car.paintKit-11].at(-1),ink=traceColors[k],step=[19,14,17,20][k]
const hi=['#d3fff1','#ffffff','#ffe771','#98ffff'][k]
g.save()
for(let j=1;j<tr.length;j++){
const a=tr[j-1],b=tr[j],s0=a.s+22-dy,s1=b.s+22-dy
if(!a.ground||!b.ground||s1<=s0||s1-s0>56||Y(s1)>740||Y(s0)<-45)continue
for(const d of [-1,1]){
const u=j/tr.length
g.globalAlpha=u*.55
seg(X(s0,a.l+d*dx)-3,Y(s0),X(s1,b.l+d*dx)-3,Y(s1),'#0c1626',7)
g.globalAlpha=u*.77
seg(X(s0,a.l+d*dx)-1,Y(s0),X(s1,b.l+d*dx)-1,Y(s1),ink,3)
g.globalAlpha=min(1,1.7*u)
for(let s=Math.ceil(s0/step)*step;s<s1;s+=step){
const x=X(s,a.l+(b.l-a.l)*(s-s0)/(s1-s0)+d*dx),y=Y(s)
const line=(m,n,p,q,c=hi)=>seg(x+d*m-1,y+n,x+d*p-1,y+q,c,2)
if(k===0){line(1,-9,-5,1);line(-5,1,4,-1);line(4,-1,-1,9);line(1,4,7,0,ink)}
if(k===1)for(let h=-1;h<=1;h++)line(h*3+4,-4,h*3-2,3,h===0?hi:ink)
if(k===2){line(0,7,6,-4);line(-1,7,-4,-1,ink);line(4,-1,7,-8,ink)}
if(k===3){for(let f of [-1,1]){line(0,-8,f*5,-4);line(f*5,-4,f*5,4,ink);line(f*5,4,0,8)}}
}
}
}
g.restore()
}
const animalSeals=[
[
'..........g....',
'.........gg...g',
'.........gw..gg',
'........gggggg.',
'.....c..wg.....',
'....cc.mmgg..c.',
'...cgmcm.mg.ccc',
'..ccgmccmccccc.',
'.ccmgmmwwccm...',
'gcmcmcccmwwcccg',
'ggmm....ccmmmm.',
'ggm..ee..mccwg.',
'cm..ggyee.mkcc.',
'mccmm..ggmcm..w',
'wggccmmmmcmcc..',
'g..ggccggccmgcc',
'ccmmggg...cm.g.',
'mccw...ww..m..g',
'...w...w...m...',
'cggccccc..m....',
'cmcmgmgc.......',
'cm..gc.........',
'g...g..........'
],[
'...............',
'.........wwww..',
'........wwmmww.',
'...wwwwwwmkkmw.',
'..wkkwkkwwkkmw.',
'wwwwkkkwwwwwmw.',
'kwwwwwkkwkkww..',
'kkkwwwwkkwkkw..',
'wwwwwkkwwwkkww.',
'kwggwwwmmmmwww.',
'wwmgg...mmkkww.',
'wmm..ee..wwwkkw',
'wwmm.yyee.mww..',
'wwwmwwmmwwwkkww',
'gggwwwwwwwkkww.',
'ggmwwkwwkkwww..',
'mwwwkwkwwwwkkw.',
'wwwwwwwwmwwww..',
'km...ww..mww...',
'...ww.w...m....',
'wwwww.....m....',
'mmw............'
],[
'gg.............',
'ggg..g.........',
'wgg.ggg........',
'cggggg....gg..g',
'ccwgg..c.ggc.gg',
'wccgg.ccggc.ggc',
'wwccggcggccggcc',
'gwcccccgcccgcmm',
'ggwcccwwggcccm.',
'cggwwwgggcccmm.',
'ccgggggcccmm..g',
'gcmm..mmmm.ccgc',
'ggc.ee...cggcc.',
'wggm.yyeccccc..',
'gwggcccmcmm..g.',
'ggmmmccmm.ccgc.',
'ggm..mccgggcc..',
'gm.c..mmcccm...',
'g.ccc..mcm.....',
'..ccg..m.......',
'...g...........'
],[
'gg.............',
'wwggg..........',
'ccwwggg........',
'cccmggwwg......',
'ccmmwgccwwg....',
'mmmmwgcccwwg...',
'wwwwwgccccwg...',
'ggggggccccwwg..',
'mmmmmmgcccmmg..',
'ccwwcmmggggggg.',
'cccccmwwwmccwg.',
'ggggcccmwwwccg.',
'mmmmgggggmwmmg.',
'ccmm.....ggmgg.',
'wwwmeee..mmgcm.',
'mccwwyyemmgccg.',
'ccmggggggmmcwg.',
'ggggmmccmmwwg..',
'wmmmmmmmmwgg...',
'wwwwwwgggg.....',
'mmmmgggg.......',
'gggg...........'
]]
function animalSeal(k,x,y,z,open,age){
const lines=animalSeals[k],palette={g:'#ffbe51',w:'#fff5cf',m:['#117174','#869aad','#a02838','#285794'][k],c:traceColors[k],k:'#1c1b2e',e:age>.6?'#ffffff':'#2b2330',y:age>.6?'#ffca41':'#2b2330'}
for(const pass of [0,1])for(const d of [-1,1]){
g.save();g.translate(round(x+d*open),round(y));g.scale(d,1)
lines.forEach((row,j)=>{
for(let i=0;i<row.length;i++){
const code=row[i]
if(code==='.')continue
const u=(i-.5)*z,v=(j-lines.length/2)*z
if(!pass)rect(u-2,v-2,z+4,z+4,'#091126')
else rect(u,v,z,z,palette[code])
}
})
g.restore()
}
}
function demoReveal(id,gun){
const back=inspectFrom
openMachine({r:2,pool:2,sample:true})
prize.preview=back;prize.results=[{id,gun,tier:5}]
prize.plan={peak:4,cues:[],markers:[crackAt],end:crackAt+.5}
lootTime=uiTime;prize.advanced=crackAt
}
function fourScene(t,a){
const list=prize.results,span=reduceMotion?.78:3.15,age=a-crackAt,j=floor(age/span),isPreview=!!prize.preview
if(prize.skipCeremony||j>=list.length){
if(!isPreview){crank.last=crank.wall=a;return false}
const {id,gun}=list[0]
pageTop('四象巡游','预览',()=>wardrobe(id,gun,prize.preview))
modelStage(id,gun,260,2.32+.13*sin(t),t)
titleAt(itemName(id,gun),180,433,26,ivoryMenu,traceColors[gun?id:id-16])
captionAt('揭幕预览  ·  不消耗扭蛋币',180,487,15,dimUI)
paneButton(16,566,158,50,'再看一次',()=>demoReveal(id,gun),skyUI,false)
paneButton(186,566,158,50,'返回详情',()=>wardrobe(id,gun,prize.preview),tierShade(5))
return true
}
const {id,gun}=list[j],k=gun?id:id-16,c=traceColors[k],leaves=['东','西','南','北'],dt=reduceMotion?2.8:age-j*span
const reveal=limit((dt-1.16)/.56,0,1),light=limit((dt-.62)/.31,0,1)
const hit=dt<.62?0:dt<1.16?1:2
if(prize.sealBeat!==3*j+hit){
prize.sealBeat=3*j+hit
if(hit===0)play(170,44,.46,.1)
if(hit===1){play(360+60*k,1250,.21,.047);buzz(12)}
if(hit===2){play(180,40,.53,.103);play(660,1320,.39,.058);buzz(24)}
}
buttons=[]
rect(0,0,360,720,'#080f20')
for(let i=0;i<34;i++){
const y=36+i*18
rect(0,y,360,18,c+['05','08','0a','0f','16','1c','21','25','28'][min(8,floor((17-Math.abs(i-16))/2))])
}
for(let i=0;i<40;i++){
const h=(i*.618+t*.26)%1,x=12+(i*137)%332
rect(x,570-463*h,2,2+5*h,i%3?c:'#ffdfa5')
}
const xx=180,yy=299
if(reveal<1){
const rad=round(118*min(1,.36+dt*1.65)+reveal*50)
ellipse(xx,yy,rad+4,rad+4,c+'32')
ellipse(xx,yy,rad,rad,c)
ellipse(xx,yy,rad-4,rad-4,'#10172b')
for(let j=0;j<94;j++){
const b=j*PI/47+t*.57,h=rad+11+(j%6===0?7:0)
rect(xx+h*cos(b),yy+h*sin(b),j%6===0?4:2,3,j%6===0?'#ffe695':c)
}
g.save()
g.beginPath();g.rect(0,yy-123,360,246*limit(dt*2.5,0,1));g.clip()
animalSeal(k,xx,yy,8,reveal*reveal*326,dt)
g.restore()
if(light>0&&dt<1.16)for(const d of [-1,1]){
const len=round(88*(1-light)+12)
rect(xx+d*40-(d<0?len:0),yy+[8,16,24,40][k],len,2,'#fffdda')
}
}else{
modelStage(id,gun,315,2.32+.92*(1-limit((dt-1.72)/.84,0,1))**3,t)
}
if(dt>1.16&&dt<2.2){
const p=limit((dt-1.16)/1.04,0,1)
for(let n=0;n<33;n++){
const ang=n*2.4,l=45+(n*53%130+90)*p,w=l+48*(1-p)
seg(180+cos(ang)*l,yy+sin(ang)*l,180+cos(ang)*w,yy+sin(ang)*w,n%4?c:'#ffeca1',2)
}
if(p<.57){
const r=round(60*(1-Math.abs(p-.27)*3.15))
if(r>0){rect(180-r,63,r*2,518,c+'70');rect(180-r*.46,63,r*.92,518,'#fffccc')}
}
}
fourLettering('四象巡游',168,92,18,'right');limitedBadge(180,79,67,26,true,14)
giltLine(88,114,184,t)
titleAt(reveal===1?itemName(id,gun):leaves[k]+'  ·  '+paintFleet[16+k],180,502,30,ivoryMenu,c)
captionAt(reveal===1?(gun?guardianText[k]:seriesNotes[id-11]):'第 '+(j+1)+' / '+list.length+' 件',180,548,15,c)
paneButton(115,637,130,41,'跳过',()=>{
prize.skipCeremony=true;prize.advanced+=max(0,prize.plan.end+.2-a);buttons=[];uiPrev=null
},c,false)
return true
}
const limitedGold='#ebc780'
function metalGold(x,y,u,v){
const grad=g.createLinearGradient(x,y,u,v)
for(const [p,c] of [[0,'#9b702e'],[.22,'#e7c783'],[.39,'#fff0bb'],[.61,'#c19749'],[.84,'#f4da95'],[1,'#926329']])grad.addColorStop(p,c)
return grad
}
function giltLine(x,y,w,t,h=2){
g.save()
g.fillStyle='#07080b';g.fillRect(x,y,w,h)
g.fillStyle=metalGold(x,y,x+w,y);g.fillRect(x,y,w,h*.55)
g.restore()
}
function limitedBadge(x,y,w,h,active=true,size=13){
g.save();g.translate(round(x),round(y))
const r=min(6,h*.21)
bevel(0,1,w,h,r,'#060609')
bevel(0,0,w,h,r,active?metalGold(0,0,w,h):'#99733c')
bevel(1.3,1.3,w-2.6,h-2.6,r-.7,'#090a0d')
const face=g.createLinearGradient(0,0,0,h)
face.addColorStop(0,active?'#473923':'#262529');face.addColorStop(.56,'#171617');face.addColorStop(1,'#0b0b0d')
bevel(2.3,2.3,w-4.6,h-4.6,r-1,face)
if(active&&h>=28){
const a=w/2
shape([[a-7,h-4],[a+7,h-4],[a,h-1]],'#ffdf94')
for(let side of [-1,1])rect(a+side*(w/2-7)-1,h/2-1,2,2,'#efcb83')
}
const gap=size*.85,center=w/2
g.translate(center-size-gap*.65,h/2)
g.save();g.translate(gap*.44,0);g.rotate(-.26)
const a=size*.37
bevel(-a,-a,a*2,a*2,a*.32,metalGold(-a,-a,a,a))
g.fillStyle='#100e0b'
for(let d=-1;d<=1;d++)g.fillRect((d*.52-.15)*a,(d*.52-.15)*a,.3*a,.3*a)
g.restore()
g.font='900 '+size+'px "PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif'
g.textBaseline='middle';g.textAlign='left'
g.fillStyle=active?'#ffe6a2':'#d2b375';g.fillText('限定',gap*1.24,0)
g.restore()
}
function fourLettering(str,x,y,size,align='center'){
if(typeof str!=='string')return false
if(str!=='四象巡游'&&!['青龙','白虎','朱雀','玄武','沧龙戟','裂金爪','焚天羽','玄冥印'].some(s=>str===s||str.endsWith('  ·  '+s)||str.startsWith(s+' ')))return false
const large=size>=18,h=large?size+2:size+1
g.save()
g.translate(round(x),round(y))
g.font='900 '+h+'px "PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif'
g.textBaseline='middle';g.textAlign='left';g.lineJoin='bevel'
const w=g.measureText(str).width
g.translate(align==='center'?-w/2:align==='right'?-w:0,0)
g.lineWidth=h*.17;g.strokeStyle='#070709';g.strokeText(str,0,large?1.6:.75)
g.fillStyle='#714b1d';g.fillText(str,0,large?2:.85)
const grad=g.createLinearGradient(0,-h*.43,0,h*.48)
for(const [p,c] of [[0,'#fff3c8'],[.25,'#f4d58f'],[.47,'#ffebad'],[.51,large?'#c19447':'#dbb062'],[.86,'#e8bd6c'],[1,'#ffe5a0']])grad.addColorStop(p,c)
g.fillStyle=grad;g.fillText(str,0,0)
if(!reduceMotion){
const p=((uiTime*.24)%1)*2.8-.5
if(p<1.35){
const glaze=g.createLinearGradient(p*w-h*.39,0,p*w+h*.39,h*.29)
for(const [u,c] of [[0,'#fff6cf00'],[.38,'#fff1bf42'],[.54,'#fff9e3df'],[.68,'#fff3c876'],[1,'#fff6cf00']])glaze.addColorStop(u,c)
g.fillStyle=glaze;g.fillText(str,0,0)
}
}
g.restore()
return true
}
const fourSkills=[
{name:'青龙',part:'龙吟飞骰',trait:'全息骰高速旋转，首点越大加速越强',brief:'首个读数决定增压'},
{name:'白虎',part:'白虎连扑',trait:'自动追踪前车，扑中后连续起跳',brief:'逐辆追踪，腾空连扑'},
{name:'朱雀',part:'焚羽极速',trait:'回收时全力喷射，短时峰值最高',brief:'回收后爆发极速'},
{name:'玄武',part:'玄甲双卫',trait:'左右各一枚导弹，最多击飞两辆前车',brief:'双轨锁定两辆前车'}
]
function currentKit(){
const m=field.hero.mod
return fourSkills[m?.kit-3]||models[edition]
}
function spiritHint(h,m,sub){
const k=m.kit-3,a=h.four,skill=fourSkills[k]
let title=skill.part+' · '+m.points+' 点'
if(m.phase==='lock')return ['666 · '+skill.part,skill.brief]
if(m.held&&m.phase==='burn')return [skill.part,'待出弯释放']
if(k===0){
if(m.omen){title='龙吟飞骰 · '+m.omen+' 点';sub=['低档增压','低档增压','中档增压','中档增压','强力增压','满点增压'][m.omen-1]+'  /  '+m.points+' 能量'}
else sub='全息骰高速旋转'
}else if(k===1&&a?.used){title=a.bounces?'白虎连扑 × '+a.bounces:'白虎起扑';sub=a.victim!=null?'追踪前车':a.done?'连扑结束':'寻找下一辆'}
else if(k===3&&a?.used){
const n=a.shots.length
title=a.hits?'玄甲双卫 · 命中 '+a.hits:'玄甲双卫'
if(a.shots.some(o=>o.state==='lock'))sub='锁定 '+n+' 辆前车'
else if(a.shots.some(o=>o.state==='flight'))sub='导弹追踪中'
else if(!a.hits)sub='目标已脱离'
else sub='本次齐射结束'
}else if(m.fire){sub=k===2&&a?.burn<1.52?'极速喷射':k===1&&a?.used?'落地增压':'持续推进'}
return [title,sub]
}
function fourAudio(c){
const a=c.four
if(!a)return
if(a.k===0&&c.mod.omen&&!a.sound){a.sound=1;play(510,920+c.mod.omen*88,.19,.039);buzz(8)}
if(a.k===2&&a.burn>0&&!a.sound){a.sound=1;airFx(345,3450,.67,.055);play(152,600,.42,.043)}
if(a.k===1&&a.takeoff&&a.sound!==a.takeoff){a.sound=a.takeoff;airFx(2300,190,.36,.065);play(162,55,.24,.061,'square');buzz(12)}
for(const r of a.shots){
if(r.audio===r.state)continue
r.audio=r.state
if(r.state==='lock')play(1070,1230,.082,.014)
if(r.state==='flight'){airFx(240,3100,.25,.047);play(220,850,.21,.036)}
if(r.state==='hit'){play(165,37,.24,.065,'square');airFx(1280,88,.24,.048);buzz(12)}
}
}
function showFourAction(f,batch,t){
const h=f.hero,a=h.four
if(!a)return
const src=batch.find(v=>v.c===h)
if(!src)return
const x=src.x,y=src.y-h.z-h.bob,theta=src.angle
const find=id=>batch.find(v=>v.c.id===id)
const bracket=(o,c,size)=>{
const Y=o.y-o.c.z-10
for(let d of [-1,1])for(let e of [-1,1]){
const X=o.x+size*d,Z=Y+size*e
seg(X,Z,X-d*9,Z,'#181c36',3);seg(X,Z,X,Z-e*9,'#181c36',3)
seg(X,Z,X-d*8,Z,c,2);seg(X,Z,X,Z-e*8,c,2)
}
}
g.save()
if(a.k===1){
const prey=find(a.victim)
if(prey)bracket(prey,'#ffca4f',32)
if(h.z&&a.used&&!reduceMotion){
for(let d of [-1,1])for(let j=-1;j<2;j++){
let u=x+d*(20+j*5),v=y+5
for(let k=1;k<=6;k++){
const q=u-sin(theta)*6+d*1.7,r=v+6
seg(u,v,q,r,k<3?'#fff6ed':k<5?'#ffb745':'#ffc3526e',k<4?2:1);u=q;v=r
}
}
}
const dt=a.age-a.mark
if(dt>=0&&dt<.32){
const o=find(a.passed.at(-1))
if(o){
const u=dt/.32
g.globalAlpha=1-u
for(let j=-1;j<=1;j++){
const p=o.x+j*10,q=o.y-15+j*3,r=20+13*u
seg(p-r,q+r,p+r,q-r,'#ff851b',4);seg(p-r,q+r,p+r,q-r,'#fff9de',2)
}
}
}
}else if(a.k===3){
for(const shot of a.shots){
const o=find(shot.id)
if(!o||shot.state==='miss')continue
const U=o.x,V=o.y-o.c.z-12,side=shot.side*f.mirror
const [u,v]=h.rackPort?.[side]||[x+side*37,y-32]
if(shot.state==='lock'||shot.state==='flight'){
bracket(o,shot.state==='lock'?'#ffcd62':'#ff603a',31+max(0,-shot.time*45))
if(shot.state==='lock')continue
const progress=limit(shot.time/shot.flight,0,1)
const point=w=>[u+w*(U-u)+side*25*sin(w*PI),v+w*(V-v)-34*sin(w*PI)]
const [p,q]=point(progress),[b,c]=point(progress-.02)
for(let j=1;j<12;j++){
const w=progress-.026*j
if(w<0)break
const [dx,dy]=point(w)
ellipse(dx,dy,3,3,j<4?'#ff8e22':j<8?'#abe4fcc4':'#cee8ff68')
rect(dx-1,dy-1,3,3,j<4?'#fff393':'#ecffff')
}
g.save();g.translate(p,q);g.rotate(Math.atan2(p-b,c-q))
shape([[-5,8],[-4,-6],[0,-12],[4,-6],[5,8],[0,6]],'#10172a')
rect(-3,-5,6,11,'#91aeca');rect(-2,-4,3,9,'#ffffff')
shape([[-3,-4],[0,-11],[3,-4]],'#ff4e27');rect(-3,2,6,2,'#f8bd48')
rect(-2,7,4,7,'#ff7a18');rect(-1,7,2,5,'#fffabe');g.restore()
}else if(shot.state==='hit'){
const v=(shot.time-shot.flight)/.35
if(v>=1)continue
g.globalAlpha=1-v
for(let j=0;j<16;j++){
const b=j*PI/8,r=(16+32*v)*(1+.19*(j%3))
seg(U+cos(b)*r,V+sin(b)*r,U+cos(b)*(r+9),V+sin(b)*(r+9),j%2?'#ffc137':'#fff3bb',3)
}
if(v<.27&&!reduceMotion)ellipse(U,V,19,16,'#fff9c7aa')
g.globalAlpha=1
}
}
}else if(a.k===2&&a.burn>0&&a.burn<1.52&&!h.mod.held){
g.translate(x,y);g.rotate(theta)
for(const d of [-1,1])for(let j=0;j<3;j++){
const u=d*(18+9*j),q=reduceMotion?0:sin(t*24+j)*8
shape([[u,6+j*5],[u+d*8,22],[u+d*15,81-j*16+q],[u+d,37]],'#ff5814cc')
shape([[u+d*3,15],[u+d*6,23],[u+d*12,63-j*13+q],[u+d*2,32]],'#ffec73')
}
}else if(a.k===0&&h.mod.phase==='roll'){
for(let j=0;j<10;j++){
const b=(reduceMotion?0:t*5)+j*PI/5,r=44+4*sin(j*3)
seg(x+cos(b)*r,y-12+sin(b)*33,x+cos(b+.15)*r,y-12+sin(b+.15)*33,j%2?'#ffde75':'#5bffcc',2)
}
}
g.restore()
}
function showWindDie(ghost){
const [x,y]=point(ghost.p)
if(reduceMotion)return
for(let j=0;j<3;j++){
const b=now*12+2*PI*j/3
for(let q=0;q<8;q++){
const a=b+.125*q
seg(x+26*cos(a),y+21*sin(a),x+26*cos(a+.12),y+21*sin(a+.12),q<3?'#2ef9daa0':q<6?'#67ffe0':'#fff7b8',q<6?1:2)
}
}
}
const motorPool=(()=>{
let size=110,origin=55
const racingViews=new Map(),displayViews=new Map(),helmets=new Map()
const ink='#131322',rubber='#2c2a3d',metal='#b2b7b8',white='#fffbdd',shadow='#515067'
const colors=[
['#fff48b','#ffca26','#f69812','#cc5019','#84272a'],
['#8ffff8','#22d6df','#1198b7','#265886','#162853'],
['#ffcf95','#ff6242','#d83929','#a72934','#58162a'],
['#e5cdff','#ae85fc','#8158de','#5d3f99','#2c245d'],
['#ffffff','#ecf4fb','#bdcadb','#818da3','#383660'],
['#ecff9a','#aadb35','#73ad3f','#447938','#1c4136'],
['#ffdcd6','#ff90a7','#f65484','#c63769','#79224b']]
const signal=['#ffad73','#ff472d','#df2422','#9b1931','#55142c']
const cobalt=['#8beaff','#3582fa','#244ac6','#1c3388','#172057']
const liveries=[signal,colors[1],colors[0],colors[3],colors[4],colors[5],cobalt]
const graphite=['#95a7bd','#525b76','#31384e','#1c2237','#131427']
const drivers=[colors[0],graphite,cobalt,colors[4],signal,graphite,colors[4]]
const trims=[white,ink,ink,white,cobalt[2],ink,'#ffd336']
const numbers=['111101101101111','010110010010111','111001111100111','111001111001111','101101111001001','111100111001111','111100111101111','111001010010010']
function color(hex){let n=parseInt(hex.slice(1),16);return (0xff000000|n>>16|(n&0xff00)|((n&255)<<16))>>>0}
function sheet(n){let a=deviceIO.surface();a.width=a.height=n;return a}
function chassis(id,step=0,extension=0,lift=0,skin=-1){
const pts=[],faces=[],[rim,paint,red,shade,low]=skin<0?liveries[id]:['#fffbd6',fleetTints[skin],skin>=16?['#148a78','#5382bb','#b63122','#285886'][skin-16]:'#35435f','#294054','#182439']
const trim=trims[id],sprint=id===0||id===3||id===6,buggy=id===2||id===5
const pipes=[9,11,7,14,8,12,6][id],tail=[35,34,35,34,36,35,36][id]
const exhaust=[pipes,tail,7.5]
let jets=null,hardware=0
const face=(c,...p)=>{faces.push([color(c),pts.length,p.length,hardware]);pts.push(...p)}
function box(x,y,z,w,l,h,c,d=ink,r=d){
const a=x+w,b=y+l,t=z+h
face(d,[x,y,z],[x,b,z],[x,b,t],[x,y,t]);face(d,[a,y,z],[a,b,z],[a,b,t],[a,y,t])
face(r,[a,b,z],[x,b,z],[x,b,t],[a,b,t]);face(d,[x,y,z],[a,y,z],[a,y,t],[x,y,t])
face(c,[x,y,t],[a,y,t],[a,b,t],[x,b,t])
}
function tyre(x,y,w,r){
const big=r>10, tau=PI*2,N=big?24:16
const point=(a,b,radius=r)=>[x+a,y+radius*sin(b),r+radius*cos(b)]
const hi='#626e82',tread='#343d52',slate='#242a3d',core='#101326'
for(let i=0;i<N;i++){
const a=i*tau/N,b=(i+1)*tau/N,L=cos(a)*.84-sin(a)*.3
const top=L>.86?'#515d73':L>.43?'#414b62':L>.04?tread:L>-.62?slate:'#191d30'
for(const d of [-1,1]){
const v=w*.5*d
hardware=0
face(core,[x+v,y,r],point(v,a,r-1),point(v,b,r-1))
hardware=8
face(L>.58?'#8797ab':L>0?hi:tread,point(v,a,r-1),point(v,b,r-1),point(v-d*1.6,b),point(v-d*1.6,a))
face(top,point(0,a),point(v-d*1.6,a),point(v-d*1.6,b),point(0,b))
hardware=0
function ring(outer,inner,offset,clr){
const u=v+offset*d
face(clr,point(u,a,outer*r),point(u,b,outer*r),point(u,b,inner*r),point(u,a,inner*r))
}
ring(.83,.70,.2,L>.28?tread:slate)
ring(.69,.57,.4,skin>=11?regalia[skin-11][1]:L>.52?'#c8d6e0':L>-.38?'#8190a5':'#495577')
ring(.54,.27,.5,i%(big?4:3)===0?(skin>=11?regalia[skin-11][0]:'#abb6c4'):'#242c42')
ring(.28,.12,.6,skin>=11?regalia[skin-11][1]:id===3?'#f5b945':rim)
ring(.12,0,.7,ink)
}
}
}
if(skin>=11){
const spec=seriesBody(skin,step,extension,lift,{box,face,tyre,tag:n=>hardware=n})
pilot()
return {pts,faces,...spec}
}
function pilot(){
const jacket=skin>=11?regalia[skin-11][4]:id===0?'#de4b29':id===1?'#148caa':id===3?'#7854bb':id===6?'#246ad5':red
box(-8,-6,12,16,14,12,jacket,shade,'#394660')
box(-7,-7,16,14,3,7,jacket,shade,jacket)
box(-8,6,12,16,4,11,'#556079',ink)
box(-6,7,15,12,4,6,'#212941',ink,'#303e58')
box(-3,-14,16,6,6,2,metal,shadow)
box(-8,-14,18,16,4,3,'#27293c',ink)
box(-3,-14,21,6,3,1,'#637692')
box(-1,-13,22,2,2,.5,trim)
for(let d of [-1,1]){
face('#ffb337',[d*7,-7.2,23],[d*4,-7.2,23],[d*1,-7.2,16],[d*4,-7.2,16])
box(10*d-3,-7,15,6,11,7,jacket,low,shade)
box(10*d-3,-4,22,6,6,1,white,metal)
box(10*d-3,-10,16,6,6,5,jacket,shade)
box(10*d-3,-10,21,6,2,1,ink)
box(8*d-3,-15,17,6,6,5,metal,shadow,shadow)
box(8*d-2,-15,21,5,5,2,white,metal)
box(6*d-1,-12,20,2,4,2,white,shadow)
}
}
box(-13,-24,2,26,51,4,rubber)
if(id!==3)box(-20,-20,4,40,3,3,shadow)
box(-21,19,5,42,3,3,metal)
const nose=sprint?36:buggy?32:34,span=[21,21,16,10,20,18,13][id]
if(id===3){
tyre(0,-29,23,15)
for(const d of [-1,1]){
const X=14*d
box(X-2,-31,10,4,25,7,low,ink)
box(X-2,-30,17,4,19,4,shade,ink)
box(X-1,-29,21,2,17,1,rim)
box(X-2,-26,21,4,6,1,'#e9a438',shade)
box(X-2,-19,21,4,6,1,paint)
box(X-3,-32,12,6,6,6,metal,metal,shadow);box(X+d*3-.6,-31,13,1.2,4,4,trim,'#ffc452')
box(X-2,-34,14,4,5,3,metal,shadow)
face(ink,[d*11,-23,27],[d*7,-16,28],[d*8,-9,23],[d*14,-10,23])
face(paint,[d*11,-22,28],[d*8,-16,29],[d*9,-10,24],[d*14,-11,24])
}
}else{
box(-span,-nose,3,2*span,7,3,paint,shade)
box(-span,-nose,6,2*span,1,1,rim)
box(-11,-nose+2,6,22,nose-24,3,paint,shade)
box(-9,-26,8,18,15,2,paint,shade)
for(let d of [-1,1]){
box(d*4-1.5,-nose+2,9,3,nose-15,1.3,trim)
box(d*(span-1)-1,-nose,4,2,8,5,red,low)
box(d*min(13,span-3)-2,-nose+1,6,4,2,1,white)
}
}
box(-12,-10,5,24,21,11,ink)
box(-10,-5,10,20,15,9,graphite[2],ink)
box(-8,-15,11,16,3,3,rubber)
for(let d of [-1,1]){
if(id===4){
for(let y of [-21,0,21])tyre(21*d,y,10,8)
box(21*d-5,-21,1,10,42,14,shadow,ink)
hardware=9
box(21*d-5,-24,15,10,48,1,rubber,ink)
hardware=0
}else{
if(id!==3)tyre(19*d,-20,10,7)
tyre((id===3?21:20)*d,19,id===3?12:11,9)
}
const inner=d*11,outer=d*22
face(paint,[inner,-13,9],[outer,-7,10],[outer,10,12],[inner,10,12])
face(shade,[outer,-7,10],[outer,10,12],[outer,10,4],[outer,-7,4])
box(16*d-5,-6,5,10,14,7,paint,red,low)
box(20*d-1,-6,12,2,14,1,rim)
box(16*d-3,-5,12,6,3,1,trim)
box(16*d-2,3,12,4,3,1,low)
box(d*pipes-3,17,5,6,tail-18,5,metal,shadow,ink)
box(d*pipes-2,tail-1,6,4,1,3,rubber)
}
pilot()
box(-12,10,6,24,11,8,low,ink)
for(let d of [-1,1]){
box(8*d-4,10,14,8,10,1,paint,shade)
for(let j=0;j<3;j++)box(8*d-2,12+j*3,15,4,1,1,ink)
}
for(let j=0;j<4;j++)box(-4,10+j*3,14,8,1.5,2,metal,ink)
box(-15,25,5,30,6,5,red,low,ink)
for(let d of [-1,1]){
box(d*11-3,29,8,6,3,3,'#ff5334',ink,'#ee2e1f')
box(d*11-2,30,11,4,1,1,'#ffdf86')
box(d*8-1,23,8,2,5,8,shadow,ink)
}
const wing=[20,16,13,10,20,12,14][id],top=sprint?18:buggy?13:16
box(-wing,21,top-3,2*wing,10,3,paint,shade,red)
box(-wing,21,top,2*wing,1,1,rim)
for(let d of [-1,1]){
box(d*(wing-1)-1,20,top-4,2,12,7,trim,low)
box(d*7-1,21,top,2,10,1,trim)
}
box(-4.4,20.5,top,8.8,11,1,ink)
for(let i=0;i<15;i++)if(numbers[id+1][i]==='1')
box(-3+(i%3)*2,21+floor(i/3)*2,top+1,2,2,.28,white)
const spread=max(0,step-5)
for(const d of [-1,1]){
if(id===1){
box(d*18-6,-12,11,12,25,7,paint,low)
for(let j=0;j<3;j++)box(d*18-4,-8+j*6,18,8,3,1,ink)
box(d*21-3,9,16,6,17,4,low,ink)
box(d*21-2,10,20,4,12,1,paint,shade)
box(d*21-2,19,21,4,2,1,rim)
box(d*21-2,24,20,4,2,1,'#ff6436')
for(let i=0;i<3;i++)box(d*18-4,-8+i*6,19,8,1,1,shade)
}
if(id===2){
box(d*12-1,-11,14,2,27,7,low,ink)
box(d*12-1,-12,21,2,29,2,paint,shade)
box(d*14-2,9,14,5,15,7,rubber,ink)
for(let i=0;i<2;i++)box(d*(4+7*i)-2,-27,11,5,5,4,white,shade)
}
if(id===3){
const x=d*(16+spread*4)
face(shade,[d*10,-10,14],[x,3,13],[x,29,13],[d*8,23,15])
face(paint,[d*12,-18,15],[x,3,14],[x,25,16],[d*12,17,17])
box(d*13-2,-21,10,4,14,4,red,low)
box(d*13-1,-19,14,2,12,2,rim,low)
if(spread){
hardware=4
face(paint,[d*14,-17,21],[x,8,23],[x,32,27],[d*14,20,22])
box(x-1,8,23,2,24,5,'#88edff',low)
hardware=0
}
}
if(id===4){
box(d*15-2,-26,14,4,49,5,paint,low)
box(d*15-1,-25,19,2,46,1,rim)
}
if(id===5){
box(d*18-5,9,17,10,20,4,paint,shade)
box(d*17-4,12,21,8,12,1,low)
box(d*12-2,-27,12,4,17,3,ink,low)
box(d*12-2,-19,15,4,6,1,white)
}
if(id===6){
const reach=23+spread*3
face(shade,[0,-40,10],[d*14,-23,12],[d*13,-11,12],[0,-14,12])
face(paint,[0,-39,11],[d*13,-23,13],[d*11,-14,14],[0,-15,14])
face(trim,[0,-39,12],[d*4,-26,14],[0,-19,15])
face(white,[d*5,-32,13],[d*11,-24,14],[d*10,-21,14],[d*6,-28,13])
face(low,[d*11,-18,11],[reach*d,-3,14],[reach*d,15,16],[12*d,9,16])
face(paint,[d*12,-15,12],[reach*d,-2,15],[reach*d,12,17],[d*12,7,17])
face(rim,[d*12,-16,13],[reach*d,-2,16],[reach*d,1,16],[d*12,-13,13])
face(ink,[d*13,-8,16],[d*20,-1,17],[d*20,8,18],[d*14,5,18])
face(shade,[d*15,-5,17],[d*19,-1,18],[d*19,4,19],[d*15,2,19])
face(trim,[reach*d,-2,17],[reach*d,13,18],[d*20,11,19],[d*21,3,19])
if(spread){
hardware=4
face(paint,[d*11,12,23],[d*reach,14,21],[d*reach,30,34],[d*11,23,24])
box(reach*d-2,19,25,4,12,9,trim,shade)
box(reach*d-1,21,34,2,9,1,'#9eedff')
hardware=0
}
face(ink,[d*11,5,16],[d*22,9,17],[d*19,28,19],[d*10,24,19])
face(red,[d*12,6,17],[d*21,10,18],[d*18,27,20],[d*10,24,20])
face(paint,[d*13,8,18],[d*20,11,19],[d*18,22,21],[d*12,20,21])
face(trim,[d*10,21,21],[d*21,16,22],[d*19,20,23],[d*10,24,22])
face(low,[d*19,11,18],[d*21,22,27],[d*20,31,26],[d*17,26,18])
face(paint,[d*19,13,19],[d*21,22,28],[d*20,29,27],[d*18,25,19])
box(d*19-2,26,20,4,3,2,'#fc572f',ink)
}
}
if(id===2)box(-14,9,22,28,3,3,paint,ink)
if(id===5)box(-13,-26,13,26,5,4,low,shadow)
for(const d of [-1,1]){
if(id===3){box(d*17-3,-13,14,6,32,4,paint,low);box(d*17-1,-12,18,2,28,1,rim);box(d*19-2,20,17,4,11,5,ink)}
if(id===4){box(d*19-4,-11,13,8,22,5,metal,low);for(let j=0;j<3;j++)box(d*19-3,-8+j*6,18,6,3,1,trim)}
if(id===5){box(d*12-2,8,18,4,14,5,paint,shade);box(d*12-3,19,21,6,8,3,trim,ink);box(d*16-4,-26,15,8,13,2,paint,shade)}
}
const ice='#95f3ff',steel='#76879c',safety='#ffbb43'
let blade=null
if(!sprint&&!buggy){
const e=extension/10,u=lift/10
const y=-32-19*e+4*u,z=9+16*u
const span=19+8*e,depth=5+10*e,angle=.08+.59*u
function scoop(x,f,h){
return [x,y-f*cos(angle)+h*sin(angle),z+f*sin(angle)+h*cos(angle)]
}
function panel(c,x1,x2,a,b,h1,h2){
face(c,scoop(x1,a,h1),scoop(x2,a,h1),scoop(x2,b,h2),scoop(x1,b,h2))
}
function ram(x,w,back,front,h,k,c){
face(c,[x-w,back,h],[x+w,back,h],[x+w,front,k],[x-w,front,k])
for(const d of [-1,1])face(ink,[x+d*w,back,h],[x+d*w,front,k],[x+d*w,front,k-4],[x+d*w,back,h-4])
}
const gold=id===4?white:'#ffb328',sun=id===4?ice:'#ffe290',orange=id===4?steel:'#c95c17'
for(const d of [-1,1]){
const x=d*14
ram(x,3.6,-17,y-3,14,z+3,ink)
ram(x,2.2,-18,y-3,15,z+4,metal)
ram(x-.6,.83,-18,y-3,15.4,z+4.4,white)
ram(x,4,-17,-32,17,16+7*u,low)
ram(x,2.7,-18,-30,18,17+7*u,paint)
box(x-3,-23,17,6,3,3,ink);box(x-2,-22,20,4,1,1,ice)
if(e>0){
box(20*d-3,-22,11,6,17,6,ink,shadow)
box(20*d-2,-22,17,4,16,1,paint)
box(20*d-1,-20,18,2,10,1,ice)
}
}
panel(ink,-span,span,0,depth,-5,-4)
panel(steel,-span,span,2,depth,-4,-3)
panel(metal,-span,span,depth-3,depth,-2,-1)
for(let j=-2;j<=2;j++){
const x=j*(span-4)/2
panel(ink,x-3,x+3,depth-2,depth+1+3*e,0,0)
panel(white,x-2,x+2,depth-1,depth+1+2*e,1,1)
}
for(const d of [-1,1]){
const x=d*span
face(orange,scoop(x,0,-4),scoop(x,0,6),scoop(x,depth,1),scoop(x,depth,-4))
face(gold,scoop(x,0,6),scoop(x-d*4,0,6),scoop(x-d*4,depth,1),scoop(x,depth,1))
panel(sun,x-d,x,0,depth,6.3,1.3)
}
panel(orange,-span,span,0,0,-5,4)
panel(gold,-span,span,0,6,4,4)
for(let k=-2;k<=2;k++){
const x=k*span*.36
face(ink,scoop(x-4,0,4.3),scoop(x,0,4.3),scoop(x+4,6,4.3),scoop(x,6,4.3))
}
panel(sun,-span,span,5.5,6.5,4.6,4.6)
for(const d of [-1,1]){
const x=d*(span-2)
panel(ink,x-2,x+2,0,6,5,5)
panel(ice,x-1,x+1,1,5,5.4,5.4)
}
if(id===4){
hardware=4
for(const d of [-1,1]){
const tip=scoop(0,depth+1+e*4,2)
face(white,scoop(0,0,6),scoop(d*span,1,5),scoop(d*span,depth*.5,2),tip)
face(trim,scoop(0,1,6.2),scoop(d*span,depth*.4,4),scoop(d*span,depth*.56,2.6),tip)
}
hardware=0
}
blade=scoop(0,depth+2,0)
}
if(step){
const open=min(2,step),jet=max(0,min(2,step-3)),full=max(0,step-5)
for(let d of [-1,1]){
hardware=1
box(10*d-3,14+open,16,6,5,open,steel,ink)
box(10*d-2,14+open,16+open,4,2,1,ice)
if(step>=2){
hardware=2
const z=13+min(3,step-1),x=d*(step===2?16:18)
box(x-4,-7,12,8,15,z-10,low,ink)
box(x-3,-7,z+2,6,14,1,metal,shadow)
box(x-3,-6,z+3,6,10,1,ink)
for(let i=0;i<3;i++)box(x-2,-5+3*i,z+4,4,1,1,i===0?ice:steel)
}
if(jet){
hardware=3
const x=(11+jet*2)*d,z=top-1+jet*3
box(x-4,18,top-1,8,14+jet,4+jet,steel,ink,shadow)
box(x-3,19,z+1,6,9,2,paint,low)
for(let i=0;i<2;i++)box(x-3,22+3*i,z+3,6,1,1,ink)
box(x-4,29,z+1,8,2,1,ice)
box(x-4,32,z-4,8,4,6,metal,shadow,ink)
jets=[Math.abs(x),36.6,z-1.5]
box(x-3,36,z-3,6,.6,3,ice,ice,ice)
}
if(!full)continue
hardware=4
if(sprint){
const x=(id===6?9+full:id===3?12:12+full*3)*d,z=top+3+3*full
box(x-5,8,14,10,22,z-14,graphite[1],ink)
box(x-4,8,z,8,19,2,paint,shade)
box(x-2,8,z+2,3,15,1,white)
for(let u of [11,21,26])box(x-5,u,z+1,10,2,2,u===26?ice:metal,ink)
box(x-6,29,z-3,12,7,5,shadow,ink)
box(x-5,34,z-4,10,6,5,metal,shadow,ink)
jets=[Math.abs(x),41,z-1.5]
box(x-4,40,z-3,8,1,3,ice,ice,ice)
box(d*9-2,14,top+2,4,16,3,metal,ink)
}else if(!buggy){
const x=(id===1?17+full:18+full*2)*d
box(x-4,2,12,8,25,10,low,ink)
box(x-3,2,22,6,25,1,paint)
for(let i=0;i<4;i++)box(x-3,4+5*i,23,6,3,2,steel,ink)
box(x-2,6,25,3,16,1,ice)
box(d*8-6,18,20,12,5,6,metal,ink)
box(d*8-4,18,26,8,2,1,ice)
}else{
for(let y of [-19,18]){
const x=d*(16+full),z=(y<0?14:18)+full
box(x-5,y-6,z,10,11,full+1,ink,shadow)
for(let j=0;j<4;j++)box(x-5,y-6+j*3,z+full+1,10,1,1,steel,ink)
box(d*12-2,y-6,z,4,14,4,metal,ink)
for(let j=0;j<4;j++)box(d*12-3,y-5+j*3,z+4,6,2,1,j===0?ice:safety,low)
}
const outer=d*(20+full)
box(outer-3,-13,11,6,26,7,ink)
box(outer-2,-12,18,4,24,3,steel)
for(let i=0;i<5;i++)box(outer-3,-11+i*5,21,6,2,2,i===0||i===4?ice:safety,ink)
box(d*8-7,22,23,14,5,3,ink)
box(d*8-6,23,26,12,2,1,ice)
box(d*15-1,-11,18,2,23,5,safety,ink)
box(d*15-1,9,17,2,5,7,metal,ink)
}
}
if(full&&id===5){
hardware=4
for(let d of [-1,1]){
const x=d*(16+3*full)
box(x-5,-27,21,10,25,5,low,ink)
for(let j=0;j<4;j++)box(x-5,-27+6*j,26,10,4,2,j?paint:ice,shade)
box(d*15-4,14,24,8,16,6,paint,low)
box(d*15-3,19,30,6,8,1,ice)
}
}
if(full&&sprint){
box(-9,26,top+3,18,5,4,steel,ink)
for(let j=-1;j<=1;j++)box(j*5-1,26,top+7,3,4,1,ice)
}
}
hardware=0;if(skin>=0)bodyKit(skin,box,face)
return {pts,faces,blade,exhaust,jets,nose,span}
}
const meshes=liveries.map(()=>[])
function helmet(id,turn,d,skin){
turn=(turn%36+36)%36
const key=id*100+turn+d*1000+(skin>=11?10000*skin:0)
if(helmets.has(key))return helmets.get(key)
const n=42*d,a=d===1?sheet(n):null,ctx=a&&context2D(a),img=ctx&&ctx.createImageData(n,n),pix=d===1?new Uint32Array(img.data.buffer):new Uint32Array(n*n)
const paint=skin>=11?regalia[skin-11].slice(2):drivers[id],ca=cos(turn*PI/18),sa=sin(turn*PI/18)
for(let j=-13*d;j<=13*d;j++)for(let i=-13*d;i<=13*d;i++){
const x=i/d/12.4,v=j/d/11.8,u=1-x*x-v*v
if(u<0)continue
const z=Math.sqrt(u),h=.55*z-.835*v,y=.835*z+.55*v
const r=x*ca+y*sa,f=x*sa-y*ca
const l=-.46*x-.65*v+.62*z
let col=paint[l>.91?0:l>.56?1:l>.11?2:l>-.26?3:4]
if(Math.abs(r)<.115)col=(id===0||id===3||id===6)?(l>.55?rubber:ink):l>.46?white:l>.04?'#ebdec0':'#ac9a93'
if(skin>=11){
const [glow,gold]=regalia[skin-11],w=Math.abs(r),b=skin===17
if(w<.24&&h>.03)col=w<.075?gold:w<.15?ink:glow
if(h>.11&&w>.5&&Math.abs(h-.32-.2*f)<.073)col=gold
if(h>.04&&w>.56&&Math.abs(h-.2-.2*f)<.051)col=ink
if(b&&w>.26&&h>.35&&w+f*.35>.25&&((w+f*.35)*7)%2<.9)col=ink
if(f<-.63&&Math.abs(h)<.1)col=glow
}
if(h<-.37)col=ink
if(Math.abs(r)>.895&&Math.abs(h)<.22&&Math.abs(f)<.31)col=Math.abs(h)<.115&&Math.abs(f)<.14?metal:ink
if(f>.33&&h<.62-.21*r*r&&h>-.65){
col=ink
if(f>.48&&h<.52-.22*r*r&&h>-.52)col='#4a2930'
if(f>.56&&h<.43-.16*r*r&&h>-.44){
col=h>.16?'#f19667':'#ffcb96'
if(h>.32+.075*sin(r*12))col='#6d3326'
const eye=Math.abs(r)
if(eye>.23&&eye<.42&&h>-.17&&h<.16)col=ink
if(eye>.22&&eye<.49&&h>.12+eye*.23&&h<.205+eye*.23)col='#372130'
if(eye>.42&&eye<.62&&h<-.12&&h>-.27)col='#f0846e'
if(eye<.095&&h<-.26&&h>-.34)col='#a94439'
if(d>1&&eye>.27&&eye<.35&&h>.06&&h<.138)col='#fff7d3'
}
if(h>.50&&h<.56&&Math.abs(r)<.62)col='#5e4754'
}
if(f<-.6&&h<.12)col=h>-.025?rubber:ink
if((x+.47)**2+(v+.56)**2<.014||(x+.31)**2+(v+.68)**2<.004)col='#fffff1'
if(u<.17)col=ink
pix[(j+21*d)*n+i+21*d]=color(col)
}
if(d>1){helmets.set(key,pix);return pix}
helmets.set(key,pix);return pix
}
let pixel=new Uint32Array(180*180),depth=new Float32Array(180*180),tags=new Uint8Array(180*180)
function tri(c,A,B,C,tag){
const [x,y,z]=A,dx=B[0]-x,dy=B[1]-y,ex=C[0]-x,ey=C[1]-y,det=dx*ey-dy*ex
if(Math.abs(det)<.001)return
const x0=Math.ceil(Math.min(x,B[0],C[0])),x1=Math.floor(Math.max(x,B[0],C[0]))
const y0=Math.ceil(Math.min(y,B[1],C[1])),y1=Math.floor(Math.max(y,B[1],C[1]))
const inv=1/det
for(let j=max(0,y0);j<=min(y1,size-1);j++)for(let i=max(0,x0);i<=min(x1,size-1);i++){
let u=((i-x)*ey-(j-y)*ex)*inv,v=((j-y)*dx-(i-x)*dy)*inv
if(u<-.00001||v<-.00001||v+u>1.00001)continue
let f=z+(B[2]-z)*u+(C[2]-z)*v,k=j*size+i
if(f>=depth[k]-.0001){pixel[k]=c;depth[k]=f;tags[k]=tag}
}
}
function outerInk(arr,n){
const count=n*n
if(count>pixel.length){pixel=new Uint32Array(count);tags=new Uint8Array(count);depth=new Float32Array(count)}
tags.fill(0,0,count)
let tail=0
function visit(k){
if(!arr[k]&&!tags[k]){tags[k]=1;pixel[tail++]=k}
}
visit(0)
for(let j=0;j<tail;j++){
const k=pixel[j]
if(k%n)visit(k-1)
if(k%n!==n-1)visit(k+1)
if(k>=n)visit(k-n)
if(k<count-n)visit(k+n)
}
for(let j=0;j<tail;j++){
const k=pixel[j]
if(k<2*n||k>=count-2*n)continue
if(arr[k-n]||arr[k-2*n]||arr[k-n+1]||arr[k-n-1])tags[k]=3
else if(arr[k-1]||arr[k+1]||arr[k+n])tags[k]=2
}
for(let j=0;j<tail;j++){
const k=pixel[j]
if(tags[k]>1)arr[k]=tags[k]===3?0xff200e0b:0xff2b1a14
}
}
function boothLight(arr,id,n){
const [rim,base,body]=liveries[id].map(color),brushed=color(metal),alloy=color('#8190a5')
for(let i=n;i<arr.length-n;i++){
const c=arr[i]
if(c!==rim&&c!==base&&c!==body&&c!==brushed&&c!==alloy)continue
if(tags[i]===8||!pixel[i])continue
const y=floor(i/n)-n/2,x=i%n-n/2,h=depth[i]*.73-y*.3415
const u=x+.52*y+.7*h
const strip=Math.abs(u+27)<5||Math.abs(u-18)<2
const wide=Math.abs(u+29)<17||Math.abs(u-13)<12
if(!wide)continue
const f=strip?(c===body?.16:.29):.068
const r=c&255,g=c>>8&255,b=c>>16&255
arr[i]=0xff000000|round(r+(255-r)*f)|(round(g+(246-g)*f)<<8)|(round(b+(218-b)*f)<<16)
}
}
function sprite(id,angle,lean,look=0,pitch=0,nod=0,step=0,armed=false,extension=armed?1:0,lift=0,rollingNow=false,d=1,edged=d>1,lit=edged,skin=-1){
const cache=d===1?racingViews:displayViews
const out=id%3===1?round(10*extension):0,up=id%3===1?round(10*lift):0
const stage=step+8*(out+11*up)
size=(out||up?180:skin>=16?148:110)*d;origin=size/2
if(pixel.length<size*size){pixel=new Uint32Array(size*size);tags=new Uint8Array(size*size);depth=new Float32Array(size*size)}
const k=round(angle*18),b=round(lean),p=round(pitch*9),t=round((look+angle)*18/PI)
const key=[id,skin,k,b,p,t,nod,stage,rollingNow,edged,lit].join('/')
if(cache.has(key))return cache.get(key)
const co=cos(k/18),si=sin(k/18),cp=cos(p/9),sp=sin(p/9)
function trans(x,y,z){
const v=y*cp+(z-7)*sp,h=7+(z-7)*cp-y*sp-b*x*.045,w=x*si+v*co
return [origin+x*co*d-v*si*d,origin+w*.73*d-h*.683*d,w*.683+h*.73]
}
const mesh=meshes[id][stage+1000*(skin+1)]??=chassis(id,step,out,up,skin),pts=mesh.pts.map(q=>trans(...q))
depth.fill(-1000,0,size*size);pixel.fill(0,0,size*size);tags.fill(0,0,size*size)
for(let [c,f,n,tag] of mesh.faces)for(let j=2;j<n;j++)tri(c,pts[f],pts[f+j-1],pts[f+j],tag)
const surface=sheet(size),ctx=context2D(surface),img=ctx.createImageData(size,size),arr=new Uint32Array(img.data.buffer)
const depthMap=skin>=16?new Int8Array(size*size).fill(-127):null
if(depthMap)for(let i=0;i<depthMap.length;i++)if(pixel[i])depthMap[i]=round(depth[i])
const outline=color(ink)
for(let i=size;i<arr.length-size;i++)arr[i]=pixel[i]||((pixel[i-1]||pixel[i+1]||pixel[i+size]||pixel[i-size])?outline:0)
const [hx,hy]=trans(-b+sin(t*PI/18-k/18),3+nod,31+max(0,nod))
const pair=(a,l,h)=>[-1,1].map(d=>trans(a*d,l,h).map(q=>q-origin))
const rolling=Array.from({length:8},()=>[])
for(let i=size;i<size*size-size;i++){
const tag=tags[i]
if(tag<8)continue
const x=(i%size-origin)/d,y=(floor(i/size)-origin)/d
if((x-(hx-origin)/d)**2+(y-(hy-origin)/d)**2<13**2)continue
const longitudinal=((y*.73+depth[i]*.683)*co-x*si)
const across=x*co+(y*.73+depth[i]*.683)*si
const big=skin<11&&id===3&&longitudinal< -15
const groove=big?Math.abs(across)*.41:tag===9?0:Math.abs(Math.abs(across)-20)*.35
const phase=round(longitudinal*(big?.78:tag===9?1:1.15)+groove)&7
if(tag===8&&!rollingNow){
const n=pixel[i],shift=phase===0?-12:phase===1?19:0
if(shift)arr[i]=0xff000000|(((n&255)+shift)&255)|((((n>>8)&255)+shift)<<8)|((((n>>16)&255)+shift)<<16)
}
if(d>1)continue
const spans=rolling[phase],last=spans[spans.length-1]
if(last&&last[1]===y&&last[2]+1===x)last[2]=x
else spans.push([x,y,x,y])
}
{
if(lit)boothLight(arr,id,size)
const cap=helmet(id,t,d,skin),stride=42*d,base=round(hx)-21*d+(round(hy)-21*d)*size
for(let y=0;y<stride;y++)for(let x=0;x<stride;x++){
const c=cap[y*stride+x]
if(c){arr[base+y*size+x]=c;if(depthMap)depthMap[base+y*size+x]=round(34+nod)}
}
if(edged)outerInk(arr,size)
if(d>1){
ctx.putImageData(img,0,0)
if(cache.size>=18)cache.delete(cache.keys().next().value)
const view={surface,origin,depthMap};cache.set(key,view);return view
}
ctx.putImageData(img,0,0)
}
const marks=[]
if(step)for(let i=0;i<size*size;i++){
const x=i%size,y=floor(i/size)
if(tags[i]&&tags[i]<8&&((x-hx)/13.5)**2+((y-hy)/12.8)**2>1)
marks.push(x-origin,y-origin,tags[i],Number(tags[i+1]!==tags[i]||tags[i-size]!==tags[i]||tags[i-1]!==tags[i]))
}
const enginePort=trans(0,24,step>=6?21:16).map(q=>q-origin)
const s={surface,origin,depthMap,hull:bodySpans(arr,size),tip:mesh.blade?trans(...mesh.blade).map(q=>q-origin):null,rolling,marks,enginePort,lamps:skin<11&&id===3?pair(9,-32,12):pair(min(13,mesh.span-3),1-mesh.nose,7),lights:pair(11,31,9),exhaust:pair(...mesh.exhaust),jets:mesh.jets?pair(...mesh.jets):null}
if(cache.size>=290)cache.delete(cache.keys().next().value)
cache.set(key,s);return s
}
return {sprite,origin,outerInk}
})()
function buildTrack(length,variant,mirror,sand=false){
const route=(sand?[
[[43,48],[13,47],[6,33],[11,12],[28,9],[68,9],[81,21],[78,42],[66,48]],
[[43,49],[15,48],[7,36],[28,12],[44,8],[75,10],[80,22],[62,46]],
[[43,49],[18,49],[6,36],[8,15],[19,8],[38,9],[70,22],[81,33],[76,46]]
]:[
[[43,49],[14,48],[6,36],[11,13],[24,8],[43,23],[59,9],[77,11],[82,31],[72,47]],
[[43,48],[20,49],[7,39],[6,25],[13,9],[37,8],[67,11],[82,24],[74,38],[59,34]],
[[42,49],[15,49],[6,35],[17,22],[31,7],[59,7],[81,18],[76,32],[53,29]]
])[variant],n=route.length,points=[]
let total=0
for(let i=0;i<=n*96;i++){
const k=Math.floor(i/96),u=i/96-k
function axis(h){
const at=j=>route[(k+n+j)%n][h]
const a=at(-1),b=at(0),c=at(1),d=at(2)
return b+.5*u*(c-a+u*(2*a-5*b+4*c-d+u*(-a+3*b-3*c+d)))
}
const x=axis(0),y=axis(1)
if(i)total+=Math.hypot(x-points[i-1].x,y-points[i-1].y)
points.push({x,y,total})
}
const array=()=>new Float64Array(2048),xs=array(),ys=array(),dx=array(),dy=array(),scale=2048/length
let j=1
for(let i=0;i<2048;i++){
const s=total*i/2048
while(points[j].total<s)j++
const a=points[j-1],b=points[j],f=(s-a.total)/(b.total-a.total)
xs[i]=a.x+(b.x-a.x)*f;ys[i]=a.y+(b.y-a.y)*f
}
for(let i=0;i<2048;i++){
const a=(i-4)&2047,b=(i+4)&2047,x=xs[b]-xs[a],y=ys[b]-ys[a],r=Math.hypot(x,y)
dx[i]=x/r;dy[i]=y/r
}
const at=(v,t)=>{let i=Math.floor(t);return v[i&2047]+(v[(i+1)&2047]-v[i&2047])*(t-i)}
const position=s=>[44+mirror*(at(xs,s*scale)-44),at(ys,s*scale)]
function bend(s){
const a=(s-108)*scale,b=(s+108)*scale
return Math.max(-1,Math.min(1,(at(dx,a)*at(dy,b)-at(dy,a)*at(dx,b))*2.55))
}
function camera(s){
const t=s*scale,x=at(xs,t),y=at(ys,t),a=at(dx,t),b=at(dy,t)
return u=>131*Math.tanh(((at(ys,u*scale)-y)*a-(at(xs,u*scale)-x)*b)*length/total/131)
}
return {position,bend,camera,sand,center:sand?0:27,half:sand?134:105,name:sand?['红岩峡谷','落日盆地','风蚀长坡'][variant]:['海湾环线','灯塔弯道','沙洲环线'][variant]}
}
function fourCycle(h,cars,step){
const m=h.mod
if(!m||m.kit<3||m.kit>6||!m.ultimate||m.phase==='off'||m.phase==='close'){
if(h.four)h.four=null
return
}
if(h.four?.serial!==m.serial)h.four={serial:m.serial,age:0,k:m.kit-3,used:false,shots:[],hits:0,jump:0,boost:0,burn:0}
const a=h.four
a.age+=step
if(m.fire&&!m.held)a.burn+=step
a.boost=Math.max(0,a.boost-step)
a.jump=Math.max(0,a.jump-step)
if(h.travelling)return
const valid=c=>c!==h&&!c.finished&&!c.human&&!c.z&&!c.launched&&!c.immune&&!(c.armor>0)&&c.s>h.s
if(a.k===1&&!a.done){
a.passed??=[];a.bounces??=0
const ahead=o=>o!==h&&!o.human&&!o.finished&&o.s>h.s&&!a.passed.includes(o.id)
if(a.victim!=null){
const o=cars[a.victim]
const dx=Math.abs(h.l-o.l),gap=o.s-h.s
if(!o.finished&&gap<=22&&gap>=-54&&dx<42&&h.z>15&&!h.launched){
a.passed.push(o.id);a.bounces++;a.mark=a.age;a.victim=null
}else if(o.finished||gap< -54||h.launched||!h.z){
a.victim=null;a.done=true
}else{
a.aim=o.l+Math.max(-8,Math.min(8,o.side*.075))
a.seek=Math.min(464,o.v+Math.max(38,(gap+18)/(2*Math.max(.12,a.jump-.12))))
}
}
if(a.victim==null){
a.aim=a.seek=null
const next=cars.filter(ahead).sort((o,p)=>o.s-p.s)[0]
if(a.used&&!next)a.done=true
const ready=!h.z||a.used&&h.vz<0&&h.z<21&&h.z>0
if(next&&ready&&a.age>=1&&!h.stun&&!h.launched&&!h.skate&&(a.used||h.gas)&&
!(m.phase==='burn'&&m.fuel<.86)){
const gap=next.s-h.s
if(gap<233){
a.used=true;a.victim=next.id;a.aim=next.l;a.takeoff=a.age
a.jump=h.z?.71:.83;a.seek=Math.min(464,next.v+gap*.81+23)
h.vz=h.z?174:203;h.z=Math.max(1,h.z);h.bob=-1;h.settle=.3
}
}
}
}
if(a.k===3&&!a.used&&a.age>=1&&h.gas&&!h.z&&!h.stun&&!h.launched&&!h.skate){
const gap=c=>c.s-h.s
const list=cars.filter(c=>valid(c)&&gap(c)<248&&gap(c)>40).sort((c,b)=>gap(c)-gap(b))
if(list.length&&a.k===3){
const lock=list.slice(0,2).sort((l,r)=>l.l-r.l)
a.used=true
for(const [j,o] of lock.entries()){
const side=lock.length===2?j*2-1:o.l<h.l?-1:1
a.shots.push({id:o.id,side,time:-.26-j*.075,flight:.28+.0011*gap(o),state:'lock'})
}
}
}
for(const r of a.shots){
const o=cars[r.id]
r.time+=step
if(r.state==='lock'&&r.time>=0)r.state='flight'
if(r.state!=='flight'||r.time<r.flight)continue
if(!valid(o)||o.s-h.s>380){r.state='miss';continue}
r.state='hit';a.hits++
o.z=1;o.vz=152;o.launched=.63;o.rollSide=r.side;o.immune=3.3
o.v=Math.max(110,o.v-21);o.settle=.4
}
}
function fourDrive(c){
const m=c.mod,a=c.four
const amp=.55+.45*c.pedal
let extra=0,cap=447
if(a.k===1&&a.victim!=null){extra=24;cap=464}
if(m.fire){
cap=488
if(a.k===0)extra=42+((m.omen||3.5)-3.5)*9
if(a.k===1)extra=a.used?Math.max(6,37-13*a.bounces):46
if(a.k===2){extra=a.burn<1.52?105:26;cap=a.burn<1.52?512:481}
if(a.k===3)extra=45-7*a.hits
}
const pull=((m.pulse>0?24+m.last*3:0)+(m.fire?44:0)+(m.level>=2?24:0)+extra)*amp
return [pull,cap]
}
function raceWorld(cars,random,lap,gate,enabled,track,sky){
const {min,max,abs,sin,floor,PI}=Math,H=cars[0],step=.01,sand=track.sand
const variant=floor(random()*48)
const rule=sky||(sand?['晴空','晴空','夕照','月夜','晴空']:['晴空','阵雨','夕照','月夜','雨夜'])[variant%5]
const night=rule==='月夜'||rule==='雨夜',wet=rule==='阵雨'||rule==='雨夜'
const traits=['激进','稳健','冒险','跟车','急躁','稳健']
for(let i=5;i;i--){let j=floor(random()*(i+1));[traits[i],traits[j]]=[traits[j],traits[i]]}
const zones=[],shots=[],stats={draft:0,hit:0,jump:0,strip:0,land:0}
const mod=s=>((s-gate)%lap+lap)%lap,delta=(s,o)=>((s-o+lap*12+lap*.5)%lap+lap)%lap-lap*.5
const count=sand?6:4
if(enabled)for(let i=0;i<count;i++){
const ramp=(i%2===0)===sand
let s,best=Infinity
for(let j=0;j<9;j++){
const u=lap*(i+.36+random()*.34)/count
const score=abs(track.bend(u))+abs(track.bend(u+340))*.8+random()*.28
if(score<best){best=score;s=u}
}
const wide=ramp&&(i===(sand?0:1)||random()<.32)
const half=wide?track.half-4:ramp?(sand?86:76):51
const l=track.center+(wide?0:(random()<.5?-1:1)*(track.half-half-5))
zones.push({type:ramp?'ramp':'strip',l,s,half,len:ramp?(sand?155:129):108})
}
let t=0,shake=0,weather=wet?.72:0
for(const c of cars)Object.assign(c,{trait:c.id?traits[(c.id-1)%6]:'玩家',charge:0,coast:0,surge:0,strip:0,spin:0,z:0,vz:0,roll:0,
scrape:0,damage:0,armor:0,magnet:0,hot:0,skate:0,kick:0,angry:0,spring:0,bob:0,vy:0,visited:-1,contact:0,land:0,incline:0,launched:0,immune:0,ramGlow:0,blade:0,lift:0,liftV:0,ramHits:0,ramUsed:-1,prey:null})
function sameLevel(a,b){return !enabled||(!a.launched&&!b.launched&&abs(a.z-b.z)<16)}
function intercept(c){
const m=c.mod
if(m?.kit!==1||!m.ultimate||!(m.fire||m.phase==='roll'&&m.ticks>=48)||m.held||c.ramUsed===m.serial||c.z||c.skate||!c.gas){
c.prey=null;return null
}
let pick=null,score=Infinity
for(const o of cars){
if(o===c||o.finished||o.immune||o.launched||o.z||o.armor>0)continue
const gap=o.s-c.s,side=abs(c.l-o.l)
if(gap<55||gap>375||side>86||side>35+.48*(gap-55))continue
const cost=gap+1.7*side-(o===c.prey?58:0)
if(cost<score){score=cost;pick=o}
}
c.prey=pick;return pick
}
function launch(c,o){
if(c.prey!==o||o.z||o.immune||o.finished||c.z||c.v<o.v-2||abs(c.l-o.l)>36)return false
c.ramHits++;c.ramUsed=c.mod.serial;c.ramGlow=.39;c.prey=null
o.z=1;o.vz=152;o.launched=.63;o.immune=3.3
o.v=max(110,o.v-58);o.settle=.36
const gapScore=d=>{
const landing=o.l+d*54
if(abs(landing-track.center)>track.half-28)return -1
let clearance=220
for(const other of cars)if(other!==o&&!other.finished&&abs(other.l-landing)<46)
clearance=min(clearance,abs(other.s-o.s+1.24*(other.v-o.v)))
return clearance
}
const left=gapScore(-1),right=gapScore(1)
o.rollSide=left===right?(o.l>c.l?1:-1):left>right?-1:1
o.throwSide=max(left,right)>70?o.rollSide:0
o.side=106*o.throwSide
if(o.throwSide)o.lane=Math.round(o.l/54)+o.throwSide
c.vy=-35
if(!c.id||!o.id)shake=.85
return true
}
function brush(a,b,side){
if(!enabled||a.contact>0||b.contact>0||a.z||b.z)return
const speed=abs(a.v-b.v)
if(side&&a.scrape<=0){a.scrape=b.scrape=.16;if(!a.id||!b.id)shake=.22}
if(!side&&speed<30||side&&speed<18&&!['激进','急躁'].includes(a.trait))return
const force=min(1.2,.36+speed/130+(a.trait==='激进'?.23:0))
for(const c of [a,b]){
const plow=c.mod?.kit===1&&c.mod.mesh===7
let k=force*(plow?.14:1)*(c.armor>0?.18:c===a?.41:1)
c.contact=.72;c.scrape=.21;c.v=max(90,c.v-32*k)
c.skate=.22*k;c.kick=(c.l>track.center?-1:1)*74*k
if(!c.id){stats.hit++;shake=k*.65}
}
}
function tick(time){t=time;if(wet)weather=.68+.24*sin(t*.25)}
function material(n){return n>=3&&(n-3)%5===0?1+((floor(n/5)+variant)%4):0}
function item(mat,good,double,sum){
if(!enabled)return
if(mat===1){H.armor=2.15;H.bob=4}
if(mat===3)H.hot=1.7
if(mat===4){H.magnet=2;H.charge=1}
if(good){H.coast=0;H.bob=double?4:2;H.spring=sum===12?.8:.33}
}
const timers=['ramGlow','immune','launched','coast','surge','strip','scrape','armor','magnet','hot','skate','angry','contact','spring','land']
function update(c){
if(!enabled)return
for(const k of timers)c[k]=max(0,c[k]-step)
const m=c.mod
const extend=m?.kit===1&&m.ultimate&&m.phase!=='off'&&m.phase!=='close'&&(c.ramUsed!==m.serial||c.ramGlow>0)
c.blade+=((extend?1:0)-c.blade)*(extend?.105:.067)
c.liftV+=((Number(c.ramGlow>.22)-c.lift)*740-c.liftV*39)*step
c.lift=max(0,min(1,c.lift+c.liftV*step))
c.kick*=.955
c.vy+=(-c.bob*270-c.vy*13)*step;c.bob+=c.vy*step
if(c.z){
c.vz-=488*step;c.z+=c.vz*step
if(c.z<=0){
const weight=min(1.2,-c.vz/210)
c.bob=-5*weight;c.vy=-20*weight;c.z=c.vz=c.launched=0;c.land=.3
if(c.mod?.kit===2&&c.mod.mesh===7&&c.mod.ultimate)c.mod.stored=max(.62,c.mod.stored)
if(!c.id){
shake=.73*weight;stats.land++
}
}
}
const s=mod(c.s),lapNo=floor((c.s-gate)/lap)+1
c.forced=null;c.incline=0
if(lapNo<1)return
for(let i=0;i<zones.length;i++){
const o=zones[i],d=o.s-s,key=lapNo*10+i
if(d>640||d< -54||c.z)continue
const ramp=o.type==='ramp',near=abs(o.l-c.l)<=o.half
if(d>75&&!near){
const reach=c.trait==='稳健'?94:181
if(abs(o.l-c.l)-o.half<reach)c.forced=c.l<o.l?Math.ceil((o.l-o.half+13)/54):floor((o.l+o.half-13)/54)
}
if(!near||c.visited===key)continue
if(ramp&&d>0&&d<o.len)c.incline=(1-d/o.len)*.135
if(d>(ramp?0:o.len*.5)||d<(ramp?-10:o.len*.5-10))continue
c.visited=key
if(ramp&&c.v>152){
c.vz=min(235,c.v*(sand?.54:.49));c.z=1;c.incline=0
if(!c.id){stats.jump++;shake=.22}
}else if(!ramp){
c.strip=.96;c.bob=1.8;c.settle=0
if(!c.id){stats.strip++;shake=.28}
}
}
}
function drive(c,target){
if(!enabled)return target
if(c.draft)c.charge=min(1,c.charge+step*(c.trait==='跟车'?1.63:.97))
else if(c.magnet<=0)c.charge=max(0,c.charge-.29*step)
if(c.charge>.42&&(c.burst>0||c.charge>=1)&&c.surge<=0){
c.surge=.55+c.charge*.69;c.charge=0;c.settle=0
if(!c.id)stats.draft++
}
if(c.coast>0)target=max(target,251+max(0,c.v-251)*min(1,c.coast*2))
if(c.hot>0)target=max(target,346)
if(c.surge>0)target+=47*min(1,c.surge*3)
if(c.strip>0)target+=60*min(1,c.strip*3)
if(c.angry>0)target+=27
if(c.skate>0)target-=c.mod?.kit===1&&c.mod.mesh===7?6:47
if(c.z>5)target=max(target,c.v-4)
return min(418,target-weather*(c.trait==='稳健'?2:7))
}
function record(order,finish){
if(!enabled)return
for(let i=0;i<order.length;i++){
const c=order[i]
if(c.place<i&&c.trait==='急躁')c.angry=1.55
c.place=i
}
if(H.s>finish-940&&(Math.round(t*100)%3===0||H.finished)){
shots.push(cars.map(c=>[c.id,c.s-finish,c.l,c.z,c.roll,c.damage,c.v,c.finished,c.burst>0||c.reserveTime>0]))
if(shots.length>56)shots.shift()
}
}
return {rainfall(value){weather=value},zones,mod,delta,intercept,launch,update,tick,brush,drive,sameLevel,item,material,variant,rule,stats,record,shots,night,wet,
intro:rule+' · 单圈 '+Math.round(lap/7.2)+' m',get weather(){return weather},get grip(){return (sand?.87:1)-weather*.24},
impact(){let a=shake;shake=0;return a}}
}
const sixLife=1.05
function ageDie(s,i,dt){
if((s.age[i]+=dt)>.68)s.available[i]=false
if(s.age[i]>sixLife && s.faces[i]===6)s.faces[i]=0
}
function registerDice(emit){
const state={faces:[0,0,0],age:[99,99,99],available:[false,false,false],combo:0,best:0,total:0,cycle:0,pairs:0}
function read(index,value){
const s=state
const matched=s.faces.every(v=>v===value)
const other=s.faces.findIndex((v,j)=>j!==index&&s.available[j]&&v===value)
const pair=other>=0
s.available[index]=!pair
if(pair){s.available[other]=false;s.pairs++}
s.age[index]=0;s.faces[index]=value;s.total+=value;s.cycle++
s.combo=value>=4||pair?s.combo+1:0;s.best=Math.max(s.best,s.combo)
emit({index,value,pair,triple:!matched&&s.faces.every(v=>v===value),combo:s.combo,total:s.total})
}
return {state,read}
}
const stageFor=n=>n>=20?3:n>=14?2:n>=6?1:0
const returnTicks=180
function projection(kit,signal){
const {min,max}=Math,tickRate=180
const m={kit,phase:'off',ticks:0,points:0,rounds:0,best:0,level:0,mesh:0,
pulse:0,stored:0,last:0,age:10,change:0,from:[148,624],arrived:0,settle:0,gate:0,serial:0,digit:0,ultimate:false,seconds:6,ultimates:0,pending:0,fire:false,held:false}
const phase=name=>{m.phase=name;m.ticks=0}
function arm(digit=6){
const ultimate=digit===6
if(m.phase!=='off'){
if(ultimate&&!m.ultimate){
if(m.phase==='roll'||m.phase==='lock'){
m.ultimate=true;m.digit=6;m.omen=0;m.seconds=6;m.ticks=0;m.ultimates++;m.serial++
m.level=stageFor(m.points);signal('lock',m)
}else m.pending=6
}else if(m.phase==='roll')addPoints(digit)
else if(m.phase==='burn'||m.phase==='return')m.stored=min(1.8,m.stored+.36)
return
}
phase('lock')
Object.assign(m,{digit,ultimate,omen:0,seconds:ultimate?6:4,points:0,level:0,age:10,last:0,stored:0,pulse:0,change:0,held:false,fire:false})
m.rounds++;m.serial++;if(ultimate)m.ultimates++
signal('lock',m)
}
function addPoints(value){
if(m.phase!=='roll')return
const before=m.level
m.last=value;m.age=0;m.points+=value;m.best=max(m.best,m.points)
m.level=min(m.ultimate?3:2,stageFor(m.points))
if(m.level>before)m.change=.39
m.stored=min(1.8,m.stored+.14+.044*value)
signal(m.level>before?'upgrade':'read',m)
}
function advance(h,spawn,recover){
if(m.phase==='off')return
const dt=1/tickRate
m.arrived=max(0,m.arrived-dt);m.settle=max(0,m.settle-dt);m.age+=dt;m.ticks++;m.change=max(0,m.change-dt)
if(m.phase==='lock'&&m.ticks>=72){
phase('roll')
spawn?.()
signal('spawn',m)
}else if(m.phase==='roll'&&m.ticks>=m.seconds*tickRate){
if(recover)m.from=recover()
phase('return');signal('return',m)
}else if(m.phase==='return'&&m.ticks>=returnTicks){
phase('burn');m.arrived=.42;signal('impact',m)
m.fuel=m.ultimate?2.35+.04*min(20,m.points):1.15+.065*min(17,m.points)
m.stored=max(m.stored,.35)
}
if(h.drifting)m.held=true
if(m.held&&!h.corner)m.held=false
if(!m.held&&m.stored>0){
m.pulse=min(1.9,m.pulse+m.stored);m.stored=0
}
if(!m.held)m.pulse=max(0,m.pulse-dt)
if(m.phase==='burn'&&!m.held){
if(!m.fire){m.fire=true;signal('release',m)}
m.fuel-=dt
if(m.fuel<=0){phase('close');m.pulse=0;m.fire=false}
}
const goal=m.phase==='close'?0:m.ultimate&&['return','burn'].includes(m.phase)?7:1+m.level*2
if(m.mesh!==goal){
m.gate++
const wait=m.phase==='close'?10:m.mesh%2===0?19:13
if(m.gate>=wait){
m.mesh+=Math.sign(goal-m.mesh);m.gate=0
if(m.mesh%2&&m.phase!=='close')m.settle=.39
}
}else m.gate=0
if(m.phase==='close'&&!m.mesh){
phase('off');m.level=0;m.held=false
if(m.pending){const digit=m.pending;m.pending=0;arm(digit)}
}
}
return {m,arm,advance,addPoints}
}
function rival(c,roll){
const {min,max,abs,sign,floor}=Math
const kit=projection(c.id%3,()=>{})
const rand=()=>roll(c)
const steady=c.trait==='稳健',risk=c.trait==='冒险',eager=c.trait==='激进'
const skill=(steady?.86:eager?.62:risk?.68:.53)+rand()*.11
const start=rand(),lift=.45+.2*rand(),luck=.9+rand()*.2
c.pace+=start*132;c.mod=kit.m
Object.assign(c,{gas:true,pedal:1,punch:0,diceDrive:0,drifting:false,corner:0,slide:0,bank:0,chargeExit:0,skill})
if(start>.78){c.burst=1.72;c.power=.6+start*.4}
const reg=registerDice(({value,pair,combo,triple})=>{
c.onRead?.(value,pair)
c.diceDrive=min(34,c.diceDrive+value*3.4)
const jet=pair&&value===6?3:pair?.55:value===6?.32:0
if(c.drifting)c.bank=min(4,max(c.bank+.5*jet,jet))
else c.punch=max(c.punch,jet)
if(combo&&combo%5===0)c.reserveTime=8
if(triple)kit.arm(value)
})
c.dice=reg.state
const due=[1.57,1.83,2.1]
let extra=.4,clock=0
return function step(k,dt){
if(!c.corner&&abs(k)>lift){
c.corner=sign(k);c.drifting=!c.z&&rand()<skill
}
if(c.corner&&(abs(k)<.31||c.corner*k<0)){
if(c.drifting)c.punch=max(c.punch,c.chargeExit+c.bank)
c.corner=0;c.drifting=false;c.chargeExit=c.bank=0
}
c.gas=!c.drifting
c.slide+=((c.drifting?c.corner:0)-c.slide)*.085
c.pedal+=((c.gas?1:0)-c.pedal)*(c.gas?.133:.41)
if(c.drifting)c.chargeExit=min(.83,c.chargeExit+dt*1.16)
c.punch=max(0,c.punch-dt);c.diceDrive*=.977
c.reserveTime=max(0,c.reserveTime-dt)
const speed=min(1.23,max(.45,c.v/340))*(.79+.21*c.pedal)*luck
for(let j=0;j<3;j++){
ageDie(reg.state,j,dt)
if((due[j]-=dt*speed)>0)continue
due[j]+=.69+rand()*.7
reg.read(j,1+floor(rand()*6))
}
if(kit.m.phase!=='off'){
clock+=180*dt
while(clock>=1){clock--;kit.advance(c)}
if(kit.m.phase==='roll'){
extra-=dt*speed
if(extra<=0){const face=1+floor(rand()*6);kit.addPoints(face);c.onGhost?.(face);extra=.68+rand()*.59}
}else extra=.41
}
}
}
function createCircuit({seed=Date.now(),meters,grid=false,events=false,laps=3,lapMeters,theme,sky,duo=false,knockout=false}={}){
const {min,max,sin,cos,abs,atan,round}=Math
const clamp=(x,a,b)=>max(a,min(b,x))
function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const scale=7.2,dt=1/100,lane=54,bodyWidth=51,gate=grid?213:0
const sand=theme?theme==='desert':events&&random()<.5
const first=sand?-2:-1
lapMeters??=events?(sand?1740:1580)+40*(Math.floor(random()*5)-2):1600
const lapLength=lapMeters*scale,finish=meters===undefined?gate+laps*lapLength:meters*scale
const phase=random()*6.28,mirror=random()>.5?1:-1
const track=buildTrack(lapLength,Math.floor(random()*3),mirror,sand)
const bend=s=>track.bend(s-gate)
const lapOf=c=>Math.min(laps,1+Math.max(0,Math.floor((c.s-gate)/lapLength)))
const gateAt=i=>gate+i*lapLength
const gridLanes=sand?[0,-1,2,1,-2,1,-1]:[0,1,2,0,1,2,-1]
const cars=[[0,242],[105,226],[32,237],[177,233],[-32,251],[-79,247],[-98,250]].map(([s,v],id)=>({
id,s,look:0,nod:0,glance:0,nextLook:0,passed:null,gridLane:gridLanes[id],lane:gridLanes[id],l:gridLanes[id]*lane,v,target:v,pace:(random()-.5)*7,theta:0,lean:0,side:0,
burst:0,power:0,cycle:random()*6.28,attack:1+random()*2,settle:random()*.3,
brake:0,slip:0,trail:[],draft:false,finished:0,prevS:s,splits:[],reserveTime:0
}))
if(knockout){
cars.push({...cars[6],id:7,l:0,lane:0,gridLane:0,s:-159,prevS:-159,trail:[],splits:[],cycle:random()*6})
}
for(const c of cars)c.human=!c.id||(duo&&c.id===1)
if(grid)for(let c of cars)c.v=c.target=0
const hero=cars[0];hero.rng=seed>>>0
for(const c of cars)if(c.human)Object.assign(c,{gas:false,pedal:0,diceDrive:0,corner:0,slide:0,drifting:false,bank:0,
driftCharge:0,punch:0,exitTime:0,exitCount:0,readyExit:0})
function throttle(down){hero.gas=!!down}
function scan(value,pair,h=hero){
h.diceDrive=min(34,h.diceDrive+value*3.4)
const jet=pair&&value===6?3:pair?.55:value===6?.32:0
if(!jet)return false
if(h.drifting){
h.bank=min(4,max(h.bank+jet*.5,jet));return true
}
h.punch=max(h.punch,jet)
if(pair)h.secondJet=.29
return false
}
function driver(c,k){
c.pedal+=((c.gas?1:0)-c.pedal)*(c.gas?.133:.41)
c.diceDrive*=.977
c.punch=max(0,c.punch-dt)
c.exitTime=max(0,c.exitTime-dt)
if(c.corner&&(abs(k)<.32||k*c.corner<0)){
if(c.driftCharge>.08||c.bank){
c.punch=min(5,c.punch+c.bank+.64*c.driftCharge)
if(c.bank>=1)c.secondJet=.26
c.exitTime=.65;c.exitCount++
}
c.corner=0;c.driftCharge=c.bank=0
}
if(!c.corner&&abs(k)>.48)c.corner=Math.sign(k)
c.drifting=!!(c.corner&&!c.z&&c.v>158&&!c.stun)
if(c.drifting)c.driftCharge=min(1,c.driftCharge+dt*1.32)
c.slide+=((c.drifting?c.corner*clamp(abs(k)*1.3,.58,1):0)-c.slide)*.093
}
const lineup=[0,1,2,3,4,5]
for(let i=5;i>0;i--){
const pick=Math.floor(random()*(i+1));[lineup[i],lineup[pick]]=[lineup[pick],lineup[i]]
}
for(const c of cars.slice(1)){
const slot=lineup[(c.id-1)%6]
c.cruise=(events?[307,304,300,297,291,281]:[320,311,303,294,281,255])[slot]+(random()-.5)*(slot===0?16:9)
c.turnCost=10+random()*22
c.sprintAt=finish-(180+random()*145)*scale
c.reserve=13+random()*18
c.rng=Math.floor(random()*4294967296)
}
function roll(c){
c.rng=(Math.imul(c.rng,1664525)+1013904223)>>>0
return c.rng/4294967296
}
const world=raceWorld(cars,random,lapLength,gate,events,track,sky)
const pilots=cars.map(c=>events&&!c.human?rival(c,roll):null)
for(const c of cars)c.edgeTime=0
let elapsed=0,tick=0,accum=0,podium=[],rank=4,prevRank=4,pass=0
function order(){
return cars.slice().sort((a,b)=>a.finished&&b.finished?a.finished-b.finished:b.s-a.s)
}
function section(){
if(abs(bend(hero.s+78))>.53)return 1
if(cars.some(c=>c.id&&c.s>hero.s&&c.s-hero.s<110))return 2
return 0
}
function boost(power,duration,kind=0,double=false){
const tail=hero.power*clamp(hero.burst/.48,0,1)
hero.power=max(power,tail);hero.burst=max(hero.burst,duration);hero.settle=0;hero.kind=kind
if(double){hero.afterburn=.2;hero.secondJet=.31}
}
function reward(combo,h=hero){
if(combo>0&&combo%5===0){h.reserveTime=8;return true}
return false
}
function nextLane(p,k){
let here=p.lane,space=Infinity
for(let o of cars)if(!o.finished&&o!==p&&world.sameLevel(o,p)&&o.s>p.s&&(abs(o.l-p.l)<44||o.lane===here))space=min(space,o.s-p.s)
const attack=p.burst>0||p.reserveTime>0||p.surge>0||p.punch>0
const outer=i=>i===first||i===2
const centered=i=>Math.abs(i*lane-track.center)/lane
const bias=i=>(k*(i-track.center/lane)*26-centered(i)*9-
(outer(i)?28+min(1,p.edgeTime)*60:0))
if(space>190&&!outer(here)&&abs(k)<.48&&(!sand||here===0))return
let best=min(space,195)+bias(here)+(attack||p.trait==='激进'?9:17),dest=here
for(let alt of [here-1,here+1]){
if(alt>2||alt<first)continue
let clear=Infinity
for(let o of cars)if(!o.finished&&o!==p&&world.sameLevel(o,p)&&(abs(o.l-alt*lane)<bodyWidth||o.lane===alt)){
let gap=o.s-p.s,pred=gap+(o.v-p.v)*.75
if(gap<0){if(max(gap,pred)>-72){clear=-500;break}}
else{if(min(gap,pred)<78){clear=-500;break}clear=min(clear,gap)}
}
let score=min(clear,195)+bias(alt)
if(clear>0&&score>best){best=score;dest=alt}
}
if(dest!==here){p.lane=dest;p.settle=.35+roll(p)*.23}
}
function step(){
tick++;elapsed=tick*dt
world.tick(elapsed)
let field=order()
for(const c of field)c.prevS=c.s
for(let c of field){
if(c.finished)continue
if(c.human){c.reserveTime=c.reserveTime<=.010001?0:c.reserveTime-dt;c.afterburn=max(0,(c.afterburn||0)-dt);if(c.secondJet>0){c.secondJet-=dt;if(c.secondJet<=0)c.afterburn=.28}}
c.burst=max(0,c.burst-dt);c.settle-=dt;c.attack-=dt
world.update(c)
const k=bend(c.s+32)
if(c.human){driver(c,k);fourCycle(c,cars,dt)}
else pilots[c.id]?.(k,dt)
c.lane=clamp(c.lane,first,2)
const outside=c.lane===first||c.lane===2
c.edgeTime=outside?c.edgeTime+dt:0
const prey=world.intercept(c)
if(!c.launched&&!prey&&c.settle<=0&&abs(c.l-lane*c.lane)<(outside?24:13)&&(tick+c.id*2)%7===0)nextLane(c,k)
if(prey)c.lane=clamp(round(prey.l/lane),first,2)
else if(c.forced!=null)c.lane=clamp(c.forced,first,2)
const preview=bend(c.s+145+c.v*.29)
const apex=10*k-6*preview+5*(c.slide||0)
const line=apex+sin(elapsed*2.8+c.cycle)*(sand?3:2)
const half=track.half-30-min(5,c.edgeTime*4)
const steering=c.human&&c.steerUntil>elapsed&&(c.gas||c.tripSteer)&&c.forced==null
const huntLine=c.four?.aim!=null&&c.bypass==null
const aim=track.center+clamp((c.bypass!=null?c.bypass:huntLine?c.four.aim:steering?c.hand:prey?prey.l+prey.side*.07:c.lane*lane+line)-track.center,-half,half)
let desired=clamp((aim-c.l)*(c.skate>0?2:6)+c.kick,-154,154)
if(huntLine){
desired=clamp((aim-c.l)*11,-310,310)
c.side+=(desired-c.side)*.29
}else c.side+=(desired-c.side)*(c.z>0?.024:.124*world.grip)
let to=clamp(c.l+c.side*dt,track.center-track.half+24,track.center+track.half-24)
for(let o of field)if(!o.finished&&c!==o&&world.sameLevel(c,o)&&abs(o.s-c.s)<76&&abs(o.l-to)<bodyWidth&&abs(o.l-to)<abs(o.l-c.l)){
world.brush(c,o,true);c.side=0;to=c.l;c.lane=round(c.l/lane);c.settle=.25;break
}
if(!huntLine&&(c.z>16||c.launched)&&c.vz<0){
const landIn=(Math.sqrt(c.vz*c.vz+976*c.z)+c.vz)/488
const blocked=l=>field.some(o=>o!==c&&!o.finished&&o.z<15&&abs(o.l-l)<bodyWidth&&abs(o.s-c.s+2*(o.v-c.v)*landIn)<76)
if(blocked(c.l)){
const options=[-2,-1,0,1,2].filter(i=>i>=first&&!blocked(i*lane)).sort((a,b)=>abs(c.l-a*lane)-abs(c.l-b*lane))
if(options.length){
c.lane=options[0];c.settle=.35
to+=clamp(c.lane*lane-to,-1.85,1.85)
}
}
}
c.l=to
let gap=Infinity,ahead=null
for(let o of field){
if(o.finished||o===c||!world.sameLevel(c,o)||o.s<=c.s||abs(o.l-c.l)>=bodyWidth)continue
if(o.s-c.s<gap){ahead=o;gap=o.s-c.s}
}
c.draft=gap<165
if(!events&&c.id&&c.attack<=0){
c.attack=3.4+roll(c)*2.8
c.power=.58+roll(c)*.49;c.burst=.92+roll(c)*.86;c.settle=0
}
const hunt=sin(elapsed*.92+c.id*2.38)
let target=!c.human?c.cruise+sin(elapsed*1.47+c.cycle)*12+hunt*14-abs(k)*c.turnCost:
256+sin(elapsed*1.63+phase)*7-abs(k)*12
if(c.draft)target+=8
if(c.burst>0){
if(!c.human)target+=c.power*61
else target=max(target,247+c.power*79*clamp(c.burst/.48,.05,1)+(c.kind===2&&c.draft?13:0)-(c.kind===1?1:9)*abs(k))
}
if(c.human){
const curve=abs(k)
const coast=237+c.diceDrive+(c.draft?7:0)
const cruise=coast+c.pedal*(91-85*curve)-curve*11+abs(c.slide)*(15+9*c.pedal)
target=c.burst>0?max(target,cruise):cruise
if(c.punch>0)target+=min(1,c.punch/.23)*(c.gas?60:32)
if(c.exitTime>0&&c.gas)target+=24*min(1,c.exitTime*3)
if(c.reserveTime>0)target+=min(1,c.reserveTime/1.6)*23
}
if(!c.human&&events){
target+=c.diceDrive*.54+abs(c.slide)*13+(c.reserveTime>0?23:0)
if(c.punch>0)target+=min(1,c.punch/.23)*(c.drifting?24:56)
}
if(!c.human&&c.s>c.sprintAt){
target+=c.reserve
c.sprinting=c.reserve>15
}
if(c.human&&c.afterburn>0)target=min(390,target+45*min(1,c.afterburn*4))
target=world.drive(c,target)
const mod=c.mod
let pull=0
if(mod&&mod.phase!=='off'&&mod.phase!=='close'&&!mod.held){
if(c.four){
const [thrust,limit]=fourDrive(c)
pull=thrust;target=min(limit,target+pull)
}else{
const full=mod.ultimate&&mod.fire
const jet=mod.pulse>0?24+mod.last*3:0
const final=mod.fire?(full?44:18+mod.level*7):0
const special=prey?65:full?(mod.kit===0?22+46*(1-min(1,abs(k))):
mod.kit===1?37:19+min(1,abs(k))*56+(c.land>0?46:0)):0
pull=(jet+final+(mod.level>=2?24:0)+special)*(.55+.45*c.pedal)
target=min(full||prey?493:447,target+pull)
}
}
if(huntLine&&c.four.seek){target=min(464,max(target,c.four.seek));pull=max(1,pull)}
if(ahead&&gap<132&&!(prey===ahead&&abs(c.l-ahead.l)<=36)){
const safe=ahead.v+(gap-(c.burst?77:95+12*sin(elapsed*1.7+c.cycle)))*1.04
target=min(target,safe)
}
if(c.stun>0)target=min(target,166)
if(c.safety>0)target=min(target,260)
if(c.launched)target=min(target,c.v-12)
target=max(90,target);c.target=target
const thrust=grid&&elapsed<1.4?(c.human&&c.burst?205+155*c.power:182+c.pace):c.burst?440:154
const decel=c.human&&!c.gas&&gap>145?101:247
let accel=clamp((target-c.v)*(c.burst?8:4),-decel,pull>0?425:c.punch>0?365:mod?.mesh>=3?thrust+100:thrust)
c.pitchLock=max(0,(c.pitchLock||0)-dt)
c.pitchTime=max(0,(c.pitchTime||0)-dt)
if(!c.pitchLock&&c.z===0&&(accel>372&&c.power>2.03||accel<-235&&gap<77&&c.v-ahead.v>52)){
c.pitchLock=3.6;c.pitchTime=.28;c.pitchDir=accel>0?1:-1
}
c.loadPitch=c.pitchTime?c.pitchDir*.078*sin(Math.PI*c.pitchTime/.28):0
c.brake=max(c.brake-dt,accel<-82?.13:0)
if(c.launchShift&&elapsed>=.41){
c.launchShift=false
if(!c.stun&&gap>110)c.v+=Math.min(34,Math.max(0,target-c.v))
}
c.v+=accel*dt
c.s+=c.v*2*dt
for(let o of field){
if(o.finished||o===c||!world.sameLevel(c,o)||o.prevS<=c.prevS||abs(o.l-c.l)>=bodyWidth)continue
if(o.s-c.s<70+18*c.blade&&world.launch(c,o))continue
if(o.s-c.s>=70)continue
world.brush(c,o,false)
c.s=max(c.prevS,o.s-70);c.v=min(c.v,o.v)
}
const cur=bend(c.s),steer=atan(c.side/(2*max(c.v,55)))
c.slip=cur/world.grip*clamp((c.v-160)/115,.36,1)*(1+.24*sin(c.cycle))
if(c.slide)c.slip+=c.slide*.79
c.theta+=(steer+c.slip*(c.human?.255:.28)-c.theta)*.148
c.lean+=(clamp(cur*1.8+(desired-c.side)/180,-1,1)-c.lean)*.1
if(tick%3===0){
c.trail.push({s:c.s-22,l:c.l-(sin(c.theta))*28,ground:c.z<2,skid:abs(c.slip)>.28||c.brake>0})
if(c.trail.length>(c.paintKit>=16?24:13))c.trail.shift()
}
const lapGate=gateAt(c.splits.length+1)
const crossing=at=>elapsed-dt+(at-c.prevS)/(c.s-c.prevS)*dt
if(c.s>=lapGate)c.splits.push(crossing(lapGate))
if(c.s>=finish){c.finished=crossing(finish);c.s=finish;podium.push(c)}
}
if(podium.length>1)podium.sort((a,b)=>a.finished-b.finished)
const rows=order();world.record(rows,finish)
for(const c of cars){
c.glance=max(0,c.glance-dt)
for(const o of cars){
if(c===o||c.finished||o.finished||o.prevS<c.prevS||o.s>=c.s||abs(o.l-c.l)<23)continue
if(elapsed<c.nextLook)continue
c.nextLook=elapsed+(c.id?2.6:1.35)
c.glance=c.id?.32:.59;c.passed=o.id;c.lookSide=Math.sign(o.l-c.l)*mirror
}
const other=cars[c.passed]
if(c.glance>0&&other.s>c.s+1)c.glance=0
const back=c.glance>0?c.lookSide*min(c.id?1.25:2.04,1.57+Math.atan2(c.s-other.s,abs(other.l-c.l))+.10):0
c.look+=clamp((back-c.look)*.18,-.091,.091)
if(abs(c.look)<.005)c.look=0
c.nod=c.land>0?-2*sin(c.land/.3*Math.PI):c.z>0?min(4,c.z*.13):0
}
let current=rows.indexOf(hero)+1
if(current!==rank){prevRank=rank;rank=current;pass=elapsed}
}
function advance(seconds){
accum+=seconds
while(accum+1e-10>=dt&&(!hero.finished||knockout||duo&&!cars[1].finished)){accum-=dt;step()}
}
return {world,cars,hero,mirror,finish,track,gate,lapLength,lapOf,gateAt,laps,throttle,scan,reward,bend,advance,boost,section,order,
get elapsed(){return elapsed},get remainder(){return hero.finished?0:accum},get rank(){return rank},get lastRank(){return prevRank},
get pass(){return pass},get results(){return podium},get remaining(){return max(0,(finish-hero.s)/scale)}}
}
const nightRGB=[[14,38],[20,40],[34,44]].map(([base,p])=>
Uint8Array.from({length:256},(_,v)=>base+floor(p*v/100)))
function nightWord(v){
return (0xff000000|(nightRGB[2][(v>>>16)&255]<<16)|(nightRGB[1][(v>>>8)&255]<<8)|nightRGB[0][v&255])>>>0
}
function nightCol(c){
if(c[0]!=='#'||c.length<7)return c
const r=parseInt(c.slice(1,3),16),g=parseInt(c.slice(3,5),16),b=parseInt(c.slice(5,7),16)
const a=c.length>7?parseInt(c.slice(7,9),16)/255:1
return 'rgba('+nightRGB[0][r]+','+nightRGB[1][g]+','+nightRGB[2][b]+','+a+')'
}
const nightSpriteCache=new WeakMap()
function nightSprite(src){
if(nightSpriteCache.has(src))return nightSpriteCache.get(src)
const out=deviceIO.surface();out.width=src.width;out.height=src.height
const q=context2D(out);q.drawImage(src,0,0)
const img=q.getImageData(0,0,out.width,out.height),d=img.data
for(let i=0;i<d.length;i+=4){
if(!d[i+3])continue
d[i]=nightRGB[0][d[i]];d[i+1]=nightRGB[1][d[i+1]];d[i+2]=nightRGB[2][d[i+2]]
}
q.putImageData(img,0,0)
nightSpriteCache.set(src,out);return out
}
function roadItems(field,distance,X,Y,cx){
const w=field.world,sand=field.track.sand
for(let o of w.zones){
const at=distance+w.delta(o.s,w.mod(distance)),y=round(Y(at))
if(y>480||y+o.len<0)continue
const h=o.half
if(o.type==='strip'){
for(let i=0;i<o.len;i++){
const x=round(X(at-i,o.l)),j=i%34
rect(x-h,y+i,h*2,1,sand?'#9354327d':'#1d1c2b60')
for(const d of [-1,1]){
rect(x+d*h-1,y+i,2,1,i%13<9?'#e5ba68':'#54443f')
if(j<29){
const a=min(h-5,max(0,(j-10)*2.4)),b=min(h-5,j*2.4)
if(b>a)rect(x+(d>0?a:-b),y+i,b-a,1,j<3?'#ffea97':j>23?'#de8e32':'#f5b831')
}
}
for(let n=0;n<4;n++)rect(x-h+3+((i*79+n*23)%91),y+i,2,1,sand?'#bd774b':'#514951')
}
continue
}
for(let i=0;i<o.len;i++){
let x=round(X(at-i,o.l)),u=i/o.len,hw=round(h-5*(1-u))
const ochre=['#ffe199','#efb56b','#dfa15d','#da9050','#c77c44','#ba6a3c']
if(sand){
const key=min(5,floor(u*6+((i*19)%7)/18))
rect(x-hw,y+i,2*hw,1,ochre[key]+(u>.68?'76':'cd'))
for(let k=0;k<8;k++)rect(x-hw+((k*77+i*31)%(2*hw-6)),y+i,3,1,'#85432552')
for(let d of [-1,1]){
rect(x+d*hw-2,y+i,5,1,d<0?'#f6b667':'#a25939')
if(i%15<10)rect(x+d*(hw-7),y+i,3,1,'#97462e')
}
}else{
rect(x-hw,y+i,hw*2,1,i%10===0?'#2f3039':i%10===1?'#858483':i<44?'#6c6d73':'#585862')
for(let d of [-1,1]){
rect(x+d*hw-4,y+i,8,1,i%20<10?'#efe3b4':'#c44834')
rect(x+d*(hw-9),y+i,2,1,'#2f3040')
}
}
for(let d of [-1,1])for(let k=23;k<hw;k+=49)rect(x+d*k,y+i,4,1,'#492e331f')
if(i<3)rect(x-hw,y+i,hw*2,1,sand?'#ffdc8b':'#f0d6a6')
}
for(let d of [-1,1]){
let a=round(X(at,o.l)+d*h),nc=c=>w.night?nightCol(c):c
rect(a-1,y-17,3,18,nc('#4d3032'));rect(a-1,y-18,2,8,nc('#fff1ca'))
for(let k=0;k<9;k++)rect(a+d*(k+1),y-18+(k>>1),1,9-k,nc('#c33d25'))
}
}
}
let flashLevel=0,flashNext=4+cosmeticRandom()*4,flashStart=-9,flashDouble=false,flashClock=0,flashPrev=0
function lightning(w,t){
if(!(w.wet&&w.night)){flashLevel=0;return 0}
flashClock+=max(0,min(.1,t-flashPrev));flashPrev=t
if(flashClock>=flashNext){flashStart=flashClock;flashDouble=cosmeticRandom()<.3;flashNext=flashClock+8+cosmeticRandom()*7}
const u=flashClock-flashStart
const pulse=(at,peak)=>{const v=u-at;return v<0?0:peak*(v<.4?v/.4:Math.exp(-(v-.4)*1.1))}
flashLevel=reduceMotion?0:min(.32,pulse(0,.30)+(flashDouble?pulse(.9,.14):0))
return flashLevel
}
function climate(field,batch){
const W=field.travel?708:360,H=field.travel?752:474,w=field.world,t=field.elapsed
if(w.rule==='夕照')rect(0,0,W,H,'#fc653322')
const flash=lightning(w,t)
if(flash>.01)rect(0,0,W,H,'rgba(186,214,255,'+(flash*.55)+')')
if(w.wet){
if(!w.night&&!field.travel)rect(0,0,W,H,'#37446738')
if(reduceMotion)return
const rain=w.weather
const base=floor(field.hero.s/2)
for(let i=0;i<130;i++){
const x=(i*91+i*i*19)%(W-4),y=((i*89+base)%H)
rect(x,y,3+i%7,1,'rgba(190,220,245,'+(.05+.1*rain+flash*.25)+')')
}
for(let i=0;i<46*rain;i++){
const cycle=(t*(1.6+(i%5)*.23)+i*.618)%1
const x=(i*137.5+i*i*7.3)%W
const y=((i*211.7+field.hero.s)%H+H)%H
const r=1+cycle*5,a=.5*(1-cycle)*rain
seg(x-r,y,x-r*.4,y-1,'rgba(200,228,250,'+a+')',1)
seg(x+r*.4,y-1,x+r,y,'rgba(200,228,250,'+a+')',1)
seg(x-r*.7,y+2,x+r*.7,y+2,'rgba(170,205,235,'+(a*.7)+')',1)
if(cycle<.3)rect(x,y-3,1,2,'rgba(220,240,255,'+(a+.15)+')')
}
for(let car of batch){
const c=car.c
if(c.z>1||c.v<90||car.y>H-24)continue
const strength=min(1,c.v/360)*rain
for(let side of [-1,1])for(let j=0;j<4;j++){
const u=(t*5+j*.25+c.id*.27)%1
const x=car.x+side*(15+u*7)-sin(car.angle)*24
const y=car.y+24+u*(9+strength*15)
rect(x,y,2,2+floor(3*u),'rgba(170,202,224,'+(.3*strength*(1-u))+')')
}
ellipse(car.x,car.y+30,17,5,'rgba(160,195,230,'+(.10+.12*rain+flash*.2)+')')
for(let j=0;j<7;j++){
const u=(t*7+j*.37+c.id*.61)%1
if(u<.55)rect(car.x-14+((j*53+c.id*29)%29),car.y-16+((j*37)%30),2,1,'rgba(225,242,255,'+(.55*(1-u))+')')
}
}
for(let layer=0;layer<2;layer++){
const n=floor((layer?95:130)*rain),speed=layer?620:430,len=layer?16:10
const alpha=(layer?.5:.3)+flash*1.2,slant=layer?4:2.5
for(let i=0;i<n;i++){
const y=((i*139.7+i*i*5.17+t*(speed+(i%5)*37))%(H+26))-14
const x=((i*61.3+i*i*13.51+t*(speed*.16))%(W+36))-18
seg(x,y,x-slant,y+len,'rgba(185,220,248,'+alpha+')',layer?2:1)
}
}
}
}
function effects(c,x,y,angle,t,car){
g.save();g.translate(x,y);g.rotate(angle)
if(c.armor>0){rect(-19,-24,38,4,'#364464');rect(-17,-24,34,2,'#d7ffff')}
if(c.scrape>0)for(let i=0;i<11;i++){
const v=i%2?1:-1,u=(t*3+i*.27)%1
seg((18+u*9)*v,u*29,(20+u*10)*v,u*29+6,i%2?golden:'#fffbd5',2)
}
g.restore()
}
function badlands(canvas,TW,TH,rgb){
let seed=60139
const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const tex=new Uint32Array(TW*TH)
for(let y=0;y<TH;y++){
const line=(x,w,col)=>{let i=y*TW+TW/2+round(x);tex.fill(rgb(col),i,i+round(w))}
line(-TW/2,TW,'c87c49')
const offset=3*sin(y*PI/32)+sin(y*PI/128)*5
for(let x=-350;x<=320;x+=28){
line(x+offset,15,'d58950')
if(rnd()<.3)line(x+rnd()*20,3,'a45d3c')
}
for(let d of [-1,1]){
const edge=134+offset*d*.5+sin(y*.17)*2+rnd()*3
line(d>0?95:-edge-7,edge-88,'ac5f40')
line(d>0?95:-edge,edge-95,'e19957')
if(rnd()<.5)line(d*(edge+2),rnd()*4,'ffca75')
}
line(-131,262,'e9ae6a')
for(let i=0;i<18;i++){
let x=-120+14*i+sin(y*PI/128+i*37)*6
line(x,i%4?5:8,i%3?'e5a766':'efb571')
line(x-1,1,'de9f5e')
}
for(let d of [-1,1])for(let k=0;k<3;k++){
const x=d*(27+k*46)+sin(y*PI/256)*9+offset*.62
for(let a of [-12,12]){
line(x+a,3,'dd9e5c')
if((y+k)%8<3)line(x+a,4,'d89757')
}
}
for(let j=0;j<24;j++){
let x=rnd()*258-129
line(x,rnd()*2+1,j%2?'f4bc75':'d99456')
}
}
function prop(kind,id){
const c=canvas(116,132),p=context2D(c)
const b=(x,y,w,h,col)=>{p.fillStyle='#'+col;p.fillRect(round(56+x),round(85+y),round(w),round(h))}
function stone(x,y,r,h){
const cuts=Array.from({length:9},()=>rnd()*.24)
for(let j=0;j<h+2*r*.5;j++){
let u=j/h,a=u<1?1:.99-(u-1)*h/r*2
let width=round((.78+.22*min(u,1))*r*Math.sqrt(max(0,1-(1-a)**2)))
let left=round(x-width+sin(j*.35)*1.2),right=round(x+width+cos(j*.29)*1.5)
let row=y-h+j
if(j<h){
const t=j/(r+1)
const stripe=j<2?'ffc276':j<5?'ed8143':t<.33?'bc5032':t<.45?'813539':t<.72?'c95630':t<.88?'e0783c':'a53d2e'
b(left-1,row,right-left+3,1,'5d3038');b(left,row,right-left,1,stripe)
b(left,row,r*.18+1,1,'f3934b')
b(right-r*.47,row,.47*r,1,j<4?'ae4730':j<8?'7a3130':'70303a')
for(let k=0;k<7;k++){
let xx=left+(right-left)*(.09+.12*k)
if(j>cuts[k]*h*2)b(xx+sin(k+j*.12),row,1+cuts[k+1]*r,1,k%2?'933533':'813333')
}
}else b(left,row,right-left,1,j<h+3?'9e3c28':'7c3831')
}
const depth=r*.48
for(let j=-floor(depth);j<=depth;j++){
let w=round(.81*r*Math.sqrt(1-(j/depth)**2)+rnd()*2)
b(x-w-1,y-h+j,2*w+2,1,'87302d')
b(x-w,y-h+j,2*w,1,j>depth*.6?'f58c43':'ef8443')
b(x-w,y-h+j,2+round(rnd()*3),1,'ffbc63')
if(j<-depth*.5)b(x-w+1,y-h+j,w,1,'ffac55')
if(rnd()>.44)b(x+rnd()*w-w*.5,y-h+j,rnd()*w*.4+1,1,'d56234')
}
}
if(kind===0){
stone(-8,-8,27,27+id%3*11);stone(13,-1,16,21+id%4*6)
stone(-17,10,13,14);stone(3,12,8,7)
}else if(kind===1){
const stem=(x,y,h,w)=>{
b(x,y+2,w,h-2,'343e36');b(x+1,y,w-2,h-1,'24584a')
b(x+1,y+2,w-3,h-4,'418054');b(x+1,y+2,2,h-6,'a9b960');b(x+4,y+3,1,h-5,'2d654a')
for(let i=5;i<h-4;i+=6)b(x+2,y+i,1,1,'ffde8b')
}
b(-11,-14,24,6,'254837');b(-10,-14,22,3,'7f984c')
stem(-15,-24-id%5,15+id%5,7);stem(9,-30+id%7,21-id%7,7);stem(-4,-38+id%6,39-id%6,10)
b(-2,-39+id%6,4,4,'e54b29');b(-1,-40+id%6,2,2,'ffe37e')
stone(7,3,5,3)
}else{
stone(-7,-3,10,5+id%5);stone(6,0,6,5)
for(let k=-6;k<=6;k++){
let h=6+rnd()*10
for(let i=0;i<h;i++)b(-1+k*i/8,4-i,2,1,k%2?'826339':'dec05e')
}
}
const out=canvas(116,132),q=context2D(out)
q.drawImage(c,10,10);q.globalCompositeOperation='source-in';q.fillStyle='#59273870';q.fillRect(0,0,116,132)
q.globalCompositeOperation='source-over';q.drawImage(c,0,0)
return out
}
const bank=Array.from({length:3},(_,i)=>Array.from({length:6},(_,j)=>prop(i,j)))
let bankNight=null
function edges(S,Y,cx,night,height=474){
if(night&&!bankNight)bankNight=bank.map(row=>row.map(nightSprite))
const sprites=night?bankNight:bank,nc=c=>night?nightCol(c):c
for(let n=floor(S(-50)/54);n*54>S(height+105);n--){
let s=n*54,x=cx(s),y=Y(s)
for(const d of [-1,1]){
let k=(n+16384+(d<0?3:0))%16
const type=[0,0,2,1,2,0,2,2,1,2,0,0,0,1,2,2][k],id=(n*17+65538+d*3)%6
const u=x+d*(type===0?174+id:149+id)
g.drawImage(sprites[type][id],round(u)-56,round(y)-85)
if(k%4===2){
rect(x+d*138,y-12,3,13,nc('#603636'));rect(x+d*138,y-12,3,5,nc('#fff0be'))
rect(x+d*138,y-7,3,3,nc('#dc4226'))
}
}
}
}
return {tex,edges}
}
function makeheadlights(wide=false){
const W=wide?300:180,H=wide?420:237,energy=new Float32Array(W*H)
const screen=deviceIO.surface()
screen.width=W;screen.height=H
const q=context2D(screen),image=q.createImageData(W,H),out=new Uint32Array(image.data.buffer)
const pack=(r,g,b,a=255)=>(a<<24)|(round(b)<<16)|(round(g)<<8)|round(r)
const warm=new Uint32Array(512)
for(let i=0;i<512;i++){
const e=i/(i+88),b=e*e
warm[i]=pack(105*b,96*b,77*b)
}
function cast(car,batch,sand,wet){
const {x,y,c,angle,a,pitch}=car,hh=c.z+c.bob
const dx=sin(angle),dy=-cos(angle)*.797
const scale=(sand?.89:1)*(c.id?.82:1)*max(.63,min(1.23,1+pitch*1.14))
const strength=(sand?.79:1)*(c.id?.76:1)*(1-c.z*.009)*max(.26,1-max(0,pitch-.08)*2)
for(let side=0;side<2;side++){
const [xx,yy]=a.lamps[side],ox=(x+xx)*.5,oy=(y+yy-hh)*.5
const beam=Math.atan2(dx,-dy)+(side?1:-1)*.042,ux=sin(beam),uy=cos(beam)
if(oy<0||oy>H+136)continue
const blocks=[]
for(let b of batch){
if(b===car||b.c.z>21)continue
const vx=b.x*.5-ox,vy=oy-(b.y+21)*.5
if(vy<2||vy>115)continue
const mid=vx/vy,r=(9+4*Math.abs(sin(b.angle)))/vy
if(Math.abs(mid*uy-ux)>r+.72)continue
blocks.push({mid,r,vy})
}
const limit=122*scale
for(let j=max(0,floor(oy-limit));j<=min(H-1,floor(oy+4));j++){
let v=oy-j,mid=ox+v*ux/uy,spread=12+max(0,v)*.83
const lo=max(0,floor(mid-spread)),hi=min(W-1,round(mid+spread))
for(let i=lo;i<=hi;i++){
const h=i-ox,z=h*ux+v*uy
if(z< -4||z>=limit)continue
const dist=max(0,z),lateral=h*uy-v*ux
const d=dist/scale,w=2.75+.194*d
const r2=lateral*lateral/(w*w)
if(r2>16)continue
const beamCore=1/(1+.85*r2+.47*r2*r2)
const edge=max(0,(16-r2)/16)
const fall=1/(1+.00072*d*d)
let flux=(beamCore+.25/(1+.13*r2))*edge*fall*min(1,(z+4)*.19)*min(1,(limit-z)*.032)
for(let k=0;k<blocks.length;k++){
const b=blocks[k]
if(v<=b.vy)continue
const pen=1.2+(v-b.vy)*.096
const inset=b.r*v-Math.abs(h-b.mid*v)
const f=min(1,max(0,.5+inset/(2*pen)))
flux*=1-.96*f*f*(3-2*f)*min(1,(v-b.vy)/4)
}
energy[j*W+i]+=strength*flux*151
}
}
}
}
let cone
function journeyBeams(batch,wet,field){
if(!cone){
cone=deviceIO.surface();cone.width=124;cone.height=202
const q=context2D(cone)
for(let y=0;y<202;y++){
const t=1-y/202,w=4+t*58
const a=q.createLinearGradient(62-w,0,62+w,0)
const l=(1-t)**2
for(const [k,b] of [[0,0],[.33,.35],[.5,.7],[.67,.35],[1,0]])a.addColorStop(k,'rgba(255,234,176,'+l*b+')')
q.fillStyle=a;q.fillRect(0,y,124,1)
}
}
g.save();g.globalCompositeOperation='lighter'
for(const b of batch){
const {x,y,c,a,angle}=b
if(c.launched||!c.id&&!field.travel?.lamps||c.id&&!field.world.night)continue
g.globalAlpha=c.id?.56:field.world.night?.85:.15
for(const [u,v] of a.lamps){
g.save();g.translate(x+u,y+v-c.z-c.bob);g.rotate(angle+(u>0?.05:-.05))
g.drawImage(cone,-62,-202);g.restore()
}
}
g.restore()
}
function illuminate(field,batch){
const {night,wet}=field.world
if(wide)return (night||field.travel?.lamps)&&journeyBeams(batch,wet,field)
if(!night)return
energy.fill(0)
for(let car of batch)if(!car.c.launched)cast(car,batch,field.track.sand,wet)
for(let car of batch){
const k=round((car.y+24)*.5)*W+round(car.x*.5)
car.lit=min(1,(energy[k]||0)/115)
}
const paint=(lut,mode)=>{
for(let k=0;k<energy.length;k++)out[k]=lut[min(511,energy[k]|0)]
q.putImageData(image,0,0);g.globalCompositeOperation=mode;g.drawImage(screen,0,0,W*2,H*2)
}
g.save();g.imageSmoothingEnabled=true;g.imageSmoothingQuality='low'
paint(warm,'lighter') // no night veil: ground uses baked night palette
g.restore()
if(wet){
const base=floor(field.hero.s/2)
for(let i=0;i<220;i++){
const x=(i*91+i*i*19)%179,y=((i*89+base)%237)
const e=energy[y*W+x]
if(e>22)rect(x*2,y*2,2+i%6,1,'rgba(255,241,201,'+min(.16,e/1000)+')')
}
}
}
const glows=new Map()
function glow(x,y,red,w,h,alpha){
if(!glows.has(red)){
const sprite=deviceIO.surface();sprite.width=sprite.height=64
const ctx=context2D(sprite),d=ctx.createImageData(64,64)
for(let k=0;k<4096;k++){
let r2=((k%64-31.5)**2+((k>>6)-31.5)**2)/1024
d.data.set([255,red?36:215,red?11:152,round(255*max(0,1-r2)**2/(1+11*r2))],4*k)
}
ctx.putImageData(d,0,0);glows.set(red,sprite)
}
g.globalAlpha=alpha;g.drawImage(glows.get(red),round(x-w),round(y-h),w*2,h*2)
}
function lamps(car,wet){
const {a,x,c}=car,y=car.y-c.z-c.bob
g.save();g.globalCompositeOperation='lighter'
for(let [u,v] of a.lamps){
glow(x+u,y+v-1,false,11,9,.58);g.globalAlpha=1
rect(x+u-2,y+v-2,4,2,'#ffe1ad')
}
for(let [u,v] of a.lights){
if(wet&&c.z<8)glow(x+u,y+v+16,true,6,21,.23)
glow(x+u,y+v,true,c.brake?16:10,c.brake?13:7,c.brake?.79:.48);g.globalAlpha=1
rect(x+u-2,y+v-1,5,2,'#ff3514')
}
g.restore()
}
return {illuminate,lamps,energy}
}
const headlights=makeheadlights()
function makecoast(wide=false){
const W=wide?708:360,H=wide?752:474,TW=wide?1280:768,TH=1024,half=TW/2
let seed=3719
const rand=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296)
const rgb=c=>{let n=parseInt(c,16);return (0xff000000|n>>16|(n&0xff00)|((n&255)<<16))>>>0}
const texture=new Uint32Array(TW*TH)
function strip(){
for(let j=0;j<TH;j++){
let start=j*TW
function line(x,w,c){texture.fill(rgb(c),start+half+x,start+half+x+w)}
let tide=147+round(6*sin(j*PI/128)+4*cos(j*PI/32)+2*sin(j*PI/8)+rand()*2)
line(-half,half,'619948')
line(0,half,'168d9f')
line(80,tide+18-80,'28b5bb')
line(80,tide+6-80,'54dbc6')
line(80,tide-80,'bdf0d0')
line(80,tide-83,'fffee1')
line(80,tide-86,'ffdb8e')
line(80,53,'f2b76e')
line(-133,263,'b37b55')
line(-125,250,'242339')
line(-118,236,'3a3c50')
line(-110,220,'48485a')
line(-104,208,'515161')
for(let k=-1;k<3;k++){
let l=k*54-27
line(l-19,38,'4b4a5a')
for(let d of [-1,1]){
line(l+d*12-5,10,'454553')
line(l+d*12+(d>0?-2:2),1,'403f50')
}
}
for(let i=0;i<20;i++){
let x=floor(rand()*208)-104
line(x,rand()>.78?2:1,rand()>.5?'565665':'414151')
}
for(let d of [-1,1]){
function m(x,w,c){line(d>0?x:-x-w,w,c)}
m(105,2,'fff5d7');m(108,2,'363545')
m(110,9,(j&63)<32?'ff5940':'ffebc5')
m(116,3,(j&63)<32?'d33533':'d9b49c')
m(120,2,'201c35')
m(122,7,'433246')
m(123,4,'928ca1')
m(123,2,'eae4ce')
if((j&31)<5){m(122,7,'2d2942');m(122,4,'ffe891')}
m(107,1,'faf0e3')
}
if((j&63)<30)for(let x of [-54,0,54]){line(x-1,3,'d2cbb5');line(x-1,1,'ede4cf')}
for(let i=0;i<11;i++){
let x=-floor(145+rand()*225)
line(x,2+floor(rand()*4),rand()>.45?'75af4a':'488546')
}
for(let i=0;i<5;i++){
let x=tide+floor(rand()*185)
if(rand()>.7)line(x,3+floor(rand()*5),i%2?'46c7c1':'6fd6c6')
}
if((j&127)===6)for(let i=0;i<20;i++){
let x=floor(-103+rand()*190),y=floor(rand()*34)
texture.fill(rgb('616171'),start+half+x+y*TW,start+half+x+2+y*TW)
}
}
}
strip()
const nightCache=new WeakMap()
function nightTex(src){
if(nightCache.has(src))return nightCache.get(src)
const out=new Uint32Array(src.length)
const [r,g,b]=nightRGB
for(let i=0;i<src.length;i++){
const v=src[i];out[i]=0xff000000|b[(v>>>16)&255]<<16|g[(v>>>8)&255]<<8|r[v&255]
}
nightCache.set(src,out);return out
}
const canvas=(w,h)=>{let c=deviceIO.surface();c.width=w;c.height=h;return c}
let dunes
const layer=canvas(W,H),ctx=context2D(layer),pixels=ctx.createImageData(W,H),raster=new Uint32Array(pixels.data.buffer)
function palm(index){
let c=canvas(100,108),q=context2D(c)
function box(x,y,w,h,col){q.fillStyle=col;q.fillRect(round(x)+45,round(y)+45,w,h)}
for(let j=0;j<12;j++){
box(1-j*.22,15-j,6,1,'#463346');box(1-j*.22,15-j,3,1,j%3?'#ac6542':'#e39752')
}
for(let n=0;n<11;n++){
let a=index*1.32+n*2.398,s=sin(a),t=cos(a),r=16+rand()*15
for(let j=0;j<r;j++){
let x=j*t+s*j*j*.012,y=(j*s-t*j*j*.012)*.84+j*j*.009
let b=Math.ceil((n<7?4.5:3.6)*sin(j/r*PI))
for(let k=-b;k<=b;k++){
let shade=k===-b||k===b?'#144b47':k<0?'#146252':'#2c8754'
if(n>=5)shade=k===0?'#c2d95d':k<0?'#308f54':'#76b842'
if(j>r*.41&&(j%4===0)&&k<0)shade='#19624a'
box(x-s*k,y+t*k,2,2,shade)
}
}
}
box(-2,-1,5,4,'#397c47');box(-1,-2,3,3,'#f0d45c')
let a=canvas(100,108),p=context2D(a)
p.drawImage(c,7,13);p.globalCompositeOperation='source-in'
p.fillStyle='#0e233e70';p.fillRect(0,0,100,108);p.globalCompositeOperation='source-over';p.drawImage(c,0,0)
return a
}
const palms=Array.from({length:8},(_,i)=>palm(i))
let palmsNight
const shade=palms.map(p=>{
const c=canvas(100,108),q=context2D(c)
q.drawImage(p,0,0);q.globalCompositeOperation='source-in'
q.fillStyle='#12203c45';q.fillRect(0,0,100,108)
return c
})
const vignette=canvas(W,H),dim=context2D(vignette)
for(let i=0;i<62;i++){
dim.fillStyle='rgba(11,13,35,'+(.34-i*.0055)+')'
dim.fillRect(0,i,W,1)
dim.fillStyle='rgba(8,11,30,'+(.40-i*.0065)+')'
dim.fillRect(0,H-1-i,W,1)
}
function arrow(x,y,d,night){
const nc=c=>night?nightCol(c):c
rect(x+2,y+2,5,20,nc('#393248'))
rect(x-10,y-12,24,21,nc('#1e1c31'));rect(x-9,y-11,22,2,nc('#83798a'))
for(let i of [-5,4]){
seg(x-2*d+i,y-8,x+3*d+i,y-2,nc(golden),3)
seg(x+3*d+i,y-2,x-2*d+i,y+4,nc(golden),3)
}
}
function stick(x,y,hue,night){
const nc=c=>night?nightCol(c):c
rect(x+1,y,4,7,nc('#212239'));rect(x-2,y-8,5,13,nc('#241d2c'))
rect(x-1,y-8,3,10,nc(hue));rect(x-1,y-4,3,3,nc('#ffffdd'))
}
const tourLights=wide?makeheadlights(true):null
const socket=[180,282]
let last=null,camera=0,anchor=282,time=0,response=0,filtered=0,lag=0,lens=0,shot=0,seen=-1
const viewState={zoom:1,lag:0,pace:0}
function draw(field,z,marker=true,hero=field.hero,split=false){
const {track,mirror,elapsed:t,gate,lapLength}=field
if(track.sand)dunes??=badlands(canvas,TW,TH,rgb)
else if(field.world.night)palmsNight??=palms.map(nightSprite)
const remainder=field.remainder,{sand,half:edge,center}=track,baseTex=sand?dunes.tex:texture,tex=field.world.night?nightTex(baseTex):baseTex
let fire=hero.punch>0||hero.burst>0||hero.reserveTime>0||hero.surge>0||hero.hot>0||hero.strip>0,distance=hero.s+hero.v*2*remainder
if(split){camera=hero.l-center}
if(last!==field){camera=hero.l-center;anchor=282;last=field;time=t;response=lag=lens=shot=0;filtered=hero.v;seen=-1}
let dt=t-time;time=t
camera+=(hero.l-center-camera)*(1-Math.exp(-dt*8))
let lead=field.rank===1?1:0
const speed=limit((hero.v-240)/220,0,1)
const approach=(a,b,tau)=>a+(b-a)*(1-Math.exp(-dt/tau))
const power=hero.mod?.ultimate&&hero.mod.fire&&!hero.mod.held
if(power&&seen!==hero.mod.serial){shot=1;seen=hero.mod.serial}
filtered=approach(filtered,hero.v,.21)
const surge=limit((hero.v-filtered-14)/46,0,1)*limit((hero.v-205)/85,0,1)
lag=approach(lag,max(shot*24,surge*17),.082)
shot=approach(shot,0,.19)
response=approach(response,max(speed**2,surge*.85,power?.94:0),.17)
lens=approach(lens,power?1:limit((filtered-315)/139,0,.72),.36)
z=reduceMotion?1:z*(1+.078*(1-lens))
anchor=approach(anchor,282-lead*13+(reduceMotion?0:21*lens),.3)
Object.assign(viewState,{zoom:z,lag,pace:response})
const snap=startKick(field)
z=max(1,z-.077*snap)
const focus=wide?568:(split?269:anchor-(reduceMotion?0:lag))-(split?23:44)*snap
const origin=distance-gate,view=track.camera(origin)
const cx=s=>W*.5+mirror*(view(s-gate)-camera*.57)
const Y=s=>focus+distance-s
const X=(s,l)=>cx(s)+mirror*(l-center)
const S=y=>distance+focus-y
g.save();g.beginPath();g.rect(0,0,W,H);g.clip()
g.imageSmoothingEnabled=false
let xStart=cx(S(0))
for(let top=0;top<H;top+=8){
const xEnd=cx(S(top+8)),step=(xEnd-xStart)*.125
for(let y=top;y<top+8&&y<H;y++){
const from=(round(-S(y))&(TH-1))*TW+limit(half-round(xStart+(y-top)*step),0,TW-W)
raster.set(tex.subarray(from,from+W),y*W)
}
xStart=xEnd
}
ctx.putImageData(pixels,0,0)
if(wide)z=1
if(z>1.001){g.translate(180,focus);g.scale(z,z);g.translate(-180,-focus)}
g.drawImage(layer,0,0)
if(wide)travelScenery(field,S,Y,cx,palms,palmsNight)
if(sand)dunes.edges(S,Y,cx,field.world.night,H)
else for(let n=Math.floor(S(-60)/56);n*56>S(H+60);n--){
let s=n*56,y=Y(s),x=cx(s),v=n&7,night=field.world.night,trees=night?palmsNight:palms
g.drawImage(trees[v],round(x-232),round(y-43))
if((n&3)===1)arrow(x-143,y,field.bend(s)*mirror<0?-1:1,night)
else g.drawImage(trees[(v+3)&7],round(x-197),round(y-51))
if(v===0||v===4)g.drawImage(trees[7-v],round(x+100),round(y-40))
else if(v%2===1)stick(x+123,y,'#f4562e',night)
if(v===2||v===6)stick(x-123,y,golden,night)
let a=x+172+(n&3)*7
for(let j=0;j<3&&a<W;j++){
let w=round(7+2*sin(t*3+j*3+n))
rect(a+j*6,y+j*2,w,1,night?(j===2?'#1d4a55':'#2e6b74'):(j===2?'#4cc7c7':'#beffe9'))
}
}
const line=field.travel?Infinity:field.gateAt(Math.round(origin/lapLength))
if(Math.abs(line-distance)<490){
for(let i=0;i<2;i++)for(let j=0;j<(sand?38:30);j++){
let s=line+7*i
rect(cx(s)-(sand?133:105)+j*7,Y(s),7,7,(i+j)%2?'#1a1e30':'#fffbe7')
}
for(let c of field.cars){
const mark=line-gate+[0,105,32,177,-32,-79,-98,-159][c.id],u=X(mark,c.gridLane*54)
rect(u-22,Y(mark)+36,44,2,'#ded8ba')
for(let d of [-22,20])rect(u+d,Y(mark)+25,2,11,'#ded8ba')
}
}
for(let n=Math.floor(S(-42)/98);n*98>S(H+42);n--){
const y=Y(n*98),u=cx(n*98),len=reduceMotion?0:round(26*response)
for(const d of [-1,1]){
const x=u+d*(edge+7)
if(len>2){
rect(x-1,y-len,3,len,'#d8e8ed32');rect(x,y-len*.55,1,len*.55,'#edf6ff56')
}
const nc=c=>field.world.night?nightCol(c):c
rect(x-2,y,5,10,nc('#262738'));rect(x-1,y,3,7,nc('#afbbc3'))
rect(x-2,y,5,3,nc((n&1)?'#ffe598':'#e4eeef'))
}
}
roadItems(field,distance,X,Y,cx)
if(field.tour)roadDanger(field,X,Y,cx)
lightning(field.world,t)
const batch=[]
for(let c of field.cars){
if(c.finished&&(c.id||field.tour))continue
let predicted=c.s+c.v*2*remainder
let x=round(X(predicted,c.l+remainder*c.side)),y=round(Y(predicted)),angle=mirror*(c.theta+c.spin)+Math.atan((cx(predicted+7)-cx(predicted-7))/14)
if(y>H+280||y< -125)continue
if(c.launched&&!reduceMotion){
const f=1-c.launched/.63
angle+=c.rollSide*2*PI*f*f*(3-2*f)
}
const pitch=c.launched&&!reduceMotion?.38*sin((c.launched/.63-.5)*PI):c.z?c.vz*.00136:c.incline+c.bob*.024+(c.loadPitch||0)
const ready=gridPose(field,c)
angle+=ready.yaw;x+=ready.dx
const a=driveMesh(c,angle,mirror*c.lean,pitch,ready)
batch.push({x,y,c,angle,a,pitch,ready})
if(ready.live){
if(t<.58&&c.human&&starter.smoke>0&&!reduceMotion){
const y0=Y(c.gridStart)+13
if(y0<H+45){
g.save();g.globalAlpha=starter.smoke*max(0,1-t/.58)*.76
for(let d of [-1,1]){
const xx=X(c.gridStart,c.startL)+d*19
rect(xx-3,y0,7,18,'#171424bc')
if(t>0)seg(xx-3,y0,x+d*19-3,max(y+13,y0-52),'#211d3397',6)
}
g.restore()
}
}
tyreMist(x,y,ready,angle)
}
if(y>H+72)continue
if(c.paintKit>=16)seasonTracks(c,X,Y)
let tr=c.trail
for(let j=1;j<tr.length;j++){
const a=tr[j-1],b=tr[j],u=j/tr.length
if(!a.ground||!b.ground||Y(b.s)>H||Y(b.s)<-90||(!sand&&!a.skid))continue
for(let d of [-1,1]){
const dx=d*14
seg(X(a.s,a.l)+dx-3,Y(a.s),X(b.s,b.l)+dx-3,Y(b.s),sand?'#9e542f4d':'#20213052',6)
if((u>.35||c.land)&&c.v>60){
const life=1-u,plume=(sand?1:.46)*(c.land?1.6:1),r=round((3+life*10)*plume)
const x0=X(a.s,a.l)+dx+life*d*(sand?23:13),y0=Y(a.s)
const alpha=(c.id?.36:.55)*u*(field.world.wet?.46:1)
ellipse(x0,y0,r+2,r,sand?'rgba(255,217,154,'+alpha+')':'rgba(218,220,220,'+alpha+')')
if(sand&&j%2)rect(x0+5*d,y0+6,2,2,'#a0663d8c')
}
}
}
}
spaceKarts(batch,field)
;(tourLights||headlights).illuminate(field,batch)
batch.sort((a,b)=>a.y-b.y)
for(let {x,y,c,angle} of batch){
if(y>H+50)continue
g.save();g.translate(x+c.z*.31,y+c.z*.16);g.rotate(angle)
g.globalAlpha=max(.31,1-c.z*.009)*(1-flashLevel*1.2)
bevel(-19,-18,45,47,8,'#170f2660')
bevel(-22,-18,44,44,7,'#140f2190');g.restore()
}
batch.sort((a,b)=>a.c.z-b.c.z||a.y-b.y)
for(let car of batch){
let {x,y,c,angle,a}=car
if(y>H+120)continue
y-=round(c.z+c.bob)
if(c===hero){
socket[0]=180+z*(x+a.enginePort[0]-180)
socket[1]=focus+z*(y+a.enginePort[1]-focus)
}
const mod=c.mod
if(c.paintKit>=16&&c.morph>0)beastRig.stage(x,y,c.paintKit-16,t,c.morph,false)
drawPipes(field,c,a,x,y,angle,t,car.ready)
if(field.world.night&&!a.moon){
a.moon=canvas(a.surface.width,a.surface.height)
const q=context2D(a.moon)
q.drawImage(a.surface,0,0);q.globalCompositeOperation='source-atop'
q.fillStyle='#16244a38';q.fillRect(0,0,a.surface.width,a.surface.height)
}
g.drawImage(field.world.night?a.moon:a.surface,x-a.origin,y-a.origin)
if(c.ramGlow>0&&!reduceMotion){
const f=1-c.ramGlow/.39
g.save();g.globalAlpha=1-f
for(let i=0;i<11;i++){
const dir=angle-1.24+i*.248,d=9+f*(26+13*(i%3))
const px=x+(a.tip?.[0]??sin(angle)*29),py=y+(a.tip?.[1]??-cos(angle)*29)
seg(px+sin(dir)*d,py-cos(dir)*d,px+sin(dir)*(d+7),py-cos(dir)*(d+7),i%3?'#a9efff':'#fff5de',2)
}
g.restore()
}
if(car.lit>.03){
g.globalAlpha=.28*car.lit
g.drawImage(a.surface,x-a.origin,y-a.origin)
g.globalAlpha=1
}
if(flashLevel>.01){
if(!a.flashTint){
a.flashTint=canvas(a.surface.width,a.surface.height)
const q=context2D(a.flashTint)
q.drawImage(a.surface,0,0);q.globalCompositeOperation='source-atop'
q.fillStyle='#d6e9ff';q.fillRect(0,0,a.surface.width,a.surface.height)
}
g.globalAlpha=min(.38,flashLevel*2.2)
g.drawImage(a.flashTint,x-a.origin,y-a.origin-2)
g.globalAlpha=min(.35,flashLevel*1.6)
g.globalCompositeOperation='lighter'
g.drawImage(a.surface,x-a.origin,y-a.origin)
g.globalCompositeOperation='source-over';g.globalAlpha=1
}
if(mod?.mesh)lightHardware(a,mod,x,y,c.id===0)
burnoutGrooves(a,car.ready,x,y)
if(car.ready.rig)lightHardware(a,car.ready.rig,x,y,true)
movingTreads(a,c,x,y)
if(c.paintKit>=16&&c.morph>0)beastRig.draw(a,c.paintKit,x,y,1,angle,t,c.morph,c,round(car.pitch*9)/9)
if(c===hero&&field.travel)tripMount(field.travel,batch,x,y,angle,t)
if(wide&&!c.id?field.travel?.lamps:field.world.night)(tourLights||headlights).lamps(car,field.world.wet)
effects(c,x,y,angle,t,a)
if(c.brake>0)for(let [u,v] of a.lights){
ellipse(x+u,y+v,6,4,'#ff27284d');rect(x+u-3,y+v-1,6,2,'#ffff9e')
}
}
if(!sand&&!field.world.night)for(let n=Math.floor(S(-60)/56);n*56>S(H+65);n--){
if((n&3)===1)continue
let s=n*56
g.drawImage(shade[(n+3)&7],round(cx(s)-160),round(Y(s)-31))
}
climate(field,batch)
if(field.travel&&field.travel.hello){
const points=field.travel.speakers=[]
for(const b of batch)points[b.c.id]={x:180+(b.x-354)*.6*field.travel.zoom,y:345+(b.y-b.c.z-b.c.bob-568)*.6*field.travel.zoom}
}
if(hero.four&&!field.travel)showFourAction(field,batch,t)
if(field.tour)roadOverlay(field,X,Y,cx)
if(marker){
let hx=X(distance,hero.l+remainder*hero.side),hy=focus-55-hero.z-hero.bob-22*hero.blade-12*hero.lift
const px=hx+mirror*sin(hero.theta)*24
for(let i=0;i<9;i++)rect(px-8+i,hy+i,17-i*2,2,'#17152d')
for(let i=0;i<5;i++)rect(px-5+i,hy+2+i,11-i*2,1,'#ffdc47')
}
g.restore()
for(let i=0;i<(wide||reduceMotion||hero.v<100?0:round(speed*4+7*response));i++){
let dx=3+(i*43%41)*(1-response*.22),y=((distance*(1.21+.08*(i%4))+i*139)%(H+114))-68
let x=i%2?dx:359-dx
let length=5+(i%5)*3+speed*speed*18+response*34
rect(x,y,(i%6===0?2:1),length,field.world.night?'#a6ceff12':'#fffbd545')
}
g.save();if(field.world.night)g.globalAlpha=.5;g.drawImage(vignette,0,0);g.restore()
}
return {draw,socket,viewState}
}
const coast=makecoast()
const kits=[
{name:'赤焰',part:'推进背包',trait:'双涡轮直道强推',labels:['尾盖开启','进气口展开','双喷就绪','推进背包']},
{name:'铁甲',part:'液压冲铲',trait:'自动铲飞前车 · 空道强推',labels:['前锁释放','护板伸出','双喷就绪','液压冲铲']},
{name:'沙丘',part:'越野悬挂',trait:'弯道提速 · 落地再喷射',labels:['悬挂解锁','进气口展开','双喷就绪','越野悬挂']}
]
const models=kits.concat([
{...kits[0],name:'夜航',part:'折叠侧翼'},
{...kits[1],name:'雪犁',part:'楔形破雪铲'},
{...kits[2],name:'青岚',part:'攀岩支架'},
{...kits[0],name:'蓝隼',part:'垂尾喷射器'}
])
const limit=(n,a,b)=>min(b,max(a,n))
const tickRate=180,scanY=624,scanHalf=19
const rack={x:74,y:566,dx:25,dy:38,teeth:6}
function spindle(row,col){
const inset=(row+col)&1
return {x:rack.x+rack.dx*col-(row%2)*12,y:rack.y+rack.dy*row+inset,deep:inset,
phase:row*.51+col*.027+inset*.054}
}
function rackVibration(rpm,phase){
const drive=limit((rpm*325-338)/60,0,1)
if(drive===0)return 0
const wave=.78*sin(phase*8.7)+.22*sin(phase*15.8)
return round(wave*(.50+.46*drive))
}
const dieView=[0,-table.sz/table.sy,1]
function scanFace(b){
const R=b.R
let axis=0,front=0
for(let i=0;i<3;i++){
const d=dot(R[i],dieView)
if(Math.abs(d)>Math.abs(front)){axis=i;front=d}
}
const value=pips[axis*2+(front<0?1:0)]
const center=add(b.p,mul(R[axis],front<0?-.5:.5)),[x,y]=point(center)
const a=R[(axis+1)%3],d=R[(axis+2)%3]
const ay=-.965*(a[1]*table.sy+a[2]*table.sz),dy=-.965*(d[1]*table.sy+d[2]*table.sz)
const span=(Math.abs(ay)+Math.abs(dy))*.5
const distance=Math.abs(y-scanY)
if(distance>=scanHalf+span)return {value,x,y,coverage:0}
if(distance+span<=scanHalf)return {value,x,y,coverage:1}
let poly=[[-.45,-.5],[.45,-.5],[.5,-.45],[.5,.45],[.45,.5],[-.45,.5],[-.5,.45],[-.5,-.45]]
for(let sign of [-1,1]){
const next=[],side=([u,v])=>scanHalf-sign*(y-scanY+ay*u+dy*v)
for(let i=0;i<poly.length;i++){
const v=poly[i],w=poly[(i+1)%poly.length],f=side(v),g=side(w)
if(f>=0)next.push(v)
if((f>=0)!==(g>=0)){
const t=f/(f-g)
next.push([v[0]+(w[0]-v[0])*t,v[1]+(w[1]-v[1])*t])
}
}
poly=next
}
let twice=0
for(let i=0;i<poly.length;i++){
const v=poly[i],w=poly[(i+1)%poly.length]
twice+=v[0]*w[1]-v[1]*w[0]
}
return {value,x,y,coverage:limit(twice/1.99,0,1)}
}
function diceEngine(emit,feedback,rand=gameRandom,kit=0,signal=()=>{}){
const special=projection(kit,signal)
let trigger=false
const tally=registerDice(o=>{emit(o);if(o.triple)trigger=o.value}),state=tally.state,dt=1/tickRate
state.mod=special.m
Object.assign(state,{cap:0,capVelocity:0,pressure:0,spin:0,rpm:0,rotor:0,flash:0,shaft:0,turbo:0,crank:0,flywheel:0})
const bodies=[-1,1,0].map((d,i)=>({p:[1.42*d,1.12*d,.5],R:axes(d*.18),v:zero(),w:zero(),
dir:-d||1,delay:.095+i*.185,armed:false,stamp:null,kick:0}))
let landed=false
function begin(poses){
Object.assign(bodies[2],{p:[0,.86,4.95],v:[0,-2,-3],w:[11,-6,3],delay:.2,dir:-1})
for(let i=0;i<2;i++){
let b=bodies[i]
if(poses){b.p=poses[i].p.slice();b.R=poses[i].R.map(a=>a.slice())}
b.v=[0,0,1.1];b.w=[0,0,0]
}
}
function spawn(){
let R=axes(.45)
if(state.mod.kit===3&&state.mod.ultimate){
const i=floor(rand()*24),a=i%3,b=(a+1+floor(i/3)%2)%3
const x=mul(R[a],floor(i/6)%2?-1:1),y=mul(R[b],i>=12?-1:1)
R=[x,y,cross(x,y)]
}
bodies.push({p:[0,1.12,4.8],R,v:[-2,-1,-4],w:[14,6,-4],dir:-1,delay:.18,
armed:false,stamp:null,kick:0,ghost:true})
}
const recover=()=>point(bodies.pop().p)
function step(c,mirror=1){
const s=state
const held=c.gas&&!c.finished,omega=held?39:60
const before=s.capVelocity
s.capVelocity+=dt*(omega*omega*((held?1:0)-s.cap)-omega*(held?1.88:1.28)*s.capVelocity)
s.cap=limit(s.cap+dt*s.capVelocity,-.08,1)
special.advance(c,spawn,recover)
const follow=(v,target,rise,fall)=>v+(target-v)*(-Math.expm1(-dt/(target>v?rise:fall)))
s.rpm=follow(s.rpm,limit(c.v/325,0,1.32),.085,.16)
const m=s.mod
const loading=m.ultimate&&!m.held&&['roll','return','burn','lock'].includes(m.phase)
s.stress=follow(s.stress||0,loading?(m.phase==='return'?1.18:m.phase==='burn'?1:.68+.3*min(1,m.points/20)):0,.21,.46)
const torque=s.rpm*(.38+.62*c.pedal)*(1+.4*s.stress+(m.ultimate&&m.phase==='lock'?.24:0))
s.shaft=follow(s.shaft,torque,.115,.49)
const speed=min(1.38,s.rpm*.17+.83*s.shaft)
s.flywheel=follow(s.flywheel,.55*s.rpm+.45*s.shaft+.27*c.pedal,.084,.29)
s.turbo=follow(s.turbo,1+7*s.shaft+3*c.pedal+min(4,s.combo*.4),.19,.67)
s.pressure=follow(s.pressure,limit(.49*s.shaft+.29*s.flywheel+.15*(c.punch>0)+.15*s.flash,0,1),.084,.27)
s.spin+=s.shaft*7.2*dt
s.rotor+=dt*s.turbo
s.crank+=dt*(1.3+12*s.flywheel)
s.flash=max(0,s.flash-dt*3.4)
const impact=c.land>0&&!landed;landed=c.land>0
for(let i=0;i<bodies.length;i++){
const b=bodies[i]
if(!b.ghost)ageDie(s,i,dt)
b.delay-=dt;b.kick-=dt
if(b.stamp&&(b.ghost?s.mod.age:s.age[i])>.3)b.stamp=null
const row=limit(round((table.cy-b.p[1]*table.sy-rack.y)/rack.dy),0,3)
const col=limit(round((table.cx+b.p[0]*table.sx-rack.x+12*(row%2))/rack.dx),0,7)
const shaft=spindle(row,col),theta=s.spin+shaft.phase
const arc=Math.asin(limit((shaft.y-table.cy+b.p[1]*table.sy)/(shaft.deep?16:18),-1,1))
const tooth=cos((theta-arc)*rack.teeth)
const lift=speed>.04&&b.p[2]<(shaft.deep?.76:.87)&&b.v[2]<1.4&&c.z<4
if(impact){b.v[2]=7.3+i*.6;b.w[1]+=7*b.dir}
if(lift&&b.kick<=0&&b.delay<=0&&(tooth>.04||b.kick<-.14)){
const drive=.65+speed*3.1
b.v[0]=b.v[0]*.36+(rand()-.5)*9*speed+sin(theta)*1.1
b.v[1]=b.dir*(drive+rand()*.95)
b.v[2]=2.35+speed*(1.75+rand()*1.9)+tooth*.85-shaft.deep*.46
b.w=add(mul(b.w,.19),[-(9+rand()*10)*speed,(rand()-.5)*21*speed,(rand()-.5)*14])
b.kick=.15+(1-min(1,speed))*.22
}
if(b.delay<=0&&speed>.05){
b.v[0]+=dt*(-c.slide*mirror*16+sin(theta)*2.2)
if(c.z<5)b.v[1]+=dt*(b.dir*(.75+speed*4.15)-b.v[1])*((b.ghost?s.mod.age:s.age[i])>1.23?10:2.9)
}
if(typeof localDuo!=='undefined'&&localDuo&&s.capVelocity>before)b.v[2]+=(s.capVelocity-before)*.087
b.v[2]-=dt*(c.z>5?6:32)
b.p=add(b.p,mul(b.v,dt))
if(b.ghost&&m.ultimate&&m.kit===3){
const top=33+min(1,m.ticks/69)*24
b.w[0]+=(-top-b.w[0])*.29
b.w[2]+=(14*sin(s.spin*1.45)-b.w[2])*.16
}
const axis=unit(b.w),angle=norm(b.w)*dt
b.R=b.R.map(n=>rot(n,axis,angle));b.w=mul(b.w,.999)
if(typeof localDuo!=='undefined'&&localDuo){
const top=support(b,Z),gap=top[2]-2.1
if(gap>0)contact(b,null,[0,0,-1],top,gap)
}
for(const [n,l] of walls){
const p=support(b,mul(n,-1)),depth=l-dot(p,n)
if(depth<=0)continue
const v=contact(b,null,n,p,depth)
if(n===Z){b.v=mul(b.v,.991);b.w=mul(b.w,.98)}
if(v>4.7)feedback(n===Z?'floor':'hit',min(.8,v*.054),point(p))
}
}
for(let i=0;i<bodies.length;i++)for(let j=0;j<i;j++){
const a=bodies[i],b=bodies[j]
if(clash(a,b)>3.7)feedback('hit',.52,point(mix(a.p,b.p,.5)))
}
for(let i=0;i<bodies.length;i++){
const b=bodies[i]
constrain(b)
const face=scanFace(b),y=point(b.p)[1]
if(Math.abs(y-scanY)>39&&face.coverage<.05){
b.armed=true;b.dir=y>scanY?1:-1
}
if(b.armed&&face.coverage>=.65){
b.armed=false;b.stamp=face;s.flash=1
if(b.ghost){
if(m.ultimate&&m.kit===3&&!m.omen){
m.omen=face.value;m.omenAt=m.ticks
}
special.addPoints(face.value);c.onGhost?.(face.value)
}
else tally.read(i,face.value)
}
if((b.ghost?s.mod.age>1.15:s.age[i]>1.85)&&Math.abs(y-scanY)<38&&speed>.05){
b.v[1]+=(b.dir*5-b.v[1])*.08
}
}
if(trigger){special.arm(trigger);trigger=false}
}
function demo(digit=6){
for(let i=0;i<3;i++)if(state.faces[i]!==digit)tally.read(i,digit)
}
return {state,bodies,begin,step,demo}
}
function rollerBases(){
return [0,1].map(()=>{
const axis=floor(gameRandom()*3),turn=floor(gameRandom()*4)*PI/2
return [X,Y,Z].map((_,i)=>rot([X,Y,Z][(axis+i)%3],X,turn))
})
}
function rollerPose(i,t){
const a=starter.rotation(i,t)
return {p:[0,0,0],R:bases[i].map(v=>rot(v,X,-a))}
}
function roundMetal(x,y,r){
for(let [size,c]of [[r,'#060a11'],[r-2,'#586477'],[r-4,'#bac2bf'],[r-6,'#1b202c']])
ellipse(x,y,size,size,c)
}
function gear(x,y,r,angle){
roundMetal(x,y,r)
for(let j=0;j<10;j++){
let a=angle+PI*j/5
seg(x-1+(r-5)*cos(a),y-1+(r-5)*sin(a),x-1+(r-1)*cos(a),y-1+(r-1)*sin(a),'#2f3846',3)
seg(x-1+4*cos(a),y-1+4*sin(a),x-1+(r-7)*cos(a),y-1+(r-7)*sin(a),'#838c97',2)
}
ellipse(x,y,6,6,'#525e73');screw(x,y)
}
function barrel(x,y,phase){
bevel(x-35,y-6,70,14,4,'#090c14')
for(let [v,h,c]of [[-5,10,'#485564'],[-4,6,'#929fab'],[-3,3,'#e7e4d6']])rect(x-32,y+v,64,h,c)
for(let j=0;j<7;j++){
let a=phase+2*PI*j/7
if(cos(a)>0)rect(x-30,y+sin(a)*5,60,1,'#465064')
}
for(let dir of [-1,1]){rect(x+dir*28-2,y-6,5,12,'#161927');rect(x+dir*28-1,y-5,3,8,'#5f6a81')}
}
function drum(i,x,spin,empty){
const y=589
for(let [r,c]of [[46,'#060811'],[44,'#8f9fa6'],[42,'#404a5d'],[38,'#131929'],[35,'#040b14']])
bevel(x-r,y-5-r,2*r,10+r*2,8,c)
if(!empty){
let cube=rollerPose(i,now)
const pose={p:cube.p,R:cube.R.map(v=>rot(v,X,.24))}
g.save();g.beginPath();g.rect(x-35,y-38,70,76);g.clip()
g.translate(x,y);g.scale(2.20,2.20);g.translate(-table.cx,-table.cy)
let normals=pose.R.map((v,j)=>({j,n:dot(v,[0,-.395,.919])>0?v:mul(v,-1)}))
normals.sort((a,b)=>dot(sub(a.n,b.n),[0,-.395,.919]))
for(let a of normals)face(pose,i,a.j,a.n,localDuo?i:null)
g.restore()
}
for(let d of [-1,1]){
barrel(x,y+d*41,-starter.rotation(i,now)*2.2)
bevel(x+d*37-5,y-17,10,34,3,'#131824')
rect(x+d*37-3,y-13,6,26,'#848a94');rect(x+d*37-3,y-11,6,3,'#e6eee6')
screw(x+d*37,y)
if(spin&&!reduceMotion){
for(let j=0;j<5;j++){
const t=(now*6+j*.213+i*.7)%1
let u=x+d*(28+t*(10+j*3)),v=y+(j%2?34:-32)-t*(6+j*3)+14*t*t
seg(u,v,u+3*d,v-2,j%2?golden:'#ff7623',2)
}
}
}
}
function handleRail(amount,downward,hasLocked){
let x=298,y=round(544+amount*89)
for(let [w,h,c]of [[46,142,'#070b13'],[44,138,'#a7b3bc'],[41,134,'#424e61'],[35,129,'#151925']])bevel(x-w,589-h/2,2*w,h,9,c)
for(let d of [-1,1]){
let u=x+26*d
rect(u-5,532,10,113,'#050710')
rect(u-3,533,6,111,'#7b8290');rect(u-2,533,2,111,'#ebede1')
for(let j=0;j<9;j++)rect(u-3,540+j*12,6,2,'#353e50')
for(let v of [528,650])screw(x+d*34,v)
}
bevel(x-13,527,26,123,6,'#050812')
for(let j=0;j<9;j++)rect(x-9,534+j*13,18,4,'#272d39')
if(!hasLocked)for(let j=0;j<3;j++){
let dir=1,v=587+(j-1)*dir*14
let c=floor(now*8)%3===j?'#fff5b1':downward?'#eeac42':'#ffe095'
for(let sign of [-1,1])seg(x-2+sign*10,v-4,x-2,v+2,c,4)
}
bevel(x-41,y-15,82,37,7,'#060a12');bevel(x-39,y-14,78,31,5,'#5f1722')
bevel(x-37,y-14,74,25,4,'#d93024')
rect(x-34,y-13,68,5,'#ff8563');rect(x-30,y-12,60,2,'#ffdfaa')
for(let j=0;j<11;j++){
rect(x-26+5*j,y-6,3,14,'#982323');rect(x-25+5*j,y-6,2,9,'#f85132')
}
for(let d of [-1,1]){
let u=x+35*d
rect(u-4,y-11,8,24,'#555e6e');rect(u-4,y-11,8,15,'#aab7bc');rect(u-4,y-9,8,5,'#fffae8')
screw(u,y+4)
}
}
let starter,bases,pair,coverOpen=Infinity,handlePos=0,handleV=0
const greenStart=3.60, greenEnd=4.10,timeout=4.28
function resetStart(){
for(const c of field.cars){c.gridStart=c.s;c.startL=c.l}
bases=rollerBases();pair=null;handlePos=handleV=0
coverOpen=trayReady=Infinity;casing=null;transfer=[]
starter={grid:field,seed:cosmeticRandom()*53,smoke:0,phase:'idle',clock:0,rev:0,angle:[0,0],target:0,release:0,grade:'',lamps:0,
rotation(i){return this.angle[i]}}
}
function startGrip(y){
const s=starter
if(s.phase==='locked')return
if(s.phase==='idle'){s.phase='spin';$('map').disabled=true}
s.from=handlePos;s.range=limit(704-y,26,87)
s.origin=y;s.held=true;s.target=max(0,handlePos)
play(170,73,.075)
}
function slideStart(y){
const s=starter
if(!s.held)return
const u=limit(s.from+(y-s.origin)/s.range,0,1)
s.target=u+.17*u*(1-u)
if(s.target>.985&&!s.touch){s.touch=true;play(147,48,.105,.09);buzz(10)}
if(s.target<.88)s.touch=false
}
function releaseStart(auto=false,cancel=false){
const s=starter
if(s.phase!=='spin')return
const level=auto?handlePos:s.target
s.held=false;s.target=0;s.touch=false
handleV=min(0,handleV)-level*5
if(cancel||s.clock<greenStart){play(310,85,.11,.025);return}
s.phase='locked';s.release=s.clock;s.level=level
const perfect=!auto&&level>=.89&&s.clock>=greenStart&&s.clock<=greenEnd
s.perfect=perfect;s.grade=perfect?'完美弹射':s.clock>greenEnd?'错过绿灯':'拉杆未到底'
s.quality=perfect?1:auto?.15:s.clock>greenEnd?.34:level*.64
s.endAngles=s.angle.map(a=>Math.ceil((a+.4)/(PI/2))*PI/2)
s.atLock=s.angle.slice()
diceClack(.9,.9);deviceIO.wait(()=>diceClack(.7,1.05),70)
play(perfect?640:210,perfect?1390:65,.18,.063);buzz(perfect?22:9)
}
function stepStart(){
const s=starter,h=1/tickRate
if(s.phase==='idle')return
s.clock=((s.steps=(s.steps||0)+1)/tickRate)
if(s.held){
handlePos+=(s.target-handlePos)*(s.target>handlePos?.29:.52);handleV=0
}else{
handleV+=(-720*handlePos-26*handleV)*h
handlePos+=handleV*h
if(handlePos<-.087){handlePos=-.087;handleV=Math.abs(handleV)*.54}
if(Math.abs(handlePos)+Math.abs(handleV)<.002)handlePos=handleV=0
}
s.rev+=((s.phase==='locked'?0:.08+.92*max(0,handlePos))-s.rev)*(s.rev<handlePos?.082:.022)
s.smoke=limit(s.smoke+h*(s.rev>.84?2.6:-1.7),0,1)
const lights=s.clock<.6?0:s.clock<1.6?1:s.clock<2.6?2:s.clock<greenStart?3:s.clock<=greenEnd?4:5
if(lights!==s.lamps&&s.phase==='spin'){
s.lamps=lights
if(s.phase!=='locked')play(lights===4?940:430,lights===4?1160:395,.095,.057)
if(lights===4)buzz(9)
}
if(s.phase==='spin'){
for(let i=0;i<2;i++){
s.angle[i]+=h*(1+s.rev*(26+i*3.6))
const faceIdx=floor(s.angle[i]/(PI/2))
if(s.faceIdx?.[i]!==undefined&&faceIdx!==s.faceIdx[i])diceClack(.25+.55*s.rev,1+i*.12)
;(s.faceIdx??=[])[i]=faceIdx
}
if(s.clock>=timeout)releaseStart(true)
}
if(s.phase==='locked'){
const f=limit((s.clock-s.release)/.074,0,1)
s.angle=s.atLock.map((a,i)=>a+(s.endAngles[i]-a)*(1-(1-f)**3))
if(f===1&&s.clock>=greenStart){
pair=[0,1].map(i=>({p:[i?1.42:-1.42,i?1.13:-1.12,.5],R:rollerPose(i,now).R.map(v=>rot(v,Z,i?.18:-.18))}))
const n=pair.map(b=>upperFace(b.R)),double=n[0]===n[1],sum=n[0]+n[1]
s.note=n.join(' + ')+(double?'  ·  双喷':'  ·  弹射')
s.phase='open';s.openTime=0;coverOpen=320;handlePos=handleV=s.rev=0
diceLaunch(s.quality)
prepareTransfer()
go(.62+sum*.061+s.quality*.86+(double?.18:0),double)
if(s.perfect){
for(const c of field.cars)if(c.human){c.v=130;c.pitchLock=1.7;c.launchShift=true}
play(167,37,.25,.115);buzz([26,33,13])
}
impact('pump',.65+s.quality*.35,[180,620])
}
}
}
function stepTransfer(){
const s=starter
s.openTime+=1000/tickRate
if(s.openTime>=trayReady){
engine.begin(pair)
s.phase='race';sparks=[]
}
}
function cover(empty=false){
const spin=starter.rev>.59&&starter.phase==='spin'
g.save()
if(spin&&!reduceMotion)g.translate(0,round(sin(now*62)*.7))
for(let [j,c] of ['#070b15','#768392','#303b4a','#121821'].entries())bevel(9+j*2,518+j*2,342-j*4,144-j*4,12,c)
for(let j=0;j<26;j++)rect(19+j*12,525,6,127,'#202939')
for(let j=0;j<13;j++){
const y=536+j*8
rect(22,y,27,5,black)
rect(22,y,27,1,steel)
seg(26,y+3,44,y+3,starter.rev*13>12-j?(j<3?'#ff6332':'#ffba3d'):'#485164',2)
}
for(let v of [524,646]){
rect(60,v,179,8,black)
for(let j=0;j<21;j++)seg(64+8*j,v+1,60+8*j,v+6,j<starter.rev*21?(j>16?'#ff502a':amber):'#454e62',3)
}
drum(0,103,spin,empty);drum(1,199,spin,empty)
handleRail(handlePos,true,starter.phase!=='spin'&&starter.phase!=='idle')
g.restore()
}
function showStarter(){
const s=starter,ms=s.openTime-coverOpen
if(s.phase!=='open'||ms<0){
plate(12,665,336,42,6,steel,'#192334')
cover()
for(let i=0;i<24;i++){
const x=39+i*12
rect(x,677,10,6,black)
rect(x,678,9,4,i<s.rev*24?i>19?'#ff5734':amber:'#4a566d')
}
for(let y=690;y<703;y+=5)for(let x=25;x<340;x+=53)rect(x,y,45,3,'#080f1d')
}else{retractCover(ms);transferDice(ms)}
}
const signalType={"预":[0,0,0,2040,16775160,393728,131840,467344,8380656,6316224,6316928,6451192,6451196,6450368,6448320,6448832,6447808,6447296,6512832,196800,884928,3784896,7397568,6306040,4194320,0],"备":[0,0,0,1536,524032,1048448,394176,197600,118328,64528,64512,511872,16646648,7864440,2097120,1048544,536672,536672,1048544,798944,536672,536672,1048544,1048544,0,0],"冲":[0,0,98304,98304,98328,98360,98416,8388320,8388160,6391296,6391296,6391296,6391296,6391360,8388288,8388192,6391392,6390832,98352,98328,98328,98312,98304,98304,98304,0],"刺":[0,0,0,6291712,6291712,6488960,6520824,6488832,6488320,6504432,6504440,6497048,6496536,6496536,6500632,6502808,6488960,6490048,6496096,6306080,6304048,6291740,6291720,4063488,1835264,0],"起":[0,0,0,4178304,4178304,2101240,2101240,2097536,2097536,2097536,4186104,4182912,49536,49552,49552,57232,12640144,4243888,4243896,8372728,2097656,472,16777096,8387596,8,0],"跑":[0,0,0,17392,25584,4186640,4190736,2101776,2104848,2105328,2359288,2240704,2240704,2240728,2242512,3404752,3666128,4075728,798928,13520,12597200,4206840,8384536,4186112,0,0]}
const wordsCache=new Map()
function raceWord(word,x,y,dots,go){
const id=word+dots
if(!wordsCache.has(id)){
const a=deviceIO.surface();a.width=156;a.height=74
const b=context2D(a),cells=[]
for(let k=0;k<2;k++)signalType[word[k]].forEach((mask,j)=>{
for(let i=0;i<26;i++)if(mask>>i&1)cells.push([9+51*k+i*2,j*2+7,2,2])
})
if(go)cells.push([121,13,11,12],[120,24,10,10],[119,33,9,8],[117,45,10,10])
else for(let i=0;i<dots;i++)cells.push([112+i*12,47,8,8])
for(const [margin,dy,color] of [[4,5,'#101528'],[3,3,go?'#13886d':'#b75018'],[3,0,'#101528'],[0,0,null]]){
for(const [u,v,w,h] of cells){
b.fillStyle=color||(v<31?'#fffbe2':go?'#7cfcbd':'#ffcc43')
b.fillRect(u-margin,v-margin+dy,w+1+margin*2,h+1+margin*2)
}
}
wordsCache.set(id,a)
}
g.drawImage(wordsCache.get(id),round(x-78+(go?6:0)),round(y-34))
}
function signalBox(lit,green){
const steel='#8799ac',dark='#141d2c'
for(let d of [-1,1]){
const u=d===1?251:75
bevel(u,39,34,14,3,dark)
for(let i=0;i<3;i++)seg(u+6+i*9,49,u+9+i*9,43,green?'#5bffb0':'#ae833e',4)
}
plate(105,18,150,56,9,steel,dark)
for(let i=0;i<3;i++){
const x=134+46*i,on=green||lit>i,bright=green?'#51ff9a':'#ff5344'
for(let [r,c] of [[21,'#060d19'],[18,on?green?'#10725f':'#94262a':'#344156'],[15,on?bright:'#1d273b']])ellipse(x,46,r,r,c)
if(on)ellipse(x,45,11,11,green?'#baffba':'#ff8d56')
for(let j=0;j<4;j++)rect(x-11,40+j*5,22,1,'#0b172424')
rect(x-8,35,10,3,on?'#fffce5':'#536379')
}
}
function flame(x,y,dx,dy,n,power){
const l=(13+sin(n*93+x)*4)*power
for(let i=0;i<l;i+=1){
const b=1+floor(3.3*(1-i/l)),a=round(x+dx*i),v=round(y+dy*i)
rect(a-b,v,b*2+1,2,i<l*.65?'#ff8b24':'#ec431f')
if(i<l*.75)rect(a-b+1,v,2*b-1,2,i<l*.32?'#ffffe0':'#ffe376')
}
}
function pipeFX(field,c,a,x,y,angle,t,rig){
const fIsAdventure=!!field.tour?.team
if(!rig?.fire&&!c.launched&&!(c.mod&&!c.mod.held&&(c.mod.level>=2||c.mod.fire||c.mod.pulse>0||c.mod.ultimate&&c.mod.phase!=='off'))&&(c.punch>0||c.burst>0||c.sprinting||c.reserveTime>0||c.surge>0||c.hot>0||c.strip>0||fIsAdventure&&c.v>30)){
g.save();if(field.world.night)g.globalAlpha=.76
for(let [u,v]of a.exhaust){
let strength=fIsAdventure&&c.burst<=0&&c.punch<=0?.42+.54*(c.pedal||0):c.id&&!fIsAdventure?.59:c.afterburn>0?2.08:c.punch>0?(c.secondJet>0&&c.secondJet<.14?.36:1.79):c.reserveTime>0||c.hot>0?1.8:c.strip?1.5:.8+c.power*.48
ellipse(x+u,y+v+4,c.id?4:7,c.id?7:12,'#fa702964')
flame(x+u,y+v,-sin(angle),cos(angle),t,strength)
}
g.restore()
}
const mod=rig||c.mod
if(mod&&!c.launched&&!mod.held&&mod.phase!=='close'&&(mod.pulse>0||mod.fire||mod.level>=2||c.prey||mod.ultimate&&mod.phase!=='off')){
const big=mod.ultimate&&(mod.fire||c.prey||c.ramGlow>0)
const power=rig?rig.flare:mod.fire?min(1,mod.fuel*3,1.35-mod.arrived*2.6):1
const length=(big?(mod.fire?87:57):mod.fire?36:mod.pulse>0?25:18)*(.31+.69*power)*(c.id&&!rig&&!fIsAdventure?.7:1)
for(const [u,v] of a.jets||a.exhaust){
const l=length+(reduceMotion?0:sin(42*t+u)*3),dx=-sin(angle),dy=cos(angle)
if(big)ellipse(x+u,y+v+5,10,12,'#57cffa42')
for(let j=0;j<l;j++){
const f=j/l,wave=reduceMotion?0:sin(t*26-f*13+u)
const r=round((big?6:3.5)*(1-f)**.82*(.95+.09*wave))
const ax=x+u+dx*j+wave*f*2,b=y+v+dy*j
if(big&&f<.8)rect(ax-r-2,b,2*r+5,2,'#328dfa39')
rect(ax-r,b,2*r+1,2,c.paintKit>=16?traceColors[c.paintKit-16]+(f<.55?'ff':'91'):f<.55?'#3fcaf2':'#59cdf691')
if(f<.65&&r>0)rect(ax-r+1,b,2*r-1,2,'#b5f7ff')
if(f<.42&&r>1)rect(ax-r+2,b,2*r-3,2,'#faffff')
}
}
}
}
const cruisingPose={live:false,yaw:0,dx:0,look:0,rig:null,rev:0,squat:0}
function startKick(f){
if(f!==starter.grid||!starter.perfect||reduceMotion||f.elapsed>=1.16)return 0
const t=f.elapsed
return min(1,t*7)*(1-t/1.16)**1.55+.37*max(0,1-Math.abs(t-.5)*8)
}
function gridPose(f,c){
const s=starter,t=f.elapsed
if(f!==s.grid||t>=1.24||s.phase==='race')return cruisingPose
const clock=now+s.seed+c.id*17.212,phase=clock*(1.72+c.id*.11)
const own=c.human,run=s.phase==='open',prime=own&&s.perfect
const rev=run?0:own?(s.phase==='idle'?.14+.24*max(0,sin(phase))**5:s.rev):.13+.87*max(0,sin(phase))**4*(.66+.34*sin(clock*3.3))
const wag=reduceMotion?0:rev*(.9*sin(clock*12)+.1*sin(clock*34)),pose={live:true,yaw:.115*wag,dx:round(-wag*2.1),squat:rev>.84&&!reduceMotion?.07:0,rev,clock,
mist:run?max(0,1-t*2)*(prime?1:.31):own?s.smoke:max(0,(rev-.49)*1.8),roll:run?0:rev,
look:own||run||reduceMotion?0:sin(clock*2.7)*max(0,cos(clock*1.73))**3*1.32}
if(prime){
const level=run?round(7*min(1,.5+8*t,max(0,(1.22-t)/.21))):round(2+4*limit((s.clock-s.release)/.075,0,1))
if(level)pose.rig={mesh:level,ultimate:true,fire:run&&t<1.05,arrived:run?max(0,.42-t):0,settle:0,flare:max(0,1-t*.91)+.51*max(0,1-Math.abs(t-.49)*8)}
}else if(own&&rev>.9)pose.rig={mesh:1,ultimate:false,fire:false,arrived:0,settle:0}
return pose
}
function driveMesh(c,angle,lean,pitch,p){
const rig=p.rig||c.mod
const level=c.paintKit>=16?round(7*(c.morph||0)):rig?.mesh||0
return motorPool.sprite(c.bodyId??c.id,angle,lean,p.look||c.look,pitch+p.squat,c.nod,level,rig?.ultimate,p.rig&&c.paintKit<16?min(1,rig.mesh/7):c.blade||0,reduceMotion?0:c.lift||0,c.v>1,1,false,false,c.paintKit??-1)
}
function tyreMist(x,y,p,angle){
if(!p.mist||reduceMotion)return
const t=field.elapsed,level=p.mist
for(let d of [-1,1]){
const a=x+19*d-14*sin(angle),b=y+15
g.save();g.globalAlpha=level
if(!t){rect(a-3,b,7,14,'#10122298');rect(a-1,b,1,14,'#55526680')}
for(let j=0;j<5;j++){
const age=((p.clock*1.8+j*.2+d*.14)%1)
const u=a+d*(4+age*14+2*sin(p.clock*6+j)+t*51),v=b+age*18+t*94
const r=round(2+age*8+level*2)
g.globalAlpha=level*(1-age)**.68*.68
ellipse(u,v,r+1,r,'#aeb5c1');ellipse(u-1,v-2,r-1,r-2,'#e6e6dc')
}
g.restore()
}
}
function drawPipes(f,c,a,x,y,angle,t,p){
if(!t){
if(reduceMotion||!p.live)return
for(let [u,v] of a.exhaust){
const age=(1+p.clock*(2+1.7*c.id%2)+u*.1)%1
if(p.rev>.55&&sin(now*36+c.id)>.2)flame(x+u,y+v,-sin(angle),cos(angle),now,.32+p.rev*.4)
g.save();g.globalAlpha=(.29+.36*p.rev)*(1-age)
ellipse(x+u+age*(u<0?-4:4),y+v+age*17,2+round(age*2),2+round(age*3),'#fdf2dd')
g.restore()
}
}else pipeFX(f,c,a,x,y,angle,t,p.rig)
}
function movingTreads(a,c,x,y){
if(c.v<=1)return
const frame=floor(c.s*(reduceMotion?.025:.055))&7
for(const [u,v,r] of a.rolling[frame])rect(x+u,y+v,r-u+1,1,'#9fadc48a')
for(const [u,v,r] of a.rolling[(frame+1)&7])rect(x+u,y+v,r-u+1,1,'#090e20aa')
}
function burnoutGrooves(a,p,x,y){
if(!p.roll||reduceMotion)return
for(const [u,v,m,n] of a.rolling[floor(p.clock*(3+p.rev*32))&7])if(v>0)seg(x+u,y+v,x+m,y+n,'#c4ced989')
}
function startBanner(){
const s=starter,t=field.elapsed
if(s.phase==='race')return
g.save()
if(s.phase!=='open'){
const green=s.lamps===4,q=limit(s.clock/greenStart,0,1)
const amp=reduceMotion||green||q===1?0:.35+q+3.4*q**12
const f=s.clock*17+q**4*85
g.translate(0,40)
if(mode!=='myth')bevel(88,78,184,82,14,'#0b1429d0')
signalBox(s.lamps,green)
if(s.lamps!==5)raceWord(green?'冲刺':'预备',180+amp*sin(f),119+amp*.65*cos(f*1.32),green?0:s.phase==='idle'?3:1+floor(q*8)%3,green)
else titleAt('错过绿灯',180,115,25)
}else if(t<1.18){
if(s.perfect&&!reduceMotion){
const punch=startKick(field)
g.globalAlpha=min(1,punch*1.6)
for(let d of [-1,1])for(let j=0;j<14;j++){
const z=(t*(2+j%4*.3)+j*.31)%1,u=180+d*(111+(j*13%58)+z*27),v=42+350*z
seg(u,v,u+d*5,v+20+(j%4)*17,j%3?'#bdfaffae':'#fffacf',1+j%2)
}
}
g.globalAlpha=limit((.8-t)*4,0,1)
if(mode!=='myth')titleAt(s.perfect?'完美弹射':'起步',180,118-round(22*min(1,t*5)),s.perfect?23:18,'#ffffff',s.perfect?skyUI:goldUI)
}
g.restore()
}
const specs=[
['双浮游炮',0,1,1,1,'两侧浮游炮轮流开火，持续削减平衡。'],
['重型火炮',1,24,1,24,'积蓄骰点，一炮轰击装甲。'],
['导弹巢',2,12,3,4,'三枚导弹从两侧包抄目标。'],
['加特林',3,6,6,1,'机械臂架起转管，快速扫射。'],
['环绕炮',0,4,2,2.1,'两枚炮台环绕车身，交叉开火。'],
['双管榴炮',1,18,2,9.5,'左右错开落点，双发震荡破甲。'],
['追踪蜂群',2,15,5,3.2,'五枚小型飞弹散开后追击。'],
['双臂机枪',3,8,8,1.05,'两侧机械臂交替压制。'],
['四联浮炮',0,8,4,2.2,'四个独立炮口依次发射脉冲。'],
['电磁重炮',1,30,1,33,'瞬间贯穿，额外削减护盾平衡。'],
['分裂导弹',2,16,2,8.8,'两枚母弹在半途各分出三枚弹头。'],
['轨道机炮',3,10,5,2.2,'炮架沿尾部滑轨移动，穿甲扫射。'],
['卫星引导器',1,36,1,41,'雷达展开，锁定目标并召来轨道打击。'],
['磁轨列车',1,27,1,31,'三节炮车跟随，充满合体发射磁轨弹。']
]
const grade=k=>k>=26?3:k>=18?4:k>=12?3:floor(k/4),metalNames=['普通','普通','史诗','传说','神话'],alloys=['#9ab5cb','#9ab5cb','#c1a1ff','#ffac40','#ff635b']
const offShelf=new Set([12,16,19,22])
const onShelf=k=>Number.isInteger(k)&&k>=0&&k<specs.length&&!offShelf.has(k)
const chassis=k=>specs[k][1]
const bosses=[
['米诺陶','红岩迷宫','飞斧与地刺','重炮破甲','连击后有短暂停顿'],
['美杜莎','潮汐神殿','蛇眼扫射','连射压制','光束扫过后再加速'],
['刻耳柏洛斯','熔铁要塞','三首连咬','导弹追踪','连续松手避开追击']
]
const ranks=['普通','精英','传奇'],rankInk=['#9ed4e7','#65ceff','#ffca5b']
let mission=null,previewGun=false
function bossFace(id,t,h){
g.save();g.translate(0,h)
;(id===1?gorgon:hounds).head(t,0,0,0)
g.restore()
}
let bossPaint=0
function rankSprite(src){return bossPaint?tierKit.inked(src,bossPaint):src}
const statCache=new Map()
function weaponStats(k,lv=gunLevel(k)){
const key=10*k+lv
if(statCache.has(key))return statCache.get(key)
const [,type,need,count,base]=specs[k],n=lv-1
const power=base*(1+.04*n),delay=[.047,.16,.085,.037][type]/(1+.035*n)
const breaker=([9,11,27,35].includes(k)?.68:[.47,.62,.52,.46][type])*(1+.025*n)
const burst=1.26+.025*n
const nums=[power,1/delay,power*breaker,need,count,burst*100]
const axes=nums.map((a,j)=>j===3?1-Math.sqrt((a-1)/40)*.84:Math.pow(a/[56,34,43,1,8,155][j],j===5?2.8:.53))
const o={power,delay,breaker,burst,nums,axes}
statCache.set(key,o);return o
}
const forgePlans=[
['回旋刃',0,10,2,'#64efdb','#167979','两座磁轮弹射锯刃，左右切入。',.41,11,780],
['震波锤',1,21,1,'#ffac52','#be502c','双活塞夯击共鸣板，推送压力波。',.38,12,105],
['折光镜',0,12,3,'#ba99ff','#6042a3','三面棱镜分光，由三条折线汇聚。',.28,9,950],
['燕尾翼',2,18,4,'#94eaff','#236da7','掠翼机腹开舱，放出四架子机。',.55,6,460],
['金箍棒',1,18,1,'#ffbf38','#b6222d','双箍锁定光轴，套筒推出定海光柱。',.44,15,260,'中国 · 东海','千钧沉海底，万浪不得兴。','解开两道金箍，借我一寸长。','龙宫检修簿','海床下那根测深杆，曾抵住整座东海。','我们拆掉杆身，只留下两只限位箍。','试车那晚，光柱顶穿了第七道闸门。'],
['雷神锤',1,20,1,'#8de6ff','#475aa1','两极锤头分离，电弧牵引落雷。',.48,10,122,'北欧','风暴在铁砧下沉睡。','敲响它，让群山应声。','北境工场','熔炉熄灭那年，铁匠把雷声封进锤头。','试验台上的两极从来没有真正接触。','它们之间的缝隙，恰好容下一场暴雨。'],
['三叉戟',2,15,3,'#53f4df','#126387','三路泵腔轮流泄压，潮锋合流。',.43,15,360,'希腊','海面归于寂静。','第三道潮汐，将越过城墙。','海神港','一座潜港沉没后，岸上多了三道水痕。','打捞队从海神戟里取出三枚涡轮。','离海千里，泵腔里依旧会涨潮。'],
['太阳舟',0,22,1,'#ff943b','#175389','聚光盘拢起日轮，沿航迹灼烧。',.55,8,630,'埃及','黑夜已经渡尽。','请把第一缕晨光，交还人间。','渡夜航志','穿过地下长河的船，船身不曾沾水。','它用一千面小镜子，留住昨日的太阳。','每次归港，甲板的影子都指向黎明。'],
['八咫镜',0,16,2,'#ff9fbb','#882944','镜瓣展开，双光束经副镜反射。',.33,10,1070,'日本','石门之后，尚有天光。','以镜为窗，再开一次黎明。','岩户观测站','一面古镜被藏进了山腹的观测站。','工程师将镜背改成八片可动光阑。','那道反光比试验信号早到了一秒。'],
['妙见轮',0,13,1,'#fff08a','#ca5b26','外齿反转，投出高速旋切光轮。',.47,12,720,'印度','请听，轮缘已切开长夜。','一周之后，万物归位。','金轮研究所','最初的轮没有轴，也没有停转过。','技师为它装上三圈反向磁轨。','终于能用一只手，把风暴握在掌心。'],
['羽蛇翼',2,16,2,'#87ef96','#177561','翼片依次脱锁，双列羽刃蛇行。',.6,9,520,'中美洲','风从石阶尽头升起。','褪下旧羽，披上长空。','风阶遗址','石阶每年只在同一刻长出羽毛。','维修队仿照羽轴造出两列铰接飞翼。','它们飞过时，尘土会卷成蛇的形状。'],
['冥府门',1,24,1,'#ff5c53','#662445','闸门逐层开锁，牵引链合拢重击。',.62,12,83,'两河','七重门扉，逐道开启。','最后一锁，交给归来之人。','地下七号线','隧道尽头有一道从内侧锁死的门。','我们只带回了门轴与一段焦黑的铁链。','每当闸机上电，门后就响起敲击声。']
]
for(const [name,type,cost,n,,,desc] of forgePlans)specs.push([name,type,cost,n,cost*(specs.length>=18?1.2:1.145)/n,desc])
function forgeModel(k,{box,tube,disc,drum,jet,bore,bolt,grill,sides,I,D,M,S,A,W,C,B,gold}){
if(k>=26)return industryModel(k,{box,tube,disc,drum,jet,bore,bolt,grill,sides,I,D,M,S,A,W,C,B,gold})
const rim=(rx,ry,z,r,col,start=0,end=64)=>{
for(let j=start;j<end;j++){
const a=j*PI/32
disc(round(rx*cos(a)),round(ry*sin(a)),z,r,r+2,col)
}
}
const lens=(x,y,z,r)=>{
disc(x,y,z,r,4,I);disc(x,y,z+2,r-1,3,gold);disc(x,y,z+4,r-3,3,B)
disc(x,y,z+5,r-4,3,C);disc(x-1,y-2,z+7,2,1,W)
}
const fin=(x,y,z,n,col)=>{
for(let j=0;j<n;j++)box(x+Math.sign(x)*j*3,y+j*3,z+j,5,15-j,5,j===n-1?C:col,1)
}
const width=[5,10,6,11,10,9,9,11,8,7,8,12][k-14]
box(0,10,-4,width*2+6,12,6,D,3)
sides(d=>{jet(d*width,13,-3,4,C);box(d*width,10,0,8,11,4,S,2);box(d*width,12,2,6,3,1,B)})
if(k===14){
for(let j=0;j<9;j++){const a=j*PI*2/9;disc(round(13*cos(a)),round(13*sin(a))-3,1,4,5,A)}
disc(0,-3,2,13,7,D);disc(0,-3,6,11,3,C);lens(0,-3,8,8)
sides(d=>tube(d*12,6,5,3,14,B))
}else if(k===15){
sides(d=>{tube(d*11,0,2,7,27,B);tube(d*11,-12,2,5,18,S);grill(d*11,4,9,9,3)})
box(0,-19,3,46,10,16,D,3);box(0,-21,11,42,5,3,C,1)
box(0,-4,5,12,25,10,M,2);bolt(0,-6,11,5)
}else if(k===16){
for(let i=0;i<3;i++){
const a=2*PI*i/3,x=round(sin(a)*19),y=-round(cos(a)*19)
for(let j=0;j<10;j++)disc(round(x*j/10),round(y*j/10),0,3,5,S)
disc(x,y,2,9,9,D);disc(x,y,7,7,3,B)
for(let j=0;j<6;j++)disc(x,y,9+j,6-j,2,j===5?W:C)
}
lens(0,0,2,10)
}else if(k===17||k===24){
sides(d=>{for(let j=0;j<7;j++){
const x=d*(8+j*4),y=j*3-6
box(x,y,1+j,6,(k===24?26:21)-j,6,D,2)
box(x,y,5+j,5,(k===24?24:17)-j,3,j%3?B:k===24?gold:A,1)
box(x,y-7,7+j,4,6,2,C,1)
}})
tube(0,-2,4,8,28,B);tube(0,-18,4,5,10,A);tube(0,-24,4,3,5,C)
if(k===24){lens(0,-6,10,8);sides(d=>tube(d*6,-17,7,2,14,gold))}
else{box(0,-5,12,9,14,5,D,3);box(0,-7,15,6,7,2,C,2);grill(0,7,12,10,2)}
}else if(k===18){
tube(0,-1,4,6,55,B);tube(0,-25,4,4,16,A);tube(0,23,4,7,6,gold);tube(0,26,4,5,2,D)
for(const y of [-22,12]){
tube(0,y,4,9,9,gold);tube(0,y,4,10,3,D);tube(0,y,4,10,1,C)
}
bore(0,-32,4,7);tube(0,-33,4,8,2,gold);box(0,-4,10,2,23,2,C);box(-3,-4,9,1,23,2,W)
sides(d=>{tube(10*d,0,0,3,25,M);drum(11*d,3,3,6,10,D)
fin(d*14,-3,3,4,B);bolt(12*d,2,8,4);tube(d*9,-15,4,2,10,gold)})
}else if(k===19){
tube(0,5,3,5,33,B)
for(let y=0;y<24;y+=5)tube(0,y,3,6,2,S)
drum(0,-11,4,9,42,M)
sides(d=>{box(d*17,-11,5,18,24,21,D,4);box(d*18,-11,16,15,21,4,S,3)
box(d*25,-11,6,5,22,20,A,2);box(d*14,-11,18,3,20,2,C);bolt(d*20,-11,18)})
lens(0,-11,11,9)
}else if(k===20){
drum(0,2,2,7,43,D);drum(0,2,2,5,40,S);tube(0,-4,3,6,37,I);tube(0,-4,3,4,37,B)
for(let i=-1;i<2;i++){
const y=i?-10:-19,x=i*18
tube(x,y+5,4,4,24,D);tube(x,y+5,4,3,24,S);tube(x,y-5,4,5,4,gold);box(x,y+5,8,2,13,2,B);tube(x,y-9,4,5,3,I)
for(let j=0;j<5;j++)tube(x,y-9-2*j,4,5-j,3,j>2?W:C)
}
lens(0,2,7,8)
}else if(k===21){
for(let j=-32;j<=32;j++){
let y=8-round(j*j/54)
box(j,y,0,2,11,10,B);box(j,y-3,6,2,4,4,gold);box(j,y+4,4,2,3,3,A)
}
rim(17,17,5,2,gold);lens(0,-4,7,15)
sides(d=>{fin(d*20,-4,3,4,gold);jet(d*24,3,0,4,C)})
}else if(k===22||k===23){
const mirror=k===22
for(let j=0;j<(mirror?8:12);j++){
let a=j*PI/(mirror?4:6)
for(let i=0;i<8;i++){
let l=16+i*1.5,q=a+i*(mirror?.026:.049)
disc(round(l*cos(q)),round(l*sin(q)),3+i*.6,mirror?6-floor(i/2):5-floor(i/2),5,i>5?A:i>2?C:B)
}
}
rim(17,17,3,3,D);rim(17,17,6,2,gold)
if(mirror){disc(0,0,7,15,5,S);disc(0,0,10,13,2,C);for(let i=-8;i<8;i++)box(i,i-3,12,3,5,1,W)}
else{rim(12,12,4,2,C);drum(0,0,3,3,28,B);lens(0,0,6,8)}
}else{
drum(0,7,2,5,36,M)
sides(d=>{box(d*15,-2,4,12,38,19,D,2)
for(let j=0;j<7;j++)box(d*15,12-5*j,14,10,3,3,j%2?gold:B)
box(d*9,-5,6,2,28,6,C);tube(d*15,-22,4,4,10,C)
for(let j=0;j<5;j++)disc(d*(15+2*j),-12+5*j,9-j,3,3,j%2?S:gold)})
lens(0,7,7,8)
}
}
const factories=[
['舰载重炮',1,30,2,'#f9b267','#355478','双炮管依次后坐，穿甲弹先后命中。',.32,16,108],
['电磁弹射器',1,22,1,'#83edff','#1961b3','双轨电枢依次通电，推出合金弹芯。',.21,15,760],
['蜂群母舰',2,26,5,'#fbcb42','#353e56','微型机群离舰后，从不同高度俯冲。',.58,6,522],
['涡轮切割机',0,11,2,'#ff915e','#a83528','反转涡轮射出左右两片旋刃。',.39,10,870],
['脉冲反应堆',1,25,1,'#bbafff','#594ea0','散热片张开，压缩波由小到大扩散。',.46,6,188],
['集束火箭架',2,23,6,'#ff704e','#624352','六枚火箭交错点火，扇形展开。',.51,13,360],
['等离子焊枪',0,14,3,'#7bfff2','#13757a','三次短弧焊切，电火花沿焊缝飞溅。',.22,14,900],
['超音速飞翼',2,17,2,'#97c5ff','#2e499c','翼尖双弹平飞，末段加速汇合。',.41,6,490],
['磁暴线圈',0,15,3,'#e699ff','#722bad','双塔蓄电，分支电弧交替跃迁。',.26,10,1210],
['轨道钻机',1,28,1,'#ffda65','#c85a21','螺旋钻头离轨贯入，震碎护甲。',.42,16,175]
]
for(const row of factories){
const [name,type,cost,count,,,note]=row
specs.push([name,type,cost,count,cost*1.145/count,note]);forgePlans.push(row)
}
function industryModel(k,{box,tube,disc,drum,jet,bore,bolt,grill,sides,I,D,M,S,A,W,C,B,gold}){
const hull=(w,l)=>{box(0,3,0,w,l,9,D,4);box(0,3,5,w-3,l-3,3,B,4)}
const fin=(d,x,y,h)=>{box(d*x,y,h,6,15,4,S,2);box(d*x,y+1,h+2,3,10,1,C)}
const cell=(x,y,z)=>{disc(x,y,z,6,3,I);disc(x,y,z+2,4,2,C);disc(x,y,z+4,2,2,W)}
sides(d=>jet(9*d,14,-3,4,C))
if(k===26){
hull(44,27);disc(0,4,7,17,6,M);disc(0,4,11,14,4,A)
sides(d=>{tube(8*d,-9,10,5,36,D);bore(8*d,-28,10,5);tube(8*d,-13,10,6,4,C);fin(d,18,5,7)})
grill(0,10,14,13,2)
}else if(k===27){
hull(29,20);tube(0,-8,5,3,31,W)
sides(d=>{box(d*8,-9,8,7,44,9,M,2);box(d*5,-11,13,2,40,2,C)
for(let i=0;i<6;i++)box(10*d,6-6*i,12,6,3,4,i%2?B:A)})
cell(0,7,9)
}else if(k===28){
hull(41,48);box(0,0,7,39,45,3,S,4);box(-3,0,9,26,41,2,D)
for(let i=0;i<6;i++)box(-4,16-i*6,11,2,3,1,W)
sides(d=>box(-4+d*11,0,11,2,39,2,C))
box(13,5,14,9,20,11,M,2);disc(13,3,21,5,3,C)
for(let i of [-1,1]){box(i*6-4,i*8,13,10,3,2,A);box(i*6-4,i*8,14,3,11,2,A,1)}
}else if(k===29||k===30){
hull(32,28)
for(let j=0;j<14;j++){
let a=j*PI/7
for(let i=0;i<7;i++){
const r=12+i*2,u=a+(k===29?.055*i:0)
disc(round(cos(u)*r),round(sin(u)*r),k===29?3+i:3+floor(i*.3),3,5,i===6?C:i%2?S:M)
}
}
disc(0,0,6,12,10,B);if(k===30){disc(0,0,13,11,5,C);disc(0,0,16,9,4,D)}
cell(0,0,k===29?12:19)
}else if(k===31){
hull(45,27)
sides(d=>{drum(d*21,3,6,7,10,M);fin(d,20,7,13)})
for(let j=-1;j<=1;j++)for(let z of [7,18]){
tube(j*12,-3,z,6,30,S);tube(j*12,0,z,6,7,B);bore(j*12,-18,z,6);tube(j*12,-23,z,3,5,C)}
}else if(k===32){
hull(24,23);drum(0,6,9,8,30,M);tube(0,-8,11,4,30,A);bore(0,-22,11,5)
sides(d=>{for(let j=0;j<12;j++)disc(d*round(5+10*sin(j*.26)),4-j*2,9,3,4,j<6?B:C);bolt(d*8,5,17)})
}else if(k===33){
hull(23,35)
sides(d=>{for(let j=0;j<32;j++){
let y=round(j*.84)-12
box((j+6)*d,y,3,2,32-floor(j*.7),5,j%10?S:B)
box((j+6)*d,y+8-floor(j*.18),6,2,5,2,B)
}tube(29*d,11,6,3,19,C)})
tube(0,-6,6,6,28,B);tube(0,-14,11,3,11,C)
}else if(k===34){
hull(46,20);drum(0,1,6,6,38,M)
sides(d=>{for(let j=0;j<8;j++)disc(d*16,0,5+j*3,10-j%2*3,3,j%2?C:D);cell(d*16,0,29)})
}else{
hull(35,25);tube(0,7,7,11,23,B)
for(let j=0;j<12;j++){tube(0,-6-j*2,7,12-floor(j*.89),3,j%2?S:M);box(0,-6-2*j,19-floor(j*.89),3,2,1,C)}
sides(d=>{fin(d,14,-4,8);tube(d*14,7,7,4,19,D);bolt(d*13,10,12)})
}
}
function industryShot(q,X,Y,t){
const {kind:k,u:f,ordinal:j,x,y}=q,c=gunDesign[k][0],w='#fff6d7',d=j%2?-1:1
const p=u=>{
let z=sin(u*PI),side=k===31?(j-2.5)*13:k===28?(j-2)*20:k===33?d*19:k===29?d*31:k===26?d*5:0
return [x+(X-x)*u+side*z,y+(Y-y)*u-(k===28?z*19:0)]
}
const [a,b]=p(f),l=q.bonus?1:q.fast?.68:.4
const trail=(col,size,len)=>ribbon(v=>p(max(0,f-len*v)),8,size*l,col,w,col+'28')
if(!q.bonus&&!q.fast){trail(c,3,.18);return}
if(k===26){trail('#ff8e42',6,.28);bevel(a-2,b-4,5,9,2,w)}
if(k===27){trail(c,4,.68);for(let i=0;i<3;i++)ringMyth(a,b+6*i,5+i,.3,c,1)}
if(k===28){trail(c,2,.17);crete.p(w,a,b-7,a-6,b+4,a,b+1,a+6,b+4);rect(a-1,b+1,3,5,c)}
if(k===29){trail(c,4,.24);ringMyth(a,b,7*l,.8,c,2);seg(a-5*cos(t*21),b-5*sin(t*21),a+5*cos(t*21),b+5*sin(t*21),w)}
if(k===30)for(let i=0;i<3;i++)ringMyth(a,b+i*5,(8+f*14-i*3)*l,.48,i?c:w,1,4)
if(k===31){trail('#ff824e',4,.25);rect(a-1,b-5,3,9,w);rect(a-3,b+3,7,2,c)}
if(k===32||k===34){
for(let i=1,h=x,v=y;i<=9;i++){
const [xx,yy]=p(i*f/9),m=xx+(i===9?0:sin(i*44+t*25)*(k===34?8:2))
seg(h,v,m,yy,c,2);seg(h,v,m,yy,w)
if(k===34&&i%3===1)seg(m,yy,m+11*d,yy-6,c)
h=m;v=yy
}
if(k===32)for(let i=0;i<4;i++)seg(a,b,a+10*sin(i*7+t*19),b+8*cos(i*5+t*19),w)
}
if(k===33){trail(c,3,.51);seg(a-5,b+7,a,b-3,w,2);seg(a+5,b+7,a,b-3,w,2)}
if(k===35){trail(c,5,.34);for(let i=0;i<6;i++)seg(a-i,b+i*2-7,a+i,b+i*2-5,i%2?w:c,2)}
}
function lightShaft(q,X,Y,t){
const {x,y,u:f}=q,lv=gunLevel(18),z=min(1,f*3),dx=(X-x)*z,dy=(Y-y)*z
const L=Math.hypot(dx,dy),strong=q.bonus,boost=q.stage===2
if(!L)return
g.save();g.translate(x,y);g.rotate(Math.atan2(dy,dx))
const a=g.globalAlpha*(strong?.96:.53)*min(1,(1-f)*6)
for(let [width,opacity,col] of [[9,.06,'#ff6e21'],[5,.16,'#ffa43b'],[3,.3,'#ffda60'],[1,1,'#fffde1']]){
g.globalAlpha=a*opacity;g.fillStyle=col;g.fillRect(0,-width/2,L,width)
}
if(strong&&lv>=3)for(let j=0;j<(lv>=5?2:1);j++){
g.globalAlpha=a*.65;g.beginPath()
for(let i=0;i<=24;i++){let u=i/24;g.lineTo(L*u,sin(u*13-t*17+PI*j)*sin(u*PI)*(boost?5:3))}
g.lineWidth=.8;g.strokeStyle='#ffce64';g.stroke()
}
g.globalAlpha=a
for(let n of [0,L]){
ellipse(n,0,6,6,'#ff91402c');ellipse(n,0,3,3,'#ffd169cc');ellipse(n,0,2,2,'#fffbe5')
if(strong)seg(n,-7,n,7,'#fff5b9')
}
g.restore()
}
function forgePlume(k,phase,power,scale,yaw){
const x=[5,10,6,11,10,9,9,11,8,7,8,12][k-14]??9,c=gunDesign[k][0]
for(const d of [-1,1]){
g.save();g.scale(scale,scale*.73);g.translate(-19*sin(yaw)+d*x*cos(yaw),19*cos(yaw)+d*x*sin(yaw)+3);g.rotate(yaw)
const amp=reduceMotion?0:sin(phase*2+d)
const len=(9+power*13+amp*2)*(.45+.095*gunLevel(k))
ribbon(u=>[d*u*(2+sin(phase-u*4)*2),len*u],7,7,c,'#fff7d6',c+'42')
if(power>1&&gunLevel(k)>=5)ribbon(u=>[d*(4+3*u),len*.75*u],5,2,c,null,null)
g.restore()
}
}
function forgeUnit(b,m,x,y){
const {motor:v,k}=b,c=gunDesign[k][0],t=reduceMotion?0:v.shaft,u=v.energy,s=.48,hot=v.over===2
g.save();g.translate(x,y)
forgePlume(k,t,.25+.6*v.rpm+v.kick*.3+.3*v.over,s,0)
const e=socketY[k],w='#fff5cc'
weaponArt(k,0,0,k===23||k===14?t*.47:0,s,0)
if(k===18){
for(const d of [-1,1]){
const a=d*round(4+u*4+v.over*2)
seg(d*4,3,a,-9,'#70242b',3);rect(a-1,-11,3,5,c)
}
for(let j=0;j<3;j++)ringMyth(0,-3-4*j-u*3,4+u*3,.31,j<3*u?c:'#885332',1)
}else if(k===19){
seg(-7,-7,0,-4+sin(t*7)*4,c,2);seg(0,-4+sin(t*7)*4,8,-7,w)
}else if(k===20||k===24||k===17){
for(let j=-1;j<=1;j++)rect(j*8-1,-e+3+Math.abs(j)*3,3,3,(j+2)<=u*3?c:'#284059')
}else if(k===25){
for(let j=0;j<7;j++)rect(-4,2-2*j,9,1,j<u*7?c:'#311326')
}else ringMyth(0,-3,3+u*6,.7,c,1,4)
if(v.kick>.14)ellipse(0,-4,1+v.kick*3,1+v.kick*2,w)
if(hot){
const n=limit(v.open*5,0,1)
for(let d of [-1,1]){
const a=round(d*(10+n*9))
seg(d*6,4,a,0,'#161731',3);seg(d*6,4,a,0,c)
crete.p(c,a,6,a-d*3,-5,a+d*3,-12,a+d*3,1)
seg(a,0,a+d*2,-7,w,2)
}
ringMyth(0,-e,8+2*cos(t),.32,w,1,5)
}
if(m.recoil>.2)ringMyth(0,-e,3+7*(1-m.recoil),.4,c,2)
g.restore()
}
function forgeShot(q,X,Y,t){
const {kind:k,x,y,u:f,dir:d,ordinal:j}=q,c=gunDesign[k][0],w='#fffbe2'
const ultra=q.stage===2,hot=q.bonus||q.fast||q.stage
if(k>=26)return industryShot(q,X,Y,t)
if(k===18)return lightShaft(q,X,Y,t)
const p=(q.bonus?1+q.roll*.09:hot?.79:.5)*(ultra?1.45:1)
const path=z=>{
const a=sin(PI*z),side=j%2?-1:1
const off=k===14?d*a*53:k===16?(j-1)*min(z,1-z)*86:k===17?side*(32+j*6)*a:k===20?(j-1)*a*25:k===22?side*min(z,1-z)*93:k===23?d*44*a:k===24?side*28*sin(z*PI*3)*a:0
return [x+(X-x)*z+off,y+(Y-y)*z]
}
const [a,b]=path(f)
const trace=(n,size,color=c,off=0)=>ribbon(r=>{let [h,v]=path(max(0,f-r*n));return [h+off,v]},10,size*p,color,w,color+'38')
const line=(u,v,h,z,width)=>{seg(u,v,h,z,c+'48',width+3);seg(u,v,h,z,c,width);seg(u,v,h,z,w,max(1,width-2))}
if(!hot){trace(.18,3);return}
if(!q.bonus&&[19,21,22,25].includes(k)){
if(k===19){seg(x,y,a+4,b+5,c);seg(a+4,b+5,a,b,w)}
else if(k===21)ringMyth(a,b,4,1,c)
else if(k===22)trace(.22,4)
else {ringMyth(a,b,3,1.7,c);ringMyth(a,b+6,3,1.7,w)}
return
}
if(k===14||k===23){
trace(.28,6);let r=(k===14?6:10)*p
for(let i=0;i<8;i++){let h=i*PI/4+t*20
seg(a+r*cos(h),b+.69*r*sin(h),a+r*1.34*cos(h+.33),b+r*sin(h+.33),c,2)}
ringMyth(a,b,r,.69,w,2);if(ultra)ringMyth(a,b,r+4,.69,c,2,4)
}else if(k===15){
for(let n=0;n<(ultra?4:3);n++){
const [h,v]=path(max(0,f-.105*n)),r=(7+f*14)*p
seg(h-r,v+6,h,v-2,n?c:w,3);seg(h,v-2,h+r,v+6,n?c:w,3)
}
}else if(k===16||k===22){
const [h,v]=path(min(.5,f))
line(x,y,h,v,round(3*p));if(f>.5)line(h,v,a,b,round(3*p))
crete.p(w,h,v-6,h+4,v,h,v+6,h-4,v)
if(k===22)ringMyth(h,v,7,.8,c,2)
}else if(k===17){
trace(.29,4);crete.p(c,a,b-10,a+8,b+4,a,b+1,a-8,b+4);seg(a,b-6,a,b+3,w,2)
}else if(k===19){
for(let i=0,h=x,v=y;i<8;i++){
const [m,n]=path(f*(i+1)/8),u=m+(i===7?0:sin(t*38+i*17)*10*p)
line(h,v,u,n,round(3*p));h=u;v=n
}
if(ultra||f>.75)line(a,b,a-8,b-20,3)
if(f>.72){line(X-4,Y-70,X+7,Y-28,5);line(X+7,Y-28,X,Y,5)}
}else if(k===20){
trace(.34,7);for(let i=-1;i<=1;i++)seg(a+i*4,b+6,a+i*4,b-9+4*Math.abs(i),i?c:w,2)
}else if(k===21){
for(let d of [-1,1])trace(f,4,c,d*6)
for(let i=0;i<10;i++){const h=t*4+i*PI/5;seg(a+9*p*cos(h),b+9*p*sin(h),a+14*p*cos(h),b+14*p*sin(h),c,2)}
ellipse(a,b,9*p,9*p,c);ellipse(a,b,6*p,6*p,w)
}else if(k===24){
trace(.42,6);for(let i=0;i<4;i++){let [m,n]=path(max(0,f-.05*i));seg(m,n,m+(j?-1:1)*(9-i),n+5,i?c:w,2)}
}else if(k===25){
const n=1+floor(f*12)
for(let d of [-1,1])for(let i=0;i<=n;i++){
let [h,v]=path(i*f/n)
ringMyth(h+d*17*sin(i*PI/n),v,i%2?3:5,i%2?1.6:.76,c,2)
}
rect(a-5,b-7,10,12,w);rect(a-2,b-6,4,9,c)
}
}
let exhibitPose=null,articulation=null
function triggerRelic(){
if(reduceMotion||gesture?.moved)return
if(articulation?.id===focusItem&&uiTime-articulation.start<1.45)return
articulation={id:focusItem,start:uiTime}
play(248,112,.064,.025);buzz(7)
}
function relicPose(i){
const t=0,age=articulation?.id===i?t-articulation.start:10
const ease=x=>{x=limit(x,0,1);return x*x*(3-2*x)}
const pulse=(x,a,u,h,d)=>ease((x-a)/u)-ease((x-a-u-h)/d)
const pose=[]
for(let j=0;j<[1,6,5,1][i];j++){
let v=i===0?pulse(t%4.8,.6,.93,.95,1.24):i===1?pulse((t+(j<3?2.4:0))%4.8,.35+j%3*.1,.28,.96,.65):i===2?pulse(t%4.8,.13+j*.118,.66,.66,1.12):0
if(i===3){
const phase=t/2.4
v=floor(phase)+ease((phase%1-.24)/.52)+6*ease(age/1.4)
pose.push(round(v*22)%132/22)
}else{
const delay=i===2?j*.065:0
const hit=pulse(age,delay,.23,.46+(i===1?j%3*.09:0),.48)
pose.push(round((v+(1.24-v)*hit)*10)/10)
}
}
return pose
}
function sacredMount(i,{part,box,tube,disc,jet,bolt,bore,sides,I,D,S,A,W,C,B}){
const bronze='#a5622e',gold='#f7ba54',edge='#fff3b9',titanium='#c6deee'
function core(x,y,z,r){
disc(x,y,z,r+2,3,bronze);disc(x,y,z+2,r+1,2,gold);disc(x,y,z+3,r,2,B)
disc(x,y,z+4,r-1,2,C);disc(x-1,y-1,z+5,2,1,W)
}
if(i===0){
tube(0,6,1,4,50,I);tube(0,5,1,3,49,C)
for(let j=0;j<6;j++)tube(0,5+j*4,1,4,2,j%2?gold:B)
jet(0,27,1,5,C)
const f=exhibitPose?.[0]??.48,tip=round(f*7)
tube(0,-16,1,4,9+tip*2,D);tube(0,-18-tip,1,3,9,gold)
for(let j=0;j<21;j++){
const w=1+min(6,floor(j*.52),floor((24-j)*.8))
box(0,j-37-tip,1,w*2,2,4,edge);box(0,j-37-tip,3,w,2,2,C)
}
sides(d=>{
for(let j=0;j<18;j++){
const n=round(18-14*(j/17)**2+(f-.42)*(17-j)*.56)
box(n*d,j-24,1,7,2,5,gold);box((n-1)*d,j-24,4,4,2,2,j<6?edge:C);box((n+2)*d,j-24,4,2,2,1,B)
}
for(let j=0;j<4;j++)box((5+j*2)*d,j*3-5,1,4,9-j,5,j%2?B:gold,1)
})
sides(d=>{bolt(10*d,-8,6,4);disc(10*d,-8,9,1,2,C)})
box(0,-9,1,25,8,6,bronze,3);core(0,-9,6,6)
sides(d=>{box(d*6,-8,8,4,11,3,B,1);box(d*6,-11,10,2,5,1,edge);for(let j=0;j<5;j++)box((d*(7+j)),j*3-3,5,3,4,2,j%2?gold:B)})
}else if(i===1){
sides(d=>{
if(part===1&&d>0||part===2&&d<0)return
const x=part?0:d*15
box(x,9,0,23,30,11,D,4);box(x,7,6,22,24,8,titanium,4)
for(let n=-1;n<=1;n++){
const u=x+n*7
const f=exhibitPose?.[(d>0?3:0)+n+1]??.8
const len=round(13-2*Math.abs(n)+f*(15-4*Math.abs(n)))
box(u,-3,5,7,11,10,bronze,1)
for(let j=0;j<len;j++){
const h=9-round((4+7*f)*(j/len)**3),xx=u+round(n*f*j*.128)
box(xx,-5-j,h,j<len-6?5:3,2,4,S)
box(xx,-5-j,h+2,j<len-4?4:2,2,2,W)
if(j<12)box(xx,-5-j,h+3,2,2,1,'#47cfff')
}
box(u,6,10,4,9,3,I,1);box(u,9-7*f,13,3,5,2,gold);box(u,9-7*f,14,1,3,1,edge)
}
core(x,13,11,5);jet(x,22,3,6,'#43dcff')
})
}else if(i===2){
tube(0,-5,1,7,40,bronze);bore(0,-24,1,6);jet(0,18,1,6,C)
sides(d=>{
for(let n=0;n<5;n++){
const f=exhibitPose?.[n]??.4
const x=d*(6+n*6+round((n+1)*(f-.46)*1.55)),y=11-n*6+round(3*f*n*.2)
const lift=round(f*(2+n*1.75))
if(n===4)for(let j=0;j<30;j++)box(d*(5+(Math.abs(x)-5)*j/30),3+(y-3)*j/30,4+(3+lift)*j/30,4,3,3,bronze,1)
for(let j=0;j<16;j++){
const v=x-d*round(j*(.5+.28*f))
box(v,y+j,4+n+lift,7,3,4,'#8e2533',1)
box(v,y+j,7+n+lift,j<2?2:5,3,2,n%2?'#ff9a31':C)
box(v+d*2,y+j,8+n+lift,2,2,1,gold)
}
for(let j=0;j<10;j++)box(x+d*round(j*(.18+.5*f)),y-j,5+n+lift,5-floor(j/3),2,4,j>6?edge:gold)
}
})
core(0,4,11,6)
}else{
box(0,0,0,42,42,9,D,7);box(0,0,4,40,40,4,gold,7)
tube(0,-21,3,8,16,D);bore(0,-28,3,8)
disc(0,0,7,23,3,I);disc(0,0,9,22,2,bronze);disc(0,0,10,21,2,D)
const angle=(exhibitPose?.[0]||0)*PI/3
for(let n=0;n<6;n++){
const a=n*PI/3+angle,x=round(15*cos(a)),y=round(15*sin(a))
disc(x,y,8,9,6,I);disc(x,y,11,8,3,bronze);disc(x,y,13,7,3,B);disc(x,y,15,5,2,C)
bolt(x,y,17,3)
for(let j=-1;j<=1;j++)box(x+5*cos(a+j*.28),y+5*sin(a+j*.28),17,2,2,2,n===0?edge:gold)
box(x+7*cos(a),y+7*sin(a),15,3,3,2,n===0?edge:gold,1)
}
core(0,0,15,8)
for(let j=0;j<3;j++){const a=-angle*2+j*PI*2/3;box(6*cos(a),6*sin(a),21,2,2,1,gold)}
sides(d=>{jet(d*12,21,1,7,C);box(d*21,0,4,4,23,8,gold,1)})
}
}
const gunDesign=[
['#58d9ff','#206998','双翼交替蓄能，点数越高连发越长。'],
['#ffae39','#ba5121','活塞压入炮膛，满蓄后整座炮身后坐。'],
['#ff7151','#942e36','弹仓逐列解锁，三枚导弹弧线包抄。'],
['#ffc950','#995123','转管随转速升温，六连射后弹壳飞出。'],
['#58f1db','#0a857e','双环相向加速，弧光交错命中。'],
['#ff8b43','#9f4434','两只弹鼓轮流上膛，榴弹抛射震爆。'],
['#ffdc51','#bd7926','蜂巢依次开盖，五枚微弹散开追踪。'],
['#98baff','#454898','双臂交错伸缩，左右轮射压制。'],
['#86f9cf','#1a948b','四翼分层列阵，依次发射脉冲。'],
['#bd9aff','#5645a7','线圈逐点通电，弹芯穿过压缩环。'],
['#ff786d','#a83355','双舱弹翼展开，两枚母弹各分成三道。'],
['#ffa16d','#b64626','滑座沿尾轨巡弋，五连射穿甲弹。'],
['#ffcf49','#b06a2a','太阳翼展开，雷达锁定后从高空打击。'],
['#51e5f6','#156799','三节列车追随入轨，合体后磁轨齐射。']
]
for(const w of forgePlans)gunDesign.push(w.slice(4,7))
gunDesign.push(['#41e8cd','#137668'],['#7cddff','#29588d'],['#ff5338','#8d342b'],['#509aff','#224791'])
const weaponRig=(()=>{
const I='#101931',D='#28364d',M='#51637b',S='#92aabe',A='#cfdee0',W='#fffae0',gold='#ffb443',cyan='#79ffff'
const layouts=[
[[-17,0,0],[17,0,0]],[[0,6,0]],[[0,1,0]],[[0,2,0]],
[[-17,-10,0],[17,10,0]],[[-15,-7,0],[15,7,0]],[[0,0,0]],[[-17,1,0],[17,1,0]],
[[-17,-15,0],[17,-15,0],[-17,15,0],[17,15,0]],[[0,4,0]],[[0,1,0]],[[0,0,0]],[[0,0,0]],[[0,-24,0],[0,1,1],[0,24,2]]
]
for(const [i] of forgePlans.entries())layouts.push(i===0?[[-18,0,0],[18,0,0]]:[[0,0,0]])
for(let i=0;i<4;i++)layouts.push([[0,0,0]])
const ports=new Map(),data=new Map(),views=new Map(),size=108
function found(k,part,detail=false){
const stage=floor((gunLevel(k)-1)/2)
const key=100*k+10*stage+part+(detail&&(k===18||k===20)?10000:0)
const meshKey=k>=36&&exhibitPose?key+':'+exhibitPose.join(','):key
if(data.has(meshKey))return data.get(meshKey)
const [C,B]=gunDesign[k],map=new Map(),vents=[];ports.set(key,vents)
const index=(x,y,z)=>(x+64)+(y+64)*128+(z+48)*16384
function solid(x,y,z,w,l,h,col,cut=0,axis=''){
const ix=round(x-w/2),iy=round(y-l/2),iz=round(z-h/2),color=parseInt(col.slice(1),16)
for(let X=0;X<w;X++)for(let Y=0;Y<l;Y++){
const u=(X+.5)*2/w-1,v=(Y+.5)*2/l-1
if(min(X,w-1-X)+min(Y,l-1-Y)<cut||axis==='z'&&u*u+v*v>1)continue
for(let Z=0;Z<h;Z++){
const q=(Z+.5)*2/h-1
if((axis==='y'&&u*u+q*q>1)||(axis==='x'&&v*v+q*q>1))continue
map.set(index(ix+X,iy+Y,iz+Z),color)
}
}
}
const box=solid
const disc=(x,y,z,r,h,c)=>solid(x,y,z,r*2,r*2,h,c,0,'z')
const tube=(x,y,z,r,l,c)=>solid(x,y,z,r*2,l,r*2,c,0,'y')
const drum=(x,y,z,r,w,c)=>solid(x,y,z,w,r*2,r*2,c,0,'x')
function grill(x,y,z,w,n,sep=3){
box(x,y,z,w,sep*n+1,2,D,1)
for(let i=0;i<n;i++)box(x,y+(i-(n-1)/2)*sep,z+1,w-2,1,2,S)
}
function jet(x,y,z,r,c){
vents.push([x,y+6,z,r])
tube(x,y,z,r,7,M);tube(x,y+2,z,r+1,3,D)
tube(x,y+4,z,r,2,I);tube(x,y+5,z,r-1,1,c);tube(x,y+6,z,1,1,W)
}
function bolt(x,y,z,r=3){
disc(x,y,z,r,3,D);disc(x,y,z+2,r-1,2,A);box(x,y,z+3,r,1,1,M)
}
function bore(x,y,z,r){
tube(x,y,z,r,5,S);tube(x,y-3,z,r,2,D);tube(x,y-4,z,r-1,2,I);tube(x,y-5,z,max(1,r-3),1,C)
}
function sides(fn){for(const d of [-1,1])fn(d)}
if(k===0){ // Two small anti-gravity pistols, forked side fins
box(0,3,0,18,27,10,D,4);box(0,2,5,16,23,5,A,4)
tube(0,-14,1,4,20,M);bore(0,-24,1,4)
box(0,-4,8,8,13,3,B,2);box(0,-5,10,4,8,2,C,1);grill(0,7,8,9,2)
sides(d=>{box(d*10,8,2,4,18,10,B,1);box(d*10,12,8,4,12,2,C,1);bolt(d*7,-5,7,2)})
jet(0,16,1,5,C)
}else if(k===1){ // Heavy recoiling iron howitzer with hydraulic rams
box(0,9,-2,40,23,12,D,6);box(0,10,4,32,24,10,B,5)
tube(0,-11,5,9,34,M);bore(0,-30,5,11)
for(let i=0;i<3;i++)tube(0,-21+i*7,5,10,4,i===2?C:S)
drum(0,6,4,9,40,D);drum(0,6,4,7,44,C);drum(0,6,4,4,46,S)
box(0,10,13,23,19,5,C,4);grill(0,13,16,16,3)
sides(d=>{tube(13*d,-7,2,3,24,S);tube(13*d,-2,2,4,12,B);jet(13*d,21,0,6,C);bolt(d*8,5,16)})
}else if(k===2){ // Six insulated missile cells
box(0,6,-2,44,28,10,D,5);box(0,12,5,36,22,9,B,4)
box(0,-6,5,46,26,25,S,3);box(0,-19,5,44,4,23,D,1)
for(let i=-1;i<=1;i++)for(let z of [0,11]){
tube(i*14,-22,z,6,6,I);tube(i*14,-25,z,5,3,A);tube(i*14,-27,z,4,3,C);tube(i*14,-29,z,2,2,W)
}
box(0,-5,18,20,24,3,C,2);grill(0,-6,20,12,4)
sides(d=>{box(d*19,-4,18,4,22,3,A,1);jet(d*12,20,1,5,C);bolt(d*14,11,10)})
}else if(k===3){ // Belt-driven sextuple rotor
box(0,20,-3,34,13,9,D,3);drum(0,12,3,10,36,B)
tube(1,9,6,12,20,M);tube(1,10,6,13,5,C);tube(1,0,6,12,5,S)
for(let y of [-26,-9])tube(1,y,6,11,4,C)
for(let j=0;j<6;j++){
const x=1+round(7*cos(j*PI/3)),z=6+round(7*sin(j*PI/3))
tube(x,-15,z,3,34,D);tube(x,-32,z,3,2,S);tube(x,-33,z,2,2,I)
}
box(-16,6,4,10,17,18,S,3);grill(-16,6,13,9,4)
for(let j=0;j<7;j++)tube(15+j,2+j*3,8-j,2,4,gold)
sides(d=>{disc(d*13,21,5,6,8,M);bolt(d*13,21,10,5)})
}else if(k===4){ // Open orbital torus with a hanging core
for(let j=0;j<40;j++){
const a=j*PI/20,x=round(cos(a)*12),y=round(sin(a)*15)
disc(x,y,1,3,7,D);disc(x,y,5,3,3,j%10<7?C:A)
}
box(0,1,1,26,4,3,S)
disc(0,0,5,7,8,I);disc(0,0,10,6,4,B);disc(0,0,13,4,3,C);disc(0,0,15,2,1,W)
bore(0,-17,3,4);jet(0,15,2,4,C)
}else if(k===5){ // Drum-fed lobbers
tube(0,-9,4,9,20,B);bore(0,-18,5,10)
box(0,5,-3,20,22,6,M,4);disc(0,7,3,13,13,D);disc(0,7,11,12,4,C)
for(let j=0;j<6;j++){let x=round(cos(j*PI/3)*8),y=7+round(sin(j*PI/3)*8);disc(x,y,13,3,4,I);disc(x,y,15,2,2,gold)}
bolt(0,7,14,5);jet(0,19,1,4,C)
}else if(k===6){ // Hexagonal swarm launcher, swept outriggers
box(0,0,0,40,35,11,D,10)
for(let j=0;j<7;j++){
const x=j===6?0:round(14*cos(j*PI/3)),y=j===6?0:round(14*sin(j*PI/3))
box(x,y,6,13,13,10,C,4);box(x,y,11,10,10,5,I,3);disc(x,y,14,4,3,B);disc(x,y,16,2,3,W)
}
sides(d=>{for(let i=0;i<6;i++)box(d*(19+i),i*3,0,3,17-i,5,i>3?C:S,1);jet(d*13,18,0,4,C)})
}else if(k===7){ // Pair of slim telescoping rifles
box(0,5,1,12,32,9,D,3);box(0,1,6,11,24,5,A,2)
tube(0,-18,1,3,20,M);bore(0,-27,1,4)
box(-4,-4,10,4,16,3,B,1);box(4,-4,10,4,16,3,C,1)
box(0,17,1,19,9,8,B,2);bolt(0,17,6,5)
box(6,3,1,7,10,7,M,1);grill(0,5,9,9,2)
}else if(k===8){ // Four manta wings
for(let j=0;j<12;j++){
const w=4+min(j,8)*3
box(0,-11+j*2,1,w,3,6,D)
box(0,-11+j*2,5,w-2,3,3,j>8?C:A)
}
tube(0,-4,6,4,24,B);tube(0,-11,7,3,10,C);disc(0,1,10,3,3,W)
sides(d=>jet(d*7,11,1,3,C))
}else if(k===9){ // Exposed accelerator and insulated twin rails
box(0,14,0,46,22,12,D,5);box(0,10,6,38,13,9,M,3)
box(0,-4,1,6,35,5,I);tube(0,-6,5,2,24,cyan)
sides(d=>{
box(d*12,-8,4,11,53,12,D,3);box(d*12,-8,9,8,52,4,A,2)
box(d*8,-9,11,2,47,3,C)
for(let j=0;j<6;j++){box(d*14,-25+6*j,5,13,4,15,B,1);box(d*13,-25+6*j,13,11,3,2,C)}
box(d*12,-34,5,14,8,16,S,2);bolt(d*12,-34,14,3);jet(14*d,23,0,6,C)
})
disc(0,14,10,10,6,B);disc(0,14,14,7,3,C);disc(0,14,17,4,4,W)
}else if(k===10){ // Twin split warheads with folding fins
box(0,10,-2,42,20,10,M,4);box(0,9,4,13,22,8,B,3)
sides(d=>{
tube(d*13,-1,5,8,41,A);tube(d*13,3,5,9,7,C);tube(d*13,15,5,10,9,D)
for(let j=0;j<7;j++)tube(d*13,-22-j*2,5,8-j,2,j<2?B:C)
for(let j=0;j<8;j++)box(d*(18+j),7+j*2,3,3,14-j,5,j<5?B:C)
jet(d*13,21,4,6,cyan)
});grill(0,10,9,10,4)
}else if(k===11){ // Curved lateral rail with a sliding gun carriage
for(let j=-16;j<=16;j++){
const y=19-round(j*j*.045)
box(2*j,y,0,3,10,6,M);box(2*j,y,4,3,5,3,j%3?B:S)
}
sides(d=>{bolt(31*d,8,6,5);tube(d*5,-9,8,4,35,S);bore(d*5,-27,8,5)})
disc(0,14,8,11,9,D);disc(0,14,14,9,4,C);bolt(0,14,17)
box(0,-2,10,28,16,9,D,4);box(0,-4,15,24,11,3,C,3);grill(0,-4,17,16,3)
}else if(k===12){ // Deployable photovoltaics and parabolic receiver
drum(0,0,0,4,46,S)
sides(d=>{
box(26*d,0,0,20,34,5,B,2);box(26*d,0,3,19,33,2,gold,1)
for(let j=0;j<4;j++)for(let l=0;l<2;l++){
let x=d*(22+8*l),y=-12+8*j
box(x,y,5,7,7,3,'#214274');box(x,y,7,6,6,2,'#396eb3');box(x,y-2,8,5,1,1,'#7fe1ff')
}
jet(8*d,14,-1,3,cyan)
})
box(0,0,-1,18,30,12,D,4);box(0,0,5,15,23,4,A,3)
for(let i=-15;i<=15;i++)for(let j=-15;j<=15;j++){
const q=Math.hypot(i,j)
if(q<15.6)box(i,j,7+round(q*q/26),1,1,3,q>14?gold:q>13?D:q<4?B:(i%6&&j%6)?S:A)
}
for(let i=0;i<3;i++)for(let j=0;j<11;j++)box(round((11-j)*cos(i*2.094)),round((11-j)*sin(i*2.094)),15+j,2,2,2,D)
disc(0,0,25,4,4,B);disc(0,0,28,3,3,C);disc(0,0,30,1,2,W)
}else if(k>=36){sacredMount(k-36,{part,box,tube,disc,jet,bolt,bore,sides,I,D,S,A,W,C,B})
}else if(k>=14){forgeModel(k,{box,tube,disc,drum,jet,bore,bolt,grill,sides,I,D,M,S,A,W,C,B,gold})
}else{ // Train pilot, magnetic coupling carriage, power tender
box(0,0,-1,19,21,8,D,3)
sides(d=>{box(d*10,1,2,4,18,7,S,1);box(d*11,1,5,2,15,2,C)
for(let y of [-6,6])drum(d*10,y,-2,3,4,I)})
if(part===0){
for(let j=0;j<13;j++){
let w=min(19,5+2*j)
box(0,-16+2*j,3,w,3,6+j,j>9?B:A)
if(j>3&&j<9)box(0,-16+2*j,7+floor(j/2),w-2,3,3,j===4?cyan:I)
}
box(0,6,16,14,7,3,C,2);box(0,-11,10,6,4,3,gold,1)
}else if(part===1){
box(0,0,6,14,20,6,I,3)
sides(d=>{tube(d*6,0,10,3,21,B);for(let j=0;j<4;j++)tube(d*6,-7+j*5,10,4,2,C)})
tube(0,0,10,2,16,W)
}else{
box(0,0,6,16,19,10,A,3);disc(0,-2,12,7,3,D);disc(0,-2,14,5,3,C);disc(0,-2,16,2,2,W)
sides(d=>jet(d*5,10,2,4,C))
}
}
if(k===3)jet(1,24,5,4,C)
if(k===7)jet(0,20,1,3,C)
if(k===11)sides(d=>jet(d*12,17,1,3,C))
if(detail&&k===18){
for(const y of [-22,12]){
for(const d of [-1,1]){
tube(0,y+d*4,4,9,1,'#803c23')
tube(0,y+d*3,4,9,1,'#ffe793')
}
tube(0,y,4,10,3,'#5c302a');tube(0,y,4,10,1,'#fff4b3')
}
tube(0,-35,4,6,1,I);tube(0,-36,4,4,1,'#e45924')
tube(0,-37,4,3,1,gold);tube(0,-38,4,2,1,W)
sides(d=>{
box(d*4,-4,9,1,20,1,'#721e2d')
for(let y of [-11,-6,-1,4])box(d*4,y,9,1,2,1,gold)
box(d*13,1,7,4,10,2,'#6c1929',1)
for(let i=-1;i<2;i++)box(d*13,1+i*3,8,3,1,1,'#ed7062')
})
tube(0,22,4,8,2,'#914126');tube(0,21,4,8,1,'#ffdc7f')
}
if(detail&&k===20){
for(let i=-1;i<=1;i++){
const y=i?-10:-19,x=i*18
tube(x,y-3,4,5,1,I);tube(x,y-1,4,5,2,S)
tube(x,y,4,5,1,'#337a93')
for(let h=0;h<3;h++)tube(x,y+3+4*h,4,5,1,h===2?S:M)
box(x,y+5,9,4,15,2,I,1);box(x,y+4,10,2,12,1,C)
box(x,y-1,11,2,3,1,W);box(x,y+8,11,2,1,1,S)
tube(x,y-11,4,5,1,'#228f9e')
}
sides(d=>{box(10*d,2,9,7,4,2,M,1);box(10*d,2,10,6,2,1,A)})
disc(0,2,12,4,2,'#15658b');disc(0,2,14,3,2,C);disc(-1,1,15,1,2,W)
}
if(stage)sides(d=>{
const x=d*([0,4,5,7,8,13,14].includes(k)?9:14)
box(x,7,6,6,14,5,I,1);box(x,6,9,5,11,2,S,1);box(x,5,11,2,7,1,C)
if(stage===2){
tube(x+3*d,7,5,3,17,D);jet(x+3*d,15,5,3,C)
for(let j=0;j<3;j++)box(x+d*(3+j),1+j*4,10,7,2,3,j===1?C:A)
}
})
const pts=[]
for(const [idx,col] of map){
const mask=(!map.has(idx+16384)?1:0)|(!map.has(idx-1)?2:0)|(!map.has(idx+1)?4:0)|(!map.has(idx-128)?8:0)|(!map.has(idx+128)?16:0)
if(!mask)continue
pts.push((idx&127)-64,(idx>>7&127)-64,(idx>>14)-48,mask,col>>16,col>>8&255,col&255)
}
const packed=new Int16Array(pts);data.set(meshKey,packed)
if(meshKey!==key){
poseKeys.push(meshKey)
if(poseKeys.length>56)data.delete(poseKeys.shift())
}
return packed
}
const poseKeys=[],posedViews=new Map(),detailViews=new Map(),fittings=new Map()
let zBuffer
function display(k,x,y,yaw,slot){
const step=(round(yaw*32/PI)%64+64)%64
const id=(k*3+floor((gunLevel(k)-1)/2))*3+slot
let fit=fittings.get(id)
if(!fit){
let l=0,r=0,t=0,b=0
const c=cos(step*PI/32),s=sin(step*PI/32)
for(const [ox,oy,part] of layouts[k]){
const p=found(k,part,true)
for(let j=0;j<p.length;j+=7){
const u=p[j]+ox,v=p[j+1]+oy,h=p[j+2]*.683
const X=slot?u*c-v*s:Math.sqrt(u*u+v*v),Y=slot?u*s+v*c:X
l=min(l,slot?X:-X);r=max(r,X);t=min(t,(slot?Y:-Y)*.73-h);b=max(b,Y*.73-h)
}
}
const zoom=slot?min(slot===1?1.42:3.35,(slot===1?82:200)/(r-l+4),(slot===1?55:128)/(b-t+4)):min(3.15,145/(r+2),106/(2-t),87/(b+2))
fit=[round(size*zoom),slot?(l+r)*zoom/2:0,slot?(b+t)*zoom/2:0]
fittings.set(id,fit)
}
const [w,dx,dy]=fit
if(!slot&&!reduceMotion){
const angle=step*PI/32,cs=cos(angle),sn=sin(angle),u=w/size
for(const [ox,oy,part] of layouts[k]){
const key=100*k+10*floor((gunLevel(k)-1)/2)+part+((k===18||k===20)?10000:0)
const mesh=found(k,part,true),vents=ports.get(key)
if(!vents.length&&k===13)continue
if(!vents.length){
let r=0
for(let j=7;j<mesh.length;j+=7)if(mesh[j+1]>mesh[r+1]||mesh[j+1]===mesh[r+1]&&Math.abs(mesh[j])<Math.abs(mesh[r]))r=j
vents.push([mesh[r],mesh[r+1],mesh[r+2],3])
}
for(const [px,py,pz,rad] of vents){
const X=px+ox,Y=py+oy,xx=x+(X*cs-Y*sn)*u,yy=y+((X*sn+Y*cs)*.73-pz*.683)*u
const len=(13+4*sin(uiTime*7+px))*u,c=gunDesign[k][0]
ribbon(v=>[xx-v*len*sn+v*3*sin(8*v-uiTime*9),yy+v*len*.73*cs],15,max(4,rad*u),c,'#fffde1',c+'44')
}
}
}
g.drawImage(sprite(k,step,-1,true),round(x-dx-w/2),round(y-dy-w/2),w,w)
}
function sprite(k,step,unit,exhibit=false){
let id=(k*12+floor((gunLevel(k)-1)/2)*4+unit+1)*64+step
const posed=k>=36&&exhibitPose
const cache=posed?posedViews:exhibit?detailViews:views
if(posed)id=id+':'+exhibitPose.join(',')
if(cache.has(id))return cache.get(id)
const scale=exhibit?2:1,n=size*scale,canvas=deviceIO.surface()
if(!zBuffer||zBuffer.length<n*n)zBuffer=new Float32Array(n*n)
const depth=zBuffer
depth.fill(-1e3,0,n*n)
canvas.width=canvas.height=n
const ctx=context2D(canvas),pic=ctx.createImageData(n,n),px=pic.data
const c=cos(step*PI/32),s=sin(step*PI/32)
const maskX=s>0?4:2,maskY=c>0?16:8
for(const [offsetX,offsetY,part] of unit<0?layouts[k]:[[0,0,unit]]){
const p=found(k,part,exhibit)
for(let j=0;j<p.length;j+=7){
const x=p[j]+offsetX,y=p[j+1]+offsetY,z=p[j+2],mask=p[j+3]
if(!(mask&(1|maskX|maskY)))continue
const u=x*c-y*s,v=x*s+y*c,py=.73*v-.683*z,d=.683*v+.73*z
const side=(mask&maskX)&&(!(mask&maskY)||Math.abs(s)>Math.abs(c))
const f=mask&1?1:side?.65-.18*c*Math.sign(s):.68+.19*s*Math.sign(c)
if(exhibit){
const X=n/2+u*2,Y=n/2+py*2,x0=round(X),y0=round(Y)
for(let yy=y0-1;yy<=y0+1;yy++)for(let xx=x0-1;xx<=x0+1;xx++){
const i=xx+yy*n,dd=d-.38*((xx-X)**2+(yy-Y)**2)
if(xx<0||xx>=n||yy<0||yy>=n||depth[i]>=dd)continue
depth[i]=dd
px[4*i]=f*p[j+4];px[4*i+1]=f*p[j+5];px[4*i+2]=f*p[j+6];px[4*i+3]=255
}
continue
}
const a=floor(54+u),b=floor(54+py),du=u+54-a,dv=py+54-b
for(let l=0;l<4;l++){
const dd=d-1.45*((du-(l&1))**2+(dv-(l>>1))**2),i=b*n+a+(l&1)+(l>>1)*n
if(i<0||i>=n*n||depth[i]>=dd)continue
depth[i]=dd;px[4*i]=f*p[j+4];px[4*i+1]=f*p[j+5];px[4*i+2]=f*p[j+6];px[4*i+3]=255
}
}
}
if(exhibit){
const ink=new Uint32Array(px.buffer)
for(let i=2*n;i<n*n-2*n;i++){
const z=depth[i]
if(z<-999)continue
const above=depth[i-n],left=depth[i-1],high=above<z-2||left<z-2
const valley=above>z+2||left>z+2
const hot=px[4*i]+px[4*i+1]+px[4*i+2]>155
const shine=valley?-.25:high&&hot?.26:depth[i+n]>z+2?-.11:0
if(shine)for(let c=0;c<3;c++){
const a=i*4+c
px[a]+=shine*(shine>0?246-px[a]:px[a])
}
}
motorPool.outerInk(ink,n)
}else{
const ink=new Uint32Array(px.buffer)
for(let i=n;i<n*n-n;i++)if(depth[i]===-1e3&&(depth[i-1]>-999||depth[i+1]>-999||depth[i+n]>-999||depth[i-n]>-999))ink[i]=0xff21120c
}
ctx.putImageData(pic,0,0)
if(cache.size>=(posed?42:exhibit?22:140))cache.delete(cache.keys().next().value)
cache.set(id,canvas)
return canvas
}
function draw(k,x,y,yaw,scale,unit=-1){
const step=(round(yaw*32/PI)%64+64)%64,w=round(size*scale)
g.drawImage(sprite(k,step,unit),round(x-w/2),round(y-w/2),w,w)
}
function prizeView(k,x,y,yaw,z){
const a=(round(yaw*32/PI)%64+64)%64,w=round(108*z)
if(w>0)g.drawImage(sprite(k,a,-1,true),round(x-w/2),round(y-w/2),w,w)
}
return {draw,layouts,display,prizeView}
})()
const weaponArt=weaponRig.draw
const caseColors=['#bcd5e9','#57ddff','#ffab71'],tabColors=['#8cdcff','#ff896a',limitedGold]
let carFilter=-1,showExchange=false,inspectFrom='garage'
function ballIcon(x,y,t){
g.save();g.translate(x,y)
bevel(-19,-21,38,42,5,'#517a90');bevel(-17,-19,34,38,4,'#81e3e1')
bevel(-15,-16,30,22,3,'#183751')
for(let j=0;j<7;j++){
let X=(j%3-1)*10,Y=1-floor(j/3)*7
if(j===6)X=0
ellipse(X,Y,5,5,'#0d1930');ellipse(X,Y,4,4,['#ffb433','#ff665e','#b78dfa','#5eb3fc','#59ead3'][j%5])
rect(X-2,Y-2,3,2,'#ffffffc0')
}
bevel(-19,6,38,15,3,'#209f9e');rect(-18,6,36,2,'#abffec')
bevel(1,10,13,9,2,'#101d34');rect(3,11,9,2,'#4882a2')
bevel(-15,10,12,7,2,'#842529');rect(-13,10,8,4,'#ff6d59')
rect(-14,-18,27,2,'#fff');rect(-13,-14,2,10,'#e1ffff7a')
g.restore()
}
function tokenIcon(x,y,coin=false){
const c=coin?'#ffbd51':'#7af3dc',s=coin?'#bc671e':'#168c99'
bevel(x-9,y-8,18,18,5,s);bevel(x-9,y-9,18,16,5,c);bevel(x-6,y-6,12,11,4,s)
if(coin){rect(x-2,y-4,4,7,c);rect(x-3,y-4,6,1,'#fffdec')}
else{rect(x-4,y-1,8,2,c);rect(x-1,y-4,2,8,c)}
rect(x-4,y-8,8,2,'#e9fffa')
}
function paneButton(x,y,w,h,label,run,c,active=true,size=15){
if(label==='限定'){
limitedBadge(x,y,w,h,active,size)
if(run)bind(x,y,w,h,run,label)
return
}
const bg=c===limitedGold?'#101014':active?'#22394d':'#182842'
bevel(x,y,w,h,5,active?c:'#425a76');bevel(x+1,y+1,w-2,h-2,4,bg)
if(active){bevel(x+2,y+2,w-4,h-4,4,c+'23');rect(x+7,y+h-3,w-14,2,c)}
captionAt(label,x+w/2,y+h/2,min(size,(w-9)/label.length),active?c:'#cadbea')
if(run)bind(x,y,w,h,run,label)
}
function limitedCoinArt(x,y,r){
if(r<=0)return
g.save();g.translate(x,y);g.scale(r/32,r/32)
for(const [d,c] of [[32,'#462613'],[30,'#ffefad'],[27,'#c98231'],[24,'#15121c'],[20,limitedGold],[18,'#251b22']])bevel(-d,-d,d*2,d*2,d*.55,c)
for(let i=0;i<4;i++){
shape([[0,-23],[5,-5],[0,0],[-5,-5]],i%2?'#e8ab53':'#fff4bd')
rect(-2,-29,4,4,'#fff3c5');g.rotate(Math.PI/2)
}
bevel(-5,-5,10,10,3,'#ffefae');rect(-2,-2,4,4,'#633410');g.restore()
}
function currencyBar(y,shop){
if(!shop&&volatileSave)return captionAt('当前为临时存档，请到战绩册导出',180,y,13,'#ffba95')
const gap=shop?91:113
;[book.coins,book.tokens,book.limitedTokens].forEach((n,i)=>{
const x=(shop?26:33)+gap*i
if(i===2)limitedCoinArt(x,y,10);else tokenIcon(x,y,i===0)
captionAt(['金币','扭蛋币','限定币'][i],x+15,y-9,11,dimUI,'left')
captionAt(String(n),x+15,y+8,min(15,93/String(n).length),['#ffda88','#87ffe0',limitedGold][i],'left')
})
if(shop)paneButton(286,y-17,59,34,'兑换',()=>showExchange=true,'#83eddb')
}
function exchangePanel(){
buttons=[]
rect(0,0,360,720,'#050b18ce')
pad(23,214,314,294,'#182940','#72d5d7')
titleAt('兑换扭蛋币',180,255,24,ivoryMenu,'#3b9ca5')
tokenIcon(88,302,true);captionAt('100',125,302,20,'#ffd987');captionAt('兑换',180,302,15,dimUI);tokenIcon(229,302);captionAt('1',260,302,20,'#abffea')
captionAt('持有 '+book.coins+' 金币   /   '+book.tokens+' 扭蛋币',180,349,14,ivoryMenu)
const n=floor(book.coins/100)
for(let j=0;j<2;j++)paneButton(44+141*j,381,132,44,j?'全部兑换 ×'+n:'兑换 1 枚',()=>{cash(j?Infinity:1);showExchange=false},'#82f4d9',n>0)
paneButton(44,444,273,39,'取消',()=>showExchange=false,skyUI,false)
}
function cabinetShell(pool,r,t,sig){
const dark='#0a1428',metal='#57738b',white='#f6fcf1',a=caseColors[r],led=sig.lit?sig.ink:a
const P=(c,...xy)=>shape(xy,c)
function mirrored(fn){for(const d of [-1,1]){g.save();g.translate(161,0);g.scale(d,1);fn();g.restore()}}
if(pool===0){
mirrored(()=>{
P(dark,[16,98],[76,88],[146,76],[135,121],[78,131],[38,119])
for(let i=0;i<3;i++){
const X=145-i*14,Y=80+i*15
P('#c68b43',[17,99+i*9],[X,Y],[X-12,Y+15],[21,120])
seg(25,101+i*8,X-4,Y+2,'#ffe9a6',3)
P('#176160',[32,106+i*8],[X-13,Y+6],[X-19,Y+10])
}
for(let j=0;j<6;j++){
const y=123+56*j
bevel(116,y,24,55,5,dark);bevel(118,y+2,20,51,4,'#385463')
rect(120,y+3,5,47,'#65817c');rect(119,y+3,16,2,'#97aa8a')
P('#173841',[128,y+10],[135,y+25],[128,y+40],[121,y+25])
P('#72efcc',[128,y+16],[131,y+25],[128,y+34],[125,y+25])
}
for(const y of [120,283,439]){
bevel(111,y,34,13,3,'#804733');rect(112,y+1,32,5,'#edbb62');rect(116,y+1,23,2,'#fff2af')
}
for(let j=0;j<3;j++){
const x=112+j*10,y=129+j*8
P('#18634e',[x,y],[x+12,y+3],[x+7,y+25])
seg(x,y,x+7,y+19,'#8abb6a',2)
}
rect(125,279,6,34,'#663325')
const f=reduceMotion?0:4*sin(t*10)
ellipse(128,260,22,32,'#ff8e2722')
P('#fc6429',[117,269],[119,247],[125,254],[131,232+f],[139,253],[138,270])
P('#ffe17b',[120,269],[130,246-f],[135,269])
bevel(113,268,30,12,4,'#ad642c');rect(113,268,30,4,'#ffdd85')
})
limitedCoinArt(161,99,24)
return
}
if(pool===1){
mirrored(()=>{
P(dark,[12,95],[65,79],[148,79],[160,99],[154,130],[129,121],[46,116])
P('#d64438',[16,97],[72,83],[148,83],[151,107],[115,100],[36,105])
seg(72,84,147,84,'#ffb099',3)
flagBand(51,89,14,2,6,white)
P(dark,[137,78],[150,78],[158,89],[157,121],[148,128],[138,121])
rect(142,85,8,29,'#f05743');rect(143,87,3,17,'#ffb87d')
P(dark,[115,134],[141,117],[154,131],[154,244],[140,260],[124,251])
P('#c33c30',[121,137],[140,125],[149,135],[149,237],[133,253],[125,244])
P(white,[124,144],[145,129],[149,136],[126,161])
bevel(129,163,17,71,4,dark);rect(134,165,6,67,'#d7ebf1')
for(let i=0;i<8;i++)seg(129,169+8*i,145,173+8*i,i<2?white:'#ff6843',4)
P(dark,[121,244],[155,227],[159,319],[131,362],[86,352],[108,320])
P('#32465f',[126,253],[150,241],[154,316],[129,350],[106,344])
for(let j=0;j<5;j++)seg(130,266+j*13,148,255+j*13,j<2?led:'#101d30',6)
bevel(122,369,31,119,9,'#070e1b');bevel(125,374,24,105,6,'#26374a')
for(let j=0;j<10;j++){seg(125,378+10*j,136,383+10*j,'#0c1424',4);seg(136,383+10*j,149,377+10*j,'#0c1424',4)}
rect(114,382,8,74,'#d24234');rect(114,398,8,21,white)
P(dark,[0,489],[113,485],[155,462],[160,495],[145,507],[0,510])
P('#d93e32',[0,491],[114,489],[151,472],[154,487],[121,499],[0,500])
seg(78,498,119,497,led,3);seg(118,497,150,485,white,3)
flagBand(46,344,10,2,5,white)
})
bevel(109,87,105,26,5,dark)
for(let j=0;j<5;j++){
const x=122+j*20,lit=sig.lit?j<sig.lit:j===floor(t*3)%5
ellipse(x,100,8,8,'#344861');ellipse(x,100,6,6,lit?(sig.lit?led:'#ff523d'):'#802939')
rect(x-3,96,6,2,lit?white:'#ad5758')
}
}else{
const jade='#37cbb2',hi='#b6ffe2',gold='#e9ac60',lacquer='#a62e36'
mirrored(()=>{
P(dark,[0,74],[36,74],[81,91],[130,97],[159,79],[152,112],[131,124],[0,121])
P('#196371',[0,79],[32,79],[78,96],[133,102],[155,89],[146,108],[128,116],[0,114])
for(let j=0;j<11;j++)seg(12+j*12,82+min(20,3*j),15+j*12,113,j%2?'#0c3e54':'#218584',4)
seg(9,78,36,78,hi,2);seg(36,78,82,94,jade,3);seg(82,94,128,99,jade,3);seg(128,99,154,87,hi,3)
seg(20,115,133,116,gold,3);seg(133,116,149,107,gold,3)
bevel(121,120,21,220,5,dark);rect(124,124,14,207,lacquer);rect(126,130,3,199,'#ec6950')
for(let y of [128,145,247,316]){bevel(119,y,26,10,2,'#8b492a');rect(120,y,24,3,gold)}
const x=148+round(2*sin(t*3))
seg(146,115,x,153,gold,2);seg(x,182,x,215,lacquer,4)
bevel(x-11,146,22,43,7,dark);bevel(x-9,150,18,35,5,'#d53932')
rect(x-5,151,8,32,'#ff7644');rect(x-4,153,3,28,'#ffd572')
for(let y of [150,181,204])rect(x-8,y,16,3,gold)
P(dark,[131,316],[153,299],[147,342],[125,363],[79,358],[88,337])
P('#1d7777',[133,321],[149,309],[140,341],[119,357],[83,354],[98,339])
seg(90,352,132,345,jade,3);seg(132,345,143,327,hi,2)
for(const y of [368,399,430,461]){
bevel(121,y,23,29,6,'#113342');bevel(123,y+1,19,25,6,'#198384')
crete.gem(132,y+12,7,jade,hi)
}
P(dark,[0,478],[125,478],[151,494],[151,508],[0,508])
rect(0,482,131,7,lacquer);rect(0,483,129,2,gold)
rect(0,492,146,10,'#195363');rect(0,493,145,2,jade)
for(let j=0;j<5;j++)rect(j*25+8,495,14,3,'#327a81')
})
for(let j=0;j<4;j++)crete.gem(116+30*j,100,11,['#40dcc3','#edf7ff','#ff5135','#4da7ff'][j],white)
}
}
const miniCache=new Map()
function miniCase(p,r,x,y,s){
const id=p*3+r
if(!miniCache.has(id)){
const old=g,c=deviceIO.surface();c.width=720;c.height=910
g=context2D(c);g.scale(2,2);g.translate(0,-68);arcade.miniature(p,r,.05);g=old
miniCache.set(id,c)
}
g.save();g.imageSmoothingEnabled=true;g.drawImage(miniCache.get(id),round(x-175*s),y,360*s,455*s);g.restore()
}
function vaultUI(t){
pageTop('扭蛋大厅','')
currencyBar(98,true)
const p=poolTab,c=tabColors[p]
;[1,0,2].forEach((i,j)=>paneButton(14+j*113,131,106,39,poolNames[i],()=>{poolTab=i;poolRank=[1,0,2][i]},tabColors[i],p===i,17))
if(p===2)shrineLobby(t)
else{
bevel(13,184,334,469,9,c);bevel(14,185,332,467,8,'#0c1c30')
g.save();g.beginPath();g.rect(16,196,328,332);g.clip()
for(let i=0;i<29;i++)rect(16,196+i*12,328,12,p?'rgb('+(29+i*5)+','+(32+i*2)+','+(53+i)+')':'rgb(12,'+(35+i*4)+','+(48+i*3)+')')
for(const d of [-1,1]){
g.save();g.translate(180,0);g.scale(d,1)
if(p){
for(let i=0;i<6;i++){
const y=340+i*12
seg(42,y,181,y-95,'#322537',10);seg(42,y,181,y-95,i%2?'#ff9460':'#ffebbb',3)
}
flagBand(116,213,9,4,7,'#f2e4cf')
for(let j=0;j<4;j++)seg(30+j*13,428,40+j*56,535,j===2?'#ff8663':'#542d3a',5)
}else{
for(let i=0;i<4;i++){
const x=70+i*27
for(let k=0;k<9;k++)rect(x-k*3,304-i*17+k*18,21+k*6,19,i%2?'#14464b':'#206563')
rect(x+9,302-i*17,3,12,'#f7c172')
}
for(let j=0;j<6;j++){
const x=105+j*11,y=202+(j*27)%67
seg(x,182,x,y,'#40887a',2);shape([[x-5,y-8],[x+5,y-8],[x,y+9]],'#76c689')
}
}
for(let i=0;i<17;i++)rect(102+i*29%59,510-((i*93+(reduceMotion?0:t*26))%219),2,3,p?'#ffd091':'#9cffcd')
g.restore()
}
ellipse(180,498,149,24,'#081626');ellipse(180,494,141,21,c);ellipse(180,492,138,20,'#18263b')
miniCase(p,p?0:1,184,199,.69)
g.restore()
;['普通','史诗','传说','神话','限定币'].forEach((label,i)=>{
const x=54+i*63
captionAt(label,x,546,13,[ivoryMenu,alloys[2],alloys[3],alloys[4],limitedGold][i])
captionAt(poolRates[i]+'%',x,566,16,ivoryMenu)
})
captionAt(p?'重复赛车返还 20 金币  ·  限定币可抽四象':'重复武器可升级  ·  限定币可抽四象',180,589,13,dimUI)
paneButton(26,605,308,37,'进入'+poolNames[p]+'机   /   1 扭蛋币一抽',()=>openPool(p),c)
bind(20,190,320,333,()=>openPool(p),poolNames[p]+'扭蛋机')
}
paneButton(14,665,332,40,p===2?'查看四象收藏':'查看'+(p?'赛车':'武器')+'图鉴',()=>{
cabinet=p===0?1:0;shelf=-1;carFilter=p===2?5:-1;garageY=0;showPage('garage')
},c,false)
if(showExchange)exchangePanel()
}
function shrineLobby(t){
const unlocked=book.relicKit.length+book.fleet.filter(i=>i>=16).length,c=limitedGold
bevel(13,184,334,469,9,'#386a78');bevel(14,185,332,467,8,'#0d2234')
g.save();g.beginPath();g.rect(16,190,328,389);g.clip()
for(let j=0;j<27;j++)rect(16,190+11*j,328,11,'rgb('+(12+j)+','+(31+j*3)+','+(55+j*3)+')')
ellipse(179,353,111,111,'#84cccd');ellipse(179,353,103,103,'#bbefe0')
for(let d of [-1,1]){
g.save();g.translate(180,0);g.scale(d,1)
for(let i=0;i<5;i++){
let x=100+i*14
shape([[x-46,460],[x-7,352-i*15],[x+27,386-i*16],[x+55,469]],i%2?'#306279':'#153b57')
}
for(let i=0;i<7;i++)rect(70+i*7,320+i*7,84-i*6,3,'#ecfeec77')
for(let j=0;j<3;j++){
const x=131+j*6,y=426-j*25
rect(x,y,38,74,'#102636')
shape([[x-25,y+8],[x+8,y-7],[x+18,y-17],[x+55,y+8]],'#0b2335')
rect(x+7,y+11,4,7,'#ffc57e')
}
g.restore()
}
for(let j=0;j<22;j++)rect(20+(j*107)%310,190+(j*83+300-(t*13)%300)%300,2,2,'#e1ffe8aa')
g.restore()
titleAt('四象巡游',180,218,26,'#fff6d6','#4da193')
captionAt('12.29 — 01.27   /   第一期',180,243,13,'#c3f6ed')
ellipse(180,477,136,17,'#071523');ellipse(180,474,126,10,'#3a8f8a')
miniCase(2,2,184,256,.495)
for(let j=0;j<4;j++){
const x=59+j*81,i=16+j
bevel(x-38,498,74,73,5,'#171616')
giltLine(x-33,499,64,t,2)
if(floor(t*.32)%2)emblem(j,x,527,.82,t);else fleetPic(i,x,526,.7,t)
captionAt(paintFleet[i]+' '+(Number(book.fleet.includes(i))+Number(book.relicKit.includes(j)))+'/2',x,558,12,fleetTints[i])
bind(x-38,498,74,73,()=>wardrobe(floor(t*.32)%2?j:i,!!(floor(t*.32)%2),'vault'),paintFleet[i])
}
captionAt('赛车与武器混抽  ·  不重复    '+unlocked+' / 8',180,588,14,ivoryMenu)
const ready=seasonLive()&&unlocked<8
paneButton(26,605,308,37,unlocked===8?'已全部收集':!seasonLive()?'活动期间联网开放':'进入限定机   /   '+limitedFee+' 限定币一抽',ready?()=>openPool(2,2):null,c,ready)
if(ready)bind(25,249,310,241,()=>openPool(2,2),'四象限定扭蛋机')
}
function machineControls(t,{pool:p,r,sample,count,available}){
const c=p===2?tabColors[2]:caseColors[r]
if(p===2)giltLine(58,553,244,t,2)
if(!prize.demo)captionAt(p===2?'四象限定  ·  每抽 '+limitedFee+' 限定币  ·  不重复':poolNames[p]+'常驻  ·  每抽 1 扭蛋币',180,536,16,c)
captionAt(!available?(p===2?'竞速、冒险机均可抽到限定币':'扭蛋币不足，返回大厅可兑换'):p===2?'当前可抽 '+available+' 次':(sample?'试用不入库':'可抽 '+available+' 次')+'  /  传说 '+poolRates[2]+'%   神话 '+poolRates[3]+'%   限定币 '+poolRates[4]+'%',180,571,13,c)
for(let j=0;j<2;j++){
const n=j?5:1,x=16+168*j
if(available>=n)paneButton(x,589,160,41,j?'五连抽':'单抽',()=>{prize.count=n;prize.seen=null},c,count===n)
else if(j&&p===2)paneButton(x,589,160,41,8-book.relicKit.length-book.fleet.filter(i=>i>=16).length<5?'剩余不足 5 件':'五连需 '+5*limitedFee+' 限定币',null,c,false)
else paneButton(x,589,160,41,j?'五连还差 '+(5-available)+' 抽':'单抽',null,c,false)
}
if(!available)return paneButton(16,642,328,49,'返回大厅',()=>transition(vault),c)
bind(6,156,348,359,()=>{},'拉杆')
const u=gesture?.b?.label==='拉杆'?gesture.stroke||0:0
const col=u>0?lampSignal(-1,null,prize).ink:ivoryMenu
captionAt(u===1?'松手出球':u>0?'继续下拉至底部':'按住机身，下拉到底再松手',180,661,17,col)
for(let j=0;j<22;j++)rect(72+j*10,682,7,4,j<round(22*u)?col:'#34445b')
}
function openPoolOrSample(p,r,count,sample){if(sample)openMachine({r,sample,pool:p},count);else openPool(p,r,count)}
const gradeTags=['普通','普通','史诗','传说','神话','限定','普通','全部']
function tierShade(n){return n===5?limitedGold:n>=6?'#9fd7fa':alloys[n]}
function wardrobe(i,gun,from='garage'){
wallet();inspectFrom=from;focusItem=i;showcase=gun?1:0;showPage('wardrobe')
}
function carouselArt(i,gun,x,y,z,yaw,regular=false){
if(regular)weaponRig.prizeView(i,x,y+4*z,yaw,z*([8,13,14,17,21,24,33].includes(i)?.82:1))
else if(gun)weaponRig.prizeView(i+36,x,y+3*z,yaw,z)
else fleetPic(i,x,y,z,0,yaw)
}
function artStage(t,y,c,rare){
const w=rare?1:.68
g.save();g.translate(180,y)
for(let j=0;j<22;j++){
const v=j/21
rect(-161,-102+j*10,322,11,c+['08','0e','15','1a','20','26','31','35','44'][floor(v*8)])
}
for(let j=0;j<22;j++){
const a=j*2*PI/22+.09*t
const p=(r,d)=>[cos(a+d)*r,sin(a+d)*r*.76]
shape([p(32,0),p(145,0),p(145,.067),p(32,.067)],c+'15')
}
for(let j=0;j<34;j++){
const v=(t*.33+j*.618)%1,x=sin(j*113+v*.3)*144,y=91-189*v
const l=(1+sin(PI*v)*2)*w
rect(x,y,l,l,c)
if(j%5===0){rect(x-2,y,6,1,ivoryMenu);rect(x,y-2,1,6,ivoryMenu)}
}
ellipse(0,85,138,29,'#091426');ellipse(0,79,138,28,'#243650');ellipse(0,76,137,27,c)
ellipse(0,75,134,26,'#101f33');ellipse(0,74,119,22,'#29415b');ellipse(0,74,117,21,'#13273b')
for(let j=0;j<20;j++){
const a=j*PI/10+t*.3
rect(126*cos(a)-3,74+23*sin(a),6,2,c)
}
ellipse(0,73,73,14,'#040b17b0')
g.restore()
}
function exhibitTile(i,gun,x,y,w,h,c,sel,own,t,regular=false){
if(!regular&&(gun||i>=16))c=limitedGold
bevel(x,y,w,h,5,sel&&c===limitedGold?'#ffe7a9':sel?'#efffff':c+'85');bevel(x+1,y+1,w-2,h-2,4,c===limitedGold?'#0c0d11':sel?'#29435b':'#132238')
bevel(x+2,y+2,w-4,h-4,4,c+(sel?'40':'13'))
if(!regular&&(gun||i>=16))giltLine(x+6,y+1,w-12,uiTime);else rect(x+6,y+1,w-12,2,c)
if(!own)g.globalAlpha=.74
carouselArt(i,gun,x+w/2,y+h*.4,min(w/93,(h-17)/73),2.32,regular)
g.globalAlpha=1
captionAt(regular?weapons[i]:itemName(i,gun),x+w/2,y+h-11,w<72?11:14,own?ivoryMenu:'#c1ccdc')
if(!own){
bevel(x+w-14,y+5,8,9,3,'#adbed3');rect(x+w-12,y+7,4,5,'#192d45')
rect(x+w-16,y+10,12,7,'#adbed3');rect(x+w-11,y+12,2,3,'#253753')
}
if(own&&!regular&&book[gun?'guardGun':'paintKit']===i){bevel(x+3,y+4,14,14,2,'#67ffda');seg(x+6,y+11,x+9,y+14,inkUI,2);seg(x+9,y+14,x+15,y+7,inkUI,2)}
}
const visualGrade=n=>n===1?0:n
function carArchive(){
const gun=!!cabinet,filter=gun?shelf:carFilter
const items=[]
function add(id,r,base,own,name){
r=base?0:visualGrade(r)
if(filter<0||r===filter)items.push({id,r,base,own,name})
}
if(gun){
guardianGuns.forEach((n,i)=>add(i,5,false,book.relicKit.includes(i),n))
for(const i of liveGuns)add(i,grade(i),false,book.arms.includes(i),weapons[i])
}else{
for(let i=0;i<20;i++)add(i,fleetGrade(i),false,book.fleet.includes(i),paintFleet[i])
for(let i=0;i<7;i++)add(i,0,true,book.owned.includes(i),names[i])
}
items.sort((a,b)=>b.r-a.r||a.base-b.base||a.id-b.id)
;[-1,5,4,3,2,0].forEach((r,i)=>{
const x=15+i*56,c=tierShade(r<0?7:r),on=r===filter
paneButton(x,132,51,33,gradeTags[r<0?7:r],()=>{
carFilter=shelf=on?-1:r;garageY=scrollY0=scrollV=0;compareWith=-1
},c,on,13)
if(!on&&r>=0&&r!==5)rect(x+12,163,27,2,c)
})
const cmp=gun&&compareWith>=0
if(cmp){
captionAt('对比 '+weapons[compareWith]+'   /   再选一件 · 点此取消',180,185,13,goldUI)
bind(10,171,340,28,()=>compareWith=-1,'取消对比')
}else{
captionAt(filter<0?'按品质排列':gradeTags[filter]+'   '+items.filter(a=>a.own).length+' / '+items.length,16,186,13,ivoryMenu,'left')
captionAt(gun?'长按武器对比':'轻触查看详情',344,186,12,dimUI,'right')
}
listArea(204,Math.ceil(items.length/4)*99-495)
garageY=scrollY0
items.forEach(({id:i,r,base,own,name},j)=>{
const x=15+j%4*84,y=205+floor(j/4)*99-round(scrollY0),m=x+39
if(y>=700||y+92<=204)return
const rare=r===5,c=tierShade(r),worn=own&&(gun?(rare?book.guardGun===i:book.guardGun<0&&armIndex()===i):!base&&book.paintKit===i)
const up=gun&&!rare&&own&&book.copies[i]>0&&book.levels[i]<6
bevel(x,y,78,92,6,cmp&&!rare&&compareWith===i?'#fff3ce':worn?'#72edcf':rare?'#977749':'#344963')
bevel(x+1,y+1,76,90,5,rare?'#19191d':'#122136')
rect(x+9,y,60,2,c)
if(rare)giltLine(x+9,y,60,uiTime)
ellipse(m,y+53,24,5,'#080f1c')
g.save();g.beginPath();g.rect(x+1,y+3,76,58);g.clip()
if(!own)g.globalAlpha=.76
if(base)carPic(i,m,y+36,.68,2.32,0,false,0,0,false)
else carouselArt(i,gun,m,y+29,gun?.68:.65,2.32,gun&&!rare)
g.restore()
if(!own){bevel(x+65,y+6,7,8,3,'#8292a8');rect(x+67,y+8,3,4,inkUI);rect(x+64,y+10,9,6,'#8292a8')}
if(worn){seg(x+6,y+10,x+9,y+13,'#83ffe0',2);seg(x+9,y+13,x+14,y+7,'#83ffe0',2)}
captionAt(name,m,y+66,min(13,73/name.length),own?ivoryMenu:'#c1cee3')
captionAt(gradeTags[r]+(gun&&own&&!rare?'  Lv.'+book.levels[i]+(up?' ↑':''):''),m,y+82,10,c)
const top=max(y,204)
bind(x,top,78,min(700,y+92)-top,()=>{
if(gun&&!rare){if(compareWith===i)compareWith=-1;armView=i;transition(()=>showPage('weapon'));return}
if(!base)return wardrobe(i,gun,'garage')
if(!own)return notifyHub('驾驶「'+name+'」完赛即可收藏')
selected=i;showPage('detail')
},name)
if(gun&&!rare)buttons.at(-1).compareId=i
})
g.restore()
if(filter===5)paneButton(15,628,329,51,'进入四象限定机',()=>{poolTab=2;vault()},limitedGold)
}
function fleetReward(t,a,done){
const items=prize.results,active=min(items.length-1,floor((a-crackAt)/pitch))
let best=0
for(let j=1;j<items.length;j++)if(items[j].tier>items[best].tier)best=j
const pos=done?(prize.focus??best):active,item=items[pos],{id,gun,tier}=item
const c=tier===5?limitedGold:alloys[tier]
if(prize.sparkAt!==active){prize.sparkAt=active;play(324,648,.34,.06);play(965,1447,.62,.04);buzz(23)}
const age=a-crackAt-pitch*active,p=reduceMotion?1:limit(age/.34,0,1),rise=FX.ease.outBack(p)
if(tier===5)limitedBadge(136,98,88,34,true,18)
else titleAt(gradeTags[tier],180,115,22,ivoryMenu,c)
if(item.coin)limitedCoinArt(180,273,78*max(0,rise));else modelStage(id,gun,273,2.32+.13*sin(t*1.2)+1.7*(1-p)**2,t)
if(!reduceMotion&&p<1)ringMyth(180,273,round(151*p),.75,c,3,5)
titleAt(item.coin?'限定币 ×1':itemName(id,gun),180,420,27,'#fffef2',c)
captionAt(item.coin?'四象限定机专用  ·  持有 '+book.limitedTokens:gun?guardianText[id]:item.duplicate?'重复收藏  ·  返还 '+20+' 金币':'已加入赛车图鉴',180,457,15,ivoryMenu)
const w=min(104,333/items.length)
items.forEach(({id,gun,tier,coin},j)=>{
if(j>active)return
const x=180+w*(j-items.length/2)+2
if(coin){
pad(x,491,w-4,89,'#152239',pos===j?limitedGold:'#455976')
limitedCoinArt(x+w/2-2,526,20);captionAt('限定币',x+w/2-2,562,12,limitedGold)
if(done)bind(x,491,w-4,89,()=>prize.focus=j,'限定币')
return
}
exhibitTile(id,gun,x,491,w-4,89,tierShade(tier),pos===j,true,0)
if(done)bind(x,491,w-4,89,()=>prize.focus=j,itemName(id,gun))
})
captionAt(done?(items.length>1?'点选奖品可切换预览':'已自动保存'):'正在揭晓',180,606,14,dimUI)
if(done){
paneButton(15,641,155,50,'返回大厅',vault,c,false)
if(item.coin)paneButton(184,641,160,50,'查看限定机',()=>{poolTab=2;vault()},limitedGold);else paneButton(184,641,160,50,'查看与装备',()=>wardrobe(id,gun,'vault'),c)
}
}
function gunMotor(b){
if(!b.motor||b.motor.k!==b.k)b.motor={k:b.k,rpm:0,shaft:0,age:0,energy:0,heat:0,lock:0,pair:0,
kick:0,big:0,accent:0,flash:0,click:-1,incident:-1,level:0,beats:[],casings:[],cars:[],display:0,over:0,drum:0,tick:0}
return b.motor
}
function feedGun(b,value,pair=false,ghost=false){
if(b.down||value<1||value>6)return
const v=gunMotor(b),[,type,need,count,damage]=specs[b.k]
v.beats=v.beats.filter(hit=>hit.age<.32).slice(-2)
v.beats.push({n:value,pair,ghost,age:0})
v.tick++;v.kick=max(v.kick,value/6);v.heat=min(1,v.heat+value*.115)
if(value===6)v.big=.32
if(pair)v.pair=.42
if(ghost)v.accent=.35
b.lit=.43;b.pip=value
b.charge+=value
while(b.charge>=need){
b.charge-=need
v.lock=max(v.lock,need>10?.32:.12);v.energy=1
for(let j=0;j<count;j++)b.queue.push([damage,count===1?(type?0:(b.barrel+b.queue.length)%2?3:-3):(j-(count-1)/2)*(type===2?5:3),value,pair,ghost,j])
}
}
function chargeGun(i,value,pair=false,ghost=false){
const b=field.tour?.team?.[i]
if(!b||b.down)return
feedGun(b,value,pair,ghost)
const v=b.motor
if((!i||localDuo)&&v.age-v.click>.105){
v.click=v.age
if(pair||value>=5||ghost)play(pair?360:215+value*12,ghost?910:120+value*69,.092,.024,'sine')
else play(210+value*17,84,.055,.014)
if((i||ghost||value===5)&&(pair||value>=5)&&v.age-v.incident>.26){buzz(pair?11:7);v.incident=v.age}
}
}
function advanceMotor(b,dt){
const v=gunMotor(b),h=b.drive||b.c.dice,m=h?.mod||b.c.mod
const over=m&&['lock','roll','return','burn'].includes(m.phase)?(m.ultimate?2:1):0
v.open=v.over===over?(v.open||0)+dt:0
v.over=over
const target=b.down?0:limit(h?.shaft??((b.c.v||260)/325*(.38+.62*b.c.pedal)),0,1.4)
v.rpm+=(target-v.rpm)*(1-Math.exp(-dt*(target>v.rpm?12:5)))
v.fast=v.rpm>(v.fast?.53:.67)
v.age+=dt
v.shaft+=dt*(.45+v.rpm*6.7+v.heat*2.2+over*1.85)
v.drum+=dt*(2+v.rpm*12+v.kick*12+over*4)
for(const key of ['lock','pair','big','accent','flash'])v[key]=max(0,v[key]-dt)
v.heat*=Math.exp(-dt*1.9);v.kick*=Math.exp(-dt*6.5)
v.energy+=((v.lock>0?1:b.charge/specs[b.k][2])-v.energy)*(1-Math.exp(-dt*19))
b.lit=max(0,(b.lit||0)-dt)
for(let j=v.beats.length-1;j>=0;j--)if((v.beats[j].age+=dt)>.4)v.beats.splice(j,1)
for(let j=v.casings.length-1;j>=0;j--)if((v.casings[j].age+=dt)>.29)v.casings.splice(j,1)
return v
}
const freeRounds=[],freeImpacts=[]
function addImpact(t,q,x,y,size){
const a=freeImpacts.pop()||{}
a.guard=q.guard
if(q.guard!=null&&q.bonus&&!q.ordinal&&!t.preview)strikeSound(q.guard)
a.kind=q.kind;a.style=q.style;a.bonus=q.bonus;a.stage=q.stage;a.ordinal=q.ordinal
a.x=x;a.y=y;a.age=0;a.size=size
t.bursts.push(a)
}
function expireRounds(t,dt){
let w=0
for(const q of t.shots){
if(q.u<1)t.shots[w++]=q
else if(freeRounds.length<96)freeRounds.push(q)
}
t.shots.length=w;w=0
for(const a of t.bursts){
if((a.age+=dt)<.18)t.bursts[w++]=a
else if(freeImpacts.length<96)freeImpacts.push(a)
}
t.bursts.length=w
}
function fireRound(b,a,t){
const v=gunMotor(b),bonus=b.queue.length>0&&b.cool<=0
const [p,offset,roll=1,pair=false,ghost=false,roundInVolley=0]=bonus?b.queue.shift():[.8,0]
const type=chassis(b.k),style=bonus?type:type===3?3:0
const stats=weaponStats(b.k),speed=.81+.32*v.rpm+.14*v.over
if(bonus)b.cool=stats.delay/speed
else b.base=.67-.33*min(1.14,v.rpm)-.045*v.over
const slot=b.barrel++%b.mounts.length,gun=b.mounts[slot]
gun.recoil=1;gun.spin=1;gun.hot=bonus||v.fast||v.over>0;gun.last=roll;gun.pipe=roundInVolley
if(bonus){v.flash=.18;v.heat=min(1,v.heat+.14)}
const [x,y]=weaponMuzzle(b,gun)
const period=b.k>=14?forgePlans[b.k-14][7]*(bonus?1:.72)/speed:bonus||v.fast||v.over?[.19,.30,.37,.15,.26,.40,.44,.15,.23,.17,.42,.17,.55,.30][b.k]:[.19,.25,.31,.15][type]
const q=freeRounds.pop()||{}
q.i=b.i;q.slot=slot;q.x=x;q.y=y;q.p=bonus?stats.power:p;q.style=style;q.weapon=bonus?b.k:-1
q.guard=b.guard;q.kind=b.k;q.bonus=bonus;q.roll=roll;q.pair=pair;q.ghost=ghost;q.stage=v.over;q.fast=v.fast
q.ordinal=roundInVolley;q.dir=gun.d;q.u=0;q.offset=style===3?(b.barrel%5-2)*2:offset
if(b.guard!=null&&bonus)q.p*=[1.26,1.36,1.34,1.38][b.guard];q.period=period;q.dx=b.side*16+offset;t.shots.push(q)
if(!reduceMotion&&type===3&&v.casings.length<10)v.casings.push({x:gun.x,y:gun.y,d:gun.d,age:0,arc:b.barrel%4})
if(!t.preview&&bonus&&v.age-(v.lastShot??-1)>.092){
v.lastShot=v.age
const f=[640,133,480,177,940,160,840,340,730,1040,295,460,1280,230][b.k]??forgePlans[b.k-14][9]
play(f,b.k===12?1790:b.k===9?101:52+f*.29,b.k>=12?.23:type===1?.16:.068,type===1?.045:.016,type===3?'square':'triangle')
if(b.k>=12||b.k===9){play(148,39,.22,.067);if((!b.i||localDuo)&&v.age-v.incident>.33){buzz(13);v.incident=v.age}}
}
return {bonus,style,offset}
}
const socketY=[12,17,15,19,12,12,10,15,10,16,15,14,8,10,...forgePlans.map(r=>r[8])]
function weaponMuzzle(b,m){
const k=b.k,j=m.pipe||0
let dx=k===20?(j-1)*8:k===24?(j?7:-7):0
if(k===26)dx=j?4:-4
if(k===31)dx=(j%3-1)*6
if(k===33)dx=j?14:-14
if(k===2)dx=(j%3-1)*6
if(k===6)dx=round(sin(j*1.25)*7)
if(k===10||k===11)dx=(j%2?1:-1)*(k===10?6:3)
return [round(m.x)+dx,round(m.y)+round(m.recoil*2)-socketY[k]+(k===20&&j!==1?3:0)]
}
function stepMounts(b,a,dt){
const {aim,x,y}=b,k=b.k,type=chassis(k),v=advanceMotor(b,dt)
for(const [index,m] of b.mounts.entries()){
const d=m.d,phase=v.shaft*.62+d*1.4+b.i
m.recoil=max(0,m.recoil-dt*(type===3?15:8))
m.spin=max(0,m.spin-dt*2.4);m.rot+=dt*(2+17*v.rpm+v.heat*15+v.over*5)
if(type===3){
const mountX=x-sin(aim)*14,mountY=y+cos(aim)*14
const stroke=reduceMotion?0:sin(phase)*.065+.12*m.spin
const fold=reduceMotion?0:1-limit((a-.34)/.72,0,1)
const elbow=.32+stroke+fold*fold*.79,tip=.82+stroke-fold*fold*1.62
const jx=mountX+d*cos(elbow)*20,jy=mountY+sin(elbow)*20
m.link=[mountX,mountY,jx,jy]
m.x=jx+d*cos(tip)*23;m.y=jy-sin(tip)*23
if(k===7)m.y-=d*4+v.energy*6
if(k===11){m.x=x+32*sin(v.shaft*.48);m.y=y+30;m.link=[x,y+12,x,y+30]}
}else{
const drift=reduceMotion?0:sin(phase)
let u=x+d*(type===0?34:type===1?39:37+4*drift)-aim*16
let dest=y+(type===0?16:type===1?11:-6)+(type===2?8:3)*drift
if(k>=14){dest=y-5+drift*4-5*v.energy;u=x+d*(41+drift*3)-aim*20}
if(k===4){u=x+d*40*cos(v.shaft*.48);dest=y+d*34*sin(v.shaft*.48)}
if(k===5)dest+=d*8
if(k===8){dest+=index>1?-32:1;u+=d*(index>1?6:2)*(1+v.energy)}
if(k===12){dest=y-9+drift*5;u=x+d*(42+v.energy*5)-aim*26}
if(k===13){dest=y-9;u=x+d*39-aim*22}
const spring=type===1?88:135
m.vx+=((limit(u,19,341)-m.x)*spring-m.vx*18)*dt;m.vy+=((dest-m.y)*spring-m.vy*18)*dt
m.x+=m.vx*dt;m.y+=m.vy*dt
if(!reduceMotion&&armLevel(k)>=2&&!b.down){
m.sample-=dt
if(m.sample<=0){
m.sample+=.032
m.trail.unshift([m.x,m.y+7]);if(m.trail.length>7)m.trail.pop()
}
}else m.trail.length=0
}
if(k===13){
let prev=m
for(let j=0;j<2;j++){
const link=v.cars[j]??={x:m.x,y:m.y+17*(j+1),vx:0,vy:0}
const gap=17-6*min(1,v.energy+.24*v.kick)
link.vx+=dt*((prev.x-link.x)*(68+100*v.energy)-link.vx*14)
link.vy+=dt*((prev.y+gap-link.y)*152-link.vy*21)
link.x+=dt*link.vx;link.y+=dt*link.vy
link.y=limit(link.y,prev.y+9,prev.y+22);link.x=limit(link.x,prev.x-8,prev.x+8)
prev=link
}
}
}
}
function motorRound(q,pos,t,ex,ey){
const k=q.kind,f=q.u,d=q.dir,ultra=q.stage===2
const [c,shade]=gunDesign[k],ivory='#fffcea',dark='#101832'
const [x,y]=pos(f),[px,py]=pos(max(0,f-.04)),angle=Math.atan2(x-px,py-y)
const lead=q.bonus||ultra,thick=q.bonus?1.15:1
const tail=(len,size,color=c,side=0,twist=0)=>{
ribbon(v=>{const [u,w]=pos(max(0,f-len*v));return [u+side+twist*sin(v*6+t*14),w]},7,size,color,ivory,lead?color+'3c':null)
}
const nose=fn=>{g.save();g.translate(round(x),round(y));g.rotate(angle);if(q.bonus)g.scale(thick,thick);fn();g.restore()}
const chevron=(u,v,n,col,w=2)=>{seg(u-n,v+n*.68,u,v,col,w);seg(u,v,u+n,v+n*.68,col,w)}
const size=ultra?1.35:1
if(k===12){
const gx=ex+d*(ultra?41:25),gy=ey-(ultra?64:38)
const p=limit(f*3.2,0,1),pulse=sin(PI*limit((f-.28)/.72,0,1))
if(f<.5){
const sx=q.x+(gx-q.x)*p,sy=q.y+(gy-q.y)*p
seg(q.x,q.y,sx,sy,'#fff9ab97',1);ellipse(sx,sy,2,3,ivory)
}
const width=ultra?32:lead?22:12
for(let j=0;j<4;j++){
const phase=j*PI*.5+f*2.4,r=width*(1.28-.86*p)+7*pulse
const at=h=>[ex+r*cos(phase+h),ey+.74*r*sin(phase+h)]
for(let n=0;n<5;n++)seg(...at(n*.17),...at((n+1)*.17),n===0?ivory:c,lead?2:1)
}
if(f<.24)return
const n=ultra?3:1
for(let j=0;j<n;j++){
const u=j===0?gx:ex+(j===1?-d*47:d*6),v=j===0?gy:ey-(j===1?57:86)
g.save();g.translate(u,v);g.rotate(.38*d+f)
for(let h of [-1,1]){
rect(h*8-4,-3,9,7,dark);rect(h*8-3,-2,7,5,'#2377b3')
rect(h*8,-2,1,5,'#8bffff');rect(h*8-3,-2,7,1,ivory)
}
crete.gem(0,0,5,c,ivory);g.restore()
if(pulse>.02){
const width=1+pulse*(ultra?7:q.bonus?6:2)
seg(u,v,ex,ey,'#ff90263c',width*2.2);seg(u,v,ex,ey,c,width);seg(u,v,ex,ey,ivory,width*.44)
}
}
if(f>.47){
ringMyth(ex,ey,(f-.47)*(ultra?76:45),.53,'#fff2a4',2,4)
if(ultra)for(let h of [-1,1])seg(ex,ey,ex+34*h*pulse,ey,ivory,2)
}
return
}
if(k===13){
const spread=ultra?10:lead?7:4,span=ultra?.90:lead?.65:.39
for(let h of [-1,1])tail(span,ultra?4:2,c,h*spread)
for(let j=0;j<(ultra?11:6);j++){
const r=f-j*.08
if(r<=0||r<f-span)break
const [u,v]=pos(r)
seg(u-spread-1,v,u+spread+1,v,j%3?'#8affff91':'#d7ffff',1)
}
if(ultra){
for(let j=2;j>=1;j--){
const v=f-.15*j
if(v<0)continue
const [u,w]=pos(v)
g.save();g.translate(u,w);g.rotate(angle)
bevel(-6,-8,13,16,2,shade);bevel(-5,-7,11,14,2,c)
for(let n=-5;n<=5;n+=4)rect(-3,n,7,2,whiteBlue)
g.restore()
}
}
nose(()=>{
const h=ultra?10:lead?7:5
crete.p(shade,0,-h*2,h,0,h-2,h,-h+2,h,-h,0)
crete.p(c,0,-h*2+2,h-2,0,h-3,h-2,0,h-5,-h+3,h-2,-h+2,0)
crete.p(ivory,0,-h*2+3,h-3,-1,0,-4,-h+3,-1)
chevron(0,-2,h-2,dark,2);rect(-2,3,5,2,ivory)
});return
}
switch(k){
case 0:
tail(.24,3*size);nose(()=>{crete.p(c,0,-8,4,1,0,6,-4,1);rect(-1,-5,2,8,ivory)})
if(ultra)for(let h of [-1,1])tail(.27,2,c,h*5,2*h)
break
case 1:
tail(.28,10*size,'#ff9335');nose(()=>{
bevel(-7,-9,14,16,5,dark);bevel(-5,-8,10,14,4,c)
rect(-4,-6,7,4,ivory);rect(-6,0,13,3,shade)
for(let h of [-1,1])seg(h*6,0,h*9,6,c,2)
})
if(ultra)for(let j=0;j<3;j++)ringMyth(x,y+j*9,12+4*j,.45,j?'#ffb638ac':ivory,2,4)
break
case 2:case 6:case 10:{
if(k===10&&f>.39){
for(let j=-1;j<=1;j++){
const path=r=>{let z=max(.39,f-r*.22),p=pos(z);return [p[0]+j*(ultra?35:23)*sin(PI*(z-.39)/.61),p[1]]}
ribbon(path,7,ultra?5:3,c,ivory,'#ff685332')
const [u,v]=path(0);chevron(u,v,4,ivory)
}
return
}
tail(k===6?.18:.29,k===6?3:5,k===6?c:'#ffb153')
nose(()=>{
if(k===6){
bevel(-3,-6,7,12,3,dark);rect(-2,-4,5,6,c)
for(let h of [-1,1])seg(2*h,0,h*(ultra?9:6),-3,ivory,2)
rect(-1,-6,3,3,ivory)
}else{
crete.p(dark,0,-12,5,-4,5,2,8,8,-8,8,-5,2,-5,-4)
rect(-3,-5,7,11,ivory);crete.p(c,0,-10,4,-4,-4,-4)
rect(-2,5,5,5,'#feae3b')
for(let h of [-1,1])seg(h*3,k===10?-5:0,h*(k===10?9:6),6,c,3)
}
})
if(ultra)for(let h of [-1,1])tail(.29,2,c,h*7,2*h)
break
}
case 3:
tail(.18,3*size,'#ff9d28')
nose(()=>{rect(-2,-6,5,10,'#ff6d24');rect(-1,-5,3,7,ivory);rect(-2,4,5,2,c)})
if(ultra)for(let h of [-1,1])seg(x+5*h,y+5,x+8*h,y+14,'#ffbd43',2)
break
case 4:
for(let h of [-1,1])tail(.22,3,c,h*2,h*4)
ringMyth(x,y,ultra?11:8,.72,c,3,5);ringMyth(x,y,5,.72,ivory,1)
break
case 5:
ellipse(x,y+21*sin(f*PI),6,2,'#11163873');tail(.24,6)
ellipse(x,y,8,8,dark);ellipse(x,y-1,6,6,c);ellipse(x,y-2,4,4,shade)
seg(x-5*cos(t*13),y-5*sin(t*13),x+5*cos(t*13),y+5*sin(t*13),ivory,2)
if(ultra)ringMyth(x,y,13,1,'#ffcc61',2,4)
break
case 7:
for(let h of [-1,1]){tail(.14,2,c,3*h);seg(x+h*3,y-5,x+h*5,y+4,ivory,2)}
if(ultra)chevron(x,y-9,8,c)
break
case 8:
tail(.21,3)
nose(()=>{chevron(0,-6,8,c,4);chevron(0,-2,6,ivory);if(ultra)chevron(0,4,9,c,3)})
break
case 9:
tail(.69,8*size)
for(let j=0;j<4;j++){
const l=f-j*.19
if(l<=0)continue
const [u,v]=pos(j*.19)
ringMyth(u,v,6+l*(ultra?17:10),.43,j%2?c:'#ecdfff',2,6)
}
if(ultra)for(let h of [-1,1])tail(.59,2,c,h*6,4*h)
nose(()=>{crete.p(ivory,0,-15,5,1,0,9,-5,1)})
break
case 11:
tail(.21,3);nose(()=>{chevron(0,-8,5,c,3);rect(-2,-5,4,11,ivory);chevron(0,4,4,c)})
if(ultra)for(let h of [-1,1])tail(.15,2,c,6*h)
break
}
}
const whiteBlue='#e1ffff'
function openBattery(k,v,m,index){
if(!v.over)return
const c=gunDesign[k][0],w='#fff9de',i='#101832',a=reduceMotion?0:v.shaft
const ultra=v.over===2,unfold=reduceMotion?1:FX.ease.outBack(min(1,v.open*3.6))
if(!index&&v.open<.4&&!reduceMotion)ringMyth(0,0,10+v.open*64,.62,c,2,4)
if(!ultra){for(let d of [-1,1])seg(d*10,2,d*14,9,whiteBlue,2);return}
const r=k===12?19:k===8?8:k===0?10:13
for(let d of [-1,1]){
g.save();g.scale(d,1)
const x=r+unfold*(k===12?12:k===13?7:4)
if(k===12){
seg(9,0,x,0,w,2)
g.translate(x,0);g.rotate(.18*sin(a))
bevel(-6,-13,13,27,2,i)
for(let j=0;j<4;j++){
rect(-5,-11+6*j,11,5,'#4985d2');rect(-5,-11+6*j,11,1,c);rect(0,-11+6*j,1,5,w)
}
rect(-4,-14,8,2,w)
}else if(k===13||k===9||k===11){
const len=unfold*(k===13?26:20)
seg(6,3,x,8,i,4);seg(6,2,x,7,c,2)
crete.p(i,x-4,10,x-4,2-len,x+3,-6-len,x+3,7)
crete.p(c,x-2,8,x-2,2-len,x+2,-3-len,x+2,5)
for(let j=0;j<3;j++)rect(x-2,4-(j+(a%1))*len/3,4,2,w)
}else if([2,6,10].includes(k)){
for(let j=0;j<3;j++){
const angle=(j-1)*.38;g.save();g.rotate(angle)
bevel(x-3,-13,8,13,2,i);rect(x-1,-12,4,8,c);rect(x,-13,2,3,w)
g.restore()
}
}else if(k===1||k===5){
seg(6,3,x,7,i,4);rect(x-4,-12,8,22,i)
for(let j=0;j<4;j++)rect(x-3,j*5-10,6,3,(a*2+j)%4<1?w:c)
rect(x-1,-17,2,7,w)
}else if(k===3||k===7){
seg(6,4,x,4,i,4);rect(x-3,-18,7,24,i);rect(x-1,-19,3,24,c)
for(let j=0;j<3;j++)rect(x-3,-11+j*5,7,2,w)
if(m.recoil>.35)crete.p(w,x-3,-18,x,-22-10*m.recoil,x+3,-18)
}else{
g.rotate(.22*sin(a+index))
crete.p(i,4,6,x+4,-13,x+2,3,7,11);crete.p(c,6,6,x+2,-9,x,3,8,9)
seg(8,5,x,-4,w)
}
g.restore()
}
}
function wake(k,t,level,heat,dir=1,boost=0){
if(reduceMotion||level<1&&!boost)return
const col=gunDesign[k][0],white='#fff9d5',flux=.54+heat*.36+.18*boost,len=(9+4*level)*flux
const stripe=(x,curve,w,c=col,h=1)=>ribbon(u=>[x+curve(u),u*len*h],8,w,c,white,c+'23',.91)
g.save()
if(k===0)stripe(0,u=>dir*u*(4+2*sin(t-u*4)),4)
if(k===1)for(let d of [-1,1])stripe(d*6,u=>u*d*2,5,col,.83+.1*cos(t+d))
if(k===2)for(let d of [-1,1])stripe(d*5,u=>d*3*sin(u*3),3,'#ffad69',.8)
if(k===3){
rotaryWake(0,0,t,max(.12,heat),max(2,level))
}else if(k===4){
for(let d of [-1,1])stripe(d*2,u=>d*5*sin(t+u*5)*u,2,col,1.12)
}else if(k===5){
for(let j=0;j<3;j++){
const q=(t*.34+j/3)%1
g.globalAlpha=.7*(1-q);ellipse(0,q*len,4-2*q,1+q*2,j%2?white:col)
}
}else if(k===6){
for(let d of [-1,0,1])stripe(d*4,u=>d*u*5,2,col,d?.58:1)
}else if(k===7){
for(let j=0;j<3;j++)seg(-3,3*j,3,3*j,heat>.32?col:'#778aaa',1)
}else if(k===8){
stripe(0,u=>dir*6*u,3,col,.81)
}else if(k===9){
for(let d of [-1,1])stripe(d*6,u=>d*Math.round(sin(u*14-t)*2)*u,3,col,.79)
}else if(k===10){
for(let d of [-1,1])stripe(d*6,u=>-d*5*sin(u*PI),3,col,1.05)
}else if(k===11){
for(let d of [-1,1])stripe(d*3,u=>d*9*u,3,col,.42)
}else if(k===12){
for(let d of [-1,1])stripe(d*4,u=>d*6*u,2,'#8deafa',.72)
for(let j=0;j<3;j++){
const q=(t*.26+j/3)%1
g.globalAlpha=1-q
const w=3+q*7
seg(-w,q*len,0,q*len+4,col);seg(0,q*len+4,w,q*len,col)
}
}else if(k===13){
for(let d of [-1,1])stripe(4*d,u=>2*d*u,2,col,1.18)
for(let j=0;j<5;j++){
const q=(t*.45+j/5)%1
g.globalAlpha=1-q;seg(-5,q*len,5,q*len,col)
}
}
g.restore()
}
function exhibitWake(k,x,y,theta,t){
const a=round(theta*32/PI)*PI/32,cs=cos(a),sn=sin(a),u=3.15
if(k>=14){
for(const [dx] of weaponRig.layouts[k]){
g.save();g.translate(x+dx*cs*u,y+dx*sn*u*.73);forgePlume(k,t*5,.8,u,a);g.restore()
}
return
}
for(const [dx,dy,part] of weaponRig.layouts[k]){
if(k===13&&part!==2)continue
const v=dy+[21,26,25,26,20,24,23,21,16,28,26,24,19,16][k]
g.save();g.translate(x+u*(dx*cs-v*sn),y+u*.73*(v*cs+dx*sn))
g.scale(2.95,2.15);g.rotate(a)
wake(k,t*5,armLevel(k),.94,dx<0?-1:1)
g.restore()
}
}
function carriage(m,b,x,y){
const [u,v,j,h]=m.link
const rail=b.k===11,col=gunDesign[b.k][0]
for(const [w,c] of [[8,'#0a1121'],[5,'#687a8c'],[2,col]]){
const r=w>>1
seg(u-r,v-r,j-r,h-r,c,w)
if(rail)seg(u-34-r,h-r,u+34-r,h-r,c,w)
else seg(j-r,h-r,x-r,y-r,c,w)
}
if(rail)for(let l=-30;l<=30;l+=5)rect(u+l,h+1,2,2,'#bcc5c2')
for(const [a,k] of [[u,v],[j,h]]){
ellipse(round(a),round(k),5,5,'#101427');ellipse(round(a),round(k),3,3,'#8da5b6')
rect(a-1,k-1,3,3,col)
}
}
function drawTrain(b,m,v,col){
const list=[m,...v.cars]
for(let j=0;j<list.length;j++){
const p=list[j],q=list[j+1]||{x:p.x,y:p.y+15}
for(let d of [-1,1])seg(p.x+d*5,p.y-1,q.x+d*5,q.y,col+'9c')
const off=(v.shaft*.7)%1
for(let n=0;n<3;n++){
const t=(off+n)/3
rect(p.x+(q.x-p.x)*t-5,p.y+(q.y-p.y)*t,11,1,'#93f9ff94')
}
}
const rear=list[list.length-1]
g.save();g.translate(rear.x,rear.y+6);wake(13,v.shaft,max(2,armLevel(13)),v.rpm,1,v.over);g.restore()
for(let i=list.length-1;i>=0;i--){
const p=list[i],next=list[i-1]||m
g.save();g.translate(round(p.x),round(p.y)+(i?0:round(2*m.recoil)))
g.rotate((next.x-p.x)*.045)
weaponArt(13,0,0,0,.61,i)
if(v.energy>.6)for(let d of [-1,1])rect(d*6,-5,1,9,v.energy>.92?'#fff7c5':col)
if(!i)for(let d of [-1,1]){
const n=round(10*v.energy)+v.over
rect(d*6-1,-9-n,3,n,'#16324b');rect(d*6,-9-n,1,n,col)
}
g.restore()
}
}
function mountHardware(b,m,index){
const k=b.k,v=b.motor,d=m.d,x=round(m.x),y=round(m.y)+round(m.recoil*2)
if(k>=14)return forgeUnit(b,m,x,y)
const [c,low]=gunDesign[k],pt=v.energy,p=v.shaft,num=v.tick
const flash=m.hot?m.recoil:0,rail=k===11
const light='#fffbdd',ink='#0a1121',s=reduceMotion?0:v.kick
if(m.link)carriage(m,b,x,y)
g.save();g.translate(x,y)
openBattery(k,v,m,index)
if(k!==13){
g.save();g.translate(0,[7,8,9,9,7,8,7,8,6,8,10,8,5][k])
wake(k,p,armLevel(k),min(1,.52*v.rpm+.7*v.heat),d,v.over);g.restore()
const size=[.54,.51,.54,.55,.59,.61,.51,.51,.46,.52,.53,.47,.51][k]
if(k===4||k===8){
const q=m.trail
if(q.length>2&&!reduceMotion)ribbon(u=>{const r=q[round(u*(q.length-1))];return [r[0]-x,r[1]-y-7]},5,4,c,null,c+'30',.64)
}
weaponArt(k,0,0,0,size,0)
}else{g.save();g.translate(-x,-y);drawTrain(b,m,v,c);g.restore()}
if(k===0){
rect(-2,-7,4,8,ink);rect(-1,-2-5*s,2,2+5*s,c)
for(let j=0;j<3;j++)rect(-3+j*3,3,2,2,j<v.heat*3?light:low)
}else if(k===1){
for(let i of [-1,1]){
rect(i*7-1,-12+pt*5,2,10,'#e6e4dd')
rect(i*7-1,-10+pt*5,3,4,c)
}
rect(-4,-3,9,5,ink)
rect(-4,-2,9*pt,3,light)
}else if(k===2){
for(let j=0;j<3;j++){
const xx=(j-1)*7
rect(xx-3,-10,6,6,ink);rect(xx-2,-9,4,4,j<pt*3?c:low)
rect(xx-2,-9-(j<pt*3?4:0),5,3,'#e5ece9')
}
}else if(k===3){
rect(-4,-16,10,13,ink)
for(let j=0;j<6;j++){
const q=m.rot+j*PI/3
if(cos(q)<-.38)continue
rect(4*sin(q),-16,2,13,v.heat>.64?'#ff7138':cos(q)>.58?light:'#8090a3')
}
for(let off of [-14,-7])rect(-5,off,12,2,c)
for(let a of [-1,1])rect(a*(6+round(3*v.energy)),-1,2,7,v.over?'#94feff':c)
}else if(k===4||k===5){
const n=k===4?2:5
for(let j=0;j<n;j++){
const theta=PI*2*j/n+d*v.drum
rect(cos(theta)*6-1,(k===4?-2:-1)+sin(theta)*4-1,3,3,j<pt*n?light:c)
}
}else if(k===6){
for(let j=0;j<6;j++){
const angle=j*PI/3,dx=7*cos(angle),dy=-4+6*sin(angle)
if(j<pt*6){ellipse(dx,dy,2,2,ink);rect(dx-1,dy-2-s*2,3,3,light)}
}
}else if(k===7){
rect(-2,-11-pt*3,4,10,'#394359');rect(0,-11-pt*3,1,8,light)
for(let j=0;j<3;j++)rect(d*4,j*3-4,2,2,j<pt*3?c:low)
}else if(k===8){
for(let j=0;j<2;j++)seg(-5+j*10,-1,0,3,(index===num%4||v.over)?light:c)
}else if(k===9){
for(let i of [-1,1]){
for(let j=0;j<6;j++)rect(i*7-3,-4-j*2,6,1,j<pt*6?light:'#573c91')
rect(i*(4+round(v.kick*2)),-16,1,15,c)
}
rect(-1,1-round(pt*13),3,4,'#f1fdff')
if(v.big>.08)for(let i=0;i<4;i++)seg(i*3-6,-11+sin(12*p+i)*2,i*3-3,-11+sin(12*p+i+1)*2,light)
}else if(k===10){
for(let f of [-1,1]){
const u=round(f*(9+pt*6))
crete.p(c,f*8,3,u,8,u,3,f*8,-6)
rect(f*7-1,-14+flash*5,3,5,light)
}
}else if(rail){
rect(-4,-10,9,3,c)
seg(-4,-3,4,-3,ink,2)
rect(-4,-3,round(pt*9),2,light)
}else if(k===12){
for(let h of [-1,1]){
const u=h*round(9+pt*6+v.over)
rect(8*h,-5,h*(8+pt*4),3,'#8596ae')
rect(u-5,-10,11,15,ink)
for(let j=0;j<6;j++)rect(u-4+5*(j%2),-9+4*floor(j/2),4,3,j<pt*6?'#91e4ff':'#3574ae')
rect(u-4,4,9,1,c)
}
ellipse(0,-5,7,5,'#253d5e');ellipse(0,-5,6,4,'#7597ae')
seg(0,-5,6*cos(v.drum*.52),-6+3*sin(v.drum*.52),light,2);ellipse(0,-5,2,2,c)
}
if(m.recoil>.35){
const [u,w]=weaponMuzzle(b,m),h=round((m.hot?6+m.last:4)*m.recoil)
if(k!==12){
crete.p(c,u-x-3,w-y+1,u-x,w-y-h,u-x+3,w-y+1)
rect(u-x-1,w-y-h*.6,3,h*.7,light)
}
}
if(v.pair&&!reduceMotion&&index===0){
for(let j=0;j<2;j++){
const q=(.42-v.pair)*3.2-.28*j
if(q>0&&q<1)ringMyth(0,-3,round(9+11*q),.71,j?'#ffe498':'#8decff',1,4)
}
}
g.restore()
}
function drawMounts(b,a){
const v=gunMotor(b)
for(let i=0;i<b.mounts.length;i++)mountHardware(b,b.mounts[i],i)
for(const q of v.casings){
const u=q.age/.29,x=q.x+q.d*round(5+14*u),y=q.y+18*u-12*sin(u*PI)
seg(x,y,x+2*cos(14*u),y+2*sin(14*u),'#ffc563',2)
}
}
function drawShot(q,x,y,t,owner){
g.save()
const danger=typeof field!=='undefined'&&field?.tour?.blow
g.globalAlpha*=(q.i?.58:1)*(danger?.54:1)*(q.bonus?1:.76)
if(q.guard!=null)flightLight(q.guard,q.x,q.y,x+q.dx,y+38,q.u,q.dir,q.ordinal,q.bonus)
else renderProjectile(q,x,y,t,owner)
g.restore()
}
function renderProjectile(q,x,y,t,owner){
const k=q.kind??q.weapon,f=q.u,d=q.dir,ex=x+q.dx,ey=y+38
const [c,edge]=gunDesign[k],hot=q.bonus||q.fast||q.stage,white='#fffae1'
if(k>=14){
if(owner&&[16,18,19,22,25,32,34].includes(k)){
const [x,y]=weaponMuzzle(owner,owner.mounts[q.slot])
return forgeShot({...q,x,y},ex,ey,t)
}
return forgeShot(q,ex,ey,t)
}
const pos=u=>{
const lift=sin(PI*u)
const dx=[q.offset*2,0,d*31+q.offset*6,0,d*42,d*30,d*44+q.offset*3,d*6,(q.ordinal-1.5)*18,0,d*22,d*2,0,0][k]
const dy=[0,14,0,0,0,55,0,0,0,0,12,0,0,0][k]
return [q.x+(ex-q.x)*u+lift*dx+(k===6?lift*10*sin(u*10+q.ordinal):0),q.y+(ey-q.y)*u-dy*lift]
}
const [u,v]=pos(f)
const streak=(n,w,col=c,len=1)=>ribbon(r=>pos(max(0,f-r*n)),6,w,col,white,hot?col+'29':null,len)
if(!hot){
if(k===12){if(f>.45)ringMyth(ex,ey,round((1-f)*22+3),.65,c,1,4);else seg(q.x,q.y,u,v,c+'90')}
else if(k===13||k===9){streak(.22,2);seg(u-3,v,u+3,v,c)}
else if(k===2||k===6||k===10){streak(.15,2,'#cbe6ef');ellipse(u,v,2,3,c)}
else if(k===1||k===5){streak(.13,3);ellipse(u,v,3,3,edge);ellipse(u,v-1,2,2,white)}
else if(k===4||k===8){ringMyth(u,v,3,.7,c,1);rect(u,v,1,1,white)}
else streak(k===7?.08:.16,2,c,.83)
return
}
motorRound(q,pos,t,ex,ey)
}
function hitFx(p){
if(p.guard!=null)return strikeLight(p.guard,p.x,p.y,p.age/.18,p.bonus,p.ordinal)
const u=p.age/.18,k=p.kind,c=gunDesign[k][0],big=p.stage===2&&k>=9||p.bonus&&(p.style===1||p.style===2)
const r=round((big?19:7)*Math.sqrt(u))
if(p.stage===2&&p.bonus){
if(k===13||k===9){
for(let d of [-1,1])for(let j=0;j<3;j++)seg(p.x+d*(6+j*5)*u,p.y,p.x+d*(18+j*6)*u,p.y-(j+1)*9*u,c,2)
}else if(k===12||k===1||k===5){
ellipse(p.x,p.y,round(16*(1-u)),round(10*(1-u)),'#fff7cfaa')
ringMyth(p.x,p.y,31*u,.54,c,2,5)
}else if(!p.ordinal)ringMyth(p.x,p.y,21*u,.78,c,2,4)
}
if(big){
if(k===12||k===5||k===1)ellipse(p.x,p.y,round(11*(1-u)),round(7*(1-u)),'#fff7bb99')
if(k===9||k===13)seg(p.x,p.y-16*u,p.x,p.y+9*u,c,2)
ringMyth(p.x,p.y,r,k===9?.42:.73,u<.43?'#fff9ce':c,2,k===6?3:6)
if(k===12||k===13)ringMyth(p.x,p.y,r*1.35,.63,'#eefbffae',1,4)
}else for(let i=0;i<3;i++){
let a=i*2.15+k
seg(p.x+r*cos(a),p.y+r*sin(a),p.x+(r+4)*cos(a),p.y+(r+4)*sin(a),i%2?c:'#fff8d4',1)
}
}
let cabinet=0,armView=0,upgradeFX=null,compareWith=-1,fromPrize=false,shelf=-1
const liveGuns=specs.map((_,k)=>k).filter(onShelf)
const tierGuns=metalNames.map((_,tier)=>liveGuns.filter(k=>grade(k)===tier))
const displayOrder=[liveGuns.slice().sort((a,b)=>grade(b)-grade(a)||a-b),...tierGuns]
const ownedGuns=()=>book.arms.filter(onShelf)
const nextGun=(list,id)=>list[(list.indexOf(id)+1)%list.length]??0
const weaponNotes=specs.map(w=>['每 '+w[2]+' 点发射 '+w[3]+' 次',w[5]])
function gunLevel(i){return previewGun?6:(book.levels[i]||1)}
const armLevel=i=>1+floor((gunLevel(i)-1)/2)
function upgradeGun(k,expected){
if(!onShelf(k)||!book.arms.includes(k)||book.levels[k]!==expected||expected>=6||book.copies[k]<1||previewGun)return false
if(upgradeFX&&uiTime<upgradeFX.at+.85)return false
book.copies[k]--;book.levels[k]++
saveGame()
compareWith=-1
upgradeFX={at:uiTime,k,from:expected,major:expected===2||expected===4}
buzz(15);play(185,840,.39,.08)
deviceIO.wait(()=>{play(1070,390,.18,.08);buzz(14)},420)
return true
}
function cabinetList(){
if(!book.fleet||!book.relicKit)wallet()
pageTop('收藏室',cabinet?(ownedGuns().length+book.relicKit.length)+' / '+(liveGuns.length+4)+' 件':(book.owned.length+book.fleet.length)+' / 27 辆')
for(let i=0;i<2;i++)paneButton(16+i*168,81,159,40,i?'武器':'车辆',()=>{
if(i===cabinet)return
const r=cabinet?shelf:carFilter
cabinet=i;carFilter=shelf=r;garageY=scrollY0=scrollV=0;compareWith=-1
},'#8edfdc',i===cabinet,17)
carArchive()
}
function plotGun(k,level,age){
const cmp=compareWith>=0,ref=cmp?compareWith:k,old=!cmp&&age<2.25
const base=weaponStats(k,level),other=weaponStats(ref,cmp?book.levels[ref]:old?level-1:min(6,level+1))
const show=cmp||level<6||old,prog=old&&!reduceMotion?limit(age/.72,0,1):1
const pt=(i,r)=>[87+r*sin(i*PI/3),478-r*cos(i*PI/3)]
function loop(v,c,width=1,fill=null){
const a=v.map((n,i)=>pt(i,52*n))
if(fill)shape(a,fill)
for(let i=0;i<6;i++)seg(...a[i],...a[(i+1)%6],c,width)
}
for(let j=1;j<5;j++)loop(Array(6).fill(j/4),'#405370')
;['威力','射速','削韧','效率','齐射','大招'].forEach((name,i)=>{
const [x,y]=pt(i,65);seg(87,478,...pt(i,52),'#405370');captionAt(name,x,y,11,dimUI)
})
if(show)loop(other.axes,goldUI,1,'#ffc85124')
loop(base.axes.map((n,i)=>n*prog+other.axes[i]*(1-prog)),skyUI,2,'#34d9fb48')
captionAt(old?'已提升':cmp?'对比 '+weapons[ref]:show?'下一级':'已满级',331,397,12,goldUI,'right')
captionAt(cmp?'':'当前',245,397,12,skyUI)
const fmt=(a,i)=>i===5?+a.toFixed(1)+'%':i===1?+a.toFixed(1)+'/s':i===3?a+' 点':i===4?a+' 发':+a.toFixed(2)+''
base.nums.forEach((a,i)=>{
let b=other.nums[i],y=419+24*i
rect(165,y+10,168,1,'#334561')
captionAt(['威力','射速','削韧','耗点','齐射','666'][i],166,y,12,dimUI,'left')
captionAt(fmt(b+(a-b)*prog,i),268,y,13,skyUI,'right')
const delta=(a-b)*(old?1:-1)
captionAt(show?(old?delta===0?'—':(delta>0?'+':'')+fmt(delta,i):fmt(b,i)):'—',331,y,13,old&&delta>0?'#98ffc9':goldUI,'right')
})
}
function weaponDetail(t){
if(!onShelf(armView)){cabinet=1;showPage('garage');return}
if(!onShelf(compareWith))compareWith=-1
const k=armView,own=book.arms.includes(k),lv=book.levels[k],n=book.copies[k],cmp=compareWith>=0
const age=upgradeFX?.k===k?uiTime-upgradeFX.at:10,major=upgradeFX?.major
if(dossier){drawFile(k);return}
pageTop(weapons[k],metalNames[grade(k)]+'  Lv.'+lv,()=>{
compareWith=-1
transition(()=>fromPrize?vault():showPage('garage'))
})
if(previewGun)firingRange(k)
else{
turntable(207,angleShow)
const y=188+round(sin(t*3)*3)
g.save();g.beginPath();g.rect(10,72,340,247);g.clip()
weaponRig.display(k,180,y,angleShow,0)
if(age<1&&!reduceMotion){
for(let i=0;i<16;i++){
const a=i*PI/8+.3*t,r=10+Math.abs(.42-age)*(major?365:277)
seg(180+r*cos(a),y+r*sin(a)*.68,180+(r+13)*cos(a),y+(r+13)*sin(a)*.68,i%2?goldUI:ivoryMenu,2)
}
ringMyth(180,y,round(110*age),.78,skyUI,2,6)
}
g.restore();handleSpin(t)
if(age<1.55)titleAt(major?'结构进化  ·  Lv.'+lv:'升级成功  ·  Lv.'+lv,180,98,20)
else captionAt(gunDesign[k][2],180,295,13,ivoryMenu)
}
btn(182,332,158,37,previewGun?'返回模型':'实战演示',()=>{previewGun=!previewGun;rangeDemo=null},!previewGun)
if(previewGun)captionAt('满阶特效预览',90,350,14,skyUI)
else{
btn(18,332,153,37,cmp?'退出对比':'装备简介',()=>{
if(cmp)compareWith=-1;else{velocity=0;dossier=1}
})
}
pad(14,381,332,190,'#142238','#436081')
if(previewGun)rangePanel(rangeDemo);else {
plotGun(k,lv,age)
bind(14,381,332,190,()=>notifyHub('射速为基准值，单轮耗点越少效率越高'),'属性说明')
}
for(let j=0;j<6;j++)rect(16+j*55,585,51,6,j<lv&&own?j===2||j===4?'#ff9935':goldUI:'#364763')
captionAt(!own?grade(k)===4?'神话  ·  各档扭蛋均有极小概率获得':'未收藏  ·  前往冒险扭蛋获取':(lv===6?'已满级':'Lv.'+lv+'  →  '+(lv+1))+'    '+weapons[k]+'  同款材料 ×'+n,180,610,14,dimUI)
btn(15,637,143,52,!own?'返回图鉴':book.guardGun<0&&armIndex()===k?'已装备':'装备武器',()=>{
if(!own)return transition(()=>showPage('garage'))
book.guardGun=-1;book.arm=k;saveGame()
})
if(own&&lv<6&&n&&!previewGun&&!cmp&&age>=.85)btn(166,637,179,52,'升级  −1 同款',()=>upgradeGun(k,lv),true)
else{
pad(166,637,179,52,'#1a2a42','#3f566d')
captionAt(!own?'未解锁':lv===6?'已满级':!n?'缺少同款 ×1':cmp?'请退出对比':previewGun?'请返回模型':'装配中…',255,664,15,dimUI)
}
}
const pitStudio=(()=>{
const cache=[],black='#0b1020',night='#19233a',steel='#52667e',edge='#98b4be',shine='#f0ead0'
const brass='#d38738',sun='#ffcb59',red='#be3940'
function scatterGrain(x,y,w,h,n,len,colors){
let state=90713
const next=m=>((state=Math.imul(state,1664525)+1013904223>>>0)>>>8)%m
for(let i=0;i<n;i++)rect(x+next(w-len),y+next(h),1+next(len),1,colors[next(colors.length)])
}
function bands(x,y,w,h,rows){
for(const [offset,col] of rows)rect(x,y+offset,w,h-offset,col)
}
function checker(x,y,cols,s,c){
for(let j=0;j<2;j++)for(let i=j;i<cols;i+=2)rect(x+i*s,y+j*s,s,s,c)
}
function wood(y,h){
for(let a=0;a<h;a+=23){
bands(0,y+a,360,23,[[0,'#2b1e27'],[2,'#996148'],[3,a%2?'#703e35':'#80483a'],[19,'#69392f'],[22,'#452831']])
scatterGrain(0,y+a+3,360,17,64,33,['#4c2d3080','#b5764e70','#361f292c','#c5834b50'])
}
}
function jaw(x,y,size){
for(let i=0;i<2;i++){
const u=x+2-2*i,v=y+3-3*i,c=i?edge:black
rect(u-2,v+4,5,size,c)
ellipse(u,v+size+3,4,4,c);ellipse(u,v+size+3,2,2,night)
ellipse(u,v+5,6,5,c);rect(u-2,v-1,5,7,'#283447')
if(i){
rect(u-2,v+9,1,size-7,shine);rect(u+1,v+10,1,size-9,steel)
rect(u-5,v+2,2,4,shine);rect(u-3,v+7,6,1,'#c3cacc')
}
}
}
function caseBox(x,y){
ellipse(x+22,y+53,39,6,'#0a0f1dc0')
for(const u of [x+2,x+42]){rect(u,y+48,7,7,black);rect(u+1,y+51,4,2,steel)}
rect(x-2,y-2,55,53,black);rect(x,y,51,49,'#7d252f')
rect(x,y,3,45,'#e45a46');rect(x+48,y,2,47,'#471e30')
bands(x-2,y-3,55,7,[[0,black],[1,'#febd72'],[2,'#e75034'],[5,'#651f31']])
for(let j=0;j<4;j++){
const v=y+5+j*10
bands(x+4,v,42,10,[[0,black],[2,'#712238'],[4,red],[5,'#9f2933']])
rect(x+10,v+1,28,2,steel);rect(x+10,v+1,25,1,edge)
rect(x+7,v+4,2,4,'#d94635')
}
rect(x+33,y+38,10,4,'#f5d486');rect(x+36,y+39,5,1,'#92303f')
rect(x+4,y-19,11,16,black);rect(x+5,y-17,9,12,steel)
rect(x+5,y-12,9,4,'#e5a44c');rect(x+7,y-21,5,3,'#c53839')
rect(x+21,y-13,23,10,black);rect(x+22,y-12,20,8,'#26647c')
rect(x+23,y-13,12,3,'#58a2b6');rect(x+34,y-8,5,2,shine)
}
function tires(x,y){
ellipse(x,y+6,34,7,'#101222bd')
for(let i=0;i<3;i++){
const u=x+(i%2)*2,v=y-i*15
ellipse(u,v,26,6,black);rect(u-26,v-12,53,12,black)
ellipse(u,v-12,26,6,'#4e5261');ellipse(u,v-12,15,3,black)
for(let j=-4;j<=4;j++){
const xx=u+j*5,yy=v-round(j*j*.23)
rect(xx-2,yy-6,4,10,j<0?'#353e53':'#202a41');rect(xx-2,yy-6,4,1,j<0?'#82818a':'#3a4354')
rect(xx-1,yy-2,4,1,night);rect(xx-2,yy+2,4,1,'#151a2d')
if(i===1&&j<-1)rect(xx-2,yy-3,4,2,'#df9441')
}
}
x+=10;y-=12
bevel(x,y-4,19,29,3,black);bevel(x+1,y-2,17,25,3,'#2e6269')
rect(x+3,y,8,3,night);rect(x+12,y-4,5,3,red)
rect(x+2,y+5,14,1,'#70c4b1');rect(x+3,y+6,1,14,'#72a9a2')
seg(x+5,y+8,x+14,y+18,'#234151',2);seg(x+5,y+18,x+14,y+8,'#234151',2)
}
function lamp(x,y){
for(let d of [-1,1])rect(x+30*d,y-10,2,11,black)
bevel(x-48,y,96,13,4,black);bevel(x-46,y+1,92,9,3,steel)
rect(x-39,y+2,78,1,edge);rect(x-44,y+6,88,5,night)
rect(x-40,y+8,80,5,'#fead41');rect(x-38,y+8,76,4,'#fffed9')
for(let r=3;r>0;r--)rect(x-39-r*2,y+9-r,78+r*4,3+r*3,'#ffc44b18')
}
function room(){
const level=180
rect(0,68,360,652,black)
bands(0,71,360,164,[[0,steel],[2,night],[8,black],[14,'#22324a'],[126,'#161d33'],[130,'#374251'],[133,'#1d2230'],[144,black]])
for(let i=0;i<6;i++){
const x=i*60
rect(x,85,1,108,'#38435a');rect(x+1,85,2,108,night)
for(let j=0;j<13;j++)for(let k=0;k<7;k++){
const xx=x+6+k*8,yy=90+j*8
rect(xx,yy+1,2,2,'#455368');rect(xx,yy,2,2,'#121e31')
}
}
for(const x of [2,349]){
rect(x,82,9,131,black);rect(x+2,82,5,130,steel);rect(x+3,83,1,130,edge)
}
rect(0,164,360,16,black);rect(0,166,360,12,'#28283b')
rect(0,level,360,358-level,'#34384b')
for(let j=0;j<8;j++)ellipse(180,257,178-12*j,76-5*j,'#ffcc7610')
for(let i=-4;i<=4;i++){
const x=180+46*i
seg(x,level,180+i*88,347,'#15162788');seg(x+1,level+1,181+i*88,347,'#ead3ae36')
}
for(const y of [192,209,231,262,298,338]){rect(0,y,360,1,'#212335a0');rect(0,y+1,360,1,'#fff5ce29')}
scatterGrain(0,level+1,360,336-level,275,5,['#21263d38','#fcd28938'])
for(let d of [-1,1]){
seg(180+d*85,level+3,180+d*152,340,'#d6933f',3)
seg(180+d*91,level+3,180+d*158,340,'#b57939')
}
rect(0,level-12,360,3,'#65453a')
for(let x=0;x<360;x+=16)seg(x,level-6,x+4,level-11,'#d29249',3)
for(let r=5;r>0;r--)shape([[141,87],[219,87],[244+r*16,level],[116-r*16,level]],'#ffd27810')
for(let i=0;i<5;i++)jaw(23+i*13,135+i*2,24-i*3)
rect(272,154,66,6,black);rect(272,154,66,2,steel)
for(let i=0;i<5;i++){
const x=279+13*i,y=135+2*(i%3)
rect(x-1,y+5,4,162-y,black);rect(x,y+5,1,160-y,edge)
bevel(x-4,y-1,9,22,2,black);rect(x-2,y,5,18,i%2?brass:red)
rect(x-1,y+2,1,12,i%2?sun:'#fb8961');rect(x-3,y+16,7,2,steel)
}
for(const x of [16,267]){
rect(x+1,103,77,30,black);rect(x,100,77,29,'#784938');rect(x,100,77,26,brass)
rect(x+1,101,75,23,sun);rect(x+3,103,71,19,night)
}
checker(275,107,11,5,'#ebe5cd')
for(const x of [112,247]){
rect(x-1,81,5,28,black);rect(x,82,2,21,'#908276')
for(let j=0;j<4;j++)rect(x-1,84+j*6,4,3,steel)
}
bevel(95,105,172,57,6,'#0a1222b8')
bevel(94,100,172,56,5,black);bevel(96,102,168,51,4,'#9d8162')
bevel(96,101,168,49,4,'#ddd0a6');bevel(98,103,164,45,4,'#192239')
rect(100,104,160,2,'#464458');rect(118,130,124,1,'#766654')
for(const x of [103,257])for(const y of [108,143]){rect(x-1,y-1,3,3,steel);rect(x-1,y-1,3,1,shine)}
caseBox(13,201);tires(316,241)
for(let i=0;i<2;i++){
const x=i?315:42,y=i?306:292
ellipse(x,y+2,13,3,'#191b32ab')
rect(x-9,y-3,19,6,black)
for(let j=0;j<4;j++){const w=3+floor((3-j)*1.5);rect(x-w,y-8-j*5,w*2,5,j===1?shine:'#df6035')}
}
lamp(180,76)
g.save();g.translate(0,4)
bevel(108,301,144,33,7,'#131523');bevel(109,302,142,29,6,'#c79958')
bevel(111,304,138,25,5,night)
for(let x of [119,221])checker(x,313,5,4,edge)
g.restore()
wood(342,355)
bands(0,339,360,42,[[0,black],[2,'#b88e66'],[5,'#58443e'],[6,'#2a3244'],[8,night],[38,black]])
for(let i=0;i<3;i++){
const x=15+112*i
bevel(x-2,388,110,114,5,'#372333')
bevel(x,385,106,113,4,black);bevel(x+2,387,102,108,3,steel)
rect(x+3,388,100,105,night);rect(x+4,389,98,64,'#2d4355')
for(let j=0;j<7;j++)rect(x+5,391+j*9,96,1,'#395164')
for(let j=0;j<11;j++)rect(x+7+j*9,390,1,61,'#395164')
rect(x+4,389,98,4,'#131c37');rect(x+4,393,98,3,'#192741')
for(let k=0;k<2;k++){
rect(x+9+k*84,395,4,55,'#243048')
for(let j=0;j<7;j++)rect(x+10+k*84,397+j*8,2,3,'#101d35')
}
rect(x+3,449,100,5,black);rect(x+4,449,98,2,'#9b8469');rect(x+4,491,98,2,'#445168')
}
rect(16,519,332,101,'#301f29');rect(13,517,331,98,'#a47f56')
rect(16,514,328,98,'#d0ac7b');rect(17,512,326,96,'#f3dfb4')
scatterGrain(18,514,324,92,350,8,['#d4a97936','#fffdea47'])
rect(23,518,314,1,'#c5946d');rect(23,601,314,1,'#c5946d')
for(let i=1;i<4;i++)rect(16+i*82,527,1,67,'#cfab7e')
for(let x of [38,299]){
rect(x,510,23,13,'#7b5d49');rect(x,508,22,12,black);rect(x+1,510,20,7,steel);rect(x+1,510,20,2,edge)
rect(x+5,505,12,4,black);rect(x+6,505,10,1,edge)
}
bands(0,622,360,98,[[0,black],[2,steel],[4,'#233246'],[7,'#101829'],[72,black],[74,steel],[76,night]])
for(let x=15;x<350;x+=9)rect(x,703,5,8,black)
}
function stationery(){
wood(70,650)
for(const x of [0,332]){
rect(x,70,28,650,'#170f203b');rect(x,70,9,650,'#1f12254d')
}
rect(3,274,29,299,black);rect(5,272,23,298,'#566071');rect(6,272,15,298,'#889395')
rect(6,272,1,298,'#ced0c8')
for(let i=0;i<68;i++)rect(6,281+i*4,i%5?4:8,1,'#414257')
for(const y of [132,162,192]){
ellipse(13,y+3,13,12,'#352230');ellipse(13,y,12,12,black)
ellipse(13,y,10,10,steel);ellipse(12,y-1,8,8,edge)
bevel(6,y-6,13,13,4,night);rect(9,y-7,7,2,black)
}
shape([[37,95],[317,79],[352,646],[58,670]],'#5b382e')
shape([[36,92],[316,78],[349,643],[58,665]],'#bc8b56')
rect(23,94,319,575,'#251825a3');rect(22,90,318,574,'#a77954')
rect(20,88,318,574,'#dcb67a');rect(18,86,318,574,'#e2c08b')
rect(20,86,314,571,'#f2dfb4');rect(20,86,313,2,'#fff2cb')
scatterGrain(21,88,311,566,3100,5,['#bc773a1c','#fffee536','#ffcc8629'])
for(let i=0;i<4;i++){
rect(20+i*2,87,2,570,'#aa66371b');rect(326+2*i,87,2,570,'#aa663712')
}
for(let y=118;y<620;y+=42){ellipse(24,y,2,2,'#c4a269');ellipse(24,y-1,2,2,'#6f4c3d')}
bevel(144,83,77,24,4,'#815f48');bevel(142,80,76,24,4,black)
bevel(144,81,72,20,3,steel);rect(145,82,70,4,edge)
bevel(162,74,36,18,5,black);bevel(163,75,34,16,4,'#96724e')
bevel(165,76,30,12,3,brass);rect(169,76,22,2,sun)
bevel(171,79,18,7,2,black)
for(const x of [151,209])screw(x,92)
rect(151,97,59,3,night);rect(152,97,57,1,shine)
for(let j=0;j<166;j++){
const x=339+floor(j/18),y=351+j
rect(x+2,y+3,10,1,'#38212d');rect(x,y,10,1,black)
if(j>=164)continue
rect(x+1,y,8,1,j<147?brass:j<158?steel:'#ad3d39')
rect(x+2,y,3,1,j<147?sun:j<158?edge:'#ea7560')
if(j===149||j===154)rect(x+1,y,8,1,night)
}
shape([[339,352],[341,330],[349,352]],black)
shape([[340,352],[342,335],[348,352]],'#f7d195');rect(341,331,2,8,night)
shape([[308,659],[334,634],[334,659]],'#aa7750')
shape([[307,656],[334,631],[307,631]],'#ffedb6')
for(let x of [116,238]){
ellipse(x,692,14,14,'#302334');ellipse(x,689,13,13,black)
ellipse(x,689,11,11,steel);ellipse(x,688,10,10,edge);ellipse(x,688,6,6,'#523531')
}
bands(127,681,101,16,[[0,black],[2,shine],[4,edge],[11,steel],[14,black]])
rect(136,686,84,5,steel);rect(137,687,82,3,'#7190a3')
rect(241,682,11,12,'#65392f')
for(const x of [41,75,283]){
ellipse(x+2,693,8,7,'#301c25');bevel(x-6,684,13,13,4,black)
bevel(x-5,685,11,10,3,steel);rect(x-3,686,7,2,edge);rect(x-2,688,5,4,night)
}
}
return function(kind){
if(!cache[kind]){
const prev=g,s=deviceIO.surface();s.width=360;s.height=720
g=context2D(s)
try{if(kind===1)stationery();else room()}finally{g=prev}
cache[kind]=s
}
g.drawImage(cache[kind],0,0)
}
})()
function sheetType(text,x,y,size,color='#27273b',align='center'){
g.font='800 '+size+'px "PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif'
g.textBaseline='middle';g.textAlign=align;g.fillStyle=color;g.fillText(String(text),round(x),round(y))
}
let itemPicker=null
function chooseItem(kind,value,commit,label,rack=false){
const gun=kind==='gun',driver=screenId==='driver'
const ids=gun?ownedGuns().sort((a,b)=>grade(b)-grade(a)||a-b):kind==='title'?nicknames.map((_,i)=>i):
kind==='route'?[0,1,-1]:kind==='demo'?kits.map((_,i)=>i):kind==='boss'?bosses.map((_,i)=>i):kind==='grid'?[-1,...names.keys()]:kind==='lab'?[...names.keys()]:book.owned.slice().sort((a,b)=>a-b)
itemPicker={kind,value,commit,ids,rack,driver,label:label||({title:'选择称号',car:'选择车辆',lab:'试驾车辆',grid:'起跑车辆',gun:'选择武器',boss:'选择首领'})[kind],tier:-1,page:gun?max(0,floor(ids.indexOf(value)/16)):0}
clickFlash=null;idleView=null;buttons=[];scrollV=0;uiPrev=null
}
function pickAtGrid(kind,index,commit,label){
$('hubSound').hidden=$('guideBtn').hidden=false;screenId='gridPicker';prev=null
nav.hidden=false;nav.setAttribute?.('aria-label',label);$('raceUI').hidden=true
chooseItem(kind,index,commit,label)
}
function closePicker(){
if(screenId==='gridPicker'){
$('hubSound').hidden=$('guideBtn').hidden=true;screenId='race';nav.hidden=true;$('raceUI').hidden=false;prev=null
cv.width=360;cv.height=720;g=context2D(cv);g.imageSmoothingEnabled=false
}
itemPicker=null;buttons=[];idleView=null;clickFlash=null;uiPrev=null
}
function paintPicker(){
const p=itemPicker,{kind,value,commit,label,ids}=p
const gun=kind==='gun',title=kind==='title',boss=kind==='boss'
pageTop(label,gun?ids.length+' 件':boss?'冒险':kind==='route'?'起跑前':title?'称号':p.driver?'陈列':'选车',closePicker)
const list=gun&&p.tier>=0?ids.filter(k=>visualGrade(grade(k))===p.tier):ids
const choose=k=>()=>{closePicker();if(k!==value||gun&&book.guardGun>=0||!gun&&book.paintKit>=0)commit(k)}
if(kind==='route'){
const sky=skyChoice||maps[trackIndex][1]
for(const [j,k] of ids.entries()){
const y=109+j*159,c=k===value?goldUI:'#536885'
pad(18,y,324,136,k===value?'#46372e':'#202f46',c)
bevel(32,y+18,116,100,6,'#091327')
if(k<0){miniDice(76,y+58,5);miniDice(104,y+75,3)}
else{
const sand=k===1
for(let n=0;n<92;n++){
const x=round(86+16*sin(.05*n+k)),r=12+floor(.18*n)
rect(36,y+22+n,108,1,sand?'#cd7547':'#358da7')
rect(x-r-6,y+22+n,150-x+r,1,sand?'#dd9252':'#dbb670')
if(n%10<2)rect(41+(n*13)%13,y+22+n,8,1,sand?'#f9bd65':'#78d0df')
rect(x-r,y+22+n,r*2,1,sand?'#ab5435':'#495362')
rect(x-r,y+22+n,2,1,floor(n/8)%2?ivoryMenu:'#fe6950')
if(n%14<6)rect(x,y+22+n,2,1,'#ffe2ae')
}
carPic(edition,89,y+71,.74,sand?.32:-.48)
}
const text=['海岸','红岩','随机组合'][j]
titleAt(text,169,y+43,20,ivoryMenu,k===value?goldUI:skyUI,'left')
captionAt(k<0?'重新抽取地图和天气':'天气  /  '+sky,169,y+76,14,ivoryMenu,'left')
captionAt(k===value?'当前赛道':k<0?'随机切换':'切换赛道',169,y+103,14,k===value?goldUI:skyUI,'left')
bind(18,y,324,136,choose(k),text)
}
captionAt('切换赛道保留车辆，取消保留原起跑位',180,609,14,dimUI)
btn(17,642,326,51,'取消',closePicker)
return
}
if(gun){
const filters=[-1,4,3,2,0]
filters.forEach((r,i)=>{
const active=p.tier===r,c=r===-1?ivoryMenu:alloys[r],x=14+67*i
const text=r<0?'全部':metalNames[r]
pad(x,84,62,41,active?'#40516a':'#1b273d',active?c:'#354864')
captionAt(text,x+31,103,15,c)
if(active)rect(x+8,119,46,3,c)
bind(x,81,63,47,()=>{p.page=0;p.tier=r;buttons=[];uiPrev=null},text)
})
}
if(!list.length){
captionAt('该品质暂无收藏',180,339,17,ivoryMenu)
captionAt('前往扭蛋大厅获取武器',180,370,14,dimUI)
}
list.slice(p.page*16,p.page*16+16).forEach((k,i)=>{
const on=k===value,c=on?goldUI:'#50617a'
if(title||boss){
const y=title?111+90*i:98+i*160,h=boss?144:73
pad(19,y,322,h,on?'#46372e':'#202f46',c)
const name=boss?bosses[k][0]:nicknames[k]
if(boss){
g.save();g.beginPath();g.rect(23,y+4,115,h-8);g.clip()
g.translate(84,y+71);g.scale(.59,.59)
crete.enemy(0,0,0,0,false,false,0,0,0,k,book.targets[0].rank);g.restore()
titleAt(name,145,y+48,18,ivoryMenu,on?goldUI:skyUI,'left')
captionAt(bosses[k][1],145,y+77,14,dimUI,'left')
captionAt(on?'当前目标':'选为目标',145,y+103,13,on?goldUI:skyUI,'left')
}else{
pad(34,y+15,48,41,'#101d34',on?goldUI:'#738ca1')
for(let j=0;j<3;j++)for(let d of [-1,1])seg(58+d*12,y+24+j*7,58,y+29+j*7,[skyUI,goldUI,'#e295fa','#ff9172','#98e894'][k],2)
titleAt(name,101,y+36,19,ivoryMenu,on?goldUI:'#bdd5ee','left')
if(on)captionAt('使用中',315,y+36,14,goldUI,'right')
}
bind(17,y,326,h,choose(k),name)
return
}
const cols=gun?4:2,w=gun?77:159,h=gun?96:113,x=17+i%cols*(gun?83:167),y=(gun?141:89)+floor(i/cols)*(h+8)
const m=x+floor(w/2),name=gun?weapons[k]:k<0?'随机车辆':names[k]
pad(x,y,w,h,on?'#493b2a':'#1d2e46',c)
if(gun){
rect(x+8,y+5,w-16,2,alloys[grade(k)])
weaponRig.prizeView(k,m,y+41,2.32,.74)
const j=p.rack?book.driver.guns.indexOf(k):-1
const tag=on?'当前':j>=0?'展位 0'+(j+1):'Lv.'+book.levels[k]
captionAt(tag,m,y+82,12,on?goldUI:j>=0?skyUI:dimUI)
}else if(k<0){
miniDice(m-13,y+41,6);miniDice(m+14,y+47,4)
}else{
wheelContact(k,m,y+51,1.14,2.35)
carPic(k,m,y+51,1.14,2.35,0,false,0,0,false)
}
if(on){bevel(x+3,y+3,18,15,2,goldUI);seg(x+7,y+10,x+10,y+13,inkUI,2);seg(x+10,y+13,x+16,y+6,inkUI,2)}
captionAt(name,m,y+(gun?64:94),gun?min(14,floor(72/name.length)):16,on?goldUI:ivoryMenu)
bind(x-1,y-1,w+2,h+2,choose(k),name)
})
if(list.length>16){
const pages=Math.ceil(list.length/16)
for(const d of [-1,1]){
const x=d<0?17:243,txt=d<0?'上一页':'下一页'
if(p.page+d>=0&&p.page+d<pages)btn(x,558,99,39,txt,()=>{p.page+=d;buttons=[];uiPrev=null})
else captionAt(txt,x+50,578,15,'#77849c')
}
captionAt(p.page+1+' / '+pages,180,578,15,ivoryMenu)
}
captionAt(p.rack?'选已展示的武器可对调位置，不影响出战':p.driver?'点选即展示，不改变出战配置':boss?'只更换首领，保留当前稀有度':'点选即应用，取消保留原选择',180,617,14,dimUI)
btn(17,642,326,51,'取消',closePicker)
}
let dossier=0
const relicHistory=[
['海底的刻度','相传大禹治水时留下的神铁，沉在东海。孙悟空一声「小」，它便缩到能藏进耳朵里。','东海隧道塌方，测深队隔着海床听见了两声金属响。技师依着旧拓片造出一对金箍，把光束夹在中间。两箍才分开一指，海底那把尺就量到了对岸。'],
['失踪的第九响','北地的雷神托尔掷出短柄神锤，锤子总会回到手中。北境工场用这个故事教孩子数回声。','大停转那晚，铁匠敲了九下，山谷只答了八声。多年后，试车手把两极锤头稍稍分开。第一道电弧跨过缝隙，整座山终于还了他一声雷。'],
['离海一千公里','希腊水手相信，波塞冬举起三叉戟能唤起巨浪。海神港的防波堤上，至今留着三道深槽。','潜港沉没后，打捞队循着槽纹复原了三座泵腔。试车地点选在盐漠，水箱空着。正午，三枚压力表依次抬头，向来干燥的驾驶室里落了一层盐。'],
['夜班渡船','在古埃及的故事里，太阳神拉每夜乘舟穿过冥界。等船驶出黑暗，东方就会重新亮起来。','渡夜厂把最后一艘摆渡船的舷窗磨成聚光片。穿越长夜隧道时，工人让车队一辆接一辆传递这点光。最后一辆出洞时，全城的路灯同时熄了。天亮了。'],
['山里的一秒','日本天岩户的故事里，天照躲进石窟，天地昏暗。众神在洞外悬起一面镜子，引她探身。','岩户站给古镜装了八片活动光阑，用两面副镜探测盲弯。第一份记录被判仪器故障。因为车还没转过山口，镜里的人已经朝维修班挥了手。'],
['没有轴的轮','印度传说里，毗湿奴的妙见轮飞旋而出，越过漫长的距离，最后仍会回到他的指尖。','金轮工坊收到一只没装轴的轮子。没人能让它停下，老钳工便在外面套了三圈反转的磁轨。现在只要松开最外一圈，风就沿着轮缘切出去。'],
['风的脊骨','中美洲流传着羽蛇神的故事。环线南段的石阶上，车手们把随日影游走的蛇纹叫作风的脊骨。','试飞员拆开一根落羽，发现羽枝会顺风逐节让开。她照着做了两排活动翼片。第一次放飞时，双列羽刃贴着石阶游过，连阶上的尘土都卷成了蛇。'],
['最后一把锁','两河流域的古老故事里，伊南娜下到冥界。她经过七道门，每过一道，都要交出一件随身之物。','七号线的救援车过了六道闸，车上只剩一根拖链。司机把它穿过最后一把锁，倒车，给困在下面的人拉出了归路。如今每台链闸都刻着那班车的编号。']
]
const workshopNotes=[
'从港口领航灯改来的第一对浮炮。老车手仍把左边那只叫去程，右边那只叫归程。',
'原型是开山车的液压夯。每次试射，值班员都得把搪瓷杯从窗台上拿下来。',
'山路抢险用的信号弹箱，保留了三个各朝一方的发射口。',
'修桥吊臂和风冷转管共用一座轴承。开火前，机械臂会先让开驾驶员的后视镜。',
'两台巡检机曾绕着高炉找裂纹。离开厂房后，它们把车手当成了圆心。',
'矿场把两支打桩管错开半拍。第一声敲开缝，第二声让它裂到底。',
'为了找回风暴里失散的车手，邮路工程师教五架小飞机追同一个信标。',
'流水线上的两条铆接臂被装到了车尾。即便换上枪管，它们也从不抢拍。',
'灯塔拆下的四个转台各自供电。就算其中一座卡住，另外三座也能交班。',
'这台车载磁轨的第一枚弹芯，是试车线竣工时剩下的最后一颗道钉。',
'长桥两端各有一座发射井。缩成车载装置后，弹体仍在桥心的距离分开。',
'旧机床的横向导轨精度极高。枪架至今能沿着装甲上同一条焊缝来回走刀。',
'大停转后，地面站花了七年找回一颗失联的卫星。第一条回信烧穿了靶场的屋顶。',
'退役货列里最短的三节车厢。它们在空中完成编组，车厢接缝便成了一条发射轨。',
'隧道养护班给两片锯刃配上磁轮，切开塌方后还能把刀片收回来。',
'桥梁检测仪的放大版。听见共鸣板的低音时，冲击波已经抵达对岸。',
'雾港用三面棱镜把灯塔的光送进背街。试车队把三条光路调到了同一处。',
'四架子机折翼收在机腹。工程师为此拆了整整一季候鸟留下的旧巢。',
...Array(8),
'拆船厂留下了两根还带吃水线的炮管。错开后坐的设计，救了第一台试车的悬挂。',
'从短跑道搬下来的弹射轨。首批驾驶员里，有三位以前是甲板上的引导员。',
'这座会飞的小机场能同时放出五架子机。甲板尽头还画着给地勤看的白线。',
'风洞里的两副叶轮反向咬合，把擦过车身的气流送进刀盘。',
'供电站的应急堆缩进了护圈里。散热片一开，地上的灰尘就向外退一圈。',
'雪线以北的清障车用六枚火箭分次点火，让一整面雪坡按顺序松动。',
'造船工人把三次点焊练成了一次呼吸。这把焊枪把那段节拍留在了控制器里。',
'试飞场的双翼先后越过音障。两条航迹在远处合成了一个针尖。',
'山顶变电站的双塔轮流放电。雨夜，值班员隔着车窗也能认出它们的笔迹。',
'贯通环线最后一道山脊的钻机。车载版卸掉了长轨，只带走最前面那一截。'
]
function plateLines(str,y){
const lines=[]
let row=''
g.font='800 15px "PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif'
for(const c of str){
if(g.measureText(row+c).width>265&&!/^[，。！？、」]/.test(c)){lines.push(row);row=''}
row+=c
}
if(row)lines.push(row)
lines.forEach((s,j)=>sheetType(s,39,y+j*22,15,'#332c30','left'))
return lines.length
}
function lastLight(){
const skyline=['#25304c','#35446a','#525481','#836080','#bf7371','#f08a59','#ffb65f','#ffdb84']
for(let i=0;i<skyline.length;i++)rect(30,112+i*12,300,12,skyline[i])
ellipse(176,180,30,30,'#fff2ab')
for(let i=0;i<33;i++){
const x=31+i*19%278,y=121+(i*47%53)
if(y>148)rect(x,y,i*57%35+3,2,'#ffce854f')
else rect(x,y,1,1,'#ffe4af')
}
for(let j=0;j<3;j++)for(let i=0;i<30;i++){
const x=30+10*i,y=169+(i*41+j*17)%33+j*13+round(15*cos(x/29))
const c=['#73536b','#463e5d','#242d47'][j]
rect(x,y,11,80,c)
if(i%4===1){rect(x+4,y-7,3,10,c);rect(x+5,y-10,1,3,c)}
for(let k=0;k<4;k++)if((i+j+k)%3===1)rect(x+2,y+4+k*5,3,2,'#e9a35b')
}
for(let d of [-1,1]){
const x=180+d*85
for(let i=1;i<7;i++){
seg(x,140+i*5,x-d*12*i,214,'#34304c')
seg(x,140+i*5,x+d*10*i,214,'#48405a')
}
rect(x-6,136,12,111,'#202542');rect(x-3,136,5,80,'#48405a')
rect(x+(d>0?-6:4),136,2,76,'#fa9961')
rect(x-1,132,3,4,'#ffc060')
rect(x-9,141,18,5,'#292b49')
}
rect(30,211,300,5,'#1c2137');rect(30,214,300,2,'#cd6646')
rect(30,216,300,48,'#11192b')
for(let i=0;i<13;i++){rect(31+i*24,220,10,2,'#9d6961');rect(27+i*24,244,18,1,'#a68a73')}
for(let i=0;i<4;i++)rect(42+10*i,228+i*3,97-14*i,1,'#e5a064')
carPic(0,166,231,.55,PI/2,0,false,0,0,false)
for(let x=51;x<320;x+=55){rect(x,193,2,19,'#252438');rect(x,192,10,2,'#252438');rect(x+6,194,5,1,'#ffde94')}
}
function blueprint(k){
const line='#568092',pale='#8eb4bd'
rect(30,110,300,150,'#12314b')
for(let i=0;i<30;i++)rect(35+i*10,110,1,150,i%5===0?'#244b63':'#193f58')
for(let i=0;i<15;i++)rect(30,115+i*10,300,1,i%5===0?'#244b63':'#193f58')
for(const x of [46,310])for(const y of [128,233]){
rect(x-4,y,9,1,pale);rect(x,y-4,1,9,pale)
}
for(let i=0;i<54;i++)rect(46+i*5,i%5===0?241:245,1,i%5===0?6:2,line)
for(const r of [51,53]){
for(let j=0;j<210;j++){
const a=j*PI/105
if(j%5||r===51)rect(179+cos(a)*r,183+sin(a)*r,1,1,line)
}
}
for(const d of [-1,1]){
const u=180+d*85,v=183+d*21
seg(u,v,u+15*d,v-14*d,pale);rect(d<0?54:280,v-14*d,26,1,pale)
rect(u-1,v-1,3,3,'#ffc25a')
for(let i=0;i<3;i++)rect(d<0?55:280,v-14*d+5+3*i,18-4*i,1,line)
}
weaponRig.display(k,180,182,2.35,2)
}
function drawFile(k){
const mythic=grade(k)===4,story=relicHistory[k-18],row=forgePlans[k-14]
buttons=[]
pageTop('装备简介',metalNames[grade(k)]+'   /   '+String(k+1).padStart(2,'0'),()=>{dossier=0})
pitStudio(1)
rect(34,114,294,145,'#be9564');rect(33,112,292,144,'#fff6dc')
g.save();g.beginPath();g.rect(35,114,288,140);g.clip()
blueprint(k)
g.restore()
for(const x of [64,294]){
const y=x===64?118:247
shape([[x-22,y-3],[x-18,y+10],[x+19,y+2],[x+15,y-11]],'#f3dfaba8')
seg(x-21,y-3,x+14,y-11,'#fff0bf94')
}
sheetType(weapons[k],38,280,22,'#1b273c','left')
sheetType(mythic?row[10]:'环线制造局',319,281,13,'#84503b','right')
rect(38,299,281,2,'#604035');rect(38,303,281,1,'#bf976e')
function part(label,body,y){
rect(39,y-7,4,14,'#a34a31')
sheetType(label,50,y,15,'#94391f','left')
return y+plateLines(body,y+24)*22+38
}
let next=part(mythic?story[0]:'出厂手记',mythic?story[1]:workshopNotes[k],322)
part(mythic?row[13]:('每 '+specs[k][2]+' 点  /  '+(specs[k][3]===1?'单发':specs[k][3]+' 连发')),mythic?story[2]:specs[k][5],next)
if(!mythic){
rect(39,544,280,1,'#bf976e')
sheetType('供能',39,564,13,'#733f2c','left')
const count=specs[k][2],num=Math.ceil(count/6)
for(let i=0;i<6;i++){
const x=82+i*26
rect(x,557,23,14,'#9c835d')
if(i<num)rect(x+1,558,round(21*min(6,count-i*6)/6),12,'#295673')
}
sheetType(count+' 骰点',319,564,14,'#773821','right')
}
btn(34,600,290,44,'关闭',()=>{dossier=0},true)
bind(0,0,360,70,()=>{dossier=0},'关闭档案')
bind(0,668,360,52,()=>{dossier=0},'关闭档案')
}
const nicknames=['海湾车手','弯道好手','深夜技师','引擎收藏家','拉力领航员']
function driverEntry(){
pad(12,12,116,37,'#1b2b44','#e3a644')
rect(49,19,1,23,'#617089')
captionAt('车手档案',84,31,15,'#fff2cc')
rect(118,28,3,6,goldUI)
const helm=['   ooooo  ','  oyywyyo ',' oyywyyyyO',' oyyoOOOOO',' oyOcaabbO',' oyOoOOOo ',' oyyooooyO','  oyyyyyyO','   ooooOO ']
const paint={o:'#080f21',O:'#162539',y:'#ffbf2b',w:'#fff6d9',a:'#7399b0',b:'#324567',c:'#acf5ff'}
helm.forEach((s,j)=>[...s].forEach((c,i)=>{if(paint[c])rect(17+i*3,18+j*3,3,3,paint[c])}))
bind(4,4,126,49,()=>transition(()=>showPage('driver')),'车手档案')
}
function driverData(){
const old=book.driver||{},car=book.owned.includes(old.car)?old.car:book.owned.includes(book.car)?book.car:book.owned[0]
const guns=Array.isArray(old.guns)?old.guns:[]
const no=/^[1-9]\d{11}$/.test(old.no)?String(old.no):newPlate()
book.driver={no,nick:cleanNick(old.nick)||"车手"+no.slice(-4),cards:readContacts(old.cards,no),car,name:Number.isInteger(old.name)&&nicknames[old.name]?old.name:0,guns:[...new Set([...guns,armIndex(),...ownedGuns()].filter(i=>onShelf(i)&&book.arms.includes(i)))].slice(0,3)}
if(no!==old.no)saveGame()
}
function shopLight(t){return round(5+4*sin(t*1.65)+sin(t*3.2))}
function driverPage(t){
const f=book.driver
pageTop('车手档案',allAccess?'测试':'本机')
pitStudio(0)
const lamp=shopLight(t)
g.save();g.globalAlpha=.025+lamp*.007
shape([[144,88],[216,88],[297,220],[63,220]],'#ffdd8d')
ellipse(180,235,122,51,'#ffdf97')
g.restore()
rect(156,85,48,2,'#fffef4')
titleAt(f.nick,180,116,16)
captionAt('ID  '+f.no,180,138,12,'#e2ded3')
bind(94,100,172,58,editDriver,'改名')
captionAt(nicknames[f.name],54,112,12,goldUI)
bind(12,98,80,40,()=>chooseItem('title',f.name,k=>{f.name=k;saveGame()}),'换称号')
pitVehicle(f.car)
captionAt(names[f.car],180,320,16,ivoryMenu)
bind(23,160,314,175,()=>chooseItem('car',f.car,k=>{f.car=k;saveGame()},'选择展示车'),'换展示车')
titleAt('武器展架',16,360,17,'#fff','#ffcb43','left')
captionAt('点称号、车或武器选择展示',343,361,12,'#c2cfda','right')
for(let i=0;i<3;i++){
const k=f.guns[i],x=68+i*112,has=k!=null
if(has){
const c=alloys[grade(k)]
rect(x-20,390,40,2,c)
ellipse(x,440,29,5,'#0c152460')
weaponRig.display(k,x,420,2.35,1)
captionAt(weapons[k],x,463,weapons[k].length>6?12:14,ivoryMenu)
captionAt('Lv.'+book.levels[k],x,482,12,c)
}else{
bevel(x-8,409,16,16,4,'#8ca5b3');bevel(x-5,412,10,11,2,'#273a50')
bevel(x-11,417,22,16,2,'#8ca5b3');rect(x-1,422,3,6,'#21334b')
captionAt('等待收藏',x,471,13,dimUI)
}
bind(x-51,389,102,105,()=>{
if(!has)return notifyHub('收集更多武器即可展示')
chooseItem('gun',k,next=>{
const other=f.guns.indexOf(next)
if(other>=0)f.guns[other]=k
f.guns[i]=next;saveGame()
},'陈列位 0'+(i+1),true)
},'换展品')
}
;[['竞速',book.plays],['冠军',book.wins],['讨伐',book.hunts],['纪念章',(allAccess?9:(book.medals?.length||0))+'/9']].forEach(([s,n],j)=>{
const x=57+82*j,c=j===1?'#ab432c':'#333548'
const icons=[['########','##..##..','#.##..##','##..##..','#.##..##','#.......','#.......'],['.######.','########','#.####.#','.######.','...##...','...##...','..####..'],['#......#','##....##','.##..##.','..####..','...##...','.##..##.','#......#'],['###..###','.##..##.','..####..','.######.','.##..##.','.######.','..####..']]
icons[j].forEach((row,v)=>{for(let u=0;u<8;u++)if(row[u]==='#')rect(x-8+u*2,526+v*2,2,2,c)})
sheetType(s,x,553,13,'#734637')
sheetType(n,x,579,String(n).length>5?14:21,c)
})
btn(16,634,101,51,'收藏室',()=>transition(()=>{cabinet=1;compareWith=-1;shelf=-1;showPage('garage')}))
btn(125,634,107,51,'好友',()=>transition(()=>{contactPage=0;contactFilter='';showPage('friends')}))
btn(241,634,103,51,'战绩册',()=>transition(()=>showPage('records')),true)
}
let contactPage=0,contactFilter=''
function cleanNick(v){
if(typeof v!=='string')return ''
const s=v.trim()
return /^[\u3400-\u9fffA-Za-z0-9_·\- ]{1,8}$/u.test(s)?s:''
}
function newPlate(){
const v=new Uint32Array(3)
if(globalThis.crypto?.getRandomValues)globalThis.crypto.getRandomValues(v)
else for(let j=0;j<v.length;j++)v[j]=floor(Math.random()*4294967296)
return String(1000+v[0]%9000)+String(v[1]%10000).padStart(4,'0')+String(v[2]%10000).padStart(4,'0')
}
function readContacts(items,no){
const rows=[]
if(Array.isArray(items))for(const c of items){
if(rows.length===100)break
const nick=cleanNick(c?.nick)
if(nick&&/^[1-9]\d{11}$/.test(c.no)&&String(c.no)!==no&&!rows.some(m=>m.no===String(c.no)))rows.push({nick,no:String(c.no)})
}
return rows
}
function addCard(raw){
const m=typeof raw==='string'&&/^([^#]+)#([1-9]\d{11})$/.exec(raw.trim())
if(!m||!cleanNick(m[1]))return notifyHub('请粘贴 昵称#12位编号')
const [,name,no]=m,d=book.driver,nick=cleanNick(name)
if(d.no===no)return notifyHub('这是自己的名片')
const row=d.cards.find(c=>c.no===no)
if(row)row.nick=nick
else if(d.cards.length>=100)return notifyHub('名片夹已满')
else d.cards.unshift({nick,no})
contactFilter='';contactPage=0;saveGame();notifyHub(row?'已更新本机名片':'已存入本机名片夹')
}
function editDriver(){
const d=book.driver
if(!deviceIO.ask)return notifyHub('当前平台未接入输入框')
const s=deviceIO.ask('修改车手名 · 1 至 8 个字',d.nick)
if(s==null)return
const nick=cleanNick(s)
if(!nick)return notifyHub('请用 1–8 个汉字、字母或数字')
d.nick=nick;saveGame()
}
function friendPage(){
pageTop('好友','本机名片',()=>transition(()=>showPage('driver')))
const d=book.driver
pad(16,88,328,111,'#1b2a42','#566f89')
carPic(d.car,68,153,.85,2.31)
captionAt(d.nick,117,116,[...d.nick].length>7?16:18,ivoryMenu,'left')
captionAt('ID  '+d.no,117,142,14,skyUI,'left')
captionAt(nicknames[d.name],117,172,13,dimUI,'left')
bind(20,90,220,107,editDriver,'改名')
btn(260,102,73,34,'改名',editDriver)
btn(247,151,86,33,'复制',()=>deviceIO.copy?.(d.nick+'#'+d.no))
btn(16,218,158,41,'收录名片',()=>addCard(deviceIO.ask?.('粘贴朋友的名片 · 昵称#编号','')),true)
btn(185,218,159,41,contactFilter?'清除搜索':'搜索名片',()=>{
contactPage=0;contactFilter=contactFilter?'':(deviceIO.ask?.('按昵称或编号查本机名片','')||'').trim().slice(0,22)
})
const rows=d.cards.filter(c=>(c.nick+'#'+c.no).toLowerCase().includes(contactFilter.toLowerCase()))
captionAt('本机名片夹   /   '+rows.length,17,292,15,dimUI,'left')
rows.slice(contactPage*5,contactPage*5+5).forEach((c,j)=>{
const y=316+54*j
pad(16,y,328,43,'#1b293d','#455a73')
captionAt(c.nick,30,y+22,14,ivoryMenu,'left');captionAt(c.no,265,y+22,13,skyUI,'right')
bind(279,y,64,45,async()=>{if(await deviceIO.confirm('从本机移除 '+c.nick+' 的名片？')){d.cards=d.cards.filter(r=>r.no!==c.no);contactPage=0;saveGame()}},'移除')
captionAt('移除',312,y+22,12,dimUI)
})
if(!rows.length){
for(let u of [-1,1]){
const x=180+u*23
g.save();g.translate(x,399);g.rotate(.11*u)
pad(-36,-23,72,46,'#1c2e49',u<0?'#a08045':'#45708c')
ellipse(-17,-5,6,6,u<0?goldUI:skyUI);bevel(-26,3,18,9,3,steel)
for(let i=0;i<3;i++)rect(-3,-8+i*7,i===2?17:26,3,'#5b7693')
g.restore()
}
captionAt(contactFilter?'本机没有匹配的名片':'交换名片，记住常玩的车友',180,465,16,ivoryMenu)
captionAt('点复制分享自己的名片，收到后点收录',180,498,13,dimUI)
}
if(rows.length>5){
if(contactPage)btn(17,593,96,34,'上一页',()=>contactPage--)
if(rows.length>(contactPage+1)*5)btn(245,593,96,34,'下一页',()=>contactPage++)
captionAt((contactPage+1)+' / '+Math.ceil(rows.length/5),180,611,14,ivoryMenu)
}
captionAt('名片仅保存在本机，尚未连接在线好友服务',180,697,13,dimUI)
}
function pitVehicle(id){
const a=round(2.3*18)/18,co=cos(a),si=sin(a)
const P=(u,v,h=0)=>[round(180+1.87*(u*co-v*si)),round(238+1.87*.73*(u*si+v*co))+h]
const slab=(i,j,k,l,c,h=0)=>shape([P(i,j,h),P(k,j,h),P(k,l,h),P(i,l,h)],c)
const rail=(i,j,k,l,c,w=1)=>seg(...P(i,j),...P(k,l),c,w)
slab(-31,-36,31,35,'#10112273',5)
for(let h=5;h>=0;h--)shape([P(-30,-36,h),P(21,-36,h),P(30,-27,h),P(30,34,h),P(-30,34,h)],h===0?'#9ba3a1':h===4?'#34394b':'#141a2a')
shape([P(-29,-35),P(21,-35),P(29,-27),P(29,33),P(-29,33)],'#384155')
shape([P(-28,-33),P(21,-33),P(28,-26),P(28,32),P(-28,32)],'#545969')
for(const d of [-1,1]){
slab(11*d,-29,27*d,32,'#242c40')
slab(12*d,-29,26*d,32,'#424b59')
for(let n=-27;n<=30;n+=4)rail(d*13,n,d*25,n,'#212d3d')
rail(28*d,-27,28*d,32,'#b1bbc4')
for(let j=0;j<3;j++)rail(d*28,19+j*5,d*26,21+j*5,'#f5bc55',2)
}
for(const v of [-19,22]){
seg(...P(30,v-3,3),...P(30,v+3,3),'#8f4c30',3)
seg(...P(30,v-3,2),...P(30,v+3,2),'#fec45e',1)
}
rail(29,-27,29,32,'#ccd7cf');rail(21,-35,-29,-35,'#dae2cf');rail(21,-35,29,-27,'#eddaba')
for(let i=0;i<4;i++){
const x=27-i*2,y=32-i*2
shape([P(-x+9,-y),P(x-9,-y),P(x,-y+10),P(x,y-7),P(x-10,y),P(-x+10,y),P(-x,y-7),P(-x,-y+10)],'#090e233c')
}
const wheels=id===3?[[0,-29,13,7],[-21,19,7,7],[21,19,7,7]]:
id===4?[[-21,0,7,26],[21,0,7,26]]:[[-19,-20,6,6],[19,-20,6,6],[-20,19,7,7],[20,19,7,7]]
for(const [x,y,w,l] of wheels){
for(let i=2;i>=0;i--)slab(x-w-i,y-l-i,x+w+i,y+l+i,i?'#0a0c2555':'#080d1bed',1)
}
carPic(id,180,238,1.87,2.3,0,false,0,0,false)
}
let casing=null,chainStep=0,transfer=[],trayReady=Infinity
const ease=t=>{t=max(0,min(1,t));return t*t*(3-2*t)}
function prepareTransfer(){
casing=null;chainStep=0
trayReady=coverOpen+1110
transfer=pair.map((pose,i)=>{
const floorY=point(pose.p)[1],frames=[],impacts=[]
let height=i?66:61,velocity=0
const step=1/240
for(let k=0;k<=160;k++){
frames.push(height)
velocity-=1870*step;height+=velocity*step
if(height<=0){
if(velocity< -75)impacts.push(k)
height=0;velocity*=-.38
if(velocity<32)velocity=0
}
}
return {floorY,start:470+i*44,frames,impacts}
})
}
function chainDrive(progress){
const run=progress*181
for(let x of [19,341]){
bevel(x-8,518,16,139,5,'#10141d')
rect(x-5,520,10,126,'#364258')
for(let i=0;i<11;i++){
const y=522+i*11+run%11
bevel(x-5,y,10,10,2,'#0f1523')
rect(x-4,y,8,8,i%2?'#909da6':'#758192')
rect(x-3,y+1,6,2,'#ecdfc3')
rect(x-2,y+3,4,4,'#283142')
rect(x-1,y+3,2,2,'#c8c4b9')
}
gear(x,643,14,run/13*(x<180?-1:1))
}
}
function retractCover(ms){
if(!casing){
casing=deviceIO.surface();casing.width=360;casing.height=144
const previous=g;g=context2D(casing);g.translate(0,-518)
cover(true);g=previous
}
const p=ease((ms-65)/550),run=p*176
if(p<1){
const bend=d=>d<=123?d:123+19*sin(min(PI/2,(d-123)/19))
g.save();g.imageSmoothingEnabled=false
for(let i=0;i<12;i++){
const d=i*12+run,top=round(bend(d))+518,h=round(bend(d+12))+518-top
if(h<1)continue
g.drawImage(casing,9,i*12,342,12,9,top,342,h)
rect(14,top,332,1,'#070912ac')
rect(14,top+1,332,1,'#b6d1eb35')
if(h<12)rect(12,top,336,h,'#060a165e')
}
if(run<125)rect(20,518+run,320,3,'#b7bbc6')
g.restore()
if(floor(run/17)>chainStep){
chainStep=floor(run/17)
play(165+chainStep*10,52,.06,.047,'triangle')
if(chainStep%2)scatter(chainStep%4===1?24:336,644,4)
}
}else if(chainStep<11){
chainStep=11;play(125,41,.16,.08,'triangle');reaction=max(reaction,.36)
}
if(ms<695){
g.save();g.globalAlpha=1-ease((ms-540)/155)
chainDrive(p);g.restore()
}
}
function transferDice(ms){
for(let i=0;i<2;i++){
const {floorY,start,frames,impacts}=transfer[i],pose=pair[i]
const t=ease((ms-15)/355),f=max(0,min(frames.length-1,floor((ms-start)*.24)))
const v=frames[f],targetX=point(pose.p)[0],x0=i?199:103
let x=x0+(targetX-x0)*(t*.8+ease((ms-start)/285)*.2)
let y=589+(floorY-v-589)*t
if(ms>=start){
ellipse(x+1,floorY+9,17,10,v>12?'#05061960':'#050619ae')
while(impacts.length&&impacts[0]<=f){
let k=impacts.shift()
play(i?338:270,85,.075,k<75?.084:.033,'triangle')
if(k<75){scatter(x,floorY+10,6);reaction=max(reaction,.24);buzz(7)}
}
}
const size=2.20-1.235*t
const open=ease((ms-start+60)/130)
if(open<1){
for(let d of [-1,1]){
const u=x+d*(size*14.5+5+open*21)
rect(u-4,y-13,8,26,'#0a101d');rect(u-3,y-12,6,23,'#707f96')
rect(u-3,y-12,6,5,'#ded8be');rect(u-2,y+6,4,4,'#f5a841')
seg(u-2,y-10,u-2,522,'#434d61',3)
screw(u,y)
}
}
const tilt=(i?1:-1)*min(1,v/36)*sin(f*.055)*.27
const b={p:[0,0,0],R:rollerPose(i,now).R.map(a=>rot(rot(a,X,.24*(1-t)+tilt),Z,(i?-.18:.18)*t))}
g.save();g.translate(x,y);g.scale(size,size);g.translate(-table.cx,-table.cy)
const faces=b.R.map((a,j)=>({j,n:dot(a,[0,-.395,.919])>0?a:mul(a,-1)}))
faces.sort((a,b)=>dot(sub(a.n,b.n),[0,-.395,.919]))
for(let a of faces)face(b,i,a.j,a.n,localDuo?i:null)
g.restore()
}
}
const black='#090e1d',steel='#56617a',highlight='#c5cdd2',amber='#ffb329'
function plate(x,y,w,h,r,top,body){
bevel(x-1,y-1,w+2,h+4,r,black);bevel(x,y,w,h,r,top);bevel(x,y+2,w,h-2,r,body)
}
function machinery(rotor,pressure,tier,accent,crank,part=0){
const armed=tier>0,high=pressure>.85
const rings=(x,y,list)=>{for(let [r,c] of list)ellipse(x,y,r,r,c)}
const shine='#fff9dd',tin='#49546a',red='#d5362c',brass='#efad49',steel='#9eacbd'
if(part!==1){g.save();g.translate(242,-64)
rings(32,577,[[31,black],[29,tin],[27,armed?accent:steel],[23,black],[21,'#1d2330']])
for(let j=0;j<9;j++){
let a=j*PI*2/9+rotor,pt=(r,t)=>[round(32+r*cos(a+t)),round(577+r*sin(a+t))]
shape([pt(4,-.08),pt(12,.03),pt(20,.43),pt(19,.93),pt(12,.61),pt(4,.39)],cos(a)>.1?'#677787':'#343f50')
shape([pt(4,-.08),pt(13,.02),pt(20,.4),pt(19,.65),pt(12,.28)],cos(a)>.1?shine:'#a8b6be')
}
rings(32,577,[[7,black],[5,steel],[3,shine],[2,tin]])
for(let [x,y]of [[14,559],[50,595],[14,595],[50,559]])screw(x,y)
g.restore();g.save();g.translate(296,-112)
rings(32,626,[[22,black],[20,steel],[18,tin],[16,'#f5efde']])
for(let j=0;j<=10;j++){
let a=PI*(.8+j*.14)
seg(31+10*cos(a),625+10*sin(a),31+14*cos(a),625+14*sin(a),j>=8?red:dark,2)
}
let angle=PI*(.8+pressure*1.4)
seg(31,625,31+13*cos(angle),625+13*sin(angle),red,2)
ellipse(32,626,3,3,black)
g.restore()}
if(part===2)return
g.save();g.translate(-297,47)
const dx=11*sin(crank),dy=-11*cos(crank),wrist=612+dy-Math.sqrt(35*35-dx*dx)
rect(305,540,46,61,black)
for(let i=0;i<10;i++){
rect(304,541+i*5,48,4,tin);rect(305,541+i*5,46,2,i<2*tier?accent:steel);rect(306,541+i*5,7,2,shine)
}
rect(313,539,30,63,'#121520')
bevel(305,523,46,18,4,'#782330');bevel(306,523,44,14,3,red)
for(let i=0;i<3;i++)rect(318,525+i*4,20,2,'#ff8750')
screw(311,531);screw(345,531)
rings(328,612,[[25,black],[23,tin],[20,steel],[18,black]])
if(crank%(4*PI)<1.85){
rect(315,541,26,wrist-550,high?'#ffdf72':'#f87629');rect(317,541,22,7,shine)
}
ellipse(328-dx*.67,612-dy*.67,10,10,tin)
for(let [w,c] of [[10,black],[8,'#393f50'],[5,steel],[2,shine]])seg(328+dx-w/2,612+dy-w/2,328-w/2,wrist-w/2,c,w)
rings(328+dx,612+dy,[[8,black],[6,steel],[4,tin],[2,shine]])
rect(315,wrist-10,26,20,tin);rect(316,wrist-10,20,18,steel);rect(318,wrist-10,6,18,shine)
for(let i of [-8,-5])rect(315,wrist+i,26,2,dark)
rect(315,wrist-10,26,2,shine);screw(328,wrist+3)
for(let x of [308,348])screw(x,638)
g.restore()
}
let deckBase
function drawBase(){
deckBase=deviceIO.surface();deckBase.width=360;deckBase.height=246
let ctx=g;g=context2D(deckBase)
rect(0,0,360,246,black)
plate(2,1,356,241,10,'#a6b3c3','#384356')
bevel(6,7,348,228,7,'#212d40')
plate(9,7,342,28,4,'#667288','#0e1523')
for(let i=0;i<6;i++)for(let d of [-1,1]){
const x=180+d*(117+i*7)
seg(x-3,24,x+2,15,'#a7732f',4)
}
plate(12,39,336,193,9,'#7d899c','#111929')
plate(49,38,262,185,7,'#7d899a','#343f54')
bevel(53,41,254,177,6,black)
bevel(58,48,244,163,6,'#192335')
for(let i=0;i<40;i++)for(let j=0;j<24;j++){
let x=61+i*6+(j%2)*2,y=51+j*6
rect(x,y,3,3,'#101726');rect(x,y+3,3,1,'#233043')
}
for(let i=0;i<9;i++)for(let d of [-1,1]){
let x=180+108*d
rect(x,73+i*10,i%4?3:7,1,'#435269')
}
for(let d of [-1,1]){
const x=180+d*149
for(let i=0;i<8;i++){
const u=x-20+i*5
seg(u,232,u+5,221,'#0a101c',3)
seg(u+1,232,u+6,221,'#526078')
}
}
plate(58,206,244,28,5,'#5f6c80','#111827')
for(let j=0;j<5;j++)rect(73,210+j*4,214,2,'#384459')
g=ctx
}
const drumFrames=[]
function toothDrum(a,deep){
const pitch=2*PI/rack.teeth,k=((round(a*32/pitch)%32)+32)%32,key=deep*32+k
if(drumFrames[key])return drumFrames[key]
const c=deviceIO.surface();c.width=25;c.height=38
const prev=g;g=context2D(c)
const colors=deep?['#0d1420','#151f2c','#1c293a','#263446','#303f52','#3d4f62','#536678']:
['#111a28','#192534','#243143','#303e51','#3c4d61','#4b5e73','#63768a']
const r=deep?16:18
bevel(0,18-r,24,r*2+2,4,colors[0]);bevel(1,19-r,22,r*2,3,colors[2])
for(let y=-r+1;y<r;y++){
const angle=Math.asin(-y/r),rel=(angle-k*pitch/32+4*pitch)%pitch/pitch
const ridge=rel<.56,edge=rel>.44&&ridge,direct=Math.cos(angle-.34)
let shade=ridge?(direct>.91?4:direct>.6?3:2):rel<.77?1:0
if(edge)shade+=direct>.7?2:1
const u=19+y,inset=Math.abs(y)>r-3?2:0
rect(2+inset,u,20-2*inset,1,colors[shade])
rect(2+inset,u,2,1,colors[min(6,shade+1)])
rect(19-inset,u,3,1,colors[max(0,shade-1)])
if(ridge&&!inset)rect(1,u,1,1,colors[3])
if(ridge){
rect(4+inset,u,2,1,colors[min(6,shade+1)])
rect(16-inset,u,3,1,colors[max(0,shade-1)])
}
if(Math.abs(y)>r*.72)rect(2+inset,u,20-2*inset,1,'#050b184f')
}
rect(22,11,1,16,colors[3])
g=prev;drumFrames[key]=c;return c
}
function bearingSparks(s){
if(reduceMotion||s.stress<.32)return
const drive=limit((s.stress-.32)*1.6,0,1)
const cycle=(s.clock??field.elapsed)*4.3,index=floor(cycle),age=(cycle-index)*.233
if((index*7%11)/11>drive||age>.202)return
const row=index*3%4,col=1+index*11%6,q=spindle(row,col)
const x=q.x+11,y=q.y-6,d=index%2?1:-1
for(let i=0;i<3;i++){
const t=age-.014*i
if(t<0||t>.17-i*.013)continue
const vx=(i===1?-58:76+32*i)*d,vy=-82-i*40
const px=x+vx*t,py=y+vy*t+465*t*t
seg(px,py,px-vx*.021,py-(vy+930*t)*.021,t<.09?'#fff0c4':'#fca669')
if(t<.06)rect(px,py,1,1,'#ffffec')
}
}
function drawRack(s,drive=engine){
g.save();g.beginPath();g.rect(62,548,172,151);g.clip()
g.translate(0,reduceMotion?0:rackVibration(min(s.rpm,s.shaft),s.spin))
for(let row=0;row<4;row++){
const y=spindle(row,0).y
rect(59,y-4,181,8,'#29384b');rect(59,y-3,181,1,'#627084')
for(let col=0;col<8;col++){
const q=spindle(row,col)
g.drawImage(toothDrum(s.spin+q.phase,q.deep),q.x-12,q.y-19)
if(!reduceMotion&&s.stress>.15){
const a=s.spin+q.phase
const glint=cos(a*1.4+row*2+col*1.32)
if(glint>.38){
g.globalAlpha=min(.66,s.stress*(glint-.38))
const ridge=(a+.4)%(PI/3)-.52
rect(q.x-7,q.y-6-12*ridge,7,1,'#e2f4fc')
g.globalAlpha=1
}
}
}
}
bearingSparks(s)
g.restore()
for(let j=0;j<6;j++){
const shadow=['#040810a0','#04081075','#04081055','#04081038','#04081022','#04081011'][j]
rect(62+j*2,548,2,151,shadow);rect(232-j*2,548,2,151,shadow)
rect(62,548+j*2,172,2,shadow);rect(62,697-j*2,172,2,shadow)
}
const y0=scanY-scanHalf,h=scanHalf*2
rect(62,y0,172,h,'#1615179e')
rect(62,y0,172,h,'#e192232e')
for(let y of [y0,y0+h-1])rect(62,y,172,1,'#be8543')
for(const [i,b] of drive.bodies.entries())if(b.stamp&&(b.ghost?s.mod.age:s.age[i])<.14){
const x=round(limit(b.stamp.x,84,212))
rect(x-22,y0,44,h,b.ghost?'#77eaff75':'#ffb63e3a')
for(let y of [y0,y0+h-2])rect(x-20,y,40,2,'#ffe1a2')
}
for(const d of [-1,1]){
const x=148+86*d
bevel(x-5,y0-3,10,h+6,3,'#110f13')
rect(x-3,y0,6,h,'#ce7421');rect(x-2,y0+3,4,h-6,'#ffbd54')
for(let y of [y0,y0+h-2])rect(x-(d>0?16:0),y,16,2,'#ffd281')
}
}
const dieColor=['#eceee8','#fc5943','#51b4df']
const font={
'0':'75557','1':'26227','2':'71747','3':'71717','4':'55711','5':'74717','6':'74757','7':'71111','8':'75757','9':'75717',
P:'75744',W:'55577',R:'75765',G:'74657',A:'25755',S:'74717','+':'02720','-':'00700'
}
function pixelType(str,x,y,w,h,c){
for(let ch of String(str)){
const rows=font[ch]
if(rows)for(let j=0;j<5;j++)for(let k=0;k<3;k++)if(rows[j]&(4>>k))rect(x+k*w,y+j*h,w,h,c)
x+=4*w
}
}
function readout(s){
plate(8,481,230,54,6,'#8895a5','#3e495d')
bevel(12,485,222,46,4,'#060c17')
rect(15,486,216,2,'#1b2739')
for(let i=0;i<3;i++){
const locked=s.mod.phase==='lock'
const x=17+i*39,hot=locked||s.age[i]<.19,face=locked?s.mod.digit:s.faces[i],accent=dieColor[i]
bevel(x-1,492,36,33,3,hot?'#50301d':'#141e2c')
bevel(x+1,502,11,11,2,accent)
for(let d of [[2,2],[7,2],[4,4],[2,7],[7,7]])rect(x+1+d[0],502+d[1],2,2,i?'#fff8dd':black)
const pop=hot&&!reduceMotion&&s.age[i]<.12
pixelType(face||'-',x+(pop?15:17),pop?494:496,pop?6:5,pop?6:5,hot?'#ffce54':accent)
rect(x+1,526,31,2,s.available[i]?accent:'#354055')
if(face===6&&!locked)rect(x+1,526,31*max(0,1-s.age[i]/sixLife),2,'#96eaff')
}
rect(134,491,1,37,'#394458')
const m=s.mod
if(m.phase!=='off'&&m.phase!=='close'){
const rolling=m.phase==='roll',ice='#83efff'
for(let j=0;j<20;j++)rect(141+j*4.3,492,3,5,j<m.points?(j===5||j===13||j===19?golden:ice):j===5||j===13||j===19?'#b68244':'#253447')
bevel(141,502,22,22,3,ice)
bevel(143,504,18,18,2,'#154262')
pixelType(m.last||'-',148,506,3,3,m.age<.2?'#ffffff':ice)
pixelType(String(m.points).padStart(2,'0'),168,502,4,4,m.change>0?'#ffe594':ice)
const goal=m.ultimate?[6,14,20,20][m.level]:m.level?14:6
seg(199,521,203,509,'#859eaf')
pixelType(String(goal).padStart(2,'0'),207,511,3,2,goal<=m.points?golden:'#d8e4e9')
rect(141,526,86,2,'#1c3446')
rect(141,526,86*(rolling?1-m.ticks/(m.seconds*tickRate):m.phase==='lock'?1:0),2,ice)
return
}
pixelType('PWR',140,491,1,1,'#ffd081')
for(let j=0;j<14;j++)rect(155+j*5,491,4,5,j/14<s.pressure?j>10?'#ff5129':amber:'#352c24')
const count=String(s.total).padStart(5,'0')
for(let i=0;i<5;i++)pixelType(count[i],143+i*17,501,4,5,(i<4&&!Number(count.slice(0,i+1)))?'#75512a':s.flash>.67?'#fff2b0':'#ffb52f')
}
function gasPedal(h){
const depth=round(h.pedal*16),top=555+depth,off=round(depth*.25)
plate(246,543,105,164,9,'#838e9e','#303b4c')
bevel(250,547,97,155,8,'#090e1a')
rect(278,551,41,144,'#1b2435')
for(let j=0;j<8;j++)rect(281,556+j*17,36,7,'#0b1019')
for(const x of [260,337]){
rect(x-3,558,7,134,'#293448')
for(let i=0;i<14;i++){
const lit=i<(h.bank?14:14*h.pedal)
rect(x-2,680-i*9,5,7,lit?(h.bank?'#ffbe48':i>=11?'#ff532e':'#ff9b2e'):'#111927')
if(lit)rect(x-2,680-i*9,5,2,'#ffdd95')
}
}
const x=267+off,w=64-2*off
bevel(x-1,top+4,w+2,696-top,7,'#080b13')
bevel(x,top+4,w,693-top,6,'#505a6d')
for(let j=0;j<3;j++)rect(x+7,top+1+4*j,w-14,2,'#202634')
bevel(x,top,w,685-top,6,h.gas?'#c9cdd2':'#fff8e6')
bevel(x,top+3,w,682-top,5,h.gas?'#838b98':'#b4bdc9')
rect(x+2,top+8,2,669-top,h.gas?'#c9cdd2':'#fff8e6')
bevel(x+6,top+6,w-12,673-top,4,'#3b4351')
bevel(x+7,top+7,w-14,670-top,4,'#181f2d')
for(let j=0;j<6;j++){
const y=top+13+round(j*(635-top)/5)
for(let d of [-1,1]){
seg(297,y+3,297+d*(18-off),y,'#060b12',5)
seg(297,y+2,297+d*(18-off),y-1,'#697689',3)
seg(297,y+3,297+d*(18-off),y,'#404b5d',3)
}
}
bevel(278,648,42,23,3,h.gas?'#f14526':'#982834')
pixelType('GAS',283,652,3,3,'#fff5d9')
plate(272,686,54,9,3,'#c1c7d1','#616a7b')
for(let x of [276,318])rect(x,688,3,7,'#292e42')
}
function runningDeck(visible){
const s=engine.state,h=field.hero,accent=s.stress>.3?'#8ee9ff':s.combo>=5?'#ff6731':'#ffb73f'
rect(0,474,360,246,black)
plate(2,475,356,241,10,'#a6b3c3','#374254')
bevel(6,480,348,228,7,'#192333')
readout(s)
plate(7,542,46,165,6,'#747f92','#0b111d')
for(let i=0;i<4;i++)rect(12,550+i*4,36,2,'#404d61')
rect(17,694,29,4,h.bank?'#ffbf50':h.punch?'#ff6032':'#485266')
raceChamber(s,engine)
plate(245,481,106,54,7,'#7c8c9f','#283244')
for(let j=0;j<8;j++)rect(249,488+j*5,96,2,black)
machinery(s.rotor,s.pressure,min(5,floor(s.combo/3)),accent,s.crank)
gasPedal(h)
if(visible){
const m=s.mod
for(let i=0;i<3;i++)engine.bodies[i].glow=.21-s.age[i]
const pair=s.faces.filter(v=>v===6).length===2
if((pair&&m.phase==='off')||s.stress>.1){
const pulse=reduceMotion?.75:(.52+.35*sin(now*14))
for(let d of [-1,1])for(let i=0;i<12;i++){
g.globalAlpha=pair&&m.phase==='off'?pulse:limit(s.stress*(.56+.43*cos(i*.68+(reduceMotion?0:now*7))),0,1)
rect(147+7*d*i,542,5,2,'#a3f5ff')
rect(147+7*d*i,704,5,2,'#70e2ff')
}
g.globalAlpha=1
}
if(m.phase==='roll'){
const ghost=engine.bodies[3]
ghost.ultimate=m.ultimate;ghost.glow=.18-m.age
ghost.zoom=reduceMotion?1:min(1,.23+m.ticks/25)
}
dice(engine.bodies)
if(m.phase==="roll"&&m.kit===3&&m.ultimate)showWindDie(engine.bodies[3])
if(m.phase==='lock'&&!reduceMotion){
const pulse=1-m.ticks/72
g.save();g.globalAlpha=pulse*pulse
rect(16,490,115,39,'#cef9ffbf');rect(62,548,172,151,m.ultimate?'#8bedff55':'#8bedff27');g.restore()
}
}
}
function deck(){
const s=starter
if(s.phase==='race'||s.phase==='open'&&s.openTime>=coverOpen)runningDeck(s.phase==='race')
else{if(!deckBase)drawBase();g.drawImage(deckBase,0,474)}
if(s.phase!=='race')showStarter()
for(let f of sparks){
const u=f.life/.3
seg(f.x,f.y,f.x-f.dx*.023,f.y-f.dy*.023,u>.52?'#fff1ad':'#fb952a',u>.68?2:1)
}
}
function raceChamber(s,drive){
plate(57,542,182,165,8,'#8994a5','#343e50')
bevel(60,545,176,157,6,black)
drawRack(s,drive)
}
function lightHardware(sprite,m,x,y,player){
const {marks,enginePort}=sprite
const stage=Math.ceil(m.mesh/2)
const wave=reduceMotion?0:m.settle/.39
const hit=reduceMotion?0:m.arrived/.42
const charge=m.ultimate&&m.fire&&!reduceMotion
if(!hit&&!wave&&!m.held&&!charge)return
g.save()
const accent=player?'#97f5ff':'#a2dfed'
for(let i=0;i<marks.length;i+=4){
const dx=marks[i],dy=marks[i+1],part=marks[i+2],rim=marks[i+3]
const pulse=part===stage?wave:0
const front=(1-hit)*74-12
const distance=Math.abs(dx)+Math.abs(dy-enginePort[1])
const flow=hit?max(0,1-Math.abs(front-distance)/12):0
const glow=max(pulse,flow,charge&&rim?.48*max(0,cos(dy*.13-now*8)):0)
if(!glow&&(!m.held||!rim||part!==stage))continue
g.globalAlpha=glow?(rim?.97:.55)*glow*(player?1:.6):.35
rect(x+dx,y+dy,1,1,rim?'#f5ffff':accent)
}
g.restore()
}
function cubic(a,b,c,d,t){
const u=1-t
return u*u*u*a+3*u*u*t*b+3*u*t*t*c+t*t*t*d
}
function conduit(t,side){
const d=t*501
if(d<156)return [180+side*d,711]
if(d<181){const a=(d-156)*.062832;return [180+side*(156+16*sin(a)),695+16*cos(a)]}
if(d<380)return [180+side*172,695-(d-181)]
if(d<405){const a=(d-380)*.062832;return [180+side*(156+16*cos(a)),496-16*sin(a)]}
const v=(d-405)/96
return [180+side*(156*(1-v)),480-5*v*v]
}
function flight(t,x,y){
const side=.9+.1*sin(x*.033)
return [cubic(180,180+side*81,x-side*49,x,t),cubic(475,418,y+49,y,t)]
}
function pearl(x,y,r){
const px=round(x),py=round(y),rad=max(1,round(r))
ellipse(px,py,rad+5,rad+5,'#68e4ff20')
ellipse(px,py,rad+2,rad+2,'#54d9ff57')
ellipse(px,py,rad,rad,'#70e7ff')
ellipse(px-1,py-1,max(1,rad-2),max(1,rad-2),'#eaffff')
rect(px-2,py-2,2,2,'#ffffff')
}
function drawTransfer(m,socket,shift){
if(reduceMotion)return
const [x,y]=[socket[0],socket[1]+shift]
if(m.phase==='return'){
const t=m.ticks/returnTicks
if(t<.16){
const u=t/.16
const px=cubic(m.from[0],m.from[0]-19,168,180,u),py=cubic(m.from[1],m.from[1]+13,705,711,u)
const w=12-7*u
g.save();g.translate(round(px),round(py));g.rotate(u*1.57)
bevel(-w,-w,w*2,w*2,2+u*2,'#a1fcff')
bevel(-w+2,-w+2,w*2-4,w*2-4,2,'#249dc6')
g.restore();pearl(px,py,2+u*3)
}
if(t>=.16&&t<.73){
const u=(t-.16)/.425
for(const side of [-1,1]){
for(let j=56;j>=0;j--){
const v=u-j/206
if(v<0||v>1)continue
const [a,b]=conduit(v,side)
rect(a-2,b-2,5,5,j<6?'#d2ffff':j<18?'#59dcff':j<34?'#3f96ba':'#23577c')
}
if(u<1)pearl(...conduit(u,side),3)
}
}
if(t>=.585){
const u=(t-.585)/.415
const tail=.29*min(1,(1-u)*5),r=(m.ultimate?6:4)+2*sin(u*PI)
for(let j=26;j>0;j--){
const f=j/26,q=u-f*tail
if(q<0)continue
const [a,b]=flight(q,x,y)
const width=round((1-f)**1.8*r)
ellipse(a,b,width,width,j<17?'#5de5ff':'#62dcffc4')
if(width>=2)ellipse(a,b,width-2,width-2,'#d6fcff')
}
const [a,b]=flight(u,x,y)
pearl(a,b,r)
for(let j=1;j<=3;j++)if(u>.24&&u<.93){
const [p,q]=flight(max(0,u-.065*j),x,y)
rect(p+(j%2?1:-1)*(6+4*j)*sin(PI*u),q,2,2,'#bdfbff')
}
}
}
if(m.arrived>0){
const t=1-m.arrived/.42
g.save();g.globalAlpha=1-t
if(t<.34)pearl(x,y,6*(1-t*2.4))
for(let j=0;j<10;j++){
const a=j*PI/5,d=6+24*(1-(1-t)**3),l=d+2+5*(1-t)
seg(x+cos(a)*d,y+sin(a)*d*.68,x+cos(a)*l,y+sin(a)*l*.68,j%2?'#c8fcff':'#6cdeff',2)
}
g.restore()
}
}
const crete=(()=>{
const ink='#19172b',night='#332139',shade='#53263b',wine='#8a3038',red='#d13c32',fire='#ff6733',sun='#ffca46',ivory='#fff3c4',cream='#ffdf89',ochre='#cb6827',edge='#884029',blue='#20538b',sea='#2580b4',aqua='#74def0',navy='#1a2f55'
const abs=Math.abs
function bake(w,h,x,y,fn){
let c
return (u,v,flip=1)=>{
if(!c){
const save=g,s=deviceIO.surface();s.width=w;s.height=h;g=context2D(s)
try{g.translate(x,y);fn();c=s}finally{g=save}
}
if(flip===1)g.drawImage(rankSprite(c),round(u)-x,round(v)-y);else{g.save();g.translate(round(u),round(v));g.scale(-1,1);g.drawImage(rankSprite(c),-x,-y);g.restore()}}
}
function p(c,...a){
let lo=2000,hi=-2000
for(let i=1;i<a.length;i+=2){lo=min(lo,a[i]);hi=max(hi,a[i])}
for(let y=lo;y<hi;y++){
const row=[]
for(let i=0,j=a.length-2;i<a.length;j=i,i+=2){
if((a[i+1]>y)!==(a[j+1]>y))row.push(round(a[i]+(y+.5-a[i+1])*(a[j]-a[i])/(a[j+1]-a[i+1])))
}
row.sort((a,b)=>a-b)
for(let i=1;i<row.length;i+=2)rect(row[i-1],y,row[i]-row[i-1],1,c)
}
}
function both(fn){g.save();fn();g.scale(-1,1);fn();g.restore()}
function gem(x,y,r,c,h){p(ink,x,y-r-2,x+r+2,y,x,y+r+2,x-r-2,y);p(c,x,y-r,x+r,y,x,y+r,x-r,y);p(h,x,y-r,x,y,x-r,y);rect(x-1,y-r+1,2,2,'#fff9e6')}
function ring(x,y,r,metal){
const [a,b,c]=metal?[edge,sun,ivory]:[navy,blue,aqua]
ellipse(x,y,r,r,ink);ellipse(x,y,r-2,r-2,a);ellipse(x,y-1,r-3,r-3,b);rect(x-r+4,y-r+4,4,2,c)
}
const steel='#53617a',slate='#29334d',silver='#a6baca'
const tyre=bake(32,50,16,25,()=>{
bevel(-15,-24,30,48,7,ink);bevel(-12,-22,24,41,5,slate)
rect(-10,-19,3,31,steel);rect(7,-19,3,31,night)
rect(-2,-22,4,42,ink)
})
const brass='#e8a24b',antique='#98502e',steelBlue='#344868',sky='#6688a2'
const chariot=bake(174,172,87,87,()=>{
bevel(-54,-58,108,120,16,ink)
both(()=>{
p(ink,0,-50,37,-65,61,-77,58,-65,74,-45,68,-22,73,22,64,50,38,66,0,61)
p(antique,9,-46,39,-61,57,-71,55,-63,70,-44,64,-26,37,-29)
p(brass,23,-49,58,-71,54,-61,68,-45,67,-39,54,-35)
p(ivory,23,-49,58,-71,51,-61,44,-58)
p(ink,25,-45,51,-58,65,-43,58,-27,33,-25)
p(steelBlue,32,-45,51,-55,60,-44,50,-35)
for(let j=0;j<3;j++)seg(44+j*4,-47+j*3,51+j*3,-51+j*4,ink,2)
p(steelBlue,30,-23,62,-29,70,22,61,46,38,56,25,38)
p(sky,54,-27,62,-29,70,22,64,27)
p(ink,31,19,69,18,62,49,36,61)
p(antique,34,21,67,21,60,46,38,54)
p(brass,36,22,67,21,64,33,43,44)
p(ink,42,42,64,32,61,42,45,50)
seg(45,43,60,36,red,3);seg(48,42,59,37,'#ff955a',1)
p(ink,0,18,37,20,47,42,41,65,0,75)
p(steelBlue,1,25,28,25,43,41,36,61,0,70)
for(let j=0;j<4;j++)seg(6,43+j*6,35,36+j*6,ink,3)
bevel(14,57,18,16,4,ink);bevel(16,58,14,11,3,sky)
rect(17,61,12,10,ink);rect(18,65,10,5,fire);rect(20,66,6,4,cream)
})
bevel(-35,-49,70,96,20,ink)
bevel(-29,-32,58,69,12,night)
both(()=>{
p(ink,0,33,41,25,37,48,0,64)
p(antique,1,36,38,29,35,46,1,61)
p(brass,2,36,38,29,33,44,1,57)
p(ivory,7,35,38,29,36,32,10,38)
p(navy,5,39,35,34,31,42,6,53)
for(let i=0;i<3;i++)p(sun,15+6*i,40-2*i,19+6*i,39-2*i,16+6*i,46-2*i,12+6*i,47-2*i)
})
ring(0,47,16,true);ellipse(0,47,11,11,ink);gem(0,47,9,sea,aqua)
})
const barrel=bake(40,68,20,34,()=>{
bevel(-12,-32,24,52,6,ink)
rect(-8,-27,16,45,steelBlue);rect(-6,-24,4,38,silver);rect(4,-24,2,37,sky)
bevel(-14,-26,28,19,5,ink);bevel(-11,-24,22,13,3,antique)
rect(-10,-22,19,7,brass);rect(-9,-22,6,7,cream)
for(let j=0;j<3;j++)rect(-8,-9+j*5,17,2,night)
bevel(-15,4,30,25,7,ink);bevel(-13,6,26,19,6,antique)
bevel(-13,6,26,14,6,brass);rect(-9,6,14,2,ivory)
bevel(-11,11,22,15,5,ink);bevel(-8,13,16,11,4,edge)
bevel(-6,15,12,8,3,night);rect(-4,19,8,2,fire)
})
const crest=bake(98,60,49,40,()=>{
both(()=>{
p(ink,0,-36,18,-33,32,-27,45,-14,45,-8,28,16,0,8)
p(wine,0,-33,18,-30,31,-24,43,-11,26,12,0,2)
p(red,0,-33,18,-30,32,-22,40,-13,25,-19,16,-7,0,-11)
p(fire,1,-33,16,-30,29,-24,14,-27,1,-29)
for(let i=0;i<4;i++)seg(4+i*9,-32+i*i,3+i*5,-11+i,shade,2)
p(ink,0,-22,20,-18,33,-4,24,9,0,5)
p(brass,0,-19,17,-16,28,-5,19,-5,0,-10)
})
})
const mantle=bake(112,62,56,30,()=>{
both(()=>{
p(ink,0,-22,24,-24,43,-11,48,9,54,28,36,22,35,28,15,17,0,15)
p(wine,0,-17,23,-21,40,-9,45,10,50,23,33,17,32,24,11,9)
p(red,21,-13,37,-9,43,10,38,7,39,13,31,7)
p(fire,35,-14,41,-8,47,16,42,10)
})
})
const armor=bake(106,65,53,32,()=>{
both(()=>{
p(ink,0,-25,24,-21,36,-9,33,7,21,25,0,31)
p(ochre,0,-19,24,-18,33,-6,23,8,19,23,0,28)
p(navy,0,-18,22,-15,24,1,17,20,0,25)
p(blue,0,8,21,-6,19,6,10,17,0,19)
p(sun,0,20,15,15,16,18,0,24)
p(ink,17,-13,26,-26,40,-23,49,-15,52,-2,48,6,27,10,22,4)
p(edge,21,-13,28,-23,39,-20,46,-13,49,-3,45,4,29,7)
p(sun,22,-13,28,-23,39,-20,46,-13,48,-5,30,1)
p(ivory,25,-16,28,-23,39,-20,44,-15,35,-17)
p(navy,24,-12,32,-18,40,-15,45,-7,31,-2)
p(sea,26,-13,32,-18,40,-15,43,-10,36,-12,29,-7)
rect(34,-16,5,2,aqua);rect(43,-4,3,3,ivory)
p(ink,21,5,35,12,32,22,20,25,12,18)
p('#694053',22,9,32,13,30,19,21,22,16,17)
rect(21,12,7,3,ochre)
})
gem(0,14,7,aqua,ivory)
})
const fist=bake(25,33,12,16,()=>{
bevel(-10,-16,20,22,4,ink);bevel(-8,-14,16,12,2,ochre);rect(-7,-14,13,4,sun);rect(-7,-14,6,4,ivory);rect(-6,-8,12,3,night)
bevel(-12,-5,24,20,5,ink);bevel(-9,-3,18,15,4,shade)
for(let x=-7;x<8;x+=6){rect(x,-2,4,8,'#a75535');rect(x,-2,4,3,'#e38d48')}
rect(-6,7,13,2,'#79332b')
})
const axe=bake(62,92,31,27,()=>{
p(ink,-5,-5,5,-6,5,58,0,64,-5,58)
rect(-2,0,5,56,edge);rect(-2,1,2,52,sun)
for(let j=16;j<57;j+=5)rect(-2,j,5,2,night)
gem(0,57,4,sun,ivory)
both(()=>{
p(ink,0,-10,11,-13,21,-24,28,-11,30,2,27,12,19,21,12,12,0,10)
p('#71869e',2,-7,13,-11,20,-19,25,-10,27,2,24,11,19,17,13,9,2,7)
p('#fff4cd',20,-19,25,-10,27,2,24,11,19,17,22,7,22,-6)
p('#bddeeb',12,-10,20,-18,22,-6,20,2,17,-6,5,1,5,-6)
p(navy,3,-5,14,-10,19,-7,18,4,14,6,4,4)
p(sea,4,-5,14,-10,19,-7,12,-6,4,0)
p(sun,5,-4,15,-7,14,-4,6,-1)
})
p(ink,0,-26,7,-15,7,10,0,16,-7,10,-7,-15)
p(sun,0,-21,4,-13,4,9,0,12,-4,9,-4,-13)
gem(0,-1,6,fire,cream)
})
const mask=bake(114,78,57,41,()=>{
both(()=>{
p(ink,0,-27,20,-24,31,-16,30,2,34,9,28,9,29,16,14,25,0,29)
p('#622a2a',0,-24,18,-21,28,-15,26,4,29,6,23,7,25,14,10,21,0,25)
p('#a4472a',0,-19,17,-19,24,-14,19,5,8,15,0,17)
p(ink,23,-5,39,-10,44,-8,38,3,28,7,23,4)
p('#bc5930',27,-3,40,-7,36,0,28,3)
p('#6b2531',28,0,37,-5,35,0)
p(ink,15,-20,28,-23,39,-23,46,-27,52,-39,55,-38,54,-22,50,-14,43,-9,32,-6,23,-6)
p('#c46a31',18,-18,30,-20,40,-20,48,-25,52,-33,51,-21,47,-15,39,-11,25,-9)
p(cream,24,-19,41,-20,48,-25,52,-33,50,-21,44,-16,35,-14,26,-14)
p('#fff8da',27,-20,40,-20,48,-25,52,-33,49,-23,42,-18,29,-17)
p(ink,19,-21,28,-24,35,-7,28,-3,21,-6)
p(ochre,22,-20,27,-21,32,-8,28,-6)
p(sun,23,-20,27,-21,30,-12,26,-11)
rect(24,-20,4,4,ivory)
p(ink,3,0,10,-6,24,-10,22,1,15,8,6,9)
p(red,6,1,20,-5,18,1,11,5,7,4)
p(sun,7,1,19,-4,16,0,11,3)
rect(11,0,4,2,ivory)
p('#df7730',5,-5,14,-14,24,-15,17,-11,8,-6)
p('#ed8333',17,6,23,3,20,10,14,13)
})
both(()=>{
p(ink,0,-32,14,-30,25,-20,22,-13,8,-5,0,7)
p(antique,0,-29,14,-27,23,-19,20,-14,7,-8,0,4)
p(brass,0,-29,12,-26,20,-19,6,-14,0,-3)
p(ivory,0,-29,3,-28,3,-14,0,-5)
p(navy,5,-24,11,-23,16,-19,5,-16)
p(cream,4,-10,20,-17,19,-14,6,-7)
})
bevel(-16,8,32,22,8,ink);rect(-8,25,15,2,wine)
bevel(-18,5,36,19,7,ink);bevel(-15,7,30,14,5,'#bc633a');bevel(-13,7,26,9,4,'#f9ad5a')
both(()=>{
rect(5,11,6,5,ink);rect(5,10,4,2,ink)
p(ink,11,19,20,11,19,23,12,27)
p(ivory,13,20,18,15,16,23,13,24)
})
ellipse(0,21,7,7,ink);ellipse(0,21,5,5,sun);ellipse(0,20,3,3,shade)
rect(-5,20,2,4,ivory);rect(0,24,3,2,ivory)
})
function enemy(t,wind,slam,hurt,angry,running,sway,stagger,flash,id=0,r=0,belt){
if(!r)return chassisDraw(t,wind,slam,hurt,angry,running,sway,stagger,flash,id,belt)
const old=bossPaint
tierKit.rear(id,r,t)
bossPaint=r
try{chassisDraw(t,wind,slam,hurt,angry,running,sway,stagger,flash,id,belt)}
finally{bossPaint=old}
g.save();g.rotate(sway*.06)
tierKit.plates(id,r,t,wind,slam);g.restore()
}
function chassisDraw(t,wind,slam,hurt,angry,running,sway,stagger,flash,id,belt){
if(id===2)return hounds.draw(t,wind,slam,hurt,angry,running,sway,stagger,flash,belt)
if(id===1)return gorgon.draw(t,wind,slam,hurt,angry,running,sway,stagger,flash)
const drift=reduceMotion?0:sway,roll=floor(t*(reduceMotion?24:56))%8
ellipse(3,12,74,66,'#27142785')
g.save();g.rotate(drift*.073)
for(const d of [-1,1])for(const axle of [-40,39]){
const x=d*65
tyre(x,axle)
for(let i=-19;i<=13;i+=8){
const y=axle+i+roll
seg(x-11,y,x-3,y+3,ink,3);seg(x+2,y+3,x+10,y,ink,3)
if(y<axle+12){rect(x-10,y-1,6,2,steel);rect(x+5,y-1,6,2,steel)}
}
if(axle>0&&running&&!reduceMotion)for(let j=0;j<3;j++){
const q=(t*3+j/3+.2*d+1)%1
rect(x+d*q*7,axle+24+q*24,4-q*3,7-q*4,'#ffdc8e78')
}
}
chariot(0,0)
for(const d of [-1,1]){
const x=22*d,l=running?9+round(3*sin(t*45+d)):3
p(fire,x-5,70,x+5,70,x,70+l);rect(x-2,70,4,l*.55,cream)
}
g.restore()
const lean=round(8*drift),heave=round(4*slam-4*wind+sin(t*6))
g.save();g.translate(lean,-11+heave);g.rotate(-drift*.18+stagger);g.scale(.93,.93)
mantle(0,0);armor(0,6)
const headY=round(-16+4*slam-5*hurt)
crest(0,headY-23);mask(0,headY);tierKit.hat(0,0,headY)
if(!id&&(hurt>.04||angry))for(let d of [-1,1])rect(9*d-2,headY,6,2,hurt>.04?'#fffde0':'#ff512f')
g.restore()
for(const d of [-1,1]){
const x=51*d,fy=round(10-14*wind+14*slam),fx=28*d+round(lean*.45)
seg(lean+25*d-5,heave-10,fx-6,fy,ink,13)
seg(lean+25*d-3,heave-8,fx-4,fy,edge,8)
ring(d*30,29,7,true);seg(d*30-2,28,fx-2,fy,ink,6);seg(d*30-1,27,fx-1,fy,silver,3)
g.save();g.translate(fx,fy);g.scale(.73,.73);fist(0,0);g.restore()
rect(fx-4,fy-11,8,4,slam>.52?ivory:red)
const y=round(4+wind*9+slam*6-flash*14)
g.save();g.translate(x,y);g.rotate(-d*(.12+.13*wind));barrel(0,0);g.restore()
if(wind>0||slam>0||flash)rect(x-5,y+18,11,3,flash?ivory:slam>.2?sun:fire)
if(flash>0){
const h=round(flash*28)
p(fire,x-11,y+25,x+10,y+25,x+6,y+35,x,y+32+h,x-4,y+36)
rect(x-6,y+23,12,h*.66,ivory)
}
}
}
return {enemy,axe,mask,gem,bake,p}
})()
const studio=(()=>{
const ink='#11152b',chalk='#fff4cf',bronze='#874032',gold='#ee9d3e',light='#ffda74'
function layer(w,h,fn,ox=floor(w/2),oy=floor(h/2)){
let c
return (x=0,y=0,d=1)=>{
if(!c){
const old=g
c=deviceIO.surface();c.width=w*3;c.height=h*3
g=context2D(c);g.scale(3,3);g.translate(ox,oy);g.lineJoin='round';g.lineCap='round'
fn()
const src=g.getImageData(0,0,w*3,h*3).data
c.width=w;c.height=h
const ctx=context2D(c),out=ctx.createImageData(w,h)
for(let j=0;j<h;j++)for(let i=0;i<w;i++){
const a=4*(w*3*(3*j+1)+3*i+1),b=4*(w*j+i)
if(src[a+3]<126)continue
out.data[b]=src[a];out.data[b+1]=src[a+1];out.data[b+2]=src[a+2];out.data[b+3]=255
}
ctx.putImageData(out,0,0);g=old
}
if(d===1)g.drawImage(rankSprite(c),round(x)-ox,round(y)-oy)
else{g.save();g.translate(round(x),round(y));g.scale(-1,1);g.drawImage(rankSprite(c),-ox,-oy);g.restore()}
}
}
function paint(fill,line,width){
if(fill){g.fillStyle=fill;g.fill()}
if(line){g.lineWidth=width;g.strokeStyle=line;g.stroke()}
}
function path(fill,def,line,width=2){
const bits=def.match(/[MLQCZ]|-?[0-9.]+/g)
let i=0,op
const n=()=>+bits[i++]
g.beginPath()
while(i<bits.length){
if(/[A-Z]/.test(bits[i]))op=bits[i++]
if(op==='M'){g.moveTo(n(),n());op='L'}
else if(op==='L')g.lineTo(n(),n())
else if(op==='Q')g.quadraticCurveTo(n(),n(),n(),n())
else if(op==='C')g.bezierCurveTo(n(),n(),n(),n(),n(),n())
else if(op==='Z'){g.closePath();op=null}
else throw Error('sprite path '+def)
}
paint(fill,line,width)
}
function oval(x,y,w,h,fill,line,width=2){g.beginPath();g.ellipse(x,y,w,h,0,0,2*PI);paint(fill,line,width)}
function line(c,w,s){path(null,s,c,w)}
function mirror(fn){g.save();fn();g.scale(-1,1);fn();g.restore()}
function pin(x,y,r){
oval(x,y,r,r,bronze,ink,1.5);oval(x,y-1,r-1,r-1,gold)
rect(x-r*.53,y-r*.61,r*.95,1.5,chalk)
}
return {layer,path,oval,line,mirror,pin,ink,bronze,gold,light,chalk}
})()
const gorgon=(()=>{
const {layer,path:P,oval:O,line:L,mirror:both,pin,ink:I,bronze:B,gold:G,light:Y,chalk:W}=studio
const deep='#19304a',shade='#125366',sea='#14888b',jade='#32c1ac',mint='#89f5cc',foam='#e6fff0',dusk='#322448',orchid='#7d4987',ruby='#fa5362'
const hull=layer(202,166,()=>{
O(0,4,49,60,deep,I,4)
both(()=>{
P(I,'M11 -43 Q52 -39 73 -74 Q80 -44 68 -29 L99 -44 Q100 -23 88 -8 L94 -8 Q94 10 72 28 L55 52 L34 49 L1 27Z',I,2)
P(sea,'M9 -29 Q49 -34 72 -67 Q75 -23 42 -10 L8 -5Z')
P(mint,'M28 -32 Q51 -37 72 -67 L68 -52 Q47 -31 28 -32')
P(B,'M35 -4 Q49 -26 97 -40 Q94 -1 65 22 L33 40Z')
P(Y,'M43 -16 Q72 -28 97 -40 Q94 -26 89 -22 L72 -12Z')
P(jade,'M44 -8 Q55 -22 94 -35 Q86 -12 70 -6 L91 -15 Q83 5 68 9 L84 6 L58 34Z',I)
L(foam,2,'M58 -19 L89 -32')
P(shade,'M63 -7 Q71 -11 85 -23 Q82 -14 63 -7 M58 0 L82 -9 Q77 3 58 0')
O(58,-2,30,39,B,I,3);O(58,-6,29,35,G,I)
O(58,-9,27,31,W);O(58,-6,25,30,shade,I,2)
O(58,-4,23,26,I);O(58,-4,21,21,deep)
for(let y of [-31,19])pin(58,y,3)
P(shade,'M7 32 L41 21 Q68 38 83 27 Q73 49 48 56 L23 67Z',I,3)
P(jade,'M26 39 L44 27 Q61 38 77 32 Q63 44 41 40Z')
L(Y,2,'M44 48 Q64 45 75 39')
P(B,'M21 44 L51 42 L41 58 L18 63Z',I)
P(I,'M23 48 L45 46 L39 55 L21 59')
L(mint,3,'M26 53 L39 50')
})
O(0,-6,43,48,B,I,3);O(0,-9,41,44,Y);O(0,-5,38,40,I)
O(0,-7,33,34,dusk)
P(shade,'M-46 17 Q0 35 46 17 Q47 55 0 75 Q-47 55 -46 17Z',I,3)
both(()=>{
P(sea,'M0 57 Q32 50 44 28 Q39 53 0 70Z')
P(Y,'M0 62 Q29 51 41 38 Q30 59 0 70Z')
P(deep,'M0 42 Q23 41 38 34 L26 48 L0 56Z')
for(let j=0;j<3;j++)L(mint,1.5,'M'+(12+j*5)+' '+(49-j*2)+' L'+(14+j*5)+' '+(45-j*2))
})
})
const cowling=layer(108,80,()=>{
P(G,'M-47 -26 Q-20 -20 0 -8 Q20 -20 47 -26 Q41 10 0 26 Q-41 10 -47 -26Z',I,3)
both(()=>{
P(W,'M0 -7 L44 -24 L40 -17 L0 -2Z')
P(shade,'M1 -1 Q24 -12 42 -16 Q32 9 0 18Z',I)
P(jade,'M4 2 L37 -12 L31 -4 L8 8')
P(mint,'M8 4 L33 -10 L25 -3Z')
L(G,2,'M13 9 Q23 6 30 -1')
})
O(0,4,15,15,B,I);O(0,2,13,13,Y);O(0,2,10,10,deep,I)
O(0,1,8,8,jade);O(0,-1,6,6,mint);O(0,-1,2,6,I);O(-3,-5,2,2,W)
})
const fan=layer(48,48,()=>{
for(let j=0;j<7;j++){
g.save();g.rotate(j*2*PI/7)
P(sea,'M-1 0 Q-13 -5 -10 -17 L-3 -20 Q-8 -10 2 0Z')
L(mint,1.7,'M-4 -19 Q-8 -12 0 -3')
g.restore()
}
pin(0,0,7)
})
const vipers=layer(122,100,()=>{
both(()=>{
const a='M8 25 C57 37 58 -2 36 -5 C14 -9 23 -38 47 -25'
L(I,17,a);L(shade,12,a);L(jade,7,a)
L(mint,2,'M27 -20 Q32 -34 46 -27 M33 -7 Q51 -4 48 8')
const b='M11 -5 C39 -24 24 -52 4 -37 Q-2 -33 5 -22'
L(I,16,b);L(sea,11,b);L(jade,7,b);L(mint,2,'M6 -40 Q20 -47 24 -33')
O(0,1,34,36,shade,I)
L(G,4,'M41 -31 L38 -21')
})
})
const snake=layer(34,38,()=>{
P(jade,'M-10 3 Q-13 -13 2 -12 Q9 -12 10 -2 L15 1 Q18 9 7 10 Q-3 12 -10 3Z',I,2.5)
P(mint,'M-9 -4 Q-6 -13 5 -10 L9 -4 L0 -7Z')
P(Y,'M-5 -4 L6 -1 Q5 7 -3 2Z',I,1.7);rect(0,-2,2,5,I)
P(foam,'M0 6 L14 5 Q8 12 0 6')
rect(10,1,2,2,deep)
})
const queen=layer(88,90,()=>{
O(0,-1,31,29,sea,I,3)
P('#63bba3','M-25 -10 Q-26 17 -9 22 Q0 27 9 22 Q26 17 25 -10Z',I,3)
P('#c4f3c6','M-19 -6 Q-24 18 0 22 Q24 18 19 -6 Q0 -18 -19 -6')
both(()=>{
P(deep,'M3 -13 Q2 -31 28 -26 Q42 -17 30 4 Q25 13 36 17 Q19 23 22 0 Q25 -10 3 -13Z',I,2.5)
P(sea,'M9 -22 Q29 -33 33 -13 Q32 2 26 5 Q33 -14 9 -22')
L(jade,3,'M13 -23 Q28 -25 31 -13')
P(shade,'M2 -20 C14 -9 28 -15 23 3 Q20 -5 12 -4 L16 0 Q4 -2 2 -9')
P(I,'M3 3 L17 -2 L22 -4 L20 0 L23 0 L19 4 Q17 14 5 10Z')
P(Y,'M6 5 L17 1 Q16 12 7 9Z')
rect(10,3,3,7,I);rect(8,4,2,2,foam)
rect(15,12,5,2,'#f4a389');rect(16,11,1,2,'#ffcf9a')
P(G,'M23 9 L29 14 L26 25 L21 16Z',I);L(W,2,'M25 13 L26 18')
P(B,'M0 -17 Q18 -15 31 -32 Q29 -12 0 -8Z',I)
P(Y,'M0 -16 Q18 -14 29 -28 Q20 -14 0 -11Z')
P('#4aa68e','M6 -4 L15 -6 L7 -2')
})
P(I,'M-6 15 Q0 16 6 14 Q2 20 -6 15');rect(1,16,3,1,ruby)
P(Y,'M0 -38 Q4 -28 10 -22 L0 -8 L-10 -22 Q-4 -28 0 -38Z',I)
P(ruby,'M0 -29 L5 -21 L0 -14 L-5 -21Z',B,1.6);rect(-2,-25,3,3,W)
})
const body=layer(92,48,()=>{
P(orchid,'M-34 10 Q-30 -19 0 -21 Q30 -19 34 10 L0 24Z',I,3)
both(()=>{
P(G,'M3 0 Q26 -7 27 -19 Q39 -20 40 -5 L32 4 L14 9 L2 15Z',I)
L(W,2,'M26 -13 L36 -14 L38 -8')
P(dusk,'M6 6 L22 0 L14 10')
})
crete.gem(0,7,6,ruby,W)
})
const hand=layer(23,26,()=>{
O(0,-3,9,8,G,I);O(0,2,8,8,'#81d2a5',I);rect(-5,-3,10,4,'#d7f6ca')
for(let j=-3;j<=3;j+=3)rect(j,2,1,5,shade)
})
function head(t,w,s,hurt){
vipers()
for(let d of [-1,1]){
let a=t*3+d
for(let j=0;j<2;j++){
const x=d*(j?42:24),y=round((j?-23:13)+3*sin(a+j)+s*4-w*4)
snake(x,y,d)
if(sin(a*2+3*j)>.4||w>.3){
seg(x+9*d,y+8,x+13*d,y+14,ruby,2);seg(x+13*d,y+14,x+16*d,y+14,ruby)
}
}
}
queen(0,0);tierKit.hat(1)
if(hurt>.055)for(let d of [-1,1])rect(d*12-4,4,7,2,W)
}
function draw(t,w,s,hurt,angry,run,sway,shake,flash){
const drift=reduceMotion?0:sway,a=reduceMotion?0:t,bob=round(3*sin(a*3)+1.7*FX.fbm(a*2,0,4,2))
ellipse(1,15,77,56,'#04152f6c')
for(let d of [-1,1])ellipse(57*d,2,31,33,'#0516334a')
g.save();g.translate(0,bob);g.rotate(drift*.06)
for(const d of [-1,1]){
const x=d*32,y=53
if(run)ribbon(u=>[x+u*(d*5+drift*10),y+u*(28+6*sin(a*42+d))],10,9,'#26d9c9','#eefff3','#65ffff25')
}
hull()
for(let d of [-1,1]){
g.save();g.translate(58*d,-4);g.rotate(a*5*d);fan();g.restore()
}
body(0,9)
g.save();g.translate(round(7*drift),-22-5*w+5*s+round(sin(a*4)));g.rotate(.4*shake-drift*.12)
head(a,w,s,hurt);g.restore()
cowling(0,41)
for(let d of [-1,1]){
const x=24*d,y=22+round(s*5-w*5)
seg(x-2,31,x-2,y,I,5);hand(x,y)
const u=51*d,v=33+round(5*s-4*w)
ellipse(u,v,11,9,I);ellipse(u,v-1,9,7,G);ellipse(u,v,7,6,deep)
ellipse(u,v,5,4,w>.3?Y:jade);ellipse(u,v,flash>0?6:2,4,flash>0?foam:I)
rect(u-3,v-3,2,2,W)
}
g.restore()
}
return {draw,head}
})()
const hounds=(()=>{
const {layer,path:P,oval:O,line:L,mirror:both,pin,ink:I,bronze:B,gold:G,light:Y,chalk:W}=studio
const fur='#35243c',blue='#59516a',rim='#888094',fire='#fe6434',ember='#b93629',sun='#ffb337',red='#792438',ash='#24192d'
const crown=layer(84,78,()=>{
both(()=>{
P(fur,'M-1 -22 Q9 -23 16 -20 Q21 -31 34 -36 Q36 -25 32 -13 L29 -8 L34 2 L29 1 L35 11 L31 10 L34 17 L20 16 L21 21 L9 20 L-1 16Z',I,3)
P(blue,'M-1 -19 Q11 -21 16 -17 L23 -27 L32 -33 L26 -21 L23 -11 L28 -6 L21 -9 L13 -11 L7 -16 L-1 -14Z')
P(red,'M21 -15 Q26 -25 32 -29 L27 -9Z',I,1.6)
P(fire,'M23 -15 L29 -24 L26 -14Z')
L(rim,2,'M19 -20 Q23 -28 33 -34 M21 -11 L25 -9')
P(ash,'M2 -8 L22 -11 L27 -5 L25 3 L20 9 L6 8Z')
P(ember,'M13 -7 Q16 -16 25 -17 L21 -13 L26 -14 L21 -8 L27 -8 L18 -4 L10 -3 L4 0Z')
P(fire,'M7 -3 Q13 -4 17 -13 L21 -15 L18 -10 L22 -11 Q19 -5 7 -3')
P(sun,'M7 0 L21 -5 Q20 8 11 5Z',I,2.5)
P(Y,'M9 1 L18 -2 Q17 4 11 4Z')
L(I,2,'M14 0 L14 3');L(W,1.4,'M17 -1 L19 -2')
P('#c44b30','M5 10 L8 6 Q18 11 26 1 L24 9 L30 8 L24 14 L17 16 L18 22 L6 20Z')
P(G,'M9 10 Q18 13 24 7 L20 13 L24 13 L16 19 L9 14Z')
L(blue,1.6,'M27 -4 L31 1 M28 5 L32 9')
})
P(B,'M-11 -21 L-6 -29 L0 -35 L6 -29 L11 -21 L0 -7Z',I,2)
P(G,'M-9 -21 L0 -33 L7 -23 L-1 -11Z')
P(Y,'M-8 -21 L0 -32 L0 -23Z')
P(red,'M-4 -22 L0 -28 L4 -22 L0 -15Z',I,1.5)
L(W,1.6,'M-3 -22 L0 -26')
})
const jaw=layer(44,42,()=>{
P('#48192a','M-16 -8 L16 -8 L14 4 Q12 16 0 16 Q-12 16 -14 4Z',I,3)
O(0,6,9,6,'#ec4946');L('#a72b37',2,'M0 3 L0 6')
P(fur,'M-15 3 Q0 18 15 3 L12 12 Q0 25 -12 12Z',I)
L(blue,2,'M-8 12 Q0 17 8 12')
both(()=>P(W,'M9 8 L12 1 L12 7Z'))
})
const snout=layer(42,42,()=>{
both(()=>{
P(W,'M8 5 L15 1 L11 13Z',I,1.7)
P('#eda458','M-1 -6 C13 -7 22 4 13 7 Q6 10 -1 5Z',I,2.3)
P('#ffd780','M2 1 Q7 -5 13 0 L14 4 L6 5Z')
O(9,2,.8,.8,B);O(12,4,.7,.7,B)
})
P(I,'M-9 -5 Q-7 -9 0 -9 Q7 -9 9 -5 Q7 1 0 3 Q-7 1 -9 -5Z')
L(blue,3,'M-5 -5 Q-1 -7 5 -5');L(W,1.6,'M-4 -6 L0 -6')
L(I,2,'M0 1 L0 6')
})
function head(t,w,s,hurt,mode=0){
const pant=round((1+sin(t*7+mode*2))*1.3)
crown()
jaw(0,12+pant+round(w*7-s*3))
snout(0,10-round(w*2))
if(hurt>.02||w>.37)for(let d of [-1,1])seg(d*10,1,d*18,-2,hurt>.02?W:Y,2)
}
const crawler=layer(184,150,()=>{
both(()=>{
P('#2b2539','M-1 -47 L28 -49 L54 -37 L80 -38 Q88 -35 88 -24 L88 45 Q86 59 78 59 L52 57 L40 67 L-1 69Z',I,3)
P(red,'M21 -23 L37 -54 L70 -55 L78 -40 L62 2 L-1 18Z',I,3)
P(ember,'M25 -25 L40 -51 L69 -51 L72 -43 L50 -42 L45 -24Z')
P(blue,'M58 -27 L64 -64 L77 -66 L82 -30Z',I,3)
P('#b39688','M64 -39 L66 -61 L70 -62 L68 -40Z');P(ash,'M72 -43 L72 -60 L76 -60 L79 -44Z')
O(71,-62,9,6,G,I);O(71,-63,7,4,I);O(71,-62,5,2,fire)
L(Y,2,'M63 -63 Q65 -66 71 -67')
P(ember,'M51 -25 L62 -42 Q72 -47 84 -40 L89 -24 L88 -18 L57 -21Z',I,2.5)
L(fire,4,'M61 -29 L66 -39 Q74 -42 82 -37 L86 -28')
L(G,1.6,'M64 -37 L69 -40 L78 -40')
P(I,'M59 -15 L88 -18 L87 48 L80 56 L60 55Z')
L(blue,2,'M86 -17 L86 43 L82 50')
})
})
const shield=layer(164,82,()=>{
both(()=>{
P(B,'M-1 -19 L24 -25 L52 -11 L73 -23 L65 9 L39 27 L0 36Z',I,3)
P('#53506a','M-1 -15 L28 -19 L54 -5 L69 -17 L62 7 L39 22 L-1 31Z')
P('#32293c','M-1 2 L52 1 L39 19 L-1 27Z')
P('#9b3c2a','M-1 -13 L18 -16 L35 -7 L23 22 L-1 31Z',I,2)
P('#ec4f28','M0 -10 L19 -13 L30 -7 L22 0 L2 4Z')
P(I,'M-1 -6 L23 -11 L15 14 L-1 21Z')
for(let j=0;j<4;j++){g.save();g.translate(0,j*5);L(j<2?G:fire,2.6,'M0 -1 L16 -5');g.restore()}
P(G,'M21 18 L34 -11 L40 -4 L28 16 L24 26 L19 27Z',I,2)
L(Y,2,'M22 19 L34 -8')
P('#fde7b6','M39 -1 L53 -2 Q42 21 30 26 Q39 15 39 -1Z',I,2)
P('#d39658','M49 0 Q44 12 35 20 L45 -1Z')
L(G,2,'M62 2 L55 8 L46 14')
L(Y,2,'M2 31 L13 28 M61 -6 L69 -15')
})
pin(0,24,4)
})
const ports=layer(54,46,()=>{
P(ember,'M-23 -12 L-4 -21 L19 -15 L24 0 L16 15 L-6 19 L-23 12Z',I,3)
L(fire,3,'M-20 -10 L-4 -18 L16 -13 L21 0')
O(0,0,16,16,G,I,2);O(0,0,13,12,B);O(0,1,11,11,I)
L(Y,2,'M-14 -5 Q-10 -15 1 -15')
pin(-18,5,3);pin(17,-6,3)
})
const collar=layer(80,66,()=>{
P(red,'M-35 -24 Q0 -4 35 -24 L31 2 Q0 27 -31 2Z',I,3)
L(G,4,'M-32 -4 Q0 20 32 -4')
both(()=>{P(Y,'M16 1 L25 -7 L25 8Z',I);pin(10,2,3)})
O(0,12,9,10,B,I);O(0,11,7,8,G);O(0,12,4,5,I)
})
function draw(t,w,s,hurt,angry,run,sway,shake,flash,belt){
const a=reduceMotion?0:t,d=reduceMotion?0:sway
ellipse(2,24,86,59,'#100e275e')
g.save();g.rotate(d*.06)
crawler()
for(let v of [-1,1]){
g.save();g.beginPath();g.rect(v>0?65:-86,-15,24,66);g.clip()
const phase=reduceMotion?0:(((belt??(a*32))+v*d*4)%9+9)%9
for(let j=-33;j<=57;j+=9){
let y=j+phase
seg(67*v,y,76*v,y+3,blue,6);seg(76*v,y+3,84*v,y,blue,6)
seg(71*v,y-1,76*v,y+1,rim,2);seg(77*v,y+1,83*v,y-1,'#b3a097',1)
}
g.restore()
if(!reduceMotion)for(let j=0;j<4;j++){
const f=(a*(angry?2.3:1.5)+.25*j+.6*v+1)%1
g.globalAlpha=1-f
ellipse(v*(71+7*f)+5*f*sin(j*5+a*5),-64-26*f,4+f*5,4+f*7,j%2?'#de6551':'#9c8277')
rect(v*(74+8*f),-69-24*f,2,4,Y)
}
g.globalAlpha=1
g.save();g.translate(v*48,round(-6+sin(a*5+v)*2+6*s-w*3))
g.rotate(v*(.15+.08*sin(a*2+v)-s*.18)+shake*.4)
g.scale(.79,.79);collar(0,25);head(a,w,s,hurt,v);if(bossPaint===2)tierKit.hat(2);g.restore()
}
shield(0,39)
for(let v of [-1,1]){
const y=32+round(s*3-w*3)
ports(v*51,y,v)
ellipse(v*51,y,8,8,w>.36?fire:red);ellipse(v*51,y,6,6,w>.36?Y:I)
if(flash)ellipse(v*51,y,10,10,W)
}
g.save();g.translate(round(7*d),-36+round(2*sin(a*4)+s*8-w*4))
g.rotate(-d*.15+shake*.69)
collar(0,29);head(a,w,s,hurt);tierKit.hat(2)
g.restore()
g.restore()
}
return {draw,head}
})()
const chainJaw=(()=>{
const {layer,path:P,line:L,pin,ink:I,gold:G,bronze:B,chalk:W}=studio
const hook=layer(40,48,()=>{
P('#752539','M-6 2 L1 -9 Q16 -4 20 10 L16 23 L11 16 L4 18 L8 9 L-1 7Z',I,2.6)
P('#ed562a','M0 4 L7 -1 L16 6 L18 14 L10 9 L6 12 L5 7Z')
P('#ffcf65','M11 7 L17 11 L16 20 L13 14Z')
L(W,1.6,'M10 2 L16 8')
pin(0,0,5)
},11,15)
return (sx,sy,x,y,h)=>{
const xx=sx+(x-sx)*h,yy=sy+(y-sy)*h,spread=sin(PI*h)*.52
const n=Math.ceil(Math.hypot(sx-xx,sy-yy)/11)
for(let j=0;j<n;j++){
const k=j/n,l=(j+1)/n,dx=xx-sx,dy=yy-sy
seg(sx+k*dx,sy+k*dy,sx+l*dx,sy+l*dy,I,5)
seg(sx+k*dx,sy+k*dy,sx+l*dx,sy+l*dy,j%2?B:G,2)
}
for(let d of [-1,1]){
g.save();g.translate(xx+d*3,yy-13);g.scale(d,1);g.rotate(.34-spread)
hook();g.restore()
}
}
})()
const arenaTiles=[1,2].map(id=>studio.layer(360,288,()=>{
const sea=id===1,base=sea?'#214466':'#462d38',tile=sea?'#315372':'#5b3943',edge=sea?'#517888':'#815042',hot=sea?'#65d4d7':'#ff9b48'
rect(0,0,360,288,base)
for(let y=0;y<288;y+=96){
for(let j=0;j<6;j++){
const x=j*54+18
bevel(x,y,53,94,4,tile);rect(x+5,y,42,1,edge)
rect(x+7,y+86,6,2,base);rect(x+41,y+86,6,2,base)
if(j===2||j===3)seg(x,y+42+(j===2?24:0),x+52,y+42+(j===2?0:24),edge,2)
for(let n=0;n<5;n++){
const u=1+((j+15)*53+(n+4)*137+y*5)%43,v=5+(j*13+n*36+y*7)%80
rect(x+u,y+v,2+n,1,n%2?base:edge)
}
}
for(let d of [-1,1]){
g.save();g.translate(d===1?0:360,y);g.scale(d,1)
rect(0,0,40,96,'#152338');rect(0,0,29,96,sea?'#1e6780':'#a7432d')
for(let j=0;j<10;j++){
const xx=(j*7+y)%21,yy=j*9+3
seg(xx,yy,xx+6,yy+(sea?2:-3),j%2?base:hot,j%2?1:2)
}
rect(31,0,6,96,edge);rect(31,0,2,96,base)
if(sea){
studio.path('#315e79','M0 9 Q6 28 29 44 L29 59 Q14 66 0 88',base,3)
studio.line(edge,4,'M1 19 Q9 35 25 46 M1 81 Q11 65 24 56')
studio.line(hot,2,'M3 27 Q10 38 17 43')
ellipse(17,50,13,13,base);ellipse(17,50,10,10,edge);crete.gem(17,50,9,base,hot)
bevel(27,2,13,20,3,edge);rect(30,3,7,3,'#8aafad')
}else{
for(let j=0;j<2;j++){
const v=j*48
bevel(0,v,42,23,4,'#231e31');bevel(0,v+1,40,17,4,'#704444')
rect(0,v+2,36,3,'#bb6a45')
for(let k=0;k<3;k++)seg(13*k+2,v+14,13*k+8,v+7,'#352936',5)
rect(30,v+28,8,12,'#282031');rect(32,v+29,4,9,hot)
}
}
g.restore()
}
}
},0,0))
function arena(id,s){
for(let y=round(s)%288-288;y<490;y+=288)arenaTiles[id-1](0,y)
}
const tierKit=(()=>{
const cache=new WeakMap()
const ramps=[
['13121b','343039','666475','9c9baa','c9ced4','f1f4f6','ffffff'],
['291825','593020','965022','d58722','ffbd2e','ffe98e','ffffe2'],
['090d18','1b1d2b','343745','525663','8f93a3','c2c9d6','f4f8ff']
].map(a=>a.map(c=>parseInt(c,16)))
function inked(src,r){
if(r!==2)return src
if(cache.has(src))return cache.get(src)
const c=deviceIO.surface(),w=c.width=src.width,h=c.height=src.height
const ctx=context2D(c),im=src.getContext('2d').getImageData(0,0,w,h),p=im.data
for(let i=0;i<p.length;i+=4){
if(!p[i+3])continue
const a=p[i],b=p[i+1],d=p[i+2],hi=max(a,b,d),lo=min(a,b,d)
const light=.5*hi+.25*b+.16*a+.09*d
const accent=(a>d+48&&b>84&&b<a*.89)||(b>a+58&&b>d-25)
const group=hi-lo<53?2:accent?1:0
const col=light<47?0x0b1021:ramps[group][min(6,floor((light-18)/35))]
p[i]=col>>16;p[i+1]=col>>8&255;p[i+2]=col&255
}
ctx.putImageData(im,0,0);cache.set(src,c);return c
}
const {layer,path:P,line:L,oval:O,mirror:pair}=studio
const black='#0b1021',white='#fffdf0'
const trims=[
['#702934','#e88b37','#ffcf6b','#fff2c2','#c84b35','#792c33'],
['#16504b','#e9a746','#ffda72','#f7ffde','#48dfb3','#107268'],
['#742531','#df512b','#ffb44d','#ffe7a5','#c74328','#4a3240'],
['#853d1c','#f49e25','#ffdf63','#fff8ba','#f3f3ef','#848b99']
]
const kits=trims.map(([shadow,metal,rim,edge,shell,shade],i)=>{
const lg=i===3
function jewel(x,y,size){
g.save();g.translate(x,y);g.scale(size,size)
P(black,'M0 -11 L9 0 L0 12 L-9 0Z',black)
P(metal,'M0 -10 L8 0 L0 10 L-8 0Z');P(rim,'M0 -9 L1 4 L-7 0Z')
P(white,'M0 -6 L3 0 L0 5 L-3 0Z');g.restore()
}
const antler=layer(170,100,()=>pair(()=>{
P(shadow,'M20 -9 Q43 -15 56 -39 L54 -24 L72 -44 Q73 -7 39 5 L26 7Z',black,3)
P(metal,'M28 -8 Q48 -12 55 -33 L50 -17 L69 -37 Q63 -13 34 0Z')
P(edge,'M28 -8 Q49 -14 54 -29 Q50 -14 29 -4Z M46 -10 L69 -37 L62 -22Z')
L(black,2,'M35 -11 L40 1 M42 -14 L48 -2')
jewel(29,-3,.7)
if(lg){
P(shell,'M20 -17 L30 -27 L40 -48 L42 -24 L32 -14Z',black,3)
P(shade,'M27 -19 L39 -39 L36 -22Z')
}
}))
const hood=layer(114,88,()=>{
pair(()=>{
P(shadow,'M0 -16 Q20 -19 30 -37 Q31 -20 21 -12 L0 -6Z',black,3)
P(rim,'M0 -16 Q24 -19 29 -33 Q26 -17 0 -12Z')
P(shell,'M5 -21 L13 -38 L19 -30 L17 -19Z',black,2);L(shade,3,'M10 -21 L14 -32')
if(lg){
P(metal,'M24 -16 L42 -23 L51 -40 L50 -21 L34 -5Z',black,3)
P(edge,'M28 -16 L43 -23 L49 -33 L43 -19Z')
}
})
jewel(0,-20,1.34)
})
const mask=layer(84,76,()=>{
pair(()=>{
P(shade,'M0 -2 L13 -11 L24 -22 L22 -7 L12 0 L0 5Z',black,2.4)
P(shell,'M3 0 L20 -16 L16 -6Z')
L(rim,2,'M5 2 L18 -4')
if(lg)P(rim,'M12 13 L22 5 L19 20 L14 24Z',black,2)
})
jewel(0,-8,.85)
})
const flanks=[
layer(122,156,()=>{
P(shade,'M-17 -14 L1 -39 L20 -59 L18 -30 L6 -7 L16 9 L7 40 L-8 58 L-4 19Z',black,3)
P(shell,'M-13 -16 L17 -52 L13 -32 L-2 -8 L-6 12Z')
P(metal,'M-1 -11 L15 -34 L4 -7 L13 10 L4 39 L-6 51 L1 17Z',black)
L(edge,2,'M3 -8 L11 10 L3 37')
for(let j=0;j<3;j++)L(black,3,'M0 '+(j*6+2)+' L10 '+(j*6+8))
if(lg){P(rim,'M-9 -23 L-6 -45 L10 -69 L4 -40Z',black,3);L(white,2,'M-5 -40 L6 -61')}
jewel(-2,-15,.78)
}),
layer(120,132,()=>{
const n=lg?4:2
for(let j=0;j<n;j++){
g.save();g.translate(-3+j*2,20-j*10);g.rotate(-.26*j)
P(shade,'M-8 7 C8 6 19 0 33 -17 Q27 8 4 15Z',black,3)
P(shell,'M1 7 Q16 1 29 -11 L23 0 L6 10Z')
L(rim,2,'M-1 10 Q19 8 26 -4')
g.restore()
}
P(metal,'M-13 13 Q-4 -10 1 -39 Q12 -11 1 14 L-9 23Z',black,3)
L(edge,2,'M1 -29 L0 -10 L-8 9');jewel(-5,13,.86)
}),
layer(96,160,()=>{
P(shade,'M-14 -10 L-16 -42 L-3 -59 L10 -56 L15 -18 L9 24 L-6 50 L-4 8Z',black,3)
P(shell,'M-14 -39 L-4 -54 L1 -24 L-4 2Z')
P(metal,'M-7 -48 L-9 -62 L11 -68 L14 -52 L3 -44Z',black,3)
L(edge,3,'M-7 -58 L10 -63')
for(let i=0;i<4;i++)L(rim,3,'M1 '+(i*8-29)+' L11 '+(i*8-33))
L(black,4,'M2 7 L6 17 L-4 40')
if(lg){P(shell,'M3 -12 L24 -32 L20 -3 L8 20Z',black,3);P(rim,'M9 -8 L20 -23 L16 -5 L10 7Z')}
jewel(0,0,.85)
})]
const guard=layer(136,68,()=>{
pair(()=>{
P(shade,'M2 0 L44 -13 L60 -27 L53 -3 L25 13 L4 20Z',black,3)
P(shell,'M13 1 L42 -10 L54 -20 L48 -6 L24 6Z')
L(metal,3,'M6 15 L28 7 L50 -4')
L(edge,2,'M11 11 L25 7 L43 -3')
if(lg)P(rim,'M27 12 L40 6 L30 23Z',black)
})
jewel(0,8,1.2)
})
return {flanks,guard,hat:[antler,hood,mask],rim,metal}
})
function rear(id,r,t){
if(!r)return
const {rim,metal}=kits[r===2?3:id],a=reduceMotion?0:t
for(let d of [-1,1]){
const x=[81,82,87][id]*d,y=id===2?-50:11
if(id===2&&r===2)for(let j=0;j<3;j++){
const h=19+7*sin(16*a+j*2)
ribbon(u=>[x+6*(j-1)*(1+u)+u*sin(10*u+a*14)*3,y-u*h],8,8,metal,rim,metal+'39')
}
if(r===2){
for(let j=0;j<3;j++){
const theta=j*.28+.45+.05*sin(a*4)
g.save();g.translate(0,-3);g.scale(d,1);g.rotate(theta)
const l=96+6*sin(j*2+4*a)
crete.p('#ffbc3548',-6,-58,0,-l-6,6,-58)
crete.p('#fff0a2',-2,-69,0,-l,2,-69);g.restore()
}
}
}
}
function plates(id,r,t,w,s){
if(!r)return
const {flanks,guard,rim}=kits[r===2?3:id]
const a=reduceMotion?0:t
for(let d of [-1,1]){
const x=[78,83,85][id]*d,y=[7,0,1][id]
g.save();g.translate(x,y+round(w*3-s*4));g.rotate(d*(sin(a*3)*.035+w*.12));flanks[id](0,0,d);g.restore()
const n=r===2?7:0
for(let j=0;j<n;j++){
const q=(a*.53+j/n)%1,px=x+d*(17+sin(j*4+a*3)*7),py=56-q*121
rect(px-1,py,2,3,rim)
if(j%3===1)seg(px-3,py+1,px+3,py+1,'#fffada')
}
}
if(r===2){
g.save();g.translate(0,[48,50,51][id]);g.scale([1,.76,.62][id],id===2?.75:1)
guard();g.restore()
const phase=(a*.58)%1
for(let d of [-1,1]){
const x=8+40*phase,y=61-17*phase
seg(x*d,y,(x+6)*d,y-3,'#fffbd2',2)
}
}
}
function hat(id,x=0,y=0){
if(bossPaint)kits[bossPaint===2?3:id].hat[id](x,y)
}
return {inked,rear,plates,hat}
})()
let localDuo=false
const touches=new Map()
function alive(){return field.cars.filter(c=>!c.finished)}
function place(c){
if(c.placeOut)return c.placeOut
if(mode==='chase')return 1+alive().filter(o=>o.s>c.s).length
return field.order().indexOf(c)+1
}
function initTour(){
const duel=mode==='myth'
$('raceUI').className=duel||localDuo?'tour':''
$('unit').textContent=mode==='chase'?'剩余':'圈'
$('gridSize').textContent=' / '+field.cars.length
touches.clear()
if(!['chase','solo','myth'].includes(mode))return
const t=field.tour={line:-1350,v:0,players:field.cars.slice(0,localDuo?2:1),outs:[],freeze:0}
if(field.cars[7]){
field.cars[7].bodyId=(edition+3)%7;field.cars[7].mod.kit=field.cars[7].bodyId%3
}
for(let c of field.cars)Object.assign(c,{stun:0,safety:0,alert:0,bypass:null,note:'',notice:0})
if(duel&&mission){field.cars[1].bodyId=loadCars[1];if(field.cars[1].mod)field.cars[1].mod.kit=loadCars[1]%3}
if(localDuo){
const c=field.cars[1]
c.s=c.prevS=0;c.l=54;c.lane=1
if(field.track.sand)c.lane=-1,c.l=-54
if((field.hero.l-c.l)*field.mirror>0){
const a=field.hero;[a.l,c.l]=[c.l,a.l];[a.lane,c.lane]=[c.lane,a.lane]
}
c.gridLane=c.lane;field.hero.gridLane=field.hero.lane
t.mate=diceEngine(o=>{
field.scan(o.value,o.pair,c);field.reward(o.combo,c)
if(duel)chargeGun(1,o.value,o.pair)
diceClack(.46,1.4)
},()=>{},gameRandom,c.bodyId%3,kitSound)
c.mod=t.mate.state.mod
}
if(duel)initMyth(t);else initThreats(t)
}
function tourStep(){
const t=field.tour
if(mode==='myth')stepMyth(t)
else stepThreats(t)
if(!t.done&&!(mode==='solo'&&localDuo&&t.players.every(c=>c.finished)))return false
ended=true;active=false;resetPedal()
if(mode!=='myth')recordRace()
if(mode==='myth')award(field,t)
if(mode==='myth'&&t.win){
book.hunts++
if(mission){book.medals=[...new Set([...(book.medals||[]),t.id*3+t.rank])];if(book.targets?.[0])book.targets[0].won=true}
saveGame()
}
overlay();play(t.win===false?237:550,t.win===false?78:1100,.43,.07)
return true
}
function tourResult(){
const t=field.tour,quest=mode==='myth',ko=mode==='chase'
$('overlay').hidden=false
$('headline').textContent=quest?(t.win?'讨伐成功':'追击结束'):ko?(t.win?'最后幸存':'追逐结束'):'双车冲线'
$('summary').textContent=quest?(bosses[t.id][1]+' / '+bosses[t.id][0]+' · '+ranks[t.rank]+(t.stage===2?'\n闪避冲撞 '+(t.evades||0)+' 次   被撞 '+(t.rushHits||0)+' 次':'')+'\n破盾 '+t.breaks+' 次   协同 '+t.sync+' 次\n'+(t.drop?(t.drop.sample?'可试用'+ranks[t.rank]+'扭蛋机':'获得'+ranks[t.rank]+'扭蛋券 ×'+dailyPulls):t.win?'累计讨伐 '+book.hunts+' 次':'剩余生命 '+Math.ceil(100*t.hp/t.maxHP)+'%')+(t.win?'\n'+(t.team[0].guard!=null?guardianGuns[t.team[0].guard]:weapons[t.team[0].k]+' · Lv.'+gunLevel(t.team[0].k)):'')):t.players.map((c,i)=>(localDuo?(i+1)+'P  ':'')+names[c.bodyId]+'   第 '+place(c)+' 名   '+(ko?(c.outTime||field.elapsed):c.finished).toFixed(2)+' 秒').join('\n')
$('summary').textContent+='\n金币  +'+field.paid+'    /    余额 '+book.coins
$('exitRace').textContent=quest?'返回战备':'返回首页';$('resume').textContent=t.drop?'开启扭蛋':'再来一局';$('restart').hidden=true
}
let helpIndex=0
function guideTips(index){
const race=screenId==='race',hunt=race?mode==='myth':['daily','weapon','capsule'].includes(screenId)
const sections=[
['起跑与驾驶','把拉杆拉到底，等三盏灯一起变绿的瞬间松手，完美起步会展开车身并弹射。','按住加速，横滑微调。预警后松手避险，最后 0.2 秒松手或主动贴边通过可获小喷。'],
['骰子与变形','齿轮带动三颗骰子，进入感应区自动结算。六点短喷，对子双喷，五连击触发增压。','三同开启 4 秒全息骰，三个六同亮触发 6 秒专属变形。回收时把能量送到车上。'],
['竞速与远行','经典赛跑三圈。远行自动投骰，可随时抓起甩投。每 5.4 公里 1 金币，离线最多 8 小时。','驾驶随机车辆完成竞速即可收藏。武器在冒险和远行生效，试车不影响战绩。'],
['冒险挑战','战备页可切换首领和难度，选择赛车和武器。每位传奇首领首次击败奖励翻倍。','点一起玩可同屏合作。回首页进入扭蛋大厅，100 金币换 1 枚通用扭蛋币。'],
['破盾与协作','按住加速，轻轻横滑修正方向，停手自动驾驶。预警时松手避险，平衡耗尽后在自己一侧上滑冲撞。','传奇冲撞要按箭头横滑，单松手无效。合击在 0.6 秒内上滑，眩晕延长至 3.5 秒。'],
['同机双人','一人操作起跑杆，发车后左半屏归 1P，右半屏归 2P。各自按住玻璃键帽加速。','电脑 A / L 加速，W / O 冲撞。躲冲撞时 1P 用 S / D，2P 用左右方向键。'],
['试车与收藏','试车场开放全部车型，选择道路和天气。点右上角 666 测试变形，暂停可以重新发车。','按住扭蛋机向下拉到底，松手出球。提前松手不扣币。重复武器用于同款升级，每级消耗一件。']
]
helpIndex=index==null?(hunt?race?4:3:screenId==='lab'||race&&mode==='lab'?6:race&&mode==='chase'?2:0):(index+sections.length)%sections.length
const [name,a,b]=sections[helpIndex]
$('basics').style.display='none';$('tips').hidden=false
$('tips').innerHTML='<h3>'+name+' · '+(helpIndex+1)+' / '+sections.length+'</h3><p>'+a+'</p><p>'+b+'</p>'
$('guidePrev').onclick=()=>guideTips(helpIndex-1);$('guideNext').onclick=()=>guideTips(helpIndex+1)
}
deviceIO.on('keydown',e=>{
if(screenId!=='race'||!active||paused||e.repeat)return
const i=['KeyA','KeyL','KeyW','KeyO'].indexOf(e.code)
if(i<0||(!localDuo&&i%2))return
if(i>1){if(mode==='myth')tryRam(i-2);return}
const id=-10-i;touches.set(id,{p:i,y:680});held.add(id);setPedal()
})
deviceIO.on('keyup',e=>{
if(screenId==='race'&&['KeyA','KeyL'].includes(e.code))lift({pointerId:e.code==='KeyA'?-10:-11})
})
function twinDeck(){
const t=field.tour
rect(0,474,360,246,'#080f19')
for(let i=0;i<2;i++){
const c=t.players[i],drive=i?t.mate:engine,s=drive.state,m=s.mod,col=racers[i]
const depth=s.cap,press=round(10*depth),lit=depth>.22,hot=i?'#eaffff':'#fff4cc',mid=i?'#1787ac':'#cc6a22',lo=i?'#153a54':'#563224'
g.save();g.translate(180*i,0)
bevel(1,475,178,243,10,'#58687b');bevel(2,477,176,240,9,'#273448')
bevel(4,479,172,47,7,'#0c1423')
g.save();if(i){g.translate(180,0);g.scale(-1,1)}
crete.p(mid,6,489,13,482,46,482,36,522,6,522)
crete.p(col,6,489,13,482,44,482,34,518,6,518)
crete.p(hot,6,489,13,482,43,482,42,484,13,484)
for(let j=0;j<7;j++)rect(135+5*j,515,3,3,j<s.combo?col:'#344358')
g.restore()
pixelType((i+1)+'P',i?144:11,491,3,4,'#132236')
for(let j=0;j<3;j++){
const x=47+j*28,lit=s.age[j]<.13
bevel(x,484,25,36,3,lit?col:'#35435a')
bevel(x+1,486,23,33,2,lit?lo:'#1c283e')
pixelType(s.faces[j]||'-',x+5,491,5,5,lit?hot:col)
}
pixelType(String(min(99,m.phase!=='off'?m.points:s.combo)).padStart(2,'0'),i?11:138,491,4,4,m.phase==='off'?col:skyUI)
bevel(3,527,174,187,12,'#0a0f1c')
bevel(6,529,168,182,10,'#415166')
bevel(8,532,164,176,9,'#0a1322')
const y=530+press,foot=y+164,poly=crete.p
g.save();g.translate(0,press)
bevel(11,533,158,158,9,'#0b1422')
g.beginPath();g.rect(14,537,152,150);g.clip()
g.translate(90,612);g.scale(.88,.88);g.translate(-148,-624)
drawRack(s,drive)
for(let [j,b] of drive.bodies.entries())b.glow=.21-(b.ghost?m.age:s.age[j])
dice(drive.bodies,0,i);g.restore()
for(let d of [-1,1]){
const x=d<0?11:168
poly('#03173199',x,y+13,x+12*d*-1,y+23,x-12*d,y+141,x,y+155)
seg(x-10*d,y+23,x-10*d,y+139,'#7bc4de75',2)
seg(x-9*d,y+141,x,y+153,'#dbfaff',2)
seg(x,y+16,x-9*d,y+24,'#b7eeff',2)
}
poly('#03132599',12,y+14,164,y+14,154,y+24,23,y+24)
poly('#6caaca58',13,y+152,24,y+141,155,y+141,166,y+152)
rect(22,y+141,134,2,'#a2deecab')
rect(25,y+21,129,2,'#101523')
for(let b of drive.bodies){
const [u,v]=point(b.p),height=b.p[2]
if(height>1.04)ellipse(90+(u-148)*.88,612+(v-624)*.88,12,7,'#ffffff29')
}
rect(22,y-1,136,1,'#090e18')
bevel(9,foot-7,162,715-foot,5,'#121f34')
bevel(11,foot-5,158,711-foot,4,lit?lo:'#35465c')
for(const d of [-1,1]){
const x=d===1?160:16
rect(x,foot,4,705-foot,'#62758c')
rect(x+1,foot,2,max(0,703-foot),'#96abc0')
}
for(let j=0;j<5;j++)rect(70+j*9,foot,5,max(1,min(3,706-foot)),lit?col:'#161e30')
function rim(x,y,w,h,cut,color,width){
const path=[[x+cut,y],[x+w-cut,y],[x+w,y+cut],[x+w,y+h-cut],[x+w-cut,y+h],[x+cut,y+h],[x,y+h-cut],[x,y+cut]]
for(let j=0;j<8;j++)seg(...path[j],...path[(j+1)%8],color,width)
}
bevel(9,y,162,164,11,lit?(i?'#438eb62a':'#e3a43820'):'#8ccee41e')
rim(7,y,162,162,11,'#111d31',4)
rim(9,y+1,159,160,10,lit?mid:'#7792ab',3)
rim(12,y+4,153,154,9,lit?col:'#3c5673',2)
seg(21,y+1,159,y+1,'#d4e8f1',2)
seg(10,y+12,20,y+2,'#eefaff',2)
rect(10,y+13,2,34,'#d2edff')
for(let d of [-1,1]){
const x=d<0?10:168
for(let j=0;j<3;j++)rect(x-1,y+113-j*9,4,6,depth>.19+j*.24?col:lo)
seg(x,y+142,x,y+151,lit?col:'#9aafc4',2)
seg(x,y+151,x-d*10,y+161,lit?col:'#9aafc4',2)
rect(d<0?21:136,y+161,23,2,lit?hot:'#8d9bb4')
}
g.save();if(i){g.translate(180,0);g.scale(-1,1)}
const z=round(13*depth)
poly('#d5f5ff24',17,y+15,25,y+6,88-z,y+6,17,y+78-z)
poly('#f5ffff25',17,y+85-z,95-z,y+6,103-z,y+6,17,y+93-z)
poly('#bcddff16',74,y+157,163,y+68,163,y+124,130,y+157)
poly('#f0ffff80',21,y+12,26,y+7,62-z,y+7,53-z,y+10)
rect(20,y+15,3,13,'#eefaff85')
g.restore()
for(let j=0;j<2;j++)for(let d of [-1,1]){
const u=142+8*j
seg(89,y+u+1,89+d*11,y+u+6,'#142034d9',3)
seg(89,y+u,89+d*11,y+u+5,lit?col:'#d2e2eeab',2)
}
if(c.finished){rect(9,y+3,162,160,'#0d172cbb');captionAt(mode==='chase'?'已淘汰':'已冲线',90,612,19,col)}
g.restore()
}
}
function splitRoad(){
const t=field.tour,[a,b]=t.players,dist=Math.abs(a.s-b.s)
if(a.finished||b.finished||dist<(t.split?138:205)){
t.split=false;t.camera=a.finished?b:b.finished?a:a.s<=b.s?a:b
coast.draw(field,1,false,t.camera);return
}
t.split=true
for(let i=0;i<2;i++){
t.camera=t.players[i]
g.save();g.beginPath();g.rect(0,237*i,360,237);g.clip();g.translate(0,237*i-120)
coast.draw(field,1,false,t.camera,true);g.restore()
if(!i)rect(0,235,360,3,'#101828')
}
}
function tourHUD(){
const t=field.tour
if(mode==='myth')mythHUD(t)
else{
if(localDuo){
plate(7,8,248,38,6,steel,black)
for(let [i,c] of t.players.entries())captionAt((i+1)+'P  '+(c.placeOut?'出局':c.finished?'冲线':place(c)+'名')+'  '+round(c.v),69+i*120,27,14,racers[i])
if(t.split)for(let i=0;i<2;i++)captionAt(i+1+'P',22,69+201*i,15,racers[i])
}
if(t.tutor>field.elapsed)showAvoidDemo(t)
for(const [i,c] of t.players.entries()){
if(c.finished)continue
const y=t.split?211+i*237:localDuo?439:87
if(c.alert||c.notice>0)warningBadge(localDuo?90+180*i:180,y,c.alert?(Math.abs(c.l-t.hazards[c.seen||0].l)<47?'!  松开避险':'邻道有障碍'):c.note,c.alert||c.stun>0,localDuo?racers[i]:null)
}
}
if((mode==='myth'||localDuo)&&starter.phase!=='race'&&field.elapsed<.94){
plate(37,422,286,39,6,steel,'#111b2e')
const s=starter
const cue=s.phase==='idle'?(localDuo?'共用拉杆 · 三灯变绿松手':'下拉到底 · 三灯变绿松手'):s.lamps===5?'松手发车':s.lamps===4?'冲刺！松手':s.target>=.89?'保持到底 · 等三灯变绿':'下拉到底 · 三灯变绿松手'
captionAt(s.grade||cue,180,441,16,s.lamps===4?'#88ffbf':goldUI)
}
}
function warningBadge(x,y,msg,danger,tint){
const c=danger?'#ff6542':tint||'#70efff',w=max(118,msg.length*16+28)
plate(x-w/2,y-18,w,34,6,c,danger?'#501d25':'#142840')
captionAt(msg,x,y,16,danger&&!reduceMotion&&sin(now*14)>0?goldUI:ivoryMenu)
}
function laneFlash(x,y,t){
x=limit(round(x),25,335)
const p=reduceMotion?.8:.68+.32*sin(15*t)
g.save();g.translate(x,round(y));g.globalAlpha=p
rect(-22,-13,45,27,'#58202b6b')
for(const d of [-1,1])for(const e of [-1,1]){
seg(d*22,e*13,d*12,e*13,'#381628',4)
seg(d*22,e*13,d*22,e*6,'#381628',4)
seg(d*22,e*13,d*12,e*13,'#ffca62',2)
seg(d*22,e*13,d*22,e*6,'#ffca62',2)
}
bevel(-5,-11,11,22,3,'#902434');rect(-2,-8,5,10,'#fff4cf');rect(-2,5,5,4,'#fff4cf')
g.restore()
}
const shale=[
'            111111',
'         11166665611',
'        1665555544561',
'       165554444433461',
'     11655544333433341',
'    165542222221433341',
'    154421333321243321',
'   16332214433321232211',
'   154432153332212211451',
'  1544322153332221134331',
'  1433221143222211433221',
'  132221112222112332221',
'   1111164111111221111',
'      165543221111',
'     1544322221',
'      12221111',
'       111'
]
function sceneryBlock(x,y,kind,night=false){
const ink=[
['#442236','#743636','#a14936','#c9653c','#e98d52','#ffc576'],
['#19273e','#245165','#36747d','#5c9c9a','#91caba','#daebca'],
['#221829','#40304b','#654756','#956050','#ff7733','#ffd786'],
['#19263a','#2c4258','#44627a','#7897ab','#bdd5cc','#fff3cb']
][kind].map(c=>night?nightCol(c):c)
const [i,d,m,b,h,w]=ink
g.save();g.translate(round(x),round(y))
ellipse(5,6,31,13,'#23132468');ellipse(0,5,25,9,'#1c10268c')
for(let j=0;j<14;j++){
const u=round(cos(2.38*j)*(26+j%8)),v=round(sin(2.38*j)*15)
rect(u,v,3+j%3,3,i);rect(u,v-1,2+j%3,2,j%3?b:h)
}
if(kind===0){
shale.forEach((row,r)=>{for(let j=0;j<row.length;j++)if(+row[j])rect(j*2-24,r*2-21,2,2,ink[row[j]-1])})
for(let [x,y] of [[-17,2],[3,-11],[15,-4],[8,-6],[-12,-9]])rect(x,y,3,1,h)
}else if(kind===1){
for(let q=0;q<2;q++){
const u=q?12:-7,y=q?7:-1,v=q?11:18
ellipse(u,y,v,9,i);ellipse(u,y-3,v-1,8,d)
for(let j=-v+3;j<v-2;j+=5){rect(u+j,y-18,4,18, j<3?b:m);rect(u+j,y-15,1,15,h)}
ellipse(u,y-16,v,10,i);ellipse(u,y-18,v-1,8,h);ellipse(u,y-17,v-3,6,b)
for(let j=0;j<16;j++)rect(u+cos(j*.54)*(13-.65*j),y-18+sin(j*.54)*(5-j*.26),3,2,j%2?w:h)
seg(u-8,y-23,u-4,y-19,d,2);seg(u-4,y-19,u-6,y-16,d,2)
}
}else if(kind===2){
for(let j=0;j<12;j++){
const a=j*PI/6
bevel(21*cos(a)-6,14*sin(a)-10,13,15,2,i);bevel(21*cos(a)-5,14*sin(a)-9,11,9,2,m)
}
for(const [y,r,c] of [[1,24,i],[-4,23,b],[-5,21,d],[-6,17,i],[-6,14,h],[-5,11,w],[-5,8,i]])ellipse(0,y,r,round(.65*r),c)
for(const a of [0,2.1,4.2]){seg(7*cos(a),5*sin(a)-5,20*cos(a),14*sin(a)-6,i,5);seg(7*cos(a),5*sin(a)-6,20*cos(a),14*sin(a)-7,m,3)}
}else{
for(const u of [-20,19]){
bevel(u-5,-13,11,24,3,i);rect(u-3,-10,5,16,m);rect(u-3,-10,2,13,h)
rect(u-6,7,14,3,i)
}
bevel(-26,-20,53,23,4,i);bevel(-24,-18,49,19,3,m)
rect(-22,-17,45,5,h);rect(-23,-12,47,10,d)
for(let j=-22;j<=11;j+=11)for(let l=0;l<8;l++)rect(j+4-floor(l*.65),l-11,6,1,j%2?w:night?'#dc6435':'#ee662e')
for(const u of [-19,19]){rect(u-4,-24,9,8,i);rect(u-3,-23,6,5,'#ff8b33');rect(u-2,-23,3,2,'#ffe799')}
}
g.restore()
}
function templeTraffic(t,a){
if(!t.debris&&a>=t.nextRoad&&!t.chain&&!t.weak&&!t.first&&!t.exposed&&!t.blow&&t.nextAttack-a>2.05){
const side=t.bx>202?1:t.bx<158?-1:gameRandom()<.5?-1:1
const travel=limit(t.pace*1.91,360,905)
t.debris={side,x:180+side*53,at:t.scroll+travel*.96,y:-travel*.96,safe:[false,false],passed:[false,false],lucky:gameRandom()<.17}
play(488,850,.16,.052)
}
const o=t.debris
if(!o)return
o.y=t.scroll-o.at
t.nextAttack=max(t.nextAttack,a+2.34)
t.aimX=180-o.side*77
if(o.y>502){
t.nextRoad=a+10-2*t.rank+gameRandom()*5
t.turn=a+.3;t.debris=null
return
}
for(const b of t.team){
const {i,c}=b
if(o.passed[i])continue
if(!o.safe[i]&&o.side===b.side&&!b.down&&(!c.gas||i&&!localDuo)){
o.safe[i]=true;c.v*=.925;c.safety=.45
}
if(o.y<b.y-27)continue
o.passed[i]=true
if(b.down||b.side!==o.side)continue
if(o.safe[i]||Math.abs(b.x-o.x)>43||o.lucky){
b.msg=o.safe[i]?'安全通过':Math.abs(b.x-o.x)>43?'切线通过':'擦过';b.hit=.65
play(510,880,.1,.04)
}else{
c.stun=.8;c.v*=.5;b.msg='碰撞断连';b.hit=.78;kick=.7
const state=i?(t.mate?.state||c.dice):engine?.state
if(state)state.combo=0
play(150,45,.2,.07)
}
}
}
function initThreats(t){
const f=field
t.hazards=[]
for(let i=0;i<(mode==='chase'?6:3);i++){
let u
for(let n=0;n<50;n++){
u=f.lapLength*(.24+.58*gameRandom())
if(f.world.zones.every(z=>u-z.s>1350||z.s-u>1100))break
}
const d=gameRandom()<.5?-1:1
t.hazards.push({s:f.gate+i*f.lapLength+u,d,l:f.track.center+d*39,rock:f.track.sand,roll:f.cars.map(()=>gameRandom())})
}
if(mode==='chase')for(const c of f.cars)if(!c.human)c.cruise+=9
}
function stepThreats(t){
const f=field,dt=1/tickRate
for(let c of f.cars){
if(c.finished)continue
c.stun=max(0,c.stun-dt);c.safety=max(0,c.safety-dt);c.notice=max(0,c.notice-dt)
if(c.safety<=0&&!c.safe)c.bypass=null
const o=t.hazards[c.seen||0]
if(!o)continue
const gap=o.s-c.s
if(gap>max(760,c.v*2.9)&&!c.alert&&!c.safe)continue
if(!o.placed&&c.human){
o.l=limit(round(c.l/54),f.track.sand?-2:-1,2)*54
o.d=o.l===f.track.center?o.d:Math.sign(o.l-f.track.center);o.placed=true
}
if(!c.alert&&!c.safe){
c.alert=1
if(c.human&&!book.firstHazard&&!localDuo){
t.tutor=f.elapsed+2.3;t.tutorRock=o.rock;book.firstHazard=true;saveGame()
}
if(c.human){play(770,495,.18,.055);play(1300,680,.25,.024)}
}
const sideGap=Math.abs(c.l-o.l)
if(c.human&&c.gas&&!c.safe){
c.dangerHeld=sideGap<=46
if(c.dangerHeld)c.onLine=f.elapsed
}
const ai=!c.human&&o.roll[c.id]>.24
if(!c.safe&&(c.human?!c.gas:ai&&gap<650)){
c.lastSecond=c.human&&c.dangerHeld&&sideGap<=46&&gap>=0&&gap-29<=.20*2*c.v
c.safe=true;c.alert=0;c.bypass=Math.abs(c.l-o.l)>48?c.l:f.track.center-o.d*61
c.safety=4.4;c.v*=.935;c.settle=.75
c.note='避让中';c.notice=.5
}
if(c.safe)c.safety=max(c.safety,.22)
if(gap>29)continue
const clear=Math.abs(c.l-o.l)>46||c.safe||c.z>10||o.roll[c.id]<(c.human?.2:.06)
c.note=c.safe?'安全通过':clear?'擦身而过':'撞击 · 断连'
const skim=c.onLine!=null&&!c.safe&&sideGap>46&&sideGap<=58&&f.elapsed-c.lastSwipe<=.52&&f.elapsed-c.onLine<=.65
const jet=c.human&&clear&&!c.stun&&c.z<=0&&(c.lastSecond||skim)
if(jet){
c.note=c.lastSecond?'完美闪避 · 小喷':'贴边 · 小喷'
c.punch=min(5,c.punch+(c.lastSecond?.62:.46))
c.bypass=null;airFx(320,1680,.31,.096);play(301,1120,.23,.048);buzz(12)
}else if(!clear){
if(c.human)scoreBox.duck()
c.stun=.88;c.v*=.47;c.kick=-o.d*118;c.bob=-5;c.vy=22
c.punch=c.reserveTime=c.bank=c.surge=0
const s=c.human?(c.id?t.mate:engine).state:c.dice
if(s)s.combo=0
if(c.human){kick=.9;play(183,37,.29,.11,'sawtooth')}
}else if(c.human)play(480,840,.11,.034)
c.seen=(c.seen||0)+1;c.alert=0;c.safe=false;c.notice=.85;c.safety=jet?0:.18;c.lastSecond=c.dangerHeld=false;c.onLine=-10;c.lastSwipe=-10
}
if(mode!=='chase')return
if(t.last!=null){if(f.elapsed-t.last>.94)t.done=true;return}
t.v=min(548,258+2.95*f.elapsed)
t.line+=t.v*2*dt
const pack=alive().sort((a,b)=>a.s-b.s)
for(const c of pack){
if(c.s-t.line>30||alive().length<=1)break
c.outTime=f.elapsed;c.placeOut=alive().length;c.finished=f.elapsed
t.outs.push(c)
if(c.human){kick=1;play(144,26,.47,.12,'sawtooth')}
}
t.outs=t.outs.filter(c=>f.elapsed-c.outTime<1)
if(alive().length===1||t.players.every(c=>c.finished)){
t.last=f.elapsed;t.win=t.players.some(c=>!c.finished)
}
const closest=min(...t.players.filter(c=>!c.finished).map(c=>c.s-t.line))
if(closest<640&&f.elapsed>(t.roar||0)){play(85,41,.23,.05);t.roar=f.elapsed+.13+closest*.0006}
}
function roadDanger(f,X,Y,cx){
for(const o of f.tour.hazards){
const y=Y(o.s)
if(y< -60||y>530)continue
sceneryBlock(X(o.s,o.l),y,o.rock?0:3,f.world.night)
}
}
function hunterArt(x,y,t,sand,k=1){
g.save();g.translate(round(x),round(y));g.scale(k,k)
const iron='#46556b',bright='#adc2d3',orange=sand?'#e88c23':'#da4324'
plate(-116,8,232,88,9,bright,iron)
for(let d of [-1,1]){
g.save();g.scale(d,1)
plate(84,-5,30,110,6,iron,black)
for(let j=0;j<6;j++)rect(86,round(((t*100+j*17)%102)-3),26,8,'#384254')
plate(51,-9,39,87,7,'#ffca55',orange)
rect(59,2,23,41,inkUI);for(let j=0;j<5;j++)rect(60,5+7*j,20,3,iron)
const light=sin(t*16)>0
ellipse(72,-3,10,9,black);ellipse(72,-4,7,6,light?'#ff8230':'#923326')
if(light){rect(68,-7,7,4,'#fff8bb');ellipse(72,-5,18,15,'#ffad3138')}
if(!sand){
const tip=-32+round(7*sin(t*7))
plate(92,tip,16,70,3,bright,iron);rect(96,tip+3,4,52,ivoryMenu)
for(let j=0;j<3;j++){
const a=tip+j*6
seg(97,a,74,a-14,black,6);seg(75,a-14,56,a-10,black,6)
}
seg(97,tip+5,74,tip-9,'#ef5429',9);seg(74,tip-9,57,tip-6,'#ffa12e',7)
rect(91,tip,15,7,'#ffb943')
}
g.restore()
}
plate(-94,sand?-16:-10,188,47,5,bright,'#1e2433')
for(let d of [-1,1]){
plate(d*69-12,-23,24,11,3,bright,black)
rect(d*69-9,-20,18,6,sin(t*16)>0?'#ff5633':'#9e2622')
rect(d*69-8,-20,13,2,sin(t*16)>0?'#fffbb4':'#f36631')
}
if(sand){
for(let j=0;j<10;j++){
const x=-89+18*j
rect(x,-12,15,39,iron);rect(x,-6,15,9,'#758392')
for(let b=0;b<2;b++){
const y=round((t*117+21*b+(j%2)*10)%42)-14
bevel(x+1,y-6,13,12,2,black);rect(x+3,y-5,9,8,'#a6b1bc');rect(x+3,y-5,9,3,ivoryMenu)
}
}
}else{
bevel(-90,-8,180,35,5,orange);rect(-88,-7,176,5,'#ffcd75')
for(let i=0;i<12;i++)seg(-86+i*15,-1,-76+i*15,15,inkUI,7)
}
plate(-46,33,92,50,4,iron,black)
for(let i=0;i<6;i++)rect(-39,42+i*6,78,3,'#36475d')
for(let side of [-1,1]){
const x=side*70;plate(x-15,34,30,34,3,bright,iron)
rect(x-11,37,22,27,black);rect(x-8,39,16,23,orange)
for(let j=0;j<3;j++)seg(x-7,40+j*7,x+5,43+j*7,black,3)
}
for(let i=0;i<8;i++)rect(-39+i*10,35,6,4,i%2?goldUI:bright)
g.restore()
}
function roadOverlay(f,X,Y,cx){
const t=f.tour,c=t.camera||f.hero
if(mode==='chase'){
const gap=c.s-t.line,y=Y(t.line),time=f.elapsed
if(gap<660){
const a=limit((660-gap)/440,0,1),h=t.split?357:474
for(let i=0;i<12;i++){
const x=27+((i*59+time*72)%302),v=(i*.31+time*1.6)%1
g.globalAlpha=a*.38*(1-v);ellipse(x,h-72*v,15+round(v*17),14,f.track.sand?'#ffac53':'#b8efef')
}
g.globalAlpha=1
const nose=Y(c.s)+min(gap,30+max(0,gap-30)*(t.split?.22:.64))
if(nose<h+75)hunterArt(cx(t.line),nose,time,f.track.sand,f.track.sand?1.12:.92)
else if(gap<490)for(let d of [-1,1]){
const ix=d===1?337:23,iy=h-17
bevel(ix-13,iy-10,26,18,4,inkUI)
for(let j=-1;j<2;j++)rect(ix+j*7-2,iy-6,5,9,(3+sin(time*12))*2>5?'#ff5b34':'#873839')
}
}
for(let o of t.outs){
const u=(time-o.outTime)/.94,xx=X(o.s,o.l),yy=Y(o.s)
if(u>1||yy>580||yy<0)continue
g.save();g.globalAlpha=1-u*u
carPic(o.bodyId,xx+(xx>180?1:-1)*u*124,yy-sin(PI*u)*74,1-u*.35,5*u,0,false,0,0,false)
for(let i=0;i<12;i++)rect(xx+sin(i*8)*66*u,yy-95*u+u*i*7,3,6,i%2?goldUI:ivoryMenu)
g.restore()
}
}
const lead=t.camera||f.hero
const markerY=t.split?182:122
for(const pilot of t.players){
if(pilot.finished||t.split&&lead!==pilot)continue
const o=t.hazards[pilot.seen||0]
if(!o||!pilot.alert||Y(o.s)>markerY+6)continue
laneFlash(X(lead.s+Y(lead.s)-markerY,o.l),markerY,f.elapsed)
}
if(localDuo)for(const o of t.players)if(!o.finished&&(!t.split||o===t.camera)){
const x=X(o.s,o.l),y=Y(o.s)-o.z-55
bevel(x-13,y-10,26,17,3,black);captionAt((o.id+1)+'P',x,y-2,12,racers[o.id]);shape([[x-4,y+7],[x+4,y+7],[x,y+12]],racers[o.id])
}
}
function showAvoidDemo(t){
const u=limit((2.3-t.tutor+field.elapsed)/1.72,0,1),j=round(22*ease((u-.18)*2.2))
plate(59,136,242,45,6,'#ffce59','#101d34')
captionAt('松开油门，自动绕开'+(t.tutorRock?'落石':'路障'),197,158,15,ivoryMenu)
rect(68,141,41,35,'#354055');rect(85,143,16,9,'#fd6f42')
for(let k=0;k<3;k++)rect(85+k*6,144,3,6,ivoryMenu)
const x=94-j,y=170-round(22*u)
for(let d of [-1,1])rect(x+4*d-1,y-5,3,10,black)
bevel(x-4,y-6,9,12,2,goldUI);rect(x-3,y-3,7,4,'#293554')
}
const furyPatterns=[
[['pillar','rush','axe'],['rush','axe','rush'],['axe','pillar','rush','rush']],
[['ray','ray','rush'],['rush','ray','pillar'],['ray','rush','pillar','ray']],
[['fang','rush','fang','pillar'],['rush','fang','fang','rush'],['fang','fang','rush','fang','rush']]
]
function planFury(t,f,a){
if(!t.chain){
const rage=t.hp<t.maxHP*.35
t.pattern=furyPatterns[t.id][rage?2:(t.volley||0)%2]
t.volley=(t.volley||0)+1
t.chain=t.pattern.length
}
f.kind=t.pattern[t.pattern.length-t.chain--]
t.huntBeat++
if(f.kind!=='rush')return
const id=localDuo?(t.rushes||0)%2:0
t.rushes=(t.rushes||0)+1
f.victim=t.team[id].down?1-id:id
const b=t.team[f.victim]
f.dir=b.x<(b.i?248:112)?1:-1
f.goal=(b.i?248:112)+f.dir*39
f.line=(b.i?248:112)-f.dir*18
f.move=0;f.start=a;b.hit=0
f.spots=[f.line]
f.time=Math.max(f.time,a+(t.hp<t.maxHP*.35?1.03:1.23))
t.aimX=f.line
play(116,65,.31,.085);play(346,287,.17,.05,'triangle');buzz([20,40,18])
}
function slipRush(t,i,dx){
const f=t?.blow
if(f?.kind!=='rush'||f.victim!==i||f.safe[i]||t.team[i].down||paused||!active)return
f.move=max(0,f.move+dx*f.dir)
if(f.move>=22){
f.safe[i]=true
const b=t.team[i]
b.c.hand=f.goal;b.c.steerUntil=f.time+.24
play(485,1120,.14,.05);buzz(8)
}
}
function rushPose(t,a){
const f=t.blow?.kind==='rush'?t.blow:t.retreat
if(!f)return
const left=f.time-a
if(left<-.52){t.retreat=null;return}
const ret=limit(-left/.52,0,1),align=limit((a-f.start)/.43,0,1)
const ease=align*(2-align)*(1-ret*ret*(3-2*ret))
const attack=left>0?limit(1-left/.37,0,1)**2:(1-ret)**2
t.bx+=(f.line-t.bx)*ease-(f.safe[f.victim]?f.dir*19*attack:0)
t.by+=(t.team[f.victim].y-39-t.by)*attack-22*ease*(1-attack)
if(left>=0&&left<.37&&!f.launch){f.launch=true;airFx(110,1800,.36,.12);play(85,315,.29,.09,'sawtooth');scoreBox.duck()}
}
function drawRush(t,f,a){
const x=f.line,goal=f.goal,side=f.dir,remaining=max(0,f.time-a),p=limit(remaining/(f.time-f.start),0,1)
const safe=f.safe[f.victim]
const y=round(min(359,t.team[f.victim].y))
rect(x-31,107,62,y-60,'#ff281838')
for(const d of [-1,1]){
rect(x+d*31,107,2,y-60,'#ff4945')
for(let j=0;j<14;j++)rect(x+d*31,106+j*19,2,9,'#ffdda0')
}
for(let i=0;i<4;i++){
const v=133+i*47+(reduceMotion?0:round(a*156)%47)
for(let d of [-1,1])seg(x+d*15,v,x,v+9,'#ff9743',3)
}
rect(goal-20,y-46,40,91,'#0ae3d642')
for(const d of [-1,1])for(const e of [-1,1]){
rect(goal+d*20,y+e*43,3,-e*15,skyUI)
rect(goal+d*20,y+e*43,-d*11,3,skyUI)
}
if(!safe){
for(let j=0;j<2;j++)for(let d of [-1,1]){
const xx=goal+side*(j*12-2)
seg(xx-9*side,y+10*d,xx,y,'#72fffa',4)
}
}
rect(x-29,y+40,58,5,'#180d1b');rect(x-29,y+40,58*p,4,safe?skyUI:goldUI)
}
function rushHint(t){
const f=t.blow,i=f.victim,safe=f.safe[i],x=180,y=92
const color=safe?'#75ffe2':'#ffaf54'
plate(48,65,264,52,7,color,safe?'#07353b':'#441d2a')
const label=(localDuo?(i+1)+'P  ':'')+['蛮牛冲撞','蛇影突袭','恶犬飞扑'][t.id]
captionAt(label,x,y-11,14,color)
captionAt(safe?'已闪开  ·  准备反击':f.dir>0?'按住向右滑':'按住向左滑',x,y+10,17,ivoryMenu)
for(const d of [-1,1])for(let j=0;j<2;j++)for(const k of [-1,1]){
const u=x+d*103+j*10*f.dir
seg(u-f.dir*8,y+k*10,u,y,skyUI,3)
}
}
deviceIO.on('keydown',e=>{
if(mode!=='myth'||!active||paused||e.repeat)return
const n=['KeyS','KeyD','ArrowLeft','ArrowRight'].indexOf(e.code)
if(n<0)return
e.preventDefault()
slipRush(field.tour,localDuo&&n>1?1:0,n%2?31:-31)
})
function ribbon(at,n,radius,tint,core,glow,alpha=1){
const points=[]
for(let j=0;j<=n;j++)points.push(at(j/n))
const opacity=g.globalAlpha
for(let k=0;k<3;k++){
const col=[glow,tint,core][k]
if(!col)continue
for(let j=1;j<=n;j++){
const v=(j-.5)/n
if(k===2&&v>.68)break
const r=max(1,round(radius*(1-v)*[1.85,1,.49][k])),q=floor(r/2)
g.globalAlpha=opacity*alpha*max(0,min(1,(1-v)*2.3))
seg(points[j-1][0]-q,points[j-1][1]-q,points[j][0]-q,points[j][1]-q,col,r)
}
}
g.globalAlpha=opacity
}
function rotaryWake(x,y,phase,heat,level,scale=1,yaw=0){
if(reduceMotion||level<2||heat<.08)return
const length=(level===3?23:17)*scale*heat*(1+.09*sin(phase*2))
const cs=cos(yaw),sn=sin(yaw),proj=scale===1?1:.73
const path=f=>t=>{
const u=scale*(f*(3.1-2*t)+t*(2.7*sin(phase*.42-4.6*t)+2.3*sin(phase*.21-2*t)))
const v=t*length*(f?.73:1)
return [x+u*cs-v*sn,y+proj*(v*cs+u*sn)]
}
ribbon(path(0),11,5*scale,'#f87a32','#ffedac','#ff81312e',heat*.94)
ribbon(path(1),9,1.6*scale,'#ffd17c',null,null,heat*.78)
}
function initMyth(t){
field.cars.splice(2);field.world.zones.splice(0);field.world.intercept=()=>null
Object.assign(t,{stage:1,revive:0,huntBeat:0,hp:1200,maxHP:1200,balance:100,weak:0,exposed:0,first:null,ram:[null,null],sync:0,breaks:0,
nextRoad:6.8,debris:null,nextAttack:6+gameRandom()*2,blow:null,impact:-8,hurt:0,shots:[],bursts:[],bx:180,by:175,aimX:180,turn:1.2,scroll:0,run:0,sway:0,swayV:0,pace:0,surge:0,limit:90})
t.id=mission?.id||0;t.rank=mission?.rank||0
if(mission){
t.hp=t.maxHP=[2020,4420,4600][t.rank];t.limit=[135,300,480][t.rank]
t.nextAttack=4.5
}
t.team=field.cars.map((c,i)=>{
const side=i?1:-1,requested=mission?loadGuns[i]:i?(allAccess?testMateArm:localDuo?nextGun(ownedGuns(),armIndex()):1):armIndex()
const guard=!i&&book.guardGun>=0?book.guardGun:null
if(!i&&book.paintKit>=0)c.paintKit=book.paintKit
const k=guard!=null?guardianBase[guard]:onShelf(requested)?requested:0
c.forced=side;c.lane=side;c.l=54*side;c.s=c.prevS=0
if(i&&!localDuo)c.onRead=(n,pair)=>chargeGun(i,n,pair)
c.onGhost=n=>chargeGun(i,n,false,true)
const drive=i?t.mate?.state:engine?.state
return {c,i,k,guard,drive,side,x:180+side*53,y:365,life:3,down:0,hit:0,roll:0,charge:0,recoil:0,aim:0,
mounts:createMounts(k,side),barrel:0,queue:[],cool:0,base:.4+i*.2,pip:0,lit:0}
})
for(const b of t.team)stepMounts(b,0,0)
}
function tryRam(i){
const t=field.tour
if(!active||paused||!t.weak||t.ram[i]!=null||t.team[i].down)return
const a=field.elapsed
if(t.first!=null&&a-t.first>.60001)return
t.ram[i]=a
if(t.first==null){
t.first=a;t.weak=max(t.weak,.95)
if(!localDuo&&!i)t.assist=a+.2+.32*gameRandom()
}
play(143,659,.27,.07);buzz(10)
}
function shatter(t,a){
scoreBox.duck();airFx(2900,168,.39,.14)
const joint=t.ram.every(v=>v!=null)
t.aimX=t.bx;t.impact=a;t.joint=joint;t.first=null;t.weak=0;t.exposed=joint?3.5:2.5
t.hp=max(0,t.hp-t.maxHP/10);t.breaks++;if(joint)t.sync++
t.freeze=reduceMotion?0:joint?.11:.068;t.hurt=.28;kick=reduceMotion?0:joint?2:1.3
t.nextAttack=a+t.exposed+3+gameRandom()*3
for(let drive of [engine,t.mate])if(drive)for(const b of drive.bodies)b.v[2]+=2.3
play(205,26,.47,joint?.14:.1,'sawtooth');play(806,97,.18,.05);buzz(joint?[35,35,48]:31)
}
const awakenNames=['迷宫震裂','蛇瞳潮汐','三首狱火']
function awakenBoss(t,a){
Object.assign(t,{stage:2,hp:t.maxHP,revive:1.45,balance:100,weak:0,exposed:0,first:null,assist:null,
ram:[null,null],joint:false,blow:null,chain:0,shots:[],bursts:[],debris:null,hurt:0,nextRoad:a+9,
nextAttack:a+3.8,turn:a+1.5,aimX:180,strike:-10,impact:-10,freeze:0})
for(const b of t.team){b.queue=[];b.c.safety=0}
scoreBox.duck();airFx(146,1800,.77,.12);play(76,243,.8,.06);buzz([22,55,32])
}
function stepMyth(t){
const dt=1/tickRate,a=field.elapsed,avg=(field.hero.v+field.cars[1].v)/2
const drive=localDuo||t.team[0].down?avg:field.hero.v
t.scroll+=drive*1.91*dt;t.run+=max(85,avg)/325*dt
t.pace+=(drive-t.pace)*dt*4.4
t.surge+=(limit((drive-t.pace)/73,0,1)-t.surge)*dt*10
if(t.revive>0){
t.revive=max(0,t.revive-dt)
if(a>=t.limit){t.done=true;t.win=false}
return
}
t.hurt=max(0,t.hurt-dt)
templeTraffic(t,a)
if(t.weak>0){
t.weak=max(0,t.weak-dt)
if(!localDuo&&t.assist!=null&&a>=t.assist){tryRam(1);t.assist=null}
if(t.first!=null&&a-t.first>=.78)shatter(t,a)
else if(!t.weak){t.balance=55;t.nextAttack=a+3.8}
}else if(t.exposed>0){
t.exposed=max(0,t.exposed-dt)
t.balance=100*(1-t.exposed/(t.joint?3.5:2.5))
if(!t.exposed){t.balance=100;t.nextAttack=a+3-.45*t.rank+gameRandom()*2}
}else if(!t.blow&&a>=t.nextAttack-(1.78-.29*t.rank)){
const phase=t.hp/t.maxHP
const chain=t.chain>0
if(t.stage!==2)t.chain=chain?t.chain-1:(t.id===2?1:0)+(t.rank&&phase<.8?1:0)+(t.rank===2&&phase<.5?1:0)
t.blow={time:t.nextAttack,kind:chain&&t.id!==2?'axe':t.id===1?'ray':t.id===2?'fang':gameRandom()<.48?'pillar':'axe',safe:[false,false],spots:t.team.map(b=>b.x),ai:gameRandom()<.77}
if(t.stage===2){
planFury(t,t.blow,a)
}
if(t.blow.kind!=='rush'){
const key={axe:769,pillar:475,ray:880,fang:585}[t.blow.kind]
play(key,key*.59,.23,.047)
if(t.stage===2)play(key*.52,key*.9,.13,.035)
}
}
const f=t.blow
if(f){
const u=f.time-a
if(f.kind==='pillar')t.aimX=(f.spots[0]+f.spots[1])*.5
if(u<=1.1&&!f.origin){
f.origin=[t.bx,t.by+32]
play(f.kind==='pillar'?122:232,52,.18,.04)
}
if(u<=0){
const rush=f.kind==='rush'
if(rush){
t.retreat=f;t.aimX=180;t.turn=a+.6
if(f.safe[f.victim]){
t.balance=max(0,t.balance-10)
t.evades=(t.evades||0)+1;t.hurt=.25;play(240,590,.19,.048);buzz(11)
}else{t.rushHits=(t.rushHits||0)+1;kick=reduceMotion?0:1.7;buzz(52);scoreBox.duck()}
}
for(let b of t.team){
if(b.down||rush&&b.i!==f.victim)continue
if(f.safe[b.i]||!rush&&t.stage!==2&&gameRandom()<.17){b.msg=rush?'闪避 · 破衡':f.safe[b.i]?'避开':'擦过';b.hit=.72;continue}
b.life--;b.hit=.88;b.msg=rush?'撞击断连':'受击';b.c.stun=rush?1.06:.8;b.c.v*=.49
const d=b.i?(t.mate?.state||b.c.dice):engine.state
d.combo=0;kick=reduceMotion?0:1.22
if(!b.life){b.down=6;b.queue=[]}
}
if(rush){
const miss=f.safe[f.victim]
play(miss?401:128,miss?67:33,miss?.29:.44,miss?.046:.096,'triangle')
airFx(miss?2200:560,miss?360:120,miss?.28:.42,miss?.077:.16)
if(!miss)diceClack(.95,.53)
}else play(172,41,.34,.09,'sawtooth')
t.strike=a;t.craters=f.spots;t.blow=null
if(t.stage===2)t.nextAttack=a+(t.chain?((rush?1.89:[1.61,1.52,1.48][t.id])-(t.hp<t.maxHP*.35?.10:0)):[3.95,3.65,3.85][t.id])
else t.nextAttack=a+(t.chain?2.03:(t.hp<t.maxHP*.5?5:6.8)-t.rank*.82+gameRandom()*2.5)
}
}else if(!t.debris&&a>t.turn&&!t.weak&&t.first==null){
t.aimX=114+gameRandom()*132;t.turn=a+1.4+gameRandom()*1.4
}
const lateral=t.aimX-t.bx
t.swayV+=(-limit(lateral/46,-1,1)*105-t.sway*105-t.swayV*12)*dt
t.sway+=t.swayV*dt
t.bx+=lateral*dt*(t.debris?6:3)
const stagger=a-t.impact
t.by=165-220*(1-limit((a-.49)/1.42,0,1))**2+sin(a*2)*3+(t.weak?12:0)+(t.exposed?7-14*Math.exp(-stagger*5):0)
if(t.stage===2)rushPose(t,a)
t.tread=(t.scroll-t.by+165)*.087
if(t.exposed&&!reduceMotion)t.by+=sin(stagger*31)*9*Math.exp(-stagger*2.5)
for(const b of t.team){
const {i,c,side}=b
c.stun=max(0,c.stun-dt);c.safety=max(0,c.safety-dt);b.hit=max(0,b.hit-dt)
if(b.down){b.down=max(0,b.down-dt);if(!b.down)b.life=2}
const ai=i&&!localDuo
const targeted=f?.kind==='rush'&&f.victim===i
if(targeted&&ai&&f.ai&&f.time-a<.57)f.safe[i]=true
if(f&&f.kind!=='rush'&&a<f.time&&!b.down&&!f.safe[i]&&(ai?f.ai&&f.time-a<.87:!c.gas)){
f.safe[i]=true;c.safety=f.time-a+.23;c.v*=.92
}
const road=t.debris?.side===side?t.debris:null
const dodge=f&&f.kind!=='rush'&&f.safe[i]&&a<f.time||road?.safe[i]&&!road.passed[i]
b.roll+=((dodge?1:0)-b.roll)*dt*(dodge?9:4.8)
const guided=road?road.safe[i]?180+side*106:road.x:limit(180+side*(53+35*b.roll)+.44*(t.bx-180)+sin(a*2.2+i)*7,73,287)
const steer=c.gas&&!dodge&&!b.down?limit(((c.steerUntil??-1)-a+.2)/.2,0,1):0
if(road&&!road.passed[i]&&steer>=1)road.line=Math.abs(c.hand-road.x)>45?c.hand:null
const auto=road&&!road.safe[i]&&!road.passed[i]&&road.line!=null?road.line:guided
const x=targeted?(f.safe[i]?f.goal:f.line):limit(auto+((c.hand??auto)-auto)*steer,i?209:73,i?287:151)
const slip=targeted?f:t.retreat?.victim===i?t.retreat:null
const swerve=slip?.safe[i]?limit(1-Math.abs(slip.time-a)/.45,0,1):0
const y=336+32*swerve+limit((316-c.v)*.245,-23,29)+b.roll*14+(b.down?30:0)-startKick(field)*54
const since=t.ram[i]==null?99:a-t.ram[i]
const k=since<1.7?(t.first!=null?(.24*limit(since/.23,0,1)+.76*limit((a-t.first-.57)/.15,0,1)):max(0,1-stagger*2)):0
const dx=x*(1-k)+(t.bx+side*23)*k
b.aim=limit((dx-b.x)*.023,-.34,.34)+c.theta*.28
b.x+=(dx-b.x)*dt*14;b.y+=((1-k)*y+(t.by+69)*k-b.y)*dt*17
stepMounts(b,a,dt)
if(b.down||k>.25||a<1.18)continue
b.cool-=dt;b.base-=dt
if((b.queue.length&&b.cool<=0)||b.base<=0){
fireRound(b,a,t)
}
}
for(let q of t.shots){
q.u+=dt/q.period
if(q.u<1)continue
t.hurt=max(t.hurt,q.style===1?.17:.042)
const power=q.p*(q.weapon>=0&&[1,3,2][t.id]===q.style?1.23:1)*(q.stage===2?weaponStats(q.kind).burst:q.stage?1.13:1)
if(t.exposed)t.hp=max(0,t.hp-power*1.5)
else if(t.weak)t.hp=max(0,t.hp-power*.4)
else if(!t.weak){t.balance=max(0,t.balance-power*(q.bonus?weaponStats(q.kind).breaker:.49)/(1+t.rank*.38));t.hp=max(0,t.hp-power*.4)}
addImpact(t,q,t.bx+q.dx,t.by+38,q.style===1?2:1)
if(!t.debris&&!t.chain&&t.balance<=0&&!t.weak&&!t.exposed&&!t.blow){
t.weak=4.2-.72*t.rank;t.ram=[null,null];t.first=null;t.assist=null
if(!localDuo&&gameRandom()<.5)t.assist=a+2.8-.55*t.rank
play(395,970,.27,.065);buzz(14)
}
}
expireRounds(t,dt)
if(t.hp<=0&&t.rank===2&&t.stage===1){
if(a>=t.limit||t.team.every(b=>b.down)){t.done=true;t.win=false;return}
awakenBoss(t,a);return
}
if(t.hp<=0||t.team.every(b=>b.down)||a>=t.limit){t.win=t.hp<=0;t.done=true}
}
function createMounts(k,side){
return (k===8?[-1,1,-1,1]:[0,4,5,7,14].includes(k)?[-1,1]:[side]).map(d=>({d,x:180+side*53+d*32,y:381,
vx:0,vy:0,recoil:0,spin:0,rot:0,trail:[],sample:0}))
}
function cannon(x,y,k,recoil=0,progress=0,scale=1){
const ink='#12182c',metal='#51617e',bright='#c6d1d9',glow=['#64e6ff','#ffc64c','#ff6942'][k]
g.save();g.translate(round(x),round(y));g.scale(scale,scale);g.translate(0,round(3*recoil))
for(let d of [-1,1]){
plate(d*9-3,-6,6,14,2,ink,metal);rect(d*9-2,-5,3,6,bright)
rect(d*9-2,7,4,2,glow)
}
if(k===0){rect(-3,-18,6,15,ink);rect(-2,-17,4,13,metal);rect(-2,-15,4,3,glow)}
if(k===1){
plate(-6,-16,12,16,2,bright,metal);rect(-4,-13,8,10,ink);rect(-3,-12,6,6,'#ed7b2d');rect(-2,-12,4,3,goldUI)
rect(-8,-8,16,3,bright)
}
plate(-8,-7,16,16,3,bright,ink)
if(k===2){
plate(-9,-13,18,13,3,metal,'#25324a')
for(let j=0;j<6;j++){let q=j%3*5-6,w=floor(j/3)*5-11;rect(q,w,3,4,glow);rect(q,w,2,2,'#ffe493')}
}else{
bevel(-6,-6,12,10,2,metal);rect(-4,-5,7,2,bright)
rect(-2,-1,4,4,glow)
}
rect(-6,5,12,2,metal);rect(-6,5,k?12*progress:12,2,glow)
g.restore()
}
let labyrinth
function makeTemple(){
let seed=501
const rand=n=>{seed=(seed*16807)%2147483647;return floor(seed*n/2147483647)}
const {p,bake,gem}=crete
const stone=bake(360,384,0,0,()=>{
rect(0,0,360,384,'#472337')
for(let j=0;j<8;j++)for(let i=-1;i<5;i++){
let x=36+i*72-(j%2)*36,y=j*48
rect(x,y,72,48,'#995348')
bevel(x+1,y+1,71,46,3,'#bd765b')
bevel(x+1,y+2,71,45,3,['#b66651','#ad624f','#ad604d','#b16550'][rand(4)])
for(let w=0;w<48;w++)rect(x+rand(70),y+rand(46),1+rand(5),1+rand(2),rand(2)?'#90404938':'#ffc8752b')
if(rand(4)===1){let u=x+rand(50);seg(u,y,u+6,y+7,'#904849');seg(u+6,y+7,u+3,y+11,'#974f4b');seg(u+3,y+11,u+7,y+15,'#974f4b')}
}
for(let i=0;i<600;i++){
let x=40+rand(277),y=rand(384)
rect(x,y,2+rand(5),1+rand(3),i%2?'#842f335c':'#ffe08e47')
}
for(let j=0;j<8;j++)for(let i=0;i<3;i++){
const x=57+rand(245),y=j*48
seg(x,y,x+rand(14),y,'#7d3d36',1);rect(x+1,y+1,rand(12),1,'#edac71')
}
for(let i=0;i<1700;i++)rect(34+rand(290),rand(384),1,1+rand(3),rand(2)?'#62263a20':'#ffbf7d33')
for(let d of [-1,1]){
g.save();if(d===-1){g.translate(360,0);g.scale(-1,1)}
rect(0,0,20,384,'#593044')
for(let j=0;j<384;j+=32){
rect(2,j,16,31,'#884036')
bevel(3,j,15,28,3,'#cc6032');rect(7,j+1,3,26,'#ffac40')
bevel(17,j,22,32,3,'#602d35');rect(19,j+1,18,29,'#e19958');rect(20,j+2,14,26,'#a45239')
rect(23,j+3,8,24,'#70343b');rect(25,j+5,4,9,'#ebb064');rect(25,j+16,4,9,'#ebb064')
}
rect(39,0,8,384,'#44203777');rect(47,0,2,384,'#ffcb854d')
for(let j=0;j<210;j++){
const x=43+rand(28),y=rand(384)
if(rand(25)>x-44)rect(x,y,rand(5),rand(4),'#58223342')
}
g.restore()
}
for(let i=0;i<3;i++){
const x=179,y=63+128*i
for(let d of [-1,1]){
seg(x,y,x+14*d,y+10,'#ffbc7b73',2)
seg(x,y+6,x+9*d,y+13,'#ffbc7b73',2)
}
}
})
const post=bake(77,139,33,54,()=>{
p('#471f346f',-25,-21,21,-21,43,50,11,82,-24,64)
plate(-23,5,46,48,4,'#f7b65f','#75333b');rect(-21,42,41,5,'#c56938')
for(let i=0;i<5;i++)rect(-19+i*8,-20,7,62,i===4?'#84373a':i<2?'#df8344':'#bf5735')
plate(-25,-35,50,35,6,'#f5a942','#773238');rect(-22,-8,44,5,'#df6836')
plate(-22,-42,44,33,7,'#ffcc6a','#a14932')
bevel(-17,-38,34,26,6,'#652837');bevel(-14,-36,28,21,5,'#f27827');bevel(-10,-35,20,17,6,'#ffcd49')
p('#271e39',-14,0,14,0,14,48,0,62,-14,48)
p('#235484',-12,0,12,0,12,47,0,59,-12,47)
p('#2178a0',-10,1,-2,1,-2,54,-10,46)
rect(-12,2,24,4,'#f2a739');rect(-10,8,2,35,'#e38938');rect(8,8,2,35,'#e38938')
gem(0,26,7,'#f7892b','#ffdb75');rect(-1,36,3,12,'#ffce53')
})
return {stone,post}
}
function templeRoad(t){
if(t.id)return arena(t.id,t.scroll)
if(!labyrinth)labyrinth=makeTemple()
const {stone,post}=labyrinth
for(let y=round(t.scroll)%384-384;y<480;y+=384)stone(0,y)
for(let d of [-1,1]){
const x=d===1?14:346
for(let y=round(t.scroll+(d===1?0:122))%256-256;y<580;y+=256){
post(x,y,d)
for(let i=0;i<6;i++){
let u=(i*.18+now*2.1)%1
rect(x+sin(i*2+u*3)*9,y-29-u*34,3-u*2,10-u*9,i%2?'#fff1a1':'#ffa338')
}
}
}
}
function ringMyth(x,y,r,ratio,c,wide=2,cut=0){
for(let i=0;i<64;i++){
if(cut&&i%8>cut)continue
let a=i*PI/32,b=a+PI/32
seg(x+r*cos(a),y+ratio*r*sin(a),x+r*cos(b),y+ratio*r*sin(b),c,wide)
}
}
function mythStrike(t,a){
const f=t.blow
if(!f||f.kind==='rush')return
const u=limit(1-(f.time-a)/1.78,0,1)
for(let [i,x] of f.spots.entries()){
if(t.team[i].down)continue
const y=345,r=27+round(21*(1-u))
ellipse(x,y,32,21,'#fa422b61')
ringMyth(x,y,33,.7,'#761f31',3);ringMyth(x,y,r,.7,'#ffdd89',2,5)
for(const d of [-1,1])rect(x+d*33-4,y,9,2,'#fff39c')
if(!f.origin)continue
const h=limit(1-(f.time-a)/1.1,0,1),sx=f.origin[0]+(i?51:-51),sy=f.origin[1]
if(f.kind==='ray'){
const end=x+(i?1:-1)*90*(1-h),d=i?1:-1,bank=reduceMotion?0:t.sway*.06
const ox=t.bx+d*51-33*bank,oy=t.by+33+51*d*bank+(reduceMotion?0:3*sin(t.run*3))
seg(ox,oy,end,365,'#52efff4c',8);seg(ox,oy,end,365,'#c0fffc',2)
for(let l=0;l<3;l++){
let p=(h*3+l/3)%1
ellipse(ox+(end-ox)*p,oy+(365-oy)*p,2,4,'#b8fff8')
}
crete.gem(end,365,7,'#339cba','#eaffff');continue
}
if(f.kind==='fang'){
chainJaw(t.bx+(i?51:-51),t.by+32,x,y,h)
continue
}
if(f.kind==='pillar'){
if(h<.57){
const v=h/.57,px=sx+(x-sx)*v,py=sy+(y-sy)*v
seg(px,py,px-(x-sx)*.13,py-(y-sy)*.13,'#ff8c42',3)
crete.gem(round(px),round(py),5,'#ff662d','#fff5b5')
continue
}
const py=round(345+32*(1-h)/.43)
g.save();g.beginPath();g.rect(x-27,293,54,64);g.clip()
ellipse(x+4,py+5,24,12,'#381c3399')
const stone=crete.p
g.save();g.translate(round(x),py)
bevel(-17,-30,34,43,4,'#452636')
for(let j=-2;j<=2;j++){
rect(6*j-3,-30,5,40,j<0?'#d48343':'#9d4e32');rect(6*j-3,-30,2,40,j<0?'#ffda82':'#e49a51')
}
stone('#411e30',-22,-35,-12,-45,12,-45,22,-35,22,-23,11,-16,-12,-16,-22,-23)
stone('#a74a30',-20,-33,20,-33,20,-24,11,-18,-11,-18,-20,-24)
stone('#ffe0a1',-20,-35,-11,-43,11,-43,20,-35,20,-30,10,-24,-10,-24,-20,-30)
stone('#b7703b',-16,-34,-8,-40,8,-40,16,-34,8,-28,-8,-28)
crete.gem(0,-34,7,'#ee5624','#ffdf80')
for(let j=0;j<7;j++){const z=(h-.57)/.43,dx=(j%2?1:-1)*(11+13*z);rect(dx,-11-(j%4)*7*sin(PI*z),3,4,'#f8ac61')}
g.restore()
g.restore()
}else{
if(h>0){
let px=sx+(x-sx)*h,py=sy+(y-sy)*h
ellipse(px,py+9,16,7,'#19172b5c')
for(let d of [-1,1])ribbon(w=>{
const v=h-.14*w,ang=v*PI*3*(i?1:-1)
return [sx+(x-sx)*v+d*13*cos(ang),sy+(y-sy)*v+d*13*sin(ang)]
},14,6,'#f77e37','#ffe392','#ee653329')
g.save();g.translate(round(px),round(py));g.rotate(h*PI*3*(i?1:-1));g.scale(.54,.54);crete.axe(0,-9);g.restore()
}
}
}
}
function drawMyth(){
const t=field.tour,a=field.elapsed,dt=a-t.impact
g.save();g.beginPath();g.rect(0,0,360,474);g.clip();g.imageSmoothingEnabled=false
const zoom=reduceMotion?1:1+.074*(1-limit(t.pace/398+t.surge*.62,0,1))+(t.first!=null?.045:t.weak?.026:0)+.063*max(0,1-dt*2.8)
g.translate(180,234);g.scale(zoom,zoom);g.translate(-180,-234)
templeRoad(t)
if(t.blow?.kind==="rush")drawRush(t,t.blow,a)
if(t.debris&&t.debris.y>-35)sceneryBlock(t.debris.x,t.debris.y,t.id)
if(!reduceMotion){
g.save()
g.globalAlpha=limit((t.pace-245)/250+t.surge*.66,0,.8)
for(let d of [-1,1])for(let j=0;j<9;j++){
const u=(t.scroll*(1+j%3*.22)+j*87)%552-70
rect(180+d*(119+j*7%48),u,2,15+round(37*t.surge)+j%4*4,'#fff0b899')
}
g.restore()
}
const x=round(t.bx),y=round(t.by),u=t.blow?limit(t.blow.time-a,0,1.78):4
const slam=max(0,1-Math.abs(u-1.1)*4.1),wind=u>1.27&&u<1.78?sin((u-1.27)*PI/.51):0
if(a>.49&&!t.exposed){
const c=t.weak?'#ffdb62':'#ffb75d'
ellipse(x,y+29,85,53,'#31163352');ringMyth(x,y+29,86,.62,'#ffcc6b77',2,4)
for(let i=-1;i<=1;i++)crete.gem(x+i*53,y+(i?63:79),4,c,'#fff0ab')
}
if(a>.49){
g.save();g.translate(x,y)
if(t.stage===2){
const rage=t.hp<t.maxHP*.35,glow=rage?'#ff5736':'#f986cb'
for(const d of [-1,1])for(let i=0;i<3;i++){
const h=reduceMotion?18:14+round(8*sin(14*a+i*3+d))+(rage?15:0)
const u=d*(60+i*7)
rect(u,-26-h,3,h,glow);rect(u,-26-h,2,6,'#fff5cb')
}
const dash=t.blow?.kind==='rush'?t.blow:t.retreat
if(dash&&!reduceMotion)g.rotate(-dash.dir*.15*limit(1-Math.abs(dash.time-a)*2,0,1))
}
if(t.debris)g.rotate(limit((t.aimX-x)*.003,-.21,.21))
if(t.exposed&&!reduceMotion){g.rotate(.11*sin(dt*19)*min(1,t.exposed));g.translate(4*cos(dt*25),0)}
crete.enemy(t.run,wind+(t.weak?.28:0),slam+(t.exposed?.45:0),t.hurt,t.stage===2||t.hp<t.maxHP*.42,active,t.sway,reduceMotion?0:(t.exposed?.28:t.weak?.14:0)*sin(a*5)+.2*slam+.58*Math.exp(-dt*7)*sin(dt*20),t.blow?.origin?max(0,1-(1.1-u)*6):0,t.id,t.rank,t.tread)
g.restore()
}
mythStrike(t,a)
if(t.exposed){
const t0=reduceMotion?0:a-t.impact
for(let j=0;j<5;j++){
const s=t0*4+PI*j*2/5,xx=x+45*cos(s),yy=y-72+11*sin(s)
crete.gem(xx,yy,5+sin(s)*2,'#ffac1c','#fff994')
if(!reduceMotion)seg(xx,yy,xx+11*sin(s),yy-3*cos(s),'#ffed81',2)
}
if(!reduceMotion)for(let j=0;j<22;j++){
const s=j*2.4,v=(t0*1.65+j*.23)%1,d=j%2?1:-1
if(t0<.55){
const u=t0/.55,r=44+u*92,X=x+cos(s)*r,Y=y+sin(s)*r*.71+u*u*27
shape([[X,Y],[X+9*cos(s),Y+12*sin(s)],[X+5,Y+6]],j%2?'#a7ffff':'#25baff')
}
const u=x+d*(47+sin(j)*8)+v*sin(s)*11
ellipse(u,y-22-v*48,3+6*v,4+6*v,'#26304c66')
seg(u,y+v*51,u+d*3,y+v*51+5,'#ffbe41',2)
}
}
if(t.strike&&a-t.strike<.39)for(let px of t.craters){
const f=(a-t.strike)/.39
ringMyth(px,342,43*f,.6,'#ffe1a2',2,5)
for(let j=0;j<10;j++){
const w=j*2.4,rx=px+cos(w)*f*47,ry=342+sin(w)*f*33-sin(PI*f)*22
rect(rx,ry,5*(1-f),7*(1-f),j%2?'#ffbc66':'#602a29')
}
}
for(const q of t.shots)drawShot(q,x,y,a,t.team[q.i])
for(let b of t.team){
if(t.ram[b.i]!=null&&a-t.ram[b.i]<.74){
const x=round(b.x),y=round(b.y),l=min(107,round((a-t.ram[b.i])*418))
for(let d of [-1,1]){
const off=x+d*14
crete.p(b.i?'#40deffb8':'#ffbd3bab',off-7,y,off+7,y,off+3,y+l,off-2,y+l*.68)
rect(off-2,y,4,l*.66,'#fffacf')
seg(off+d*12,y,off+d*18,y+l*.74,racers[b.i],2)
}
}
const {i,c,k}=b,xx=round(b.x),yy=round(b.y)
const color=racers[i],pose=gridPose(field,c)
const angle=b.aim+pose.yaw,scale=.86
const body=driveMesh(c,angle,0,c.loadPitch||0,pose)
const cx=xx+pose.dx
if(!i){coast.socket[0]=180+(cx+body.enginePort[0]*scale-180)*zoom;coast.socket[1]=234+(yy+body.enginePort[1]*scale-234)*zoom}
g.save();g.translate(cx,yy);g.scale(scale,scale)
ellipse(0,5,27,27,'#321b3177')
if(pose.live)tyreMist(0,0,pose,angle)
if(!b.down)drawPipes(field,c,body,0,0,angle,a,pose)
if(b.down)g.globalAlpha=.5
g.drawImage(body.surface,-body.origin,-body.origin)
burnoutGrooves(body,pose,0,0)
if(pose.rig||c.mod?.mesh)lightHardware(body,pose.rig||c.mod,0,0,true)
movingTreads(body,c,0,0)
g.restore()
if(!b.down){
if(b.guard!=null)for(const m of b.mounts)floatingGun(36+b.guard,m.x,m.y+m.recoil*3,b.aim,b.guard===1?.76:.58,b.guard===1?(m.d<0?1:2):-1,c.paintKit===16+b.guard)
else drawMounts(b,a)
}
if(t.first==null&&dt>.55&&a>1.24){
const ident=b.down?Math.ceil(b.down)+'秒':b.hit>0?b.msg:i&&!localDuo?'AI':(i+1)+'P'
if(b.hit||b.down)titleAt(ident,xx,yy-47,13,ivoryMenu,color)
shape([[xx-4,yy-36],[xx+4,yy-36],[xx,yy-31]],color)
}
}
for(const p of t.bursts)hitFx(p)
if(dt>=0&&dt<.7){
const w=dt/.7,r=(t.joint?154:106)*(1-(1-w)**3)
if(w<.55)ringMyth(x,y+49,r,.81,'#fff6bb',4*(1-w))
for(let i=0;i<29;i++){
const ang=i*2.4,dr=r*(.54+.48*sin(i*43)**2)
let xx=x+cos(ang)*dr,yy=y+47+sin(ang)*dr*.8+39*w*w
seg(xx,yy,xx+cos(ang)*17*(1-w),yy+sin(ang)*17*(1-w),i%3?goldUI:racers[1],3-3*w)
}
}
g.restore()
}
function mythHUD(t){
const a=field.elapsed
const danger=t.blow&&!t.blow.safe.slice(0,localDuo?2:1).every(Boolean)
const accent=danger?'#ff8452':t.exposed?skyUI:goldUI
const hp=limit(t.hp/t.maxHP,0,1)*(1-(t.revive||0)/1.45)
plate(6,6,247,53,7,t.stage===2?'#ff8147':'#758da6','#101927')
bevel(10,10,30,44,5,t.stage===2?'#862f23':'#273851')
captionAt(t.rank===2?(t.stage===2?'Ⅱ':'Ⅰ'):'◆',25,32,18,goldUI)
captionAt(t.id===2?'刻耳柏洛斯':bosses[t.id][0],46,17,13,ivoryMenu,'left')
captionAt(Math.ceil(max(0,t.limit-a))+'s',242,17,13,goldUI,'right')
for(let i=0;i<10;i++){
const x=46+i*20,w=round(18*limit(hp*10-i,0,1))
rect(x,26,18,14,'#482637')
if(w){rect(x,26,w,14,'#962032');rect(x,26,w,10,t.hurt>.2?'#ffac90':'#ee4143');rect(x,26,w,3,'#ff9981')}
}
const shield=round(143*t.balance/100)
captionAt(t.exposed?'眩晕':t.weak?'失衡':'护盾',46,49,12,t.exposed?goldUI:skyUI,'left')
shape([[78,44],[89,44],[88,51],[83,55],[79,51]],skyUI)
rect(94,45,149,8,'#1d4065')
if(shield){rect(96,46,shield,6,'#1581da');rect(96,46,shield,2,'#93ffff')}
if(t.rank===2){
if(t.revive>0){
plate(38,232,284,60,6,'#ff76b6','#23112e')
titleAt('Ⅱ  '+awakenNames[t.id],180,251,21,'#fff2c2','#ba3163')
captionAt('红区冲撞 · 按箭头横滑',180,277,14,ivoryMenu)
}
}
if(starter.phase!=='race')return
const beat=reduceMotion?0:round(2*sin(a*9))
function hint(x,y,msg,tint,up=false){
const w=msg.length*8+10
titleAt(msg,x,y,16,'#fffce4',tint)
for(let d of [-1,1]){
const u=x+d*(w+beat-3)
for(let pass of [0,1]){
const c=pass?tint:black,r=pass?2:4,o=pass?0:-1
const k=up?0:-6*d
seg(u+o-k,y-6+o,u+o,y+o,c,r)
seg(u+o,y+o,u+o-k,y+6+o,c,r)
}
}
}
if(t.debris){
const r=t.debris,i=r.side===1?1:0
if(r.y<80)laneFlash(r.x,84,a)
if(!r.passed[i]&&!t.team[i].down){
const txt=r.safe[i]?'绕行中':r.line!=null?'已变道':'松开避险'
if(r.y<222&&(!i||localDuo))hint(180+r.side*83,268,txt,r.safe[i]||r.line!=null?skyUI:'#ff985b')
}
}
if(t.stage===2&&t.hp<t.maxHP*.35&&!t.blow&&!t.revive){
bevel(8,61,73,21,4,'#7a182b');captionAt('狂暴连击',44,71,13,'#ffe7ab')
}
if(t.blow?.kind==='rush')rushHint(t)
else if(t.blow||t.weak){
for(let i=0;i<(localDuo?2:1);i++){
if(t.team[i].down)continue
const x=localDuo?90+180*i:180
if(t.blow){
if(t.blow.safe[i]){hint(x,273,'已避开',skyUI);continue}
hint(x,273,'松开避险','#ff9352')
titleAt('!',x,250+beat,21,ivoryMenu,'#ff672c')
}else if(t.ram[i]==null&&(t.first==null||a-t.first<=.6)){
hint(x,274,t.team[1-i].down?'上滑冲撞':'合力上滑',racers[i],true)
for(let j=0;j<2;j++){
const y=253-j*7+beat
for(let d of [-1,1]){
seg(x-1,y-6,x+d*9-1,y,black,5)
seg(x,y-5,x+d*9,y+1,racers[i],3)
}
}
}
}
}else if(t.exposed&&a-t.impact<.88)hint(180,268,t.joint?'合击破盾':'破盾',skyUI)
for(let b of t.team){
const {i,k}=b,x=6+i*177,c=racers[i]
plate(x,422,170,45,5,c,'#101b2d')
bevel(x+3,425,32,22,4,i?'#174056':'#503622')
rect(x+6,447,158,1,'#37485c')
captionAt(i&&!localDuo?'AI':(i+1)+'P',x+20,437,14,c)
for(let j=0;j<3;j++){rect(x+39+j*19,432,16,10,j<b.life?c:steel);if(j<b.life)rect(x+39+j*19,432,16,2,ivoryMenu)}
captionAt(round(b.c.v)+' km/h',x+131,437,12,ivoryMenu)
captionAt(b.guard!=null?guardianGuns[b.guard]:weapons[k],x+36,455,12,ivoryMenu)
const n=specs[k][2]
const label=b.down?'救援 '+Math.ceil(b.down)+'s':(b.lit?'+'+b.pip+'  ':'')+(k?b.charge+' / '+n:'连发')
captionAt(label,x+118,455,13,b.lit?goldUI:c)
}
}
let drawer='',openedAt=0
const racers=['#ffd044','#59e2ff'],weapons=specs.map(w=>w[0])
function openBoard(page){
if(page==='myth')return transition(openDaily)
drawer=page;openedAt=uiTime;buttons=[];uiPrev=null;play(183,395,.105,.06)
}
function flagBand(x,y,n,m,s,c){
for(let j=0;j<m;j++)for(let i=0;i<n;i++)if((j+i)%2===0)rect(x+i*s,y+j*s,s,s,c)
}
function cardArt(x,y,w,h,type,t){
g.save();g.beginPath();g.rect(x,y,w,h);g.clip()
g.translate(x+round(w/2),y+round(h*.55))
if(type===2){rect(-74,-40,148,84,'#452c41');hunterArt(0,0,t,true,.6);g.restore();return}
const ruin=type===1,short=h<75
if(short)g.translate(0,9)
for(let i=0;i<6;i++)rect(-74,-56+i*8,148,8,(ruin?['#984150','#cf5244','#eb6a41','#ff984a','#ffbb56','#ffdd82']:['#193674','#2555a3','#2678bc','#3d9fda','#65c8f2','#baf1fc'])[i])
if(ruin){
ellipse(0,-26,18,18,'#fff4ae')
for(let j=0;j<4;j++)rect(-33+j*3,-27+j*4,66,1,'#ffb953')
}
for(let d of [-1,1]){
g.save();g.scale(d,1)
for(let i=0;i<7;i++){
let z=13+floor(10*sin(i*12+d*3))+i*2
rect(15+i*10,-8-z,13,z+6,ruin?'#9d4140':'#32629a')
rect(15+i*10,-8-z,3,z,ruin?'#e4723b':'#609ac6')
}
if(ruin){
for(let [u,v] of [[27,30],[57,48]]){
rect(u-6,-v,14,v-5,'#472233');rect(u-5,-v,4,v-6,'#ae4d35')
rect(u-9,-v,20,6,'#512234');rect(u-9,-v,20,2,'#e97838')
rect(u-9,-v,4,5,'#ffbb55');rect(u-4,-v+9,2,6,'#ffc466')
}
}else{
rect(0,-13,75,13,'#3bafd2');rect(0,-13,72,2,'#d4fbfc')
for(let i=0;i<4;i++)rect((i*21+floor(t*14))%71,-11+2*i,10,1,'#b8ecfd')
rect(29,-31,41,3,'#ecfbfd');rect(38,-34,28,3,'#ccf3ff')
}
g.restore()
}
rect(-74,-6,148,65,ruin?'#b85535':'#21365a')
shape([[-18,-13],[18,-13],[129,47],[-129,47]],ruin?'#632e39':'#354569')
for(let d of [-1,1]){
for(let i=0;i<8;i++){
const v=((t*1.28+i/8)%1)**2,xx=d*(15+91*v),yy=-13+60*v
seg(xx,yy,xx+d*(6+27*v),yy+4+16*v,i%2?'#f6dda4':ruin?'#d45632':'#3599db',1+round(3*v))
}
}
if(!ruin){
rect(-74,-50,148,16,'#15233c')
flagBand(-74,-50,37,4,4,'#e4f4ff')
for(let i=0;i<4;i++)rect(-71+i*38,-33,27,2,'#ffca4a')
}else{
for(let i=0;i<13;i++){
const age=(t*.51+i*.173)%1
rect(round(sin(i*13)*68),40-age*87,2,3,i%3?'#ffb253':'#fff2a5')
}
for(let d of [-1,1])seg(d*9,-18,d*7,-28,'#502234',2)
crete.gem(0,-31+round(sin(t*3)),6,'#ff843b','#fff9ac')
}
if(short)g.scale(.78,.78)
for(let d of [1,-1]){
const u=d*(ruin?26:24)+round(4*sin(t*2+d)),v=round((d>0?1:15)+sin(t*4+d)*2),scale=d>0?.82:1.06
const angle=ruin?-.27*d:2.54+.07*sin(t*3)
if(ruin){
for(let q of [-1,1])seg(u+q*9,v+10,u+q*9+d*6,v+26+round(4*cos(t*36+q)),q>0?'#ffc652':'#fff8cb',3)
}
carPic(d===1?6:0,u,v,scale,angle)
}
if(ruin){
for(let d of [-1,1]){
const f=(t*1.8+d*.2)%1
if(f<.58)seg(d*(45-f*66),-7-f*34,d*(38-f*66),-11-f*34,'#fff0a8',2)
cannon(d*51,round(-3+sin(t*4+d)*3),0,0,0,.66)
}
}
g.restore()
}
function modeCard(x,i,t){
const y=418,w=156,c=i?'#ff7943':goldUI
pad(x,y,w,120,'#121c33',i?'#ffa65c':'#ffe18a')
cardArt(x+5,y+5,w-10,75,i,t)
rect(x+4,y+79,w-8,3,inkUI)
bevel(x+4,y+82,w-8,34,4,c)
rect(x+8,y+82,w-16,2,'#fff0af')
rect(x+9,y+113,w-18,2,i?'#b33c2c':'#cf7120')
const text=i?'冒险模式':'竞速模式'
captionAt(text,x+78,y+99,20,inkUI,'center',900)
bind(x,y,w,120,()=>openBoard(i?'myth':'road'),text)
}
function headIcon(x,y,c){
bevel(x-10,y-9,21,20,6,black);bevel(x-8,y-7,17,16,5,c)
rect(x-4,y-6,7,2,ivoryMenu);bevel(x-3,y-2,13,9,2,black);rect(x,y,8,2,'#638ba6');rect(x-6,y,2,4,inkUI)
}
const ivoryMenu='#fff4d7'
function joinButton(x,y,two,kind){
const c=two?skyUI:goldUI
pad(x,y,72,85,'#243751',c)
if(two)headIcon(x+28,y+25,goldUI)
headIcon(x+(two?44:36),y+29,c)
const title=two?'双人':'单人'
captionAt(title,x+36,y+60,18,ivoryMenu)
bind(x,y,72,85,()=>transition(()=>quickRace(kind,two)),title)
}
function modeBoard(t){
const myth=drawer==='myth',u=reduceMotion?1:limit((uiTime-openedAt)/.17,0,1)
rect(0,0,360,720,'#080d1b88')
if(u<1){
g.save();g.globalAlpha=1-u
bevel(myth?186:18,418,156,120,8,'#fff6d9ac')
g.restore()
}
g.save();g.translate(0,round(47*(1-u)**3))
if(allAccess){
pad(10,207,340,86,'#142239','#6989a6')
btn(259,226,76,46,'选车',()=>chooseItem('grid',testCar,k=>testCar=k))
bind(10,207,247,86,()=>chooseItem('grid',testCar,k=>testCar=k),'起跑车辆')
if(testCar>=0)carPic(testCar,67,250,.94,2.5)
const x=testCar<0?133:174
captionAt('测试车  /  1P',x,233,13,dimUI)
titleAt(testCar<0?'随机车辆':names[testCar],x,260,19)
}
if(!myth){
pad(13,304,334,256,'#121e32','#658fae')
titleAt('竞速模式',31,337,22,ivoryMenu,goldUI,'left')
btn(267,319,62,35,'返回',()=>openBoard(''))
for(let j=0;j<2;j++){
const x=24+j*160,col=j?skyUI:goldUI
pad(x,369,151,161,'#233753',col)
cardArt(x+4,373,143,81,0,t)
headIcon(x+(j?33:40),477,col)
if(j)headIcon(x+46,482,goldUI)
captionAt(j?'双人':'单人',x+98,480,21,ivoryMenu)
captionAt(j?'同屏对决':'挑战车阵',x+76,512,13,col)
bind(x,369,151,161,()=>transition(()=>quickRace('solo',!!j)),j?'双人':'单人')
}
g.restore();return
}
pad(10,305,340,373,'#131f35','#6887a7')
titleAt(myth?'冒险模式':'竞速模式',28,340,24,'#fffbe3','#ffbf42','left')
btn(267,320,66,38,'返回',()=>openBoard(''))
for(let j=0;j<2;j++){
const y=374+j*119
if(myth&&j){
weaponRow(y)
continue
}
const k=myth?'myth':j?'chase':'solo'
pad(23,y,314,105,'#1e2c46','#41536d')
cardArt(27,y+3,143,60,myth?1:0,t)
captionAt(myth?'红岩迷宫':'经典竞速',98,y+82,19)
joinButton(177,y+9,false,k);joinButton(256,y+9,true,k)
}
if(myth&&allAccess){
captionAt('队友  /  2P',38,640,14,skyUI,'left')
captionAt(weapons[testMateArm],163,640,16,ivoryMenu)
btn(222,617,100,46,'换武器',()=>chooseItem('gun',testMateArm,k=>testMateArm=k,'2P 选择武器'))
}else captionAt(myth?'单人有 AI 队友 · 失衡时上滑冲撞':'自动驾驶 · 随时换车 · 离线继续远行',180,641,15,'#fff1be')
g.restore()
}
function weaponRow(y){
pad(23,y,314,105,'#1e2c46','#41536d')
const idx=armIndex(),available=ownedGuns()
weaponArt(idx,61,y+50,2.44,1.10)
captionAt(weapons[idx],102,y+36,18,ivoryMenu,'left')
captionAt(allAccess?'1P 已装备':'已收藏 '+available.length+' / '+liveGuns.length,102,y+67,14,skyUI,'left')
btn(222,y+29,100,46,available.length>1?'换武器':'获取方式',()=>{
if(available.length===1)return notifyHub('首页扭蛋大厅可抽取武器')
chooseItem('gun',idx,k=>{book.arm=k;saveGame()})
})
}
function armIndex(){return onShelf(book.arm)&&book.arms.includes(book.arm)?book.arm:0}
let hubPaused=false
let field,engine,active=false,ended=false,paused=false,sound=true
const testing=/(?:^|[?&])demo=666(?:&|$)/.test(deviceIO.query||'')
const plowTest=testing&&/[?&]car=iron(?:&|$)/.test(deviceIO.query)
let kartIndex=plowTest?1:0,nextDemo=0,screenId='race',mode=testing?'demo':'solo',course=0,edition=kartIndex,skyChoice='',fresh=false
let trackIndex=0,now=0,prev=null,left=0,sparks=[],reaction=0,kick=0,caption='',lastBeat=-3,passAt=-9,passCount=0
let audio,motor,gain,windGain,windFilter,rainGain,noiseBuf,mutedUntil=0,motorGear=1,shiftTime=0,lastRam=0,primed=false
function windSound(){
if(!audio.createBuffer)return
const hz=audio.sampleRate,buf=noiseBuf=audio.createBuffer(1,hz,hz),samples=buf.getChannelData(0)
let seed=417
for(let i=0;i<hz;i++){seed=Math.imul(seed,16807)>>>0;samples[i]=seed/2147483648-1}
const wind=audio.createBufferSource()
wind.buffer=buf;wind.loop=true;windFilter=audio.createBiquadFilter()
windFilter.type='bandpass';windFilter.Q.value=.68
windGain=audio.createGain();windGain.gain.value=0
wind.connect(windFilter);windFilter.connect(windGain);windGain.connect(audio.destination);wind.start()
const rain=audio.createBufferSource();rain.buffer=buf;rain.loop=true;rain.playbackRate.value=.7
const rainFilter=audio.createBiquadFilter();rainFilter.type='lowpass';rainFilter.frequency.value=850
rainGain=audio.createGain();rainGain.gain.value=0
rain.connect(rainFilter);rainFilter.connect(rainGain);rainGain.connect(audio.destination);rain.start()
}
const reduceMotion=!!deviceIO.reduced
const maps=[['coast','晴空','海岸'],['desert','夕照','红岩'],['coast','雨夜','雨夜'],['desert','月夜','月夜']]
function unlock(){
try{
if(!audio){
audio=deviceIO.audio();motor=audio.createOscillator();gain=audio.createGain()
gain.gain.value=0;motor.type='triangle';motor.connect(gain);gain.connect(audio.destination);motor.start();windSound()
}
if(sound&&!paused&&!hubPaused)audio.resume()
}catch{}
}
function play(freq,end,time,level=.04,type='triangle'){
if(!audio||!sound||paused)return
const a=audio.createOscillator(),v=audio.createGain(),t=audio.currentTime
a.type=type;a.frequency.setValueAtTime(freq,t);a.frequency.exponentialRampToValueAtTime(end,t+time)
v.gain.setValueAtTime(level,t);v.gain.exponentialRampToValueAtTime(.0001,t+time)
a.connect(v);v.connect(audio.destination);a.start(t);a.stop(t+time)
}
function airFx(from,to,duration,peak=.045,q=1.1){
if(!noiseBuf||!audio||!sound||paused||hubPaused)return
const at=audio.currentTime,src=audio.createBufferSource(),filter=audio.createBiquadFilter(),amp=audio.createGain()
src.buffer=noiseBuf;filter.type='bandpass';filter.Q.value=q
filter.frequency.setValueAtTime(from,at);filter.frequency.exponentialRampToValueAtTime(to,at+duration)
amp.gain.setValueAtTime(.0001,at);amp.gain.exponentialRampToValueAtTime(peak,at+min(.04,duration*.18))
amp.gain.exponentialRampToValueAtTime(.0001,at+duration)
src.connect(filter);filter.connect(amp);amp.connect(audio.destination);src.start(at);src.stop(at+duration)
}
function buzz(ms){if(!reduceMotion)deviceIO.buzz?.(ms)}
let lastClack=-9
function diceClack(u=.5,tone=1){
if(sound&&audio)scoreBox.duck()
if(!audio||!sound||paused||!noiseBuf||now-lastClack<.028)return
lastClack=now
const t=audio.currentTime,level=.012+.05*min(1,u)
const src=audio.createBufferSource();src.buffer=noiseBuf
src.playbackRate.value=.9+soundRandom()*.35
const bp=audio.createBiquadFilter();bp.type='bandpass';bp.Q.value=1.1
bp.frequency.value=(1700+soundRandom()*900)*tone
const ng=audio.createGain()
ng.gain.setValueAtTime(level,t);ng.gain.exponentialRampToValueAtTime(.0001,t+.045)
src.connect(bp);bp.connect(ng);ng.connect(audio.destination)
src.start(t,soundRandom()*.7);src.stop(t+.06)
const body=audio.createOscillator(),bg=audio.createGain()
body.type='triangle';body.frequency.setValueAtTime((640+soundRandom()*260)*tone,t)
body.frequency.exponentialRampToValueAtTime(240*tone,t+.05)
bg.gain.setValueAtTime(level*.55,t);bg.gain.exponentialRampToValueAtTime(.0001,t+.055)
body.connect(bg);bg.connect(audio.destination);body.start(t);body.stop(t+.06)
}
function diceLaunch(quality=.5){
if(!audio||!sound||paused)return
const t=audio.currentTime
play(180+quality*160,720+quality*520,.16,.055,'square') // spring eject
if(noiseBuf){ // whoosh: band-passed noise sweeping up then away
const src=audio.createBufferSource();src.buffer=noiseBuf
const bp=audio.createBiquadFilter();bp.type='bandpass';bp.Q.value=.9
bp.frequency.setValueAtTime(500,t);bp.frequency.exponentialRampToValueAtTime(3200,t+.12)
bp.frequency.exponentialRampToValueAtTime(700,t+.3)
const ng=audio.createGain()
ng.gain.setValueAtTime(.0001,t);ng.gain.exponentialRampToValueAtTime(.05,t+.05)
ng.gain.exponentialRampToValueAtTime(.0001,t+.32)
src.connect(bp);bp.connect(ng);ng.connect(audio.destination)
src.start(t,soundRandom()*.5);src.stop(t+.35)
}
deviceIO.wait(()=>diceClack(.85,1.1),110) // dice land in the tray
deviceIO.wait(()=>diceClack(.6,.85),190)
}
let lastScan=-3
const freeSparks=[]
function scatter(x,y,n){
if(!reduceMotion&&sparks.length<48)for(let i=0;i<n;i++){
const f=freeSparks.pop()||{}
f.x=x;f.y=y;f.dx=cosmeticRandom()*124-62;f.dy=-cosmeticRandom()*156-28;f.life=.12+cosmeticRandom()*.18
sparks.push(f)
}
}
function advanceSparks(dt){
let w=0
for(const f of sparks){
f.x+=dt*f.dx;f.y+=dt*f.dy;f.dy+=390*dt;f.life-=dt
if(f.life>0)sparks[w++]=f
else if(freeSparks.length<64)freeSparks.push(f)
}
sparks.length=w
}
function impact(type,u,[x,y]){
if(type==='floor'){diceClack(u*.85,.62);return}
if(type==='pump'){
play(138+u*80,36,.23,.1);play(860,147,.085,.042,'sawtooth')
if(!reduceMotion&&u>.65)deviceIO.buzz?.(13)
reaction=max(reaction,u)
scatter(68,646,u*8);scatter(292,646,u*8)
return
}else diceClack(u,1.05)
scatter(x,y,u*8)
}
function score({index,value,pair,combo,triple}){
if(mode==="myth")chargeGun(0,value,pair)
lastScan=now
diceClack(.75,1.25) // die settles into the sensing window: crisp knock
if(triple&&value===6){play(660,1320,.32,.05);deviceIO.wait(()=>play(990,1980,.4,.045),90)}
const saved=field.scan(value,pair),chain=field.reward(combo)
const reward=pair&&value===6?'双六增压':pair?'对子双喷':value===6?'六点短喷':chain?'连击增压':''
if(reward){
lastBeat=now;caption=reward+(saved?' · 待出弯':'')
play(pair?652:498,pair?1150:861,.146,.045);buzz(pair?14:7)
scatter(engine.bodies[index].stamp?.x??point(engine.bodies[index].p)[0],scanY,pair?9:5)
}else play(247+value*41,186+value*42,.073,.021)
reaction=max(reaction,value/6)
}
function kitSound(event,m){
if(event==='lock'){scoreBox.duck();airFx(240,3100,.36,.078);
play(210,59,.14,.12,'square');play(890,1690,.35,.05)
scatter(75,511,7);scatter(210,511,7);buzz(20)
}else if(event==='spawn')play(348,886,.22,.046)
else if(event==='return')play(318,1240,.94,.037)
else if(event==='impact'){play(286,75,.19,.09);buzz(12)}
else if(event==='release'){play(80,468,.48,.12)}
else{
const f=410+34*m.last+87*m.level
play(f,f*1.23,.12,.042)
if(event==='upgrade'){play(f*1.5,f*2,.25,.043);buzz(9);scatter(178,504,8)}
}
}
function setKart(){
if(testing&&mode==="demo")edition=kartIndex
const car=$('car')
car.innerHTML=models[edition].name+' <span class="swap"><i></i><i></i></span>'
car.style['--paint']=['#ff5036','#32daee','#ffca38'][kartIndex]
for(let c of field.cars)c.bodyId=c.id===0?edition:c.id===edition?0:c.id
for(let c of field.cars)if(c.id&&c.mod)c.mod.kit=c.bodyId%3
if(mode==="solo"||mode==="chase")field.hero.paintKit=book.paintKit
if(mode==='lab')field.hero.paintKit=testSkin
const four=!localDuo&&field.hero.paintKit>=16
engine=diceEngine(score,impact,gameRandom,four?field.hero.paintKit-13:kartIndex,kitSound)
field.hero.mod=engine.state.mod
}
function grid(){
$('podium').hidden=true
$('exitRace').hidden=false
active=ended=paused=false;passCount=left=kick=reaction=0;lastBeat=passAt=-10;prev=null;sparks=[]
const [theme,sky,label]=maps[trackIndex],practice=mode==='lab',iron=practice&&course===3
field=createCircuit({theme,sky:skyChoice||sky,events:true,grid:true,seed:plowTest||iron?238:circuitSeed(),duo:localDuo,knockout:mode==="chase",laps:practice||mode==="chase"||mode==="myth"?Infinity:3,lapMeters:practice?900:undefined})
if(practice){
const t=field.track,w=field.world
if(course!==1){t.bend=()=>0;t.camera=()=>()=>0}
w.zones.splice(0)
if(course===2)for(let j=0;j<7;j++)w.zones.push({type:'ramp',s:460+j*910,l:t.center,half:t.half,len:160})
if(!iron)for(const o of field.cars.slice(1))o.finished=1
if(iron)field.hero.s=field.hero.prevS=-320
if(iron&&(testSkin===17||testSkin===19)){
field.hero.s=field.hero.prevS=0
for(const o of field.cars.slice(1)){
const lane=(testSkin===17?[0,0,1,0,-1,0,1]:[0,0,2,1,-1,0,2])[o.id]
const s=testSkin===17?300+144*(o.id-1):o.id===1?475:o.id===2?514:530+o.id*88
Object.assign(o,{l:lane*54,lane,s,prevS:s,pace:22,settle:2.7,burst:1.72,power:1.5})
}
}
}
$('special').hidden=!practice
$('pos').hidden=practice
if(plowTest)field.hero.s=field.hero.prevS=-320
resetStart();lastScan=-3;finger=null;held.clear();tray.className=''
field.hero.look=2.28
nextDemo=plowTest?1.59:2.85;motorGear=1;shiftTime=lastRam=0;primed=false;setKart();initTour()
$('overlay').hidden=true;$('map').innerHTML=label+' <span class="swap"><i></i><i></i></span>'
$('map').disabled=mode==='lab'||mode==='myth';$('map').ariaLabel='选择赛道';$('restart').hidden=false;$('tray').ariaLabel='向下拉动起跑杆，三灯同时变绿再松手'
}
function go(strength=1.63,double=false){
if(active||ended)return
active=true
if(allAccess&&mode==='myth'&&field.tour.rank===2&&deviceIO.query.includes('fastBoss'))field.tour.hp=60
if(starter.phase!=='open'){starter.phase='race';engine.begin()}
field.boost(strength,2.03,0,double)
if(field.tour?.mate){const c=field.cars[1];c.burst=2.03;c.power=strength;c.kind=0;if(double){c.afterburn=.2;c.secondJet=.31};if(starter.phase==='race')field.tour.mate.begin()}
$('map').innerHTML=maps[trackIndex][2];$('map').disabled=true
tray.className='racing';tray.ariaLabel='按住任意位置加速，自动漂移，预警时松手避险'
if(finger){held.add(finger.id);touches.set(finger.id,{p:finger.p,y:650})}
setPedal()
play(277,912,.26,.05)
}
function display(id,value){if($(id).innerHTML!==value)$(id).innerHTML=value}
function hud(){
const {combo}=engine.state,h=field.hero
$('speed').textContent=round(h.v);$('rank').textContent=plowTest&&!active&&!ended?7:field.rank;$('num').textContent=field.lapOf(h)+'/3'
const s=starter
const turn=Math.abs(field.bend(h.s+196))>.51
let title=h.z>0?'腾空':h.exitTime>0?'出弯喷射':h.drifting?(h.bank?'蓄喷漂移':'自动漂移'):now-lastBeat<.68?caption:now-passAt<.66?'超越！':h.reserveTime>0?'持续增压':field.track.name
let sub=h.drifting?(h.bank?'已蓄 '+h.bank.toFixed(1)+' 秒 · 出弯释放':'出弯自动喷射'):!h.gas?'按住屏幕加速':mode==='chase'?'剩余 '+alive().length+' 辆':'剩余 '+Math.ceil(field.remaining)+' m'
let name=''
if(s.phase==='idle'){
name='拉杆到底  ·  三灯同时变绿再松手'
}else if(s.phase==='spin'){
const ready=s.target>=.89,green=s.lamps===4
title=green?'冲刺！':s.lamps===5?'已错过':'预备…'
sub=green?'现在松手':ready?'保持到底':'拉杆到底'
name=s.lamps===5?'松手发车':green?'现在松手！':ready?'保持到底  ·  等三灯变绿':'拉到底  ·  三灯同时变绿再松手'
}else if(s.phase==='locked'||s.phase==='open'){
title=s.grade;sub=s.note||'等待发车';name=s.phase==='locked'?'滚轮锁定':'起步  /  '+s.note
}
const m=h.mod,kit=currentKit()
$('car').hidden=s.phase!=='idle'||mode!=='demo'
$('hint').className=''
if(s.phase==='idle'){
title=currentKit().name+' · '+(skyChoice||field.world.rule)
sub=(plowTest?'冲铲试车 · ':testing?'666 试车 · ':'')+'下拉起跑杆，三灯变绿松手'
}else if(s.phase==='race'&&m.phase!=='off'&&m.phase!=='close'){
$('hint').className='special'
const badge=String(m.digit).repeat(3),name=m.ultimate?kit.part:'好运双喷'
const effect=m.ultimate?kit.trait:'蓝焰推进'
const next=m.level<2?[6,14][m.level]:m.ultimate&&m.level===2?20:null
title=m.phase==='lock'?badge+' · '+(m.ultimate?'全息大招':'好运时刻'):m.held?'出弯自动释放':h.ramGlow>0?'冲铲命中！':h.prey?'冲铲追击':name+' · '+m.points+' 点'
sub=m.phase==='lock'?'全息投影启动':m.phase==='roll'?(m.seconds-m.ticks/tickRate).toFixed(1)+' 秒  ·  '+(next?'下档 '+next+' 点':'改装完成'):m.phase==='return'?'回收动力':m.held?'推进力已保留':effect
if(m.ultimate&&m.kit>=3)[title,sub]=spiritHint(h,m,sub)
}else if(s.phase==='race'&&primed){title='双六 · 蓄压';sub='再来一个 6'}
if(h.launched>0){title='被铲起！';sub='落地后短暂防护'}
$('panel').hidden=mode==='myth'||localDuo||s.phase==='race'||(s.phase==='open'&&s.openTime>=coverOpen)
if(field.tour){
if(mode==='chase'){$('num').textContent=alive().length+' 辆';$('rank').textContent=place(h)}
if(active&&s.phase==='race'&&mode==='chase'&&!h.drifting&&m.phase==='off'){
title=field.track.sand?'矿机追击':'港口清障';sub='领先追逐者 '+max(0,round((h.s-field.tour.line)/7.2))+' m'
}
}
if(mode==='lab'){
$('num').textContent='∞'
$('special').textContent=m.phase==='off'?'666':'大招'
$('special').disabled=m.phase!=='off'
if(m.phase==='off'){title=zonesLab[course];sub='按住加速 · 点右上 666'}
}
display('hint',title+'<small>'+sub+'</small>')
display('panel',name)
const flying=!reduceMotion&&m.phase==='return'&&m.ticks>returnTicks*.53
$('hint').style.visibility=flying?'hidden':'visible'
$('combo').hidden=combo<2||flying
if(combo>=2){
display('combo','<strong>×'+combo+'</strong> 连击')
$('combo').style.color=combo>=8?'#ff6143':combo>=5?'#ff932c':combo>=3?'#ffcf39':'#fff3d8'
$('combo').style.transform='translateX(-50%) rotate(-5deg) scale('+(.87+.034*min(combo,9)+(reduceMotion?0:max(0,.24-(now-lastScan))))+')'
}
if(mode==='myth'||mode==='chase'||localDuo)return
rect(0,470,360,4,black);rect(0,470,round(360*limit(1-(field.gateAt(field.lapOf(h))-h.s)/field.lapLength,0,1)),3,amber)
}
function openGuide(){
if(hubPaused)return
$('guideHeading').textContent=screenId==='race'?'比赛暂停':'游戏暂停'
if(screenId!=='race'){hubPaused=true;audio?.suspend()}
const kit=screenId==='race'?currentKit():models[selected]
$('guideKit').textContent=(mode==='lab'&&testSkin>=0?paintFleet[testSkin]:kit.name)+' · '+kit.part+'，'+kit.trait+'。'
const inRace=screenId==='race'&&!ended
$('guideRestart').hidden=!inRace
$('guideExit').hidden=!inRace
$('guideExit').textContent=mode==='myth'&&mission?'返回战备':mode==='lab'?(testSkin>=0?'返回车辆详情':'返回试车场'):'返回首页'
guideTips()
$('guide').hidden=false
}
function closeGuide(){
if(hubPaused){hubPaused=false;uiPrev=null;unlock()}
$('guide').hidden=true
if(screenId==='race'&&paused&&!ended){paused=false;prev=null;unlock()}
}
$('guideBtn').onclick=()=>{unlock();openGuide()}
$('guideClose').onclick=closeGuide
$('guideRestart').onclick=()=>{$('guide').hidden=true;grid();unlock()}
$('guideExit').onclick=()=>{$('guide').hidden=true;$('exitRace').onclick()}
function overlay(){
$('podium').hidden=true
if(!ended){openGuide();return}
if(field.paid!=null&&mode!=='myth'&&!field.showReward){
$('overlay').hidden=false;$('restart').hidden=true;$('exitRace').hidden=true
$('resume').textContent='领取奖励';racePodium();return
}
$('exitRace').hidden=false
if(mode==='myth'||mode==='chase'||localDuo)return tourResult()
$('overlay').hidden=false
$('headline').textContent=(testing?'试车 · ':'')+'第 '+field.rank+' 名'
$('summary').textContent=ended?field.track.name+'  ·  '+field.elapsed.toFixed(2)+' 秒\n累计动力 '+engine.state.total+'  ·  对子 '+engine.state.pairs+' 次\n超车 '+passCount+' 次  ·  最高 '+engine.state.best+' 连击':
'下拉起跑杆，第三灯拉到底，三灯变绿松手。\n发车后按住屏幕加速，自动漂移，预警时松手避险。\n三骰自动滚动，骰面有 65% 进入感应区就计点。六点短喷，亮条未灭时凑对双喷，双六增压三秒。漂移中先蓄喷，出弯自动释放。\n四点以上或对子续连，五连增压八秒。'
const m=field.hero.mod
$('summary').textContent+=ended?'\n全息骰 '+m.rounds+' 次  ·  大招 '+m.ultimates+' 次'+(m.kit===1?'  ·  铲飞 '+field.hero.ramHits+' 次':''):
'\n三同开启 4 秒全息骰。6 点亮 1.05 秒，三个 6 同亮开启 6 秒大招。全息骰累计 6 / 14 / 20 点升级，能量回收时释放专属装备。\n'+currentKit().name+' · '+currentKit().part+'，'+currentKit().trait+'。'
if(ended&&mode==='solo')$('summary').textContent+='\n'+(fresh?'新车入库 · ':'已收藏 · ')+names[edition]+'  /  最快圈 '+clockText(lastRace.best)+(volatileSave?'\n存档仅本次有效，请到战绩册导出':'')
if(mode==='lab')$('summary').textContent=zonesLab[course]+' · '+currentKit().name+'\n按住加速，入弯自动漂移。点右上角 666 体验专属变形。练习不计成绩。'
$('exitRace').textContent=mode==='lab'?(testSkin>=0?'返回车辆详情':'返回试车场'):'返回首页'
if(mode==='solo'&&ended)$('summary').textContent+='\n金币  +'+field.paid+'    /    余额 '+book.coins
$('resume').textContent=ended?'下一场':'继续'
$('restart').hidden=ended
}
function suspend(){
if(ended||paused)return
if(starter.held)releaseStart(false,true)
paused=true;resetPedal();audio?.suspend();overlay()
}
function simulate(){
if(active){
const rank=field.rank,exits=field.hero.exitCount
const before=field.elapsed
field.advance(1/tickRate)
if(starter.perfect&&before<.41&&field.elapsed>=.41){
shiftTime=.13;play(105,43,.16,.065);play(245,735,.24,.035);buzz(12)
}
if(field.rank<rank&&mode!=='myth'){passAt=now;passCount+=rank-field.rank;play(544,810,.08,.03)}
if(field.hero.exitCount!==exits){
play(179,687,.23,.055);buzz(11);scatter(240,672,6)
}
if(mode==='lab'&&course===3)recyclePack()
if(field.tour&&tourStep())return
if(field.hero.finished&&!localDuo&&mode!=='chase'){if(mode==='solo')recordRace();ended=true;active=false;resetPedal();overlay();play(520,1050,.5,.1);return}
const hit=field.world.impact()
if(hit){scoreBox.duck();kick=max(kick,hit);play(106,32,.15,.08*hit)}
}else{
field.hero.look=2.28
field.hero.nod=0;stepStart();return
}
if(starter.phase==='open'){stepTransfer();if(starter.phase==='race')field.tour?.mate?.begin(pair)}
else{
if(mode==='demo'&&field.elapsed>=nextDemo&&engine.state.mod.phase==='off'){
engine.demo();nextDemo=field.elapsed+15
}
if(mode==='lab'&&field.deployAt&&field.elapsed>=field.deployAt){
field.deployAt=0
if(engine.state.mod.phase==='off')engine.demo()
}
if(!field.hero.finished)engine.step(field.hero,field.mirror)
if(field.hero.paintKit>=16){beastRig.advance(field.hero,field.mirror);fourAudio(field.hero)}
if(field.tour?.mate&&!field.cars[1].finished)field.tour.mate.step(field.cars[1],field.mirror)
const s=engine.state,h=field.hero
const ready=s.mod.phase==='off'&&s.faces.filter(v=>v===6).length===2
if(ready&&!primed)play(245,516,.23,.033)
primed=ready
if(h.ramHits>lastRam){lastRam=h.ramHits;play(208,44,.28,.095,'square');buzz(24)}
if(h.launched>.62&&h.launched<=.63&&field.remainder<1/180)play(405,156,.24,.038)
}
}
function render(t){
deviceIO.frame(render)
if(hubPaused)return
scoreBox.tick()
if(screenId!=='race'){drawHub(t);document.getElementById("boot").hidden=true;return}
if(cv.width!==360){cv.width=360;cv.height=720;g=context2D(cv);g.imageSmoothingEnabled=false}
if(ended&&!deviceIO.hidden()&&!$('podium').hidden)animatePodium(t)
if(deviceIO.hidden()||paused||ended){prev=null;if(gain)gain.gain.value=0;if(windGain)windGain.gain.value=0;if(rainGain)rainGain.gain.value=0;return}
const dt=prev===null?0:limit((t-prev)/1000,0,.22);prev=t;now+=dt
left+=dt
while(left>=1/tickRate&&!ended){if(field.tour?.freeze>0)field.tour.freeze-=1/tickRate;else simulate();left-=1/tickRate}
reaction=max(0,reaction-dt*2.6);kick=max(0,kick-dt*4.8)
advanceSparks(dt)
if(gain){
gain.gain.setTargetAtTime(sound&&(active||starter.phase==="spin")?.033:0,audio.currentTime,.04)
const v=field.hero.v,air=limit((v-180)/285,0,1)
if(motorGear<6&&v>motorGear*76+24){motorGear++;shiftTime=.18}
if(motorGear>1&&v<(motorGear-1)*76-12)motorGear--
shiftTime=max(0,shiftTime-dt)
if(rainGain)rainGain.gain.setTargetAtTime(sound&&field.world.wet?.013*field.world.weather:0,audio.currentTime,.6)
if(windGain){
windGain.gain.setTargetAtTime(active&&sound?.048*air*air:0,audio.currentTime,.15)
windFilter.frequency.setTargetAtTime(480+air*1040,audio.currentTime,.14)
}
motor.frequency.setTargetAtTime(42+v*.27-(motorGear-1)*11+engine.state.flywheel*67+engine.state.turbo*1.7+starter.rev*95-88*shiftTime+(primed?15:0),audio.currentTime,.035)
}
const shock=reduceMotion?0:kick
g.save();g.translate(0,round(shock*2*sin(t*.069)));if(mode==='myth')drawMyth();else if(localDuo)splitRoad();else coast.draw(field,1+shock*.013);g.restore()
if(localDuo&&starter.phase==='race')twinDeck();else deck()
hud()
if(field.tour)tourHUD()
startBanner()
if(!localDuo)drawTransfer(engine.state.mod,coast.socket,round(shock*2*sin(t*.069)))
systemKeys()
}
let finger=null
const xy=e=>logicalPoint(e.clientX,e.clientY,wholeFrame(cv))
const tray=$('tray')
const held=new Set()
function resetPedal(){held.clear();touches.clear();finger=null;field.throttle(false);if(localDuo)field.cars[1].gas=false}
function setPedal(){
const down=localDuo?[...touches.values()].some(f=>!f.p):held.size>0
if(localDuo)field.cars[1].gas=[...touches.values()].some(f=>f.p===1)
if(field.hero.gas!==down)play(down?119:187,down?59:76,.083,.05)
field.throttle(down)
}
tray.onpointerdown=e=>{
if(ended||paused||e.button>0||(!active&&finger))return
e.preventDefault();unlock()
if(e.pointerType)tray.setPointerCapture?.(e.pointerId)
const [x,y]=xy(e),p=localDuo&&x>=180?1:0
if(active){held.add(e.pointerId);touches.set(e.pointerId,{p,x,y,lastY:y});setPedal();return}
finger={id:e.pointerId,p}
startGrip(xy(e)[1])
}
tray.onpointermove=e=>{
const a=touches.get(e.pointerId)
if(active&&a&&!paused&&!ended){
const [x,y]=xy(e),dx=x-(a.x??x),dy=y-(a.lastY??y)
a.x=x;a.lastY=y
const c=field.cars[a.p],boss=mode==='myth'?field.tour.team[a.p]:null
if(!boss?.down&&Math.abs(dx)>.7*Math.abs(dy)){
a.drag=(a.drag||0)+dx
if(Math.abs(a.drag)>=3){
const origin=boss?boss.x:c.l,half=boss?107:field.track.half-26,center=boss?180:field.track.center
const prev=c.steerUntil>field.elapsed?c.hand:origin
c.hand=limit(prev+limit(a.drag,-110,110)*(boss?1:field.mirror),center-half,center+half)
if(boss)slipRush(field.tour,a.p,a.drag)
c.lastSwipe=field.elapsed;c.steerUntil=field.elapsed+.13;a.drag=0
if(!boss){c.lane=round(c.hand/54);c.settle=.37}
}
}else a.drag=0
if(boss){
a.y=max(a.y,y)
if(a.y-y>=38){tryRam(a.p);a.y=y}
}
}
if(!active&&finger?.id===e.pointerId)slideStart(xy(e)[1])
}
function lift(e,cancel=false){
const touch=touches.get(e.pointerId)
if(touch)field.cars[touch.p].steerUntil=0
touches.delete(e.pointerId)
if(held.delete(e.pointerId))setPedal()
if(finger?.id!==e.pointerId)return
if(!active&&starter.held){
if(!cancel)slideStart(xy(e)[1])
releaseStart(false,cancel)
}
finger=null
}
tray.onpointerup=e=>lift(e)
tray.onpointercancel=tray.onlostpointercapture=e=>lift(e,true)
deviceIO.on('blur',()=>{
if(starter.held)releaseStart(false,true)
resetPedal()
})
function keyboard(e,down){
if(e.key!==' '&&e.key!=='Enter')return
e.preventDefault();if(e.repeat)return
const fn=down?tray.onpointerdown:tray.onpointerup
const box=wholeFrame(cv)
const evt=y=>({pointerId:-1,clientX:box.left+box.width/2,clientY:box.top+y*box.height/720,preventDefault(){},timeStamp:e.timeStamp})
fn(evt(down&&!active?540:650))
if(down&&!active)tray.onpointermove(evt(650))
}
tray.onkeydown=e=>keyboard(e,true)
tray.onkeyup=e=>keyboard(e,false)
for(const key of ['keydown','keyup'])deviceIO.on(key,e=>{
if(screenId!=='race'||paused||ended||e.target===tray||e.target?.tagName==='BUTTON')return
if(e.code==='Space')keyboard(e,key==='keydown')
})
$('sound').onclick=()=>{sound=!sound;$('waves').style.display=sound?'':'none';if(!sound)audio?.suspend();else unlock()}
$('car').onclick=()=>{
if(screenId!=='race'||mode!=='demo'||active||ended||starter.phase!=='idle'||paused||finger)return
pickAtGrid('demo',kartIndex,k=>{kartIndex=k;setKart();unlock();play(254,505,.1,.05)},'选择演示车')
}
$('map').onclick=()=>{
if(screenId!=='race'||active||ended||paused||finger||mode==='lab'||mode==='myth'||starter.phase!=='idle')return
pickAtGrid('route',trackIndex%2,k=>{
if(k===-1){
const routes=maps.map((_,i)=>i).filter(i=>i!==trackIndex)
trackIndex=pick(routes);skyChoice=''
}else{
skyChoice=skyChoice||maps[trackIndex][1];trackIndex=k
}
grid();unlock();play(642,310,.095)
},'选择赛道')
}
$('pause').onclick=suspend
$('hubSound').onclick=()=>$('sound').onclick()
$('resume').onclick=()=>{
if(ended&&field.paid!=null&&mode!=='myth'&&!field.showReward){field.showReward=true;overlay();return}
if(ended){if(['solo','chase','myth'].includes(mode))return transition(()=>quickRace(mode,localDuo));trackIndex=(trackIndex+1)%4;grid()}
paused=false;prev=null;$('overlay').hidden=true;unlock()
}
$('restart').onclick=()=>{grid();unlock()}
deviceIO.on('visibilitychange',()=>{prev=null;if(screenId==='race'&&deviceIO.hidden()&&(active||starter.phase==='spin'||starter.phase==='locked'))suspend()})
const scoreBox=(()=>{
const clips=new Map(), keys={18:'staff',20:'sea',21:'sun',23:'wheel',24:'wing',25:'gate'}
let menuAt=0,bus,live,extra,wanted='',serial=0,loudUntil=0,modKey='',currentTime=-1
function load(id){
if(!songBank[id])return Promise.resolve(null)
if(!clips.has(id)){
clips.set(id,fetch(songBank[id]).then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()}).then(bytes=>new Promise((resolve,reject)=>audio.decodeAudioData(bytes,resolve,reject))).catch(()=>{clips.delete(id);return null}))
if(clips.size>3)clips.delete(clips.keys().next().value)
}
return clips.get(id)
}
function fade(s,len=.24){
if(!s)return
const a=audio.currentTime,p=s.g.gain
p.cancelScheduledValues(a);p.setValueAtTime(p.value,a);p.linearRampToValueAtTime(0,a+len);s.src.stop(a+len+.01)
}
function start(buf,loop,level,delay=0,offset=0,attack=.08){
const src=audio.createBufferSource(),g=audio.createGain(),at=audio.currentTime+delay
src.buffer=buf;src.loop=loop;src.connect(g);g.connect(bus)
g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(level,at+attack)
src.start(at,offset%buf.duration)
return {src,g,at}
}
function change(id){
if(wanted===id)return
if(wanted==='menu'&&live)menuAt=(menuAt+Math.max(0,audio.currentTime-live.at))%live.src.buffer.duration
wanted=id
const token=++serial
fade(live,id==='hit'||id.startsWith('show-')?.035:.25);live=null
if(!id)return
const when=audio.currentTime
const verse=id.startsWith('verse-'),show=id.startsWith('show-')
load(verse||show?id.split('-')[1]:id).then(buf=>{
if(!buf||token!==serial)return
if(verse){
live=start(buf,false,.44,0,Math.max(0,buf.duration-4.55),.28)
return
}
if(show){
live=start(buf,true,.84,Math.max(0,.18-audio.currentTime+when),0,.04)
return
}
const timed=['hit','build'].includes(id)
const gainTrim={menu:.676,build:.77,hit:.73,gate:.86,prep:1.15,coast:.97,staff:.93,adventure:1,bull1:1.08,snake2:1.11,sea:1.1,wing:1.14,sun:.92,wheel:.88}[id]??1
live=start(buf,!timed&&!['win','lose'].includes(id),.84*gainTrim,0,timed?audio.currentTime-when:id==='menu'?menuAt:0,timed?.005:id==='menu'?.75:.18)
})
}
function pick(){
if(screenId==='journey')return [null,'coast','desert','adventure','garage'][expedition.radio]||(expedition.road.track.sand?'desert':'coast')
if(screenId==='wardrobe')return 'garage'
if(screenId==='vault')return 'machine'
if(screenId==='daily')return 'adventure'
if(screenId==='capsule'){
const a=lootTime<0?-1:uiTime-lootTime+prize.advanced
const fx=lootShow.frame(a,prize?.plan).fx
if(fx?.red&&fx.age>=ritual.enter&&fx.age<fx.settle-ritual.returnTime){
const id=keys[fx.item.k]
if(id==='staff')return fx.since<0?'build':fx.since<2.35?'hit':'staff'
return id?(fx.since<0?'verse-':'show-')+id:'machine'
}
return 'machine'
}
if(screenId==='gridPicker')return mode==='myth'?'adventure':'prep'
if(screenId!=='race')return ['garage','weapon','detail','lab','driver'].includes(screenId)?'garage':'menu'
if(ended)return (mode==='myth'||mode==='chase'?field.tour?.win:place(field.hero)===1)?'win':'lose'
if(mode==='myth'){
const t=field.tour
if(!active||field.elapsed<1.65)return 'adventure'
return ['bull','snake','hound'][t.id]+t.stage
}
if(!active)return 'prep'
return field.track.sand?'desert':'coast'
}
function tick(){
if(!sound||!audio?.decodeAudioData||paused||deviceIO.hidden())return
if(!bus){bus=audio.createGain();bus.gain.value=.23;bus.connect(audio.destination)}
const id=pick()
if(id!==wanted){
change(id)
if(id==='machine'){load('build');load('hit')}
if(id==='build')load('staff')
if(id.endsWith('1')&&field?.tour?.rank===2)load(id.slice(0,-1)+'2')
if(songBank[id+'Drums'])load(id+'Drums')
}
const race=screenId==='race'&&active&&!ended
const ultimate=race&&[engine.state.mod,field.tour?.mate?.state?.mod].some(m=>m?.ultimate&&m.phase!=='off'&&!m.held)
const final=race&&mode==='solo'&&(field.lapOf(field.hero)===3||localDuo&&field.lapOf(field.cars[1])===3)
const key=live&&(final||ultimate)&&songBank[id+'Drums']?id+'Drums':''
if(key!==modKey){
modKey=key;fade(extra);extra=null
if(key)load(key).then(b=>{if(b&&key===modKey&&live)extra=start(b,true,.52,0,audio.currentTime-live.at)})
}
const t=audio.currentTime
if(t-currentTime>.045){
currentTime=t
const volume=race?(t<loudUntil?.115:ultimate?.18:.235):t<loudUntil?.14:id==='menu'?.22:screenId==='capsule'&&crank?.rise>.15?.19:.25
bus.gain.setTargetAtTime(volume,t,t<loudUntil?.033:.22)
}
}
return {tick,pick,duck(){if(audio)loudUntil=audio.currentTime+.35},get current(){return live?wanted:''}}
})()
deviceIO.on('visibilitychange',()=>{
if(deviceIO.hidden())audio?.suspend()
else if(sound&&!paused&&!hubPaused)audio?.resume()
})
const ritual={enter:1.12,lines:[.16,1.37,2.62],ready:3.15,breakAt:4.55,hold:3.32,returnTime:.95,sweep:1.42,knocks:[[1.84,0],[2.12,1],[2.96,3],[3.26,2],[3.56,1]]}
const lootShow=(()=>{
const tones=[
{hot:'#ffd43e',mid:'#ff9c12',rim:'#fff9c1',shade:'#a54608',deep:'#2d160d',pale:'#fffdf1'},
{hot:'#ff3b35',mid:'#eb152c',rim:'#ffada0',shade:'#9c0a24',deep:'#330817',pale:'#fffaf1'}
]
function plan(results){
const cues=[],markers=[]
let delay=0
results.forEach((item,j)=>{
const start=crackAt+j*pitch+delay
const rank=(item.coin?3:grade(item.k))
if(rank<3&&results.length>1){
markers.push(start+.38);return
}
const red=rank===4,standard=rank<3,last=j===results.length-1
const pop=red?ritual.enter+ritual.breakAt:standard?.56:cues.length?1.08:1.62
const settle=pop+(red?ritual.hold+ritual.returnTime:0),span=settle+(red?(last?.34:.55):(last?.76:1.1))
cues.push({start,span,pop,settle,red,standard,last,j,item,palette:standard?{hot:alloys[rank],mid:alloys[rank],rim:ivoryMenu,pale:ivoryMenu}:tones[red?1:0]})
delay+=span
markers.push(start+settle+(last?(red?0:.38):red?.52:1.08))
})
return {peak:results.reduce((top,item)=>max(top,(item.coin?3:grade(item.k))),0),cues,markers,end:crackAt+(results.length-1)*pitch+delay+.4}
}
function frame(a,plan){
if(!plan||a<0)return {time:a,shown:0,done:false}
let time=a,fx=null
for(const cue of plan.cues){
const age=a-cue.start
if(age<0)break
time-=min(cue.span,age)
if(age<cue.span||cue.last){
const since=age-cue.pop
const after=cue.red&&since>=0?max(.58,age-cue.settle+.58):since
fx={...cue,age,since,after}
if(age<cue.span)time=crackAt+cue.j*pitch
break
}
}
return {time,fx,shown:plan.markers.filter(at=>at<=a).length,done:a>=plan.end}
}
function soundCue(plan,prev,now){
for(const {start,pop,red,standard,item} of plan.cues){
const cross=t=>prev<start+t&&now>=start+t
if(standard){
if(cross(.06))play(230,100,.07,.035)
if(cross(pop)){play(770,224,.07,.048);buzz(10)}
continue
}
if(red){
if(cross(.04)){play(154,41,.49,.1);buzz(50)}
if(cross(.46))play(90,600,.56,.06,'sawtooth')
if(cross(.95)){play(290,53,.28,.1);buzz(36)}
for(let i=0;i<3;i++)if(cross(ritual.enter+ritual.lines[i])){
play(166-i*17,34,.48,.096);play(644,117,.09,.025,'square')
}
if(item.k===25){
for(const [at] of ritual.knocks)if(cross(ritual.enter+at)&&now<start+pop){
play(at<2.6?136:82,36,.17,.092);play(412,109,.055,.04,'square')
}
}
if(cross(pop-.41)&&now<start+pop)play(68,1140,.38,.065,'sawtooth')
if(cross(pop)){play(349,33,.83,.15);play(1665,134,.18,.058,'sawtooth');buzz(112)}
if(cross(pop+.16)){
const signature={18:[122,27,.68,'triangle'],20:[210,1620,.38,'sine'],21:[390,1120,.86,'sine'],23:[1940,244,.41,'sawtooth'],24:[860,93,.41,'triangle'],25:[135,28,.51,'square']}
const [f,end,dur,kind]=signature[item.k]
play(f,end,dur,kind==='square'?.035:.068,kind)
}
continue
}
if(cross(.04)){play(154,44,.38,.095);play(340,82,.13,.04,'square');buzz(32)}
if(cross(pop*.20)){play(82,470,pop*.68,.084,'sawtooth');play(182,1200,pop*.82,.085)}
if(cross(pop*.63)){play(78,175,.46,.07,'square');buzz(54)}
if(cross(pop*.84))play(570,165,.075,.043)
if(cross(pop)){
play(316,39,.64,.18);play(1570,180,.18,.06,'sawtooth')
play(865,634,.93,.062,'sine');buzz(73)
}
if(cross(pop+.18)){play(1630,2280,.57,.042,'sine')}
}
}
return {plan,frame,soundCue}
})()
const foundryFX=(()=>{
const clamp=x=>limit(x,0,1),smooth=x=>{const u=clamp(x);return u*u*(3-2*u)}
const fade=(opacity,fn)=>{
if(opacity<=0)return
g.save();g.globalAlpha*=clamp(opacity);fn();g.restore()
}
const lines=(points,c,w)=>{
for(let n=2;n<points.length;n+=2)seg(points[n-2],points[n-1],points[n],points[n+1],c,w)
}
function glint(x,y,n,c){
rect(x-n,y,n*2+1,1,c);rect(x,y-1.5*n,1,n*3+1,c)
if(n>=4)rect(x-1,y-1,3,3,'#ffffdb')
}
function suspense(fx){
const u=clamp(fx.age/(fx.red?ritual.enter:fx.pop)),c=fx.palette
const n=fx.red?8:6
for(let i=0;i<n;i++)for(let d of [-1,1]){
const x=180+(i+.5)*11*d,y=567
rect(x-3,y-3,6,7,i<floor(n*u*1.25)?c.hot:'#485368')
}
}
function casingGlow(c,red,t,light,charge){
const perimeter=[23,480,22,126,29,113,43,113,64,94,299,94,321,103,332,115,332,457,282,502,51,502,23,480]
const seams=[[27,145,296,145,296,478,280,493,47,493,28,481,28,145],
[42,157,275,157,284,164,284,254],[42,157,42,251],
[36,468,36,354,144,354,173,380,173,478],
[182,444,182,369,195,355,264,355,278,369,278,443]]
fade(light,()=>{
lines(perimeter,c.mid+'23',10);lines(perimeter,c.hot,3);lines(perimeter,c.rim,1)
for(const path of seams){lines(path,c.mid+'59',5);lines(path,c.hot,2);lines(path,c.rim,1)}
for(let i=0;i<5;i++){
const on=charge>.7||((i+floor(t*10))%5<3)
bevel(103+23*i,311,20,11,2,on?c.hot:c.shade)
if(on)rect(105+23*i,313,16,5,c.pale)
}
for(let j=0;j<10;j++)rect(44,156+j*4,237,4,c.hot+['8d','73','66','56','44','38','2c','20','18','0d'][j])
for(let k=0;k<11;k++){
const y=177+k*17
if(charge>=.85||k>=10-floor(charge*11))seg(304,y,319,y-12,c.hot,3)
}
for(let j=0;j<8;j++)for(let x of [48,153]){
if(j<charge*11)rect(x,445-j*7,4,5,c.hot)
}
rect(197,371,65,3,c.pale)
for(let i=0;i<3;i++)for(let d of [-1,1]){
const x=d<0?46+i*9:253+i*9
seg(x,317,x-7*d,303,c.hot,3);seg(x,317,x-7*d,303,c.pale)
}
for(let j=0;j<(red?24:14);j++){
const v=(j*.618+t*(1+j%3*.23))%1
const dx=j%2?1:-1,x=(dx<0?44:274)+dx*(v*29+12*sin(j*67))
const y=306-(j%4+2)*21*v+v*v*34
seg(x,y,x+dx*3,y-4-j%6,j%3?c.hot:c.pale,2)
}
})
}
function theatre(fx){
const {red,after,age,pop,palette:c}=fx
const u=clamp(age/(red?ritual.enter:pop)),t=reduceMotion?0:age
const power=smooth(u*1.7),shock=after<0?0:Math.exp(-after*7)
const drive=smooth(u*4)*(1-smooth((u-.71)/.15))
const kick=reduceMotion||fx.standard?0:(red?8.8:5.0)*(drive*(.45+.55*power)+shock)
const dx=round(kick*(sin(t*76)+.35*sin(t*97))),dy=round(kick*(.68*cos(t*95)-.44*cos(t*57)))
const lift=smooth((u-.045)/.65)
const flight=fx.last?0:smooth((after-.75)/.34)
const light=(.36+.64*power)*smooth(u*9)*(1-.67*smooth((after-.06)*2.3))*(1-flight)
return {u,t,power,shock,dx,dy,lift,flight,light,c}
}
function split(capsule,x,y,rank,size,elapsed,long){
const q=smooth(elapsed/.18),jump=clamp(elapsed/.54),k=round(20*size)/20
const C=alloys[rank],rim='#111a30',w=round(18*k)
const opened=elapsed>0
for(const top of [false,true]){
const h=top?-1:1
const alpha=top||!long?1-smooth((elapsed-.24)/.3):1
fade(alpha,()=>{
const arc=reduceMotion?0:sin(PI*jump)
const left=top?-(long?81:23)*jump:0
const height=top?-q*(long?38:12)-arc*(long?49:13)+jump*jump*(long?48:12):
q*(long?68:18)+(reduceMotion?0:8*sin(12*jump)*Math.exp(-jump*3))
g.save();g.translate(round(x+left),round(y+height))
if(top&&!reduceMotion)g.rotate(-jump*(long?1.37:.74))
g.save();g.beginPath();g.rect(-w-12,top?-w-12:0,2*w+24,w+12);g.clip()
capsule(0,0,rank,0,k,-.34)
g.restore()
if(opened){
const d=round(k*q*3.4)
if(d>=2){
ellipse(0,0,w,d+1,rim)
ellipse(0,0,w-2,d,C)
ellipse(0,h,w-5,max(1,d-2),rim)
if(!top&&d>4)ellipse(0,2,w-11,d-4,'#314459')
seg(-w+7,d-2,-w+14,d-1,'#ffffe6',1)
}
}
for(let d of [-1,1]){
const xx=round((d*10+h*q*2)*k),yy=round(h*(2.7+q*2)*k)
bevel(xx-3,yy-2,7,5,1,rim)
rect(xx-2,yy-1,5,2,top?'#dfe9ed':'#697387')
}
g.restore()
})
}
}
function paint(fx,cabinet,capsule,body){
const {red,standard,after,age,item}=fx
const {c,t,u,light,dx,dy,lift,flight}=theatre(fx)
const rank=(item.coin?3:grade(item.k)),bloom=standard?0:light
const peak=prize.plan.peak,hot=lampSignal(0,fx,prize).ink
const metal=peak===rank?c:{hot,mid:hot,pale:'#fff8ed',rim:'#ffdcd7',shade:'#691627'}
g.save();g.beginPath();g.rect(0,76,360,447);g.clip()
g.save();g.translate(dx,dy)
cabinet()
if(bloom)casingGlow(metal,peak===4,t,bloom,u)
fade(lift*(1-flight)*.78,()=>rect(-20,61,400,490,'#060d20'))
if(!standard)fade(bloom*.8,()=>{
for(let i=8;i>0;i--)ellipse(180,301,56+i*14,51+i*14,metal.mid+'11')
for(let d of [-1,1])for(let j=0;j<8;j++){
if(j>u*10)break
const x=180+d*143
rect(x,417-28*j,3,19,metal.hot);rect(x+1,417-28*j,1,12,metal.pale)
}
})
g.restore()
if(red&&age>=ritual.enter&&age<fx.settle){g.restore();return}
const x=round(body.x+(180-body.x)*lift+dx*.42)
const y=round(436-lift*143-37*sin(lift*PI)+dy*.45)
const size=1+lift*(standard?1.32:red?1.96:1.64)
fade(lift*(1-flight),()=>{
const w=round(size*21)
ellipse(180,422,w+16,9,'#02071899');ellipse(180,420,w,5,c.hot+'45')
})
fade(1-flight,()=>{
if(lift<.98){
capsule(x,y,rank,body.q*(1-lift),size,body.roll*(1-lift)-.34*lift)
}else{
g.save();g.translate(x,y)
if(!reduceMotion&&after<0)g.rotate(.075*sin(u*22)*sin(PI*clamp((u-.61)/.39)))
split(capsule,0,0,rank,size,after,true)
g.restore()
}
if(!standard&&after>0&&after<.55&&!reduceMotion){
fade(1-after/.55,()=>{
for(let i=0;i<(red?18:10);i++){
const d=i%2?1:-1,r=i%5
const X=x+d*(42+(160+22*r)*after),Y=y-after*(77+r*54)+390*after*after
seg(X,Y,X+d*(3+r),Y+round(after*12)-3,c.hot,2)
rect(X,Y,2,2,c.rim)
}
})
}
})
g.restore()
if(after<.075)return
const a=clamp((after-.075)/.31),p=reduceMotion?a:FX.ease.outBack(a,1.28)
const px=round(180+(46+67*fx.j-180)*flight)
const py=round(289+29*(1-p)+sin(t*3)*3+(561-289)*flight)
if(!standard)fade(a*(1-flight),()=>{
for(let d of [-1,1])glint(180+d*72,290+d*32,round(3+1.6*sin(t*5+d)),c.pale)
})
const s=item.k===13?2.28:2.52
if(item.coin)limitedCoinArt(px,py,p*(54-38*flight));else weaponRig.prizeView(item.k,px,py,2.32+.12*sin(t*2.1),p*(s+(.72-s)*flight))
}
return {suspense,paint,split}
})()
const invocation=(()=>{
const verse={
18:['海底的铁，睡了三千年。','今夜，潮水让开一条路。','有人在岸上，轻轻说了声「小」。'],
20:['水箱是空的，脚下是盐。','三枚压力表，依次抬头。','远在千里之外，大海应了一声。'],
21:['长夜无岸，群星为渡。','请把昨日最后一缕光，','交给明早第一个醒来的人。'],
23:['没有轴心，何以转动？','万物都已停下，','唯有风，还在绕着它走。'],
24:['风从石阶的尽头升起。','一片，两片，漫山的翠羽。','那道蜿蜒的影子，终于离开了地面。'],
25:['地下第七层，无人值守。','我在铁壁上，轻轻敲了两下。','里面，回了三下。']
}
const worlds={
18:['#050e21','#091e3c','#103258','#164c78','#246797','#2789ae','#4ac3d2','#89e1db','#edbd61','#ffe595','#fff8dc'],
20:['#04121f','#042433','#043b4b','#05535c','#007773','#109991','#26bbb1','#59ded0','#8cf5df','#c1fff7','#eeffff'],
21:['#0b1027','#151d45','#293061','#504074','#9f5363','#dd693d','#ff9935','#ffbd49','#ffdc76','#ffebac','#fff8d7'],
23:['#100924','#20133c','#321952','#4f237c','#643195','#884ac4','#ab79ea','#ebacfb','#ffc65a','#ffe395','#fff8df'],
24:['#06171b','#09292a','#113d39','#18594c','#22785f','#30a779','#66ce8a','#a4eca2','#d7a157','#ffdb87','#ffffe3'],
25:['#0c080e','#230e17','#42121b','#651523','#8f1921','#b72a22','#e73a1c','#ff632b','#ff963c','#ffd47f','#fff2ce']
}
let ink,soot,plum,wine,red,coral,honey,ivory
function lightWorld(k){
ink=worlds[k]
;[soot,plum,wine,,red,,coral,,,honey,ivory]=ink
}
const cl=x=>limit(x,0,1),ease=x=>{x=cl(x);return x*x*(3-2*x)}
const noise=n=>{const f=sin(n*971.1+4)*46273;return f-floor(f)}
const fade=(a,fn)=>{if(a<=0)return;g.save();g.globalAlpha*=cl(a);fn();g.restore()}
function layer(fn){
const tmp=deviceIO.surface(),prev=g;tmp.width=180;tmp.height=360
try{g=context2D(tmp);fn()}finally{g=prev}
return tmp
}
function sky(){
const stops=[0,30,45,59,74,90,108,123,138,151,162].map((y,i)=>[y,ink[i]])
for(const [y,c] of stops)rect(0,y,180,186-y,c)
for(let n=0;n<135;n++){
const x=n*83%180,y=round(8+noise(n)*85)
rect(x,y,1,1,n%3?ink[6]+'66':ink[9])
}
for(let i=0;i<30;i++){
const x=180*noise(i),y=42+i*3
rect(x,y,noise(i+4)*21+4,1,ink[6]+'39')
}
}
function ridge(seed,base,height,ink,rim){
for(let x=0;x<180;x++){
const m=sin(x*.061+seed)*.2+sin(x*.18+seed*7)*.07+sin(x*.27)*.04
const y=round(base-height*(m+Math.abs(x-90)/101+noise(seed+x)*.08))
rect(x,y,1,(base>180?229:180)-y,ink)
if(x%6)rect(x,y,1,1,rim)
}
}
function pagoda(x,y,n){
rect(x-12,y,25,39,plum)
for(let i=0;i<n;i++){
const w=16-i*3,r=y-i*12
rect(x-w+5,r-7,2*w-9,11,plum);rect(x-w+6,r+2,2*w-11,1,red)
for(let j=-w+8;j<w-6;j+=5){
rect(x+j,r-5,3,5,ink[5]);rect(x+j+1,r-5,1,3,honey)
}
for(let a=-w;a<=w;a++){
const u=Math.abs(a)/w,v=round(6*u*(2-u)-max(0,(u-.78)*16)),h=r-14+v
rect(x+a,h,1,6-v,plum);rect(x+a,h,1,1,a%3?coral:honey)
if(Math.abs(a)===w)rect(x+a,h-2,1,5,plum)
}
seg(x-w,r-7,x+w,r-7,ink[3])
}
const top=y-n*12-2
rect(x,top-8,1,10,plum);ellipse(x,top-4,1,1,honey)
}
function pillar(x,y,h,w){
rect(x,y,w,h,plum);rect(x+1,y,1,h,ink[4]);rect(x+w-2,y,1,h,red)
for(let z=1;z<h;z+=8)rect(x,y+z,w,1,soot)
for(const q of [y,y+h-4]){
rect(x-2,q,w+4,4,plum);rect(x-2,q,w+4,1,coral)
rect(x-3,q-1,w+6,1,soot)
}
}
function pyramid(cx,y,w){
for(let i=-w;i<=w;i++){
const a=round(.78*Math.abs(i)),h=round(w*.78)-a
rect(cx+i,y-h,1,h+1,i<0?ink[3]:ink[1])
if(h>0)rect(cx+i,y-h,1,1,i<0?coral:red)
if(i<0)for(let j=1;j<h;j+=3)if(noise(i*j)>.48)rect(cx+i,y-j,1,1,ink[5])
}
}
function spire(x,y,h){
for(let i=0;i<h;i++){
const w=round(2+11*(i/h)**2)+(i%5<2?2:0)
rect(x-w,y-h+i,w*2+1,1,plum)
if(i%5===0)rect(x-w,y-h+i,w*2+1,1,ink[5])
if(i%5===3)for(let j=0;j<w;j+=4)rect(x+j,y-h+i,1,1,honey)
}
ellipse(x,y-h-2,3,2,plum);rect(x,y-h-10,1,9,plum);rect(x,y-h-9,1,2,honey)
}
function stairs(x,y,n,span){
rect(x-7,y-n*6-7,15,9,plum);rect(x-9,y-n*6-8,19,3,plum)
rect(x-2,y-n*6-4,5,5,coral)
for(let i=0;i<n;i++){
const w=span-i*4
rect(x-w,y-(i+1)*6,w*2+1,6,plum);rect(x-w,y-(i+1)*6,w*2+1,1,ink[5])
for(let a=-3;a<3;a++){
const b=2+floor((n-i)*.65)
rect(x-b,y-3-i*6+a,2*b,1,a%2?wine:red)
}
}
}
function horizon(k){
ridge(53,154,38,ink[5],ink[6]);ridge(12,158,30,ink[4],ink[6])
if(k===18){
pagoda(32,151,3);pagoda(137,151,2);pagoda(166,154,4)
}else if(k===20){
for(const d of [-1,1]){
for(let i=0;i<4;i++)pillar(86+d*(42+15*i),123-i*6,39+i*6,8)
seg(90+d*39,122,90+d*92,102,plum,4)
seg(90+d*39,121,90+d*92,101,honey)
}
}else if(k===21){
pyramid(40,158,48);pyramid(134,158,27);pyramid(166,158,41)
for(let x of [13,154]){
rect(x,95,7,66,plum);rect(x+5,95,1,65,ink[5])
for(let j=0;j<7;j++)rect(x+3-floor(j/2),88+j,1+2*floor(j/2),1,plum)
rect(x+3,88,1,2,honey)
}
}else if(k===23){
for(let x of [11,34,53,127,146,169])spire(x,159,round(27+Math.abs(x-90)*.49))
}else if(k===24){
stairs(29,159,7,37);stairs(152,159,5,29);stairs(90,165,6,34)
}else{
for(let j=0;j<4;j++){
const w=80-13*j,y=67+16*j,c=[plum,ink[2],ink[3],ink[4]][j]
for(let d of [-1,1])for(let x=w-9;x<=w;x++){
const h=y+round(8*(w-x)/9)
rect(90+d*x,h,1,164-h,c);rect(90+d*x,h,1,1,coral)
}
rect(90-w-2,y-3,2*w+5,7,c);rect(90-w-2,y+4,2*w+5,1,honey)
for(let a=-w;a<w;a+=5)rect(90+a,y-7,3,5,c)
for(let d of [-1,1])for(let h=y+11;h<159;h+=7)rect(90+d*(w-4)-2,h,5,1,coral)
}
}
ridge(3,165,13,ink[1],ink[5])
for(let i=0;i<52;i++)rect(i*43%180,154+round(noise(i)*10),noise(i)*2,1,i%2?honey:coral)
rect(0,165,180,59,ink[1]);rect(0,181,180,49,ink[1])
rect(0,202,180,158,soot)
for(let i=0;i<184;i++){
const y=165+i%36,x=round(90+(noise(i)-.5)*(40+(y-165)*1.7))
rect(x,y,round(1+noise(i+1)*6),1,i%4?ink[3]:ink[5])
}
ridge(9,214,37,soot,wine)
for(let d of [-1,1]){
for(let j=0;j<20;j++){
const x=90+d*(46+j*2),y=201-j-7*noise(j)
rect(x-2,y,5,30,soot);rect(x-2,y,3,1,wine)
}
if(k===24||k===21)for(let i=0;i<8;i++){
const x=90+d*85,y=183-i%3*5
for(let v=0;v<26;v++){
const a=-.5+i*.3
rect(x-d*v*cos(a),y-v*sin(a)+v*v*.017,2,1+round(3*sin(v*PI/26)),soot)
}
}
if(k===25)for(let i=0;i<13;i++){
const x=90+d*(84-2*i),y=56+i*8
rect(x-2,y-6,5,11,soot);rect(x-1,y-5,3,9,wine);rect(x-1,y-2,3,6,soot)
}
}
}
function omens(k,t){
if(t<ritual.lines[1]||t>=ritual.breakAt)return
const a=t-ritual.lines[1],b=t-ritual.lines[2]
if(k===25){
for(const [at,L] of ritual.knocks){
const p=(t-at)/.43
if(p<=0||p>=1)continue
fade((1-p)**2,()=>{
const w=80-13*L,y=67+16*L
rect(88-w,y+3,2*w+5,2,ivory)
for(const d of [-1,1]){
const x=90+d*(w-4)
rect(x-1,y+4,3,(159-y)*ease(p*3),coral)
for(let j=0;j<7;j++)rect(x+d*(j-3)*p*3,y+7+51*p*p+j*3,1,2,honey)
}
ellipse(90,164,3+24*p,1+4*p,ink[9]+'77')
})
}
}else if(k===18){
const part=ease(a/1.55)
for(let d of [-1,1])for(let i=0;i<36;i++){
const w=round((i*.88+2)*part)
rect(90+(d<0?-w:0),165+i,w,1,i%4?ink[4]:ink[6])
rect(90+d*w,165+i,2+(i%3),1,i%4?honey:ivory)
if(i%2)rect(90+d*(w+i%7+4),165+i,2,1,coral)
}
}else if(k===20){
for(let j=0;j<3;j++)for(const d of [-1,1]){
const p=ease((a-.36*j)/.49),x=90+d*(42+15*j),y=123-j*6
if(p)rect(x-1,159-round((158-y)*p),2,round((158-y)*p),honey)
if(p===1)rect(x-5,y-1,10,2,ivory)
}
if(b>0)for(const d of [-1,1])for(let i=0;i<46;i++){
const h=round(15*ease(b/.64)*Math.sin(i*.069)**2)
const x=90+d*(70-i-23*ease(b/1.34))
rect(x,168-h,1,h+1,wine);rect(x,168-h,1,i%3?1:2,honey)
}
}else if(k===21){
for(let d of [-1,1]){
const x=d<0?16:157
const p=ease((a-(d<0?.19:1.28))/.5)
if(!p)continue
const w=round(p*8)
rect(x-w,88,w*2+1,1,ivory);rect(x,88-w,1,2*w+1,ivory)
rect(x-1,95,2,round(57*p),honey)
}
}else if(k===23&&b>0){
for(let j=0;j<3;j++)for(let i=1;i<22;i++){
const u=b*3.7-i*.045+j*2.094,r=48+j*6
rect(90+r*cos(u),116+13*sin(u)+j*4,2,1,i<7?ivory:i<15?honey:coral)
}
}else if(k===24){
for(let j=0;j<14;j++){
const p=cl((a-j*.09)/2.05)
if(!p||p>=1)continue
const x=round(90+sin(5*p+j*4)*p*70),y=round(132-73*p+sin(j)*8)
seg(x,y,x+(j%2?2:-2),y-3,'#8ce0ac')
rect(x,y,1,1,ivory)
}
}
}
let backdrop,plate,scene
function firmament(k,t,f){
const y=round((k===21?163:124)-(k===21?65:14)*f),r=round(28+10*f)
if(k===18){
const cy=78-round(9*f),cx=111
for(let i=5;i>0;i--)ellipse(cx,cy,20+i*6,20+i*6,ink[7]+'0e')
ellipse(cx,cy,20,20,ink[7]);ellipse(cx,cy-1,19,18,'#d1f1eb')
for(let i=0;i<7;i++)rect(cx-19+round(noise(i)*20),cy-6+i*3,3+i,1,'#90d7e28a')
for(let i=0;i<11;i++){
const x=round((11*t+i*41)%240)-45,h=69+i*6
rect(x,h,33,2,ink[2]+'99');rect(x+12,h+2,34,1,ink[6])
}
}else if(k===20){
for(let j=0;j<12;j++){
const x=18*j+7*sin(t*.8+j),z=.12+.25*sin(j*19)
for(let i=0;i<20;i++){
const h=i*6
rect(x-h*z,49+h,4+j%4+i*.4,6,ink[9]+(i<12?'12':'09'))
}
}
for(let j=0;j<5;j++)for(let x=0;x<180;x+=2){
const h=round(53+j*2+4*sin(x*.09+t*1.4+j*.75)+2*cos(.23*x-t))
rect(x,h,2,1,ink[7]+(j%2?'8d':'52'))
}
for(let i=0;i<32;i++){
const x=round(noise(i)*180+3*sin(t+i)),h=152-round((t*(5+i%8)+noise(i+3)*100)%99)
ellipse(x,h,1+i%2,1+i%2,ink[7]+'66');rect(x,h-1,1,1,ivory)
}
}else if(k===21){
for(let j=0;j<28;j++){
const u=PI*(1+j/27),w=58+noise(j)*44
seg(90,y,90+w*cos(u),y+w*sin(u),ink[8]+'28',j%3+1)
}
for(let j=6;j>0;j--)ellipse(90,y,r+j*5,r+j*5,ink[8]+'24')
ellipse(90,y,r,r,ink[8]);ellipse(90,y,r-2,r-2,ivory)
for(let i=0;i<r;i+=4){
const u=round(Math.sqrt(r*r-i*i))
rect(90-u,y+i,u*2,i>16?2:1,ink[7])
}
for(let i=0;i<16;i++){
const x=round((noise(i+29)*250+t*(1+i%4))%250)-65,h=91+i*4
rect(x,h,round(12+noise(i)*45),1,ink[5]+'af')
}
}else if(k===23){
for(let j=0;j<3;j++){
const a=t*(j%2?-.54:.34)+j,w=35+j*10
for(let i=0;i<88;i++){
const u=i*PI/44+a,v=u+PI/52
if((i+j*5)%11===0)continue
const x=90+cos(u)*w,h=107+sin(u)*w
seg(x,h,90+cos(v)*w,107+sin(v)*w,i%11<3?honey:ink[6],1)
if(i%4===0)seg(x,h,x+cos(u)*3,h+sin(u)*3,i%8?ink[7]:ivory,1)
}
}
ellipse(90,107,30,30,honey);ellipse(90+round(11*(1-f)),106,28,28,plum)
for(let i=0;i<60;i++){
const a=t*.4+i*11,w=10+noise(i)*17
rect(90+cos(a)*w,107+sin(a)*w,1,1,i%3?ink[6]:ivory)
}
}else if(k===24){
for(let j=0;j<3;j++)for(let x=0;x<180;x+=2){
const h=round(89+12*j+8*sin(.07*x+j+t*.16)+9*sin(x*.121+j*12))
rect(x,h,2,45,ink[5-j]);rect(x,h,2,1,ink[7])
}
for(let d of [-1,1])for(let i=0;i<11;i++){
const x=90+d*(90-i*3),h=round(40+i*.88+3*sin(i))
seg(x,h-2,x+sin(t+i)*2,h+12+noise(i)*39,ink[1],1)
ellipse(x,h,7,6+round(6*noise(i)),plum)
rect(x,h+4,5,1,ink[4])
}
for(let j=0;j<15;j++)feather(round((j*49+t*18)%196)-10,56+j*5+6*sin(j+t),t+j,accents[k])
}else{
for(let j=0;j<7;j++){
const w=78-j*9,h=48+12*j
for(let d of [-1,1]){
rect(90+d*w,h,2,154-h,ink[3])
seg(90+d*w,h,90,h-10,ink[4],2)
}
}
for(let i=0;i<15;i++){
const h=round(8+noise(i)*38+6*sin(i+3*t))
rect(7+12*i,164-h,2,h,ink[7]+'74')
}
}
}
function climax(k,t){
const b=t-ritual.lines[2],u=ease(b/1.36),p=ease((b-.48)/.84)
if(b<=0)return
if(k===18){
for(let i=0;i<41;i++){
const w=round(u*(1+i*.86)),y=163+i
rect(90-w,y,w*2,1,i%4===0?ink[3]:plum)
rect(90-w*.33,y,round(w*.66),1,i%5?honey+'82':ivory)
for(const d of [-1,1]){
const x=90+d*w,h=round(2+u*(11+6*sin(i*.28+t*6)))
rect(x,y-h,2,h,ink[5]);rect(x,y-h,3,2,ink[7])
if(i%3===1)rect(x+d*4,y-h-3,1,1,ivory)
}
}
}else if(k===20){
for(let j=-1;j<=1;j++){
const x=90+j*37,q=ease((b-Math.abs(j)*.23)/.79),h=round(q*(j?83:113))
for(let i=0;i<h;i+=2){
const w=round((1-i/h)*4+2+sin(t*14+i*.28))
rect(x-w,166-i,w*2,2,ink[6]);rect(x-w+1,166-i,w,2,ink[9])
if(i%6===0)rect(x+w+1,166-i,1,2,ink[8])
}
for(let i=0;i<26;i++){
const r=(t*1.3+noise(i))%1
rect(x+round((i%2?-1:1)*r*q*21),166-h+round(q*r*(57*r-24)),2,2,i%3?ivory:ink[6])
}
}
}else if(k===21){
for(let i=0;i<76;i++){
const w=(noise(i)*220+t*(9+i%7))%220
const y=155+round(17*sin(i)+u*18*sin(w*.02+i))
rect(w-30,y,2+floor(10*noise(i+1)),1,i%4?ink[8]+'99':ivory)
}
fade(.52*p,()=>{for(let i=0;i<8;i++)rect(0,147+i*3,180,3,ink[8]+'33')})
}else if(k===23){
for(let i=0;i<96;i++){
const r=27+u*(i%3)*12,a=i*PI/48+t*(i%3===1?-1:1)*u
const x=90+r*cos(a),y=107+sin(a)*r*(1-.73*p)+cos(a)*r*.38*p
seg(x,y,x+cos(a)*3,y+sin(a)*3,i%4?ink[7]:honey)
}
}else if(k===24){
for(let d of [-1,1])for(let i=0;i<26;i++){
const x=90+d*(3+i*3),y=round(143-u*(22+i*2.8)+5*sin(i*.3+t*2))
const h=round(u*(13+16*sin(i*.14)+5*sin(i*7)))
seg(x,y,x-d*4,y+h,plum,4);seg(x,y,x-d*4,y+h-3,i%4?ink[5]:ink[8],2)
rect(x,y,2,1,ivory)
}
for(let i=0;i<28;i++)rect(90+round(sin(i*5)*u*76),161-round(u*noise(i)*38),3,2,wine)
}else{
for(let d of [-1,1])for(let j=0;j<14;j++){
const x=round(90+d*(10+j*6)),y=round(151-5*j+(1-u)*25*sin(j*.2)+sin(t*19)*u)
rect(x-4,y-2,9,6,soot);rect(x-3,y-2,7,1,coral);rect(x-2,y,5,2,red)
}
for(let i=0;i<30;i++){
const y=160+i,x=90+round(4*sin(i*.68))
rect(x-i*p*.38,y,1+i*p*.76,1,i%3?ink[7]:honey)
}
}
}
function landscape(k,t,f,open){
if(scene!==k){backdrop=layer(sky);plate=layer(()=>horizon(k));scene=k}
g.drawImage(backdrop,0,0)
firmament(k,t,f)
g.drawImage(plate,0,0)
for(let i=0;i<38;i++){
const v=(t*.43+i*.73)%1,dx=round((6+v*44)*sin(i*3.7)),x=89+dx
const h=round(165+v*28)
if(k===25||k===24||k===23){
rect(x,h,round(7-4*v),1,ink[6]+'a0')
}else rect(x,h,round((1-v)*7)+1,1,i%3?ink[6]+'d1':ink[8])
}
if(k===18||k===20){
for(let d of [-1,1])for(let j=0;j<3;j++){
const phase=(t*.43+.32*j)%1
for(let i=0;i<21;i++){
const x=90+d*(68-42*phase-i),h=round(180+phase*17-sin(i*.3)*2-j*2)
rect(x,h,1,3,ink[2]);if(i%5)rect(x,h,1,1,i%3?coral:honey)
}
}
}
if(k===23||k===24||k===18)for(let i=0;i<5;i++){
const x=round(39+12*t+i*7),b=round(90+8*sin(i*4)-t*2)
const h=round(2*sin(i*57+t*4))
seg(x-3,b-h,x,b,plum);seg(x,b,x+2,b-h,plum)
}
if(!reduceMotion){omens(k,t);climax(k,t)}
for(let i=0;i<85;i++){
const x=round((19*i+5*sin(2*t+i)+180)%180),y=215-round((noise(i+5)*193+t*(4+i%12))%193)
if(y<43||y>181&&Math.abs(x-90)<16)continue
rect(x,y,1,i%4===0?2:1,i%3?ink[6]+'9c':ivory)
}
if(!reduceMotion)fade(1-ease(f*.99),()=>rect(0,37,180,180,ink[0]+'ca'))
for(let i=0;i<6;i++)rect(0,209+i*2,180,2,ink[0]+'75')
const q=cl(open/.41),w=round(19+q*28)
for(let i=0;i<32;i++){
const a=i*PI/16+t*.45
fade((1-q)*(i/32<f?1:.3),()=>seg(90+cos(a)*w,185+sin(a)*w*.43,90+cos(a)*(w+3),185+sin(a)*(w+3)*.43,i%4?honey:ivory))
}
}
function leafmark(){
for(let d of [-1,1]){
rect(d>0?118:27,28,35,1,wine)
for(let i=0;i<5;i++){
const x=90+d*(21+i*4),y=32-i
seg(x,y,x+5*d,y-3,honey)
seg(x+2*d,y-1,x+3*d,y-4,coral)
}
rect(90+d*47,27,2,3,coral)
for(let i=0;i<3;i++)seg(90+d*(85-i*3),2,90+d*89,7+i*4,i===1?wine:red,2)
}
}
const accents={
18:['#102749','#155180','#2888aa','#62dce0','#ebfff7'],
20:['#042633','#054d58','#049888','#55e9cc','#ecffff'],
21:['#141438','#37315b','#f47b23','#ffd55e','#fffedd'],
23:['#190d30','#432063','#9252ca','#edbafb','#ffed99'],
24:['#0a2233','#125452','#19826a','#50dda4','#eaffcf'],
25:['#160d23','#3c1527','#8f1929','#ed3a24','#ffca72']
}
function crest(k,x,p,t){
const m=Math.abs(x-112),d=x-90
let h
if(k===18)h=11*sin(.072*x+t*5)+4*sin(.18*x-t*4)+2*sin(.29*x-t*5)-.0031*d*d
else if(k===20)h=8*sin(.14*x+t*5)-26*(.5+.5*cos(.14*x))**6
else if(k===21)h=27*(d/90)**2-15*(.5+.5*sin(.36*x))**8
else if(k===23)h=14*sin(x*.075-t*6)+4*sin(.12*x+t*4)
else if(k===24)h=10*sin(t*4-.066*x)-17*(.5+.5*sin(.28*x+t*2))**3
else h=round(m/16)*2+3*sin(.31*x+t*8)
return round(223-286*ease(p)+h*ease(p*4+.43))
}
function feather(x,y,a,c){
const u=sin(a),v=cos(a)
for(let n=0;n<9;n++){
const w=n>1&&n<7?2:1
rect(x+round(u*n),y+round(v*n),w,w,n%3?c[3]:c[4])
rect(x+round(u*n)-w,y+round(v*n),w,w,c[2])
}
}
function surf(k,p,t,a){
const c=accents[k],sea=k===18||k===20
const reach=120*ease(a/.78),x0=max(0,112-reach),x1=min(179,112+reach)
const f=x=>crest(k,x,p,t)
const dim=cl(a*7)*(1-ease((p-.68)/.29))
fade(dim,()=>{
for(let x=round(x0);x<=x1;x++){
const h=f(x),s=noise(x+3),m=round(2+3*s)
if(h>359||h<-35)continue
rect(x,h,1,9+m,c[1]);rect(x,h,1,4+m,c[2])
rect(x,h,1,m,c[3]);if(s>.24)rect(x,h,1,1,c[4])
if(x%4===0)rect(x,h+10+round(16*noise(x+33)),2,1,c[2])
}
if(sea)for(const d of [-1,1]){
const cx=112+d*min(reach*.76,42+9*sin(5*t+d))
const cy=f(cx)+3
const rad=(12+6*sin(4*t+d))*cl(a*3)
for(let j=0;j<21;j++){
const u=j/20,angle=u*3.78,r=rad*(1-u*.77)
const x=round(cx-d*r*cos(angle)),y=round(cy-r*sin(angle)-u*rad*.77)
const w=round((1-u)*r*.53)+1
ellipse(x,y,w,w,c[2]);ellipse(x,y-1,round(w*.74),round(w*.76),c[3])
rect(x,y-w,2,2,c[4])
}
}
for(let i=0;i<62;i++){
const u=(noise(7*i)+t*(.8+noise(i)))%1
const x=round(x0+noise(i+30)*(x1-x0)),y=f(x)-round(u*(1-u)*(18+noise(i+9)*123))
if(k===24&&i%6===0)feather(x,y,t*5+i,c)
else if(k===25&&i%8===0){
for(let j=0;j<7;j++){
rect(x-1,y+j*5,4,6,c[1]);rect(x,y+1+j*5,2,4,c[3]);rect(x,y+2+j*5,2,2,soot)
}
}else{
const len=sea?round(u*3):k===23?1:3+i%9
rect(x,y,k===23?4:1,len+1,i%3?c[3]:c[4])
}
}
})
}
function spring(fx){
if(reduceMotion||fx.age<=.29||fx.age>=ritual.enter)return
lightWorld(fx.item.k)
const k=fx.item.k,a=fx.age-.29,r=ease(a/.78),c=accents[k]
g.save();g.scale(2,2)
const x0=round(112-120*r),w=round(240*r)
if(w>0){
fade(.92*r,()=>{
for(let i=0;i<8;i++)rect(x0,223+i*6,w,9+i*12,i===0?c[1]:c[0])
})
for(let i=0;i<13;i++){
const x=100+i*2,y=219+round((sin(a*12)+noise(i))*3)
rect(x,y,2,round((9+noise(i)*18)*r),c[1+i%3])
}
surf(k,0,fx.age,a)
}
g.restore()
}
function margin(k,t){
const c=accents[k]
for(let d of [-1,1]){
for(let i=0;i<33;i++){
const f=i/32,y=round(360-f*135),w=round((1-f)**4*52)
const x=d<0?0:180-w
rect(x,y,w,4,c[0])
if(i%2===0)rect(d<0?w:179-w,y,2,1,c[2])
}
for(let j=0;j<33;j++){
const p=(j/33+t*.17)%1
const x=round(90+d*(88-p*p*54)),y=round(359-22*sin(p*PI)-p*6)
rect(x,y,2,1,j%4?c[2]:c[4])
}
}
}
function arrival(k,v){
const p=cl(v/.85),u=1-(1-p)**3
fade(1-ease((p-.43)/.56),()=>{
if(k===18||k===20){
const n=k===18?1:3
for(let j=0;j<n;j++){
const x=180+(j-(n-1)*.5)*87,y=372+Math.abs(j-1)*5
for(let i=0;i<36;i++){
const d=i%2?1:-1,q=noise(i+j)
const X=x+d*(4+u*(k===18?138:56)*q),Y=y+u*u*133-u*(162+117*noise(i+1))
seg(X,Y,X-d*q*4,Y+15-21*u,i%3?ink[7]:ivory,2)
}
for(let i=0;i<3;i++)ellipse(x,y+5*i,(148-i*24)*u,(8-i*2)*u,i%2?ink[6]:ink[8])
}
}else if(k===21){
for(let j=0;j<19;j++){
const x=180+(j-9)*20
seg(180,278,x,278+(j%2?-1:1)*u*162,honey+'65',4)
}
rect(0,281,360,3,ivory);rect(35,276,290,1,honey)
}else if(k===23){
for(let j=0;j<4;j++)for(let i=0;i<44;i++){
const r=34+j*21+u*76,a=j*PI/2+(1-u)*5+i*.026
const x=180+cos(a)*r,y=280+sin(a)*r*.68
rect(x,y,i/9+1,3,i<30?ink[7]:ivory)
}
}else if(k===24){
for(let j=0;j<44;j++)feather(180+Math.sin(j*4)*u*188,270-150*(1-u)+132*sin(j)*u,j+4*u,accents[k])
}else{
for(let d of [-1,1]){
const x=180+d*186*u
rect(d<0?x-180:x,109,180,290,soot)
rect(x,109,5,290,honey)
for(let i=0;i<16;i++){
const X=x+d*(14+noise(i)*60),Y=117+i*17
rect(X,Y,19,9,wine);rect(X+1,Y,19,2,coral)
}
}
}
})
}
function paint(fx,capsule){
lightWorld(fx.item.k)
const k=fx.item.k,age=fx.age-ritual.enter,v=fx.since,t=reduceMotion?2.6:age
const f=ease(age/ritual.breakAt),seal=reduceMotion?0:ease((v+.43)/.42)
const lift=reduceMotion?1:ease(age/.59),opened=v>=0
const left=fx.settle-fx.age,out=ease(1-left/ritual.returnTime)
const p=reduceMotion?1:min(cl(age/ritual.sweep),cl(left/ritual.returnTime))
g.save();g.imageSmoothingEnabled=false
g.save();g.scale(2,2)
if(p<1){
fade(.37*ease(1-out),()=>rect(0,0,180,360,soot))
g.save()
g.beginPath()
for(let x=0;x<180;x+=2){
const y=max(0,crest(k,x,p,fx.age))
g.rect(x,y,2,360-y)
}
g.clip()
}
fade(1-ease((out-.77)/.23),()=>{
landscape(k,t,f,v)
if(v>0)fade(ease(v/.45)*(1-out),()=>{
for(let j=0;j<5;j++)ellipse(90,142,83-j*9,66-j*7,soot+'25')
})
margin(k,t)
leafmark()
})
if(p<1){
g.restore()
surf(k,p,fx.age,min(.83,left*2))
}
g.restore()
if(p>.78)fade(ease((p-.78)/.22),()=>titleAt('神 话',180,58,23,'#fff6e2','#ed343d'))
const settle=reduceMotion?0:sin(t*3)*2
const cy=round(293+lift*73-seal*68+settle)
if(v<.54){
fade(1-ease(v/.48),()=>{
const radius=round(57-lift*28+seal*13)
for(let j=4;j>0;j--)ellipse(180,cy,radius+j*5,radius+j*5,'#ff492019')
foundryFX.split(capsule,180,cy,4,radius/19,v,true)
})
}
if(!opened){
const lyrics=verse[k]
for(let i=0;i<3;i++){
const u=ease((age-ritual.lines[i])/.43)
const y=485+i*48+(reduceMotion?0:round((1-u)*6))
fade(u*(1-seal),()=>{
captionAt(lyrics[i],180,y,i===2?18:17,i===2?ink[9]:ink[10])
})
}
for(let j=0;j<3;j++){
const x=180+(j-1)*18
const bright=age>ritual.lines[j]
bevel(x-4,436,8,8,3,bright?ink[7]:ink[2])
if(bright)rect(x-2,438,4,4,ivory)
}
if(!reduceMotion&&seal>0)fade(seal*.8,()=>rect(0,80,360,568,soot))
}else{
const reveal=reduceMotion?1:cl(v/.58),rem=1-ease(reveal)
const yaw=k===23?PI*2:k===24?-1.25:k===20?.65:.35
const face=reduceMotion?2.35:2.35+.32*sin(v*1.6)+yaw*rem
if(!reduceMotion&&v<.66){
const a=cl(v/.66)
fade((1-a)**2,()=>{
for(let i=0;i<48;i++){
const theta=i*PI/24,L=45+(1-(1-a)**3)*(65+125*noise(i))
const x=180+L*cos(theta),y=291+L*sin(theta)
seg(x,y,x+cos(theta)*(7+i%15),y+sin(theta)*(7+i%15),i%3?ivory:honey,i%3?2:3)
}
ellipse(180,291,85,85,ink[9]+'77')
})
}
const scale=reduceMotion?1:k===25?.16+.84*FX.ease.outBack(reveal,2):.44+.56*FX.ease.outBack(reveal,1.5)
const dy=rem*({18:131,20:78,21:72,23:0,24:-167,25:0})[k]
const dx=k===24?rem*56:k===21?-rem*64:0
if(!reduceMotion&&v<.85)arrival(k,v)
const blend=1-ease(out*2.9),angle=face*(1-out)+(2.35+.29*sin(fx.age*2.1))*out
fade(cl(reveal*3),()=>{
if(reveal>=.93)fade(blend,()=>exhibitWake(k,180,280,face,t))
weaponRig.prizeView(k,180+dx,280+dy+(9+3*sin(fx.age*3))*out,angle,(3.15-.63*out)*scale)
fade(blend,()=>{
titleAt(weapons[k],180,462,34,ink[10],ink[8])
})
})
const [,,,,,,,,,,origin,,,source,...story]=forgePlans[k-14]
fade(blend*ease((v-.34)/.24),()=>captionAt(origin+'  /  '+source,180,508,14,honey))
for(let i=0;i<3;i++)fade(blend*ease((v-.39-.085*i)/.26),()=>captionAt(story[i],180,551+i*27,15,ink[10]))
}
g.restore()
}
return {paint,spring,tint:k=>worlds[k][9]}
})()
function lampSignal(a,fx,prize){
const ready=a>=0&&prize.results.length>0
const stroke=gesture?.b?.label==='拉杆'?(gesture.stroke||0):0
const cap=ready?prize.plan.peak:prize.seen??0
const u=ready?1:stroke
const rise=reduceMotion||crank.ramp==null?1:limit(crank.rise||0,0,1)
const tier=u>0?stagedTier(min(u,rise),cap):-1
const progress=u>0?max(.1,min(u,rise+.1)):0
const ink=tier>=0?['#b6cbdd','#38c5ff','#b17afe','#ffcb2f','#ff303c'][tier]:'#e2f6ff'
return {ink,lit:round(progress*5),side:round(progress*11),tier}
}
const arcade=(()=>{
const {layer,path:P,oval:O,line:L,mirror:both,pin,ink:I,light:Y,chalk:W}=studio
const dark='#0b1225',shine='#deffff'
const caps=new Map(),pigments=[
[0x253858,0x516887,0x8ca9c1,0xc1d7e4,0xe7f7ff],
[0x073270,0x0a66bb,0x189bdf,0x3edcfa,0x90ffff],
[0x401a73,0x6323a7,0x9d50ee,0xc68cff,0xe9b8ff],
[0x983514,0xdb6118,0xff9e16,0xffca36,0xffed91],
[0x8c1732,0xcc2a41,0xf5494c,0xff8377,0xffc7a0],
[0x34445a,0x7386a9,0xb0c8d6,0xe1eff0,0xfffee8]]
function capsule(x,y,idx,ang,size=1,spin=0,back=false){
const roll=round(sin(spin)*3)
const step=(round(ang*10/PI)%20+20)%20,id=(roll+3)*20+step,sx=40*step,sy=40*(roll+3)
let atlas=caps.get(idx)
if(!atlas){
const sheet=deviceIO.surface();sheet.width=800;sheet.height=280
atlas={sheet,ctx:context2D(sheet),ready:new Uint8Array(140)};caps.set(idx,atlas)
}
if(!atlas.ready[id]){
const ctx=atlas.ctx,im=ctx.createImageData(40,40),px=im.data
const u=sin(step*PI/10),v=cos(step*PI/10)
for(let j=0;j<40;j++)for(let i=0;i<40;i++){
const a=(i-19.5)/19,b=(j-19.5)/19,rr=a*a+b*b
if(rr>1)continue
const z=Math.sqrt(1-rr),dot=(a*u-b*v)*.83+z*(roll*.185+.19)
const l=limit(floor(1.6+2.85*(.48*z-.64*b-.45*a)),0,4)
let color=pigments[idx][dot>0?l:max(0,l-1)]
if(Math.abs(dot)<.07)color=dot>0?0x15233e:0x7394aa
if(dot>.07&&dot<.14)color=pigments[idx][min(4,l+1)]
if(rr>.77&&rr<.855&&b<.45)color=pigments[idx][min(4,l+1)]
if(rr>.875)color=0x0b162b
if(((a+.37)**2+(b+.52)**2*1.5)<.036||((a+.09)**2+(b+.68)**2)<.009)color=0xffffff
if(a>.51&&b>.12&&b<.32&&rr<.65)color=pigments[idx][3]
const k=4*(j*40+i)
px[k]=color>>16;px[k+1]=color>>8&255;px[k+2]=color&255;px[k+3]=255
}
ctx.putImageData(im,sx,sy);atlas.ready[id]=1
}
const rad=round(20*size)
g.drawImage(atlas.sheet,sx,sy,40,40,round(x)-rad,round(y)-rad,rad*2,rad*2)
if(back)ellipse(round(x),round(y),rad-1,rad-1,'#0e1e4c50')
}
const sets=[['#aabacc','#f5f3e5','#63768a','#f68443'],['#287cc2','#8bdfff','#164d89','#78f3ff'],['#ec9021','#ffda58','#a05416','#ffe181']].map(([base,hi,shade,lamp],r)=>{
const steel='#475a72',edge='#8396a8',steel2='#293548',cold='#bcd4de',black='#080e1a'
function bolt(x,y){
O(x,y,4,4,dark);O(x,y-1,3,3,edge);L(black,1.5,'M'+(x-1)+' '+(y+1)+' L'+(x+1)+' '+(y-2))
}
const body=layer(352,452,()=>{
O(178,493,157,20,black)
P(steel2,'M33 125 L277 95 L310 98 L333 115 L332 457 L298 496 L53 505 L26 489Z',black,4)
P(shade,'M288 132 L318 103 L330 118 L329 454 L293 489Z')
P(steel2,'M298 163 L324 144 L324 345 L299 364Z',I)
for(let j=0;j<11;j++)L(steel,4,'M303 '+(178+j*17)+' L'+'319 '+(165+j*17))
P(base,'M298 384 L326 362 L325 443 L298 470Z')
for(let j=0;j<5;j++)L(steel2,5,'M304 '+(403+10*j)+' L320 '+(389+10*j))
P(hi,'M28 121 L61 94 L299 94 L320 103 L284 132Z',black,3)
P(base,'M61 111 L74 98 L292 98 L277 112Z')
P(steel2,'M97 107 L103 101 L244 101 L236 107Z')
P(base,'M28 113 L284 113 L298 124 L299 481 L281 500 L49 500 L26 481 L22 133Z',black,4)
P(hi,'M25 130 L32 116 L278 116 L293 126 L291 134 L37 130 L33 460 L25 449Z')
P(shade,'M273 133 L296 128 L296 482 L277 498 L49 498 L29 480 L270 480Z')
P(steel2,'M24 144 L296 144 L296 363 L282 381 L37 381 L24 366Z',I,3)
P(steel,'M32 145 L280 145 L292 152 L292 327 L271 352 L37 352Z')
P('#101d31','M41 154 L280 154 L286 161 L286 295 L264 313 L252 348 L58 348 L41 331Z',dark,3)
P('#223854','M45 164 L266 164 L266 270 L178 293 L45 254Z')
L(cold,2,'M43 231 L43 160 L52 153 L272 153')
for(let i=0;i<9;i++){const x=93+i*17;L(steel,3,'M'+x+' 167 L'+(x+8)+' 167')}
P(steel2,'M32 252 L286 252 L290 336 L279 352 L38 352 L32 340Z',I,2)
P(steel,'M33 261 L288 261 L288 332 L273 344 L40 344 L33 336Z')
P(steel,'M30 341 L160 341 L183 365 L283 365 L291 375 L291 478 L277 494 L50 494 L30 478Z',I,3)
P(steel2,'M39 348 L154 348 L175 369 L281 369 L284 475 L272 486 L51 486 L39 476Z')
P(base,'M36 353 L144 353 L174 380 L174 482 L45 482 L36 472Z',dark,2)
L(hi,3,'M39 466 L39 356 L139 356')
P(black,'M195 355 L265 355 L279 369 L279 466 L267 477 L194 477 L182 465 L182 369Z',dark,3)
P('#34465c','M185 371 L195 360 L265 360 L275 370 L275 460 L254 445 L205 445 L185 460Z')
P('#111e2d','M191 376 L200 368 L260 368 L270 378 L270 456 L256 445 L204 445 L191 455Z')
P('#080e1c','M203 384 L256 384 L256 446 L204 446Z')
P('#415972','M188 458 L206 444 L254 444 L272 458 L272 472 L190 472Z')
L('#607791',2,'M196 453 L206 445 L254 445 L262 450')
L(base,5,'M183 442 L183 368 L196 355 L264 355 L278 368 L278 442')
L(hi,2,'M186 400 L186 369 L198 358 L262 358')
L(shade,3,'M269 365 L275 371 L275 430')
for(let j=0;j<3;j++)L(steel2,2,'M'+(207+j*20)+' 446 L'+(202+j*24)+' 454')
P(black,'M30 478 L51 489 L283 489 L295 477 L296 490 L281 505 L48 505 L29 490Z')
L(edge,3,'M33 485 L49 495 L275 495 L289 487')
for(const i of [40,285])for(const j of [130,336,469])bolt(i,j)
bevel(54,121,214,18,4,dark)
for(let j=0;j<5;j++)L(hi,4,'M'+(62+j*9)+' 135 L'+(69+j*9)+' 125')
for(let j=0;j<r+1;j++)rect(235-j*11,125,7,9,lamp)
bevel(56,360,93,117,9,shade)
bevel(57,359,91,116,9,hi)
bevel(58,361,89,114,9,black)
bevel(61,365,83,107,7,steel2)
bevel(76,365,52,107,6,black)
for(let d of [-1,1]){
const x=d<0?66:133
rect(x,372,5,92,black);rect(x+1,372,3,89,steel);rect(x+1,372,1,89,cold)
for(let j=0;j<9;j++)rect(x,376+j*10,5,2,black)
for(let j of [2,5,6])rect(x,376+j*10,5,2,hi)
rect(d<0?47:152,389,6,62,black)
}
for(let j=0;j<12;j++){
const y=369+8*j
rect(81,y,42,5,steel2);rect(82,y,40,1,steel)
}
for(let x of [85,115]){
rect(x,368,5,96,edge);rect(x+1,369,2,94,cold)
}
bolt(50,367);bolt(160,469)
for(let j=0;j<3;j++)L(shade,3,'M'+(143+j*6)+' 385 L'+(149+j*6)+' 376')
},-3,-74)
const hatch=layer(294,367,()=>{
L('#9eccdc',3,'M37 249 L37 158 L47 147 L280 147 M286 187 L286 256')
P(steel2,'M32 255 Q159 302 289 255 L289 327 L275 341 L46 341 L32 327Z',I,3)
P(steel,'M34 259 Q161 306 287 259 L287 321 L273 335 L48 335 L34 322Z')
P(edge,'M35 260 Q162 309 286 260 L285 273 Q160 320 35 273Z')
L(cold,2,'M38 263 Q162 309 283 263')
L(dark,3,'M39 275 Q161 321 282 275')
P(shade,'M36 284 L87 299 L78 332 L48 332 L36 319Z',I,2)
P(base,'M37 285 L83 300 L76 328 L48 328 L37 318Z')
P(shade,'M282 284 L231 299 L240 332 L270 332 L282 319Z',I,2)
P(base,'M281 285 L235 300 L242 328 L270 328 L281 318Z')
for(let j=0;j<3;j++){
L(dark,4,'M'+(46+j*9)+' 317 L'+(53+j*9)+' 303')
L(dark,4,'M'+(253+j*9)+' 317 L'+(246+j*9)+' 303')
}
bevel(93,305,133,26,5,edge);bevel(93,304,133,25,5,I)
bevel(97,307,125,19,4,'#111f30')
P(steel,'M185 455 L277 455 L279 466 L268 481 L194 481 L183 467Z',dark,3)
L(cold,3,'M186 457 L275 457')
P(black,'M192 466 L272 466 L266 475 L198 475Z')
for(let j=0;j<4;j++)L(base,4,'M'+(211+j*11)+' 472 L'+(215+j*11)+' 468')
},-12,-129)
const grip=layer(112,58,()=>{
P('#050e1c','M-29 -12 L29 -12 L34 -6 L34 12 L25 21 L-25 21 L-34 12 L-34 -6Z')
bevel(-30,-8,60,24,4,steel);rect(-22,14,44,3,edge)
bevel(-46,-13,92,29,7,black);bevel(-44,-12,88,24,6,steel)
for(let d of [-1,1]){
const x=d<0?-42:33
rect(x,-9,10,18,edge);rect(x,-8,10,5,cold);rect(x,4,10,5,steel2)
rect(x+3,-10,3,20,black);rect(x+4,-8,1,6,W)
}
bevel(-34,-15,68,30,5,black)
bevel(-32,-13,64,26,4,'#802121')
bevel(-32,-12,64,20,4,'#ee4026')
rect(-29,-11,58,5,'#ff8c3b')
rect(-27,-10,42,2,'#ffe292');rect(-27,8,54,2,'#b8221d')
for(let i=-5;i<=5;i++)if(Math.abs(i)>=3){
rect(i*5-1,-7,2,13,'#ad2f20');rect(i*5+1,-7,1,10,'#ff7336')
}
bevel(-11,-7,22,13,3,'#861c22')
for(let j=0;j<2;j++)for(let d of [-1,1])seg(0,3-j*4,6*d,-j*4,'#fff3c9',2)
})
return {body,hatch,grip,hi,base,lamp}
})
function transmission(led,lit,y){
const steel='#94aaba',shadow='#101827',edge=lit?led:'#7091a9'
const phi=reduceMotion?crank.handle:crank.wheel
function wheel(x,y,r,n,angle){
ellipse(x,y+2,r+2,r+2,'#040c19')
for(let j=0;j<n;j++){
const z=angle+j*2*PI/n,u=cos(z),v=sin(z),x0=x+r*u,y0=y+r*v
seg(x0-u*3,y0-v*3,x0+u*2,y0+v*2,v<-.3?steel:'#435d72',4)
if(v<0)rect(x0+u,y0+v,3,1,'#e3f6ff')
}
ellipse(x,y,r,r,steel);ellipse(x,y+1,r-1,r-1,'#415266')
ellipse(x,y,r-4,r-4,shadow)
for(let j=0;j<5;j++){
const z=angle+j*2*PI/5,u=cos(z),v=sin(z)
seg(x,y,x+u*(r-3),y+v*(r-3),'#6b8496',3)
if(j===0||j===2)seg(x+u*(r-4),y+v*(r-4),x+u*(r-1),y+v*(r-1),edge,3)
}
ellipse(x,y,6,6,shadow);ellipse(x,y,5,5,steel)
ellipse(x,y+1,4,4,'#374357');rect(x-2,y-1,4,2,edge)
}
g.save();g.beginPath();g.rect(61,365,83,106);g.clip()
bevel(62,371,81,91,8,shadow)
bevel(65,375,75,84,6,'#040916')
for(let j=0;j<10;j++)rect(66,380+8*j,73,1,'#1f2f3a')
wheel(78,439,12,10,-phi*1.8+.19)
wheel(128,393,13,11,-phi*18/11+.05)
wheel(102,416,21,18,phi)
for(let j=0;j<14;j++){
const h=366+(j*8+round(crank.handle*71))%107
rect(73,h,6,4,'#425568');rect(73,h,6,1,'#aec1c8')
}
rect(69,366,4,103,'#647a8d')
if(lit)for(const x of [64,138])rect(x,376,2,78,led+'8a')
g.restore()
}
function show(t,a,balls,r,prize,fx){
const cabinet=()=>{
const sig=lampSignal(a,fx,prize),tier=sig.tier
if(tier!==crank.light){
if(tier>0&&crank.light!=null&&crank.ramp!=null){
play(170+64*tier,45,.067,.024+.006*tier,'square')
if(tier>=3){play(74,29,tier===4?.34:.19,tier===4?.08:.05);buzz(tier===4?23:10)}
}
crank.light=tier;crank.litAt=uiTime
}
const shock=reduceMotion||tier<2||crank.ramp==null?0:(tier-1)*Math.exp(-11*(uiTime-crank.litAt))
const shake=reduceMotion||a>=0?0:crank.rpm**4*(.16+.19*max(0,tier))
g.save()
g.translate(round((shock+shake)*sin(89*t)),round((shock+shake)*cos(78*t)))
draw(t,a,balls,r,prize,fx)
g.restore()
}
if(fx)foundryFX.paint(fx,cabinet,capsule,balls[fx.j])
else cabinet()
}
function draw(t,a,balls,r,prize,fx){
const {body,hatch,grip,hi,base,lamp}=sets[r]
const sig=lampSignal(a,fx,prize),led=sig.ink
body()
captionAt(prize.pool===0?'遗 迹 探 险':prize.pool===1?'赛 道 风 云':'四 象 巡 游',165,130,12,sig.lit?led:hi)
g.save();g.beginPath();g.rect(43,155,241,132);g.clip()
for(let j=0;j<12;j++)rect(45,156+j*11,238,11,['#0b1529','#0f1d35','#132742','#19314e','#1b3657','#244361','#2b516e','#38607c','#436d88','#467697','#5986a2','#395977'][j])
for(let j=0;j<5;j++)seg(52+j*56,158,76+j*43,249,'#a4d2ee21',2)
for(let j=0;j<2;j++){
const x=62+j*110
bevel(x,222,93,26,5,dark)
for(let i=0;i<5;i++){
const angle=(i*PI*.2+crank.agitator*.21)%PI
rect(x+4,round(234-10*cos(angle)),85,1+round(2*sin(angle)),i===2?'#537892':'#314c68')
}
}
g.restore()
const {count,results}=prize
const order=balls.slice().sort((b,p)=>b.z-p.z)
for(const b of order){
const age=a-b.i*pitch
if(b.i<count&&(age>=crackAt||fx?.j===b.i))continue
if(!loose(b)&&age>=seatAt&&age<releaseAt)continue
const depth=limit((b.z+31)/59,0,1),size=.75+depth*.29
const x=round(b.x+(1-depth)*(165-b.x)*.045),y=round(b.y-(1-depth)*7)
if(b.falling){g.save();g.beginPath();g.rect(191,377,78,81);g.clip()}
ellipse(x+2,y+6,round(18*size),round(16*size),'#04112072')
capsule(x,y,b.c,b.q,size,b.roll,depth<.38)
if(b.falling)g.restore()
}
for(let j=0;!prize.pool&&j<results.length;j++){
if(prize.plan.cues.some(cue=>cue.j===j))continue
const elapsed=a-pitch*j-crackAt
if(elapsed<0||j+1<count&&elapsed>.39)continue
const b=balls[j],k=results[j].k,q=limit(elapsed/.26,0,1)
const s=FX.ease.outBack(limit((elapsed-.04)/.26,0,1))
if(q<1)foundryFX.split(capsule,b.x,436,b.c,1,q*.55,false)
if(s>0){
const spin=reduceMotion?0:.28*sin(elapsed*2.3)
const flight=j+1===count?0:limit((elapsed-.11)/.28,0,1),m=1-.5*flight
weaponRig.prizeView(k,230+(46+j*67-230)*flight,436-8*s+133*flight,2.32+spin*.4,s*m*([0,4,5,7,8,13].includes(k)?.88:1.16))
}
}
g.save()
g.globalAlpha=.10
P('#c0f7ff','M44 158 L125 158 L48 240Z M178 158 L210 158 L102 266 L77 258Z M195 272 L248 218 L220 265Z')
g.globalAlpha=.38
L(shine,3,'M47 207 L47 161 L75 161 M279 186 L279 221')
g.restore()
hatch()
if(sig.lit){
const load=sig.lit/5
const pulse=reduceMotion?0:Math.exp(-7*(uiTime-crank.litAt))
if(sig.tier>=2){
g.save()
g.globalAlpha*=load*(.31+.39*pulse)
L(led,3,'M26 456 L26 133 L61 94 L296 94 L330 117 L330 453 L286 501 L50 501 L27 481')
for(let i=0;i<3;i++){
seg(46+i*9,317,53+i*9,303,led,2)
seg(253+i*9,317,246+i*9,303,led,2)
}
g.restore()
}
g.save();g.globalAlpha*=load
for(let j=0;j<7;j++){
rect(43,156+j*4,239,4,led+['63','51','42','30','23','17','0b'][j])
for(let x of [43+j*3,280-j*3])rect(x,159,3,93,led+['68','4b','33','22','15','0d','06'][j])
}
L(led,2,'M45 160 L45 156 L281 156 M196 446 L259 446')
for(let i=0;i<5;i++)seg(62+i*9,135,69+i*9,125,led,3)
g.restore()
}
for(let j=0;j<5;j++){
const x=103+23*j,on=j<sig.lit
bevel(x,312,20,9,2,on?led:'#35485c')
rect(x+1,312,18,2,on?'#ffffffb8':'#597086')
if(on)rect(x+3,314,14,3,'#ffffff69')
}
for(let j=0;j<11;j++){
const y=177+j*17
if(j>=11-sig.side){
seg(304,y,319,y-12,led+'44',5);seg(304,y,319,y-12,led,3);seg(305,y,318,y-11,'#ffffff99')
}
}
for(let j=0;j<=r;j++)rect(235-j*11,125,7,9,sig.lit?led:'#465468')
rect(97,102,147,4,'#142236')
if(sig.lit)rect(97,102,round(147*sig.lit/5),4,led)
const hit=limit(floor((a-seatAt)/pitch),0,count-1)
const time=a-hit*pitch
const open=limit((time-1.16)/.22,0,1)*limit((1.89-time)/.20,0,1)
const lip=round(377+(a>=crackAt?10:24)*(1-open))
bevel(193,367,75,11,3,dark)
rect(198,371,65,3,sig.lit?led:'#54718a')
for(let y=377;y<lip;y+=6){
rect(194,y,73,5,'#3c4e61');rect(194,y,73,1,'#8395a5')
}
rect(194,lip,73,3,dark)
for(let d of [-1,1]){
const x=d<0?48:153
for(let i=0;i<8;i++)rect(x,445-i*7,4,5,i<round(sig.side*8/11)?led:'#30445e')
}
const y=round(380+71*crank.handle)
transmission(led,sig.lit,y)
rect(95,370,14,max(0,y-368),'#263348')
rect(97,370,9,max(0,y-368),'#98b1c3')
rect(98,370,3,max(0,y-368),'#e5f3f5')
bevel(59,y-4,88,26,5,'#01071190')
g.save();g.translate(dial.x,y);grip();g.restore()
for(const s of crank.sparks||[]){
const a=1-s.age/s.life
if(a<=0)continue
g.save();g.globalAlpha*=min(1,a*2)
const dx=s.vx*.04*a,dy=s.vy*.04*a
seg(s.x-dx,s.y-dy,s.x,s.y,'#ff7c2f70',3)
seg(s.x-dx,s.y-dy,s.x,s.y,'#ffaf49')
rect(s.x,s.y,2,1,'#fff9cb');g.restore()
}
cabinetShell(prize.pool,r,t,sig)
const age=uiTime-crank.ding
if(age>=0&&age<.87){
const u=age/.87,wave=reduceMotion?0:Math.exp(-7*age)*sin(62*age)
const X=round(dial.x+10+3*wave),Y=round(344-(reduceMotion?0:41*u+4*wave))
g.save();g.globalAlpha*=limit((1-u)*2.2,0,1)
if(!reduceMotion)for(let d of [-1,1])for(let n=0;n<2;n++){
const h=(age-.078*n)*3
if(h<0||h>1)continue
const x=round(X+d*(16+19*h))
g.save();g.globalAlpha*=1-h
seg(x,Y-6,x+2*d,Y-1,'#ffeaaa',2);seg(x+2*d,Y,x,Y+5,'#ffeaaa',2);g.restore()
}
titleAt('叮',X,Y,22,'#ffffed','#ffda69')
g.restore()
}
}
function miniature(pool,r,t){
const {body,hatch,grip,hi}=sets[r]
body()
captionAt(['遗迹探险','赛道风云','四 象'][pool],165,130,13,hi)
for(let j=0;j<10;j++)rect(44,156+j*13,239,13,['#0d182c','#10253f','#132b46','#193a55','#214662','#2a5473','#386482','#487a95','#5192a4','#316083'][j])
for(let j=0;j<16;j++){
const x=65+j%6*38+(j>11?18:0),y=249-floor(j/6)*34-Math.abs(x-160)*.13
capsule(x,y,[1,2,0,3,4,5,0][(j*3+r)%7],j*.73,1,j*.42,false)
}
hatch()
for(let j=0;j<5;j++)bevel(103+j*23,312,20,9,2,hi)
g.save();g.translate(102,388);grip();g.restore()
cabinetShell(pool,r,t,{lit:0})
}
return {miniature,show,suspense:foundryFX.suspense,invoke:fx=>invocation.paint(fx,capsule)}
})()
let coPilot=false,loadCars=[0,1],loadGuns=[0,1],reveal=0,lootTime=-1
function todayId(){return floor((Date.now()+28800000)/86400000)}
function rollTarget(previous=-1){
const z=Math.random()
return {id:previous<0?floor(Math.random()*3):(previous+1+floor(Math.random()*2))%3,rank:z<.65?0:z<.93?1:2,retry:previous>=0}
}
function validTarget(v){return v&&[0,1,2].includes(v.id)&&[0,1,2].includes(v.rank)}
function openDaily(){
const day=todayId()
coPilot=false
if(book.day!==day||!Array.isArray(book.targets)||!book.targets.length||!book.targets.every(validTarget)){
book.targets=[rollTarget()];book.day=day
}else if(book.targets.length>1){
book.targets=[book.targets.find(v=>v.won)||book.targets.find(v=>v.retry)||book.targets[0]]
}
if(book.owned.includes(book.car))loadCars[0]=book.car
loadCars=loadCars.map((n,i)=>book.owned.includes(n)?n:book.owned[i%book.owned.length])
loadGuns=[armIndex(),ownedGuns().includes(loadGuns[1])?loadGuns[1]:0]
showPage('daily');revealCard()
}
function revealCard(){
const v=book.targets[0]
reveal=v.seen||reduceMotion?0:uiTime+2.1;v.seen=true;saveGame()
}
function briefing(t){
if(book.day!==todayId())return openDaily()
const v=book.targets[0],{id,rank:r}=v,[name,map,skill,weak,tip]=bosses[id],c=rankInk[r]
pageTop('冒险模式','首领挑战',coPilot?()=>coPilot=false:null)
const hold=reveal>uiTime
if(hold){
rect(0,72,360,648,'#0b1425')
titleAt('首领挑战',180,146,27)
const left=reveal-uiTime
ellipse(180,400,110,22,'#23324a');ellipse(180,400,85,13,c)
g.save();g.translate(180,302)
if(left>.65)g.filter='brightness(0.18)'
crete.enemy(t,0,0,0,false,false,0,0,0,left>.65?floor(t*7)%3:id,r);g.restore()
rect(53,216+(t*230)%177,254,2,c)
titleAt(left>.65?'搜寻中…':name,180,488,28,ivoryMenu,c)
captionAt('轻触继续',180,553,14,dimUI)
bind(0,73,360,647,()=>reveal=0,'跳过');return
}
pad(15,85,330,296,'#172338',c)
g.save();g.beginPath();g.rect(20,90,320,211);g.clip()
g.translate(0,90);templeRoad({id,scroll:t*33})
rect(0,0,360,211,'#060d215b')
g.translate(180,108);g.scale(1.06,1.06)
crete.enemy(t,.14+.14*sin(t*3),0,0,false,true,sin(t*2)*.52,0,0,id,r)
g.restore()
bevel(26,98,60,26,5,'#101b2d');captionAt(ranks[r],56,111,15,c)
const left=Math.ceil((((book.day+1)*86400000-Date.now()-28800000)/60000))
const two=n=>('0'+n).slice(-2)
bevel(231,98,101,25,4,'#101b2d')
captionAt(two(floor(left/60))+'时'+two(left%60)+'分刷新',282,111,12,ivoryMenu)
titleAt(name,31,323,22,ivoryMenu,c,'left')
captionAt(map+'  /  '+([135,300,480][r])+' 秒',328,323,13,ivoryMenu,'right')
rect(28,339,304,1,'#36516c')
for(let i=0;i<2;i++){
const x=30+146*i
bevel(x,347,40,21,4,i?'#204b60':'#693342')
captionAt(i?'弱点':'攻击',x+20,357,13,i?'#90f7ff':'#ffd4ad')
captionAt(i?weak:skill,x+47,357,14,ivoryMenu,'left')
}
btn(16,395,157,44,'换首领',()=>chooseItem('boss',id,k=>{v.id=k;v.won=false;saveGame()}))
btn(185,395,158,44,'难度 · '+(ranks[r]),()=>{
v.rank=(r+1)%3;v.won=false;saveGame()
})
if(!coPilot){
captionAt('我的战备',16,466,16,ivoryMenu,'left')
captionAt('通关  +'+(r===2&&!book.firstWins.includes(id)?1200:[120,220,600][r])+' 金币',344,466,14,c,'right')
for(let a=0;a<2;a++){
const x=16+168*a,idx=a?loadGuns[0]:loadCars[0]
pad(x,485,159,90,'#203349','#647d95')
if(a&&book.guardGun>=0)emblem(book.guardGun,x+43,530,.98,t)
else if(a)weaponArt(idx,x+43,530,2.35,.92)
else if(book.paintKit>=0)fleetPic(book.paintKit,x+42,530,.84,t);else carPic(idx,x+42,535,.89,2.24)
captionAt(a?book.guardGun>=0?guardianGuns[book.guardGun]:weapons[idx]:book.paintKit>=0?paintFleet[book.paintKit]:names[idx],x+112,518,14)
captionAt(a?'换武器':'换车',x+112,548,14,skyUI)
bind(x,485,159,90,()=>selectLoadout(0,a),a?'换武器':'换车')
}
}else{
for(let j=0;j<2;j++){
const y=451+j*69,car=loadCars[j],gun=loadGuns[j]
pad(15,y,330,60,'#202f46',racers[j])
captionAt((j+1)+'P',37,y+30,15,racers[j]);if(!j&&book.paintKit>=0)fleetPic(book.paintKit,78,y+29,.64,t);else carPic(car,78,y+31,.64,2.24)
if(!j&&book.guardGun>=0)emblem(book.guardGun,218,y+30,.64,t);else weaponArt(gun,218,y+30,2.35,.55)
rect(180,y+8,2,44,'#495f77')
for(let a=0;a<2;a++){
const x=a?282:136
captionAt(a?!j&&book.guardGun>=0?guardianGuns[book.guardGun]:weapons[gun]:!j&&book.paintKit>=0?paintFleet[book.paintKit]:names[car],x,y+20,14)
captionAt(a?'换武器':'换车',x,y+41,12,skyUI)
bind(16+165*a,y,163,61,()=>selectLoadout(j,a),(j+1)+'P '+(a?'换武器':'换车'))
}
}
}
captionAt(['留意路障，松开油门自动避险','精英会追击，注意连续预警','二阶段冲撞按箭头横滑 · 合击延长眩晕'][r],180,602,14,r?c:dimUI)
const enter=()=>transition(()=>{
if(todayId()!==book.day)return openDaily()
mission={...v,side:0,day:book.day}
quickRace('myth',coPilot)
})
btn(16,632,159,58,coPilot?'返回单人':'直接出战',coPilot?()=>coPilot=false:enter,!coPilot)
btn(184,632,159,58,coPilot?'双人出战':'一起玩',coPilot?enter:()=>coPilot=true,coPilot)
}
function selectLoadout(j,a){
const slot=a?loadGuns:loadCars
chooseItem(a?'gun':'car',slot[j],k=>{
slot[j]=k
if(!j){if(a){book.arm=k;book.guardGun=-1}else{book.car=k;book.paintKit=-1}saveGame()}
},(coPilot?(j+1)+'P  ':'')+(a?'选择武器':'选择车辆'))
}
let galleryY=0,rangeDemo=null
function medalRack(){
pageTop('纪念章','首领挑战')
titleAt('追击纪念章',180,98,22)
captionAt('每位首领、每个稀有度各一枚',180,129,14,dimUI)
for(let j=0;j<9;j++){
const id=j%3,r=floor(j/3),i=id*3+r
const x=72+108*id,y=228+145*r,has=allAccess||book.medals?.includes(i),c=has?rankInk[r]:'#53627b'
pad(x-49,y-50,98,114,'#1d2a41',c)
if(!has)g.globalAlpha=.32
ellipse(x,y-10,37,37,c);ellipse(x,y-10,34,34,'#111829')
g.save();g.translate(x,y-5);g.scale(.56,.56)
if(id)bossFace(id,uiTime,0);else crete.mask(0,0)
g.restore();g.globalAlpha=1
captionAt(bosses[id][0],x,y+34,13,has?ivoryMenu:dimUI)
captionAt(ranks[r],x,y+51,12,c)
}
btn(30,632,300,45,'返回战绩册',()=>transition(()=>showPage('records')))
}
function handleSpin(t){
for(const d of [-1,1]){
const mid=.67+(reduceMotion?0:.09*sin(t*2.6))
for(let j=-15;j<=15;j++){
const phi=mid+j*.011
const x=180+d*155*cos(phi),y=225+123*sin(phi)
rect(x-1,y-1,3,Math.abs(j)>10?1:2,Math.abs(j)>10?'#6797b2':'#bdeaff')
}
}
}
function rangeCue(t,i){
const b=t.b
t.pulse=.86
if(i<2)feedGun(b,i?6:1)
else if(i===2){feedGun(b,3);feedGun(b,3,true)}
else{
const n=i===4?6:4
feedGun(b,n);feedGun(b,n,true);feedGun(b,n)
t.power=i===4?6:4;t.ghost=.2
b.drive.mod={phase:'roll',ultimate:i===4}
}
play(180,280+i*129,.1,.04);buzz(5+i*2)
}
function rangePanel(t){
const b=t.b,v=b.motor,need=specs[t.k][2],z=t.power>0
const c=z?skyUI:goldUI
captionAt(z?(v.over===2?'666 增压':'全息供能')+'  '+t.power.toFixed(1)+' s':weaponNotes[t.k][0],32,406,15,c,'left')
captionAt('蓄能 '+b.charge+' / '+need,328,406,14,ivoryMenu,'right')
for(let i=0;i<27;i++)rect(32+i*11,423,9,6,i<round(v.energy*27)?c:'#3b5069')
for(let j=0;j<2;j++)btn(30+j*154,445,146,39,j?'高转速':'低转速',()=>t.fast=!!j,t.fast===!!j)
captionAt('点按模拟骰面  /  自动滚动会继续',180,507,13,dimUI)
;['1 点','6 点','对子','全息','666'].forEach((name,i)=>btn(28+i*62,524,56,42,name,()=>rangeCue(t,i),i===4&&v.over===2||i===3&&v.over===1))
}
function firingRange(k){
if(!rangeDemo||rangeDemo.k!==k){
rangeDemo={preview:true,k,prev:uiTime,age:0,shots:[],bursts:[],pulse:.15,scroll:0,n:0,power:0,fast:true,
b:{k,i:0,side:1,x:169,y:269,aim:0,c:{pedal:1},drive:{shaft:.2,mod:{phase:'off'}},charge:0,barrel:0,cool:0,base:.4,queue:[],mounts:createMounts(k,1)}}
for(const m of rangeDemo.b.mounts){m.x=169+36*m.d;m.y=269}
stepMounts(rangeDemo.b,0,0)
}
const t=rangeDemo,b=t.b,delta=limit(uiTime-t.prev,0,.08);t.prev=uiTime
const n=max(1,Math.ceil(delta*120)),dt=delta/n
const bullY=k===12?185:129
const target=()=>174+sin(t.age*1.5)*36
for(let j=0;j<n;j++){
t.age+=dt;b.x=164+sin(t.age*2)*25;b.aim=cos(t.age*2)*.12
b.drive.shaft+=((t.fast?1.18:.29)-b.drive.shaft)*(1-Math.exp(-dt*(t.fast?9:2.05)))
t.scroll+=dt*(97+b.drive.shaft*221)
t.pulse-=dt
if(t.pulse<=0){
const face=t.n++%7
feedGun(b,[1,3,6,6,2,4,5][face],face===3);t.pulse+=.235/b.drive.shaft
}
if(t.power>0){
t.power=max(0,t.power-dt);t.ghost-=dt
if(!t.power)b.drive.mod.phase='off'
else if(t.ghost<=0){feedGun(b,1+(t.n*5)%6,false,true);t.ghost=.64/b.drive.shaft}
}
stepMounts(b,t.age,dt)
b.cool-=dt;b.base-=dt
if((b.queue.length&&b.cool<=0)||b.base<=0)fireRound(b,t.age,t)
for(const q of t.shots){
q.u+=dt/q.period
if(q.u>=1)addImpact(t,q,target()-16+q.dx,bullY)
}
expireRounds(t,dt)
}
g.save();g.beginPath();g.rect(17,82,326,248);g.clip()
arena(1,t.scroll)
const x=target()
for(const [r,col] of [[28,'#122038'],[24,'#d04f34'],[17,'#fff4cb'],[11,'#d04f34']])ellipse(x,bullY,r,r,col)
for(const q of t.shots)drawShot(q,x-16,bullY-38,t.age,b)
for(const p of t.bursts)hitFx(p)
carPic(book.owned.includes(loadCars[0])?loadCars[0]:book.owned[0],b.x,b.y,.92,b.aim,b.motor.over===2?7:0)
drawMounts(b,t.age)
bevel(25,91,69,24,4,'#0e172b');captionAt('演示中',60,103,13,goldUI)
g.restore()
}
function pit(t){
pageTop('试车场','自由练习')
pad(16,85,328,188,'#14243b','#536a83')
g.save();g.beginPath();g.rect(21,90,318,178);g.clip()
for(let j=0;j<10;j++)rect(59+26*j,90,24,180,j%2?'#26344a':'#223149')
for(let d of [-1,1])for(let j=0;j<10;j++)rect(178+74*d,88+(j*24+round(t*56))%210,4,14,paints[selected])
carPic(selected,180,184,1.72,2.7+sin(t)*.37,round(7*form),false,form)
g.restore()
btn(24,200,60,44,'选车',()=>chooseItem('lab',selected,k=>{selected=k;form=0;showKit=false}))
bind(24,93,312,37,()=>chooseItem('lab',selected,k=>{selected=k;form=0;showKit=false}),'选择车型')
paneButton(252,200,84,44,'新车试驾',()=>{carFilter=5;cabinet=0;garageY=0;showPage('garage')},skyUI,false,14)
bind(88,133,161,129,()=>showKit=!showKit,'预览变形')
titleAt(names[selected]+'  /  '+models[selected].part,180,110,18,ivoryMenu,paints[selected])
captionAt(showKit?'点击收起':'点击车身展开 666',180,249,14)
for(let i=0;i<4;i++){
const x=16+i%2*169,y=293+floor(i/2)*103,c=i===course?goldUI:'#5e7a99'
pad(x,y,159,90,i===course?'#384058':'#1c2a42',c)
bevel(x+8,y+8,143,42,4,'#101c30')
for(let u=0;u<8;u++)rect(x+14+u*17,y+43,9,1,'#435978')
for(let j=0;j<44;j++){
const u=x+17+j*2.8,v=y+31+(i===1?11*sin(j*.22):i===2?-15*(j%14)/14:0)
rect(u,v-6,4,15,'#2b455d');rect(u,v-6,4,2,c);rect(u,v+8,4,2,c)
if(j%6<3)rect(u,v+1,4,1,'#ffeda1');if(i===3&&j%10===0)rect(u,v-10+j%3*8,7,10,skyUI)
}
const z=round(19+(reduceMotion?0:sin(t*2+i)*13))
const a=x+17+round(z*2.8),b=y+32+round(i===1?11*sin(z*.22):i===2?-15*(z%14)/14:0)
rect(a-6,b-4,14,10,'#0a1021');rect(a-5,b-3,12,8,'#f75c3b');rect(a+1,b-2,3,6,'#a9edff');rect(a-4,b-2,3,5,'#ffb647')
flagBand(x+139,y+13,3,4,3,'#d0e8ff')
titleAt(zonesLab[i],x+80,y+65,17,ivoryMenu,c)
bind(x,y,159,92,()=>course=i,zonesLab[i])
}
captionAt(labInfo[course],180,517,15,skyUI)
for(let j=0;j<3;j++)btn(16+j*112,549,102,43,['晴天','月夜','雨夜'][j],()=>pitSky=j,pitSky===j)
btn(16,621,328,60,'开始试车',()=>transition(practiceStart),true)
captionAt('不计入战绩  ·  全车开放  ·  随时试用 666',180,701,12,dimUI)
}
let pitSky=0
const dial={x:102,y:420}
const dailyPulls=1
const freshBins=()=>[[],[],[]]
function validBins(v){
return freshBins().map((_,r)=>Array.isArray(v?.[r])?v[r].filter(k=>k===null||Number.isInteger(k)&&k>=0&&k<specs.length&&grade(k)>=r):[])
}
function rollTier(tier){
const pool=tierGuns[tier]
return pool[floor(Math.random()*pool.length)]
}
const poolRates=[69,20,5,1,5],poolOutcomes=[0,2,3,4,6]
function randomTier(slot=floor(Math.random()*100)){
for(let i=0;i<poolRates.length;i++)if((slot-=poolRates[i])<0)return poolOutcomes[i]
throw Error('invalid pool odds')
}
function pickPrize(r,forced=randomTier()){
return forced===6?-1:forced===0?pick(tierGuns[0].concat(tierGuns[1])):rollTier(forced)
}
const trialBag=[]
function nextTrial(){
if(!trialBag.length)trialBag.push(...tierGuns[4])
return trialBag.splice(floor(Math.random()*trialBag.length),1)[0]
}
let balls=[],turn=0,prize=null,crank=null
const pitch=.66,catchAt=.59,seatAt=.91,releaseAt=1.3,crackAt=1.90
function openMachine(drop,count=1){
wallet()
const {r,sample=false}=drop
const available=sample?Infinity:availableDraws(drop.pool||0,r)
prize={pool:drop.pool||0,r,sample,demo:sample&&allAccess&&[3,4].includes(drop.demo)?drop.demo:0,available,count:count===5&&available>=5?5:1,results:[],advanced:0,passed:-1,badge:drop.badge}
lootTime=-1;turn=0;showPage('capsule')
crank={wheel:0,rpm:0,phase:.82,want:0,speed:0,handle:0,from:0,lever:0,tick:0,last:-1,wall:-1,elapsed:0,impulse:0,clack:0,agitator:0,fed:0}
balls=[]
for(let i=0;i<20;i++){
const c=[1,0,4,0,1,3,2,0][(i*3+r)%8]
balls.push({i,c,x:68+i%6*38,y:235-floor((i%12)/6)*38,z:i<12?-18:21,
vx:0,vy:0,vz:0,q:.31+i*1.8,spin:0,roll:i*1.14,side:0,settled:false})
}
for(let i=0;i<175;i++)hopper(1/160,-1)
}
function thump(a,b,power){
const angle=(b.i*2.4+a*13)
b.vy=-power*(.8+.22*cos(angle));b.vx=power*.53*sin(angle)
b.vz=power*.48*(b.z>0?-1:1);b.spin=sin(angle+1)*14;b.side=cos(angle+1)*17
}
function loose(b){
return b.i>=crank.fed
}
function takeNearest(j){
let nearest=j,score=Infinity
for(let i=j;i<balls.length;i++){
const b=balls[i],d=(b.x-166)**2+(b.y-301)**2+(b.z-10)**2
if(d<score){score=d;nearest=i}
}
const b=balls[nearest]
balls[nearest]=balls[j];balls[nearest].i=nearest;balls[j]=b;b.i=j
b.seek=[b.x,b.y,b.z,b.q]
crank.fed++
}
function hopper(dt,a){
const active=a>=0,live=active&&a<.76+pitch*(prize.count-1)
if(crank.fed<prize.count&&a>=catchAt+crank.fed*pitch)takeNearest(crank.fed)
const pulse=live?Math.floor(a/.235):-1
if(!active)stir(dt)
if(live&&pulse!==crank.impulse){
crank.impulse=pulse
for(const b of balls)if(loose(b)&&(b.i+pulse)%3===0&&b.y>199)thump(a,b,345)
}
const motor=live?1:active?0:crank.rpm*.75
crank.agitator+=dt*motor*12
for(const b of balls){
const time=a-b.i*pitch
if(!loose(b)){
if(time<seatAt){
const u=limit((time-catchAt)/(seatAt-catchAt),0,1),s=u*u*(3-2*u)
b.x=b.seek[0]+(166-b.seek[0])*s;b.y=b.seek[1]+(317-b.seek[1])*u*u
b.z=b.seek[2]+(28-b.seek[2])*s;b.q=b.seek[3]+s*2.5
}else if(time<releaseAt){
const progress=turn-b.i
b.x=166+62*progress;b.y=317+4*progress;b.z=28;b.q+=dt*6
}else{
if(!b.falling){
b.c=prize.results[b.i].coin?3:prize.pool?min(4,prize.results[b.i].tier):grade(prize.results[b.i].k);b.falling=true;b.x=228;b.y=321;b.vx=39;b.vy=78;b.spin=11}
if(!b.settled){
b.vy+=dt*1740;b.y+=b.vy*dt;b.x+=b.vx*dt
if(b.x>234||b.x<224){b.x=limit(b.x,224,234);b.vx*=-.72;b.spin*=-.7}
if(b.y>=436){
b.y=436
if(b.vy>145&&active){play(178,54,.088,.043);buzz(5)}
b.vy*=-.39;b.spin*=.55;b.vx*=.56
if(Math.abs(b.vy)<38||time>crackAt-.025){b.settled=true;b.vy=b.vx=0}
}
if(time>crackAt){b.settled=true;b.y=436}
b.q+=dt*b.spin
}
}
continue
}
b.vy+=dt*1120
b.vx+=dt*motor*380*cos((active?a*8:crank.phase)+b.z*.025)
b.vz+=dt*motor*310*sin((active?a*9:crank.phase)+b.x*.022)
b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt
b.q+=dt*b.spin;b.roll+=dt*b.side
b.spin*=.992;b.side*=.99
}
for(let pass=0;pass<3;pass++)for(let i=0;i<balls.length;i++){
const b=balls[i];if(!loose(b))continue
for(let j=0;j<i;j++){
const p=balls[j],fixed=!loose(p)
if(fixed&&p.y>300)continue
const dx=b.x-p.x,dy=b.y-p.y,dz=b.z-p.z,sq=dx*dx+dy*dy+dz*dz
if(sq>=1296)continue
const dist=Math.sqrt(sq)||.001,nx=dx/dist,ny=dy/dist,nz=dz/dist
const f=fixed?1:.5,push=f*(36-dist)
const rel=nx*(b.vx-(fixed?0:p.vx))+ny*(b.vy-(fixed?0:p.vy))+nz*(b.vz-(fixed?0:p.vz))
const impulse=-min(0,rel)*f*(live?1.76:rel< -65?1.5:1.02)
b.x+=nx*push;b.y+=ny*push;b.z+=nz*push
b.vx+=nx*impulse;b.vy+=ny*impulse;b.vz+=nz*impulse
b.spin+=impulse*nx*.017;b.side+=impulse*nz*.015
if(!fixed){
p.x-=nx*push;p.y-=ny*push;p.z-=nz*push
p.vx-=nx*impulse;p.vy-=ny*impulse;p.vz-=nz*impulse
p.spin-=impulse*nx*.017;p.side-=impulse*nz*.015
}
if(live&&impulse>155&&a>crank.clack){
crank.clack=a+.075;play(450+i*13,145,.043,.017,'triangle')
}
}
const dx=b.x-166,base=277-.24*Math.abs(dx)-.04*(28-b.z)
if(b.y>base){
const slope=Math.sign(dx)*.24,vel=max(0,(b.vy+b.vx*slope)*(live?1.73:b.vy>50?1.4:1)/1.0576)
b.y=base;b.vx-=slope*vel;b.vy-=vel
b.spin+=(b.vx/18-b.spin)*.17;b.side+=(b.vz/18-b.side)*.16
if(!live){b.vx*=.87;b.vz*=.8}
}
if(b.x<62||b.x>266){b.x=limit(b.x,62,266);b.vx*=-.74;b.spin*=.57}
if(b.z< -31||b.z>31){b.z=limit(b.z,-31,31);b.vz*=-.72;b.side*=.62}
if(b.y<179){b.y=179;b.vy=Math.abs(b.vy)*.75}
if(!live){b.vx*=.987;b.vz*=.984;b.spin*=.97;b.side*=.96}
}
}
function vend(){
if(lootTime>=0||prize.available<prize.count)return
const {r,count,sample}=prize
if(!sample&&prize.pool){
if(!takeCustom(prize.pool))return notifyHub('本期已关闭或余额不足')
crank.from=turn;crank.lever=crank.handle;lootTime=uiTime;strike(.55,1);return
}
if(!sample){
if(availableDraws(0,r)<count)return
book.tokens-=count
}
const tickets=Array.from({length:count},(_,j)=>sample?(prize.sealed?.[j]??pickPrize(r)):pickPrize(r,tierRoll(0,r)))
prize.results=tickets.map((item,j)=>{
if(prize.demo){
if(j!==floor(count/2))return {k:[10,9,8,11,10][j],duplicate:false}
if(prize.demo===4)return {k:nextTrial(),duplicate:false}
return {k:rollTier(3),duplicate:false}
}
if(item===-1){if(!sample)book.limitedTokens++;return {coin:true,tier:3}}
const k=item==null?(pickPrize(r)):onShelf(item)?item:rollTier(grade(item))
const duplicate=book.arms.includes(k)
if(!sample){
if(!duplicate)book.arms.push(k)
else book.copies[k]++
}
return {k,duplicate}
})
if(!sample){
book.lastDrop={r,badge:prize.badge,...prize.results[count-1],items:prize.results};saveGame()
}
prize.plan=lootShow.plan(prize.results)
crank.from=turn;crank.lever=crank.handle
lootTime=uiTime;play(176,56,.16,.06);buzz(9)
strike(.46+.26*min(1,crank.speed),1)
}
function handleAt(p){
if(p<.22)return p*1.23
if(p<.43)return .33+(p-.22)*.81
if(p<.72)return .50+.115*(1-(1-(p-.43)/.29)**2)
if(p<.94)return .79+.115*(1-(1-(p-.72)/.22)**2)
return .966+.034*limit((p-.94)/.06,0,1)
}
function sightGrade(){
if(prize.demo)return prize.demo
if(!prize.sample){
if(prize.pool===2)return 4
return max(...reserveTiers(prize.pool,prize.r,prize.count).map(i=>i===6?3:i))
}
const q=prize.sealed??=[]
while(q.length<prize.count)q.push(pickPrize(prize.r))
return max(...q.slice(0,prize.count).map(k=>k===-1?3:grade(k)))
}
function stagedTier(u,cap){
return min(cap,u>=.94?4:u>=.72?3:u>=.49?2:u>=.26?1:0)
}
function gripCrank(p,x,y,dt){
if(lootTime>=0||!prize.available||p.machine!==crank)return
const u=limit((y-p.y)/88,0,1),v=limit((y-p.Y)/dt,-2,2)
const prev=p.stroke||0
p.stroke=u
if(u>.01&&crank.ramp==null){crank.ramp=uiTime;crank.rise=0}
if(u<=.01)crank.ramp=null
crank.speed=.58*crank.speed+.42*Math.abs(v)
crank.want=handleAt(u)
if(u>=.22&&prev<.22){
play(290,86,.073,.055);buzz(7);strike(.32+.19*crank.speed,1)
}
if(u>=.26&&prize.seen==null)prize.seen=sightGrade()
if(u>=.94&&prev<.94&&prize.seen===4){
play(217,49,.14,.07);strike(.62,1);buzz(15)
}
if(u>=.72&&prev<.72){
play(129,34,.12,.06);strike(.73+.24*crank.speed,1);buzz(11)
}
if(u===1&&prev<1){play(93,42,.064,.058);buzz(13)}
}
const stopTime=.107
function unwind(p,cancel){
if(p.machine!==crank||lootTime>=0)return
const full=!cancel&&p.stroke===1
if(!full)crank.ramp=null
const from=full?1:min(.99,max(crank.handle,crank.want))
crank.want=0;crank.handle=from
if(full){
turn=.19;vend()
}else if(from>0){
crank.spring={from,age:0}
}
}
function recoil(t,from){
if(t<stopTime)return from*cos(t/stopTime*PI/2)
const u=t-stopTime
if(u>.21||reduceMotion)return 0
return from*.185*Math.abs(sin(u*PI/.106))*Math.exp(-u*13)
}
function topStop(full,force){
play(163,49,.075,.03+.045*force);buzz(full?21:6)
strike(.31+.43*force,-1)
if(!full)return
crank.ding=uiTime
if(!sound||paused||!audio)return
const at=audio.currentTime
for(const [offset,hz,volume,length] of [[0,1733,.112,.91],[0,4053,.052,.28],[.002,6015,.023,.10],[.004,1740,.034,.53],[.103,1733,.029,.68],[.218,1734,.011,.48]]){
const osc=audio.createOscillator(),env=audio.createGain(),t=at+offset
osc.type='sine';osc.frequency.setValueAtTime(hz,t)
env.gain.setValueAtTime(.0001,t);env.gain.linearRampToValueAtTime(volume,t+.002)
env.gain.exponentialRampToValueAtTime(.0001,t+length)
osc.connect(env);env.connect(audio.destination);osc.start(t);osc.stop(t+length+.005)
}
}
function strike(force,sign){
for(const b of balls)if(loose(b)){
const contact=limit((b.y-165)/95,.13,1)
const h=force*contact*(.74+.26*cos(b.x*.1+crank.agitator))
b.vy=max(-490,b.vy-h*335)
b.vx=limit(b.vx+sign*(130*sin(.057*b.z+crank.agitator)+54)*h,-320,320)
b.vz=limit(b.vz+165*h*sin(b.x*.08),-240,240)
b.spin+=sign*h*15;b.side+=cos(b.x)*h*9
}
}
function moveLever(next,dt){
if(crank.ramp!=null)crank.rise=min(lootTime>=0?1:gesture?.stroke||0,crank.rise+dt*2.7)
crank.handle=next
const x=limit(next,0,1)
const drive=x<.028?0:x<.305?.18+.48*x:x<.495?.39+.28*x:x<.72?.68+.54*(x-.50):.88+.12*x
crank.rpm+=(drive-crank.rpm)*(1-Math.exp(-dt*(drive>crank.rpm?13:4.2)))
crank.wheel+=dt*crank.rpm*(3+10*crank.rpm)
if(!reduceMotion)driveSparks(dt,x)
}
function driveSparks(dt,x){
const sparks=crank.sparks??=[]
for(let i=sparks.length-1;i>=0;i--){
const s=sparks[i]
s.age+=dt;s.x+=dt*s.vx;s.vy+=dt*490;s.y+=dt*s.vy
if(s.age>s.life)sparks.splice(i,1)
}
const load=limit((x-.46)/.54,0,1)
if(!load||lootTime>=0)return
crank.flux=(crank.flux||0)+dt*(6+56*load*load)*crank.rpm
while(crank.flux>=1){
crank.flux--
const n=crank.serial=(crank.serial||0)+1,d=n%3?-1:1
const r=.5+.5*sin(n*73.89),q=.5+.5*cos(n*8.43)
if(sparks.length<22)sparks.push({x:d<0?76:125,y:d<0?410:397,vx:d*(64+93*r+53*load),vy:-24-q*184,life:.11+.19*r,age:0})
}
}
function stir(dt){
const f=crank.rpm
if(f<.025)return
const before=crank.phase
crank.phase+=dt*(1.4+6.8*f)
crank.agitator+=dt*(3+f*23)
const tooth=floor(crank.phase)
if(tooth===floor(before))return
let hit=0
for(const b of balls){
if(!loose(b)||b.y<196)continue
const u=sin(b.x*.047+tooth*2.34+b.z*.021)
if(u<.64-.63*f)continue
const force=(128+365*f)*(.91+.13*u)
b.vy=min(b.vy,-force)
b.vx=limit(b.vx*.39+force*.52*cos(b.x*.02+tooth),-270,270)
b.vz=limit(b.vz*.5+force*.33*sin(tooth+b.i),-210,210)
b.spin=force*.046*(b.x>166?-1:1);b.side=force*.027*u
hit++
}
if(hit&&gesture?.b?.label==='拉杆')play(164+f*108,55,.06,.012+.024*f)
}
function idleStroke(dt){
const down=gesture?.b?.label==='拉杆'
const n=max(1,Math.ceil(dt*160)),h=dt/n
for(let j=0;j<n;j++){
const x=crank.handle,target=down?crank.want:0
const rate=target<x?27:target>.73?48:target>.49?12:24
const spring=crank.spring
if(spring){
const prev=spring.age
spring.age+=h
moveLever(recoil(spring.age,spring.from),h)
if(prev<stopTime&&spring.age>=stopTime)topStop(false,spring.from)
if(spring.age>.32)crank.spring=null
}else moveLever(target+(x-target)*Math.exp(-h*rate),h)
turn=crank.handle*.19
hopper(h,-1)
}
}
function moveMachine(wall,dt){
const frame=lootShow.frame(wall,prize.plan),a=frame.time
if(a<0){
idleStroke(dt)
return frame
}
const last=(prize.count-1)*pitch
const end=min(last+2.75,a)
while(crank.elapsed<end-1e-8){
const h=min(1/160,end-crank.elapsed)
const time=crank.elapsed+=h
const j=limit(floor((time-seatAt)/pitch),0,prize.count-1)
const q=limit((time-seatAt-j*pitch)/(releaseAt-seatAt),0,1)
turn=time<seatAt?crank.from*max(0,1-time/.26):j+q*q*(3-2*q)
moveLever(recoil(time,crank.lever),h)
if(time-h<stopTime&&time>=stopTime&&crank.lever===1)topStop(true,1)
hopper(h,time)
}
crank.handle=recoil(a,crank.lever)
for(let j=0;j<prize.count;j++)for(const [offset,f] of [[seatAt,250],[releaseAt,150],[crackAt,760]]){
const at=j*pitch+offset
if(offset===crackAt&&prize.plan.cues.some(c=>c.j===j))continue
if(a>=at&&crank.last<at){play(f,f*(offset===crackAt?1.6:.4),.092,.05);buzz(8)}
}
lootShow.soundCue(prize.plan,crank.wall,wall)
crank.last=a;crank.wall=wall
return frame
}
function dispenser(t,dt){
const {r,sample,count,available,results}=prize,c=rankInk[r]
let a=lootTime<0?-1:uiTime-lootTime+prize.advanced
const block=prize.plan?.cues.find(c=>c.red&&c.j>prize.passed)
if(block){
const pause=block.start+block.pop+2.62
if(a>pause){prize.advanced-=a-pause;a=pause}
}
if(prize.pool===2&&a>=crackAt){
if(fourScene(t,a))return
pageTop('四象巡游',(prize.pool===2?'限定币 '+book.limitedTokens:'扭蛋币 '+book.tokens),()=>transition(vault));return fleetReward(t,max(a,prize.plan.end+.2),true)
}
pageTop(prize.pool===2?"四象巡游":poolNames[prize.pool]+"扭蛋",sample?'试用':(prize.pool===2?'限定币 '+book.limitedTokens:'扭蛋币 '+book.tokens),()=>transition(vault))
const {time,shown,done,fx}=moveMachine(a,dt)
if(prize.pool&&a>=crackAt)return fleetReward(t,a,done)
if(fx?.red&&fx.age>=ritual.enter&&fx.age<fx.settle){
const age=fx.age-ritual.enter
buttons=[] // No cabinet or invisible back button under the full-screen performance.
if(age<ritual.sweep||fx.settle-fx.age<ritual.returnTime)arcade.show(t,time,balls,r,prize,fx)
arcade.invoke(fx)
const ready=age>=ritual.ready&&fx.since<-.24
if(ready||fx.since>=1.18&&fx.age<fx.settle-ritual.returnTime){
const label=ready?'轻触揭晓':'轻触继续'
captionAt(ready?label:'轻触空白处继续',180,672,14,invocation.tint(fx.item.k))
const currentPlan=prize.plan,target=fx.start+(ready?fx.pop:fx.settle-ritual.returnTime)
const act=()=>{
if(screenId!=='capsule'||prize.plan!==currentPlan||fx.j<=prize.passed)return
if(!ready)prize.passed=fx.j
prize.advanced+=max(0,target-(uiTime-lootTime+prize.advanced));buttons=[];uiPrev=null
}
for(const area of ready?[[0,0,360,720]]:[[0,0,360,159],[0,400,360,320],[0,159,68,241],[292,159,68,241]]){
bind(...area,act,label);buttons[buttons.length-1].ritual=true
}
}
return
}
arcade.show(t,time,balls,r,prize,fx)
if(fx?.red&&fx.age<ritual.enter)invocation.spring(fx)
if(a<0){
if(prize.demo){
for(let j=0;j<2;j++)btn(16+168*j,520,160,34,j?'神话演示':'传说演示',()=>openMachine({r,sample,demo:j+3},count),prize.demo===j+3)
}
machineControls(t,prize)
return
}
function inspect(k){
cabinet=1;shelf=-1;compareWith=-1;armView=k
transition(()=>{showPage('weapon');fromPrize=true})
}
if(count===1&&shown&&results[0].coin){
titleAt('限定币 ×1',180,554,25,ivoryMenu,limitedGold)
captionAt(sample?'试用 · 不计奖励':'四象限定机专用  ·  持有 '+book.limitedTokens,180,596,16,limitedGold)
}else if(count===1&&shown){
const {k,duplicate}=results[0]
if(done&&!sample){
bind(15,520,330,109,()=>inspect(k),'查看武器')
captionAt(duplicate&&book.levels[k]<6?'点此查看升级':'点此查看武器',180,622,13,ivoryMenu)
}
titleAt(weapons[k],180,554,25,ivoryMenu,alloys[grade(k)])
captionAt(metalNames[grade(k)]+'  /  '+(sample?'试用 · 不计奖励':duplicate?'同款材料 +1  ·  现有 '+book.copies[k]+' 件':'已加入收藏室'),180,596,16,alloys[grade(k)])
}else if(count===5){
for(let j=0;j<5;j++){
const x=15+67*j,got=j<shown,k=got?results[j].k:null
const col=got&&results[j].coin?limitedGold:got?alloys[grade(k)]:'#455976'
pad(x,529,62,81,'#152239',col)
if(got&&results[j].coin){limitedCoinArt(x+31,560,19);captionAt('限定币',x+31,595,11,limitedGold);continue}
if(got){
if(done&&!sample)bind(x,529,62,81,()=>inspect(k),'查看'+weapons[k])
weaponRig.prizeView(k,x+31,561,2.32,.63)
captionAt(weapons[k],x+31,595,11,col)
if(!sample)captionAt(results[j].duplicate?'+1':'新',x+31,541,11,goldUI)
}else captionAt('0'+(j+1),x+31,570,17,dimUI)
}
captionAt(done?(sample?'试用  ·  不计奖励':'限定币 +'+results.filter(it=>it.coin).length+'  ·  新增 '+results.filter(it=>!it.coin&&!it.duplicate).length+' 件  ·  同款材料 +'+results.filter(it=>it.duplicate).length):'出货 '+shown+' / 5',180,625,13,c)
}else{
if(fx&&(!fx.red||fx.age<.29))arcade.suspense(fx)
else if(!fx)titleAt(a<seatAt?'搅动中…':a<releaseAt?'正在出货':a<1.68?'进入滑道':'正在开启',180,574,22,ivoryMenu,c)
}
if(done){
btn(16,642,156,50,sample?'再试一次':'继续扭蛋',()=>openMachine({r,sample,demo:prize.demo},count))
paneButton(184,642,160,50,'返回大厅',()=>transition(vault),skyUI)
}
}
const paintFleet=seriesNames
const fleetTints=['#61deeb','#d39556','#5e97e9','#ff5251','#9efbd3','#ffd05b','#b58dff','#d6e8ff','#139dbc','#ff9d22','#a38af9','#acdafb','#be8efa','#ff832c','#6ce4d9','#ffe9bd','#28e9bd','#e7efff','#ff5733','#59aeff']
const fleetGrade=i=>i>=16?5:i>=11?4:i>=8?3:i>=5?2:i>=3?1:0
const guardianGuns=['沧龙戟','裂金爪','焚天羽','玄冥印']
const guardianBase=[9,7,6,1],guardianText=['雷戟贯穿 · 30 点蓄能','双爪轮射 · 8 点八连击','火羽散射 · 15 点五连击','重印破甲 · 24 点蓄能']
function bodyKit(i,box,face){
if(!(i>=0&&i<20))return
const c=fleetTints[i],hi='#fff3c5',dark='#14233e',gold='#ffbf53'
const plate=(x,y,z,w,l,t,col)=>box(x-w/2,y,z,w,l,t,col,dark)
plate(0,-30,14,23,23,4,c)
plate(0,19,16,36,10,5,c)
for(let d of [-1,1]){
const h=3+i%4*2
plate(d*18,-12,16,8,29,4,c);plate(d*17,-10,20,2,19,1,hi)
plate(d*11,17,21,h,14,h,c);plate(d*11,18,21+h,h-2,7,1,hi)
for(let j=0;j<=i%3;j++)plate(d*(5+j*4),-22,18,2,12,1,dark)
face(c,[d*13,-13,17],[d*23,-15+i,20],[d*21,9,21])
if(i>=5)plate(d*9,24,28,19,6,2,i>7?gold:hi)
if(i>=8)face(hi,[d*9,21,24],[d*22,6,25],[d*22,27,32])
}
}
function emblem(i,x,y,z,t){weaponRig.prizeView(36+i,x,y+2*z,2.33+.10*sin(t*1.2),z)}
function fleetPic(i,x,y,z,t,yaw=2.32+.11*sin(t*1.25)){
const chassis=showBase[i]
const a=motorPool.sprite(chassis,yaw,0,0,0,0,0,false,0,0,false,2,true,true,i)
const w=round(a.origin*z/2)
if(w>0)g.drawImage(a.surface,round(x-w),round(y-w+z*9),2*w,2*w)
}
const seasonFrom=Date.UTC(2026,11,28,16),seasonEnd=seasonFrom+30*86400000
const seasonLive=()=>Date.now()>=seasonFrom&&Date.now()<seasonEnd&&globalThis.navigator?.onLine!==false
const limitedFee=1,poolNames=['冒险','竞速','限定']
let poolTab=1,poolRank=0,showcase=0,focusItem=0
function wallet(){
for(const k of ['coins','tokens','limitedTokens','guardPity','roadPity'])if(!Number.isSafeInteger(book[k])||book[k]<0)book[k]=0
for(const [k,n] of [['fleet',20],['relicKit',4],['firstWins',3]]){
book[k]=[...new Set((Array.isArray(book[k])?book[k]:[]).filter(i=>Number.isInteger(i)&&i>=0&&i<n))]
}
if(!book.fleet.includes(book.paintKit))book.paintKit=-1
if(!book.relicKit.includes(book.guardGun))book.guardGun=-1
if(!book.singlePools){
validBins(book.bins).forEach((bin,r)=>bin.forEach(k=>{
if(k===null)book.tokens+=[1,3,5][r]
else if(book.arms.includes(k))book.copies[k]++
else book.arms.push(k)
}))
book.bins=freshBins()
book.nextDraw={regularCar:book.roadPity>=20?[4]:[],regularWeapon:book.guardPity>=20?[4]:[]}
book.singlePools=true
}
return book
}
function award(f,t){
if(f.paid!=null)return
wallet()
let value
if(t){
const first=t.win&&t.rank===2&&!book.firstWins.includes(t.id)
if(first)book.firstWins.push(t.id)
const base=[120,220,600][t.rank]
value=t.win?base*(first?2:1):floor(base*.2*limit((t.stage-1+1-t.hp/t.maxHP)/(t.rank===2?2:1),0,1))
}else value=[150,120,100,85,75,65,55,55][lastRace.rank-1]||55
f.paid=value;book.coins+=value;saveGame()
}
function cash(n){
wallet();const amount=min(n,floor(book.coins/100))
if(!amount)return notifyHub('每 100 金币可换 1 枚扭蛋币')
book.coins-=amount*100;book.tokens+=amount;saveGame()
}
function vault(){
wallet();showExchange=false;showPage('vault')
}
function availableDraws(p,r){
if(p===2)return seasonLive()?min(8-book.relicKit.length-book.fleet.filter(n=>n>=16).length,floor(book.limitedTokens/limitedFee)):0
return book.tokens
}
function openPool(p,r,count=1){
poolTab=p;poolRank=[1,0,2][p]
openMachine({r:poolRank,pool:p},count)
}
function reserveTiers(p,r,n){
const key=p?'regularCar':'regularWeapon'
if(!book.nextDraw||typeof book.nextDraw!=='object'||Array.isArray(book.nextDraw))book.nextDraw={}
let q=book.nextDraw[key]
if(!Array.isArray(q)||q.some(i=>!poolOutcomes.includes(i)))q=book.nextDraw[key]=[]
if(q.length<n){
while(q.length<n)q.push(randomTier())
saveGame()
}
return q.slice(0,n)
}
function tierRoll(p,r){
return book.nextDraw?.[p?'regularCar':'regularWeapon']?.shift()??randomTier()
}
function takeCustom(p){
const r=prize.r
if(availableDraws(p,r)<prize.count)return false
const list=[]
for(let j=0;j<prize.count;j++){
if(p===2)book.limitedTokens-=limitedFee;else book.tokens--
let id,gun=false,tier
if(p===2){
const options=Array.from({length:8},(_,i)=>i).filter(i=>i<4?!book.fleet.includes(i+16):!book.relicKit.includes(i-4))
const k=pick(options);gun=k>=4;id=gun?k-4:k+16;tier=5
}else{
tier=tierRoll(p,r,j)
if(tier===6){book.limitedTokens++;list.push({coin:true,tier:3});continue}
id=pick(paintFleet.map((_,i)=>i).filter(i=>i<16&&visualGrade(fleetGrade(i))===tier))
}
const bag=gun?book.relicKit:book.fleet,duplicate=bag.includes(id)
if(!duplicate)bag.push(id);else book.coins+=20
list.push({id,gun,tier,duplicate})
}
prize.results=list;prize.plan={peak:min(4,max(...list.map(v=>v.tier))),cues:[],markers:list.map((_,i)=>crackAt+i*pitch),end:crackAt+pitch*(list.length-1)+.4}
saveGame();return true
}
function itemName(id,gun){return gun?guardianGuns[id]:paintFleet[id]}
function showKitItem(id,gun,x,y,z,t){if(gun)emblem(id,x,y,z,t);else fleetPic(id,x,y,z,t)}
function racePodium(){
const row=field.cars.slice().sort((a,b)=>place(a)-place(b)),rank=place(field.hero)
$('headline').textContent='领奖台  /  第 '+rank+' 名'
const tag=o=>o===field.hero?(localDuo?'1P':'我'):localDuo&&o.id===1?'2P':''
const label=o=>o.paintKit>=0?paintFleet[o.paintKit]:names[o.bodyId]
const text=row.slice(0,3).map((o,i)=>(i+1)+'  '+tag(o)+' '+label(o)).join('   ')
const el=$('summary'),surface=$('podium')
el.textContent=text
if(!surface?.getContext)return
const old=g,art=deviceIO.surface()
art.width=surface.width=640;art.height=surface.height=660
try{
g=context2D(art);g.setTransform(2,0,0,2,0,0);g.imageSmoothingEnabled=false
const grad=(y,h,colors)=>{
const a=g.createLinearGradient(0,y,0,y+h)
colors.forEach((c,i)=>a.addColorStop(i/(colors.length-1),c));return a
}
const gold='#ffcf63',ink='#09132a',white='#fff9db'
rect(0,0,320,330,grad(0,195,['#060f28','#263660','#b15b58','#ffb75f']))
ellipse(160,112,68,68,'#ffbf6e')
for(let j=0;j<8;j++)rect(90,74+j*7,140,1+j*.46,'#b76765')
for(let j=0;j<36;j++){
const x=j*9,y=round(86+22*sin(j*.32)+14*sin(j*3.1))
rect(x,y,10,90,'#182744')
for(let i=0;i<6;i++)rect(x+2,y+5+i*6,4,2,i%3?'#425273':'#f6bb76')
}
for(const d of [-1,1]){
g.save();g.translate(160,0);g.scale(d,1)
shape([[0,148],[160,85],[160,239],[0,239]],'#101b33')
for(let j=0;j<9;j++)for(let i=0;i<39;i++)rect(i*4,149-i*1.48+j*6,3,2,['#506486','#293c5a','#c9824a','#426783'][(j*7+i*i)%4])
seg(0,146,160,85,'#c2ecff',2);seg(0,153,160,92,'#4782ab',2)
for(let j=0;j<3;j++)seg(124+j*6,24,130+j*6,106,'#16243b',3)
for(let j=0;j<6;j++)seg(124,36+j*11,140,45+j*11,'#243954',2)
shape([[109,31],[153,20],[62,196],[-29,155]],'#baf5ff21')
g.save();g.translate(130,24);g.rotate(-.23)
bevel(-26,-12,52,25,4,'#0a1830')
for(let j=0;j<3;j++)for(let i=0;i<7;i++)rect(-22+i*6.5,-9+j*6,5,5,j===1?white:'#b7eaff')
g.restore()
flareAt(130,24,43,'#82ccff',.68)
for(let j=0;j<3;j++)shape([[16,18+j*6],[65-j*9,18+j*6],[59-j*9,22+j*6],[18,22+j*6]],gold)
for(let j=0;j<7;j++)for(let i=0;i<4;i++)rect(44+j*6,39+i*6-j*1.4+sin(j*.75)*3,6,6,(j+i)%2?'#111d33':'#e2e8ee')
g.restore()
}
flareAt(160,23,47,'#ff9a2c',.64)
for(const d of [-1,1]){
const x=160+14*d
ellipse(x,17,8,9,'#f0a43b');ellipse(x,16,5,6,'#593736')
}
shape([[146,8],[174,8],[170,24],[163,30],[163,35],[171,38],[149,38],[157,35],[157,30],[150,24]],grad(8,29,['#fff7aa','#f0a128','#cc6420','#ffdb67']))
rect(145,7,30,3,white);rect(152,12,3,10,white);rect(149,38,22,4,'#48232a');rect(151,38,18,2,gold)
rect(0,196,320,134,grad(196,100,['#12213b','#405776','#0a1425']))
for(let i=-5;i<=5;i++)seg(160+i*25,194,160+i*81,290,'#6883a04a')
const draw=(o,x,y,k,yaw)=>{
ellipse(x,y,round(32*k),round(9*k),'#060917bd')
if(o.paintKit>=0)fleetPic(o.paintKit,x,y-22*k,k,0,yaw)
else carPic(o.bodyId,x,y-15*k,k,yaw,0,false,0,0,false)
}
for(const j of [1,2,0]){
const o=row[j],x=[160,52,268][j],y=[140,172,182][j],r=j?49:60
const c=[gold,'#bce1f9','#ff9d61'][j],edge=['#a64c16','#406080','#9b4230'][j]
if(!o)continue
const bottom=j?255:267
ellipse(x,bottom,r,11,'#040d20')
rect(x-r,y,r*2,bottom-y,grad(y,bottom-y,[edge,'#172b46','#253c58','#0e1729']))
for(const d of [-1,1]){
rect(x+d*(r-6),y,3,bottom-y-4,edge)
rect(x+d*(r-10),y,1,bottom-y-4,c)
}
for(let i=-2;i<=2;i++)rect(x-7+i*16,bottom-6,13,2,c)
for(const [dy,col] of [[11,ink],[8,edge],[5,c],[2,white],[0,'#22324a']])ellipse(x,y+dy,r,13,col)
ellipse(x,y,r-6,10,c);ellipse(x,y,r-10,9,edge)
flareAt(x,y-13,r+4,c,.52)
draw(o,x,y-2,j?1.1:1.34,j===2?3.68:2.62)
const cy=y+(j?32:45)
if(!j){
for(const d of [-1,1])for(let i=0;i<6;i++){
g.save();g.translate(x+d*(20+4*i-.26*i*i),cy+15-i*5);g.rotate(d*(.25+i*.13))
shape([[0,3],[-2,-2],[0,-6],[2,-2]],c);g.restore()
}
}
titleAt(String(j+1),x,cy,j?24:36,white,c)
const name=label(o)
captionAt(name,x,cy+(j?20:30),min(j?13:16,(2*r-23)/name.length),ivoryMenu)
if(tag(o)){
const yy=y-(j?83:98)
bevel(x-21,yy,42,17,4,ink);bevel(x-19,yy+1,38,14,3,'#77f5de')
captionAt(tag(o),x,yy+8,11,ink)
shape([[x-5,yy+15],[x+5,yy+15],[x,yy+20]],'#77f5de')
}
if(!j){flagBand(x-36,239,18,2,4,'#99774d')}
}
bevel(5,278,310,48,6,'#3c5776');bevel(6,279,308,45,5,'#0d1a2b')
if(rank>3){
draw(field.hero,38,315,.66,2.62)
captionAt('我 · 第 '+rank+' 名',71,293,15,gold,'left')
captionAt(label(field.hero),71,312,12,ivoryMenu,'left')
}else{
captionAt(field.track.name,21,293,15,white,'left')
captionAt(field.world.rule,21,312,12,skyUI,'left')
}
rect(171,286,1,31,'#3c5872')
captionAt('完赛时间',293,292,11,'#91abc1','right')
captionAt(clockText(field.hero.finished||field.elapsed),293,311,16,gold,'right')
surface.setAttribute?.('aria-label',text);surface.hidden=false;el.textContent=''
stageFrame={art,surface,last:-100,begin:null}
}finally{g=old}
animatePodium(0)
}
let stageFrame
function animatePodium(t){
const s=stageFrame
if(!s||s.surface.hidden||t-s.last<40||reduceMotion&&s.last>=0)return
if(s.begin===null&&t)s.begin=t
s.last=t
const old=g
try{
g=context2D(s.surface);g.setTransform(2,0,0,2,0,0);g.drawImage(s.art,0,0,320,330)
const a=reduceMotion?0:(t-s.begin)/1000
for(let i=0;i<65;i++){
const y=(i*29+a*(32+i%7*6))%234-12
const x=(i*47+sin(a*2+i)*14+320)%320
if(y>139&&x>12&&x<308||y<66&&Math.abs(x-160)<27)continue
rect(x,y,1+Math.abs(3*cos(a*6+i)),i%2?2:4,['#fff194','#ff8136','#60d8ff','#ffce43'][i%4])
}
for(const d of [-1,1]){
const phase=(a*.72+(d+1)*.21)%1
const x=160+d*80,y=65
g.globalAlpha=1-phase
for(let j=0;j<16;j++){
const r=3+33*phase,b=j*PI/8
seg(x+r*cos(b),y+r*sin(b)+phase*phase*12,x+r*.71*cos(b),y+r*.71*sin(b)+phase*phase*12,j%2?'#ffce67':'#fff0c2',1.5)
}
g.globalAlpha=1
}
}finally{g=old}
}
function floatingGun(k,x,y,yaw,z,unit,paired){
g.save()
if(paired){
g.shadowColor=traceColors[k-36]
g.shadowBlur=6*z+3
g.shadowOffsetX=g.shadowOffsetY=0
}
weaponArt(k,x,y,yaw,z,unit)
g.restore()
}
function flareAt(x,y,r,c,strength){
if(r<=0||strength<=0)return
g.save();g.globalAlpha*=min(1,strength)
const fill=g.createRadialGradient(x,y,0,x,y,r)
fill.addColorStop(0,'#ffffed');fill.addColorStop(.22,c+'bb');fill.addColorStop(1,c+'00')
g.fillStyle=fill;g.fillRect(x-r,y-r,2*r,2*r);g.restore()
}
function flightLight(k,x,y,X,Y,f,dir,n=0,heavy=true){
const c=traceColors[k],dx=X-x,dy=Y-y,L=Math.hypot(dx,dy)||1
const side=dir<0?-1:1
g.save();g.translate(x,y);g.rotate(Math.atan2(dy,dx))
if(!heavy)g.globalAlpha*=.77
const count=k===2&&heavy?3:1
for(let i=0;i<count;i++){
const bend=k===1?side*(12+n%3*5):k===2?(i-(count-1)*.5)*31+side*10:k===3?-15:side*3
const u=limit(f*1.08-i*.04,0,1),travel=k===3?u*u:k===0?Math.sqrt(u):u
const off=s=>sin(PI*s)*bend
const length=min(L*travel,[54,26,32,19][k])
for(let j=0;j<12;j++){
const b=travel-length*j/(12*L),a=b-length/(12*L),h=1-j/12
const glow=k===2?'#ff983f':c
seg(a*L,off(a),b*L,off(b),glow+['06','0a','10','18','25','34'][floor(h*5)],(k===3?13:7)*h+.4)
seg(a*L,off(a),b*L,off(b),glow+['0c','19','34','65','9a','be'][floor(h*5)],.3+1.35*h)
}
const px=travel*L,py=off(travel)
flareAt(px,py,k===3?14:8,c,.86)
if(k===2)ellipse(px,py,2.5,1.1,'#fff6b6')
if(k===3){ellipse(px,py,5,5,'#a3efffc0');ellipse(px+1,py,2,2,'#f2ffff')}
if(k===0)seg(px,py,px-length*.26,py,'#e2fffab8',.95)
}
if(f<.23)flareAt(0,0,14,c,1-f/.23)
g.restore()
}
function strikeLight(k,x,y,u,heavy=true,n=0){
if(u>=1)return
const c=traceColors[k],r=1-u
g.save();g.translate(x,y);g.globalAlpha*=heavy?1:.68
if(reduceMotion){flareAt(0,0,13,c,r);g.restore();return}
const span=[22,16,24,31][k]*Math.sqrt(u)
flareAt(0,0,heavy?34:19,c,r*r)
if(k===1){
g.rotate(n%2?.65:-.65)
const len=26*sin(PI*Math.sqrt(u))
shape([[-1,-len],[1,0],[0,len],[-2,1]],'#fff6dad9')
}else if(k===3){
g.save();g.scale(1,.55);g.beginPath();g.arc(0,0,span,0,2*PI);g.lineWidth=r*3;g.strokeStyle='#a0ecff';g.globalAlpha*=r;g.stroke();g.restore()
}
for(let j=0;j<(heavy?10:5);j++){
const a=j*2.4+n*1.1,b=span*(.57+(j%4)*.2)
const dx=cos(a),dy=sin(a),d=(k===2?9:5)*r
g.globalAlpha=r*(heavy?.93:.57)
seg(dx*b,dy*b+u*u*6,dx*(b+d),dy*(b+d)+u*u*6,j%3?c:'#fff2cf',1.45)
}
g.restore()
}
function strikeSound(k){
play([420,690,315,122][k],54,.088,.028,'triangle')
play(k===3?98:145,36,k===3?.21:.105,k===3?.068:.04)
}
const focalStops=[.85,.92,1,1.12,1.25]
function selectFocal(v,k){
k=limit(k,0,4)
if(v.notch!==k){
v.notch=k;play(173,68,.047,.032,'square');play(724,234,.031,.017);buzz(5)
}
v.focusUntil=v.time+1.4
}
function shiftTravel(v,k,manual){
k=limit(k,0,2)
if(v.gear!==k){v.gear=k;play(157,68,.08,.024);buzz(8)}
v.shiftAt=v.time+(manual?24:15+cosmeticRandom()*16)
}
function cabinPhysics(v,dt,h,mode){
const speed=limit(h.v*v.pace/350,0,1.45),road=v.road
const side=limit((h.side||0)*road.mirror/115,-1,1),bend=limit(road.bend(h.s)*road.mirror,-1,1)
v.zoom+=(focalStops[v.notch]-v.zoom)*(reduceMotion?1:1-Math.exp(-dt*10))
const grit=(road.track.sand?1:.31)*(.22+speed*1.2)
const phase=v.roughPhase=(v.roughPhase||0)+dt*(3+speed*4)
const bumps=grit*(.23*sin(phase)+.115*sin(phase*1.79)+.08*sin(phase*2.4))
v.jolt=reduceMotion?0:grit*(sin(phase*2.35)+.6*sin(phase*4.1))
for(const [name,freq,damp] of [['key',59,3.7],['pouch',28,2.8],['figure',91,5.5]]){
if(mode===name)continue
let a=v[name+'A']||0,w=v[name+'V']||0
const force=reduceMotion?0:(side*.25+bend*.16)*(1+speed*.36)+bumps*(name==='figure'?.55:1)
for(let rem=dt;rem>0;rem-=.012){
const d=min(.012,rem);w+=((force-a)*freq-w*damp)*d;a+=w*d
}
v[name+'A']=limit(a,-1.08,1.08);v[name+'V']=w
}
if(v.time>=v.shiftAt&&mode!=='gear'){
const racing=road.cars.some(c=>c.id&&Math.abs(c.s-h.s)<155)
shiftTravel(v,racing?2:v.sky.rain>.6?1:cosmeticRandom()<.68?2:1,false)
}
if(v.hello&&v.hello.at!==v.metAt){
v.metAt=v.hello.at
if(v.time>(v.manualTo||0)&&mode!=='gear')shiftTravel(v,2,false)
}
v.gearY+=(v.gear-v.gearY)*(1-Math.exp(-dt*19))
v.lamps=v.lightMode===1
if(!v.fault)v.fault=v.time+40+cosmeticRandom()*60
if(v.time>v.fault+.23)v.fault=v.time+40+cosmeticRandom()*60
v.wind=v.wipeMode
if(v.blade||v.wind)v.blade=(v.blade+dt*(v.wind===2?10:5))%(2*PI)
if(!v.wind&&v.blade<dt*5+.00001)v.blade=0
v.impactAge=max(0,(v.impactAge||0)-dt)
v.rattle=max(0,(v.rattle||0)-dt)
if(v.sparks)v.sparks=v.sparks.filter(p=>{p.x+=dt*p.u;p.y+=dt*p.w;p.w+=dt*190;return (p.life-=dt)>0})
}
function luckyBag(v){
const a=v.pouchA||0
g.save();g.translate(232,119);g.rotate(a)
const gold='#ffe092',red='#bf282b'
seg(0,0,0,24,'#6d1a23',3);rect(0,1,1,23,gold)
ellipse(0,9,4,4,'#762231');ellipse(0,9,3,3,'#e84932');rect(-1,7,2,2,gold)
g.translate(0,27+v.jolt);g.rotate(a*.13)
shape([[-9,-6],[9,-6],[12,3],[10,16],[0,20],[-10,16],[-12,3]],'#4b1924')
shape([[-8,-5],[8,-5],[10,3],[8,14],[0,18],[-8,14],[-10,3]],'#ffb442')
shape([[-7,-4],[7,-4],[9,4],[7,13],[0,16],[-7,13],[-9,4]],red)
rect(-8,-6,16,3,'#ffdd84')
captionAt('安',0,6,12,gold)
g.translate(0,18);g.rotate(a*.42)
for(let j=-2;j<=2;j++)seg(0,2,j*1.5,13-Math.abs(j),'#eb4028',1.5)
ellipse(0,2,3,3,'#ffa842');g.restore()
bind(232-33*sin(a)-15,119+33*cos(a)-15,30,32,()=>v.pouchV=4,'平安袋')
}
function cabinToys(v,cast,hub,chrome,copper){
plate(13,478,94,29,6,'#748291','#080e18')
g.save();g.beginPath();g.rect(19,482,82,20);g.clip()
const roll=(gesture?.cabin==='focus'?gesture.roll:0)||0
for(let j=-3;j<=3;j++){
const a=j*.51+roll*.034,k=cos(a)
if(k<0)continue
const y=491+11*sin(a)
cast(20,y,80,5*k,['#151925','#c2c6bd','#616e7a','#253040'])
for(let n=0;n<15;n++)rect(22+5*n,y,2,4*k,'#1d2531')
}
for(let x of [24,93])cast(x,481,4,23,copper)
g.restore()
for(let i=0;i<5;i++)rect(38+i*10,504,6,2,i===v.notch?'#ffc859':'#536077')
bind(9,474,101,35,()=>selectFocal(v,2),'镜头')
for(let i=0;i<2;i++){
const x=14+i*49,y=512,on=i?v.wipeMode:v.lightMode,c=on?'#ffdb86':'#b0c0cc'
plate(x,y,45,31,5,'#626f80','#090f18')
const center=x+22
if(!i){
ellipse(center-3,y+9,5,4,c);rect(center-2,y+5,5,9,'#101724')
for(let j=-1;j<=1;j++)seg(center+1,y+9+j*3,center+7,y+8+j*3,c,1)
}else{
g.beginPath();g.arc(center,y+14,9,-2.45,-.69);g.strokeStyle=c;g.lineWidth=1.3;g.stroke()
seg(center-7,y+8,center-5,y+13,c,1);seg(center+7,y+8,center+5,y+13,c,1)
seg(center-5,y+13,center+5,y+13,c,1);seg(center-2,y+13,center+4,y+7,c,1.6)
}
bevel(x+4,y+16,37,12,3,'#02070e')
const k=x+(on?23:5)
cast(k,y+16,17,11,on?copper:chrome)
for(let j=0;j<3;j++)rect(k+4+j*4,y+18,1,7,'#303541')
rect(x+(on?8:28),y+20,8,3,on?'#ffb044':'#4f5965')
for(let side=0;side<2;side++)bind(x-1+side*23,509,23,39,()=>{
if(i)v.wipeMode=side;else v.lightMode=side
if(on!==side){play(side?342:260,112,.06,.025);buzz(6)}
},i?'雨刷':'车灯')
}
for(let i=0;i<2;i++){
const lit=v.lamps, x=51,y=8.5
g.save();g.translate(180,0);g.scale(i?1:-1,1);g.translate(72,458);g.rotate(-.057)
bevel(x-30,y-8,60,16,4,'#080e17');bevel(x-29,y-7,58,14,4,'#827267')
bevel(x-28,y-6,56,12,4,'#2d2021');bevel(x-26,y-5,52,10,3,lit?'#f69132':'#5a3d27')
for(let j=-23;j<=23;j+=4){
rect(x+j,y-4,2,8,lit?'#ffd274':'#896648')
rect(x+j,y-2,2,4,lit?'#fff8c5':'#ac8254')
}
if(lit){g.save();g.translate(x,y);g.scale(1,.47);flareAt(0,0,35,'#ffad4f',.42);g.restore()}
g.restore()
}
shiftConsole(v)
bind(305,585,45,110,()=>{shiftTravel(v,(v.gear+1)%3,true);v.manualTo=v.time+24},'挡杆')
g.save();g.translate(257,456)
shape([[-12,-7],[8,-5],[15,-3],[14,0],[-12,-2]],'#090f19a0')
shape([[-12,-6],[11,-6],[12,0],[6,0],[-12,-4]],'#090f18')
rect(-11,-6,21,1,'#85909e');rect(-8,-4,17,1,'#374052');rect(5,-4,3,2,'#bd945d');rect(-8,-4,2,1,'#bd945d');g.translate(0,-5)
rect(-10,-2,20,1,'#b18d67')
g.rotate(limit((v.figureA||0)*.44,-.23,.23))
rect(-2,-6,4,5,'#161928');rect(-1,-6,1,5,'#edd8a7')
g.translate(0,-5+.52*v.jolt)
const kit=book.paintKit,body=v.road.hero.bodyId
if(kit>=0)fleetPic(kit,0,-7,.34,0,1.51)
else carPic(body,0,-3,.32,1.51,0,false,0,0,false)
g.restore()
bind(237,427,40,31,()=>v.figureV=8,'摆件')
if(v.time<v.focusUntil){
bevel(9,450,58,19,4,'#091525');captionAt(round(focalStops[v.notch]*100)+'%',38,460,12,'#ffda86')
}
}
function chargeLevel(t){return t>=.92?3:t>=.47?2:1}
function fireTray(v,seconds=0){
const box=v.box
if(box.bodies.some(b=>b.float)||box.multi)return
const depth=max(v.pull||0,v.pullTarget||0),n=chargeLevel(depth)
const extra=n===3&&!reduceMotion?limit(seconds/5,0,1):0
v.pull=depth;v.pullTarget=0;v.pullV=-16
box.multi=n;box.rolling=false;box.held=null;box.manual=true;box.carry=0
play(1320,1210,.21,.035);play(2640,2500,.12,.012);buzz(9)
box.bodies.forEach((b,i)=>{
const [x,y]=trayPoint(b)
b.float={x,y,launch:true,age:0,extra,until:extra*3.68,vx:[-1,.48,1][i]*(295+124*n)+[-520,700,476][i]*extra,vy:-(815+n*269+i*37+240*extra)}
b.w=[13+i*3,12-9*i,-14+i*13]
})
}
function edgeHit(v,q){
if(q.extra>.03){
if(v.time>(v.lastTock||0)){play(300+q.x,154,.037,.008);v.lastTock=v.time+.095}
return
}
v.rattle=.085
play(360+q.x,140,.054,.015)
if(reduceMotion)return
v.sparks??=[]
for(let i=0;i<6;i++){
const a=cosmeticRandom()*PI*2
v.sparks.push({x:q.x,y:q.y,u:cos(a)*150,w:sin(a)*150,life:.09+.13*cosmeticRandom()})
}
}
function ballistic(v,b,i,dt){
const q=b.float
for(let rem=dt;rem>0;rem-=.008){
const d=min(.008,rem)
const alive=q.age<q.until
q.age+=d;q.vy+=(alive?680:1710)*d;q.x+=q.vx*d;q.y+=q.vy*d
if(q.x<22||q.x>338){q.x=limit(q.x,22,338);q.vx*=alive?-1:-.88;edgeHit(v,q)}
if(q.y<24){q.y=24;q.vy=Math.abs(q.vy)*(alive?.88:.68);edgeHit(v,q)}
if(alive&&q.vy>0&&q.y>570){
q.y=570;q.vy=-(980+110*i+85*sin(q.age*6));edgeHit(v,q)
}
if(!alive&&q.vy>0&&q.y>415){
q.launch=false;q.drop=true;q.age=0;q.start=q.x;q.dest=trayX+(i-1)*26;q.floor=trayY
q.duration=.29;q.speed=(q.floor-q.y)/q.duration-1100*q.duration;q.vx=0;break
}
}
const a=unit(b.w),s=norm(b.w)*dt
b.R=b.R.map(n=>rot(n,a,s))
}
function trayFX(v){
if(v.sparks)for(const s of v.sparks)seg(s.x,s.y,s.x-s.u*.035,s.y-s.w*.035,'#ffc45c',2)
const held=gesture?.cabin==='pull',multi=v.box.multi
if(held||multi||v.time<v.resultUntil){
const value=held?'蓄力 ×'+chargeLevel(v.pullTarget||0):multi?'弹射 ×'+multi:v.resultText
bevel(107,556,146,29,6,'#0c1526');captionAt(value,180,570,15,'#ffcf70')
}
}
let knobArt
function shiftConsole(v){
if(!knobArt){
const sprite=[
'......kkkkkkkk......',
'....kkddddddddkk....',
'...kdbbbbbbbbbbdk...',
'..kbnwwwwnnnnbbadk..',
'.kbnwwnnnnnnnnbaadk.',
'.kbwnnnnddddnnbbaak.',
'kbwnnnddgaggdnnbaadk',
'kbnnndggggggadnbaadk',
'kbnndggddgdggadbaddk',
'kbnndggddgdggadbaddk',
'kbnndggggggggadadddk',
'kbnnndgddgddadbaaddk',
'kbnnnndgaagadbaadddk',
'knbnnnnddddbbaaddddk',
'.kbabbbbbbbbaadddsk.',
'.kdgaaaaaaaaddddgdk.',
'..kdagdgdgdgdgdadk..',
'...kddddddddddddk...',
'....kksssssssskk....',
'......kkkkkkkk......']
const pal={k:'#070b16',s:'#201421',d:'#40222a',a:'#82402d',b:'#b75931',n:'#e58947',w:'#ffdf94',g:'#ffcd77'}
knobArt=deviceIO.surface();knobArt.width=knobArt.height=20
const ctx=context2D(knobArt)
sprite.forEach((row,y)=>[...row].forEach((p,x)=>{if(p!=='.'){ctx.fillStyle=pal[p];ctx.fillRect(x,y,1,1)}}))
}
const f=v.gearY-1,gy=640-f*31,gx=329-3*f,r=15-1.5*f
g.save()
bevel(304,584,45,111,9,'#121825');bevel(306,585,42,109,8,'#706455')
bevel(307,587,40,106,7,'#23293a');bevel(315,593,29,94,7,'#090e18')
for(let j=0;j<3;j++){
const y=672-j*32
for(let i=0;i<=j;i++)rect(308+i*2,y-3,1,7,j===v.gear?'#ffcc6c':'#717882')
}
for(const y of [592,687])screw(311,y)
const neck=645-f*14
ellipse(330,648,16,26,'#050a12')
for(let j=0;j<5;j++){
const y=648+(neck-648)*j/4-j*1.6,x=330-f*j*.42,w=15-1.6*j,h=22-j*3
shape([[x-w,y+5],[x-w+3,y-h*.75],[x+3,y-h],[x+w-1,y-h*.5],[x+w,y+6],[x+6,y+h],[x-9,y+h*.86]],'#0b101d')
shape([[x-w,y+3],[x-w+3,y-h*.7],[x+3,y-h+1],[x+w-1,y-h*.47],[x+3,y-3],[x-7,y+h*.55]],j%2?'#373849':'#48404b')
seg(x-w+3,y-h*.7,x+2,y-h+1,'#82717a',1)
seg(x+4,y-h+3,x+5,y-h+6,'#d09c63',1)
}
for(let j=0;j<7;j++){
const k=j/7,xx=333+7*sin(k*PI)-f*(1-k)*3,yy=neck-6+(673-neck)*k
seg(xx,yy,xx+.4,yy+1.7,'#d6a16e',1)
seg(xx-2,yy,xx-1.6,yy+1.7,'#734832',1)
}
const x=330-f*2,y=neck-3
for(const [dx,w,c] of [[0,10,'#070a16'],[0,7,'#61687b'],[-2,2,'#f9e2ba'],[2,2,'#283545']])seg(x+dx,y,gx+dx,gy,c,w)
ellipse(gx+2,gy+6,r,r,'#050612a0')
g.translate(gx,gy);g.rotate(.11*f)
g.drawImage(knobArt,-r,-r,2*r,2*r)
g.restore()
}
let travelView=null
function travelScenery(f,S,Y,cx,palms,nightPalms){
const sand=f.track.sand,night=f.world.night,P=night?nightPalms:palms,t=f.elapsed
const hue=c=>night?nightCol(c):c
for(let n=floor(S(-160)/168);n*168>S(1050);n--){
const x=cx(n*168),y=Y(n*168),i=n&15
if(sand){
for(const d of [-1,1]){
const seed=sin(n*34+d*19)
const a=x+d*(266+33*seed)
if(seed<-.43){
for(let l=0;l<6;l++){
const u=a+sin(l*13)*42,b=y+l*25
seg(u,b,u+18,b+4,hue('#ab653e'),4)
rect(u+4,b-3,9,6,hue('#e59852'))
}
continue
}
for(let j=0;j<4;j++){
const r=60+14*seed-j*11
const b=y-(12+9*seed)*j+27*sin(n*7+d)
shape([[a-r,b],[a-42,b-41],[a+17,b-48],[a+r,b-9],[a+r-9,b+21],[a,b+39],[a-r+12,b+23]],hue(['#a55540','#773f3b','#b45a3b','#df8549'][j]))
seg(a-r,b,a-42,b-41,hue('#ffbb68'),4)
seg(a-42,b-41,a+17,b-48,hue('#eda955'),3)
}
}
continue
}
for(let j=0;j<6;j++){
const u=x-212-(j*67+i*31)%141,b=y+j*29
g.drawImage(P[(i+j*3)%8],round(u-45),round(b-55))
}
for(let j=0;j<16;j++){
const u=x+174+(83*j+7*i)%207,b=y+(j*17)%168
rect(u,b,round(8+6*sin(j+t*3)),2,night?'#6ad6cb66':'#b0ffff70')
}
if(i%6===1){
g.save();g.translate(x+228+17*sin(i),y);g.rotate(-.34)
const cream=hue('#fff4ca')
for(const d of [-1,1])for(let j=0;j<10;j++)rect(d*(12+j*2+sin(t*4+j)*3),22+j*8,3,5,'#d6fffa99')
ellipse(5,6,19,41,'#09294b62')
shape([[0,-44],[16,-6],[12,33],[-12,33],[-16,-6]],cream)
rect(-10,-5,20,33,hue('#c06c38'));rect(-7,-1,14,21,hue('#904335'))
shape([[0,-32],[-30,20],[0,13]],hue('#fd6043'))
shape([[3,-36],[22,10],[3,8]],cream)
seg(0,-33,0,21,hue('#4a3941'),3);g.restore()
}else if(i%6===4){
const u=x+238
for(const [r,col] of [[61,'#44d6bf'],[54,'#bbeac9'],[49,'#ffdb94'],[39,'#637d42']])ellipse(u,y,r,round(r*.69),hue(col))
for(let j=0;j<4;j++)rect(u-13+j,y-17*j-16,27-2*j,17,hue(j%2?'#ffedce':'#d44035'))
rect(u-16,y-73,33,7,hue('#272d42'));rect(u-9,y-86,19,13,'#fff3ae')
shape([[u-17,y-86],[u,y-100],[u+17,y-86]],hue('#bb3e34'))
if(night)flareAt(u,y-80,64,'#ffc93e',.9)
}
}
}
function travelCompass(x,y,t){
g.save();g.translate(x,y)
for(const [r,c] of [[32,'#311f24'],[30,'#bc743f'],[28,'#ffdb8f'],[26,'#543832'],[24,'#163b43']])ellipse(0,0,r,r,c)
for(let j=0;j<32;j++){
const a=PI*j/16
seg(cos(a)*22,sin(a)*22,cos(a)*(j%4?20:17),sin(a)*(j%4?20:17),'#eac47f')
}
g.rotate(.51+.3*sin(t*.75))
shape([[-5,0],[0,-20],[5,0],[0,20]],'#fff3c8')
shape([[-5,0],[0,-20],[5,0]],'#f4583a')
shape([[0,0],[0,-20],[5,0]],'#ad3b2c')
ellipse(0,0,3,3,'#ffe2a7')
g.restore()
}
function travelDesk(v,p,h,k,match){
const cream='#fff3ce',ink='#392b2b',gold='#e9bb73',t=reduceMotion?0:v.time
rect(0,0,360,7,'#4b3027');rect(0,56,360,6,'#482c28')
for(let j=0;j<44;j++){rect(5+j*8,3,4,1,'#d7ab70');rect(5+j*8,58,4,1,'#c79964')}
for(let j=0;j<3;j++)shape([[197+j*12,40],[209+j*12,24-j*3],[223+j*12,40]],j===1?'#ba8652':'#e4c084')
const speed=round(h.v*v.pace)
rearMirror(v)
for(const x of [7,255]){
bevel(x,70,98,55,6,'#0c1927ed')
rect(x+5,73,88,1,'#779599')
rect(x+6,121,85,1,'#345462')
}
captionAt(tripPlaces[v.zone],56,86,14,cream)
captionAt((p.meters/1000).toFixed(2)+' km',56,108,13,'#99ffed')
captionAt(v.sky.time,304,86,17,'#ffda83')
captionAt((v.sky.night>.52?'夜晚':v.sky.hr>=16?'傍晚':'白天')+' · '+v.sky.label,304,108,12,'#aff9ff')
if(!v.tab)luckyBag(v)
roadTalk(v)
const progress=(p.creditMs+(p.creditTail||0))/tripPeriod,dist=floor(progress*coinMeters+1e-8)
const bright=v.coinPulse>0
bevel(7,376,242,51,7,bright?'#ffce63':'#657b83')
bevel(8,377,240,49,6,'#0c1a2bf7')
tokenIcon(24,392,true)
captionAt('+'+p.goldEarned,39,392,16,'#ffda77','left')
captionAt(bright?'里程奖励  +1 金币':dist+' / 5400 m  →  +1',238,392,13,bright?'#ffda77':'#fff3d2','right')
bevel(16,405,224,13,3,'#364658')
rect(18,407,220,9,'#141b28')
const fill=round(220*progress)
if(fill){
rect(18,407,fill,9,'#dd831d');rect(18,407,fill,5,'#ffcb55')
rect(18+fill-1,406,2,11,'#fff8cf')
}
for(let i=1;i<10;i++)rect(17+i*22,407,2,9,'#0b16269c')
if(!reduceMotion&&speed>0){
const x=18+(dist%100)*2.2
for(let i=0;i<3;i++)if(x-i*4>18)rect(x-i*4,420,3,2,['#aaffff','#51bfc9','#356478'][i])
}
if(v.remaining>0){
const id=v.event
if(id===2){
const a=9-v.remaining
g.save();g.translate(180+sin(a*2)*25,214-max(0,1-a,v.remaining<1?1-v.remaining:0)*300);g.scale(.61,.61)
crete.enemy(t,0,0,0,false,true,0,0,0,0)
g.restore()
}
bevel(86,145,188,30,4,'#171c2add')
captionAt(['穿越车阵  +1 金币','追上补给车  +2 金币','遭遇牛头首领  +8 金币'][id],180,160,14,gold)
}
if(v.summaryTime>0&&!v.tab){
const r=v.report
bevel(46,160,268,128,9,'#e2bb78');bevel(48,162,264,124,8,'#0a212af5')
captionAt('远行简报',65,185,18,cream,'left')
captionAt('×',291,185,21,cream)
captionAt('离线 '+floor(r.ms/60000)+' 分钟   ·   '+(r.ms*.00003).toFixed(1)+' km',180,211,14,'#b6d7db')
captionAt(r.counts.some(Boolean)?['车阵','补给车','首领'].map((name,i)=>name+' ×'+r.counts[i]).join('   '):'一路平稳  ·  暂无遭遇',180,237,13,cream)
captionAt('行驶 +'+r.earned+'   事件 +'+r.extra+'   共 '+(r.earned+r.extra)+' 金币',180,262,14,gold)
bind(45,159,270,130,()=>v.summaryTime=0,'收起简报')
}
tripPanel(v,p,h);trayFX(v)
paneButton(258,388,94,35,'行车设置',()=>v.tab='配置','#ffdb91',false,14)
if(!v.remaining&&v.summaryTime<=0&&(v.time<v.until||v.ult>0)){
const msg=v.time<v.until?v.notice:'666  ·  极速远行'
bevel(47,131,266,32,5,'#162638da');captionAt(msg,180,147,14,cream)
}
}
function tripConfig(v,p,k,match){
const cream='#fff3ce',ink='#392b2b',gold='#e9bb73',t=reduceMotion?0:v.time
buttons=buttons.filter(b=>b.label==='返回')
pad(8,480,344,233,'#402b27','#c39158')
captionAt('行车设置',26,508,18,cream,'left')
paneButton(267,491,78,34,'收起',()=>v.tab='',gold)
captionAt('每 5.4 公里 +1 金币  ·  离线最多累计 8 小时',180,543,14,gold)
captionAt('100 金币可兑换 1 枚扭蛋币',180,564,13,cream)
for(let i=0;i<2;i++){
const x=12+i*171
const label=i?(k<0?weapons[armIndex()]:guardianGuns[k]):book.paintKit<0?names[p.car]:paintFleet[book.paintKit]
bevel(x+1,586,163,59,5,'#35212b');bevel(x,582,163,59,5,'#905637')
bevel(x+2,584,159,55,4,'#ffebba')
bevel(x+6,588,53,47,3,'#213d46')
for(let j=0;j<4;j++)rect(x+7,596+j*10,51,1,'#43626a')
if(i)floatingGun(k<0?armIndex():36+k,x+32,612,2.34,.68,-1,match)
else if(book.paintKit<0)carPic(p.car,x+32,612,.62,2.34);else fleetPic(book.paintKit,x+32,610,.62,0,2.34)
captionAt(i?'换武器 ›':'换车 ›',x+68,600,12,'#865337','left')
captionAt(label,x+68,621,min(16,87/label.length),ink,'left')
bind(x,582,163,59,()=>{v.tab=i?'武器':'车';v.page=0},i?'换武器':'换车')
}
for(let j=0;j<45;j++)rect(j*8,649,5,1,'#edbc7b')
tripPlans.forEach((name,i)=>{
const x=13+i*85,on=p.plan===i
bevel(x,661,79,44,5,'#281f24');bevel(x,658,79,43,5,on?'#ffe4a4':'#b78a60')
bevel(x+2,660,75,39,4,on?'#b4482f':'#4a3330')
for(const d of [6,71])ellipse(x+d,679,1,1,gold)
captionAt(name,x+39,679,16,cream)
bind(x,657,79,48,()=>{p.plan=i;if(i<3)v.gearPos=i;saveGame()},name)
})
}
function speedClock(v,p,h){
const speed=round(h.v*(v.pace||.6)),cream='#fff1cc',aqua=v.lit?'#8cffee':'#ffc663'
g.save();g.translate(103,-72);g.translate(77,578);g.scale(.91,.91);g.translate(-77,-578)
const cx=77,cy=578
for(const [r,c] of [[59,'#070f1d'],[57,'#b68047'],[55,'#f7d28e'],[53,'#5e402c'],[51,'#09171e'],[47,'#132a31']])ellipse(cx,cy,r,r,c)
for(let j=0;j<=40;j++){
const a=PI*(.77+1.46*j/40),l=j%5?43:38
seg(cx+cos(a)*l,cy+sin(a)*l,cx+cos(a)*47,cy+sin(a)*47,j>=32?'#ff654b':j*12<=speed?aqua:'#788f92',j%5?1:2)
if(j%10===0)captionAt(String(v.miles?round(j*12*.62137):j*12),cx+cos(a)*31,cy+sin(a)*31,8,cream)
}
const angle=PI*(.77+1.46*limit(speed/480,0,1))
g.save();g.translate(cx,cy);g.rotate(angle)
shape([[-8,-3],[44,0],[-8,3]],'#ff673a');seg(1,0,39,0,'#ffe692',1)
g.restore()
ellipse(cx,cy,6,6,'#472e2b');ellipse(cx,cy,4,4,'#e9b56e')
bevel(43,591,68,27,4,'#081820')
captionAt(String(v.miles?round(speed*.62137):speed),77,604,24,aqua)
captionAt(v.miles?'mph':'km/h',77,624,10,cream)
g.restore()
}
function advanceCabin(v,dt,h){
const mode=gesture?.cabin
cabinPhysics(v,dt,h,mode)
const rpm=limit(h.v*(v.pace||.6)/325,0,1.32)
v.rackRPM=(v.rackRPM||0)+(rpm-(v.rackRPM||0))*(1-Math.exp(-dt*8))
v.rotation+=v.rackRPM*7.2*dt
v.boostDial+=(v.rackRPM-v.boostDial)*(1-Math.exp(-dt*4))
if(gesture?.cabin!=='wheel'){
v.turnV+=(-v.wheel*22-v.turnV*5)*dt
v.wheel+=v.turnV*dt
}
const f=v.road
h.tripSteer=gesture?.cabin==='wheel'
if(h.tripSteer){
const span=f.track.half-32
h.hand=f.track.center+f.mirror*span*limit(v.wheel/1.37,-1,1)
h.steerUntil=f.elapsed+.14;h.lane=round(h.hand/54);h.settle=.36
}
if(gesture?.cabin!=='pull')v.pullTarget=0
let left=dt
while(left>0){
const d=min(left,.008);left-=d
const old=v.pull||0,held=gesture?.cabin==='pull'
v.pullV=(v.pullV||0)+((held?560:240)*((v.pullTarget||0)-old)-(held?38:17)*(v.pullV||0))*d
v.pull=limit(old+v.pullV*d,0,1)
if(v.pull===0&&v.pullV<0){if(v.pullV< -2)play(196,74,.056,.034);v.pullV*=-.31}
if(held&&chargeLevel(old)!==chargeLevel(v.pull)){play(270+220*v.pull,85,.035,.013);buzz(4)}
}
const k=Math.exp(-dt*2.5)
v.rev=1+(v.rev-1)*k;v.fan=1+(v.fan-1)*k
v.surge=(v.surge||0)*k
}
function grabCabin(p){
if(p.b?.label==='钥匙')p.cabin='key'
if(p.b?.label==='平安袋')p.cabin='pouch'
if(p.b?.label==='镜头'){p.cabin='focus';p.roll=0}
if(p.b?.label==='挡杆')p.cabin='gear'
if(p.b?.label==='方向盘'){
p.cabin='wheel';const f=expedition.road
expedition.wheel=limit((f.hero.l-f.track.center)*f.mirror/(f.track.half-32),-1,1)*1.37
}
if(p.b?.label==='棘轮'&&!expedition.box.multi&&!expedition.box.bodies.some(b=>b.float)){p.cabin='pull';p.init=expedition.pull||0}
if(p.b?.label==='涡轮')p.cabin='fan'
}
function dragCabin(p,x,y,dt){
const v=expedition
if(p.cabin==='key'){
const a=limit(Math.atan2(95-x,max(4,y-649)),-1.15,1.15)
v.keyV=limit((a-(v.keyA||0))/dt,-10,10);v.keyA=a;return
}
if(p.cabin==='pouch'){
const a=limit(Math.atan2(232-x,max(3,y-119)),-1,1)
v.pouchV=limit((a-v.pouchA)/dt,-7,7);v.pouchA=a;return
}
if(p.cabin==='focus'){
p.roll+=p.Y-y
while(Math.abs(p.roll)>=15){
const d=Math.sign(p.roll)
if(v.notch+d<0||v.notch+d>4){if(!p.stop){play(161,65,.06,.03);buzz(7)}p.stop=true;p.roll=0;break}
p.stop=false;selectFocal(v,v.notch+d);p.roll-=d*15
}
return
}
if(p.cabin==='gear'){
const k=limit(round((672-y)/32),0,2)
if(Math.abs((672-y)-v.gear*32)>19){shiftTravel(v,k,true);v.manualTo=v.time+24}
return
}
if(p.cabin==='pull'){
const t=limit(p.init+(y-p.y)/65,0,1)
if(t<.92)p.fullSince=null
v.pullTarget=t
if(t>=.92&&!p.latched){buzz(13);play(890,1310,.1,.03);p.latched=true}
return
}
if(p.cabin==='fan'){v.fan=limit(1+Math.hypot(y-p.Y,x-p.X)/dt*.006,1,5);return}
const d=Math.atan2(y-627,x-57)-Math.atan2(p.Y-627,p.X-57)
const arc=Math.atan2(sin(d),cos(d))
v.wheel=limit(v.wheel+arc,-1.37,1.37);v.turnV=limit(arc/dt,-7,7)
}
function tripPanel(v,p,h){
const gold='#efb85e',white='#ffefd1',led='#6ff3e4',rim='#798499'
if(v.blade){
const a=-1.23+1.96*(1-cos(v.blade))*.5
g.save();g.beginPath();g.rect(0,130,360,304);g.clip()
for(const x of [104,275]){
g.save();g.translate(x,451);g.rotate(a)
rect(-2,-105,5,105,black);rect(-1,-105,1,102,rim)
rect(-3,-174,6,117,black);rect(-2,-174,1,115,'#8495a4')
screw(0,-99);g.restore()
}
g.restore()
}
const chrome=['#192533','#526378','#bdced8','#fff7de','#9bacba','#505d70','#242d40'],copper=['#361b1c','#a4502c','#ffad58','#ffe299','#d37838','#753522','#351e21']
function cast(x,y,w,h,c=chrome,vertical=false){
const a=g.createLinearGradient(x,y,x+(vertical?w:0),y+(vertical?0:h))
c.forEach((col,i)=>a.addColorStop(i/(c.length-1),col))
g.fillStyle=a;g.fillRect(x,y,w,h)
}
function pipe(x,y,X,Y,r=9,c=copper){
for(let i=-1;i<c.length;i++){
let u=i<0?0:1-i*.55
g.save();g.lineCap='round';g.lineJoin='round'
g.beginPath();g.moveTo(x+u,y+u);g.lineTo(X+u,Y+u);g.strokeStyle=i<0?black:c[i];g.lineWidth=i<0?r+3:r*(1-i*.14);g.stroke();g.restore()
}
}
function hub(x,y,r){
for(const [q,col] of [[1.09,black],[1,'#54657a'],[.9,'#dfddcc'],[.78,'#353f4f'],[.52,black]])ellipse(x,y,r*q,r*q,col)
screw(x,y)
}
function finish(y,h,colors){
const grad=g.createLinearGradient(0,y,0,y+h)
colors.forEach((c,i)=>grad.addColorStop(i/(colors.length-1),c))
return grad
}
function contour(points,width,color,dash=[]){
g.save();g.lineWidth=width;g.strokeStyle=color;g.lineJoin='round';g.setLineDash(dash)
g.beginPath();for(const [x,y] of points)g.lineTo(x,y);g.stroke();g.restore()
}
if(!v.dashboard){
const dest=g,cache=deviceIO.surface()
cache.width=720;cache.height=580
g=context2D(cache);g.setTransform(2,0,0,2,0,-860)
try{
rect(0,433,360,287,'#080f1b')
const brow=[[0,445],[76,450],[105,449],[136,435],[160,431],[200,431],[224,435],[255,449],[284,450],[360,445]]
const shift=(a,d)=>a.map(([x,y])=>[x,y+d])
shape([...brow,[360,720],[0,720]],finish(434,282,['#435267','#182536','#0d1624','#202c3a','#111b2b']))
contour(brow,4,'#080e1a');contour(shift(brow,3),2,'#788592')
contour(shift(brow,8),1.4,'#d5a36b',[4,3])
const waist=[[0,555],[72,562],[96,566],[126,578],[234,578],[264,566],[288,562],[360,555]]
shape([...waist,[360,720],[0,720]],finish(556,164,['#87452d','#643426','#3b2323','#573026','#2e1b1d']))
for(let y=579;y<717;y+=5)for(let x=1+(y%2)*3;x<360;x+=6)
if(x<119||x>241)rect(x,y,1,1,'#120e1577')
for(const [off,w,col] of [[0,12,black],[-2,6,'#68788b'],[-4,1.5,'#e1e5dc'],[3,2,'#ffae51'],[6,2,'#ac613c']])contour(shift(waist,off),w,col)
contour(shift(waist,11),1.4,'#e69462',[4,3])
for(const side of [-1,1]){
g.save();g.translate(180,0);g.scale(side,1)
const edge=[[180,659],[163,677],[142,685],[87,690],[61,713]]
shape([...edge,[61,720],[180,720]],finish(670,50,['#18202a','#0a111b']))
contour(edge,5,'#251b1b');contour(shift(edge,-4),1.4,'#d98955',[4,3])
g.translate(72,458);g.rotate(-.057)
bevel(0,0,102,18,5,'#536172');bevel(1,1,100,15,4,black)
for(let j=0;j<3;j++)rect(5,4+j*4,92,1,'#627180')
for(let j=0;j<4;j++)rect(12+j*24,2,2,12,'#202d3a')
cast(32,4,16,8)
g.restore()
}
const bridge=[[103,720],[111,610],[116,570],[133,536],[227,536],[244,570],[249,610],[257,720]]
shape(bridge,finish(547,170,['#56616c','#202b38','#0b1524','#303d4c']))
contour(bridge,7,'#0c121c');contour(bridge,3,'#859099')
for(let i=0;i<2;i++){
g.save();g.translate(180,0);g.scale(i?1:-1,1)
contour([[70,718],[62,591],[57,571]],2,'#d79048')
g.restore()
}
v.dashboard=cache
}finally{g=dest}
}
g.drawImage(v.dashboard,0,430,360,290)
plate(251,509,94,44,7,'#465867','#071820')
g.save();g.beginPath();g.rect(241,453,105,66);g.clip();g.translate(273,494);g.scale(.72,.72);g.translate(-274,-513)
machinery(v.fanAngle,limit(v.boostDial,0,1),2,led,v.piston,2);g.restore()
bind(241,454,68,63,()=>v.fan=4.6,'涡轮')
const paceRate=round(h.v*v.pace/5.4)
captionAt('超越 '+p.passes+' 辆',297,522,12,white)
captionAt('约 '+paceRate+' 金币/时',297,540,12,gold)
for(const [r,c] of [[69,'#060b14'],[66,'#475566'],[64,'#243145'],[60,'#080f19']])ellipse(180,506,r,r,c)
g.beginPath();g.arc(180,506,63,3.32,6.06);g.strokeStyle='#bd8b5c';g.lineWidth=1.5;g.setLineDash([4,3]);g.stroke();g.setLineDash([])
speedClock(v,p,h)
g.save();g.globalAlpha=.09
shape([[136,489],[149,471],[178,458],[201,463],[142,516]],'#c1ffff')
g.restore()
for(const [r,c] of [[44,'#a75d38'],[43,'#311d1d'],[41,'#130f17'],[37,'#3b4554'],[34,black]])ellipse(57,628,r,r,c)
for(const a of [0,PI*.5,PI,PI*1.5])screw(57+40*cos(a),628+40*sin(a))
g.save();g.translate(57,627);g.rotate(v.wheel+.14*sin(v.time*1.6))
for(const [r,c] of [[35,black],[33,'#ab6237'],[31,'#743521'],[27,'#3e211e'],[25,'#0a1321']])ellipse(0,0,r,r,c)
for(let j=0;j<32;j++)rect(29*cos(j*PI/16),29*sin(j*PI/16),2,1,'#edb875')
rect(-3,-33,6,8,gold)
for(const a of [0,PI,.5*PI]){
g.save();g.rotate(a);cast(6,-5,20,11);rect(13,-2,9,4,'#172532');g.restore()
}
hub(0,0,12);g.restore()
g.beginPath();g.arc(57,627,31,3.48,4.46);g.strokeStyle='#ffc487';g.lineWidth=1.6;g.stroke()
bind(19,588,76,78,()=>v.turnV=2,'方向盘')
const pull=v.pull||0,handle=604+65*pull
bevel(248,582,98,115,13,'#24171a');bevel(250,584,94,110,11,'#37424e');bevel(252,586,90,106,10,'#0b1522')
plate(250,588,58,106,6,'#6b7987','#0a121e')
cast(290,596,9,88,chrome,true)
for(let i=0;i<11;i++)cast(286,handle+6+(681-handle-6)*i/11,17,3,copper)
g.save();g.beginPath();g.rect(251,592,37,94);g.clip()
cast(277,592,7,96,chrome,true)
for(let i=-2;i<18;i++)cast(273,592+i*6+pull*65%6,6,4)
g.translate(263,642);g.rotate(pull*65/11)
for(let i=0;i<12;i++){g.rotate(PI/6);cast(8,-2,6,4,copper)}
ellipse(0,0,11,11,'#b86532');ellipse(0,0,8,8,'#52271f')
for(let i=0;i<3;i++){g.rotate(PI*2/3);rect(0,-1,9,2,'#ffc276')}
screw(0,0);g.restore()
cast(275,handle-5,24,10)
bevel(252,handle-11,53,23,5,black)
cast(254,handle-9,49,17)
cast(258,handle-9,41,17,['#4f1d20','#b64025','#ff9762','#da4822','#77231c','#361925'])
for(let i=0;i<8;i++)rect(262+i*5,handle-6,2,11,'#43130988')
bind(247,585,59,110,()=>{v.pullV=5;play(220,104,.05,.02)},'棘轮')
cabinToys(v,cast,hub,chrome,copper)
plate(121,572,118,125,9,'#738899','#232e40')
cast(129,574,102,8)
bevel(130,680,100,12,3,black)
for(let j=0;j<16;j++)rect(133+j*6,683,4,6,j<round(v.boostDial*16)?j>12?'#fa623c':gold:'#344055')
const depth=1-.29*pull,shake=reduceMotion?0:((v.impactAge||0)*19+(pull>.91?1.45:0))
bevel(129,585,102,94,6,black)
if(pull>.01)for(let j=0;j<6;j++){
const m=j*2.3*pull
bevel(130+m,586+m,100-2*m,92-2*m,5,['#536273','#354257','#293044','#172334','#0d1827','#060c16'][j])
}
g.save();g.translate(trayX+shake*sin(v.time*93),trayY+shake*cos(v.time*81));g.scale(trayScale*depth,trayScale*depth);g.translate(-table.cx,-table.cy)
const drive={rpm:v.rackRPM,shaft:v.rackRPM,spin:v.rotation,stress:v.ult>0?.88:.2*v.rackRPM,clock:v.time,age:[1,1,1]}
raceChamber(drive,v.box)
dice(v.box.bodies)
g.restore()
if(v.sky.night>0){
g.save();g.globalAlpha=v.sky.night*.32
rect(0,433,360,287,'#081534')
g.globalCompositeOperation='lighter'
for(const [x,y,r,col] of [[180,504,79,'#24aebb'],[180,642,66,'#d6811a'],[95,648,32,'#ff8b29'],[276,handle,44,'#b63a15'],[298,535,58,'#34899a']]){
const glow=g.createRadialGradient(x,y,0,x,y,r)
glow.addColorStop(0,col);glow.addColorStop(1,'#00000000')
rect(x-r,y-r,2*r,2*r,glow)
}
g.restore()
}
const angle=v.keyA||0
g.save();g.translate(95,649+v.jolt)
for(const [r,c] of [[12,black],[10,'#cc9050'],[8,'#ffdb97'],[6,'#1b2029']])ellipse(0,0,r,r,c)
g.rotate(angle)
cast(-2,-4,5,17,chrome,true)
g.beginPath();g.arc(0,14,7,0,2*PI);g.strokeStyle='#dcded3';g.lineWidth=2;g.stroke()
g.translate(0,20);g.rotate(-.38+angle*.32)
cast(2,1,5,21,chrome,true);rect(6,14,4,3,'#cfd8dc');rect(6,19,3,3,'#aeafb1')
g.rotate(.63-angle*.65)
bevel(-12,-2,21,28,5,'#110f19');bevel(-11,-2,19,25,4,'#ca783c')
bevel(-10,-1,17,22,4,'#9e271c');rect(-8,0,13,2,'#f07f4a')
for(const [x,y] of [[-6,6],[2,14],[-2,10]])ellipse(x,y,2,2,'#ffedb3')
g.restore()
const fobX=95-32*sin(angle),fobY=649+32*cos(angle)
bind(fobX-18,fobY-15,36,35,()=>v.keyV=7,'钥匙')
}
const trayX=180,trayY=638,trayScale=.54
const trayPoint=b=>{const [x,y]=point(b.p);return b.float?[b.float.x,b.float.y]:[trayX+(x-table.cx)*trayScale,trayY+(y-table.cy)*trayScale]}
function newTray(){
return {bodies:[-1,0,1].map(i=>({p:[1.56*i,.22*i,.5],v:zero(),w:zero(),R:axes(i*.13)})),held:null,rest:0,age:0,rolling:false,carry:0,clack:-1,round:0}
}
function tossIdle(v,b,vx,vy,manual){
const box=v.box,r=()=>Math.random()-.5
const speed=Math.hypot(vx,vy),j=min(1,17/(speed||1))
b.v=[vx*j,vy*j,5+min(2.2,speed*.16)]
b.w=[-vy*1.2*j+r()*12,vx*1.2*j+r()*12,r()*19]
b.w=mul(b.w,1.85);b.p[2]=max(.56,b.p[2]);b.zoom=1
box.age=0;box.rolling=true;box.manual=manual
}
function takeIdle(p,x,y){
const v=expedition
if(!v||v.box.multi||v.tab||v.summaryTime>0&&y<300)return
const box=v.box
if(!box.bodies.some(b=>Math.hypot(trayPoint(b)[0]-x,trayPoint(b)[1]-y)<19))return
p.tray=box;p.vx=p.vy=0;p.group=[]
moveIdle(p,x,y,.02)
}
function moveIdle(p,x,y,dt){
const dx=x-p.X,dy=y-p.Y
p.vx=.36*p.vx+.64*dx/dt;p.vy=.36*p.vy+.64*dy/dt
for(const b of p.tray.bodies){
if(p.group.includes(b))continue
const [u,w]=trayPoint(b),f=limit(((u-p.X)*dx+(w-p.Y)*dy)/(dx*dx+dy*dy||1),0,1)
if(Math.hypot(u-p.X-dx*f,w-p.Y-dy*f)<19){
p.group.push(b);p.tray.held=b;b.float={};b.zoom=1.14;b.w=zero();b.v=zero()
}
}
p.group.forEach((b,i)=>{
const offset=i-(p.group.length-1)/2
Object.assign(b.float,{x:limit(x,50,310)+offset*26,y:limit(y-13,30,670)+Math.abs(offset)*10})
})
}
function releaseIdle(p,cancel=false,stale=false){
const box=p.tray
box.held=null
p.group.forEach((b,i)=>{
const q=b.float
if(!q)return
q.speed=cancel||stale?0:limit(p.vy,-520,1350)
q.vx=cancel||stale?0:limit(p.vx,-750,750)
q.dest=trayX+(i-(p.group.length-1)/2)*24+limit(q.vx*.04,-9,9)
q.floor=trayY+min(24,max(-18,q.y-trayY+12))
q.drop=true;q.start=q.x;q.age=0
const height=q.floor-q.y
q.duration=max(.15,(Math.sqrt(q.speed*q.speed+4400*max(0,height))-q.speed)/2200)
q.speed=height/q.duration-1100*q.duration
b.w=[-11,8+i*4,6]
})
if(!cancel){play(235,459,.065,.019);buzz(6)}
}
function fallIdle(v,b,dt){
const q=b.float
if(!q.drop)return
q.age+=dt;q.y+=q.speed*dt+1100*dt*dt;q.speed+=2200*dt
const f=limit(q.age/q.duration,0,1)
q.x=q.start+(q.dest-q.start)*f+q.vx*.09*f*(1-f)
const axis=unit(b.w),angle=norm(b.w)*dt;b.R=b.R.map(n=>rot(n,axis,angle))
if(f>=1){
b.p=[(q.dest-trayX)/(table.sx*trayScale),(trayY-q.floor)/(table.sy*trayScale),.7]
if(v.box.multi){v.impactAge=.28;v.keyV=3;v.pouchV=-2;buzz(12)}
b.float=null
tossIdle(v,b,q.vx/42,-5-Math.random()*5,true)
b.v[2]=limit(q.speed*.009,5,12)
play(760,166,.06,.038)
}
}
function drawAir(v){
for(const [i,b] of v.box.bodies.entries()){
if(!b.float)continue
const [x,y]=trayPoint(b)
const q=b.float,f=q.drop?limit(q.age/q.duration,0,1):0
if(q.launch&&q.extra>.32){
const speed=Math.hypot(q.vx,q.vy),ux=q.vx/speed,uy=q.vy/speed
for(let j=-1;j<=1;j++){
const a=x-ux*13-uy*j*7,d=y-uy*13+ux*j*7,l=min(42,speed*.028)*q.extra*(j?.62:1)
seg(a,d,a-ux*l,d-uy*l,'#e6eceaa0',j?1:1.5)
}
}
const size=1.15-(1.15-trayScale*.965)*f*f*(3-2*f)
g.save();g.translate(x,y);g.scale(size,size);g.translate(-table.cx,-table.cy+6)
const temp={...b,p:[0,0,.5]}
for(let j=0;j<3;j++){const n=b.R[j];face(temp,i,j,dot(n,[0,-.395,.919])>0?n:mul(n,-1))}
g.restore()
}
}
function trayPhysics(v,dt){
const box=v.box
let peak=0
for(const b of box.bodies){
if(b.float)continue
b.v[2]-=32*dt
b.p=add(b.p,mul(b.v,dt))
const axis=unit(b.w),angle=norm(b.w)*dt
b.R=b.R.map(n=>rot(n,axis,angle));b.w=mul(b.w,.997)
for(const [n,l] of walls){
const q=support(b,mul(n,-1)),depth=l-dot(q,n)
if(depth<=0)continue
peak=max(peak,contact(b,null,n,q,depth))
if(n===Z){b.v=mul(b.v,.975);b.w=mul(b.w,.957)}
}
}
for(let i=0;i<3;i++){
const b=box.bodies[i]
if(b.float)continue
for(let j=0;j<i;j++)if(!box.bodies[j].float)peak=max(peak,clash(b,box.bodies[j]))
constrain(b)
}
if(peak>4&&v.time-box.clack>.095){box.clack=v.time;play(630+peak*17,260,.036,.013,'triangle')}
}
function tickTray(v,dt,plan){
const box=v.box,f=v.road
if(gesture?.cabin==='pull')return
for(const [i,b] of box.bodies.entries())if(b.float){
if(b.float.launch)ballistic(v,b,i,dt)
else fallIdle(v,b,dt)
}
if(!box.rolling){
if(box.bodies.some(b=>b.float)||(box.rest-=dt)>0)return
for(const b of box.bodies)tossIdle(v,b,(Math.random()-.5)*16,(b.p[1]>0?-1:1)*(4+Math.random()*6),false)
}
box.carry+=dt
while(box.carry>=1/120){trayPhysics(v,1/120);box.carry-=1/120}
if(box.bodies.some(b=>b.float))return
box.age+=dt
if(box.age<.84||box.age<1.42&&box.bodies.some(b=>norm(b.v)>1.25||norm(b.w)>3))return
const guarantee=!box.manual&&v.time-(v.lastUlt||0)>24
for(const b of box.bodies){
Object.assign(b,restingPose(b),{w:zero(),v:zero()})
if(guarantee)b.R=[X,mul(Y,-1),mul(Z,-1)]
}
for(let i=0;i<6;i++)for(let j=0;j<3;j++){
const b=box.bodies[j]
for(let n=0;n<j;n++)clash(b,box.bodies[n])
constrain(b)
}
box.round++;box.rolling=false;box.rest=plan===1?.22:.38
v.dice=box.bodies.map(b=>upperFace(b.R))
const [a,b,c]=v.dice
const multi=box.multi||1
if(box.multi){
v.resultText=(a+b+c)+' × '+multi+' = '+(a+b+c)*multi
v.resultUntil=v.time+2.3;v.driveUntil=v.time+9;v.powerUp=.09*multi+(a+b+c)*multi/345
box.multi=0
}
v.thrust=(a+b+c-3)/15;f.scan(a,b===a);f.boost((a+b+c)/19,.73)
if(a+b+c===18){
v.ult=5;v.lastUlt=v.time;tripFit(v);f.boost(1.4,4);play(224,895,.35,.04)
}
}
function skyState(sec){
const hr=(8+sec/20)%24
const ramp=x=>{const u=limit(x,0,1);return u*u*(3-2*u)}
const night=1-ramp((hr-4.8)/2)+ramp((hr-18)/2)
const amber=max(0,1-Math.abs(hr-17.9)/2.6, .6-Math.abs(hr-6.25)/2)
const slot=floor(sec/67),pattern=[0,1,2,1,0,2,0,1,2,0,1]
const cur=pattern[slot%pattern.length],old=slot?pattern[(slot+pattern.length-1)%pattern.length]:0,mix=ramp(sec%67/9)
const level=i=>(cur===i?mix:0)+(old===i?1-mix:0)
const rain=level(2),cloud=level(1)+rain
return {hr,night,amber,rain,cloud,label:['晴天','阴天','下雨'][mix<.5?old:cur],time:[floor(hr),floor(hr*60)%60].map(i=>String(i).padStart(2,'0')).join(':')}
}
function journeySky(v,p,stamp){
if(!Number.isFinite(p.sunrise)||p.sunrise>stamp)p.sunrise=stamp
const s=v.sky=skyState((stamp-p.sunrise)/1000),w=v.road.world
w.night=s.night>.52;w.wet=s.rain>.03;w.rainfall(s.rain*(.74+.17*sin(v.time*.49)))
w.rule=w.wet?(w.night?'雨夜':'阵雨'):w.night?'月夜':'晴空'
}
function cabinTint(s){
g.save()
g.globalAlpha=s.amber*(.36-.07*s.cloud);rect(0,0,360,420,'#fa6725')
g.globalAlpha=s.cloud*(.29-.14*s.night);rect(0,0,360,420,'#364965')
g.globalAlpha=s.night*(1-s.night)*.25;rect(0,0,360,420,'#0f193f')
g.restore()
}
function rearMirror(v){
const s=v.sky,t=reduceMotion?0:v.time,n=s.night
for(const x of [135,219]){
rect(x,57,7,16,'#101923');rect(x+1,58,3,14,'#ad8052')
}
bevel(107,65,146,59,8,'#0b101b')
bevel(109,67,142,54,7,'#aa7951')
bevel(111,69,138,50,6,'#101927')
g.save();g.beginPath();g.rect(115,72,130,43);g.clip();g.translate(115,72)
const wash=(col,a)=>{g.globalAlpha=a;rect(0,0,130,43,col);g.globalAlpha=1}
wash('#5abae5',1);wash('#fa8853',s.amber);wash('#8698ae',s.cloud*.89);wash('#121639',n)
for(let j=0;j<6;j++){
g.globalAlpha=(1-s.cloud*.5)*(j+1)/9
rect(0,13+j*4,130,4,n>.6?'#5361a3':s.amber>.4?'#ffca67':'#ffedc6')
}
g.globalAlpha=n*(1-s.cloud)
for(let j=0;j<21;j++)rect(j*31%130,j*67%20,j%4?1:2,1,'#faffde')
g.globalAlpha=(1-s.cloud)**2
const u=n>.52?(s.hr+6)%24/12:(s.hr-6)/13
const x=14+100*u,y=22-13*sin(u*PI)
ellipse(x,y,7,7,n>.52?'#d1f7ff':'#fff9ab')
if(n>.52)ellipse(x+3,y-2,6,6,'#171d40')
g.globalAlpha=.68
for(let i=0;i<13;i++){
const a=(i*73+t*2)%185-36,b=3+i*19%18
if(i>3&&s.cloud<.12)continue
g.globalAlpha=i<4?.68:.8*s.cloud
const col=n>.52?'#363e65':s.cloud>.5?'#566480':'#fff1d7'
rect(a,b,24,3,col);rect(a+7,b-3,10,3,col);rect(a+18,b+3,15,1,col)
}
g.globalAlpha=1
const f=v.road,h=f.hero,rock=f.track.sand
const horizon=26,turn=limit(f.bend(h.s-160)*f.mirror*9,-18,18)
const roadX=z=>65+turn*(1-z)**2+(f.track.center-h.l)*f.mirror*.26*z
const tint=(a,b)=>n>.52?b:a
rect(0,horizon,130,18,rock?tint('#b86643','#473148'):tint('#29b8c3','#123656'))
if(rock){
for(let j=0;j<12;j++){
const a=(j*37+f.hero.s*.006)%170-26,b=12+j*17%13
rect(a,b,17,31-b,tint('#b85836','#69394a'))
rect(a,b,5,31-b,tint('#e38449','#975552'))
rect(a,b,17,2,tint('#ffbd72','#af7164'))
}
}else{
for(let j=0;j<12;j++)rect((j*17+t*5)%130,27+j*7%15,8,1,tint('#97e8db','#51798b'))
for(let j=0;j<5;j++){
const a=j*32-5
shape([[a-16,26],[a,19+j%3],[a+18,26]],tint('#2f8079','#203653'))
}
}
for(let j=0;j<18;j++){
const z=j/17,x=roadX(z),w=5+z*40
if(!rock)rect(0,horizon+j,x-w,1,tint('#387961','#193248'))
rect(x-w-6,horizon+j,2*w+12,1,rock?tint('#eb9857','#73434b'):tint('#f2cd8a','#4f5261'))
rect(x-w,horizon+j,w*2,1,rock?tint('#d89862','#764b42'):tint('#565967','#212c42'))
for(const d of [-1,1])rect(x+d*(w-1),horizon+j,2,1,rock?'#88472f':'#ffce80')
}
for(let j=0;j<5;j++){
const z=((j*.2+1-h.s/390%1)%1)**2
if(rock){for(const d of [-1,1])rect(roadX(z)+d*(2+z*15),26+17*z,2+z,2,'#71363069');continue}
rect(roadX(z)-1,26+17*z,1+z,1+2*z,'#f6ecdb')
}
for(const d of [-1,1])for(let i=0;i<3;i++){
const z=((i/3+1-h.s/530%1)%1)**2,x=roadX(z)+d*(12+z*62),y=27+z*16
g.save();g.translate(x,y);g.scale(.34+z,.34+z)
if(rock){
rect(-2,-14,4,14,'#315848');rect(-6,-9,12,3,'#315848');rect(4,-13,2,6,'#315848');rect(-6,-11,2,4,'#315848')
}else if(d<0){
seg(0,0,2,-14,'#6a3827',3)
for(let k=-2;k<=2;k++)shape([[2,-13],[2+k*4,-19+Math.abs(k)*2],[2+k*6,-13+k*k]],tint('#1b674a','#112637'))
}
g.restore()
}
for(const c of f.cars){
const gap=h.s-c.s
if(!c.id||gap<=0||gap>650)continue
const z=80/(80+gap),x=roadX(z)+(c.l-f.track.center)*f.mirror*.29*z,y=26+17*z
rect(x-7*z,y-5*z,14*z,6*z,'#112132')
for(const d of [-1,1])rect(x+4*z*d,y-z,1+z,1+z,'#ffefa8')
}
wash('#30455e',s.cloud*.32)
wash('#ea6824',s.amber*.25)
if(s.rain>.02){
g.globalAlpha=s.rain*.85
for(let i=0;i<42;i++){
const x=i*47%130,y=(i*11+t*(62+i%5*14))%47
seg(x,y,x-2,y+4,'#c4ebff',1)
}
g.globalAlpha=1
}
for(let j=1;j<43;j+=3)rect(0,j,130,1,'#15122526')
g.restore()
for(const x of [111,249])screw(x,94)
}
function travelExposure(f){
const n=f.travel.sky.night
travelView.draw(f,1,false)
const alpha=f.world.night?(1-n)*.42:n*.75
if(alpha>0){
g.save();g.globalAlpha=alpha
rect(0,0,708,752,f.world.night?'#c68164':'#0b1635')
g.restore()
}
}
let pairDemo=false,expedition=null
function tripMount(v,batch,x,y,a,t){
const k=book.guardGun,h=v.road.hero,match=k>=0&&h.paintKit===16+k
for(const d of [-1,1]){
const u=reduceMotion?0:t,reach=(h.morph>0?49:40)+sin(u*2)*2
const py=y+9+sin(u*3+d)*4
let clear=1
for(const b of batch){
if(b.c===h)continue
const dx=(b.x-x)*d,dy=Math.abs(b.y-b.c.z-b.c.bob-py)
if(dx<0)continue
clear=min(clear,limit(max((Math.abs(dx-reach)-54)/25,(dy-72)/52),0,1))
}
if(clear<=0)continue
const px=x+d*(reach-13*(1-clear))
g.save();g.globalAlpha*=clear
ellipse(px,py+12,11,9,'#0a142577')
floatingGun(k>=0?36+k:armIndex(),px,py,a*.4,(k===1?.87:k>=0?.65:.63)*(.45+.55*clear),k===1?(d<0?1:2):k<0&&[0,4,5,7,8,14].includes(armIndex())?0:-1,match)
g.restore()
}
}
function meetDriver(v){
const f=v.road,h=f.hero
if(v.hello&&v.time-v.hello.at>3.3)v.hello=null
if(v.time<(v.nextHello||.7)||v.hello||v.tab||v.portal||v.summaryTime>0||v.remaining>0)return
let best=null,score=Infinity
for(const c of f.cars){
if(!c.id||c.z>8)continue
const gap=c.s-h.s,closing=(h.v-c.v)*2*v.pace
if(gap< -50||gap>250||Math.abs(closing)>195||gap*closing<0&&Math.abs(gap)>44)continue
if(Math.abs(gap)>80&&Math.abs(gap)>Math.abs(closing)*2.2)continue
const q=Math.abs(gap-closing*1.2)
if(q<score){score=q;best=c}
}
if(!best)return
const lines=[['嗨，车友！','一路顺风！'],['车真帅！','你也很酷！'],['前面见！','一路顺风！'],['滴滴！','收到啦！']]
if(v.sky.rain>.25)lines.push(['雨大，慢点！','你也小心！'])
else if(v.sky.night>.55)lines.push(['还没睡呀？','再跑一圈！'])
else lines.push(v.zone%2?['前面是峡谷！','去看红岩！']:['海风真舒服！','一起兜风？'])
v.chatIndex=(v.chatIndex??-1)+1
const first=v.chatIndex%2===0
const [a,b]=lines[(v.chatIndex+4)%lines.length]
v.hello={at:v.time,id:best.id,first,a,b};v.nextHello=v.time+10+best.id*.55
}
function roadTalk(v){
const q=v.hello,frame=v.speakers
if(!q||!frame||v.summaryTime>0||v.tab||v.remaining>0||v.portal)return
const age=v.time-q.at,me=frame[0],other=frame[q.id]
if(!me||!other||other.y<132||other.y>376){v.hello=null;return}
if(!q.side||Math.abs(other.x-me.x)>18)q.side=other.x<me.x?-1:1
const side=q.side
for(const mine of [false,true]){
const car=mine?me:other,dir=mine?-side:side,start=mine===q.first?0:.72
if(age<start)continue
const line=start?q.b:q.a,label=mine?'我':'路人'
const col=mine?'#ffcd65':'#7cfff2',w=10+label.length*11+line.length*12+12
const x=limit(car.x+(dir<0?-w-17:17),4,356-w)
const y=limit(car.y-47,188,344)
g.save();g.globalAlpha=limit(min((age-start)*7,(3.3-age)*4),0,1)
const tx=dir<0?x+w-10:x+10,ty=y+22
const px=car.x+dir*10,py=car.y-11
contourTalk(tx,ty,px,py,col)
bevel(x-1,y-1,w+2,26,6,'#071324');bevel(x,y,w,24,5,col)
bevel(x+label.length*11+8,y+2,w-label.length*11-10,20,4,'#101d31')
captionAt(label,x+4+label.length*5.5,y+12,11,'#091b27')
captionAt(line,x+label.length*11+13,y+12,12,'#fff6df','left')
g.restore()
}
}
function contourTalk(x,y,u,w,col){
g.beginPath();g.moveTo(x,y);g.lineTo(u,w);g.strokeStyle='#071324';g.lineWidth=4;g.stroke()
g.strokeStyle=col;g.lineWidth=2;g.stroke();ellipse(u,w,3,3,col)
}
const tripPlaces=['海岛公路','红岩峡谷','海湾环线','风蚀荒原'],tripPlans=['巡航','疾驰','追风','随性']
const tripPeriod=180000,coinMeters=5400
function roadCredit(p,meters){
const sum=p.creditMs+(p.creditTail||0)+meters*tripPeriod/coinMeters
const earned=floor((sum+1e-7)/tripPeriod)
const remainder=max(0,sum-earned*tripPeriod)
p.creditMs=floor(remainder);p.creditTail=remainder-p.creditMs
p.goldEarned+=earned;book.coins+=earned
return earned
}
function tripClock(p,stamp,away){
const ms=limit(stamp-p.stamp,0,28800000)
p.stamp=max(p.stamp,stamp)
const earned=away?roadCredit(p,ms*.03):0
p.eventMs=(p.eventMs||0)+ms
let extra=0,counts=[0,0,0]
while(p.eventMs>=120000){
p.eventMs-=120000
const r=Math.random(),id=r<.025?2:r<.18?1:r<.37?0:-1
if(id>=0){
counts[id]++;extra+=[1,2,8][id]
if(!away&&expedition){expedition.save=5;expedition.event=id;expedition.remaining=id===2?9:4}
}
}
p.summary={counts,earned,extra,ms}
p.goldEarned+=extra;book.coins+=extra
if(away)p.meters+=ms*.03
return earned
}
function tripAway(p,stamp){
const ms=limit(stamp-p.stamp,0,28800000)
const earned=tripClock(p,stamp,true)
return ms<5000?null:p.summary
}
if(typeof requestIdleCallback==='function')requestIdleCallback(()=>{if(screenId==='home')travelView??=makecoast(true)})
function startTrip(){
const stamp=Date.now()
travelView??=makecoast(true)
if(!book.trip||!Number.isFinite(book.trip.meters)||book.trip.meters<0||!Number.isFinite(book.trip.stamp))book.trip={meters:0,stamp,car:book.owned[0],plan:0,passes:0}
const p=book.trip
if(!book.owned.includes(p.car))p.car=book.owned[0]
if(!Number.isInteger(p.plan)||!tripPlans[p.plan])p.plan=0
if(!Number.isSafeInteger(p.passes))p.passes=0
if(!Number.isInteger(p.eventMs)||p.eventMs<0||p.eventMs>=120000)p.eventMs=0
if(p.creditMs>=tripPeriod&&p.creditMs<600000)p.creditMs=floor(p.creditMs*.3)
if(!Number.isSafeInteger(p.creditMs)||p.creditMs<0||p.creditMs>=tripPeriod)p.creditMs=0
if(!Number.isSafeInteger(p.goldEarned)||p.goldEarned<0)p.goldEarned=0
const note=tripAway(p,stamp)
expedition={zone:floor(p.meters/4000)%4,tab:'',page:0,save:0,time:0,zoom:1,notch:2,gear:2,gearY:2,shiftAt:21,lightMode:0,wipeMode:0,keyA:0,pouchA:0,box:newTray(),dice:[1,1,1],ult:0,report:note||p.summary,until:0,summaryTime:7,wheel:0,turnV:0,gearPos:p.plan<3?p.plan:0,radio:0,wind:0,blade:0,boostDial:0,rotation:0,shaft:0,thrust:.38,drive:1,fan:1,rev:1,lit:true,pace:.64}
tripRoad(expedition)
showPage('journey');saveGame()
}
function tripRoad(v){
const [theme]=maps[v.zone],old=v.road
const f=v.road=createCircuit({theme,sky:'晴空',laps:Infinity,events:true,seed:87213+floor(book.trip.meters/4000)})
f.travel=v;journeySky(v,book.trip,Date.now());f.world.zones.splice(0);f.throttle(true)
for(const c of f.cars){
c.bodyId=c.id
if(c.id){c.cruise=215+c.id*7;c.s=c.prevS=[0,320,1080,1730,2430,-980,-1770][c.id]}
if(old){
const o=old.cars[c.id]
c.s=c.prevS=o.s-old.hero.s;c.l=limit(o.l,-54,108);c.v=o.v
}
}
v.hello=null;v.speakers=null
tripFit(v)
}
function tripFit(v){
const h=v.road.hero,i=book.paintKit
h.travelling=true;h.bodyId=i>=0?showBase[i]:book.trip.car;h.paintKit=i
h.four=null;h.morph=0;h.mod=null
if(v.ult>0&&i>=16)h.mod={kit:i-13,serial:v.box.round,phase:'fire',ultimate:true,fire:true,level:3,last:6,pulse:0,mesh:0,flare:0,omen:6}
}
function tickTrip(v,dt){
const p=book.trip,f=v.road,h=f.hero,stamp=Date.now()
if(stamp-p.stamp>=5000){v.report=tripAway(p,stamp);v.summaryTime=7;v.save=5}
else tripClock(p,stamp,false)
v.time+=dt;v.save+=dt;v.coinPulse=max(0,(v.coinPulse||0)-dt)
const plan=p.plan===3?floor(v.time/11)%3:p.plan
journeySky(v,p,stamp);tickTray(v,dt,plan)
if(v.ult>0&&(v.ult-=dt)<=0){h.mod=null;h.four=null}
f.throttle(plan!==0||h.v<228||v.ult>0)
const before=h.s
const aid=max(0,(v.driveUntil||0)-v.time)
const turbo=(v.powerUp||0)*min(1,aid/2)
const targetPace=(v.ult>0?1.06:.37+v.thrust*.62+plan*.045)*[.90,1,1.08][v.gear]+turbo
v.pace+=(min(1.53,targetPace)-v.pace)*(1-Math.exp(-dt*2))
advanceCabin(v,dt,h)
v.shaft+=dt*(1.2+h.v*v.pace*.038)
v.fanAngle=(v.fanAngle||0)+dt*v.fan*(2+v.pace*9)
v.piston=(v.piston||0)+dt*v.rev*(3+v.pace*10)
v.remaining=max(0,(v.remaining||0)-dt);v.summaryTime-=dt
f.advance(dt*v.pace)
if(h.paintKit>=16){
v.steps=(v.steps||0)+dt*tickRate
while(v.steps>=1){beastRig.advance(h,f.mirror);v.steps--}
}
const delta=max(0,h.s-before)/7.2
p.meters+=delta
if(roadCredit(p,delta)){v.coinPulse=1.6;v.save=5;play(824,1236,.14,.025)}
meetDriver(v)
for(const o of f.cars.slice(1)){
const gap=o.s-h.s
if(o.ahead&&gap<0){p.passes++;o.ahead=false}
if(gap>26)o.ahead=true
if(Math.abs(gap)<2600||h.four?.victim===o.id)continue
let s=h.s+(gap>0?-1:1)*(1680+cosmeticRandom()*820)
for(let i=0;i<7&&f.cars.some(c=>c!==o&&Math.abs(c.s-s)<94&&Math.abs(c.l-o.l)<56);i++)s+=gap>0?-96:96
Object.assign(o,{s,prevS:s,v:h.v+(gap>0?36:-28),trail:[],bodyId:floor(cosmeticRandom()*7),ahead:false})
}
if(v.save>=5){v.save=0;saveGame()}
const next=floor(p.meters/4000)%4
if(next!==v.zone&&!v.portal)v.portal=.001
if(v.portal){
v.portal+=dt
if(v.portal>=.7&&next!==v.zone){v.zone=next;tripRoad(v)}
if(v.portal>=1.4)v.portal=0
}
}
function tripChoice(v){
const car=v.tab==='车',list=car?[...book.owned.map(i=>-1-i),...book.fleet]:[...book.arms,...book.relicKit.map(i=>36+i)]
const pages=Math.ceil(list.length/6),value=car?(book.paintKit<0?-1-book.trip.car:book.paintKit):book.guardGun<0?armIndex():36+book.guardGun
buttons=buttons.filter(b=>b.label==='返回')
pad(8,366,344,345,'#101e33','#6289a6')
captionAt(car?'切换赛车':'切换悬浮武器',26,393,16,ivoryMenu,'left')
captionAt((v.page+1)+' / '+pages,215,393,14,dimUI)
paneButton(276,377,65,32,'收起',()=>v.tab='',skyUI)
list.slice(6*v.page,6*v.page+6).forEach((i,j)=>{
const x=18+j%3*109,y=420+floor(j/3)*112
const label=car?(i<0?names[-i-1]:paintFleet[i]):i>=36?guardianGuns[i-36]:weapons[i]
const k=car?i-16:i-36,col=k>=0?limitedGold:skyUI
pad(x,y,104,104,value===i?'#21485b':'#1b304a',value===i?col:'#425a75')
if(car&&i<0)carPic(-1-i,x+52,y+42,.87,2.36);else if(car)fleetPic(i,x+52,y+42,.87,0,2.36)
else weaponArt(i,x+52,y+43,2.36,.85)
captionAt(label,x+52,y+87,min(13,91/label.length),col)
bind(x,y,104,104,()=>{
if(car&&i!==value){book.paintKit=i<0?-1:i;if(i<0)book.trip.car=-1-i;tripFit(v)}
else if(!car){book.guardGun=i>=36?i-36:-1;if(i<36)book.arm=i}
v.tab='';saveGame()
},label)
})
for(let i=0;i<2;i++)paneButton(18+165*i,650,158,45,i?'下一页':'上一页',()=>v.page=(v.page+(i?1:-1)+pages)%pages,skyUI,pages>1)
}
function journeyUI(dt){
const v=expedition,p=book.trip
tickTrip(v,dt)
const f=v.road,h=f.hero,k=book.guardGun,match=k>=0&&book.paintKit===16+k,c=match?traceColors[k]:skyUI
pageTop('无尽远行','',()=>{saveGame();transition(()=>{showPage('home')})})
g.save();g.translate(0,57);g.beginPath();g.rect(0,0,360,377);g.clip()
g.save();g.translate(180+(v.rattle||0)*15*sin(v.time*102),288);g.scale(.6*v.zoom,.6*v.zoom);g.translate(-354,-568);travelExposure(f);g.restore();cabinTint(v.sky)
if(v.portal){
const w=limit(1.17-Math.abs(v.portal-.7)*1.75,0,1)*185
for(const d of [-1,1]){
g.save();g.translate(d<0?360:0,0);g.scale(d,1)
rect(0,0,w,504,'#122238')
for(let j=-1;j<7;j++){
const y=84*j+v.portal*500%84
rect(0,y,w,8,'#34495c');rect(w-9,y,5,53,'#90ffe5')
}
g.restore()
}
}
g.restore()
travelDesk(v,p,h,k,match)
if(v.tab==='配置')tripConfig(v,p,k,match)
else if(v.tab)tripChoice(v)
drawAir(v)
}
const names=models.map(m=>m.name)
const paints=['#ff6849','#5af6ff','#ffc039','#c99aff','#e3eeff','#bbec59','#719dff']
const zonesLab=['弹射起步','连续弯道','跳台试验','车群追逐']
const labInfo=['下拉拉杆，三灯变绿松手 · 暂停可重试','入弯自动漂移，出弯自动喷射','连续七座跳台，试试落地再喷','跟车、超越，试试每台车的专属 666']
const lore=['海湾维修站把两台废旧涡轮装上了它。','港口清障车改装，车鼻藏着双液压臂。','为跨越红岩峡谷的碎石坡而生。','单前轮切开气流，双翼在夜色中展开。','两条独立履带，来自冰原工坊的清障车。','林间巡逻车的长行程悬挂保留至今。','蓝色进气道藏着飞行俱乐部的秘密。']
const features=['双推进器展开，直道加速最强。','自动追击并铲飞一辆车，空道也能加速。','越野悬挂展开，弯道提速，落地再喷。']
const allAccess=/(?:^|[?&])test=all(?:&|$)/.test(deviceIO.query||'')
let testCar=-1,testMateArm=1
const profileKey=allAccess?'zhitouche.review052.test':'zhitouche.review052.local',nav=$('nav')
let volatileSave=false,lastRace=null,notice='',noticeEnd=0
function profile(){
return {version:1,bins:freshBins(),arms:[0],levels:weapons.map(()=>1),copies:weapons.map(()=>0),arm:0,hunts:0,sound:true,owned:[0],plays:0,wins:0,passes:0,hits:0,ults:0,chain:0,best:0,uses:names.map(()=>0),history:[],bag:[]}
}
function checked(v){
const ok=n=>Number.isInteger(n)&&n>=0&&n<7, valid=n=>Number.isFinite(n)&&n>=0&&n<1e9
if(!v||v.version!==1||!Array.isArray(v.owned)||!v.owned.includes(0)||!v.owned.every(ok)||
!Array.isArray(v.bag)||!v.bag.every(ok)||!Array.isArray(v.uses)||v.uses.length!==7||!v.uses.every(valid)||
!['plays','wins','passes','hits','ults','chain','best'].every(k=>valid(v[k]))||!Array.isArray(v.history)||
!v.history.every(r=>ok(r.id)&&valid(r.time)&&valid(r.best)&&valid(r.rank)&&typeof r.track==='string'&&r.track.length<30))throw Error()
const arms=[...new Set([0,...(Array.isArray(v.arms)?v.arms:[]).filter(n=>Number.isInteger(n)&&n>=0&&n<weapons.length)])]
const levels=weapons.map((_,k)=>!arms.includes(k)?1:valid(v.levels?.[k])?limit(floor(v.levels[k]),1,6):valid(v.training?.[k])?min(6,1+floor(v.training[k])):1)
const copies=weapons.map((_,k)=>arms.includes(k)&&valid(v.copies?.[k])?floor(v.copies[k]):0)
const {training:legacy,...rest}=v
if(Array.isArray(rest.targets))for(const target of rest.targets)if(target?.epic){target.rank=1;delete target.epic}
return {...rest,bins:validBins(v.bins),medals:Array.isArray(v.medals)?[...new Set(v.medals.filter(i=>Number.isInteger(i)&&i>=0&&i<12).map(i=>i<9?i:3*(i-9)+1))]:[],levels,copies,arms,arm:onShelf(v.arm)&&arms.includes(v.arm)?v.arm:0,hunts:valid(v.hunts)?v.hunts:0,owned:[...new Set(v.owned)],history:v.history.slice(0,50)}
}
let book=profile()
try{const v=deviceIO.load(profileKey);if(v)book=checked(JSON.parse(v))}catch{volatileSave=true}
if(allAccess){
book.owned=names.map((_,i)=>i);book.arms=[...new Set([...liveGuns,...book.arms])]
if(!book.v5kit){book.levels=weapons.map(()=>1);book.copies=weapons.map(()=>5);book.v5kit=true}
book.sandbox=true
}
wallet();sound=book.sound!==false;$('waves').style.display=sound?'':'none'
function saveGame(){book.sound=sound;try{const data=JSON.stringify(book);deviceIO.save(profileKey,data);lastSavedJSON=data;volatileSave=false}catch{volatileSave=true}}
let lastSavedJSON=JSON.stringify(book)
function flushProgress(){
if(!volatileSave&&JSON.stringify(book)!==lastSavedJSON)saveGame()
}
deviceIO.on('pagehide',flushProgress)
deviceIO.on('visibilitychange',()=>{if(deviceIO.hidden())flushProgress()})
function notifyHub(str){notice=str;noticeEnd=uiTime+2.6}
function exportGame(){
deviceIO.download('骰子飞车-存档.json',JSON.stringify(book))
}
$('importFile').onchange=async e=>{
const f=e.target.files[0];e.target.value='';if(!f)return
try{
if(f.size>500000)throw Error()
const v=checked(JSON.parse(await f.text()))
if(!!v.sandbox!==allAccess)return notifyHub('测试与正式存档分开使用')
if(!await deviceIO.confirm('用这份存档替换本机记录？共 '+v.plays+' 场，已收藏 '+v.owned.length+' 辆。'))return
book=v;wallet();sound=book.sound!==false;$('waves').style.display=sound?'':'none'
saveGame();showPage('records');notifyHub('存档已载入')
}catch{notifyHub('无法读取，请选择骰子飞车存档')}
}
function clockText(t){return t?t.toFixed(2)+' s':'—'}
function recordRace(){
if(field.paid!=null)return
const times=field.hero.splits.map((v,i)=>v-(field.hero.splits[i-1]||0))
const best=mode==="chase"||!times.length?0:Math.min(...times),s=engine.state
lastRace={id:edition,rank:place(field.hero),track:field.track.name+" · "+(mode==="chase"?"淘汰赛":field.world.rule),time:field.hero.finished||field.elapsed,best}
book.plays++;book.uses[edition]++;book.wins+=Number(lastRace.rank===1)
book.passes+=passCount;book.hits+=field.hero.ramHits;book.ults+=s.mod.ultimates
book.chain=max(book.chain,s.best);if(best)book.best=book.best?min(book.best,best):best
book.history.unshift(lastRace);book.history.length=min(50,book.history.length)
fresh=!book.owned.includes(edition);if(fresh)book.owned.push(edition)
award(field)
}
function pick(list){return list[floor(gameRandom()*list.length)]}
function enterGrid(){
screenId='race';$('hubSound').hidden=true;nav.hidden=true;$('raceUI').hidden=false;$('guideBtn').hidden=true
kartIndex=edition%3;grid();if(sound)audio?.resume()
}
function quickRace(kind='solo',two=false){
mode=kind;localDuo=two;drawer=''
if(kind==='myth'){edition=mission?loadCars[0]:testCar>=0?testCar:pick(book.owned);trackIndex=1;skyChoice='夕照';enterGrid();return}
if(!book.bag.length)book.bag=names.map((_,i)=>i)
if(testCar>=0)edition=testCar
else {edition=pick(book.bag);book.bag.splice(book.bag.indexOf(edition),1)}
trackIndex=pick([0,1]);skyChoice=pick(['晴空','夕照','月夜','阵雨','雨夜'])
fresh=false;enterGrid()
}
function practiceStart(){
localDuo=false;mode='lab';edition=selected;skyChoice=['晴空','月夜','雨夜'][pitSky];trackIndex=course===2?1:0
enterGrid();if(course!==0)go()
}
function recyclePack(){
const h=field.hero
for(const o of field.cars.slice(1)){
if(o.launched||o.z||Math.abs(h.s-o.s)<660)continue
const lane=(o.id%4)-1
const s=h.s+430+o.id*102
if(field.cars.some(c=>c!==o&&Math.abs(c.s-s)<85&&Math.abs(c.l-lane*54)<52))continue
Object.assign(o,{s,prevS:s,l:lane*54,lane,v:280,trail:[],side:0})
}
}
$('special').onclick=()=>{if(mode==='lab'&&active&&!paused&&engine.state.mod.phase==='off'){unlock();engine.demo()}}
$('exitRace').onclick=()=>transition(()=>mode==='lab'&&testSkin>=0?returnSeries():showPage(mode==='lab'?'lab':mode==='myth'&&mission?'daily':'home'))
function systemKeys(){
const y=screenId==='race'?26:32
for(let i=0;i<2;i++){
const x=282+46*i,edge=i?(sound?'#8cf4ff':'#ff9271'):'#ffca57'
bevel(x-21,y-20,42,43,7,'#070e1b')
bevel(x-19,y-18,38,38,6,edge)
bevel(x-18,y-16,36,34,5,'#152237')
bevel(x-17,y-15,34,16,4,'#273e5a')
rect(x-11,y+15,22,2,'#080e1e')
if(!i){
for(let dx of [-9,3]){rect(x+dx,y-10,6,20,'#ffca49');rect(x+dx,y-10,6,9,'#fff3c5')}
}else{
rect(x-13,y-4,6,9,'#fff7db')
for(let j=0;j<7;j++)rect(x-8+j,y-4-j,1,9+2*j,'#fff7db')
if(sound){
for(let d of [-1,1])for(let j=0;j<3;j++){
rect(x+2+j,y+d*(4-2*j)-1,3,3,edge)
rect(x+7+j,y+d*(8-2*j)-1,3,3,edge)
}
rect(x+10,y-4,3,9,edge)
}else{seg(x-12,y+10,x+9,y-11,'#10182c',5);seg(x-11,y+11,x+10,y-10,'#ff614a',3)}
}
}
}
const toggleSound=$('sound').onclick
$('sound').onclick=()=>{toggleSound()
for(const id of ['sound','hubSound']){
$(id).setAttribute?.('aria-label',sound?'关闭声音':'打开声音')
$(id).setAttribute?.('aria-pressed',String(sound))
}
idleView=null;uiPrev=null;saveGame();if(sound)play(550,880,.09,.04)}
let selected=0,uiTime=0,uiPrev=null,scrollY0=0,scrollMax=0,scrollV=0,gesture=null,buttons=[],angleShow=2.35,velocity=0,showKit=false,form=0,formStart=0,garageY=0,frameUI=0
function showPage(id){
hubPaused=false
itemPicker=null;dossier=0;drawer='';localDuo=false;touches.clear();tapDust=[];clickFlash=null
if(screenId==='race'){
resetPedal();active=paused=ended=false;prev=null
if(gain)gain.gain.value=0;if(windGain)windGain.gain.value=0;if(rainGain)rainGain.gain.value=0
if(sound)audio?.resume()
}
$('overlay').hidden=true;screenId=id;$('hubSound').hidden=false;nav.hidden=false;$('raceUI').hidden=true;$('guideBtn').hidden=false;$('guide').hidden=true;nav.setAttribute?.('aria-label',({journey:'无尽远行',vault:'扭蛋大厅',wardrobe:'典藏库',friends:'好友名片',driver:'车手档案',medals:'追击纪念章',daily:'每日战备',capsule:'扭蛋机',home:'骰子飞车首页',garage:'收藏室',lab:'试车场',detail:'车辆详情',weapon:'武器详情',records:'战绩册'})[id])
if(id!=='weapon')fromPrize=false
if(id==='driver'||id==='friends')driverData()
if(id==='home'){testSkin=-1;testReturn=null;carFilter=-1;shelf=-1;compareWith=-1}
scrollY0=id==='garage'?garageY:0;scrollV=velocity=0;gesture=null;buttons=[];uiPrev=null
pairDemo=false;showKit=false;form=0;angleShow=2.35
upgradeFX=null;previewGun=false;rangeDemo=null;mission=null;turn=0
if(id==='garage'&&cabinet)scrollY0=galleryY
}
let transitioning=false
function transition(action){
if(transitioning)return
if(reduceMotion){action();return}
transitioning=true
const door=$('shutter')
door.className='closing';play(190,64,.2,.045,'square')
deviceIO.wait(()=>{
action()
door.className='opening';play(120,340,.18,.03,'square')
deviceIO.wait(()=>{door.className='';transitioning=false},220)
},220)
}
function bind(x,y,w,h,action,label){buttons.push({x,y,w,h,action,label})}
function hitHub(x,y){return buttons.find(b=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h)}
function rollTo(y){scrollY0=limit(y,0,scrollMax)}
nav.onpointerdown=e=>{
unlock()
if(gesture||transitioning||confirmTap)return
const [x,y]=xy(e)
gesture={x,y,X:x,Y:y,start:e.timeStamp,at:e.timeStamp,id:e.pointerId,turn:(screenId==='detail'||screenId==='wardrobe'||screenId==='weapon'&&!dossier)&&y>62&&y<370,moved:false,b:hitHub(x,y)}
if(screenId==='journey'){takeIdle(gesture,x,y);if(!gesture.tray&&!expedition.tab)grabCabin(gesture,x,y)}
if(gesture.b?.label==='拉杆'){crank.spring=null;crank.ramp=null;crank.want=crank.handle;crank.speed=0;gesture.machine=crank;unlock()}
scrollV=velocity=0;nav.setPointerCapture?.(e.pointerId)
}
nav.onpointermove=e=>{
const p=gesture;if(!p||p.id!==e.pointerId)return
const [x,y]=xy(e),dt=max(8,e.timeStamp-p.at)/1000
if(Math.hypot(x-p.x,y-p.y)>6)p.moved=true
if(p.cabin){
dragCabin(p,x,y,dt)
if(p.cabin==='pull'&&expedition.pullTarget>=.92)p.fullSince??=e.timeStamp
}
else if(p.tray)moveIdle(p,x,y,dt)
else if(screenId==='capsule'&&p.b?.label==='拉杆'){
if(p.moved)gripCrank(p,x,y,dt)
}else if(p.turn){angleShow+=(x-p.X)*.018;velocity=limit((x-p.X)*.018/dt,-7,7)}
else if(p.moved&&scrollMax){scrollV=limit((p.Y-y)/dt,-1300,1300);rollTo(scrollY0+p.Y-y)}
p.X=x;p.Y=y;p.at=e.timeStamp
}
nav.onpointerup=e=>{
const p=gesture;if(!p||p.id!==e.pointerId)return
gesture=null
if(e.timeStamp-p.at>100)velocity=scrollV=0
const [x,y]=xy(e)
if(p.cabin){if(p.cabin==='pull'&&y-p.y>6){dragCabin(p,x,y,.016);fireTray(expedition,p.fullSince==null?0:(e.timeStamp-p.fullSince)/1000)}else if(!p.moved)p.b?.action();return}
if(p.tray){const changed=x!==p.X||y!==p.Y;if(changed)moveIdle(p,x,y,max(8,e.timeStamp-p.at)/1000);releaseIdle(p,false,!changed&&e.timeStamp-p.at>110);return}
if(p.b?.label==='拉杆'){
if(Math.abs(y-p.y)>6||p.moved)gripCrank(p,x,y,max(8,e.timeStamp-p.at)/1000)
unwind(p,false);return
}
if(p.moved||Math.hypot(x-p.x,y-p.y)>7)return
if(!p.b&&screenId==='wardrobe'&&showcase===1&&x>32&&x<328&&y>80&&y<335){triggerRelic();return}
if(p.b?.compareId!=null&&e.timeStamp-p.start>=430){
compareWith=p.b.compareId;play(520,920,.12);buzz(9);return
}
if(p.b){
if(screenId==='journey'&&!expedition.tab&&p.b.y>435){p.b.action();return}
clickFlash={...p.b,page:screenId,drawer,at:uiTime}
unlock()
const back=p.b.label==='返回',primary=p.b.h>=50
play(back?481:primary?265:420,back?213:primary?662:672,.058,.026)
if(primary)play(114,69,.074,.04)
const page=screenId,sub=drawer
if(screenId==='records'||screenId==='driver'||screenId==='friends'||reduceMotion){p.b.action();return}
confirmTap=true
deviceIO.wait(()=>{
confirmTap=false
if(page===screenId&&drawer===sub)p.b.action()
},48)
}else if(screenId==='home'&&!drawer&&!hitHub(x,y)){
if(tapDust.length>=5)tapDust.shift()
tapDust.push({x,y,at:uiTime})
}
}
nav.onpointercancel=e=>{if(gesture&&e?.pointerId!=null&&gesture.id!==e.pointerId)return;if(gesture?.tray)releaseIdle(gesture,true);if(gesture?.b?.label==='拉杆')unwind(gesture,true);gesture=null;scrollV=velocity=0}
nav.onwheel=e=>{e.preventDefault();scrollV=0;rollTo(scrollY0+e.deltaY*.65)}
deviceIO.on('keydown',e=>{
if(screenId==='race'){if(e.key==='Escape'&&!paused&&!ended)suspend();else if(e.key==='Escape'&&paused)closeGuide();return}
if(hubPaused){if(e.key==='Escape')closeGuide();return}
if(e.key==='Escape'&&itemPicker&&$('guide').hidden){closePicker();return}
if(e.key==='Escape'&&dossier&&$('guide').hidden){dossier=0;return}
if(e.key==='Escape'&&drawer)return openBoard('')
if(e.key==='Escape'){$('guide').hidden?openGuide():closeGuide();return}
if(screenId==='detail'&&e.key.startsWith('Arrow'))angleShow+=(e.key==='ArrowLeft'?-.3:e.key==='ArrowRight'?.3:0)
if(e.key==='Enter'&&screenId==='home'&&!itemPicker){e.preventDefault();transition(quickRace)}
})
function captionAt(str,x,y,size=15,c='#fff5dc',align='center',weight=800){
if(fourLettering(str,x,y,size,align))return
g.font=weight+' '+size+'px "PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif'
g.textAlign=align;g.textBaseline='middle'
if(c!==inkUI&&c!=='#1c1c2d'){g.fillStyle='rgba(5,8,18,.55)';g.fillText(str,round(x),round(y)+1)}
if(typeof screenId!=='undefined'&&screenId!=='race'&&size<=16&&weight>=750){
const old=g.lineWidth,stroke=g.strokeStyle
g.lineWidth=.32;g.strokeStyle=c;g.strokeText(str,round(x),round(y));g.strokeStyle=stroke;g.lineWidth=old
}
g.fillStyle=c;g.fillText(str,round(x),round(y))
}
function titleAt(str,x,y,size=20,c1='#fff6d8',c2='#ffb128',align='center'){
if(fourLettering(str,x,y,size,align))return
g.save();g.translate(round(x),round(y))
g.font='900 '+size+'px "PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif'
g.textAlign=align;g.textBaseline='middle';g.lineJoin='miter';g.miterLimit=2
g.fillStyle='#0a0f20';g.fillText(str,3,3);g.fillText(str,2,2)
g.strokeStyle='#131a2e';g.lineWidth=max(3,size/5);g.strokeText(str,0,0)
const grad=g.createLinearGradient(0,-size/2,0,size/2)
grad.addColorStop(0,c1);grad.addColorStop(.5,c1);grad.addColorStop(.51,c2);grad.addColorStop(1,c2)
g.fillStyle=grad;g.fillText(str,0,0)
g.restore()
}
const goldUI='#ffcb43',skyUI='#7ee6ff',dimUI='#acbcd3',inkUI='#0b1121'
function pad(x,y,w,h,c='#263751',edge='#586884'){
const hot=c===goldUI
bevel(x-2,y-2,w+4,h+7,8,'#070c19')
bevel(x,y,w,h+2,6,edge)
bevel(x+1,y+2,w-2,h-2,5,c)
bevel(x+2,y+3,w-4,round(h*.42),4,hot?'#ffe37c':'#d6ecff0c')
rect(x+7,y+2,w-14,1,hot?'#fff5ca':'#e0eeff55')
rect(x+6,y+h-3,w-12,3,hot?'#ce681c':'#04081354')
if(h>66&&w>84){
for(const [rx,ry] of [[x+8,y+8],[x+w-8,y+8],[x+8,y+h-6],[x+w-8,y+h-6]])screw(rx,ry)
if(w>145)for(let j=0;j<4;j++)rect(x+w/2-15+j*8,y,5,3,edge)
}
}
function btn(x,y,w,h,text,action,on=false){
const activeColor=on?'#ffbe32':'#213652'
pad(x,y,w,h,on?goldUI:activeColor,on?'#fff0a4':'#6286a6')
const ink=on?'#1c1c2d':'#f5f5e9',mid=y+floor(h/2)
const size=min(h>50?20:16,h*.43,(w-16)/max(1,[...String(text)].length))
if(w>=110&&text.length*size<w-44){
for(let d of [-1,1]){
const a=d<0?x+10:x+w-15
for(let k=0;k<3;k++)rect(a,mid-8+k*6,5,3,on?'#bb6221':'#6691ad')
}
}else if(w>74)rect(x+5,mid-5,2,10,on?'#bd691a':skyUI)
captionAt(text,x+w/2,mid,size,ink,'center',900)
bind(x,y,w,h,action,text)
}
function arrowBtn(x,y,w,h,dir,action,label){
pad(x,y,w,h,'#2b3d5c','#6d84a5')
const cx=x+w/2,cy=y+h/2,s=min(w,h)*.30
for(let k=0;k<2;k++){
const ox=dir*(k*9-4)
shape([[cx+dir*s+ox,cy],[cx-dir*s*.55+ox,cy-s],[cx-dir*s*.55+ox,cy-s*.38],[cx+dir*s*.18+ox,cy],[cx-dir*s*.55+ox,cy+s*.38],[cx-dir*s*.55+ox,cy+s]],k?'#7ee6ff':'#ffcb43')
}
bind(x,y,w,h,action,label)
}
function wheelContact(id,x,y,scale,angle,jump=0){
const a=round((angle%(2*PI))*18)/18,co=cos(a),si=sin(a)
for(const [wx,wy] of (id===3?[[0,-29],[-21,19],[21,19]]:[[-19,-20],[19,-20],[-20,19],[20,19]])){
const dx=(wx*co-wy*si)*scale
const dy=.73*(wx*si+wy*co)*scale
ellipse(x+dx,y+dy,round(((wx===0?29:17)-6*jump)*scale/2.31),round(((wx===0?12:6)-2*jump)*scale/2.31),'rgba(4,6,16,'+(.55-.3*jump)+')')
}
}
function carPic(id,x,y,k,theta,level=0,locked=false,arm=0,bump=0,shadow=true){
const density=k>=1.5&&typeof screenId!=='undefined'&&['detail','garage','driver','lab'].includes(screenId)?2:1
const a=motorPool.sprite(id,theta%(2*PI),0,0,0,0,level,level>0,arm,bump,false,density)
g.save();g.imageSmoothingEnabled=false
if(shadow)ellipse(x,y+round(k*13),round(k*31),round(k*11),'#06091689')
if(locked){g.filter='grayscale(100%)';g.globalAlpha=.44}
k/=density;g.drawImage(a.surface,round(x-a.origin*k),round(y-a.origin*k),a.surface.width*k,a.surface.height*k)
g.restore()
}
let logoArt,shopArt
function paintLogo(){
const prevG=g,art=deviceIO.surface();art.width=310;art.height=112;g=context2D(art)
const strokes=[
[[7,0,2,5],[0,2,16,2],[2,5,12,2],[2,6,2,9],[12,6,2,9],[3,8,10,1],[3,10,10,1],[3,12,10,1],[0,14,16,2]],
[[1,0,5,1],[1,1,1,4],[5,1,1,4],[3,2,2,1],[3,3,1,1],[0,4,7,1],[0,5,1,2],[6,5,1,2],[1,6,5,1],[1,7,1,9],[5,7,1,9],[2,9,3,1],[2,12,3,1],[4,15,2,1],[8,0,6,2],[8,1,2,3],[12,1,2,4],[7,4,2,2],[13,4,3,2],[7,7,9,2],[8,9,2,1],[9,10,2,1],[10,11,3,2],[13,9,2,2],[12,10,2,2],[9,12,2,2],[7,14,3,2],[12,12,2,2],[13,14,3,2]],
[[5,0,2,3],[0,2,16,2],[4,4,2,2],[3,5,2,2],[2,6,2,2],[1,7,14,2],[8,5,2,11],[0,11,16,2]]
]
const word=[strokes[1],[[1,1,14,2],[12,3,2,1],[10,4,3,1],[8,5,3,1],[7,6,2,9],[0,8,16,2],[4,14,5,2]],[[0,1,10,2],[8,2,2,5],[9,7,2,4],[10,11,2,2],[11,13,2,1],[12,14,4,2],[14,12,2,2],[14,3,2,2],[12,4,3,2],[10,6,3,2],[12,8,2,2],[14,9,2,2]],strokes[2]]
for(const [rad,dy,col] of [[5,7,'#080c1d'],[3,6,'#873526'],[2,4,'#de6627'],[3,0,'#10162a'],[0,0,null]]){
for(let i=0;i<4;i++)for(const [x,y,w,h] of word[i])for(let j=y*4;j<(y+h)*4;j++){
const shade=i>=2?(j<9?'#fff4ac':j<36?'#ffdb54':j<56?'#ffa623':'#ff8420'):(j<36?'#fffbe9':j<53?'#e1ecfa':'#b7ddf6')
rect(9+73*i+4*x+floor((64-j)/5)-rad,9+j+dy-rad,w*4+2*rad,1+rad*2,col||shade)
}
}
for(let d of [-1,1])for(let n=0;n<3;n++)rect(d<0?10+n*9:229,88+5*n,68-9*n,3,n===0?'#fff3ca':'#ff9d33')
bevel(80,85,149,21,5,'#0a1325')
g.font='900 14px Arial';g.textAlign='center';g.fillStyle='#ffe8a4';g.fillText('D I C E   R A C E R',155,101)
g=prevG;return art
}
function shop(){
if(!shopArt){
const prevG=g,a=deviceIO.surface();a.width=360;a.height=720;g=context2D(a)
rect(0,0,360,720,'#101729')
for(const [y,c] of [[90,'#555484'],[144,'#a45978'],[178,'#e87863'],[208,'#ffad68'],[238,'#ffe491']])rect(0,y,360,310-y,c)
ellipse(260,228,35,35,'#ffefac')
for(let i=0;i<26;i++)rect(i*71%322,180+i*23%58,6+(i*29%41),i%3+1,'#ffdc9566')
for(let j=0;j<2;j++)for(let i=0;i<22;i++){
const x=i*17,h=8+(i*37+j*13)%39,y=265-h+j*14,c=j?'#493853':'#9c5360'
rect(x,y,18,70,c);rect(x+4,y-4,5,6,c)
if(i%4===1)rect(x+7,y-18,1,20,c)
for(let k=0;k<h/6;k++)for(let n=0;n<3;n++)if((k+i+n*7)%3===0)rect(x+2+n*5,y+4+6*k,3,2,j?'#ffba6b':'#ff9e66')
}
for(let j=0;j<4;j++)rect(0,276+j*6,360,3,'#1f2338')
rect(0,293,360,140,'#34405b')
for(let i=-8;i<=8;i++)seg(180+i*27,293,180+i*58,430,'#232e47')
for(let j of [295,307,326,354,393])rect(0,j,360,2,'#202940')
for(let i=0;i<10;i++){rect(0,16*i,360,14,i%2?'#25304b':'#212b44');rect(0,i*16,360,2,'#3b4560')}
for(let d=0;d<2;d++){
g.save();if(d){g.translate(360,0);g.scale(-1,1)}
rect(0,0,26,322,'#12182a');rect(26,0,10,290,'#323d55');rect(35,171,3,119,'#f79b59')
for(let j=0;j<5;j++)rect(2,180+j*18,19,8,'#262e44')
rect(12,177,5,66,'#ff8b3f');rect(13,179,3,60,'#ffe7a5')
for(let i=0;i<4;i++){rect(2+i*13,153,12,8,i%2?'#151b30':'#c5c6ba');rect(2+i*13,161,12,8,i%2?'#c5c6ba':'#151b30')}
rect(0,263,57,61,inkUI);rect(0,264,54,4,'#ffa974');rect(0,269,53,51,d?'#306085':'#b1433e')
for(let j=0;j<5;j++){rect(2,272+j*9,46,2,inkUI);rect(10,272+j*9,29,1,'#b2bfd0')}
for(let i=0;i<3;i++){rect(24+i*8,250-i*2,6,13+i*2,i===0?'#677d9a':inkUI);rect(25+i*8,248-i*2,4,3,'#ffc16d')}
g.restore()
}
for(let i=0;i<5;i++)rect(0,414+i*3,360,3,['#596280','#3d4764','#27334c','#1a253e','#101729'][i])
for(let j=0;j<50;j++)rect(0,435+j*6,360,1,'#1a2236')
g=prevG;shopArt=a
}
g.drawImage(shopArt,0,0)
}
function turntable(y,t){
for(const d of [-1,1]){
const x=180+d*145
rect(x,y-103,2,112,'#3a5876')
for(let j=0;j<15;j++)rect(x-(d>0?0:5),y-98+7*j,j%3===0?8:4,2,j%3===0?'#ffa848':'#5b7893')
}
for(const [v,w,h,c] of [[12,148,63,'#0c1021'],[7,145,62,'#424963'],[3,145,61,'#77809a'],[0,143,60,'#182137'],[0,135,56,'#414c65'],[0,132,53,'#242e45'],[0,105,43,'#353f56']])ellipse(180,y+v,w,round(w*.73),c)
for(let i=0;i<32;i++){
const a=i*PI/16+t
rect(177+139*cos(a),y+101*sin(a),6,2,i%4?'#8892a5':goldUI)
}
for(let i=-2;i<=2;i++)rect(174+i*16,y+107,11,3,skyUI)
}
function miniDice(x,y,n){
bevel(x-12,y-11,24,25,4,inkUI);bevel(x-10,y-10,20,21,3,'#98accc');bevel(x-10,y-10,20,18,3,'#fff9dd')
for(let i=0;i<6;i++)if(i<4||n===6)rect(x+(i%2?3:-6),y+([-7,-7,3,3,-2,-2][i]),3,3,inkUI)
}
function icon(id,x,y){
g.save();g.translate(x,y)
if(id===0){
for(let k=0;k<10;k++)rect(-5-2*k,-20+2*k,10+k*4,2,k<2?'#ffe7a6':'#fb9853')
rect(-22,-1,44,19,'#d4573c');rect(-17,-3,34,22,inkUI)
for(let j=0;j<3;j++)rect(-15,-2+j*4,30,3,'#a9bfd2')
bevel(-13,7,26,10,2,'#fb6545');rect(-9,5,18,5,'#9ee4ff')
for(let d of [-1,1]){rect(d*9-2,11,4,3,'#ffed91');rect(d*9-3,16,6,4,inkUI)}
}else if(id===1){
ellipse(0,0,22,22,'#8ba9c6');ellipse(0,0,19,19,'#17263b')
for(let j=0;j<11;j++){const t=2.5+j*.44;seg(12*cos(t),12*sin(t),16*cos(t),16*sin(t),j<8?skyUI:'#ff674b',2)}
seg(0,1,12,-10,'#ff674b',3);ellipse(1,1,4,4,'#fdf6c4');rect(-8,11,16,3,skyUI)
}else{
for(let d of [-1,1]){ellipse(d*13,-9,9,9,goldUI);ellipse(d*13,-10,6,5,'#273858')}
for(let j=0;j<22;j++){let r=14-floor(j*j*.023);rect(-r,j-19,r*2,1,j<3?'#fff1ad':'#ffba2e')}
rect(-3,1,6,11,goldUI);rect(-10,11,20,4,goldUI);rect(-14,15,28,5,inkUI);rect(-6,16,12,2,'#f9a936')
rect(-9,-13,3,9,'#fff2b9');rect(9,-15,3,8,'#dc7627')
}
g.restore()
}
let attract=null,attractAge=0,attractMap=0,attractBurst=0
const attractCanvas=deviceIO.surface()
attractCanvas.width=360;attractCanvas.height=474
function newAttract(){
const [theme,sky]=maps[attractMap%maps.length];attractMap++
attract=createCircuit({theme,sky,events:true,seed:floor(cosmeticRandom()*4294967296),laps:Infinity})
attract.throttle(true)
for(const o of attract.cars.slice(1))o.cruise=292+(o.cruise-295)*.4
attractAge=0;attractBurst=2
for(let i=0;i<150;i++)stepAttract(1/30)
}
function stepAttract(dt){
attractAge+=dt;attractBurst-=dt
if(attractBurst<=0){
attractBurst=1.8+cosmeticRandom()*2.2
const c=attract.cars[floor(cosmeticRandom()*7)]
if(c.id){c.burst=1.3;c.power=.85}else attract.boost(.95,1.5)
}
attract.throttle(attract.rank>2)
attract.advance(dt)
const h=attract.hero
for(const o of attract.cars.slice(1)){
const gap=o.s-h.s
if(Math.abs(gap)<=360)continue
let s=h.s+(gap>0?-238-o.id*22:242+o.id*22)
while(attract.cars.some(c=>c!==o&&Math.abs(c.s-s)<85&&Math.abs(c.l-o.l)<52))s+=95*(gap>0?-1:1)
Object.assign(o,{s,prevS:s,v:h.v+(gap>0?28:-6),trail:[]})
o.lane=limit(round(o.l/54),attract.track.sand?-2:-1,2)
}
if(attractAge>55)newAttract()
}
function drawAttract(dt){
if(!attract)newAttract()
if(dt&&!reduceMotion)stepAttract(min(dt,.05))
const main=g
g=context2D(attractCanvas);g.imageSmoothingEnabled=false
coast.draw(attract,1,false)
g=main;g.imageSmoothingEnabled=false
rect(0,0,360,720,'#0d1526')
const scale=550/474
g.drawImage(attractCanvas,round((360-360*scale)/2),0,round(360*scale),550)
let grad=g.createLinearGradient(0,0,0,210)
grad.addColorStop(0,'rgba(8,12,26,.78)');grad.addColorStop(1,'rgba(8,12,26,0)')
g.fillStyle=grad;g.fillRect(0,0,360,210)
grad=g.createLinearGradient(0,364,0,563)
grad.addColorStop(0,'rgba(8,12,26,0)');grad.addColorStop(.45,'rgba(8,12,26,.42)');grad.addColorStop(1,'rgba(8,12,26,1)')
g.fillStyle=grad;g.fillRect(0,364,360,356)
}
let idleView=null
let clickFlash=null,tapDust=[],confirmTap=false
function hubFeedback(){
const b=gesture&&!gesture.moved?gesture.b:null
const flash=clickFlash&&uiTime-clickFlash.at<.19&&clickFlash.page===screenId&&clickFlash.drawer===drawer?clickFlash:null
const target=screenId==='journey'&&!expedition.tab&&(b||flash)?.y>435?null:b||flash
if(target&&!target.ritual&&target.label!=="拉杆"&&target.w>0&&target.h>0){
const {x,y,w,h}=target,age=b?0:(uiTime-flash.at)/.19
g.save();g.globalAlpha=1-age
bevel(x,y,w,h,min(7,h/3),b?'#080f234a':'#fff2be35')
rect(x+6,y+2,w-12,3,b?'#070e1b':'#fff9d8')
for(let d of [-1,1]){
const u=d>0?x+w-5:x+2
rect(u,y+7,3,h-14,'#ffdf90')
rect(u-(d>0?10:0),y+h-5,13,3,'#fff8da')
}
g.restore()
}
if(screenId!=='home'||drawer){tapDust=[];return}
tapDust=tapDust.filter(p=>uiTime-p.at<.245)
for(const {x,y,at} of tapDust){
const a=(uiTime-at)/.245,r=reduceMotion?6:4+10*(1-(1-a)**3)
g.save();g.globalAlpha=.76*(1-a)
for(let d of [-1,1]){
rect(x+d*r-1,y-1,3,2,'#ffedc2');rect(x-1,y+d*r-1,2,3,'#fff5de')
}
if(a<.35)rect(x-1,y-1,3,3,'#fff9ed')
g.restore()
}
}
function homeUI(t,dt){
drawAttract(dt)
if(!logoArt)logoArt=paintLogo()
g.drawImage(logoArt,25,54)
bind(301,6,55,46,()=>$('sound').onclick(),'声音')
if(drawer){modeBoard(t);return}
driverEntry()
modeCard(18,0,t);modeCard(186,1,t)
g.save();g.translate(0,72)
pad(18,477,324,72,'#142b3f','#76dcca')
g.save();g.beginPath();g.rect(23,482,130,61);g.clip()
const sky=g.createLinearGradient(0,482,0,517)
sky.addColorStop(0,'#bd5652');sky.addColorStop(.5,'#ff9960');sky.addColorStop(1,'#ffdf91')
rect(23,482,130,61,sky)
ellipse(87,495,9,9,'#fff2b0')
for(const [x,y,w] of [[33,488,17],[44,486,12],[115,493,21],[127,491,9],[67,501,10]])rect(x,y,w,1,'#ffd69f')
shape([[23,489],[38,491],[52,502],[58,500],[74,509],[105,509],[117,499],[123,501],[146,486],[153,488],[153,516],[23,516]],'#985569')
rect(23,509,130,34,'#387887')
for(let j=0;j<5;j++)rect(74+j,509+j*2,26-2*j,1,'#ffbb75')
shape([[23,496],[39,502],[54,511],[69,515],[23,521]],'#243856')
shape([[153,494],[135,501],[128,508],[108,513],[153,522]],'#263752')
shape([[82,511],[92,511],[153,543],[23,543]],'#f1ac59')
shape([[83,511],[91,511],[145,543],[31,543]],'#252f47')
const clock=reduceMotion?0:t
for(let j=0;j<6;j++){
const k=((j+clock*4)%6)/6,z=k*k
for(let d of [-1,1])seg(87+d*(3+z*40),511+z*32,87+d*(3+z*40+5*k),511+z*32+4*k,'#fff2c6',1+k)
}
const cx=87+sin(clock*1.5)*2
if(book.paintKit>=0)fleetPic(book.paintKit,cx,524,.49,0,0)
else carPic(book.trip?.car??book.owned[0]??0,cx,527,.49,0)
g.restore()
captionAt('无尽远行',166,501,20,ivoryMenu,'left')
captionAt(book.trip?(book.trip.meters/1000).toFixed(1)+' km  ·  继续':'自动驾驶  ·  离线收益',166,527,13,'#92f2db','left')
for(let j=0;j<2;j++){const x=306+j*10;shape([[x,503],[x+6,503],[x+13,513],[x+6,523],[x,523],[x+7,513]],'#ffca66')}
bind(18,549,324,72,()=>transition(startTrip),'无尽远行')
g.restore()
const labels=['收藏室','扭蛋大厅','试车场','战绩册']
for(let j=0;j<4;j++){
const x=24+78*j
if(j)rect(x,641,1,16,'#4a5f76')
captionAt(labels[j],x+39,649,15,'#e2ecf5')
bind(x,627,78,44,()=>transition(()=>{garageY=0;cabinet=0;if(j===1){poolTab=1;vault()}else showPage(['garage','','lab','records'][j])}),labels[j])
}
if(volatileSave)captionAt('当前为临时存档，请到战绩册导出',180,688,12,'#ffba95')
else{
const funds=[book.coins,book.tokens,book.limitedTokens],names=['金币','扭蛋币','限定币']
rect(0,680,360,20,'#142238')
rect(0,680,360,1,'#30465c')
funds.forEach((n,i)=>{
const x=120*i,val=String(n),size=min(13,89/val.length)
if(i)rect(x,685,1,11,'#425672')
const center=x+60,offset=min(30,val.length*size*.32)
captionAt(names[i],center-offset-4,690,11,'#b5c9de')
captionAt(val,center+names[i].length*5.5+4,690,size,['#ffda88','#87ffe0','#ffe9b5'][i])
})
}
}
function pageTop(label,note,back=null){
rect(0,0,360,720,'#101a2e')
for(let i=-720;i<360;i+=32)shape([[i,720],[i+720,0],[i+721,0],[i+1,720]],'#192941')
for(let d of [0,1]){
const x=d?354:0
rect(x,68,6,652,'#0a1020')
for(let j=0;j<13;j++)rect(x+2,83+j*52,2,29,'#344a60')
}
rect(0,0,360,62,'#1d3049');rect(0,4,360,2,'#425670')
shape([[76,5],[261,5],[244,60],[76,60]],'#17273d')
rect(0,60,360,9,'#080f1c')
btn(15,17,58,34,'返回',back||(()=>transition(()=>showPage(screenId==='detail'||screenId==='weapon'?'garage':'home'))))
const font='px "PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif'
let h=label.length>=4?20:24,n=13
for(;;){
g.font='900 '+h+font;const span=g.measureText(label).width
g.font='800 '+n+font
if(span+g.measureText(note).width<=160)break
if(h>17)h--;else if(n>11)n--;else break
}
const tone=screenId==='wardrobe'?tierShade(showcase?5:fleetGrade(focusItem)):['vault','capsule'].includes(screenId)?tabColors[poolTab]:goldUI
if(note==='限定'){
shape([[76,6],[263,6],[256,59],[76,59]],'#101014')
giltLine(77,6,182,uiTime,2);giltLine(77,58,179,uiTime,2)
}
titleAt(label,86,35,h,'#ffffff',tone,'left')
if(note==='限定')limitedBadge(185,21,69,27,true,15)
else captionAt(note,254,35,n,tone,'right')
rect(12,63,336,2,'#516882')
for(let j=0;j<9;j++)shape([[14+j*9,61],[20+j*9,61],[16+j*9,68],[10+j*9,68]],goldUI)
flagBand(292,61,14,2,4,'#c4d6e7')
}
function listArea(y,maxY){
scrollMax=max(0,maxY)
rollTo(scrollY0)
if(scrollMax){
rect(353,y,2,693-y,'#344461')
rect(353,y+(568-y)*scrollY0/scrollMax,2,125,goldUI)
}
g.save();g.beginPath();g.rect(0,y,350,700-y);g.clip()
}
function radar(kit){
const v=[[1,.89,.62,.68,.46],[.73,.75,.61,.95,1],[.78,.78,1,.91,.56]][kit]
const pointAt=(i,d)=>[100+sin(i*PI*.4)*d,480-cos(i*PI*.4)*d]
for(let j=1;j<=4;j++)for(let i=0;i<5;i++){
seg(...pointAt(i,14*j),...pointAt(i+1,14*j),'#58708a')
if(j===1)seg(...pointAt(i,0),...pointAt(i,56),'#465e7e')
}
const p=v.map((n,i)=>pointAt(i,n*56))
shape(p,'#48cce46b')
for(let i=0;i<5;i++){
seg(...p[i],...p[(i+1)%5],skyUI,2);rect(p[i][0]-2,p[i][1]-2,5,5,goldUI)
captionAt(['极速','加速','过弯','稳定','对抗'][i],...pointAt(i,75),12)
}
}
function detailUI(t){
const k=selected%3,kit=models[selected],arm=min(1,form*2),age=t-formStart
pageTop(names[selected],'普通  /  0'+(selected+1)+'    /    '+['竞速','冲撞','越野'][k])
turntable(216,angleShow)
const jump=showKit&&age>.53&&age<1.45?sin((age-.53)*PI/.92):0
wheelContact(selected,180,216,2.31,angleShow,jump)
carPic(selected,180,216,2.31,angleShow,round(7*form),false,arm,jump,false)
handleSpin(t)
pad(15,379,330,191,'#1e2c44','#3e5470')
radar(k)
captionAt('666  /  '+kit.part,193,409,15,skyUI,'left')
const lines=[['双涡轮同时开启','直道额外加速'],['自动追击，铲飞一车','无人时获得强推进'],['弯道额外加速','落地再喷射']][k]
lines.forEach((l,i)=>captionAt(l,193,444+i*24,14,'#fff5de','left'))
captionAt('出赛   '+book.uses[selected]+' 次',193,520,13,goldUI,'left')
captionAt(lore[selected],180,597,14,dimUI)
btn(15,628,162,58,showKit?'恢复原型':'666 变形',()=>{showKit=!showKit;formStart=t;play(120,showKit?670:70,.3,.08)},true)
btn(188,628,157,58,'去试车',()=>transition(()=>{course=3;showPage('lab')}))
}
function recordUI(){
pageTop('战绩册',book.plays+' 场竞速 · '+book.hunts+' 次讨伐')
const fav=names[book.uses.indexOf(max(...book.uses))]
const stats=[['冠军',book.wins],['最快圈',clockText(book.best)],['累计超车',book.passes],['铲飞',book.hits],['最高连击','×'+book.chain],['常用车',book.plays?fav:'—']]
stats.forEach(([k,v],i)=>{
const x=16+i%3*112,y=86+floor(i/3)*87
pad(x,y,103,74);rect(x+22,y+31,59,1,'#54708e');rect(x+34,y,35,3,i%2?skyUI:goldUI);captionAt(k,x+51,y+19,12,dimUI);titleAt(String(v),x+51,y+49,21,'#ffffff',i===0?'#ff9a1f':'#9fc6e8')
})
if(allAccess)captionAt('测试记录独立保存，不计入正式战绩',180,288,15,goldUI)
else{
btn(16,268,159,42,'导出存档',exportGame)
btn(185,268,159,42,'导入存档',()=>$('importFile').click())
}
captionAt(volatileSave?'当前无法自动保存，请及时导出':'本机记录 · 最近 50 场',18,345,13,volatileSave?goldUI:dimUI,'left')
btn(235,323,108,36,'纪念章',()=>transition(()=>showPage('medals')))
listArea(368,book.history.length*68-326)
if(!book.history.length){
icon(2,180,447);captionAt('第一面方格旗等你冲过',180,497,18)
btn(76,540,208,56,'开始比赛',()=>transition(quickRace),true)
}
book.history.forEach((r,i)=>{
const y=372+68*i-round(scrollY0)
if(y<305||y>700)return
pad(16,y,328,57);titleAt('#'+r.rank,44,y+29,22,'#ffffff',r.rank===1?'#ff9a1f':'#5e748e')
captionAt(names[r.id],78,y+17,15,paints[r.id],'left')
captionAt(r.track,78,y+40,12,dimUI,'left')
captionAt(clockText(r.time),328,y+28,18,'#fff5dc','right')
})
g.restore()
}
const liveResolution={home:{scale:2,n:0,miss:0},journey:{scale:2,n:0,miss:0}}
function sceneScale(dt){
const b=liveResolution[screenId]
if(!b)return screenId==='capsule'?2:3
if(dt>0&&dt<.069){
b.n++;if(dt>.023)b.miss++
if(b.n>=90&&!gesture&&!expedition?.box?.multi){
if(b.miss>b.n*.2)b.scale=max(1,b.scale-.5)
b.miss=b.n=0
}
}
return b.scale
}
function drawHub(t){
const capsulePage=screenId==='capsule'
const dt=uiPrev===null?0:limit((t-uiPrev)/1000,0,capsulePage&&lootTime>=0?.36:.07)
if((screenId==='journey'||screenId==='home')&&uiPrev!==null&&dt<.012)return
if(screenId!=='journey'&&screenId!=='home'&&dt<.031&&uiPrev!==null&&!gesture)return
const entering=uiPrev===null
uiPrev=t;uiTime+=dt
const idle=(itemPicker||screenId==='driver'||screenId==='garage'||screenId==='weapon'&&dossier)&&!entering&&!gesture&&
!confirmTap&&!transitioning&&Math.abs(scrollV)<.01&&uiTime>=noticeEnd&&
(!clickFlash||uiTime-clickFlash.at>.22)&&cv.width===1080&&cv.height===2160
const token=idle&&screenId==='garage'&&!reduceMotion&&(cabinet?shelf===5||shelf===-1:carFilter===5||carFilter===-1)?[cabinet,carFilter,shelf,compareWith,round(scrollY0),floor(uiTime*9)].join('/') :idle&&itemPicker?['picker',itemPicker.kind,itemPicker.page,itemPicker.tier,itemPicker.value].join('/'):idle&&screenId==='driver'?['pit',shopLight(reduceMotion?0:uiTime),book.driver.nick,book.driver.no,book.driver.name,book.driver.car,...book.driver.guns].join('/'):idle?[screenId,dossier,cabinet,carFilter,shelf,armView,compareWith,round(scrollY0)].join('/'):null
if(token&&idleView===token)return
idleView=token;buttons=[]
const scale=sceneScale(dt)
if(cv.width!==360*scale){cv.width=360*scale;cv.height=720*scale}
g=context2D(cv);g.setTransform(scale,0,0,scale,0,0);g.imageSmoothingEnabled=false
if(!gesture){
angleShow+=velocity*dt;velocity*=Math.exp(-6*dt)
rollTo(scrollY0+scrollV*dt);scrollV*=Math.exp(-7*dt)
}
if(!['garage','records'].includes(screenId))scrollMax=0
const formPrev=form
form=limit(form+dt*(screenId==='wardrobe'&&!showcase&&focusItem>=16?(showKit?1.06:-1.95):(showKit?1.9:-2.4)),0,1)
if(screenId==='wardrobe'&&focusItem>=16&&!showcase){
if(formPrev<.21&&form>=.21){airFx(310,1700,.21,.052);play(276,85,.105,.048,'square')}
if(formPrev<.63&&form>=.63){play(155,60,.12,.053);airFx(1550,270,.23,.055)}
if(formPrev<1&&form===1){play(960,339,.09,.04);buzz(10)}
}
const time=reduceMotion?0:uiTime
if(itemPicker){paintPicker();hubFeedback();systemKeys();return}
if(screenId==='journey'){fastTrip=true;try{journeyUI(dt)}finally{fastTrip=false}}
if(screenId==='home')homeUI(time,dt)
if(screenId==='vault')vaultUI(time)
if(screenId==='wardrobe')wardrobeUI(time)
if(screenId==='driver')driverPage(time)
if(screenId==='friends')friendPage()
if(screenId==='garage')cabinetList()
if(screenId==='weapon')weaponDetail(time)
if(screenId==='detail')detailUI(uiTime)
if(screenId==='lab')pit(time)
if(screenId==='daily')briefing(time)
if(screenId==='capsule')dispenser(time,dt)
if(screenId==='records')recordUI()
if(screenId==='medals')medalRack()
hubFeedback();systemKeys()
if(noticeEnd>uiTime&&!dossier){const y=screenId==='friends'?633:632;pad(15,y,330,46,inkUI);captionAt(notice,180,y+23,14,goldUI)}
}
grid()
if(testing)enterGrid()
else if(allAccess&&/[?&]view=(gold|mythic)(?:&|$)/.test(deviceIO.query)){
openDaily();reveal=0;openMachine({r:2,sample:true,demo:deviceIO.query.includes('view=mythic')?4:3},/[?&]count=5(?:&|$)/.test(deviceIO.query)?5:1)
}
else if(allAccess&&/[?&]view=staff(?:&|$)/.test(deviceIO.query)){
cabinet=1;armView=18;showPage('weapon');previewGun=true
}
else if(allAccess&&/[?&]view=machine(?:&|$)/.test(deviceIO.query)){
openDaily();reveal=0;openMachine({r:2,sample:true})
}
else if(allAccess&&/[?&]view=(?:fire|orbit)(?:&|$)/.test(deviceIO.query)){
cabinet=1;armView=13;showPage('weapon');previewGun=true
}
else if(allAccess&&/[?&]view=lore(?:&|$)/.test(deviceIO.query)){
cabinet=1;armView=18;showPage('weapon');dossier=1
}
else if(allAccess&&/[?&]view=driver(?:&|$)/.test(deviceIO.query))showPage('driver')
else if(allAccess&&/[?&]view=weapons(?:&|$)/.test(deviceIO.query)){cabinet=1;showPage('garage')}
else if(allAccess&&/[?&]view=boss(?:&|$)/.test(deviceIO.query)){
openDaily()
const v=book.targets[0]
if(v.id!==1){v.id=1;v.won=false}
v.rank=deviceIO.query.includes('fastBoss')?2:0;reveal=0
}
else showPage('home')
if(checkFrame){
sound=false;book.firstHazard=true
const hunt=checkFrame==='boss'
mode=hunt?'myth':'solo';localDuo=hunt;edition=0;trackIndex=checkFrame==='moon'||hunt?1:0
skyChoice=({moon:'月夜',rain:'雨夜',day:'晴空',boss:'夕照'})[checkFrame]
enterGrid();go();field.throttle(true)
if(hunt)field.cars[1].gas=true
for(let i=0;i<540;i++){now+=1/tickRate;simulate()}
prev=null;render(3000)
const back=$('checkBack')
back.hidden=false;back.textContent='画面对照  /  返回游戏'
back.onclick=()=>deviceIO.home?.()
$('raceUI').style.pointerEvents='none'
}else deviceIO.frame(render)
})()