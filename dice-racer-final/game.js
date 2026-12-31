(()=>{
const songBank={"adventure": "adventure.mp3", "bull1": "bull1.mp3", "bull1Drums": "bull1Drums.mp3", "bull2": "bull2.mp3", "bull2Drums": "bull2Drums.mp3", "coast": "coast.mp3", "coastDrums": "coastDrums.mp3", "desert": "desert.mp3", "desertDrums": "desertDrums.mp3", "garage": "garage.mp3", "hound1": "hound1.mp3", "hound1Drums": "hound1Drums.mp3", "hound2": "hound2.mp3", "hound2Drums": "hound2Drums.mp3", "lose": "lose.mp3", "machine": "machine.mp3", "menu": "menu-sunrise.mp3", "prep": "prep.mp3", "snake1": "snake1.mp3", "snake1Drums": "snake1Drums.mp3", "snake2": "snake2.mp3", "snake2Drums": "snake2Drums.mp3", "win": "win.mp3", "azure": "azure.mp3", "frost": "frost.mp3", "ember": "ember.mp3", "abyss": "abyss.mp3"};
function webHost(){
return {
node:id=>document.getElementById(id),surface:()=>document.createElement('canvas'),
home:()=>{location.reload()},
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
const uiDensity=(globalThis.devicePixelRatio||3)>2?3:2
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
const jadeDice={tones:['#064244','#00726b','#079b89','#16bea2','#a1ffe1'],pip:'#ffe58d',edge:'#093936',flash:'#098977'}
function dragonDice(team){
if(fastTrip||screenId!=='race')return false
const c=team==null?field.hero:field.cars[team]
return c?.paintKit===16&&(c.morph>0||c.mod?.ultimate&&c.mod.phase!=='off')
}
function face(b,k,i,n,team=null){
const dye=b.ghost?null:dragonDice(team)?jadeDice:twinLivery[team]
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
if(dye===jadeDice){
const edge=oct(.49,.065)
g.beginPath();for(const [x,y] of edge)g.lineTo(x,y);g.closePath()
g.strokeStyle=reduceMotion?'#a1ffe1':sin(now*7+i+k)>.55?'#fff4b6':'#83ffe3';g.lineWidth=1.15;g.stroke()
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
if((a.c.four?.k===1&&a.c.four.used&&a.c.z>0)||(b.c.four?.k===1&&b.c.four.used&&b.c.z>0))continue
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
sides((b,f)=>{
const spread=[3,8,6,4,2][k],height=[8,5,11,6,13][k]
const x=19+spread*E,z=21+E*height
f(K,[10,1,14],[17,-7,16],[x+2,24,z],[x-4,30,z-1])
f(A,[11,1,16],[17,-6,18],[x,23,z+2],[x-5,31,z])
f(C,[13,4,18],[16,1,20],[x-1,22,z+3],[x-5,27,z+1])
for(let j=0;j<3;j++){
b(14+j,12+4*j,19+E*height*.6+j,7,2,2,j===1?W:B,K)
b(16,-23+j*4,14,6,2,1,j===0?W:C,K)
}
b(x-3,24,z-1,4,11+E*5,3,S,K);b(x-3,25,z+2,2,11+E*4,1,C)
if(k===1||k===4)b(8,25,z-6,3,15,6,A,K)
})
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
const x=24+5*E-4*j,z=29+7*E+j*2,y=30+j*7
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
let x=21+6*E,z=20+6*E
p(B,D,4,[14,5,15],[20,-7,16],[x,-17,z],[x-3,9,z-2])
p(A,N,2,[19,-7,18],[x,-17,z],[x+2,11,z+3],[x-6,23,z])
f(G,[x,-17,z+1],[x+3,12,z+4],[x-1,15,z+3])
for(let j=0;j<4;j++){
const u=-9+5*j
f(j%2?N:B,[x-6,u+3,z],[x,u,z+2],[x+1,u+4,z+3],[x-6,u+7,z+1])
f(j===1?G:H,[x-6,u+3,z+1],[x,u,z+3],[x,u+1,z+3])
}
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
function draw(sprite,skin,x,y,z,a,t,power,c=null,pitch=0,masked=false){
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
if(!masked)for(const [P,c,r] of lights){
const i=round(P[0]),j=round(P[1])
if(!px[i+n*j])continue
const X=x+(P[0]-o)*z/d,Y=y+(P[1]-o)*z/d
lamp(X,Y,3.15*r*z,3*r*z,c,.66)
}
if(!masked&&(k===0||k===2))for(const [point,col,r] of lights){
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
if(back?.base)return showPage('detail')
wardrobe(i,false,back?.inspectFrom||'garage')
}
const maskedLayers=new Map()
function lockedPreview(left,top,w,h,draw,cx=left+w/2,cy=top+h/2,large=false,limited=true){
const dst=g,key=w+'x'+h
let layer=maskedLayers.get(key)
if(!layer){
const s=deviceIO.surface();s.width=w*2;s.height=h*2
layer={s,ctx:context2D(s)};maskedLayers.set(key,layer)
}
const {s,ctx}=layer
ctx.save()
try{
ctx.clearRect(0,0,s.width,s.height);ctx.imageSmoothingEnabled=false
ctx.scale(2,2);ctx.translate(-left,-top)
g=ctx;draw()
}finally{g=dst;ctx.restore()}
const x=cx-w/2,y=cy-h/2,r=large?1:.5
if(!limited){
ctx.save();ctx.globalCompositeOperation='source-atop'
ctx.fillStyle='rgba(135,145,157,0.34)';ctx.fillRect(0,0,s.width,s.height);ctx.restore()
dst.drawImage(s,x,y,w,h);return
}
ctx.save();ctx.globalCompositeOperation='source-in'
ctx.fillStyle=large?'#8c9fb0':'#7b8999';ctx.fillRect(0,0,s.width,s.height)
dst.drawImage(s,x-r,y-r,w,h);dst.drawImage(s,x+r,y+r,w,h)
ctx.fillStyle='#030508';ctx.fillRect(0,0,s.width,s.height);ctx.restore()
dst.drawImage(s,x,y,w,h)
}
function collectionLock(x,y,size=16,ink='#a1b2c7',cut='#142235'){
g.save();g.translate(x,y);g.scale(size/16,size/16)
bevel(-5,-8,10,12,4,ink);bevel(-3,-6,6,8,2,cut)
bevel(-7,-2,14,10,1.5,ink)
rect(-1,1,3,3,cut);rect(0,4,1,2,cut)
g.restore()
}
function modelStage(i,gun,y,a,t,level=0,ritualView=false,locked=false){
if(!ritualView){
if(screenId==='capsule'&&a===2.32)panelStamp(prize,'turntableStamp',y,24,y-122,312,245,()=>turntable(y,a))
else turntable(y,a)
}
if(!ritualView&&(gun||i>=16)){
beastRig.stage(180,y,gun?i:i-16,t,level,true)
for(let j=0;j<64;j++){
const b=j*PI/32
const c=j%8===0?'#ffe3a1':j%2?'#806333':'#c6a064'
rect(177+126*cos(b),y+92*sin(b),6,2,c)
}
}
if(gun){
if(locked){
lockedPreview(6,70,348,274,()=>weaponRig.display(i+36,180,y-19,a,0,true),180,207,true)
collectionLock(180,199,23,'#d5dce3','#090d14')
return
}
const phase=t*[1.99,2.62,2.29,1.63][i]+i*.72
const lift=reduceMotion?0:[9,6,10,6.5][i]*sin(phase)+1.25*sin(phase*2+.27)
const sway=reduceMotion?0:[4,2.5,3,1.6][i]*cos(phase)
const bank=reduceMotion?0:[.063,.043,.082,.029][i]*sin(phase+.92)
g.save()
if(!ritualView&&screenId==='wardrobe'){g.beginPath();g.rect(5,70,350,268);g.clip()}
g.translate(180+sway,y-19-lift);g.rotate(bank)
if(!reduceMotion)exhibitPose=relicPose(i,ritualView?max(0,t-4.95):t,ritualView)
try{weaponRig.display(i+36,0,0,a,0)}finally{exhibitPose=null}
g.restore()
return
}
const inspecting=!ritualView&&screenId==="wardrobe"
if(inspecting)y+=4+level*15
if(i===17)y+=16*level*max(0,-cos(a))**4
const base=showBase[i],z=i>=16?2.48-(inspecting?.61:.47)*level:2.31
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
function body(){
g.drawImage(p.surface,180-w,y-w,2*w,2*w)
if(i>=16)beastRig.draw(p,i,180,y,w*2/p.origin,a,t,level,null,0,locked)
}
g.save()
if(inspecting){g.beginPath();g.rect(6,70,348,274);g.clip()}
if(locked){
lockedPreview(6,70,348,274,body,180,207,true,i>=16)
if(i>=16)collectionLock(180,201,26,'#d5dce3','#090d14')
}else body()
g.restore()
}
function wardrobeUI(t){
const i=focusItem,gun=showcase===1,bag=gun?book.relicKit:book.fleet,slot=gun?'guardGun':'paintKit',own=bag.includes(i),current=book[slot]===i
const tier=gun?5:visualGrade(fleetGrade(i)),limited=tier===5,c=tierShade(tier)
const group=gun?[0,1,2,3]:paintFleet.map((_,j)=>j).filter(j=>j!==14&&visualGrade(fleetGrade(j))===tier)
pageTop(itemName(i,gun),gradeTags[tier],()=>transition(()=>inspectFrom==='garage'?showPage('garage'):inspectFrom==='claim'?returnClaim():vault()))
modelStage(i,gun,216,angleShow,t,form,false,!own)
if(limited&&!gun&&pairDemo){
if(book.relicKit.includes(i-16))floatingGun(i+20,307,151+sin(t*3)*3,.2,.98,-1,own)
else{
lockedPreview(258,108,98,104,()=>weaponArt(i+20,307,151,.2,.98,-1))
bevel(327,114,18,18,4,"#16243a");collectionLock(336,123,13)
}
}
if(own)handleSpin(t)
if(!gun)transformSwitch(t)
if(limited&&!gun&&showKit)captionAt(fourSkills[i-16].trait,180,349,14,'#e1f4ff')
else if(!own)captionAt('解锁后可旋转查看',180,350,13,dimUI)
else captionAt(gun&&!reduceMotion?'轻触展开  ·  左右滑动旋转':'左右滑动旋转',180,350,13,dimUI)
pad(15,371,330,199,'#1e2c44','#3e5470')
captionAt(gun?damageClass(guardianBase[i])+' · '+guardianText[i]:limited&&showKit?'666   /   '+fourSkills[i-16].part:i>=11?seriesNotes[i-11]:'竞速涂装  ·  性能不变',180,396,16,ivoryMenu)
if(limited){
if(gun)paneButton(25,418,151,38,'查看配套赛车',()=>wardrobe(16+i,false,inspectFrom),c,false,14)
else paneButton(25,418,151,38,pairDemo?'收起配套':'配套预览',()=>pairDemo=!pairDemo,c,pairDemo,15)
replayPlate(184,151,i,gun,own,c)
}else if(tier===4)replayPlate(90,180,i,gun,own,c)
else captionAt('竞速扭蛋  ·  仅改变外观',180,436,14,dimUI)
const w=min(80,318/group.length)
group.forEach((n,j)=>{
const x=180+(j-group.length/2)*w+2
exhibitTile(n,gun,x,465,w-4,91,c,n===i,bag.includes(n),t)
bind(x,465,w-4,91,()=>{focusItem=n;pairDemo=!gun&&n>=16&&book.guardGun===n-16;angleShow=2.32;velocity=0;showKit=false;form=0},itemName(n,gun))
})
if(limited&&!gun){
captionAt((book.guardGun===i-16?'已配套':'配套武器')+'  ·  '+guardianGuns[i-16]+'  ›',180,595,14,c)
bind(60,574,240,42,()=>wardrobe(i-16,true,inspectFrom),'查看配套武器')
}else captionAt(own?(current?'当前已装备':'已收藏'):'尚未收藏',180,595,14,own?c:dimUI)
if(!gun){
carActions(()=>testSeries(i),own,current,()=>{book.paintKit=i;saveGame()},c)
}else paneButton(15,628,330,58,own?(current?'卸下':'装备'+itemName(i,gun)):'前往限定扭蛋',()=>{
if(!own){poolTab=2;return vault()}
book[slot]=current?-1:i;saveGame();play(467,932,.19)
},c,true,18)
}
function carActions(trial,own,current,wear,c){
paneButton(15,628,159,58,'试车',()=>transition(trial),skyUI,false,18)
if(!own){
bevel(186,628,159,58,5,'#40536d');bevel(187,629,157,56,4,'#142237')
collectionLock(241,657,16)
captionAt('装备',277,657,18,'#a1b2c7')
}else paneButton(186,628,159,58,current?'已装备':'装备',current?null:()=>{wear();play(467,932,.19)},c,!current,18)
}
function transformSwitch(t){
const x=248,y=76,c=showKit?goldUI:skyUI,txt=showKit?'恢复原型':'大招变形'
bevel(x,y+3,98,32,6,'#070e1c')
bevel(x,y,98,32,6,c);bevel(x+1,y+1,96,30,5,'#142337')
rect(x+6,y+2,86,2,showKit?'#825537':'#2a586e')
for(let i=0;i<2;i++){
const dir=showKit?-1:1,u=x+10+i*7,v=y+16
seg(u-2*dir,v-6,u+3*dir,v,i?c:'#5d7f94',3)
seg(u+3*dir,v,u-2*dir,v+6,i?c:'#5d7f94',3)
}
captionAt(txt,x+59,y+16,15,c)
bind(x-5,y-5,106,43,()=>{showKit=!showKit;formStart=uiTime;play(120,showKit?670:70,.3,.08)},txt)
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
function replayPlate(x,w,id,gun,own,c){
const y=418,u=x+w/2-38,v=y+19,ink=own?c:'#a1b2c7'
bevel(x,y,w,38,5,own?c:'#40536d')
bevel(x+1,y+1,w-2,36,4,own?'#171b25':'#142235')
if(own){
shape([[u-4,v-7],[u+7,v],[u-4,v+7]],c)
bind(x,y,w,38,()=>demoReveal(id,gun),'动画回放')
}else collectionLock(u,v,15)
captionAt('动画回放',x+w/2+11,v,15,ink)
}
function demoReveal(id,gun){
if(!(gun?book.relicKit:book.fleet).includes(id))return false
const back=inspectFrom
openMachine({r:2,pool:2,sample:true})
prize.preview=back;prize.results=[{id,gun,tier:gun||id>=16?5:4}]
prize.plan={peak:4,cues:[],markers:[crackAt],end:crackAt+.5}
lootTime=uiTime;prize.advanced=crackAt
}
const premieres=(()=>{
const settings=[
['东海雷印','06192a 0a2940 104962 167189 22a8ac 6be8d0 e4fff1 ffc76a','雨先落在海面。','下一道雷，落在车辙里。','东海开道。','戟锋引雷，潮水倒流。','破浪而出。'],
['西岭霜印','0d1228 1e2946 384f75 7386ac 96b7dc e6f4ff ffffff ffd28a','雪落无声。','山口深处，引擎低鸣。','一跃，越过风雪。','寒铁轻响，霜痕分作三道。','锋芒出鞘。'],
['南城焰印','200e20 4c152d 942843 c8402d ed6727 ffc354 fff1af fff5d7','暮鼓响过，万家灯起。','长街尽头，有火奔来。','两道余焰，直抵天际。','一点余烬，燃遍长空。','火雨齐发。'],
['北溟潮印','071629 122a47 21476b 345f97 528bca 64cef0 ddfaff dfb960','潮声忽然停了。','冰面下，六轮缓缓转动。','重甲破冰。','海底的铭文逐一亮起。','一印定潮。'],
['音爆','08162b 122d4b 294e6b 4382a7 87cae4 bbe9ef fff2da ff7546','跑道尽头，只剩一道白线。','指针越过了刻度。','车先抵达，声音才追上来。'],
['磁暴','100e26 281945 44316c 7748ad 9f6de1 cdb3ff f5edff 80f6ff','整座城市的灯都熄了。','铁屑在空中排成圆环。','两极之间，传来引擎声。'],
['熔炉','1c1121 451825 70252d b63624 e86527 ffa244 fff1b1 ffdb74','地下的铸造厂，','最后一道闸门缓缓打开。','这一次，钢铁自己驶了出来。'],
['天穹','0d1840 24366b 425984 647ebc d59198 f6c48c fff2da 97edff','云海上的跑道没有尽头。','最后一盏航灯熄灭。','轮胎掠过黎明的边缘。']
].map(([name,p,...verse])=>({name,p:p.split(' ').map(x=>'#'+x),verse}))
const sat=x=>limit(x,0,1),ease=x=>{x=sat(x);return x*x*(3-2*x)}
const rand=i=>{let q=sin(i*723.37+41)*5188;return q-floor(q)}
const masked=(v,fn)=>{if(v<=0)return;g.save();g.globalAlpha*=sat(v);fn();g.restore()}
const key=o=>o.gun?o.id:o.id>=16?o.id-16:[11,12,13,15].indexOf(o.id)+4
const span=(rare=false)=>reduceMotion?1.6:rare?8.2:6.8
function sheet(draw,w=180,h=360){
const dst=g,im=deviceIO.surface();im.width=w;im.height=h
try{g=context2D(im);g.imageSmoothingEnabled=false;draw()}finally{g=dst}
return im
}
const cache=new Map()
function horizon(k){
if(cache.has(k))return cache.get(k)
const {p}=settings[k],mid=k===2?90:k===3?116:55
const sky=sheet(()=>{
rect(0,0,180,360,p[0])
for(let j=0;j<6;j++){
const y=[0,26,56,82,106,133][j]
rect(0,y,180,165-y,p[j])
for(let i=0;i<40;i++)rect(rand(17*i+j)*180,y-rand(i)*5,2+rand(i+5)*12,1,p[j])
}
for(let i=0;i<110;i++)rect(rand(i)*180,7+rand(i+4)*91,i%14?1:2,1,p[6]+(i%4?'94':'ff'))
const y=k===7?111:88,r=k===2?42:k===5?25:32
for(let j=3;j>0;j--)ellipse(mid,y,r+7*j,r+7*j,p[5]+'24')
ellipse(mid,y,r,r,p[6]);ellipse(mid-2,y-3,r-5,r-5,p[5])
if(k===3||k===5)ellipse(mid+7,y-5,r-4,r-4,p[1])
for(let i=0;i<16;i++)rect(mid-r+rand(i)*34,y+r*(.72-rand(i+2)),6+rand(i+7)*28,1,p[6]+'88')
})
const land=sheet(()=>{
for(let l=0;l<3;l++)for(let x=0;x<180;x++){
const z=x*.082+5*l+k,h=120+l*15+9*sin(z)+5*sin(z*2.3)+2*sin(z*6)+rand(x)*3
rect(x,h,1,195-h,p[3-l]);rect(x,h,1,rand(x+l)*3+1,k===1?p[6]:p[4-l])
}
for(let d of [-1,1]){
g.save();g.translate(90,0);g.scale(d,1)
if(k===0||k===2){
for(let n=0;n<2;n++){
const x=64+n*20,y=144-n*12+(d<0?8:0)
for(let i=0;i<(k===2?2:4);i++){
const b=y-14*i,r=24-i*3
rect(x-r*.55,b-11,r*1.1,17,p[0])
for(let j=-1;j<2;j++)rect(x+6*j-1,b-6,2,5,p[7])
shape([[x-r,b-11],[x-r+7,b-11],[x,b-23],[x+r-7,b-11],[x+r,b-11],[x+r-4,b-8],[x-r+4,b-8]],p[0])
seg(x-r,b-12,x,b-22,p[4]);seg(x,b-22,x+r,b-12,p[6])
rect(x-r+3,b-7,2,3,p[7])
}
rect(x,y-(k===2?52:82),1,28,p[0])
}
}else if(k===1||k===3){
for(let i=0;i<10;i++){
const x=31+i*7,y=106+rand(i*d)*38-i*4,w=9+rand(i)*14
shape([[x-w,161],[x,y],[x+w,166]],p[1])
shape([[x-w,161],[x,y],[x-2,y+25],[x-7,y+21]],p[4])
shape([[x-7,y+22],[x,y],[x+5,y+17],[x+1,y+13],[x-4,y+24]],p[6])
}
if(k===3)for(let j=0;j<4;j++){
const x=52+j*11,y=113+j*6
rect(x-5,y,10,46,p[0]);rect(x-6,y,12,4,p[7]);rect(x-2,y+7,3,21,p[3])
rect(x-5,y-5,3,6,p[1]);rect(x+2,y-5,3,6,p[1])
}
}else if(k===7){
for(let j=0;j<37;j++){
const x=rand(j+d*7)*104,y=126+rand(j)*32,r=5+rand(j+3)*13
ellipse(x,y,r,r,p[5]);ellipse(x,y+4,r,r,p[3]);ellipse(x,y+10,r,r,p[2])
}
}else{
for(let j=0;j<14;j++){
const x=18+j*6,y=140-rand(j+42*d)*(k===4?42:71)
rect(x-4,y,9,161-y,p[1]);rect(x-3,y,2,160-y,p[3])
rect(x,y-9,1,10,p[0]);rect(x,y-9,1,1,p[6])
for(let i=0;i<9;i++)rect(x+1,y+3+i*4,2,2,i%3?p[4]:p[7])
if(k===6&&j%4===0){
rect(x-4,y-13,9,40,p[0]);rect(x-5,y-14,11,4,p[7])
for(let i=0;i<4;i++)rect(x-4,y-7+i*7,9,2,p[3])
}
}
if(k===4){rect(63,94,9,69,p[0]);rect(58,90,19,7,p[6]);rect(56,88,23,3,p[0]);rect(64,67,2,24,p[1])}
}
g.restore()
}
rect(0,158,180,202,p[0])
for(let i=0;i<45;i++)rect(rand(i)*180,159+rand(i+7)*59,3+rand(i+5)*18,1,p[i%4+1])
for(let d of [-1,1]){
const q=k<4?40:77
shape([[90+d*3,155],[90+d*q,220],[90,220],[90,155]],p[1])
seg(90+4*d,155,90+q*d,220,p[5])
seg(90+9*d,155,90+(q+15)*d,220,p[4],2)
for(let j=0;j<14;j++){
const u=j/14,x=90+d*(9+(q+15)*u),y=155+65*u
rect(x,y-3-u*12,1+u*3,5+u*12,p[0]);rect(x,y-3-u*12,1+u*3,2,p[7])
}
}
for(let i=0;i<10;i++)rect(0,202+2*i,180,2,p[0]+(30+i*24).toString(16))
})
const frames={sky,land};cache.set(k,frames);return frames
}
function ring(x,y,r,ratio,c,w=1){
g.beginPath();g.ellipse(x,y,r,r*ratio,0,0,PI*2);g.lineWidth=w;g.strokeStyle=c;g.stroke()
}
function panorama(k,t,burst,p){
const {sky,land}=horizon(k)
g.drawImage(sky,0,0)
for(let i=0;i<17;i++){
const x=(i*38+t*(2+i%5))%228-46,y=54+i*7%69
rect(x,y,19+i%3*9,1,p[6]+'88');rect(x+8,y-2,13,2,p[5]+'70')
}
if(k===0||k===5){
for(let j=0;j<3;j++){
let x=90+38*sin(8*t+j*17),y=33
if(sin(7*t+j)<0)continue
for(let i=0;i<10;i++){
const u=x+13*sin(i*3+floor(t*9)+j),v=y+11
seg(x,y,u,v,p[5]+'66',3);seg(x,y,u,v,p[6]);x=u;y=v
}
}
}
if(k===2||k===7)for(let i=0;i<10;i++){
let x=(t*23+i*42)%210-10,y=76+24*sin(i*8+t),q=sin(t*6+i)*3
seg(x-5,y-q,x,y,p[0]);seg(x,y,x+5,y-q,p[0])
}
g.drawImage(land,0,0)
if(k===3||k===0)for(let j=0;j<8;j++){
const v=(t*.25+j/8)%1,y=159+v*v*51
for(let d of [-1,1]){
const u=d*(90-47*v)
rect(90+u-(d>0?25:0),y,25,1,p[5]);rect(90+u-11,y+3,17,1,p[3])
}
}
if(k===5)for(let i=-1;i<2;i++){
g.save();g.translate(90,111);g.rotate(i*.91+t*.31)
ring(0,0,68,.32,p[7]+'aa');ellipse(68*cos(t*3+i),21*sin(t*3+i),3,3,p[6]);g.restore()
}
for(let i=0;i<55;i++){
const u=(i*.2023+t*(.18+.035*(i%6)))%1,y=48+161*(k===1?u:1-u),x=round(i*19%180+sin(i+t)*5)
rect(x,y,i%4?1:2,k===4||k===6?4:1,i%3?p[5]+'aa':p[7])
}
for(let d of [-1,1])for(let j=0;j<7;j++){
const u=((t*.9+j/7)%1)**2,x=90+d*u*(k<4?22:53),y=157+61*u
seg(x,y,x+d*(.5+u*6),y+u*9,p[6],1)
}
}
function sigil(k,p,t,q){
const a=1-ease((q-.1)/.29),y=260+34*ease(t*1.3)-q*31
if(!a)return
masked(a,()=>{
const r=round(85+8*sin(t*2)+q*78)
ellipse(90*2,y,r,r,p[0]+'eb')
for(let i=0;i<3;i++)ring(180,y,r+2+i*5,1,i===1?p[3]:p[7],i===1?4:1)
for(let i=0;i<48;i++){
const b=i*PI/24+t*.28,h=r+7
rect(179+cos(b)*h,y+sin(b)*h,i%4?2:4,i%4?2:4,i%4?p[6]:p[7])
}
{
g.save();g.translate(180,y)
const speed=[2.2,-1.6,1.1,-.85][k-4]
for(let d of [-1,1]){
g.save();g.rotate(t*d*speed)
for(let j=0;j<(k===5?4:k===6?6:9);j++){
g.rotate(PI*2/(k===5?4:k===6?6:9));const x=d===1?42:23
shape([[x,-5],[x+12,-9],[x+25,2],[x+5,8]],d===1?p[4]:p[2])
seg(x+12,-9,x+25,2,d===1?p[6]:p[7],2)
}
g.restore()
}
ellipse(0,0,18,18,p[0]);ring(0,0,18,1,p[6],2)
for(let j=-1;j<=1;j++)rect(6*j-2,-6,4,12,p[7])
g.restore()
}
})
}
function stage(o,k,p,v,t){
const fly=reduceMotion?1:ease(v/.58),x=180+(o.gun?0:-64*(1-fly)),y=300+(o.gun?-135:99)*(1-fly)
g.save();g.translate(180,378);g.scale(.32+.68*fly,.39)
ellipse(0,0,129,129,p[0]);ring(0,0,122,1,p[5],4);ring(0,0,113,1,p[3],6);ring(0,0,94,1,p[4],1)
for(let i=0;i<30;i++){
const a=t*.43+i*PI/15;seg(cos(a)*115,sin(a)*115,cos(a)*124,sin(a)*124,i%3?p[3]:p[7],3)
}
g.restore()
g.save();g.translate(x,y);g.scale(.4+.6*fly,.4+.6*fly);g.translate(-180,-300)
g.translate(180,300);g.rotate((o.gun?-.82:.29)*(1-fly));g.translate(-180,-300)
modelStage(o.id,!!o.gun,300,2.32,t,0,true)
g.restore()
if(!reduceMotion&&v<.87){
const h=ease(v/.87)
for(let j=0;j<32;j++){
const b=j*2.4,r=65+(160+j*23%75)*h
seg(180+r*cos(b),y+r*sin(b)*.78,180+(r+37*(1-h))*cos(b),y+(r+37*(1-h))*sin(b)*.78,j%2?p[7]:p[6],2)
}
if(v<.22)masked(.72*(1-v/.22),()=>rect(0,0,360,720,p[6]))
}
}
function draw(o,n,count,age,skip){
const k=key(o),{p,verse,name}=settings[k],rare=k<4
const t=reduceMotion?(rare?6.49:4.65):age,v=t-(rare?4.95:3.48),open=ease((v+.39)/.72)
const index=3*n+(v>=0?2:t>1.45?1:0)
if(index!==prize.actBeat){
prize.actBeat=index
if(v>=0){airFx(2350,140,.39,.068);play(152,46,.42,.086);buzz(25)}
else if(t>1.45){if(!rare)play(563,964,.1,.038);buzz(8)}
else play(157,51,.48,.058)
}
buttons=[]
rect(0,0,360,720,p[0])
if(rare)fourWinds.show(o,k,t,v,p,verse,name,n)
else{
g.save();g.scale(2,2);panorama(k,t,open,p);g.restore()
for(let d of [-1,1]){
g.save();g.translate(d<0?0:360,0);g.scale(-d,1)
shape([[0,431],[15,441],[15,480],[8,488],[8,636],[19,648],[19,682],[52,720],[0,720]],p[1])
seg(5,459,5,631,p[4]);seg(5,631,24,650,p[7]);seg(24,650,24,676,p[7]);seg(24,676,62,714,p[3])
for(let j=0;j<3;j++)rect(13+j*6,693+j*6,4,4,p[5])
g.restore()
}
if(!reduceMotion&&t<.61){
const w=188*(1-ease(t/.61))
for(let i=0;i<60;i++){
const d=round(w+sin(i*.42)*w*.039)
rect(0,i*12,d,12,p[0]);rect(360-d,i*12,d,12,p[0])
}
}
if(t>.23)masked(ease((t-.23)/.61),()=>sigil(k,p,t,open))
if(v>=0)stage(o,k,p,v,t)
bevel(89,36,182,52,7,p[7]);bevel(91,38,178,48,6,p[0])
titleAt(name,180,60,22,p[6],p[7])
for(const d of [-1,1])for(let i=0;i<3;i++)rect(179+d*(103+i*8),56+i%2*4,3,8,p[7])
if(v<.2){
const lines=o.gun?[verse[0],verse[3],verse[4]]:verse
for(let i=0;i<3;i++){
const w=ease((t-.45-.83*i)/.44)
masked(w*(1-open),()=>captionAt(lines[i],180,484+48*i+(1-w)*9,i===2?19:16,i===2?p[7]:p[6]))
}
}else{
masked(ease((v-.2)/.32),()=>{
if(rare)limitedBadge(145,446,70,28,true,15)
else titleAt('神 话',180,459,19,'#fff1ca','#ff5952')
titleAt(itemName(o.id,o.gun),180,514,34,p[6],p[7])
captionAt(o.gun?'悬浮武器  ·  '+guardianText[o.id]:rare?'限定座驾  ·  '+fourSkills[k].part:seriesNotes[o.id-11],180,566,15,p[6])
})
}
}
const u=limit(age/span(rare),0,1)
rect(64,613,232,2,p[2]);rect(64,613,232*u,2,p[7])
if(count>1)captionAt((n+1)+' / '+count,180,596,12,p[5])
paneButton(115,638,130,42,'跳过',skip,p[5])
}
return {draw,span}
})()
function fourScene(t,a){
const list=prize.results,age=a-crackAt,span=premieres.span(list[0].tier===5),j=floor(age/span)
if(prize.skipCeremony||j>=list.length){
if(!prize.preview){crank.last=crank.wall=a;return false}
const {id,gun,tier}=list[0]
pageTop(tier===4?'神话座驾':'四象巡游','预览',()=>wardrobe(id,gun,prize.preview))
modelStage(id,gun,260,2.32,t)
titleAt(itemName(id,gun),180,433,26,ivoryMenu,fleetTints[gun?id+16:id])
captionAt('动画回放  ·  不消耗扭蛋币',180,487,15,dimUI)
paneButton(186,566,158,50,'再看一次',()=>demoReveal(id,gun),skyUI,false)
paneButton(16,566,158,50,'返回详情',()=>wardrobe(id,gun,prize.preview),tierShade(tier))
return true
}
premieres.draw(list[j],j,list.length,age-j*span,()=>{
if(j+1===list.length)prize.skipCeremony=true
prize.advanced+=max(0,(prize.skipCeremony?prize.plan.end+.2:crackAt+(j+1)*span+.001)-a);buttons=[];uiPrev=null
})
return true
}
function mythMotorShow(t,a){
const queue=prize.redCars??=prize.results.filter(o=>o.tier===4&&!o.coin)
if(!queue.length||prize.motorDone)return false
const intro=prize.plan.end,age=a-intro,span=premieres.span(),n=floor(age/span)
if(n>=queue.length){prize.motorDone=true;prize.focus=prize.results.indexOf(queue[0]);return false}
premieres.draw(queue[n],n,queue.length,age-n*span,()=>{
if(n+1===queue.length){prize.motorDone=true;prize.focus=prize.results.indexOf(queue[n])}
prize.advanced+=max(0,(prize.motorDone?prize.plan.end+.1:intro+(n+1)*span+.001)-a);buttons=[];uiPrev=null
})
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
{name:'青龙',part:'龙吟飞骰',trait:'飞骰增压，撞飞沿途前车',brief:'首个读数决定增压'},
{name:'白虎',part:'白虎连扑',trait:'连续追扑，跃过时减速对手',brief:'逐辆追踪，腾空连扑'},
{name:'朱雀',part:'焚羽极速',trait:'极速喷射，火痕持续灼烧减速',brief:'回收后爆发极速'},
{name:'玄武',part:'玄甲双卫',trait:'双弹独立待发，依次锁定前车',brief:'双轨锁定两辆前车'}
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
if(h.embers?.length){
for(const e of h.embers){
e.life-=step
for(const o of cars)if(!o.human&&o!==h&&!o.z&&!o.finished&&Math.abs(o.s-e.s)<20&&Math.abs(o.l-e.l)<21&&!o.immune&&!(o.armor>0)){
o.singe=.72
}
}
while(h.embers[0]?.life<=0)h.embers.shift()
}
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
if(a.k===2&&m.fire&&!m.held&&!h.z){
h.embers??=[]
if(!h.embers.length||h.s-h.embers[h.embers.length-1].s>22)h.embers.push({s:h.s-2,l:h.l,life:2.6})
}
if(a.k===0&&a.age>.38&&!h.z){
for(const o of cars)if(valid(o)&&o.s-h.s<64&&Math.abs(o.l-h.l)<39){
o.z=1;o.vz=165;o.launched=.67;o.rollSide=o.l>=h.l?1:-1;o.immune=3.3;o.v=Math.max(105,o.v-32);a.hits++
}
}
if(a.k===1){
a.passed??=[];a.bounces??=0
const ahead=o=>o!==h&&!o.human&&!o.finished&&o.s>h.s&&!a.passed.includes(o.id)
if(a.victim!=null){
const o=cars[a.victim]
const dx=Math.abs(h.l-o.l),gap=o.s-h.s
if(!o.finished&&gap<=22&&gap>=-54&&dx<42&&h.z>15&&!h.launched){
o.singe=1.13;o.v*=.82;a.passed.push(o.id);a.bounces++;a.mark=a.age;a.victim=null
}else if(o.finished||gap< -54||h.launched||!h.z){
a.victim=null
}else{
a.aim=o.l+Math.max(-8,Math.min(8,o.side*.075))
a.seek=Math.min(464,o.v+Math.max(38,(gap+18)/(2*Math.max(.12,a.jump-.12))))
}
}
if(a.victim==null){
a.aim=a.seek=null
const next=cars.filter(ahead).sort((o,p)=>o.s-p.s)[0]
if(!next)a.passed=[]
const ready=!h.z||a.used&&h.vz<0&&h.z<21&&h.z>0
if(next&&ready&&a.age>=1&&!h.stun&&!h.launched&&!h.skate&&(a.used||h.gas)){
const gap=next.s-h.s
if(gap<540){
a.used=true;a.victim=next.id;a.aim=next.l;a.takeoff=a.age
a.jump=h.z?.71:.83;a.seek=Math.min(464,next.v+gap*.81+23)
h.vz=h.z?174:203;h.z=Math.max(1,h.z);h.bob=-1;h.settle=.3
}
}
}
}
if(a.k===3&&a.shots.length<2&&a.age>=1&&h.gas&&!h.z&&!h.stun&&!h.launched&&!h.skate){
const gap=c=>c.s-h.s
const list=cars.filter(c=>valid(c)&&!a.shots.some(r=>r.id===c.id)&&gap(c)<248&&gap(c)>40).sort((c,b)=>gap(c)-gap(b))
if(list.length&&a.k===3){
const lock=list.slice(0,2-a.shots.length).sort((l,r)=>l.l-r.l)
a.used=true
for(const [j,o] of lock.entries()){
const side=a.shots.length?-a.shots[0].side:lock.length===2?j*2-1:o.l<h.l?-1:1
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
if(c.singe>0){target*=.7;c.singe-=dt}
if(c.stun>0)target=min(target,166)
if(c.safety>0)target=min(target,260)
if(c.launched)target=min(target,c.v-12)
target=max(90,target);if(c.pedalBrake>0)target*=1-.98*c.pedalBrake;c.target=target
const thrust=grid&&elapsed<1.4?(c.human&&c.burst?205+155*c.power:182+c.pace):c.burst?440:154
const decel=c.pedalBrake>.05?405:c.human&&!c.gas&&gap>145?101:247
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
if(field.travel?.portal>.39&&field.travel.portal<1.2)return
const W=field.travel?708:360,H=field.travel?804:474,w=field.world,t=field.elapsed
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
cone=deviceIO.surface();cone.width=192;cone.height=320
const q=context2D(cone),pix=q.createImageData(192,320)
for(let y=0;y<320;y++)for(let x=0;x<192;x++){
const z=319-y,t=z/320,w=5+z*.205,dx=x-96
const flux=(Math.exp(-.8*(dx/w)**2)+.21*Math.exp(-.7*(dx/(w*1.9))**2))*(1-t*t)**2/(1+.000078*z*z)*min(1,(z+1)*.14)
const k=4*(192*y+x)
pix.data[k]=255;pix.data[k+1]=230+21*t;pix.data[k+2]=171+68*t;pix.data[k+3]=min(225,flux*189)
}
q.putImageData(pix,0,0)
}
const sky=field.travel.sky
g.save();g.globalCompositeOperation='lighter';g.imageSmoothingEnabled=true
for(const {x,y,c,a,angle} of batch){
if(c.launched||(!c.id?!field.travel.lamps:!field.world.night))continue
const power=c.id?.26:min(.91,.075+.53*sky.night+.34*sky.rain+.07*sky.cloud)
for(const [u,v] of a.lamps){
g.save();g.globalAlpha=power;g.translate(x+u,y+v-c.z-c.bob);g.rotate(angle+(u>0?.055:-.055))
if(c.id)g.scale(.65,.57)
g.drawImage(cone,-96,-320)
if(!c.id&&wet){
for(let j=0;j<42;j++){
const z=238-(j*79+field.hero.s)%238,w=6+.18*z
const X=sin(j*377+u)*w
g.globalAlpha=power*sky.rain*.39*(1-z/238)
rect(X,-z,2+j%6,1.4,'#fff6cf')
if(j%4===0)seg(X,-z,X-3,-z+7,'#ffffee',1.5)
}
}
g.restore()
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
const W=wide?708:360,H=wide?804:474,TW=wide?1280:768,TH=1024,half=TW/2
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
let stripSurface=null,stripTex=null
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
const origin=distance-gate,view=wide?null:track.camera(origin)
const offset=W*.5-mirror*camera*.57
const cx=wide?()=>round(offset):s=>offset+mirror*view(s-gate)*.62
const Y=s=>focus+distance-s
const X=(s,l)=>cx(s)+mirror*(l-center)
const S=y=>distance+focus-y
g.save();g.beginPath();g.rect(0,0,W,H);g.clip()
g.imageSmoothingEnabled=false
if(wide){
if(stripTex!==tex){
if(!stripSurface)stripSurface=canvas(TW,TH)
const q=context2D(stripSurface),tile=q.createImageData(TW,TH)
new Uint32Array(tile.data.buffer).set(tex);q.putImageData(tile,0,0);stripTex=tex
}
const sy=round(-S(0))&(TH-1),sx=half-cx(0),rows=min(H,TH-sy)
g.drawImage(stripSurface,sx,sy,W,rows,0,0,W,rows)
if(rows<H)g.drawImage(stripSurface,sx,0,W,H-rows,0,rows,W,H-rows)
z=1
}else{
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
}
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
if(!wide)for(const owner of field.cars)if(owner.embers?.length){
g.save()
for(const e of owner.embers){
const y=Y(e.s);if(y< -24||y>H+30)continue
g.globalAlpha=min(.94,e.life*2)
for(const d of [-1,1]){
const x=X(e.s,e.l+d*13),h=9+round(7*sin(e.s+t*17))
shape([[x-5,y+6],[x-3,y-13],[x+1,y-8],[x+4,y-17-h],[x+5,y+8]],'#e53018')
rect(x-2,y-h,5,7+h,'#ff9824');rect(x,y-4,2,10,'#fff49a')
}
}
g.restore()
}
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
let pitch=c.launched&&!reduceMotion?.38*sin((c.launched/.63-.5)*PI):c.z?c.vz*.00136:c.incline+c.bob*.024+(c.loadPitch||0)
if(c.four?.k===1&&c.four.used&&!c.launched){
const lastPitch=c.four.displayPitch??0
pitch=c.four.displayPitch=approach(lastPitch,pitch,.058)
}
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
if(wide&&field.travel.portal)driveTunnel(field.travel,cx(focus))
spaceKarts(batch,field)
if(wide)field.travel.beamX=180+(batch.find(b=>!b.c.id).x-354)*.608*field.travel.zoom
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
if(!sand&&!field.world.night&&!field.travel?.portal)for(let n=Math.floor(S(-60)/56);n*56>S(H+65);n--){
if((n&3)===1)continue
let s=n*56
g.drawImage(shade[(n+3)&7],round(cx(s)-160),round(Y(s)-31))
}
climate(field,batch)
if(field.travel&&field.travel.hello){
const points=field.travel.speakers=[]
for(const b of batch)points[b.c.id]={x:180+(b.x-354)*.608*field.travel.zoom,y:345+(b.y-b.c.z-b.c.bob-568)*.608*field.travel.zoom}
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
s.trimSpin=((s.trimSpin||0)+dt*s.shaft*(c.paintKit===16?c.morph||0:0)*3.8)%(2*PI)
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
const offShelf=new Set([12,14,15,16,19,21,22,25,26,27,29,30,31,32,33,34,35])
const onShelf=k=>Number.isInteger(k)&&k>=0&&k<specs.length&&!offShelf.has(k)
const chassis=k=>specs[k][1]
const damageClass=k=>['脉冲','重炮','导弹','连射'][chassis(k)]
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
function relicPose(i,t=uiTime,arrival=false){
const age=arrival?t:screenId==='wardrobe'&&articulation?.id===i?uiTime-articulation.start:10
const ease=x=>{x=limit(x,0,1);return x*x*(3-2*x)}
const pulse=(x,a,u,h,d)=>ease((x-a)/u)-ease((x-a-u-h)/d)
const pose=[]
for(let j=0;j<[1,6,5,1][i];j++){
let v=i===0?pulse(t%4.8,.6,.93,.95,1.24):i===1?pulse((t+(j<3?2.4:0))%4.8,.35+j%3*.1,.28,.96,.65):i===2?pulse(t%4.8,.13+j*.118,.66,.66,1.12):0
if(i===3){
const phase=t/1.95
v=floor(phase)+ease((phase%1-.24)/.52)+6*ease(age/1.4)
pose.push(round(v*18)%108/18)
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
function display(k,x,y,yaw,slot,hideExhaust=false){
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
if(!slot&&k>=36){r=[47,43,51,36][k-36];t=-r*.73-12;b=r*.73}
const zoom=slot?min(slot===1?1.42:3.35,(slot===1?82:200)/(r-l+4),(slot===1?55:128)/(b-t+4)):min(3.15,145/(r+2),106/(2-t),87/(b+2))
fit=[round(size*zoom),slot?(l+r)*zoom/2:0,slot?(b+t)*zoom/2:0]
fittings.set(id,fit)
}
const [w,dx,dy]=fit
if(!slot&&!reduceMotion&&!hideExhaust){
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
const previewsPNG='data:image/png;base64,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36rwa+qvasKhPHgT4duVHxOq+OjrP77wqEXaMf4BLZurLi/MKVC+5ovE+q8yTThtA+58Zpaq+SZCuKUrX8fEnz9S7SvCN61GfuE8lqjGaM9z4vgXc8GhfDg0eJ4jIg/QfrIv2rfyayrwfENEDYhRE+7JqU/ibHae7nXk4E2W8UcaQq/ugGOxX/Mc6UUsgeE28bzoah7CkA4dlKDOWYtObsMVrbK/J+VzL0wsiUjVRnuQa18cggdpg2LNT21kCQy3rVwYXaXFGeThp75+lorhp5oAjqgu0J7nunRsh+TT6Xhk6lNYuTDaYT8ioqoQz7WeWtWXiKiuE6+h3lu6wqYN4dyR8Uea6m/yHvLrcJevydOghHVIg0NYJ1Z0BoASBm8O+A9BVAvMtuH0GnBaS1e+DgC4dv3bGNyufCz+AvWnWtGLVipfT3/hNf6/p1ojf6rGJ2MiIiIiz5HbcNf27Iayq1o47KNtv8mB22VrFppa2iA3/SBfoxFVA84BR1QLKjsvnL+/89JqTHqO/c/eOMTsjXO4fO5rn1Ti0RJ5DlfLJCIiIqoeUhsOAAzn3UV58KYN3+S/icjzOASVqJYok9VPec6+aqTJYan+/r4oyMtH4yb+hvvsmTUbABCwZCkK889jyA0DMGrMsx589EREREREVNdIH3LaIIVwnbv1cmi/yWHb6LufwZbP36rJh0rkddiAI6plUhBnbv+8i/CBr7Jq7hOPvgAAODH+aWWfIWGtMCSsFZZN/CdGjXlWCd/YOiIiIiIiavien/KcaqSNXhuuqcW+YvTou5+p0cdG5K34ZpyoDnG16gx0JrU3uz8REREREXkP8X5BjLSR55cWc0tfKbGqruODJnz/QFRN2IAjqkPk+bH0nvhcrVCjvR6fPImIiIiIvJO7I2180KS6HxKRV+ObcyIiIiIiIqIGSjThQjp0ULZpG3AifOMH+ETVh/+5iIiIiIiIiBo4eQqbgJbNAQCFOQUAgzeiGsH/ZEREREREREReQG8eaYZvRERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERE9VhIWITtyoq3bVdWvG0LCYuw1fbjISIiIiIiIiLzGtX2A6grRKiRfTaR/yZUZ4jjcvTYsQCAB/OTMCwqCm1fWsljleolnmuJiIiIiMgbefUbIDnciI1LAAAMjOyNHTt2YvjwKGzZtIlvEqlaaQM2ANiyaZPyvTguZQMjezOIo3pDHON7YrcBAC4WFwMA/P38AACvvvIOz7VERERERNTg+db2A6gtIWERtq3L47FkyyxVyBEbl4Dhw6MQG5eA0WPHYssmOB3uxzeNVFkhYRG2Upsfxt76V9UxKAfCemLjEoDI3sDOncic8yjavrTSxuOQ6ioRJovgDQDmvboKADD7xUcwdcYkAMCWTeBxTEREREREDZZXBnBG4ZugDUOc4ZtGqgwRvoVe3UF1vJUWXzJ1fYZwVNeJ5psI2AQRvskYwhERERERUUPnVW90XAVvzjgLRm4YNIBDqMgUOXiTlRZfwg2DBrh1XJYWX4Kv31UYGNkbrzbOQI+PfoI1P5XHINUJEyfPtMXGJeDTz94BdIK32S8+4nCdeyY8iWOxX/MYJiIiIiKiBserGnBFhVaX+/Ts0xcAcPRwPCAFbxPuucvp9fwDgxCCCLY3yFBIWITttT/isWjwOIfL3A3f5OvExiXgxcjeHnykRLUnJIznUSIiIiIiani85k1OSFiErbi0EdqEtcN9Nz+vuuzjHxega48eAIBmlkAAQJE1H29Hz1TNWyTTG0YV0S0ca9eswcX8PLbhSEWEbzM6DFC13yrTfHNmYGRvtjGpxmhXNBXfFxVacXWPPgDg0IDTa74J90x4EgDwx7HDbHMSEREREVGD0qAbcOLNIABsXW5vtPW/JdNhv3/jQ7z9YhKGDRuGqcsfgCWwhdPwDeVvIrUhXOLxVEx88EGsXbMGIVC/MSXvZRS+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RERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERP/P3r3Hx3DufwD/ZEWQEI0sYhsat7qkSt1TKlRxqqi2OGirRZVSdT3VVjmqpfSkejvupT+q5aB6r9alFUQIQkrc7yIRcpHIJrGS7O+PyTOZmZ29JEKSzef9euWV7Mzs7mxtZ3c+832+DxERERERERERERERERERERERERERERERERERERWaR0nvABERERERERERuQ+jKdiqvJ0UH1vu8yfPkt4BIiIiIiIiIiJyH4kbeqlu1x4Ia3kP4cr1i7+XlOlveX/TEREREREREZF7yo2YbDWkxtgsr/nq1XKdh7AC7h44GRdvzbRY5NveXl7WTu17lOs3HhERERERERU/Dv2j0ur6sgDk+fWy1h74R7l8XzKAu4uGjXnbCgDK8E3c3rr7V3h7eVmbBJrK3ZuOiIiIiIiIip+2+AP5BSA876TSwpAaIwdxFTotKFfvS0NJ74C7i4o+anddpsWCk3HxVu0VCiIiIiIiIqLioA3kiO6mZxbPs5p+SHW6nSE1BrkRk8tVHsIAroRlWiyIiNpqUyZMRERERERE5YPRFGw9GRev+nHlHNFoCrYaTcHW3PRvrXrVb0QlJSC8HgLC6zncxpAag8QNvcpNHsIA7h74+1C0w/ViSCqr4ai4iA9i5U9J7xMREREREdkymoKtEVFbkWmxqH5cKdRIPDEdiSemw5AXx0o3KnE+vkHWPedOqpa5EsJdXxZQLqrh2APuLvpz+zYAwOwdt4Adkdg4KUR3u4iqD8h/zzp8FHUq5Fmf869QrsZCU/ExmoKt17+pZrM8z/c1a+2+O8tls0siIiIiotIqK8OsuzzTYrG7Ljf9WysAGPLiHD726uXLXN4PbfgREbVVtZ595KioAsLr4WroJd118zo9J/89JbYR6hrqWF+o/oxbvtcYwN0lRlOwtcvrH2LfmevysgGfRAKA3SBOSMg14LvkXCsAMIijwjCagq2JP3cB0g/ZrDOkH0Liz11QoU1siewbEREREREVH2fhW2EYTcHWxBPTAQBn0rsCOr3jjKZgKy/mU1GJSjh7QZxwOS8Ba9K+twKAuwVxDODuEntXKuBiEJeQy9HBZZHRFGxN3NALAFB74B826+/2B5aj9x3yQ7jcg69ZAaBCm8VudTAjIiIiIipLROj1d9KjNmFXqxrrHd5HL3zTu8/cS5cQWM92CKCodhOhmyEvDoeTHs1fqz+U1dm5BpErXAniLucl3MM9uncYwJUgEcT1fzIe9ds6roqj0k+Eb4bUGABA4oZe2LlzB7p06YpNG64BAF5bDyvuQRDniCG/Ok586PIqFhERERHRvWcvSFNKj5uL2k3nyJVndxqC6QVvRMXBaAq2PjbjRWh7wNkjhqW+FfGdahiqO2MAdxcph5868sPmi8Dmi+j/5ANyELd9Udhd3jsqLuJD7PqyACA/fAOA/777CwCg68BqGPC61JNtwOsNAQB5laZYa3f4+K6EX1Fh2ej4qvPtRJ+4ms8ziCMiIiIiKin2qt2QH5CJ0M1R9ZtW2BfhAIDffo7Vv6+LwVurGutxOGWQS9tS+ZaVYXY5fBOUIRwU/eB2fbHtruxjSWMAdxcMG/O2NadZd5cCuEkzBtssO38gElsWLLxLe0fF7efQ9vl/FZTQfv7xZYf3Mdy6WGpKuBN/7gIA7A1HRERERFSKZWWYCxW+CVWq+rhUbSfCNuVvFHIiB6LCmPhOO8xDO9WyS/vP4+i3V+Ht619i+3W3MIArheq3DUGVqj6sSCrljKZga1aGGR2f1w/e3lg+pGDjE7tV952x2YITvz2DbesSrQDwr00x0Crsv7+Pb5B1g7EaUvcdwOZ9BcufXOHj8H5iSKqPb5DVnH6B7zkiKhOUM7X17tcPALB6yYc8hhERUYnTziaq/V5flEq22PdfsJpPRLn0/FPHhyIuPg0x09fir75eAG67PNRUhG6OqvKI7Lkaeknu8VZU9drVBxBRbPtUmjCAu0ssKXEAKhX5/qWlOors01a+uRq+xSXdQkOPeti2LhEXD0tJWWLMRxj5+HiEhnbFlayKAIBPN6NYZhnaPNLsNIQjIiorxEmNCN0AICr6qGodL2AREVFJMZqCrRFRW1XLmgSaVLddPdcT4VvUvzrjfPQe+xvutp38zeTXEqap/XFw0S+u7biD5wdaFvkxyP1pe6GLyRVcCeI+nbsfE99pZ7M8PSUe2eYbd2FvSxYDuLsk8tglVA5o7HS78wciOQFDGeTjG2RVVr4pyeGbJnj7euwV5PZrjYuH9+HfG/4pLTyYiDnfB+LDt35CToX78PK8guDuxMH9+B2FO5k8np2JZpW9bZYzhCMid2A0BVuNgQ0ARegGAFcvi6v6XvJ2YBBHRET3mI9vkDUiaqvNjKY+vkHWooxwmjo+FACQF3sVzR+pLy3UCdv0iDCk3ZC6ju/XuZf8pwjcOnUMUm2ybOG3AADlaBlnVX5UfmRlmOX3GznGAO4u+HP7Nvz514/ygVfMdqqH4Zt70QvfNr9xDUk5txXh20R53YvvJgBIwNe75wMYIC3rPE1eP/HJtgCAd1e41p/tRm4OknJuq5YZPaWKus0jpSttDOKIqCwymoKtvfv1UwVvUIVvQF6udPxbsm41AGDA423u8V4SERHZSo+bCwCo4Du08Hfe/QcMxb9LqscXIdzU8aE2/eOUlKGbmEVVUM7USgQXK+EmvtMOn87dL//t7hjAFTOjKdi6XRG+AcDGSVLI5iiIU5rWqD7Yi6v08vENsm57qps89HTjtjqIj4myG74l9m4hBW/TQwCEAAd/yA/ekB+8qUM3APj6gzrS8nf3y89p76qZOCmd9OZoAMDsOcvldTOnj8InHy1F85/+h4crS8GbCOKIiEqWyKQjAAAgAElEQVSSq1Vq4hi3Z+8Bp4/5wX8/BwDEJ6UBd1BxQEREVJz+TnoUrWqsR276t1YA8A18x/7GLla4FSvFc05+vKU8bHXy4lnS7wnSOlUfOU1PuevHXsKpjBdUVXGd2vfgZ3A5EXkiDSFNq+uucxbEaYO3xSFr7sIelg4M4IqZo/H8GyeFuBTCzT9zHq/X4nGqNGv/uh+QKh1I4mP0m6FufuOa7nIRvsm3FeGbCN60t3tOPIvQ0LY2feG04ZueSW+OxicATL99L1fDERHda9qhKqKH228/wW4Qp6x6e7RjWzmE8/Sq7PC5wntLw3Qq+vghxyo9Dk8AiIjoXmjkuwN/Jz2qu87pRAh3EL7tX3u5YLjpHVAOJXS2v4dTBmmWqIfeRkRttel/R+7pPz4DsCf8JKAI3LRcnaDhtcgX8MEDH+F2dmax72dJYwB3F7z33TH8q28j3XWFrYaj0sXHN8iavvlZ1QeTqHwL+1JqjDq1s51hp/mVb6LqDYrwTQ7e2vQHALw38FPV8w79x6MAbmN1ZQP8hgy39g2PgjgptVf5pjTpzdEYEn0UL8fFypVwRER3iwjbcqxe8jJLzm2YgqRgbOzUSdh6Ph4AkPekr3SfzWvkkEwEbwCwZ+8BDB4yCC8+/5RcXe7t5YUeTwyAt68/AuoGysNQZ06Ygke+eRc1ID1P99ObAADbGz/LmZ6JiKhUOfHZb2g+/mHpRiGDt7BNl9CpubrayDM/hBt2uom8bOWgggv/nofSAWVPOAdcDfJa1VivE8IV0PbCI/fUc/4Y7Dl3Ur4dEF7PYQgHFydocMfvbQzg7oJ9Z65jwCfX5bBNj1i3hpMwlDkifCsYeiotn9o5D1BUvml7vikr37RDTpW04RuAgtlSs60wRUSid79nbPogCdrwjYjoXjKagq3K4E0wVKiIzPRkTJ39AQAg4pQ0c3SeWRouumzNaox5YZhqhlMRvj03sIfqS7yjL/SHnv9ADt6E7qc3YXvjZ2Gs6sNKOCIiKjX2j/uy0FVrYZsuYcXRplhhcypQx2bbEesLlq1uLAVwjoYK2hDBoGKiBiVH4RuVb45COCiq4ezNguquGMAVgV7fGnG1PqLiw/J2osrNURCnDN+2LwpDg/adcC4q4q7tO9058aG1Z9dOu9vIfd90Kt90h5zqVL7tuWI77fKjDe7DXEtjQCd8cyV4W+QbgCWWm063IyIqLBG85Vjtb3MjJV2ufBv3+TDVuhgAIRPexuS8BXhpVTiGDR+uO7xeVPt6+/rLywLqBgKKCRm2N34WUFTAKf/e2qCvtWXbVjh++BD70hARUbGLPZGIVg+ud7hNetxc4MgBGB5xHr6JwK1AUxzf8lgR9ky6T7Oeu1RLVw5KcB7IKSZqUGpVQ/06tYHc6uXLirCf5C5ElZujarh5nZ6TJ2EAgDbV0u7Z/pUEBnBOKIfBCHv2HkD74dMAwLpl/gQkxcd6OOr9NuCTSN0QLqLqA6rb3cdOxbRG9Ytv5+muiTyRhiDfyriQno3IQ9IJX0gVaZ2YhVQ526merz+oY3fIqV74BgDrLM1tlg0ZPB5r131h93mGDB7v7OUQEd0Re1VvSnm5t5H6fU8MatkJAHDMqpisyMsDeVYvdHu4Ahb8PRmrXlqA+wb2KPR+5Fikz2JPL/tD7VMvbwEA+NbU789DRER0pyL3X0RIuwfsrjfkxQGKljb22IZvKGL4Zt+I9XVcC+Fc8Peh6GLZJypdlH18i3Lx0l413LxOzwGaSRje7/Y5KtxX7Q72tnTjlV87lI2fkd+vBgAWhX2C9MBWqFg9AJ5VawAA0r77AFkZZjw3dAi2J1dB5YDGuo+pDeG0AZzAWVBLLx/fIOvWmUYAwP5f06X+b/mznoZtkg4qRu92cvXbnHcP4MTB/TbVb8rKN23V2x8r898/ndbJyxe+8B4A4L8XkhzunzaIU4ZvQypdxfUzGehdRT939+vQFn3Do1gRQkSF4ix8E8Fb/92t4TWuk836jV7qQ84Ai/Qdz7IwApPzFuC+f0qVa8o+l8eP/G3zOM1aFFSgb/1hA6AI4kT1m/a58qxeaDZyHlL+3M5jHxER3TEf3yBr5LYJaPHgbecbO+j7pgze7AVucfFSpZApNUta0KKtzTY7F4ahS5eu2Jmaia6dG9is3z/uSwCQ+8Ydn+mk6X1+FZxewBj2RThqNR+pWnb4wAF88uFcfr6WQUZTsPWxGS8CgNzf7dEGTbDr/a+h7Nn72IwXVf3fHNGGcCKA01ocsgbJ8fFumYmwAk6H0RRsNQY2QFT0UTl4Q374BgBvDe4GAJi37i9Uub85Zn76BUzG6vhp/UbkZqXbfVztkNROGRfthnBU+onJF4TgHZXzJ15Qb2c3fNNQhW8AEDFYDuHO7T2AjxfVwkdTs1TDrrTsVbuJ8M2R1H0HHM7iS0Sk5Wr4ZkiNQcSpmujmwmOKkKx6eDgmPwa0OjYSz37fUV6vF745s73xszZ94QDA4GHBPxoFocsIqf8cQzgiIronXAzfHNEGb3ozlnYZN1UO4eLi0xBoKqhyE+GbUuQJKdSzWw2XPxQ1pN0DiNx/0ek+UtlkNAVbKzzf3iZY23PuJCo83x5v+Iy0dukSipf6P+dy+AadIalvRXxnN4RzVwzgNJSVb3rhm3KZUnxSGv7cvg2Pv/4h9p257vA57A1JpbJFDD3FxYJx6rn9WuPl6SEAQuTqN2CA7aQLmqGn9oac5h2ZD0P6IXx85mdgy0hcDKuCgNcvwK9WkM22WRmpuo/RNzUZjt+RRERF42zYqQjf4pJu2d1GVLwJ2io1ANj0zF40m+3t8LmUwVxgwybIsWSjRZv22PrDBnh6+WB742fhB+CRb97Fn53bAAAe/s8yjGr+BOKT0pBj9dLt8UpERFQYIU98hoxLY/VXOpntVPqsc97jLS4+Del/ShO/NQ+2Dd7gLfViMwDoMvkXLH+qPZ56IQg7jA/BZ+2fNpuvbiyFKMPWS5VwsZ80liee03sNSz89ida1vRHetDE6dbQ9LxGWLfzW4eug0seVqrbLtS345uTWIj+Hswka3BkDOIVhY962RkUfVYVvesGbWIbAVnipuQEAcODPrejiQvgm6FW+nT8QiSWDhxbHS6G7qMfsJEQu64kM5KqWH8/ORA3FbTH01GbSBTt93yZ6mLB5pBlPrijoXWRIPwQAiItLQGDPFZjSqC9mdGyL96MO6IZwVar62Q3iiIhKytjEMQAuF+o+nnUaYIEhFF3xVaGfr1mLhxH8YBBiT10A8nvDieGoh57/AI9/8y4A4Mz8VZjps1m+X+IGaWhN7YFgNRwRETml7I2F/As4Pr5BDqYjcs6V8M2UmoXA8Q/rb+CtngjB4GHBqF+jcOKjN4GEKFzLzEEtb/0Y4PiWx9Cs5y774Vu+uXH1sLF2EkJPnEZ8Q6k9T1p6NmYNn+z4xVGp9sziedY95046rWoT63vOH4O/tmxFpUb1Cv1c2sq3tyK+A+S2TjUL/XhlhaGkd6C0GPrZNvlA6Sx8y7FkI8eSjYrVA7AiKglnjh3Gnr0H7ngfxIyo7jjW2V2If5uQV7fYrLuRm4NrWflNxQ/+gCRzlmr9sWvJ8t+OZjvdPNJ2GKgpdTUQMRgfn/kZ5/YewIz2bZF67YJqmypV/VS/C+u7NMf95YiI7jZt9VvEqYLQTsxw6gpl+OZfuxagmKABAPYPfBv7B76NSj7SutTlNZC6vAYMqTEwpMYgcUMvm5MqIiIiJaMp2BoRtRXKnzv57BD9pLWzlCqJ8M1ZQKZl8LDAfCIKAPDk1P6ITrTt9dZu4Svy35En0uThqHo2tik4b+jbpxf69umF92aMlGZ3VeB5bdkhwrfC2HPuJDxr+2NdjRjk3jTj0QZN8GiDJsi9aZZ/XDWv03OY1+k5nL3quOVSWccKuPxmmfvOXIdoDW1vuKkI3zy9KgMAPGN/BwBsiQU8vSoj+pvP0Kn1Q4ioaOdqBLkFc/oF3StbDQZ2wsXD+wCEYs73gdh8SJoFVQRxB5c9JFe/CXuu3MBED5PNc4gQTlTDiUo4RAzGpB3LEBhYB+O2jESeX2PUH7nX5iAlQriUhLOo72FBs8reWJl2EyOq259RxpyXa3cdEZGS6P3myqyjABC+OwKeterhrwnr0O2zwXa3G2Cx4tRny3HlnHSsyoz4EXim4LGvXo5DQN1Ap/u3a3cEACAxMRnG/v+EMX/5yaVfYO7iJZg5YQqQH7zpMaTG4PqyAOT59bLWHvgHh6QSEZGKj2+QNSJqKzItFtXyrbt/RedWXfHjb7Fo0ypQ1XPNkf1rL2PFacdDT/2arUXyxm4wpMbg2KE6aN658PtdK6c5DKkxGD2xCfxGpWBe8HWM3viGahtRBQcHQ1GVYR00vecyLo1FnkH6rK7ddA4ryssAH9+gQodvuTfNSHwxEPGnT2PN069gimJd+8FdUddQB6HffwxT4/Yw/eD6CK3fztWDt2+hdqVMKfcVcEZTsPXp96UGlOE7d+kO31sU9gkWhX2C2x2GyuGbPVHRR9Hp9t/IunLM4XafvL8O5w9E3uHeU0mq6v+g6va1LAv+vWEicPCH/N5v+pz1fXPGlLpa+qPnChhSY3B+RUfkWLJttktJOKu67Sh8A4AJ/3iqSPtDROWPmLBFBG/K6jI9aaNPufzYInwDgM0vWRxua0+NWvfLf7cJki5yvNQqGHMXLynU4wxqOR6vnd7CajgiInJZ9LE96NunF0yBwfJMpaWFqIITtOGb4GwYrDOGvDgY8uKQeGI6P0NLOaMp2Npz/phC3Se+vx8OdYzH2ocew5qnbVtoveXTG89XeQSBQ9dg7UOPIb6/HyyXr6q2+XTufnw61/ac+VbfJrh64YjbVk+W+wq4rAyz3LctJ7gnPGO3ICsjFVWq+hX0enPi9V9+sl048x2EZ6TAs6r+1XUq28zpFzxC+i+2AsDWFd2lhcfTEHnwPP78PhBAAiKjTmDR5K9g9Kmi6v2mJKrftuUAHy+ShkJtfuOavF5bCQdRDReRX0HScx0MAPql9EWDjm3x6ak4pCdfQY06DVGjTkMAwHIAo+KOoVllxw3MU/fd+TBqInJfyi/QWRlmua+aNoSzVw2Xc+2SXAXniuwju9D1mcINqZcvPLR4GDVq3Y/ExGTsjIjA2Kf6yNvMnDDFbuUbAAzoqp4V7pjVgtBTvyD8wT6coIGIiJzKtFjkGUkDTdWRZwjEwddmAQDaDamre592C1/BcQeP6ddsrer23t07YT4Rpa5Ek3dgvepm2BfhAIBQAGuOp6IdCvbBr9lafL+8A7p2bmDzMMe3PGZ/0oj82VD1HE4ZhFY11uNwitSL7tC2/mja0Wx110ClrMvKMBdqJtPcm2YYUi/hjaw+aJ+XYLP+LZ/eqtvPV3kEO3a+j6TxXVH76zhUqOZ41IS7K/cB3NPvfykHcJUDGgMBjZF99TSyYtU9vjy7jyvU47afPRftAUTNfMdmSOqkGbbDb1gNV3b1GLkdADBzYFvV8pD2TTE7f/hp5Ik0hLRxrfrtyc9rqUI45AdxyhBOFjEY6CSdzJ7bewATO7bFuztOqzbRVsIRERWWmCFcadOG71STG3h6+TishEsbfQrVlwKetZw36s0+sgvmmfZnTnUm5doVAIDPEz0BAOdPHUP9B5vLQ0/t0YZvSj0+/QgAsHYQq4WJiAg4d+Y0AurZTqynZciLQ3RiJlrX1r8YHrbpEqYWcjjpiPGNsX/tZewf96V+CKcQeqLg3OCZgfoBoD2iD1xIU81QWgfhm/I3AGT6jkP0sXHo1L4Hh6OWQj3njylUAHe9T7LD2e3tMaTG4HofICDcBxPfaScv16uC861hwg1Nv3N3Ue4DOEtKHIBKqmWVAxojWwRydygq+iiyAj1R5f7mDrer3zYEdSrk4WNeGSgzxFWc3IOvWQHg1RE/4bFn6mH3zp3YfOhzvNh5mk312+Wb0lDRSzUfBQBMBtC+9UOIij6KJ964gCc/r4UpYwvCtycU/4fqVcMBkCdnAABsGYlxwxoiz68x/J/ZBK9K3ujU8xnsBoDNUlBnrxJOmoShku46IiqfZpivWAFgQ7cxqhnCZ/2xD179h8vbWX74SlUNJ+yL3Kn60i5COCURyOVcuyRvg2fU20iNqava3U97FxraBJnw0H0FVXQ5FjNurtI/+dAL3w4t/8tmmdEUzBMIIiICAPx9KBrDup9RBU56Rm36SKqK06ko+2JPTUy1c78Zc/5AdV/HLZD2j5M+v9otfEUO5JS/hTXHU/GZTgVe7ImrSEvPwtO9g23WeR5Kl/7QBnAOKuC0RJ+8/P54rIQrYdohwTlJrvdnu7XmMBBaA29k9cGecyfRHu1cuBcwOKUl1h2JQdcWtkNRlWEcAMx95iv4+Qa4vE9lTbkO4Hx8g6yHUvQDh+II35TeCvHAvEjHw98Tcst9S74yRRy8hi+/DwAQVak1Wmb2AfA9IqNO2Gz/3sBPUd3LEz/dfhBQ9GyLij4KAJhsDALecJ7061bDRQyWlp+Qgrh/NeqLD7p2w/8ybsub7H5yMDpvXofj2dKsR86GpBJR+SWObxen/Fdepgzf9ORYzAhs2AQAcPl0LCpWro5raRYcbr4CANDq2EhApx+cCOTs9YkTs8IBwC3zNeRYjKp+rI6qfLOTEoD71MNYI0+k2VzJdyV8S/tLmngpO8P1Gb2IiMj95RkC0arGeofbGPJcn8lb6b0ZIzFu4ue6644kSecTLYzSZ6II27S/IcK32fYnCuzbp5fNZAoAMOx0E6xubL86KnL/RYS0c14FSCVPjGZQXlA1Gatj3Ob/Or0vRPiWL3z3LlQ01cKnc/fbBGjzzL/Jf+/6YhsO3qyOm1sj0fUDqT+vNfwqzu0+hQad1f3UBb+rFQE3noTB7dNncRKhHDrz208/ybeVw0Ozr552GrzlbF8ozzCppNcH7r99pOdID2yFKvc3R4dGNeXhrrAzFPX1Wh5u/2/iDsQMgADkGfnGTp2ERm9NwOcVMjBz6VjMHr0IADBztD+uGR/Bpr1GTHpzNBKvJmDpil/kx5o5fRSGDB6vevzeV6UgTq8vnJLesFQRxE1p1BcA0KBjW/wv4zaMdaQPxyxzOtr99RNmbXoOAPDpwB8BAMduZWLd7Upu2/CSiFw3w3zFesxqQezjUnPmsVMn2Q3eACDPnIZ+93lgz94DeLRjW9y8bcDM6aNsthMhnCtE8DZns7ryLS9XurBgQAa8KulfSBjywos4fPQkHghpC/88adlXC1fIvd+UQ2qchW+PjOqmWve7qRuPk0RE5ZyPb5AVADb+tAr3e0ejxYO3nd8J0K2A27/2ssNhpBM+9cTqpV8DdmbvXvlFwRBTEcatOZ6KljWrAPnDVfX4jUoBANxIOORhvfGRbqVI465bAQCnP8izXamogFMGcY6qATu36srP0HvMaAq2fnr8A2yZFqUK3+bs/9pm29vx11DRVEv3cUQAJ96DAeEFLUW0IRw0Q0uvhhZcTPUblQKP0AB41Q3Qvd/ikDXINt/AtcvH3PJ94tYlV0ZTsHXpkb8hkt62j/dA28d7oOe0z9Bv0AD0GzQA2VcLDliV8/u/OaM3U6qSCN609p25jrdCCt5H2r5v2xeFufCqqDTI0lRAiPANAN7IrYr/fFPQ4+1amkUO3wBg966jNo+3dt0XqttPeKqHn27LkX60xLBUJRHKfXzmZ3x85meMG3YJO6bXQpZZKiH/dXxFzNr0HAypMTCkxuCsJQs3cnUenIjKrS8a9cH2xs/Kt4sjfHtx8Eg5+HLGUfi2ct0qrFy3Cjm5FeUwTjCnZcKclokvFy7FgfAdqnXK/nSiAs7Z/mjDN4EzuhERlW8iRBrQ7yUgP4AqqnZD6mLH7nMOtxGfYXqfWyJgGzG+MY4kZcuVcfaCNyg+Z2+Z9S/yCycXtsDJhS1ceBXSf4PI/Rfx96Fo3fWrly9z6XGoeH16/AO83nS23fDtdnzBe6CiqZbqtiPK7cSMpvZmNrW7b5ptC3PfssotU0UoKpSU1Umf7Uq02U4Ebq4OOc3ZvlB1W68aTktUwAkdGtXEo0O6y7c/6tIJAODt648TUT+77b+JuzCagq2JP3dB8GtSmbY4kIkAbnk3KYDNMqej1n3SyaMI32bPWS4/jt4J6pDB45GZngxvX3/VzKXK8O0JnYHjuhM0KKrhAGBKI2mm1Ncm+MGQGiNvI5poNn0jjlekiAg+vkHW54YOkYfHA8C1Fo/abOdq8KY87v3122/4bUoF+Xbvj3Px25QKur+1up/ehNDfzsu3Z06Ygrzc2zBUqAhPjwxkZdy2OYb5+AZZ/UPa483n/4m3Jr2NLW9LYxpEADeg65dIiYpGjfatASeVb1rfVa3P4yURUTnn4xtkjdw2ARlpZ+RlDodk2plVdAca685EOmPOH0j3eQorv1ii6rP625QKthMjuCBs0yXVxa2stMu4lZnk8cO3L1n1esDlxV5VnTcI+9deVt3OebmH/Pfp9O422wPA4QMHsGzhtzzfcIHehb7HZrwo/73r/a+RFB/robdd4gZ1bz7/AX/BWNuIFqML/l12xUTjsZatVds5m4hBWwEnP/7aynar5jL3H0X6VPV4Ur9RKfj+DQ/sHfOKbuBW6eeTSE+Jx41r7vk+cdsecEuP/I3pT/bH2KmTcCP5uhy+5WSk6G6vF8TpDUn17D5OFcJlZaQ6DOFSEs6iWoehqmX7zlzHvvelhviTZgzGmzsjUKdCHqY/2b9Ir5XuLW31m9aov37C5+27otZ9VREVfRTtWz9ks43eSarW8sDmWJBk2xPO3iyp0AnitLfP7T2AnY9URNcWfnLwtu2AVD6cvrk9ag/8Qz6Is8k4UfmlDN8AYFavDqoqOG34FhV9FM1a2O8tAwDHj/wN5IduSuK29rcj4b3ro3vvTdje+FnkWDIAr6oA9KvTkyOjEB5YR7VM2QeuRvvWSIlSX613Fr4REREVJ73wDfk94CYtkJrWK2ce7/1xLlKX697FLm34pqx+s9cDzh7tkNn9475UhXBUdLkRk63a0DMgvJ4qIKvwfHs80+BFq15opr1v8sZuMP2Qqr5/NR/siolGhWoF54qPNmiCTXW3ys8HzZBU8f7T9tJNHpINQKqo9F9bWbEMQGhB+Cbef5VeaIXBKQDm7sfV0EuY1+k5eRsxAUN6Snxh/7OVGaX6BNtoCrZGRG2Vb3dq3wNJ8bEeQz/bpkp6t8yfgJ7TPpNv13ygAlJ/34Lp76r7ar333TFVDzYAeMo/Acba9+OExb/g8b7/FltXzsSATyIdVshpq+H0ZN1MQbX+MxxuI3rBzW4T7LZjncs6UfWm1GSkdKVr2GjpA+g+/5po9NYErOvZx+bkFTrDTPUoK+AAYFTcMUAxYcKTn0sHQDFTamGq4dBJCn3/b/I7AICLh/fh3xsmIi5BGi67aqH0ek4clK5ErIpYhtqNRzOIIypnfHyDrHWbqoebiErfG8nXcSbmsCp4E0QAJy4wKCvfRPimdPWy8y/6ypMNAHjkm3flajUlEcRVriT15tQet0SvnjzkYN+y3siIkwK36a3fVlW/ZV+QJnQImWPbi2ejl/pQ6OEVxGMjEVE5Jz5fXK6Cs1MBl+fXEjtTM+0GcXmGQBx8bRYe/x02M44rK8vt0V7cumW+hsxLE5BnCNSdICIuXhrqGnhur/4D6syAmmcIxM+//IG0Sk/r3mXs8MmAYvgu2fLxDbJmfNvQ7npl3zVHlD3X7uT+AeH15KGmlt9Py++9wlZgKsM3vecSIdybx84geNJpXD5xxG3fJ6XyRYngTUxZrOTt5YXe88OdPkaHRjXxr76NbJYP+CRSd3utjZNCVNvbm6BBL4Tz7D7OpecQGMCVbiJ8M6QfUi3P830EUWEFs5mubdICxtr340zM4UIHcMpJGJQBnL0KOBHAoRAhXNx1C9B2IVYMewEA8O8NEwEAc949ACiCt693z0fclSS8/c//oGmbdvh08wGGcETliDKAEz1Pp8yaLYdvgvY4Z68CTi98A4C4s7ZXbZUnFbM/+xgA8M5rY1TLu5/epPt4yp51NxIO2RyzxEnS/OcroXXDakB+AIf8KrhDy/9yWPmmDeBqBj3FYyMREalCuHNnCj4nn+4dLAdZMdPXouWcIfYDLRdCODGrqV4IVxii8i3z0gT7+xIrVd3pDT8FbAO4uPg0BJqqI88QCN/Ad+w+rruGKsXFWQAn3EkQV5QQDvnVcJbfpeKkwgRxjsI37T7GJd1CizfjcDvbfd8rpfJFDRvztnX6u+N1AzgA6P/+r/CsajsDjB4RpCndjRCuMKHbjehfcF/rPrgRLc2E+d73a7B9URgiVnzFAK4Uyj34mlUbvinpTYQAAJONQfLJq3KYsgjitDOfIn/Ico06BQddZQB3PDtTroSDpi/cx4tsh6VCEcTFXbdgxefSFwARvL345GJ5u693z8eLnafZfY3fn8t024MgEanpVcC1b/2QTeCmrWATPVdddfGEVIVWoaJ0nNKGbzMnTFFtr62G0wvitjaQZn82VKgIuBDEfTdwLgDg5I/SvjR5Wl1dJ6rjtOEbAFQ1ciY3IiKSnIyLt2rPXb29vPBg1TXqDe1UwAkPTM3Cxb3qtkQieNPq+WfhQjjthAvOAjjd8E2n8k2rar1F/HwsIlcDuJq/+KuGjzpSnCGceWUEoPnO5qgCU1ReasO3zP1H4d3uIZsecXl+LeH/zCYGcPeaswBOKGyQplSUEE8MSXV1wgY9InTT8kk+79bT7ZZlRQ3ghNcqS1cFnE3YkZIgDX0SAZwyjBNBnF4I9/GigqaX9kK4//uugTzkFABw8Ae8+G4CkB++AdAN4I5dS0bzWv6shCMqR3x8g6zGQClMq+hVBQDg6VVZtY3e8NG83NuoZapjs60zF09Eo0JFH5eu5jsL4dZXrAQAqG4KhaFCJXh5Sh0r7A1JnSeYE9YAACAASURBVP98JZx5ZSnWr5baXWgDOAD4s3Mb3X3Js3qhdv0ePC4SEZFuAAcArWqsV93esfscGjXwt1sJl+fXEvVH7pVDOHvhG/Ir4ZT0Pkdvma/JF7pybxecs2SlX/Gw3vjIpoF/XHwaug2NwukP8vSflAHcXeXjG2TdOtPo8vDOO6mEK0qIFxBeTw7hYOc9p6UXvgnaCRqQ//+A75Ob3PY9VCpf1LAxb1uHDP4HAuo5mEEm/6pCpsVyR0Gcq/cV93dWDWePCN62fT1HtTy03yuoWL02at5Od+uxzmWZswBOcBTEiRBOKbrngwCA/x48gutnMuTla3KzEBCkrj5RzogKnSDO0bDUpJzbyO3XGi9PD3EavH39QX6j8jbqK295niYM7PoW/rhsO8sgEbkXH98gq1/tmgCAx7s/AegMN1UGcNrZSd95bTQC6gYVKogTj6cN2IRuvXsD+bOo5likY61eEKetVGsyYgGq1WuMi/+3RDcoE0HcPz6YjsizF3QDuDme0t1COtquYxUcERHBQQAnaIM4wHE1XJ5fSyz/93q0ru2tu15MguBd7zM5YNOTe9ssr087P0tebq/vm6Mhsnrh2+GUQarbrWqsR54hEBV8h/KzsQhEACc4C+Ly/FrCkBpzT4akivtrQzh7fEZ0Ut0WwdvOlRtUy1sdG6l7/5qvSsOg3e1CZ6mdBfVacjKuJScDAB5+xPZLLwBs9aoDeAEfzaoLAJg8dQk8q9bApBmDUaeClNqPHzULVe5vDuSHbQuHBAEAagdIQYMI5bQVccrZUsXyAZ9EKqrh9GdO1WMvfAOA8J++hLeXFzq0fpRf4kup2AvZaOFCsaQY7qkXxC3OTrNbCacM3wDAt4ZJ/ltUxUETujWr7K26rVf5BkX4dvHwPgAFAbQr4dt7Az9VPVbfbh3wx+o9jv8jEJFbsBe8ORPeuz56XdyC7Y2fhW/1KnI/S1d5evlg+LiR+GrhCpt1f/32m7xNjsWsCuu2N37Wbm+4l1oFY6bVC0ZTsFX7Jc6cfsHDxzfIei4nAbUfqISTP0bDEncRLcY9gxuHYxEa2gXT05Jx43AsRMdXEcSFLVhWqNdGRESk0rmX3RDOkBqDUe8N0g3hlDOQZl6agGoNC6rkrHk58DB4yr/FsvSLH+iGbkJcfBpMqVmF2n1t+CaWGbMLOT0rqQxZKV3AXDsiG5EnpBZC9oK4j5o3AtAIHz8mncdNnLYWFar5YOI77VDXIC0bP3oZvOoGAPlh24FgKcMINEqjBkQop62Iy71ZcE4rlgeE15O2D62Lai9d1t0nbfAGB+EbABxuvkI3hLu+TNrnmq/C5vtbWVYqX8gDzTvL5bCz35dmS9EL4SKqOq6QE+pUyENCrkG1rNK2/6Fu0AM406ijarvxo2bhnSWzbe4/eeoS/Gv+WPk2ALw5S7qSMWnGYHzy/jq7z38j+hfd8E3L28sLTQJNpfLfpDz7+7vh1oyE/QgJrurC1hJH1XCTjVII/NDZIwjIH96l9FN1P3j7+qvCt2m5t1TbOKqGQ37wBqCg8k3R800bvjkL3rT+e66y212JIKICej3g9Cir4BzNTmqsbXRYDZeScBaZmTk2lW/2quG020BTDffIN+/Kw0a/+OEcAKj6yXl6WOwOSS0sXjgjIiIA2Lwj3CqKR6Bz7qpbASc46QsnquGe+vwlAECgSR3G5BmkthHagM3ecihmOQUAU2qW/ckW8oVtuoROQ3qiQ4dO8uPpBXDCIw04U3hRKNuACGtHSJP+6YVwYvZQZ+oa6uByXoJqWcclX6JRHW+seXqoarvxo5fhzcV9be4/cdpaTPmwq3wbAKZ88BOgU1mnrarL3H9UN3zT0gviqg4961bftwwubFOiZs5YAAD4+1B0kR9DG74BQI1eA2Fu0t5muy+Wz7LZNiHXgAVhY1S3E3INeCvEQ57BVM+N6F/s9nzTk2mxwGgKLtJJAN19kbEZLmwl0ZuFVFiQdAELki5gRPVqNusOmaUP7pSEs+jU8xn55/6QDnYfT1TDKeX2a62ofJN6vsFRvzed8G3PlRvyb/EDAFkZjnveEZH7yMpIlSeT0VJOunDo+Q90t+l+ehOSEpOQmZ6su15JhGnOliF/SGq33r11A7pDz3+Ax3cfxOO7D2LmhCmq8C11eQ3dY5g5/YKH8sud9rYed/oySERExU+Ebg7DNxeIajhTahZMqVmq8Az5AZteyGZvuah2Ez/Owrf9ay9jxdGmGDFdHbLc6esi14iKOFENVxTa8A0AroydgfBnpths98XSV3Xv/+n8Iarbl/MSsK5GDCa+087u82buP6rq+ebM4eYFIyDCNl1C2CbbIbNlXan88qisgBNEJRwUVxRcrYC7l5SVcI6Gntrj7eWFTu3Z1Lk0ERVwSq5UwzmbnMERvw5t8WbabRjrSO/x4AeDEHvqAv554zxid0tj7u+r4GlT+Saq4aJMUiD37w0T5b5vrla+iaDNnojkajzxJHJjeldfBb3JZOLOnnQ6OynyZyht2bYVridJXyCVVb4AkJlZMLWz8vFatm2Jg3v2qJZ1691bHpIKAA2Hj8DJpdIM03MXL5FDt9Tl+v0D8vxaovbAP/hZS0RExUJbAQcAw7qfKdyDOKmEU8rza2mzLN7PdmSN3rBSZ4GbSn7fNzEZRM7LPQAAIe2kcxR7VXCsgCsaR9/BRCUcFNVwrlbA3QtvRXxnd50yWHNGVMGJ8O1fK0+71XupVL4YvQBOUAZxf1eRxgXXb6ueXGHnyoXoMmKcS891es8ONH60a9F31o5P3l9XqABu9XKpl8ywUa+icys2dS5NfHyDrJFfdUNhQ7g7CeCQH8J95G1SLft+xRyP3IjJVuR/eC549YJuCHezgfT3vzdMdDr09L15F+T7asO3iR7S8yfl3MaX1kRU9jQwgCNyc46+/D07dDA2/2R7guBKCCdmKG3S4SWkJ1+xWa8M4KAJ4fSGmgoNh48A8nu9Cc4CODCEIyKiYqQXwDX23S4HVS4rRAinpRfKFSpsExSTLcTFp6mGvEbuvyj/HdLuAaze3shmuO3q5cvwyYdz+dlaRI6+h8HOkFRtEPfp3P0OK9OUzu0+hQadH3RpW1ce114Q5yyEE3kIAAz034Ies5MANxxxUCpfjOjF4soV+Mz0ZAxcECbfPhcVgV07juO9DyfiXGqGanmD9p1swrorS96Hpe0TquXbF4XpbvvJ++scDjlV+vczL6iCt78PRev2sVu9fBkaTirYrk6FPAyr39Dt3mhlnXhPuhrE3Wn4Jvh1aAsA+MjbhCxzOn4dX1H3g1QZxCX2bqHb981R5ZsyeBOhm5D55f8hPr9ixWQsONA/U+kbAEDtgdIXBZ7EErkHe1/8psyS+qN+PGsmkP9Z3KzFw/L6rT9IvT1cmZ00z+oF/7qPwtOzIgwVKgIAzGmZyEMOKlRUX1TQBnHaEK7h8BE24Zuj4A0ABnQtaFjd3MMLixv35DGMiIiKTNlLdONPq3AtORmNfbfL650Fcb8OX4InVxW0c1ANHb2DUK5QdGY5FcSw18uai/Wn07vbbHv4wAEGcHfIWR6iDeHGehXkDBf3nsXBm9LyZ3sYbZZPfKedKkgTgZkyxNv1xTZ5WyW9AE5vWWGq4VYvX4Zabxa8zrqGOhhdd5Lb5iGl+kU5e+MJ2ZlpuJV5E741TKoZ15Q9Z8Rysez5of8AADQNfghQVNMBwPI3Z6Jasy54Z3J/VYi37qttAIDBw5+Qlz2cddXm/uu+2obs+JNYMFl6E4vgTS+EszeM9vVaHqX636Y8Eu/HrXPVgZs2gAv7XwKCt/gW63Mv79YPG0c47tEgQjhlADfn3QOY/tkAwM7QU23PN234dmbeZzbPM+5+qbJT7Iu42sZKEiL3YC+A+/i/nyE+Kc1uABcdGY7kRGlGZm0Ipw3gAOC73dLn8Uv91VdtXQnhtMtmf/Yx4ELlmzJ4U2IIR0REd0oZwi36aoEqgNNSBnJx8WkwBQY7nKUUuMtBnIPwDYoJHRYvW48uXUKRkSYNr2UAd3e5GsQJq/+8ih1Jj+Ba4zx52e0r1+B3tSK8ff2RGloQyInebH/0saqq6cTQzzD/zi7vp3YSBleIIO53v99017/tN9Yt30OeJb0DjpjTL3i4MjNZZe/qsObmqsI35IduKQlnUaNOQ9UyAPh23RYAQJWqUjWTMqwz+frjJoD5w8fA29cfmenJyAxoiko1pdkrl785E/flSD22Hp4z1eXX8/AjrVUhnLb6DfnVd93Huv6YdO+IFL7HO+ogTm9yBu2kCABw7FYmmlfythky6ipnJeSTlwUhLukWjuyyyJMu7N55DsAAvNh5Go5dy3+Pt3kN0On5pgzf9IK38d7571VNP3axX9eXBcCjT2yRXhsRlX5X4y7g/KWCJr5ZGalIuSYNJU1MTEaVqn4I8KqCFm3aq6rhtjd+Fn6a2Ukf/s8yjGosXcyq6CNVtd9IOOSB/C+b1tsWVRCnDN1E8JZjMSOwTx9c3fJXkYO3Q8v/kn4D8P3XFCRNGlEc/6mIiKgcUlbsjB0utYzZ+t1Tutv++FssmnX5EACQWdmCpCT1et0JDkRIVtggrnMv+/fp3At5hkCn4Z9YP232YQCHAQCR2yYA6YXbFSocV/MQYUfSI7rLRQZyO/6a7npXJ3jI3H8U3u0ecnV3HGp1bCQmR3RQVb8hv/rusfFP2L1fWVeqAziIA1kcXKqEszdTm73lSuJNmZJwFt6+/qh2cT+Qv8zb1x8e106hSuZ1AEA17yoApCaXH87/yuaxsiuqq5/EDK4PP9JaVQ2nDd+E7YvCdJdT6SAOhFXrtLMZjuoKMVGC0ndpSXiuutHufZB/YNSbflpp24F6yDq5Dy++K/VaMvpUQWTUCQBA81r+BdVv+fQmXHAYvik0my29hpEPSY8/9dl6MJqCrawgISrbzOkXPIwIdPplr3VIqBzACYOHDELsqQvo0X8gtv6wQTVk9NDzH+Dxb94FAJyZvwozfTbL90tdXgM1X5WOH+IYa4Ancm9nqqrhlI8nfg8fNxJfLXS9ua8jPIYREVFxEJ9l0TFX0Lrl/Tbrm3X5EJkWS9EeXDMxQrshdQEAcUm3ENi/n8P7qO638BWbzQ6nDEKrGuvl33rEawt5QjpnEENuhWULvy3a6yJdjvIQMUOqUKWqlGdUy6ihWCaN1EtJOAs0ri8vvz9TWj5iPbByUMEF1hVHmwIAbjfWD+u0Id7tK9cQWduqe54qgj1757Da8E3Y9cU23eXuoNQHcFBeTXAxiCsMvXCuMEFe1s0UVYWd0uQF0tjnNXNexbXkZFX12+EDB2CoEiD3mWPoVraY0y94hAz/S3dIqiv0KuT0fJdWcDnsP8d74V/4w2EId/HwPtXEC0KS2XYGJAB49P77bIaemozV5Z5vsBO+KYmD9IqjQFZG8fS+I6KSlRQnXel29Hkb/GAQYgEcP/K3vCz2VMGkLv61a8lDUoX9A98GAFTyqQVoKtYSN/RC7YFwGsIpXd3yF9C4gXzb2Rc9QVS+CY+M6oYdQ6chm8cwIiIqJub0Cx7TZsMKHLZbCXcn2i18BfvHfYn9ay8DANosngU4G8aq0KznLhzf8ph8W8xoqvztLIQDgAH9XrqzF0JOuZqHOMs2qh0qOMcTZ4dZN1MwZKUysCvY9uYjBd+nap02AAgATkM1xPX+zACbEA8AIo6lYcXRpshMT8a6VwoKScQQVwC45HUe9dpJoaA7h25KZSKAE7RvPK0q1Rw3Xb5btG/0CjfPIrdeQfnnP19/H+MGdUHT4Ifkajjh/IFIm8fbsmDhXdxbKi7aIakFPLCiRwdcidxXqMdzJZQTIRzsnGD++y1pmLQI3DYf+hwvdp4Go08VqfpN0ffN7tBTJ+GbqHzT89zQIQBgXb3kQ1aQEJVhekMe3p85C0NfGS3fvnkjCSnXriArI1WeHEk5JNXY/58w5s9O+s5rYzB38RKHQ0UNqTG4viwAeX69rMqektohqWI4KvKr4ET1W47FjJCmUhWACOI+HrPB5nmU4dsjo7rJf3f9dj5+N3Wz2Z6IiKio5POF536VJnTbNkHun1Zc2iyeBWgnbnDB6sYnsX/cSbRZPEsO3ex5bfImNKzvrxpm665N8kszZR5SnEVJSq4EdsoKuyydEA8AqlSVRl55+/rjiTWnsfet1siIK8hCom51gBHApf3nbfYhPCzaZpm7MJT0DhSFOf2Ch95PUlwctD/mtEybZcofLY8KFYplH7OPRKCyqQkqm5og99IZfB62Eidij6KWvzSstVXbtrj0zSKb+21ZsJAHMzcwcuse3B/SQbVs3e1KNsuK4tX11VE1sLX9sfoHf4DRp4pq+Glx0QvfUhLO4urlOFy9HIeo6KOIij5arM9JRKVDZW/7VWVZGanyhAyJick26+cuXiL/7WyGUkNqDF47vQVGU7AVii+bohpOSRvGCc4q4KAJ35TE8xIRERW3kCc+Q4/nfi22xxPDSA15cTYVbM7uI8SeSCy2/aF7Q2QfekqqKEkrKyNV6heccBYe57IR8uoW/JzZDylBL6LWU/PR59lnkbQqweZ+4WHRbp2HlKkKuKJw1rhQ743r6CSjMG78sVK1H5+HrZT3o2nwQwisVw8N/KriXGoGGrTvhCWDh7r1m81d2fs3G7lVXalpTr/gIZat6PGoqkJu3e1KWNHVtmruQJOWuM8/AOIwevrIXgDA0AVnYU7Pwzev6A+3+nr3fEAz82kkWgIHba8wCMreb+Pu/0U16YNe8Hb1svh/p5K8LO7sCXh6FX5ILhGVPno9RzZ9u87u9mJIqgjgzFfOY+xTfeT1ovrNHuVECVlxF/Ha6S1Y3LinPCQV+dVwIoTTTtAAAJEnpItoIU2ry8fFlKho1GgvtX8Q1W/2wrd/xEvrfzd1s/LzmIiIiov2M+XcmdNWZd80ABjWXV0ZF/ZFOKaOD7X7mKcyXgAAVS85V4aPKq05ngrbTnDqfaDSyV7P3qS4ON0hqua0zBIN50Qe8sbUETgRe1TOQ+reVxenb5zDAx0bYvWADW6fh7hVAGfvH6vQ/4h2hrjao30jm9MydZ9TG8IBABRNKt39zVbe2HsP+PgGWUdu3WOz/citezC7qroC8z7//KaZmkbnAODj64ces88icllPRJ6IdlrxEdJGGl+/4mbBdNUTPUzy0NcHNL3fHCkI3wrcMl+T+zoRkftbt/ZbNG3RRr6tHJJq7P9PmK+cx/lTx1D/weaFnqW0TeADOGa1qEI4aC6qOeoNp1SjfWukREXjYox0fLMXvhEREZWkyP0X7S4LafeA7n0KO5GDMtRbc9z5RIVUuukVEykvoLqyHPegak6cF+vnIbbbuTO3CuCKy50Gdo7uXx7eVOSYo/fATGiqNcN3AADahna12fb8ibMAgJBXtwAAIpcpxtV7S0NPRS+4yBNp2DJP6v12OV0K4ETvt2aVvXFm3mdy+Caq30SDTDHJQkqC9HyWHKni7ZZZaq4+e6h0GJn5bcEyInIPjnqNVPaujgtn9fvYtAky4aFWwQCA86eOIcdixs1VdXW31YZvAPDNMqnX5SEAvv+aAq8zJ6zxCz+Sv7xBpzeckjxEP//QWaN9a1yM+QvZF84CsA3gNnpJLzPP6gUA8LXZgoiIqORow7mIvRfQb/gLdrdXVr9pq9jCvgjHZUX4lpF2Bqcvq3tuHT5wAABgyv94/XrjVQBX7+xFULErbAGS3fPQQhYgmdNse5e7GuKV9zyEAVwxKO9vIio+2veSqPRo9VATHD56Ev616yI58bIcvilPRENe3YKtM40uP5eofKv46XJ52XjvOUD+5/HUZ+upZqmpUaehHMJBEbzB4gV4WTB7qCdmfptTtBdORKWevSENerKTEoD7pIkZxCQJkSfSXOrNpp2hNO2v31G92z9stlPOlCpEn70JAGjdsBqgGH4qHjNkjqOBNoDBQ6okSL++BxUqmRxuS0REVFQD+r2EjT+tgnYYanFzZQhp2Lhv8PSH3Z1ux3Ne91Us/7aFDPHKKwZwRKWYOBh+uXCpwypLeYal2dKBb+sPto91WTH0VMlkZ+hp2KZLcvUb5GGnlTD96RRpgcULU5dslbYd0wPwKlwJPBGVHc5m3crOTMOXC5eibWhXBDVsBORXvgmi+k0Zwmkr3+zNTor8v89Nsr9f4mLFW+ulCrZ5g6QgDq2lEE6qfANSogoCQNEXTlS/KRk8LDCaguWhr0RERMXJnH7BY0C/l1Tf77UzpHbqGOTwMc6dOa0b4B0+cABZjztuK9OyZhXEXM/CijPSBEZP29lu1n9i5f11+IBU7vE94hoGcERljLMhzo4mHdFzNe4CUFmqVFGeHCvDNz0ifBN/vzagAwyoUpinJqIySFkJp+09ciB/2PwDIW3lZdIkCdKwhDudndRZIGa9LV0ImPaNdHvUK/6ISdOvLkiJyh9u07mN7vrE81tRu34PhnBERHRXKL/T+/gGWUOe+MxmG20oJ9TYfQR4rGjPW2P3EQCQwzcAGDt8sqoib1l+n3KGKkTFiwEcURlQmA8/c/oFjx79F1oB4LHa9u/2R6UbAIB++ZUqYd3OweBdvaB3Egp6KolJF26ZrwEWda+lsAXLMHXyq/hqWy48PflBTeTOlJVwcHBs+m5emNU/pD3efP6fgKInm7PqN0cTJISe+sXu7KT29mN5t5etD84agZCGQYg8e0H3cSP3RiOkY2ub5QYPC7IyzLr3ISIiKk72PsdCnvjMzoV1AzbaeaxWbdsC2C7fFpV0PZ77Vb6v3nMqK/L4fZ7o7mAAR+TGUrKyUaNKZcxemoz7nU8WCOSfIDebbX9jedjpgmXyMuXfROT+XPlinhwZhfDAOqplyipbUYEmZie9W07NWgnMGgFL3EWc/BGo/YA0kUxoaBfEpCVjeo4Vc/ZK+6IM4nhcIyKikqb3eStGuwzo9xIAYNFXC+zeXxpCGuvw8VxZR0TFgwEckRsSH6CxCLIi3YrHanvgSHIeAKCFf2VAMRuqEHs5Axlx0olwVsYtVKkqDUtVVr/JEy9ozJy7CgbPSvzgJiJAcQz6bcOPVgDoPvsqts8MAAA87j0WyJ8cAQBO/ihVw9mbIEHZo61qEffj1Cxpyvss7IaI+05hpbxdDyf3JyIiKi20n01jh0+2236Gn2NEpQsDOCI3JnrC7Uq0ApCqPoyVMlCnaiXU9a3s8L5ZGam6yyPzK0U6PSr1eFod9hoATxhQsdj3n4jKNuVMpdFnb6JLaKjNNpWDGtq9v3aChKLOTqrsj6ntuQOdyRy02xEREZVW/LwiKjv4PytROWNvkobIZT2RESeFa0NWFoRzyYnXAAC5t81SBZxFmmVw5sZMeRsDKvLDn4gcEsee9j98rFp+8sdoNHm6YOino9lJAaBm0FPgxAhEREREVNYYSnoHiOjeMqdf8ND+uHrfmd/mAF4W6UfzmHdjX4nIfYjjRMvq/g63S4mKLpihVEfi+a0wmoILNdszEREREVFJYwBHRDCnX/AIeXULqgbazgQoVKgoTVX+3oZKeG9DJRhQUf4hInKFOf2Cx/JuLyOq/xSnQZwY7q7F2UmJiIiIqCxiAEdEsp3h4QCAtSMKJmjwr11L/luEcEqsfiOiwhCVtyKIs2f0rgM4cuwiIvdGq8I4zk5KRERERGURT5yJSGavP5weBm9EVBwKc9wRePwhIiIiorKGFXBEJHPlpLawfeOIiIpK71jD4w8REREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREREdkwmoKtRlOwtaT3g4iIiIjoXvAs6R0gIiKi8kOEbvHbegIAvJrHlvQuERERERHddR4lvQNERETkfoymYOtzAwbKt3v07wsA6BewBh7mGHm51aclAOCnqy9gzAvDkBQfy+8mREREROR2DCW9A0REROReRPgWffgY9u47iB79+yI+KQ3xSWmq8A0APMwx8DDHYOfOcCxZsxoclkpERERE7ohXmYmIiKhYKIM3y60szPhwFuKT0gAAi8I+UW17ZKHZ5v5Wn5aYur4uunQJZTUcEREREbkVVsARERHRHStM+AYAe4+kYe+RNNUyD3MMwgZdZjUcEREREbkdXlkmIiKiIits8Ka1fEw8OraobrOc1XBERERE5E5YAUdERERFcqfhGwCMWmKyqYSDohru2MkzrIYjIiIiojKPV5OJiIioUIojeNPjqBpuXnhHNG/SiNVwRERERFQm8QssERERucyV8C3Hkg0A8PSqXOjH55BUIiIiInJH/PJKRERETrla9Ra7aykMHhYAQJ7VC006vMQgjoiIiIjKPfaAIyIiIoeKOuTU4GHByX2rkJmeXKTnddQbjjOlEhEREVFZdVXEHQAADhFJREFUwqvGREREpEuEW/UbBRcqeDu++wvV7Wadxxd5H5aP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'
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
const walletFields=[
['coins','金币','#ffda88','用于兑换扭蛋币'],
['tokens','扭蛋币','#87ffe0','用于竞速、冒险扭蛋'],
['limitedTokens','限定币','#ffe9b5','用于限定扭蛋'],
['gears','齿轮','#bed6f6','重复转化所得，暂未开放用途']
]
let walletTip=null
function gearIcon(x,y){
g.save();g.translate(x,y)
for(const [dy,ink] of [[1,'#435e80'],[-1,'#afc5df']]){
g.save();g.translate(0,dy)
bevel(-7,-7,14,14,4,ink)
for(let k=0;k<8;k++){rect(-2,-9,4,4,ink);g.rotate(PI/4)}
g.restore()
}
bevel(-4,-5,8,9,3,'#eff6ff');bevel(-4,-5,8,8,3,'#506b89')
bevel(-3,-3,6,5,2,'#13243a');rect(-2,-10,4,2,'#f4faff')
g.restore()
}
function moneyIcon(i,x,y,scale=1){
g.save();g.translate(x,y);g.scale(scale,scale)
if(i===3)gearIcon(0,0)
else if(i===2)limitedCoinArt(0,0,10)
else tokenIcon(0,0,i===0)
g.restore()
}
function moneyHit(i,x,y,w,h,under=false){
bind(x,y,w,h,()=>{},walletFields[i][1])
Object.assign(buttons.at(-1),{money:i,under})
}
function openWalletTip(p){
const b=p.b
walletTip={i:b.money,x:b.x+b.w/2,y:b.under?b.y+b.h+9:b.y-67,under:b.under,page:screenId,until:Infinity}
buzz(7)
}
function drawWalletTip(){
const q=walletTip
if(uiTime>q.until||q.page!==screenId||hubPaused||drawer){walletTip=null;return}
const [key,name,ink,desc]=walletFields[q.i],w=218,x=limit(round(q.x-w/2),10,350-w),y=q.y
const py=q.under?y:y+58
g.save();g.globalAlpha=limit((q.until-uiTime)*7,0,1)
bevel(x,y+3,w,59,7,'#080e1d')
bevel(x,y,w,58,7,ink);bevel(x+1,y+1,w-2,56,6,'#142338')
shape([[q.x-6,py],[q.x+6,py],[q.x,py+(q.under?-6:6)]],ink)
moneyIcon(q.i,x+20,y+18,.87)
captionAt(name,x+36,y+18,14,ink,'left')
const text=String(book[key])
captionAt(text,x+w-12,y+18,min(14,166/text.length),ivoryMenu,'right')
rect(x+12,y+31,w-24,1,'#354b68')
captionAt(desc,x+w/2,y+44,14,'#eaf3ff')
g.restore()
}
function currencyBar(y,shop){
const gap=shop?68:90,left=shop?10:0
if(!shop){rect(0,y-10,360,20,'#142238');rect(0,y-10,360,1,'#30465c')}
for(let i=0;i<4;i++){
const [key,name,ink]=walletFields[i],x=left+gap*i,n=book[key]
const val=n>=1e8?floor(n/1e8)+'亿':n>=100000?floor(n/10000)+'万':String(n)
if(shop){
moneyIcon(i,x+12,y,.95)
captionAt(name,x+26,y-9,11,dimUI,'left')
captionAt(val,x+26,y+8,min(14,61/val.length),ink,'left')
}else{
if(i)rect(x,y-5,1,11,'#425672')
const size=min(13,(65-name.length*10.5)/max(.6,val.length*.63))
const width=17+name.length*10.5+4+val.length*.63*size
const start=x+round((gap-width)/2)
moneyIcon(i,start+7,y,.71)
captionAt(name,start+17,y,10.5,'#c2cee1','left')
captionAt(val,start+21+name.length*10.5,y,size,ink,'left')
}
moneyHit(i,x,shop?y-22:y-18,gap,shop?44:38,shop)
}
if(shop)paneButton(286,y-17,59,34,'兑换',()=>showExchange=true,'#83eddb')
}
function exchangePanel(){
buttons=[]
rect(0,0,360,720,'#050b18ce')
pad(23,214,314,294,'#182940','#72d5d7')
titleAt('兑换扭蛋币',180,255,24,ivoryMenu,'#3b9ca5')
tokenIcon(88,302,true);captionAt('100',125,302,20,'#ffd987');captionAt('兑换',180,302,15,dimUI);tokenIcon(229,302);captionAt('1',260,302,20,'#abffea')
captionAt('持有 '+book.coins+' 金币   /   '+book.tokens+' 扭蛋币',180,349,14,ivoryMenu)
moneyHit(0,63,280,92,44,false);moneyHit(1,212,280,80,44,false)
const n=floor(book.coins/100)
for(let j=0;j<2;j++)paneButton(44+141*j,381,132,44,j?'全部兑换 ×'+n:'兑换 1 枚',()=>{cash(j?Infinity:1);showExchange=false},'#82f4d9',n>0)
paneButton(44,444,273,39,'取消',()=>showExchange=false,skyUI,false)
}
function cabinetShell(pool,r,t,sig){
const dark='#0a1428',metal='#57738b',white='#f6fcf1',a=caseColors[r],led=sig.lit?sig.ink:a
const P=(c,...xy)=>shape(xy,c)
function mirrored(fn){for(const d of [-1,1]){g.save();g.translate(161,0);g.scale(d,1);fn();g.restore()}}
if(pool===1){
const h=sig.lit?sig.lit/5:0
for(let j=0;j<5;j++){
const x=123+j*20,col=sig.lit?(j<sig.lit?led:'#592636'):(j===floor(t*3)%5?'#ff4d36':'#8d2330')
ellipse(x,96,8,8,'#050a14');ellipse(x,96,6,6,col);rect(x-3,92,6,2,'#ffffff99')
}
for(const x of [20,306]){
rect(x-6,178,12,62,'#2a364d');rect(x-3,178,5,62,'#d3e0e8')
for(let j=0;j<7;j++){
const y=round(179+14*h+j*(8-h*2))
seg(x-9,y+5,x+9,y+1,'#6b241e',5);seg(x-9,y+3,x+9,y-1,'#ff714b',3);seg(x-8,y+2,x,y,'#ffe29d',1)
}
bevel(x-11,169+14*h,22,10,2,'#37455a');rect(x-9,170+14*h,18,3,'#b6d6eb')
}
return
}
if(pool===0){
const phase=(reduceMotion?0:t*.08)+(sig.lit||0)*.18+(crank?.handle||0)*1.4
function rotor(x,y,r,n,phi){
for(const [k,col] of [[1,'#112022'],[.94,'#805431'],[.88,'#d8a35b'],[.80,'#173431'],[.64,'#267369'],[.54,'#102b29']])ellipse(x,y,r*k,r*k,col)
for(let j=0;j<n;j++){
const z=phi+j*PI*2/n,u=sin(z),w=cos(z)
seg(x+u*r*.69,y+w*r*.69,x+u*r*.86,y+w*r*.86,w<0?'#ffe39b':'#b77937',r*.115)
if(!(j%3))seg(x+u*r*.32,y+w*r*.32,x+u*r*.61,y+w*r*.61,'#cf9857',r*.13)
}
ellipse(x,y,r*.36,r*.36,'#deb06a');ellipse(x,y,r*.29,r*.29,'#17332b')
const m=r*.23
P(sig.lit?led:'#6dffdc',[x-m,y],[x,y-m],[x+m,y],[x,y+m])
P('#effff5',[x-m,y],[x,y-m],[x,y])
}
rotor(163,107,37,24,phase)
for(const x of [35,291]){
rotor(x,310,24,15,-phase*1.6)
for(let j=0;j<3;j++)seg(x-5,245-j*33,x+8,240-j*33,sig.lit>j?led:'#60c4a6',2)
}
return
}else{
const jade='#37cbb2',hi='#b6ffe2',gold='#e9ac60',lacquer='#a62e36'
mirrored(()=>{
P('#805432',[0,74],[36,74],[81,91],[130,97],[159,79],[152,112],[131,124],[0,121])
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
captionAt(p?'重复赛车自动转为齿轮  ·  品质越高获得越多':'重复武器可升级  ·  限定币可抽四象',180,589,13,dimUI)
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
const gun=!!(floor(t*.32)%2),own=gun?book.relicKit.includes(j):book.fleet.includes(i)
if(own){if(gun)emblem(j,x,527,.82,t);else fleetPic(i,x,526,.7,t)}
else{
bevel(x-36,501,70,49,5,'#253143')
lockedPreview(x-37,498,74,59,()=>gun?emblem(j,x,527,.82,0):fleetPic(i,x,526,.7,0,2.35))
collectionLock(x+27,510,12)
}
captionAt(paintFleet[i]+' '+(Number(book.fleet.includes(i))+Number(book.relicKit.includes(j)))+'/2',x,558,12,fleetTints[i])
bind(x-38,498,74,73,()=>wardrobe(floor(t*.32)%2?j:i,!!(floor(t*.32)%2),'vault'),paintFleet[i])
}
captionAt(unlocked===8?'已集齐 8 / 8  ·  每抽获得 '+salvageGears[5]+' 齿轮':'集齐前不重复  ·  集齐后转齿轮    '+unlocked+' / 8',180,588,14,ivoryMenu)
const ready=seasonLive()
paneButton(26,605,308,37,!ready?'活动期间联网开放':'进入限定机   /   '+limitedFee+' 限定币一抽',ready?()=>openPool(2,2):null,c,ready)
if(ready)bind(25,249,310,241,()=>openPool(2,2),'四象限定扭蛋机')
}
function machineControls(t,{pool:p,r,sample,count,available}){
const c=p===2?tabColors[2]:caseColors[r]
if(p===2)giltLine(58,553,244,t,2)
if(!prize.demo)captionAt(p===2?'每抽 '+limitedFee+' 限定币  ·  集齐后每抽 '+salvageGears[5]+' 齿轮':book.legend?'优先使用传说币  ·  必得传说':poolNames[p]+'常驻  ·  每抽 1 扭蛋币',180,536,16,c)
captionAt(!available?(p===2?'竞速、冒险机均可抽到限定币':'扭蛋币不足，返回大厅可兑换'):p===2?'当前可抽 '+available+' 次':(sample?'试用不入库':'可抽 '+available+' 次')+'  /  传说 '+poolRates[2]+'%   神话 '+poolRates[3]+'%   限定币 '+poolRates[4]+'%',180,571,13,c)
for(let j=0;j<2;j++){
const n=j?5:1,x=16+168*j
if(available>=n)paneButton(x,589,160,41,j?'五连抽':'单抽',()=>{prize.count=n;prize.seen=null},c,count===n)
else if(j&&p===2)paneButton(x,589,160,41,'五连需 '+5*limitedFee+' 限定币',null,c,false)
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
wallet();inspectFrom=from;focusItem=i;showcase=gun?1:0;showPage('wardrobe');pairDemo=!gun&&i>=16&&book.guardGun===i-16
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
function exhibitTile(i,gun,x,y,w,h,c,sel,own,t,regular=false,receipt=false){
if(!regular&&(gun||i>=16))c=limitedGold
bevel(x,y,w,h,5,sel&&c===limitedGold?'#ffe7a9':sel?'#efffff':c+'85');bevel(x+1,y+1,w-2,h-2,4,c===limitedGold?'#0c0d11':sel?'#29435b':'#132238')
bevel(x+2,y+2,w-4,h-4,4,c+(sel?'40':'13'))
if(!regular&&(gun||i>=16))giltLine(x+6,y+1,w-12,uiTime);else rect(x+6,y+1,w-12,2,c)
const draw=()=>carouselArt(i,gun,x+w/2,y+h*(receipt?.48:.4),min(w/93,(h-17)/73)*(receipt?.88:1),2.32,regular)
if(!own)lockedPreview(x,y,w,h,draw,x+w/2,y+h/2,false,!regular&&(gun||i>=16))
else draw()
captionAt(regular?weapons[i]:itemName(i,gun),x+w/2,y+h-11,w<72?11:14,own?ivoryMenu:'#c1ccdc')
if(!own)collectionLock(x+w-11,y+12,13)
if(own&&!regular&&book[gun?'guardGun':'paintKit']===i){bevel(x+3,y+4,14,14,2,'#67ffda');seg(x+6,y+11,x+9,y+14,inkUI,2);seg(x+9,y+14,x+15,y+7,inkUI,2)}
}
const visualGrade=n=>n===1?0:n
const archiveCards=new Map()
let archiveArt=null
if(typeof globalThis.Image==='function'){
const atlas=new globalThis.Image()
atlas.onload=()=>{archiveArt=atlas;archiveCards.clear();idleView=null}
atlas.src=previewsPNG
}
function carArchive(prep=null){
const gun=prep?prep.gun:!!cabinet,filter=prep?prep.tier:gun?shelf:carFilter
const items=[]
function add(id,r,base,own,name){
r=base?0:visualGrade(r)
if((!prep||own)&&(filter<0||r===filter))items.push({id,r,base,own,name})
}
if(gun){
guardianGuns.forEach((n,i)=>add(i,5,false,book.relicKit.includes(i),n))
for(const i of liveGuns)add(i,grade(i),false,book.arms.includes(i),weapons[i])
}else{
for(let i=0;i<20;i++)if(i!==14)add(i,fleetGrade(i),false,book.fleet.includes(i),paintFleet[i])
for(let i=0;i<7;i++)add(i,0,true,book.owned.includes(i),names[i])
}
items.sort((a,b)=>b.r-a.r||a.base-b.base||a.id-b.id)
;[-1,5,4,3,2,0].forEach((r,i)=>{
const x=15+i*56,c=tierShade(r<0?7:r),on=r===filter
paneButton(x,132,51,33,gradeTags[r<0?7:r],()=>{
if(prep)prep.tier=on?-1:r
else{carFilter=shelf=on?-1:r;garageY=galleryY=0}
scrollY0=scrollV=0;idleView=null
},c,on,13)
if(!on&&r>=0&&r!==5)rect(x+12,163,27,2,c)
})
captionAt(filter<0?'按品质排列':gradeTags[filter]+'   '+items.filter(a=>a.own).length+' / '+items.length,16,186,13,ivoryMenu,'left')
captionAt(prep?'轻触装备':'轻触查看详情',344,186,12,dimUI,'right')
if(!items.length)captionAt('暂未收藏该品质的'+(gun?'武器':'车辆'),180,371,16,dimUI)
listArea(204,Math.ceil(items.length/4)*99-495)
if(!prep)garageY=galleryY=scrollY0
items.forEach(({id:i,r,base,own,name},j)=>{
const x=15+j%4*84,y=205+floor(j/4)*99-round(scrollY0),m=x+39
if(y>=700||y+92<=204)return
const rare=r===5,c=tierShade(r),custom=gun?rare:!base
const slot=chosenSlot(prep?.j||0,gun)
const basic=prep?(gun?loadGuns:loadCars)[prep.j]:gun?armIndex():book.car
const worn=own&&(custom?slot===i:slot<0&&basic===i)
const type=prep&&gun?damageClass(rare?guardianBase[i]:i):''
const counters=!!type&&[1,3,2][book.targets[0].id]===chassis(rare?guardianBase[i]:i)
const up=gun&&!rare&&own&&book.copies[i]>0&&book.levels[i]<6
const key=[gun,i,r,base,own,worn,up,gun&&!rare?book.levels[i]:0,type,counters].join('/')
let card=archiveCards.get(key)
if(!card){
const dst=g
card=deviceIO.surface();card.width=234;card.height=276
g=context2D(card);g.scale(3,3);g.imageSmoothingEnabled=false
try{
const x=0,y=0,m=39
bevel(x,y,78,92,6,worn?goldUI:rare?'#977749':'#344963')
bevel(x+1,y+1,76,90,5,rare?'#19191d':'#122136')
rect(x+9,y,60,2,c)
ellipse(m,y+53,24,5,'#080f1c')
g.save();g.beginPath();g.rect(x+1,y+3,76,58);g.clip()
const draw=()=>{
if(archiveArt){
const index=gun?(rare?27:31)+i:base?20+i:i
g.drawImage(archiveArt,index%8*156,floor(index/8)*116,156,116,x,y+3,78,58)
}else if(base)carPic(i,m,y+36,.68,2.32,0,false,0,0,false)
else carouselArt(i,gun,m,y+29,gun?.68:.65,2.32,gun&&!rare)
}
if(!own)lockedPreview(0,3,78,58,draw,39,32,false,rare)
else draw()
g.restore()
if(!own)collectionLock(68,12,12)
if(counters){bevel(43,5,32,16,3,'#134945');captionAt('克制',59,13,10,'#a5ffe6')}
captionAt(name,m,y+66,min(13,73/name.length),own?ivoryMenu:'#c1cee3')
captionAt(type||gradeTags[r]+(gun&&own&&!rare?'  Lv.'+book.levels[i]+(up?' ↑':''):''),m,y+82,10,c)
}finally{g=dst}
if(archiveCards.size>=68)archiveCards.delete(archiveCards.keys().next().value)
archiveCards.set(key,card)
}
g.drawImage(card,x,y,78,92)
if(rare)giltLine(x+9,y,60,uiTime)
const top=max(y,204)
bind(x,top,78,min(700,y+92)-top,()=>{
if(prep)return fitKit(prep,i,custom)
if(gun&&!rare){armView=i;transition(()=>showPage('weapon'));return}
if(!base)return wardrobe(i,gun,'garage')
selected=i;showPage('detail')
},name)
})
g.restore()
if(!prep&&filter===5)paneButton(15,628,329,51,'进入四象限定机',()=>{poolTab=2;vault()},limitedGold)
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
if(item.coin)limitedCoinArt(180,273,78*max(0,rise));else{
g.save();g.translate(180,273);g.rotate(.17*(1-p)**2)
const scale=.83+.17*rise
g.scale(scale,scale);g.translate(-180,-273);modelStage(id,gun,273,2.32,t);g.restore()
}
if(!reduceMotion&&p<1)ringMyth(180,273,round(151*p),.75,c,3,5)
titleAt(item.coin?'限定币 ×1':itemName(id,gun),180,420,27,'#fffef2',c)
if(item.gears){
const cx=180-round(String(item.gears).length*4)
captionAt('重复转化',cx-13,457,14,dimUI,'right')
moneyIcon(3,cx+4,457,.9)
captionAt('齿轮 +'+item.gears,cx+20,457,15,walletFields[3][2],'left')
}else captionAt(item.coin?'四象限定机专用  ·  持有 '+book.limitedTokens:gun?guardianText[id]:'已加入赛车图鉴',180,457,15,ivoryMenu)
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
exhibitTile(id,gun,x,491,w-4,89,tierShade(tier),pos===j,true,0,false,items.length>1&&!!items[j].gears)
if(items.length>1&&items[j].gears){
bevel(x+2,493,w-8,17,3,'#102036')
moneyIcon(3,x+12,502,.64);captionAt('+'+items[j].gears,x+w/2+6,502,11,'#ceebff')
}
if(done)rewardHit(x,491,w-4,89,j,itemName(id,gun))
})
const total=done&&items.length>1?items.reduce((s,o)=>s+(o.gears||0),0):0
captionAt(total?'齿轮合计  +'+total+'    ·    长按奖品查看详情':done?(item.coin?'已自动保存':items.length>1?'点选切换  ·  长按奖品查看详情':'长按奖品查看详情'):'正在揭晓',180,606,14,total?'#bed6f6':dimUI)
if(done){
if(!item.coin)rewardHit(15,134,330,342,pos,'奖品详情')
if(items.length===1)prizeActions(c)
else{
paneButton(15,641,155,50,'返回大厅',vault,c,false)
if(item.coin)paneButton(184,641,160,50,'查看限定机',()=>{poolTab=2;vault()},limitedGold)
else paneButton(184,641,160,50,'查看与装备',()=>inspectReward(pos),c)
}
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
pageTop('收藏室',cabinet?(ownedGuns().length+book.relicKit.length)+' / '+(liveGuns.length+4)+' 件':(book.owned.length+book.fleet.length)+' / 26 辆')
for(let i=0;i<2;i++)paneButton(16+i*168,81,159,40,i?'武器':'车辆',()=>{
if(i===cabinet)return
const r=cabinet?shelf:carFilter
cabinet=i;carFilter=shelf=r;garageY=scrollY0=scrollV=0;compareWith=-1
},'#8edfdc',i===cabinet,17)
carArchive()
}
function plotGun(k,level,age){
const old=age<2.25
const base=weaponStats(k,level),other=weaponStats(k,old?level-1:min(6,level+1))
const show=level<6||old,prog=old&&!reduceMotion?limit(age/.72,0,1):1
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
captionAt(old?'已提升':show?'下一级':'已满级',331,397,12,goldUI,'right')
captionAt('当前',245,397,12,skyUI)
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
const k=armView,own=book.arms.includes(k),lv=book.levels[k],n=book.copies[k]
const age=upgradeFX?.k===k?uiTime-upgradeFX.at:10,major=upgradeFX?.major
if(dossier){drawFile(k);return}
pageTop(weapons[k],damageClass(k)+' · '+metalNames[grade(k)]+'  Lv.'+lv,()=>{
compareWith=-1
transition(()=>fromPrize?returnClaim():showPage('garage'))
})
if(previewGun)firingRange(k)
else{
turntable(207,angleShow)
const y=188+round(sin(t*3)*3)
g.save();g.beginPath();g.rect(10,72,340,247);g.clip()
if(own)weaponRig.display(k,180,y,angleShow,0)
else lockedPreview(10,72,340,247,()=>weaponRig.display(k,180,188,angleShow,0,true),180,195.5,false,false)
if(age<1&&!reduceMotion){
for(let i=0;i<16;i++){
const a=i*PI/8+.3*t,r=10+Math.abs(.42-age)*(major?365:277)
seg(180+r*cos(a),y+r*sin(a)*.68,180+(r+13)*cos(a),y+(r+13)*sin(a)*.68,i%2?goldUI:ivoryMenu,2)
}
ringMyth(180,y,round(110*age),.78,skyUI,2,6)
}
g.restore();if(own)handleSpin(t)
if(age<1.55)titleAt(major?'结构进化  ·  Lv.'+lv:'升级成功  ·  Lv.'+lv,180,98,20)
else captionAt(gunDesign[k][2],180,295,13,ivoryMenu)
}
btn(previewGun?17:182,332,158,37,previewGun?'返回模型':'实战演示',()=>{previewGun=!previewGun;rangeDemo=null},!previewGun)
if(previewGun)captionAt('满阶特效预览',262,350,14,skyUI)
else{
btn(18,332,153,37,'装备简介',()=>{
velocity=0;dossier=1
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
if(own&&lv<6&&n&&!previewGun&&age>=.85)btn(166,637,179,52,'升级  −1 同款',()=>upgradeGun(k,lv),true)
else{
pad(166,637,179,52,'#1a2a42','#3f566d')
captionAt(!own?'未解锁':lv===6?'已满级':!n?'缺少同款 ×1':previewGun?'请返回模型':'装配中…',255,664,15,dimUI)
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
if(kind==='kit'){
const name=coPilot?(p.j+1)+'P 战备':'我的战备'
pageTop(p.gun?'选择武器':'选择车辆',name,closePicker)
pad(15,81,330,40,'#142339','#3a5369')
const boss=bosses[book.targets[0].id]
captionAt(boss[0],28,101,16,ivoryMenu,'left')
captionAt('弱点  ·  '+boss[3],330,101,15,skyUI,'right')
carArchive(p);return
}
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
carPic(k,m,y+51,1.14,2.35,0,!book.owned.includes(k),0,0,false)
if(!book.owned.includes(k))collectionLock(x+w-13,y+14,14)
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
if(book.arms.includes(k))weaponRig.display(k,180,182,2.35,2)
else lockedPreview(34,112,292,144,()=>weaponRig.display(k,180,182,2.35,2),180,184,false,false)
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
g.drawImage(toothDrum(s.spin+(s.trimSpin||0)+q.phase,q.deep),q.x-12,q.y-19)
if(!reduceMotion&&s.stress>.15){
const a=s.spin+(s.trimSpin||0)+q.phase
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
return {enemy,axe,mask,gem,bake,p,crest,armor,mantle,fist,tyre}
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
return {draw,head,body,hand,fan,snake}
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
return {draw,head,collar}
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
const mistMaps=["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"]
const chains=(()=>{
let buf,active,owner,index=-1
function prepare(){
if(buf||!audio?.createBuffer)return
const rate=24000,b=audio.createBuffer(1,rate*2.5,rate),pcm=b.getChannelData(0)
let state=37
const hit=(at,root,weight)=>{
let phase=0,chip=0
for(let i=0;i<rate*.41;i++){
const t=i/rate,k=round((at-1.45)*rate)+i
if(k>=pcm.length)break
if(i%5===0){state=(Math.imul(state,1664525)+1013904223)>>>0;chip=state/2147483648-1}
phase+=root*(1+1.3*Math.exp(-48*t))/rate
const body=(1-4*Math.abs(phase%1-.5))*Math.exp(-13*t)
const rim=(Math.sign(sin(phase*PI*9.4))*.26+Math.sign(sin(phase*PI*15.1))*.14)*Math.exp(-35*t)
pcm[k]+=min(1,t*1300)*weight*round((body+rim+chip*.44*Math.exp(-52*t))*48)/48
}
}
for(let n=0;n<2;n++){
for(let j=0;j<4;j++)hit(1.56+n+j*.089,145+j*20,.15+j*.037)
hit(1.92+n,90-14*n,.82);hit(1.974+n,158,.43);hit(2.061+n,132,.24)
}
for(let j=0;j<6;j++)hit(3.36+j*.073,133+j*26,.14+j*.035)
hit(3.84,72,.66)
buf=b
}
function stop(){
if(active){active.stop();active=null}
owner=null;index=-1
}
function check(){
if(owner&&(screenId!=='capsule'||prize!==owner||owner.skipCeremony||!sound))stop()
}
function sync(n,t){
if(reduceMotion||!audio||!sound||paused||hubPaused)return
if(prize!==owner||n!==index){stop();owner=prize;index=n}
if(t<1.45){prepare();return}
if(active||t>=3.94)return
prepare()
if(!buf)return
const s=audio.createBufferSource(),amp=audio.createGain()
s.buffer=buf;amp.gain.value=.134
s.connect(amp);amp.connect(audio.destination)
s.start(audio.currentTime,t-1.45);active=s
}
return {sync,check}
})()
const fourWinds=(()=>{
const TAU=2*PI,ink='#070c1b',ivory='#ffefbb',gold='#ecb659',brass='#965029',wine='#841b23'
const sat=x=>limit(x,0,1),ease=x=>{x=sat(x);return x*x*(3-2*x)}
const rnd=i=>{const n=sin(i*923.73+17)*7183;return n-floor(n)}
const colors=[
['#030f24','#083452','#0a7384','#5acdc7','#c1fdef','#226074','#123950','#0a2037','#1cdacc','#ffb455'],
['#0a0f29','#243a76','#687ecc','#d7eaff','#fffdfa','#8c9dda','#394b80','#131d40','#acddff','#ffc178'],
['#1a102e','#712141','#da4636','#ffaa42','#fff0ad','#c25342','#813238','#331833','#ff682c','#ffe37a'],
['#030b24','#0b2859','#2257a0','#49bdd0','#ccfcff','#275885','#122957','#0b1637','#57a9ff','#88ffed']
]
function ramp(y,h,a){const grad=g.createLinearGradient(0,y,0,y+h);a.forEach((c,i)=>grad.addColorStop(i/(a.length-1),c));g.fillStyle=grad}
function halo(x,y,r,c,a=1){
g.save();g.globalAlpha*=sat(a)
const b=g.createRadialGradient(x,y,1,x,y,r);b.addColorStop(0,c);b.addColorStop(.52,c+'52');b.addColorStop(1,c+'00')
g.fillStyle=b;g.fillRect(x-r,y-r,r*2,r*2);g.restore()
}
function disk(x,y,r,c,w=1,start=0,end=TAU){
g.beginPath();g.arc(x,y,r,start,end);g.lineWidth=w;g.strokeStyle=c;g.stroke()
}
function pin(x,y,c){rect(x-2,y-2,5,5,ink);rect(x-1,y-1,3,3,c);rect(x-1,y-1,2,1,ivory)}
function layer(x,y,z,a,fn){
g.save();g.translate(x,y);g.rotate(a);g.scale(z,z);fn();g.restore()
}
function paint(w,h,fn){
const screen=g,c=deviceIO.surface();c.width=w;c.height=h
try{g=context2D(c);g.imageSmoothingEnabled=false;fn()}finally{g=screen}
return c
}
const atlas=[]
function pagoda(x,y,w,n,k,c){
const color=colors[k][9]
for(let i=0;i<n;i++){
const u=round(w*(1-.11*i)),r=round(u*.61),l=round(u*.38)
rect(x-r,y-l,2*r,l+3,c)
for(let j=-2;j<=2;j++)if(rnd(i*15+x+j)>.23)rect(x+round(j*r*.4),y-l+1,max(1,round(u*.08)),max(1,l-3),color)
y-=l
shape([[x-u,y-4],[x-u*.74,y-2],[x-u*.34,y-u*.27],[x,y-u*.55],[x+u*.34,y-u*.27],[x+u*.74,y-2],[x+u,y-4],[x+u-3,y+1],[x-u+3,y+1]],c)
for(let d of [-1,1]){
seg(x,y-u*.53,x+d*u*.39,y-u*.21,color)
seg(x+d*u*.39,y-u*.21,x+d*(u-3),y-2,k===1?'#efffff':colors[k][5])
rect(x+d*(u-2),y,1,3,color)
}
y-=round(.35*u)
}
rect(x-1,y-10,2,12,c);rect(x-2,y-5,4,1,color)
}
function back(k,p){
const sky=paint(240,330,()=>{
ramp(0,191,[p[0],p[1],p[2],p[3],p[4]]);g.fillRect(0,0,240,235)
for(let j=0;j<210;j++){
const x=rnd(j)*240,y=rnd(j+8)*119
rect(x,y,j%17?1:2,1,p[4]+(j%3?'6d':'cc'))
}
if(k===3)for(let i=0;i<240;i++){
const y=53+sin(i*.047)*9+15*sin(i*.026)+rnd(i)*5
ramp(y-35,59,['#62dacf00','#3fffc280','#62dacf00'])
g.fillRect(i,y-35,1,60)
}
const x=[50,172,111,62][k],y=[82,76,94,77][k],r=[24,31,47,24][k]
halo(x,y,r*2.3,p[4],.7)
ellipse(x,y,r,r,p[4])
if(k===3)ellipse(x+8,y-6,r-1,r-1,p[1])
if(k===2)for(let j=0;j<15;j++)rect(x-r,y+5+j*3,r*2,1,'#ff9a4252')
for(let j=0;j<35;j++){
const x=rnd(j+23)*285-33,y=65+rnd(3*j)*74
rect(x,y,12+rnd(j)*49,1,p[4]+'5a');rect(x+8,y+1,11+rnd(7*j)*17,1,p[3]+'52')
}
for(let row=0;row<4;row++){
const phase=k*51+row*23,amps=k===1?1.65:k===3?1.25:.85
let last=0
for(let i=0;i<240;i++){
const h=i+phase
const ridge=Math.abs(sin(h*.047))+Math.abs(sin(h*.097))*.32+Math.abs(sin(h*.17))*.15
const y=round(120+row*17+22*(1-Math.abs(i/120-1))-amps*25*ridge+rnd(i+phase)*3)
rect(i,y,1,198-y,row===3?ink:p[5+row])
const light=last>y,cap=k===1||k===3
rect(i,y,1,cap?max(1,(light?4:1)+rnd(i)*6-row):light?2:1,cap?p[4]+'c4':p[3]+'78')
if(cap)for(let d=2;d<10;d+=3)rect(i+d,y+d*2,1,1,p[4]+'8e')
last=y
}
}
if(k===0){pagoda(28,146,18,4,k,ink);pagoda(211,145,11,3,k,ink)}
if(k===1)for(let j=0;j<47;j++){
const x=(j*31)%240,y=144+rnd(j)*24,ht=14+33*rnd(j*3)
rect(x,y-ht,2,ht,ink)
for(let n=1;n<8;n++){
const w=round(n*.17*ht*.21),Y=y-ht+n*.105*ht
shape([[x-w,Y+5],[x,Y-7],[x+w,Y+5],[x,Y+2]],ink)
seg(x-w,Y+4,x,Y-6,p[5])
}
}
if(k===2){
for(let j=0;j<18;j++)pagoda(16*j-9,166+17*rnd(j),13+3*rnd(j+1),j%5===0?4:2,k,p[7])
pagoda(37,175,26,4,k,ink);pagoda(207,175,23,3,k,ink)
}
if(k===3)for(let d of [-1,1])for(let j=0;j<5;j++){
const x=120+d*(54+j*16),y=95+rnd(j*d)*47
shape([[x-9,171],[x,y+13],[x+6*d,y],[x+9,171]],p[6])
seg(x+6*d,y,x,160,p[3],2)
rect(x-5,150,10,32,ink)
}
ramp(161,77,[p[6],p[7],ink]);g.fillRect(0,161,240,90)
for(let i=0;i<290;i++){
const X=rnd(2*i)*240,Y=rnd(i+17)*61
rect(X,161+Y,rnd(i)*14+1,1,(Math.abs(X-x)<12+Y*.25?p[4]:p[3])+(i%3?'62':'34'))
}
for(let j=0;j<9;j++){
const u=j/8,w=24+u*102,Y=168+u*u*67
rect(120-w,Y,w*2,18,ink);rect(120-w,Y,w*2,2,p[6])
rect(120-w,Y,3,1,p[4]);rect(118+w,Y,3,1,p[4])
}
ramp(227,95,[ink,p[0],ink]);g.fillRect(0,227,240,110)
for(let i=0;i<75;i++)rect(rnd(i*14)*240,rnd(i*9)*64+220,rnd(i)*28,1,p[3]+'16')
})
const near=paint(240,302,()=>{
for(let d of [-1,1]){
g.save();g.translate(d===1?0:240,0);g.scale(d,1)
const y=d===1?80:102
for(let i=0;i<7;i++){
const x=5+i*4,v=y+i*2
rect(x,v,3,122,ink);rect(x,v,1,94,p[6])
}
rect(1,y+4,25,120,p[7]);rect(5,y+4,14,124,ink)
for(let n=0;n<9;n++){
const v=y+8+n*12
rect(9,v,6,6,p[6]);rect(10,v+1,4,4,ink);rect(11,v+2,2,2,p[9])
}
for(let i of [-3,0,4,9,91,97,101]){
rect(0,y+i,31,4,ink);rect(0,y+i,30,1,i===0||i===97?gold:p[6])
}
rect(24,y+5,1,81,p[5]);rect(26,y+17,1,29,gold)
for(let i=0;i<32;i++){
const x=i*2,y=199+x*.67+rnd(i+d)*8
rect(x,y,3,48,ink);rect(x,y,2,2,k===1?p[5]:p[6])
}
for(let i=0;i<25;i++){
const x=rnd(i+d*7)*52,y=213+.63*x-rnd(i)*11
seg(x,y,x+3,y-9,ink,2)
}
for(let i=0;i<8;i++){
const x=i*8,Y=50+sin(i*.8)*5-2*i
seg(x,Y,x+10,Y-3,ink,3)
for(let j=0;j<6;j++){
const u=x+8*rnd(i*6+j),v=Y-3-j*1.8
rect(u,v,9,4,k===2?'#37152b':ink)
rect(u,v,5,1,k===1?p[5]:k===2?p[2]:p[6])
}
}
g.restore()
}
})
return {sky,near}
}
function weather(k,t,p,front,power){
const wind=k===1?-1:1
for(let j=0;j<(front?32:61);j++){
const u=(rnd(j*3)+t*((front?.33:.12)+rnd(j)*.22))%1
const x=round((rnd(j+319)*240+wind*u*53+5*sin(2*t+j)+240)%240),y=round(42+u*221)
if(front&&Math.abs(x-120)<48&&Math.abs(y-162)<57)continue
let c=p[4]+(front?'ce':'69')
if(k===0){const yy=44+((u*4)%1)*199;seg(x,yy,x-2,yy+(front?10:6),c)}
if(k===1)rect(x,y,front&&j%2?2:1,front?2:1,c)
if(k===2){
const l=270-y+36
rect(x,l,1+(j%5===0),j%3?2:4,j%2?gold:'#ff6930')
if(front&&j%7===0)rect(x+1,l-1,1,1,ivory)
}
if(k===3){const l=276-y;rect(x,l,1,j%7?1:3,c);if(j%7===0)rect(x-1,l+1,3,1,c)}
}
if(front)return
if(k===0&&power>.3){
let x=35+round(136*rnd(floor(t*9))),y=32
for(let j=1;j<=13;j++){
const X=x+(120-x)/(14-j)+round(14*sin(j+floor(t*11))),Y=32+9*j
seg(x,y,X,Y,p[8]+'80',3);seg(x,y,X,Y,p[4]);x=X;y=Y
}
}
for(let d of [-1,1])for(let i=0;i<4;i++){
const u=(t*.14+i*.25)%1,x=120+d*(45+65*u),y=176+u*27
rect(x-11,y,20,1,p[3]+'74');rect(x-6,y+2,11,1,p[4]+'a5')
}
}
function metalwork(k,p){
const brassRing=paint(156,156,()=>{
g.translate(78,78)
for(let [r,c] of [[72,ink],[69,brass],[67,ivory],[66,gold],[65,'#512e2a'],[64,ink],[56,brass],[55,gold],[54,ivory],[53,ink]])ellipse(0,0,r,r,c)
for(let j=0;j<48;j++){
const a=TAU*j/48
layer(0,0,1,a,()=>{
if(j%6===0){
bevel(-4,-65,9,10,2,brass);rect(-2,-64,5,7,gold);rect(-1,-63,3,4,p[5])
}else{
rect(-2,-63,1,j%2?5:3,gold)
rect(0,-63,2,1,ivory);rect(1,-62,1,4,brass)
rect(-1,-59,2,1,gold)
}
})
}
disk(0,0,68,ivory,1,3.62,5.53);disk(0,0,66,brass,1,.1,2.96)
g.globalCompositeOperation='destination-out';ellipse(0,0,52,52,ink)
})
const hub=paint(136,136,()=>{
g.translate(68,68)
for(const [r,c] of [[52,ink],[50,p[8]],[49,p[6]],[47,ink],[45,gold],[44,brass],[43,ink],[41,p[6]],[38,p[7]],[32,p[0]]])ellipse(0,0,r,r,c)
for(let j=0;j<8;j++){
layer(0,0,1,j*PI/4,()=>{
for(let n=0;n<3;n++){
const y=-39+4*n,w=13-2*n
rect(-w,y,w*2,2,n?gold:ivory)
if(j&(1<<n))rect(-2,y,4,2,p[7])
}
rect(-1,-49,2,4,ivory)
pin(0,-26,p[8])
})
}
disk(0,0,22,brass,2);disk(0,0,21,ivory)
for(let d of [-1,1]){
rect(0,-51,1,101,ink)
for(let y of [-22,22]){
const x=d*23-6
bevel(x,-5+y,13,11,3,ink);bevel(x+1,-4+y,11,9,3,gold)
bevel(x+2,-3+y,9,7,2,brass);pin(x+6,y,p[4])
}
}
})
const writ=paint(44,133,()=>{
g.translate(22,66)
shape([[-17,-57],[17,-57],[17,58],[0,50],[-17,58]],ink)
shape([[-15,-55],[15,-55],[15,55],[0,47],[-15,55]],brass)
shape([[-14,-54],[14,-54],[14,52],[0,45],[-14,52]],ivory)
for(let j=-51;j<49;j+=3)rect(-13+14*rnd(j),j,6+6*rnd(j+86),1,'#c58c422c')
for(let d of [-1,1]){
rect(11*d,-51,1,98,wine);rect(9*d,-50,1,96,gold)
seg(0,41,11*d,47,wine)
}
for(let y of [-50,29]){
for(let d of [-1,1]){
seg(0,y+6,d*7,y+1,wine);seg(0,y+11,d*7,y+6,wine)
rect(d*5-1,y+9,2,3,brass)
}
}
for(let y of [-36,16]){
rect(-1,y,2,13,wine);rect(-7,y+3,15,2,wine);rect(-5,y+9,11,1,wine)
rect(-5,y+3,2,5,wine);rect(4,y,2,5,wine)
seg(-6,y+12,5,y+5,wine)
}
bevel(-18,-17,37,34,4,ink);bevel(-17,-16,35,32,4,gold)
bevel(-16,-15,33,30,4,'#8b1b19');bevel(-14,-14,29,27,3,'#c22c1b')
for(let d of [-1,1]){
rect(14*d,-11,1,22,ivory);rect(-12,12*d,25,1,ivory)
}
for(const [x,y,w,h] of [[-8,-10,2,10],[-12,-7,10,2],[-12,-2,11,2],[-8,1,2,8],[-12,3,10,2],[0,-5,12,2],[7,-10,2,19],[3,8,6,2],[1,0,2,2],[3,2,2,2]])rect(x,y,w,h,ivory)
for(let i=0;i<11;i++)rect(i-12,9-floor(i/4),1,2,ivory)
for(let y of [-58,56]){
bevel(-20,y-3,41,7,2,ink);rect(-17,y-2,35,4,brass);rect(-17,y-2,35,1,ivory)
rect(-14,y,29,1,gold)
for(let d of [-1,1])pin(18*d,y,gold)
}
})
return {brassRing,hub,writ}
}
function cable(x,y,X,Y,u,t,p){
if(u>=1)return
const along=q=>{
const f=u+(1-u)*q
return [X+(x-X)*f,Y+(y-Y)*f+sin(PI*q)*(8+2*sin(t*3)+u*13)*(1-u)]
}
const count=max(1,round(Math.hypot(x-X,y-Y)*(1-u)/10))
for(let j=count;j>0;j--){
const [a,b]=along(j/count),[c,d]=along((j-1)/count)
const len=Math.hypot(c-a,d-b)
layer(a,b,1,Math.atan2(d-b,c-a),()=>{
const h=j%2?3:2
bevel(-2,-h-1,len+5,h*2+3,2,ink)
bevel(-1,-h,len+3,h*2+1,2,brass)
rect(1,-h,len,1,ivory);rect(0,h-1,len+1,1,gold)
if(h===3)rect(1,-1,len-1,3,ink)
rect(-1,-1,3,2,gold);rect(0,-1,2,1,ivory)
})
}
if(u>0){
const [a,b]=along(0)
halo(a,b,21,p[8],.75);rect(a-2,b-2,5,5,ivory)
for(let i=1;i<8;i++)rect(a+sin(i*4)*26*u,b+cos(i*4.5)*25*u+18*u*u,2,2,i%2?gold:p[4])
}
}
function pendant(x,y,s,t,p){
const X=round(x+4*sin(t*2.8+s)),Y=round(y+13+2*sin(t*3+s))
seg(x,y,X,Y,brass,2);pin(X,Y,p[8])
for(let i=-1;i<=1;i++){
const z=X+round(i*2+2*cos(t*3+s))
seg(X,Y+3,z,Y+13+i,'#a92224',2);seg(X,Y+4,z,Y+10+i,'#ff8041')
}
rect(X-2,Y+4,5,2,gold)
}
function lock(k,t,p,a){
const born=ease((t-.18)/.95),heat=ease((t-1.1)/2.74)
const unlock=ease((t-3.87)/.77),burst=ease((t-4.53)/.72)
if(!born||burst===1)return
const cy=154+round(2*sin(t*2.9)+9*(1-born))
const yank=ease((t-1.86)/.34)+ease((t-2.86)/.34)
g.save();g.globalAlpha=born
g.translate(120,cy)
const size=.65+.29*born+.024*yank+.08*unlock
g.scale(size,size)
halo(0,0,102,p[8],.24+.36*heat)
for(let d of [-1,1])for(let r of [-1,1]){
const u=ease((t-(r*d===1?1.92:2.92))/.48)
cable(136*d,88*r,41*d,36*r,u,t,p)
}
const phi=1.03*(1-born)-yank*PI/4-unlock*PI/2
for(let d of [-1,1]){
g.save()
g.translate(round(d*142*burst),-8*sin(PI*burst));g.rotate(d*burst*.45)
g.beginPath();g.rect(d<0?-90:0,-91,90,182);g.clip()
g.save();g.rotate(phi);g.drawImage(a.brassRing,-78,-78);g.restore()
g.drawImage(a.hub,-68,-68)
disk(0,0,51,p[4],2,-PI*.5,-PI*.5+TAU*heat)
if(heat>.05){
for(let j=0;j<8;j++){
const ray=j*PI/4+phi,l=heat*(.6+.4*sin(4*t+j))
halo(61*cos(ray),61*sin(ray),11,p[8],l*.68)
}
const theta=TAU*heat-PI*.5
halo(51*cos(theta),51*sin(theta),13,p[8],.85)
}
if(burst>0)halo(0,0,47,p[4],.78*burst)
g.restore()
}
if(unlock<1){
const top=round(-65+132*unlock)
g.save();g.beginPath();g.rect(-24,top,48,139);g.clip()
g.drawImage(a.writ,-22,-66)
g.restore()
for(let d of [-1,1])pendant(d*16,57,d,t,p)
if(unlock>0){
halo(0,top,29,p[8],.74)
for(let j=-19;j<=19;j++){
const u=rnd(j+floor(t*24))
rect(j,top-u*4,1,4+4*u,p[8]);rect(j,top-1,1,3,ivory)
if(j%3===0)rect(j+sin(t*6+j)*8,top-u*26,2,2,gold)
}
}
}
if(unlock>.6){
const f=ease((unlock-.6)*2.5)
halo(0,0,42+burst*66,p[4],f)
halo(0,0,20+31*burst,ivory,.85*f)
}
g.restore()
}
const veils=[]
function vision(k,p,v){
if(v<-.14||v>2.98||reduceMotion)return
if(!veils[k]){
const palette='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'
veils[k]=paint(196,117,()=>{
const rgba=g.createImageData(196,117)
const tint=[[30,243,220],[148,185,255],[255,127,38],[78,185,255]][k]
let nl=0,n=0,b=0
for(const c of mistMaps[k]){
const code=palette.indexOf(c)
if(code<0)break
b=(b<<6)|code;nl+=6
if(nl<8)continue
const x=(b>>>(nl-=8))&255,q=(x&15)/15
for(let h=0;h<=x>>4;h++){
for(let j=0;j<3;j++)rgba.data[n++]=tint[j]+(255-tint[j])*q*q
rgba.data[n++]=255*q
}
}
g.putImageData(rgba,0,0)
})
}
const crest=ease((v+.14)/.74)*(1-ease((v-1.34)/1.64))
const eyes=[[[119,56]],[[115,60],[137,60]],[[171,43]],[[55,31]]][k]
g.save()
g.globalAlpha=crest*.64
ramp(37,141,[ink+'00',p[0],p[0],p[0],ink+'00'])
g.fillRect(0,37,240,141)
g.globalAlpha=crest*(k===2?.92:.79)
g.drawImage(veils[k],22,48)
g.globalAlpha=crest
const glint=ease((v-.28)/.34)*(1-ease((v-.79)/.86))
for(let [x,y] of eyes){
halo(x+22,y+48,11,p[8],.72*glint)
if(glint>0){
g.save();g.globalAlpha*=glint
rect(21+x,48+y,3,1,ivory);rect(22+x,48+y,1,1,'#ffffff')
g.restore()
}
}
for(let i=0;i<17;i++){
const a=(rnd(i+56)+v*.23)%1,x=120+(i%2?1:-1)*113*a
rect(x,127+24*rnd(i)-8*v,5+14*rnd(i+94),1,p[4]+'40')
}
g.restore()
}
let plane
function lantern(x,y,t){
layer(x,y,1,sin(t*2.6+x)*.055,()=>{
rect(-1,-9,2,12,ink)
halo(0,13,22,'#ff8132',.47+.08*sin(t*6))
rect(-5,3,10,16,ink);rect(-6,6,12,10,wine)
rect(-4,5,8,12,'#ed4423');rect(-3,6,6,10,'#ff9138')
rect(-1,6,2,10,ivory);rect(-4,3,8,1,gold);rect(-3,18,6,1,gold)
rect(-1,19,2,4,brass);rect(-2,23,4,7,wine);rect(-1,23,1,5,'#ed4423')
})
}
function show(o,k,t,v,ui,verse,name,n){
const p=colors[k],a=atlas[k]||(atlas[k]={...back(k,p),...metalwork(k,p)})
if(!plane)plane=paint(240,330,()=>{})
const dst=g,hit=max(0,1-Math.abs(t-1.96)*5,1-Math.abs(t-2.96)*5,1-Math.abs(t-4.63)*4)
chains.sync(n,t)
if(!reduceMotion&&v<0&&t>=1.92){
const i=t>=3.87?2:t>=2.92?1:0
if(prize.latch!==3*n+i){
prize.latch=3*n+i
if(i===2)airFx(390,1940,.67,.048)
else buzz(i?21:15)
}
}
if(!reduceMotion&&v>=0){
const stage=v>=.73?1:0
if(prize.arrival!==n*2+stage){
prize.arrival=n*2+stage
if(!stage){
airFx([270,3900,680,130][k],[1920,410,3950,740][k],.54,.076,1.7)
play([112,1310,451,71][k],[37,145,1720,32][k],.46,[.056,.028,.023,.084][k])
}else{
airFx(o.gun?3300:880,200,.18,.06)
play(o.gun?1730:102,o.gun?680:44,o.gun?.16:.29,o.gun?.023:.069)
buzz(o.gun?6:13)
}
}
}
try{
g=context2D(plane);g.imageSmoothingEnabled=false
g.drawImage(a.sky,0,0)
vision(k,p,v)
weather(k,t,p,false,hit)
g.drawImage(a.near,0,0)
for(const x of [22,218])lantern(x,44,t)
if(hit)halo(120,154,148,p[4],.63*hit)
if(v>-.36){
const flash=1-ease((v+.05)/.58)
halo(120,154,104,p[4],flash)
halo(120,180,96,p[8],.44+.12*cos(t*4))
for(let i=0;i<42;i++){
const f=(rnd(i)+t*.39)%1,h=i*2.4,r=30+f*89
const x=120+r*cos(h),y=162+r*sin(h)
if(flash>.1)seg(x,y,x+18*flash*cos(h),y+18*flash*sin(h),p[4]+'aa')
else rect(x,y,1,2,i%3?p[4]:gold)
}
}
lock(k,t,p,a)
weather(k,t,p,true,0)
}finally{g=dst}
g.save();g.imageSmoothingEnabled=false
g.drawImage(plane,0,0,360,495)
rect(0,495,360,225,ink)
ramp(368,127,[ink+'00',ink]);g.fillRect(0,368,360,127)
ramp(0,86,[ink+'f8',ink+'00']);g.fillRect(0,0,360,86)
for(let d of [-1,1]){
seg(180+d*69,57,180+d*103,57,gold,1)
pin(180+d*71,57,brass)
}
captionAt('四 象  •  解 封',180,21,12,gold)
titleAt(name,180,56,26,'#ffe9ad','#87501f')
if(v>=0){
const u=ease(v/.76),r=1-u,y=292-61*r+(o.gun?0:19*u)
const lift=o.gun?0:[12,48,9,2][k]*sin(u*PI)
const settle=!o.gun&&!reduceMotion&&v>.74?Math.exp(-9*(v-.74))*sin(21*(v-.74))*[8,24,5,18][k]:0
if(!o.gun)ellipse(180,333+19*u,83*u,21*u,'#060818b8')
layer(180,y-lift+settle,.18+(o.gun?.82:.77)*u,r*(o.gun?[1.26,-.34,-1.3,2.2][k]:[.31,-.44,.09,0][k]),()=>{
g.translate(-180,-300);modelStage(o.id,!!o.gun,300,2.32,t,0,true)
})
if(v>.69&&v<1.51&&!reduceMotion){
const q=(v-.69)/.82
for(let i=0;i<28;i++){
const x=180+sin(71*i)*(40+142*q),y=344+15*cos(i)-sin(q*PI)*(43+i%6*11)
rect(x,y,2,5*(1-q),i%2?p[4]:gold)
}
}
}
if(v<.13){
const lines=o.gun?[verse[0],verse[3],verse[4]]:verse
for(let j=0;j<3;j++){
const u=ease((t-[.27,1.44,2.81][j])/.4)
g.save();g.globalAlpha=u*(1-ease((t-4.55)/.52))
captionAt(lines[j],180,466+j*46+8*(1-u),j===2?19:16,j===2?'#ffd778':p[4]);g.restore()
}
}else{
g.save();g.globalAlpha=ease((v-.13)/.43)
limitedBadge(145,452,70,28,true,15)
titleAt(itemName(o.id,o.gun),180,517,34,'#ffe5a0','#95511f')
captionAt(o.gun?'悬浮武器  ·  '+guardianText[o.id]:'限定座驾  ·  '+fourSkills[k].part,180,565,15,p[4])
g.restore()
}
g.restore()
}
return {show}
})()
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
const ascent=(()=>{
const {layer,path:P,oval:O,line:L,mirror:both,pin,ink:I,bronze:B,gold:G,light:Y,chalk:W}=studio
const coal='#272338',iron='#4e5063',steel='#9298a5',brass='#c17230',wine='#752335',fire='#f04c23',hot='#ff9843'
const jade='#22c0a5',foam='#c4fff0',reef='#106073',sea='#12354b',purple='#743a78',lilac='#db80cb'
const limited=x=>limit(x,0,1)
const ease=x=>{x=limited(x);return x*x*(3-2*x)}
function hinge(x,y,r,c){
O(x,y,r,r,iron,I,3);O(x,y-1,r-2,r-2,G,B,1);O(x,y-1,r-4,r-4,coal,I,1)
L(c,2,'M'+(x-3)+' '+(y+1)+'L'+(x+3)+' '+(y-3))
}
function jewel(x,y,r,c){
g.save();g.translate(x,y);g.scale(r/10,r/10)
P(G,'M0 -14L11 0 0 14 -11 0Z',I,2)
P(c,'M0 -9L7 0 0 10 -7 0Z',B,1)
P(W,'M0 -8L0 0 -6 0Z');g.restore()
}
const bull=layer(160,180,()=>{
P(coal,'M-65 -40L-36 -68 36 -68 65 -40 60 29 30 69 0 81 -30 69 -60 29Z',I,4)
both(()=>{
P(wine,'M16 -55L53 -67 65 -42 61 7 34 31 12 13Z',I,3)
P(brass,'M25 -51L55 -63 65 -41 58 -16 47 -33Z',I,3)
L(Y,3,'M28 -51L54 -61 62 -43')
P(iron,'M9 22L48 -2 66 16 52 46 24 68 9 55Z',I,3)
for(let j=0;j<4;j++){
const y=17+j*7;L(I,6,'M29 '+(y+13)+'L52 '+y)
L(j===0?W:hot,2,'M31 '+(y+12)+'L50 '+(y+1))
}
P(G,'M1 67L37 50 59 28 48 61 0 81Z',I,3)
L(Y,3,'M3 68L38 51 55 36')
pin(42,55,3)
})
P(I,'M-20 30L0 37 20 30 16 56 0 67 -16 56Z',G,3)
for(let i=-2;i<=2;i++)rect(i*6-1,41,3,17-3*Math.abs(i),fire)
jewel(0,33,11,fire)
})
const anvil=layer(88,130,()=>{
P(iron,'M-19 -42L8 -54 19 -37 20 27 6 48 -17 36Z',I,4)
P(brass,'M-18 -32L-1 -44 16 -33 14 -16 -16 -11Z',I,3)
L(Y,2,'M-15 -32L-1 -41 13 -32')
for(let j=-1;j<=1;j++){
const x=9*j
rect(x-4,-18,9,52,I);rect(x-2,-17,5,50,j?steel:hot);rect(x-2,-15,2,47,W)
}
P(G,'M-24 13L16 5 24 20 42 3 Q40 43 16 55 L-12 47 -28 29Z',I,4)
P(B,'M-22 32L13 37 32 22 16 47 -10 43Z')
P(W,'M-10 46Q27 50 41 10 Q36 49 17 54Z')
P(wine,'M-19 18L11 12 17 27 -12 31Z',I,2)
for(let i=0;i<3;i++)L(Y,3,'M'+(-12+i*9)+' 19L'+(-7+i*9)+' 26')
hinge(0,-24,12,hot)
})
const vane=layer(110,50,()=>{
P(reef,'M-41 1Q-22 -18 15 -17L49 -4Q26 13 -2 15L-39 10Z',I,3)
P(jade,'M-30 -6Q-8 -18 17 -15L43 -5 13 -4 -11 3Z')
P(sea,'M-32 5L10 0 42 -4 10 10 -12 12Z')
L(Y,2,'M-31 -5Q-6 -21 23 -13L46 -5')
P(purple,'M-20 1Q-7 -11 11 -8 L29 -4Q2 7 -20 1Z',G,2)
O(6,-3,5,5,lilac,I,1);O(6,-3,1.4,4,I);rect(4,-6,2,2,W)
pin(-29,3,4)
})
const skiff=layer(172,170,()=>{
both(()=>{
P(sea,'M-1 -42L39 -62Q76 -49 67 -3L53 27Q38 52 0 76Z',I,4)
P(jade,'M5 -26L35 -53 56 -42 65 0 52 9 25 -11Z',I,2)
P(reef,'M0 29Q47 26 73 -20Q71 40 0 73Z',I,4)
P(G,'M1 48Q41 36 66 6Q57 41 0 71Z',I,2)
P(sea,'M5 50Q32 44 54 22L36 42 7 59Z')
L(foam,2,'M6 38Q50 24 67 -6')
for(let j=0;j<3;j++)pin(24+10*j,45-j*7,2.6)
O(48,-4,23,24,brass,I,3);O(48,-4,20,21,sea,Y,2)
})
P(jade,'M-21 35L0 21 21 35 0 77Z',I,3)
P(sea,'M-17 34L0 27 17 34 0 64Z');jewel(0,42,13,lilac)
})
const drive=layer(48,146,()=>{
P(iron,'M-20 -49L-10 -68 11 -68 20 -49 20 50 12 66 -13 66 -20 51Z',I,4)
P(wine,'M-16 -46L0 -61 16 -46 17 42 10 57 -10 57 -17 42Z',I,2)
bevel(-14,-44,28,95,6,I)
for(const x of [-17,15])rect(x,-42,3,86,steel)
for(const y of [-56,54]){rect(-10,y,20,5,fire);rect(-7,y,14,2,Y)}
})
const kennel=layer(154,174,()=>{
P(coal,'M-66 -34L-42 -69 42 -69 66 -34 71 42 35 68 0 80 -35 68 -71 42Z',I,4)
both(()=>{
P(wine,'M9 -46L57 -61 68 -29 64 47 34 59 13 23Z',I,4)
P(steel,'M35 5L67 -4 69 10 43 22Z',I,3)
for(let j=0;j<3;j++){
const y=23+j*9
L(I,8,'M32 '+(y+10)+'L61 '+y);L(fire,3,'M35 '+(y+9)+'L59 '+(y+2))
}
P(iron,'M4 62L43 48 70 24 66 56 40 68 0 78Z',I,3)
L(steel,3,'M6 63L45 50 66 33')
for(let j=0;j<3;j++){
g.save();g.translate(19+j*16,61-j*7);P(W,'M-6 -2L6 -5 2 16Z',I,2);g.restore()
}
})
O(0,39,27,28,iron,I,3);O(0,39,23,23,wine,steel,2)
for(let i=0;i<8;i++)pin(cos(i*PI/4)*22,39+sin(i*PI/4)*22,2)
})
const collars=layer(74,58,()=>{
P(wine,'M-34 -17L0 -25 34 -17 29 12 0 25 -29 12Z',I,4)
L(steel,4,'M-29 -9L0 6 29 -9');L(fire,3,'M-26 3L0 15 26 3')
for(let j=-1;j<2;j++)pin(j*21,9-9*Math.abs(j),4)
})
const assets=[[bull,anvil],[skiff,vane],[kennel,drive,collars]]
let warmer
function warm(id){
if(!warmer){warmer=deviceIO.surface();warmer.width=warmer.height=1}
const dest=g,previous=bossPaint
try{g=context2D(warmer);bossPaint=2;for(const layer of assets[id])layer()}finally{bossPaint=previous;g=dest}
}
function draw(t,clock,w,s,flash){
if(t.rank!==2||t.stage!==2)return
const previous=bossPaint
bossPaint=t.rank
try{body(t,clock,w,s,flash)}finally{bossPaint=previous}
}
function body(t,clock,w,s,flash){
const id=t.id,a=reduceMotion?0:t.run,b=reduceMotion?0:t.sway
const age=3-t.revive,e=reduceMotion?1:ease((age-1.17)/.94),lock=reduceMotion?1:ease((age-1.84)/.53)
const snap=reduceMotion?0:sin(PI*lock),dx=round(b*6)
g.save();g.rotate(.055*b);g.translate(0,round(5*s-4*w+snap*4))
ellipse(1,21,80+e*12,58,'#180b247d')
if(id===0){
const k=49+e*22
for(let d of [-1,1])for(let y of [-37,37]){
const x=round(k*d);crete.tyre(x,y)
for(let j=0;j<5;j++){
const h=y-18+j*8+floor((t.tread||0)%8)
rect(x-10,h,19,3,I);rect(x-8,h,6,1,steel)
}
}
bull()
g.save();g.translate(dx,-10+round(4*sin(a*5)+6*s-7*w));g.rotate(-b*.17)
crete.mantle(0,0);crete.armor(0,6);crete.crest(0,-40);crete.mask(0,-16);tierKit.hat(0,0,-16)
for(let d of [-1,1]){rect(10*d-3,-16,6,2,t.hurt>0?W:Y);crete.fist(d*29,17)}
g.restore()
for(let d of [-1,1]){
g.save();g.scale(d,1);g.translate(41,0)
g.rotate((1-e)*-.67+.18*w-.15*s)
const X=9+14*e,H=8+lock*7-w*18+s*10
L(I,12,'M-10 -4 L'+X+' '+H);L(steel,6,'M-10 -4 L'+X+' '+H)
anvil(X,H);g.restore()
}
}else if(id===1){
g.translate(0,round(4*sin(a*3)))
for(let d of [-1,1]){
g.save();g.scale(d,1);g.translate(41,0)
for(let j=0;j<5;j++){
g.save();g.rotate(-1.43+(j*.45+.035*sin(a*3+j))*e-.25*w)
g.scale(.57+.32*e,.77);vane(39,0);g.restore()
}
g.restore()
}
skiff()
for(let d of [-1,1]){g.save();g.translate(48*d,-4);g.rotate(a*6*d);g.scale(.72,.72);gorgon.fan();g.restore()}
gorgon.body(0,8)
g.save();g.translate(dx,-23-6*w+4*s);g.rotate(-.16*b)
gorgon.head(a,w,s,t.hurt);tierKit.hat(1);g.restore()
for(let d of [-1,1]){
gorgon.hand(23*d,22+4*s)
g.save();g.translate(48*d,23);g.rotate(d*(.22*lock+sin(a*4)*.09))
gorgon.snake(0,0,d);g.restore()
}
if(flash)ellipse(0,42,7,9,W)
}else{
for(let d of [-1,1]){
const x=round(d*(54+e*27))
drive(x,0)
g.save();g.beginPath();g.rect(x-12,-43,24,92);g.clip()
const phase=reduceMotion?0:(((t.tread||0)+d*b*4)%10+10)%10
for(let j=-6;j<6;j++){
const y=round(j*10+phase)
rect(x-12,y,24,8,iron);rect(x-11,y,22,2,steel)
rect(x-6,y+3,12,4,coal);rect(x-3,y+3,6,2,j%2?G:Y)
}
g.restore()
}
kennel()
for(let j=3;j>0;j--)ellipse(0,39,5*j+2,5*j+2,[W,Y,G][j-1])
for(let j=0;j<6;j++){
const h=j*PI/3+a*1.8,x=cos(h),y=sin(h)
shape([[17*x,39+17*y],[17*cos(h+.7),39+17*sin(h+.7)],[(9-w*4)*x,39+(9-w*4)*y]],coal)
}
for(let d of [-1,1,0]){
const x=d?d*(35+e*20):dx,y=d?-21+lock*21+4*sin(a*4+d):-27-16*lock
g.save();g.translate(x,round(y+8*s-5*w));g.rotate(d*(.06+.28*lock+.09*sin(a*3+d))-b*.14)
const size=d?.81:1.05;g.scale(size,size);collars(0,21);hounds.head(a,w,s,t.hurt,d);tierKit.hat(2);g.restore()
}
}
g.restore()
}
return {draw,warm}
})()
const afterRoad=(()=>{
const {path:P,line:L,oval:O,layer}=studio
const ink='#0e1123',rim='#ffc264'
function make(id){
return layer(74,256,()=>{
const st=id===1,fire=id===2
const wall=st?'#123253':fire?'#391d2b':'#4a2731'
rect(0,0,46,256,ink)
for(let i=0;i<16;i++){
const y=i*16,b=5+(i*17%10),w=36+(i*13%8)
rect(0,y,w,14,wall);rect(0,y,w,2,st?'#36657e':'#87443c')
rect(b,y,2,15,ink)
}
if(st){
for(let i=0;i<16;i++){
const y=i*16
rect(9,y,31,16,'#16718a');rect(12,y,15,16,'#1e91a4')
rect(i*13%22+11,y,2,9,'#8fffe3')
rect(41,y,6,14,'#5a94a1')
}
for(const y of [38,166]){
g.save();g.translate(0,y)
P('#235070','M0 -28 L29 -28 L56 0 L39 33 L0 39Z',ink,3)
P('#619ca2','M4 -22 L29 -20 L44 -7 L33 19 L24 28 L10 11Z',ink,2)
P('#254359','M15 -17 L31 -14 L41 -3 L30 17 L26 4 L15 5Z')
P('#afdad5','M9 -17 L25 -26 L47 -10 L29 -12 L10 -7Z',ink)
L(rim,2,'M10 -11 L29 -18 L45 -10')
P('#071d36','M14 -4 L25 1 L39 -5 L32 5 L21 5Z')
rect(18,0,5,2,'#83ffe0');rect(29,0,5,2,'#83ffe0')
P('#d6f3ea','M23 3 L26 0 L28 12 L21 11Z')
L(ink,2,'M21 16 L29 16')
g.restore()
}
}else if(fire){
for(let i=0;i<4;i++){
const y=14+i*64
rect(4,y,38,47,'#fe3814');rect(4,y+14,34,31,'#ff9324')
for(let j=0;j<4;j++){rect(j*10+6,y-2,6,51,ink);rect(j*10+6,y,1,45,rim)}
rect(0,y-7,48,10,'#753530');rect(0,y-6,48,2,'#ce6042')
}
for(let j=0;j<16;j++){
const x=35+9*sin(j*.79),y=j*16+8,w=j%2?4:8
O(x,y,w,13,'#72352f',ink,3);O(x,y,w*.59,9,ink,'#da7446',2)
}
}else{
for(let j=0;j<2;j++){
g.save();g.translate(18,32+j*128);g.rotate(j?.26:-.17)
P('#955545','M-16 -28 L12 -21 L20 -7 L13 -9 L18 37 L-17 37Z',ink,3)
for(let i=0;i<4;i++){rect(-15+8*i,-13,4,47,'#572a30');rect(-11+8*i,0,2,32,'#fdac65')}
P('#ae5e42','M-22 29 L21 29 L21 38 L25 40 L25 50 L-22 50Z',ink,3)
L('#ffd281',2,'M-18 32 L19 32')
g.restore()
}
}
if(!st){
for(let j=0;j<2;j++){
g.save();g.translate(0,j*128)
const s='M49 -2 L57 18 L44 37 L54 59 L47 75 L62 89 L44 104 L49 130'
L(ink,16,s);L('#9a241a',11,s);L('#ff5316',6,s);L('#ffdf69',2,s)
L('#ff9537',2,'M53 60 L64 52 L62 44 L73 33 M44 103 L34 92 L21 97')
g.restore()
}
}
},0,0)
}
const walls=[0,1,2].map(make)
return (t,age)=>{
if(t.rank!==2||t.stage!==2)return
const id=t.id,calm=reduceMotion,f=calm?1:limit((age-.56)/1.64,0,1),u=f*f*(3-2*f)
if(!u)return
const s=calm?t.scroll:t.scroll+(t.rushScroll||0)
const stamp=calm?0:t.run,wet=id===1
const c=wet?'#97fff2':id?'#ff8d43':'#ffcf85'
g.save()
g.globalAlpha=u;rect(0,0,360,484,wet?'#061e4842':'#3b091940')
for(let d of [-1,1]){
g.save();g.translate(d<0?0:360,0);g.scale(-d,1)
g.translate(round(-75*(1-u)),0)
const y0=round(s+(d<0?0:72))%256-256
for(let y=y0;y<493;y+=256)walls[id](0,y)
for(let j=0;j<15;j++){
const x=12+j*19%49,y=(j*71+s*1.24)%540-47
if(wet){
const h=6+4*sin(stamp*5+j)
rect(48,y,h+7,3,'#45d5cc');rect(55,y+3,h+3,2,c)
rect(58+h,y+6,4,1,c);rect(53+h,y-2,2,2,'#fffde4')
}else{
rect(x,y,2,6,c);rect(x,y+5,3,2,'#ffed96')
if(!id){const r=4+(j%3)*2;shape([[x-r,y],[x,y-r],[x+r,y-r+3],[x+3,y+r]],'#421e29');rect(x,y-r,4,2,c)}
}
if(!calm&&age>2.3&&j%2===1)rect(6+j%4*19,(s*1.63+j*31)%567-73,1,24+j,c+'8a')
}
if(!calm&&age<2.85){
const q=limit((age-.67)/2.05,0,1);g.globalAlpha=u*limit((2.8-age)/.58,0,1)
for(let j=0;j<16;j++){
const f=limit(q*1.64-j*.035,0,1),y=77+j*23+99*f*f-63*f,x=15+77*f*(.62+sin(j*71)*.34)
g.save();g.translate(x,y);g.rotate(f*(2+j%4))
if(id===0){rect(-10,-6,18,11,ink);rect(-8,-5,15,7,'#9f533e');rect(-8,-5,15,2,'#fbaa63')}
if(id===1){rect(-2,-9,4,14,'#56cacc');rect(-2,-9,2,8,c)}
if(id===2){O(0,0,5,9,'#291929',ink,3);O(0,0,4,8,'#431f26','#ff9b4b',1.3);rect(-4,-4,2,5,'#ffed9b')}
g.restore()
}
}
g.restore()
}
g.restore()
}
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
$('summary').textContent+='\n金币  +'+field.paid+'    /    余额 '+book.coins+(t.gift?'\n额外获得  '+t.gift+' ×1':'')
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
['试车与收藏','试车场开放全部车型，选择道路和天气。点右上角 666 测试变形，暂停可以重新发车。','按住扭蛋机向下拉到底，松手出球。提前松手不扣币。重复赛车自动换齿轮，重复武器用于升级。限定池集齐后再抽，车和武器都转为齿轮。长按货币可查看用途。']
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
[['quake','axe','rush'],['pillar','quake','axe'],['quake','rush','axe','quake']],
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
if(t.rank===2&&typeof globalThis.requestIdleCallback==='function')globalThis.requestIdleCallback(()=>ascent.warm(t.id),{timeout:3500})
t.team=field.cars.map((c,i)=>{
const side=i?1:-1,requested=mission?loadGuns[i]:i?(allAccess?testMateArm:localDuo?nextGun(ownedGuns(),armIndex()):1):armIndex()
const equipped=!i||(i===1&&localDuo&&mission)
const guard=equipped&&chosenSlot(i,true)>=0?chosenSlot(i,true):null
if(equipped)c.paintKit=chosenSlot(i,false)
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
if(t.rank!==2||t.stage!==1)return
Object.assign(t,{stage:2,hp:t.maxHP,revive:3,balance:100,weak:0,exposed:0,first:null,assist:null,
ram:[null,null],joint:false,blow:null,chain:0,shots:[],bursts:[],debris:null,hurt:0,nextRoad:a+9,
nextAttack:a+5.35,turn:a+3,aimX:180,strike:-10,impact:-10,freeze:0})
for(const b of t.team){b.queue=[];b.c.safety=0}
scoreBox.duck();airFx(146,1800,.77,.12);play(76,243,.8,.06);buzz([22,55,32])
}
function stepMyth(t){
const dt=1/tickRate,a=field.elapsed,avg=(field.hero.v+field.cars[1].v)/2
const drive=localDuo||t.team[0].down?avg:field.hero.v
t.scroll+=drive*1.91*dt;t.run+=max(85,avg)/325*dt
if(t.stage===2&&t.rank===2)t.rushScroll=(t.rushScroll||0)+drive*.49*dt*limit(1-t.revive/.74,0,1)
t.pace+=(drive-t.pace)*dt*4.4
t.surge+=(limit((drive-t.pace)/73,0,1)-t.surge)*dt*10
if(t.revive>0){
t.tread=(t.scroll-t.by+165)*.087
const was=t.revive
t.revive=max(0,t.revive-dt)
if(was>1.91&&t.revive<=1.91){airFx(490,2000,.4,.066);play(115,56,.32,.057)}
if(was>.65&&t.revive<=.65){play(170,47,.19,.069);diceClack(.56,.44);buzz(22)}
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
const key={quake:97,axe:769,pillar:475,ray:880,fang:585}[t.blow.kind]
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
if(f&&f.kind!=='rush'&&a<f.time&&!b.down&&!f.safe[i]&&(ai?f.ai&&f.time-a<.87:f.kind==='quake'?c.gas&&f.time-a<.42:!c.gas)){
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
if(f.kind==='quake'){
const s=limit(1-(f.time-a)/1.19,0,1),y=195+177*s*s
for(let j=0;j<18;j++){
const x=18+j*18,h=sin(j*72)*8
shape([[x,y+h],[x+9,y+h-9],[x+19,y-5],[x+19,y+14],[x,y+17]],'#531626')
seg(x,y+h,x+9,y+h-9,'#ff7226',4);seg(x+9,y+h-9,x+18,y-5,'#ffed98',3)
rect(x+3,y+12,5,4,'#fb4e1c')
}
titleAt('迷宫地裂',180,92,20,ivoryMenu,'#ff883e');return
}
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
const evolved=t.rank===2&&t.stage===2
const elapsed=evolved?3-t.revive:0
const push=reduceMotion||!evolved?0:.074*limit((elapsed-.46)/.78,0,1)*limit(t.revive/.74,0,1)
const zoom=reduceMotion?1:1+push+.074*(1-limit(t.pace/398+t.surge*.62,0,1))+(t.first!=null?.045:t.weak?.026:0)+.063*max(0,1-dt*2.8)
g.translate(180,234);g.scale(zoom,zoom);g.translate(-180,-234)
templeRoad(t)
if(evolved)afterRoad(t,elapsed)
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
const angry=limit((elapsed-.43)/1.01,0,1)
if(!reduceMotion&&t.revive>0)g.translate(0,8*sin(PI*limit(elapsed/.65,0,1))-8*sin(PI*limit((elapsed-2.3)/.7,0,1)))
if(!reduceMotion&&angry>0&&angry<1){g.translate(4*sin(59*a),-12*sin(PI*angry));g.rotate(.055*sin(a*34));g.scale(1.08,1.08)}
const dash=t.blow?.kind==='rush'?t.blow:t.retreat
if(dash&&!reduceMotion)g.rotate(-dash.dir*.15*limit(1-Math.abs(dash.time-a)*2,0,1))
}
if(t.debris)g.rotate(limit((t.aimX-x)*.003,-.21,.21))
if(t.exposed&&!reduceMotion){g.rotate(.11*sin(dt*19)*min(1,t.exposed));g.translate(4*cos(dt*25),0)}
const convert=!evolved?0:reduceMotion?1:limit((1.91-t.revive)/.52,0,1)
const cut=round(-113+convert*226)
if(convert<1){
g.save()
if(convert>0){g.beginPath();g.rect(-146,cut,292,126-cut);g.clip()}
crete.enemy(t.run,wind+(t.weak?.28:0),slam+(t.exposed?.45:0),t.hurt,t.stage===2||t.hp<t.maxHP*.42,active,t.sway,reduceMotion?0:(t.exposed?.28:t.weak?.14:0)*sin(a*5)+.2*slam+.58*Math.exp(-dt*7)*sin(dt*20),t.blow?.origin?max(0,1-(1.1-u)*6):0,t.id,t.rank,t.tread)
g.restore()
}
if(convert>0){
g.save()
if(convert<1){g.beginPath();g.rect(-146,-126,292,126+cut);g.clip()}
if(t.exposed&&!reduceMotion)g.rotate(.07*sin(a*13))
ascent.draw(t,a,wind+(t.weak?.24:0),slam,t.blow?.origin?max(0,1-(1.1-u)*6):0)
g.restore()
if(convert<1){
const c='#ffce58'
rect(-100,cut-4,200,9,c+'56');rect(-100,cut-1,200,2,'#fff4be')
for(let j=0;j<20;j++){
const h=(j*.717+3*convert)%1
rect((j*71)%193-96,cut-37*h*h,2,2+h*3,j%2?c:'#fff3bb')
}
}
}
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
const hp=limit(t.hp/t.maxHP,0,1)*(1-(t.revive||0)/3)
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
plate(38,261,284,60,6,'#ffcf63','#101322')
titleAt('Ⅱ  '+awakenNames[t.id],180,280,21,'#fff2c2','#945218')
captionAt(t.revive>2.46?'装甲失衡':t.revive>1.84?'暴怒 · 解除封印':t.revive>.68?['迷宫崩塌','潮水倒灌','狱门开启'][t.id]:['地裂来袭时按住加速','蛇眼扫射 · 松开避险','三首连咬 · 注意冲撞'][t.id],180,306,14,ivoryMenu)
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
hint(x,273,t.blow.kind==='quake'?'按住加速越过裂谷':'松开避险','#ff9352')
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
titleAt('竞速模式',328,337,22,ivoryMenu,goldUI,'right')
btn(28,319,62,35,'返回',()=>openBoard(''))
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
titleAt(myth?'冒险模式':'竞速模式',329,340,24,'#fffbe3','#ffbf42','right')
btn(28,320,66,38,'返回',()=>openBoard(''))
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
$('guideExit').textContent=mode==='myth'&&mission?'返回战备':mode==='lab'?(testReturn?'返回车辆详情':'返回试车场'):'返回首页'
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
if(ended&&mode==='solo')$('summary').textContent+='\n'+(fresh?'新车入库 · ':'已收藏 · ')+names[edition]+'  /  最快圈 '+clockText(lastRace.best)+(volatileSave?'\n'+saveWarning():'')
if(mode==='lab')$('summary').textContent=zonesLab[course]+' · '+currentKit().name+'\n按住加速，入弯自动漂移。点右上角 666 体验专属变形。练习不计成绩。'
$('exitRace').textContent=mode==='lab'?(testReturn?'返回车辆详情':'返回试车场'):'返回首页'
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
let racePixels
function render(t){
deviceIO.frame(render)
if(hubPaused)return
scoreBox.tick()
if(screenId!=='race'){drawHub(t);document.getElementById("boot").hidden=true;return}
if(cv.width!==360*uiDensity){cv.width=360*uiDensity;cv.height=720*uiDensity}
g=context2D(cv);g.setTransform(uiDensity,0,0,uiDensity,0,0);g.imageSmoothingEnabled=false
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
const display=g
if(!localDuo&&mode!=='myth'){
if(!racePixels){racePixels=deviceIO.surface();racePixels.width=360;racePixels.height=720}
g=context2D(racePixels);g.imageSmoothingEnabled=false
}
const shock=reduceMotion?0:kick
g.save();g.translate(0,round(shock*2*sin(t*.069)));if(mode==='myth')drawMyth();else if(localDuo)splitRoad();else coast.draw(field,1+shock*.013);g.restore()
if(localDuo&&starter.phase==='race')twinDeck();else deck()
if(g!==display){g=display;g.drawImage(racePixels,0,0)}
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
const clips=new Map(), houses=['azure','frost','ember','abyss']
let cueAge=0,cueIndex=-1,cueOwner=null,lastOwner=null,lastIndex=-1
const house=o=>houses[o.gun?o.id:o.id-16]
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
if(wanted===id&&lastOwner===cueOwner&&lastIndex===cueIndex)return
lastOwner=cueOwner;lastIndex=cueIndex
if(wanted==='menu'&&live)menuAt=(menuAt+Math.max(0,audio.currentTime-live.at))%live.src.buffer.duration
wanted=id
const token=++serial
const exclusive=houses.includes(id),offset=cueAge
fade(live,(exclusive||!id) ? .09 : .22);live=null
if(!id)return
const when=audio.currentTime
load(id).then(buf=>{
if(!buf||token!==serial)return
if(exclusive){
const sec=offset+Math.max(0,audio.currentTime-when)
if(sec<buf.duration)live=start(buf,false,.87,0,sec,.015)
return
}
const gainTrim={menu:.676,prep:1.15,coast:.97,adventure:1,bull1:1.08,snake2:1.11}[id]??1
live=start(buf,!['win','lose'].includes(id),.84*gainTrim,0,id==='menu'?menuAt:0,id==='menu'?.75:.18)
})
}
function pick(){
cueAge=0;cueOwner=null;cueIndex=-1
if(screenId==='journey')return [null,'coast','desert','adventure','garage'][expedition.radio]||(expedition.road.track.sand?'desert':'coast')
if(screenId==='wardrobe')return 'garage'
if(screenId==='vault')return 'machine'
if(screenId==='daily')return 'adventure'
if(screenId==='capsule'){
const a=lootTime<0?-1:uiTime-lootTime+prize.advanced
if(a<0)return 'machine'
const elapsed=a-crackAt
if(prize.pool===2&&prize.results?.length&&!prize.skipCeremony){
const span=premieres.span(prize.results[0].tier===5),idx=floor(elapsed/span),o=prize.results[idx]
if(o){
if(o.tier!==5)return ''
cueOwner=prize;cueIndex=idx;cueAge=elapsed-idx*span
return house(o)
}
}
if(prize.pool===1&&elapsed>=0&&!prize.motorDone){
const n=floor(elapsed/premieres.span())
if((prize.redCars||prize.results.filter(o=>o.tier===4&&!o.coin))[n])return ''
}
if(!prize.pool){
const fx=lootShow.frame(a,prize?.plan).fx
if(fx?.red&&fx.age>=ritual.enter&&fx.age<fx.settle-ritual.returnTime)return ''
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
chains.check()
if(!sound||!audio?.decodeAudioData||paused||deviceIO.hidden())return
if(!bus){bus=audio.createGain();bus.gain.value=.23;bus.connect(audio.destination)}
const id=pick()
if(screenId==='capsule'&&prize.pool===2&&lootTime>=0&&!prize.skipCeremony&&prize.results?.length&&!reduceMotion){
const next=prize.results[cueIndex+1]
if(next?.tier===5&&(cueIndex<0?uiTime-lootTime+prize.advanced<crackAt:cueAge>6.35)){
const key=house(next)
if(key&&!clips.has(key))load(key)
}
}
if(id!==wanted||cueOwner!==lastOwner||cueIndex!==lastIndex){
change(id)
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
const rank=(item.coin?3:item.id!=null?item.tier:grade(item.k))
if(rank<3&&results.length>1){
markers.push(start+.38);return
}
const red=rank===4&&item.id==null,standard=rank<3,last=j===results.length-1
const pop=red?ritual.enter+ritual.breakAt:standard?.56:cues.length?1.08:1.62
const settle=pop+(red?ritual.hold+ritual.returnTime:0),span=settle+(red?(last?.34:.55):(last?.76:1.1))
cues.push({start,span,pop,settle,red,standard,last,j,item,palette:standard?{hot:alloys[rank],mid:alloys[rank],rim:ivoryMenu,pale:ivoryMenu}:tones[rank===4?1:0]})
delay+=span
markers.push(start+settle+(last?(red?0:.38):red?.52:1.08))
})
return {peak:results.reduce((top,item)=>max(top,(item.coin?3:item.id!=null?item.tier:grade(item.k))),0),cues,markers,end:crackAt+(results.length-1)*pitch+delay+.4}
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
const rank=(item.coin?3:item.id!=null?item.tier:grade(item.k)),bloom=standard?0:light
const peak=prize.plan.peak,hot=lampSignal(0,fx,prize).ink
const metal=peak===rank?c:{hot,mid:hot,pale:'#fff8ed',rim:'#ffdcd7',shade:'#691627'}
g.save();g.beginPath();g.rect(0,76,360,447);g.clip()
g.save();g.translate(dx,dy)
cabinet()
if(bloom){g.save();if(prize.pool!==2)g.translate(17,0);casingGlow(metal,peak===4,t,bloom,u);g.restore()}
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
const startX=body.x+(prize.pool===2?0:17)
const x=round(startX+(180-startX)*lift+dx*.42)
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
if(item.coin)limitedCoinArt(px,py,p*(54-38*flight));else if(item.id!=null)fleetPic(item.id,px,py,p*(2.16-1.52*flight),t,2.32+.12*sin(t*2.1));else weaponRig.prizeView(item.k,px,py,2.32+.12*sin(t*2.1),p*(s+(.72-s)*flight))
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
function shell(idx){
if(caps.has(idx))return caps.get(idx)
const sheet=deviceIO.surface();sheet.width=400;sheet.height=120
const ctx=context2D(sheet),im=ctx.createImageData(400,120),px=im.data
for(let roll=-2;roll<=2;roll+=2)for(let step=0;step<20;step+=2){
const sx=20*step,sy=(roll/2+1)*40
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
const k=4*((sy+j)*400+sx+i)
px[k]=color>>16;px[k+1]=color>>8&255;px[k+2]=color&255;px[k+3]=255
}
}
ctx.putImageData(im,0,0)
const atlas={sheet};caps.set(idx,atlas);return atlas
}
if(typeof globalThis.requestIdleCallback==='function'){
let next=0
function bake(){
if(screenId!=='home'&&screenId!=='vault'&&screenId!=='capsule')return
shell(next++)
if(next<pigments.length)globalThis.requestIdleCallback(bake)
}
globalThis.requestIdleCallback(bake)
}
function capsule(x,y,idx,ang,size=1,spin=0,back=false){
const sy=(round(sin(spin))+1)*40,sx=((round(ang*5/PI)%10+10)%10)*40
const atlas=shell(idx)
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
const garages=[0,1].map(race=>{
const ink=race?'#0b1120':'#111f20',steel=race?'#53657a':'#52615a',pale=race?'#eefaff':'#ffde88',trim=race?'#96afc4':'#c28a49',shade=race?'#7b182e':'#61422c',paint=race?'#e12e35':'#24746b',lit=race?'#ff7656':'#5ac9a5'
function pair(fn){for(let d of [-1,1]){g.save();g.translate(163,0);g.scale(d,1);fn();g.restore()}}
function stud(x,y){ellipse(x,y,3.5,3.5,ink);ellipse(x,y-1,2.5,2.5,trim);rect(x-1,y-2,3,1,pale)}
function bar(x,y,w,h){
bevel(x,y,w,h,3,ink);bevel(x+2,y+2,w-4,h-5,2,trim);rect(x+4,y+2,w-8,2,pale);rect(x+3,y+h-6,w-6,3,shade)
}
const body=layer(356,456,()=>{
ellipse(170,498,151,17,'#060b18')
if(race){
P('#202d40','M29 158 L56 111 L290 111 L326 139 L330 286 L307 360 L320 478 L299 500 L37 500 L15 475 L23 329 L6 271 L8 173Z',ink,4)
P(shade,'M283 130 L318 147 L326 248 L300 330 L282 327Z')
pair(()=>{
P(steel,'M86 134 L92 87 L117 87 L124 135Z',ink,4)
P(trim,'M96 123 L100 95 L110 95 L114 123Z')
P(paint,'M0 84 L108 79 L148 84 L152 105 L115 100 L0 107Z',ink,4)
L(lit,3,'M0 86 L108 81 L146 86')
P(shade,'M0 98 L145 93 L148 101 L0 107Z')
P('#253041','M137 76 L158 80 L158 115 L140 108Z',ink,3)
L('#fc4938',4,'M143 81 L154 84 L154 108')
P(paint,'M0 112 L98 110 Q145 109 154 161 L142 242 L112 189 L0 169Z',ink,3)
L(lit,3,'M0 113 L102 112 Q136 113 144 139')
P(pale,'M72 113 L93 113 L122 154 L103 154Z')
P('#e0e8ef','M102 114 L109 115 L136 154 L129 154Z')
P(ink,'M123 154 L151 155 L161 186 L158 273 L129 318 L118 249Z')
P(paint,'M132 144 L151 137 L161 175 L157 190 L126 178Z',ink,3)
L(lit,2,'M135 146 L150 143 L157 166')
stud(143,160)
P('#303a4e','M126 312 L156 280 L158 463 L137 491 L102 479Z',ink,4)
for(let i=0;i<12;i++){const y=338+i*10;seg(131,y,153,y-9,ink,6);seg(132,y-2,152,y-10,steel,2)}
})
bevel(103,82,120,30,6,ink);bevel(106,84,114,25,5,steel);bevel(108,86,110,21,4,ink)
flagBand(44,85,9,2,6,pale);flagBand(228,85,9,2,6,pale)
}else{
P('#213d3e','M20 160 L55 121 L280 117 L324 145 L319 487 L291 504 L12 497Z',ink,4)
P('#405754','M283 127 L319 146 L315 482 L283 497Z')
pair(()=>{
for(let j=0;j<5;j++){
const y=155+j*60
bevel(117,y,34,60,5,ink);bevel(119,y+1,30,56,4,'#55675f')
rect(121,y+2,25,3,'#819282');rect(144,y+7,4,46,'#263f3e')
for(let k=0;k<9;k++)rect(121+(j*7+k*13)%19,y+9+(k*17)%39,2+k%3,2,k%3?'#40534b':'#728370')
}
P('#334a46','M0 94 L50 94 L70 109 L108 109 L122 126 L148 126 L157 146 L152 165 L0 167Z',ink,4)
L('#97a18a',3,'M0 96 L49 96 L69 111 L107 111 L121 128 L146 128')
P(shade,'M24 113 L54 118 L71 127 L115 127 L127 140 L27 140Z',ink,2)
L(trim,4,'M32 111 L57 119 L70 130 L120 130')
for(let j=0;j<4;j++)seg(64+j*14,133,71+j*14,140,pale,2)
bar(109,144,48,19);bar(116,164,34,9)
for(let j=0;j<3;j++){
const y=181+j*33
P('#163f3c','M117 '+y+' L145 '+(y-6)+' L145 '+(y+18)+' L117 '+(y+25)+'Z',ink)
seg(121,y+5,139,y,trim,3);seg(122,y+10,139,y+5,lit,2)
}
bar(115,277,39,21);bar(115,326,37,18)
bar(113,441,43,24)
})
for(let j=0;j<3;j++)bar(25+j*4,486-j*10,276-j*8,15)
}
bevel(35,143,256,166,18,ink);bevel(39,147,248,155,14,trim);bevel(42,151,242,149,11,ink)
bevel(39,334,248,150,13,ink);bevel(42,336,242,144,10,steel)
for(let x of [48,277])for(let y of [353,471])stud(x,y)
bevel(53,355,99,120,9,ink);bevel(56,359,93,113,8,trim);bevel(60,361,85,109,6,ink)
bevel(175,352,111,128,13,ink);bevel(179,355,103,120,11,trim);bevel(183,360,95,111,9,shade)
bevel(187,367,87,99,6,ink)
P(steel,'M188 455 L206 443 L254 443 L272 455 L272 468 L188 468Z')
L(trim,2,'M190 455 L270 455')
for(let j=0;j<4;j++)seg(202+j*17,446,197+j*20,452,ink,2)
if(race){
P(paint,'M11 469 L54 477 L269 477 L315 469 L320 491 L270 506 L56 506 L6 491Z',ink,4)
L(pale,3,'M11 478 L54 486 L269 486 L313 478')
P(ink,'M61 490 L266 490 L254 503 L73 503Z')
for(let i=0;i<13;i++)seg(76+i*14,492,80+i*14,501,steel,4)
}else{
for(let x of [25,298])for(let i=0;i<4;i++){
const y=363+19*i
shape([[x,y-9],[x+8,y],[x,y+9],[x-8,y]],shade)
shape([[x,y-6],[x+5,y],[x,y+6],[x-5,y]],trim)
}
}
},0,-65)
const hatch=layer(342,236,()=>{
L(pale,2,'M42 243 L42 163 L52 151 L273 151 L284 163 L284 233')
P(race?paint:'#284944','M36 264 Q163 303 290 264 L289 326 L266 347 L61 347 L36 326Z',ink,4)
P(shade,'M40 305 L70 336 L256 336 L286 305 L287 325 L265 345 L62 345 L39 325Z')
L(trim,10,'M38 268 Q163 308 288 268');L(pale,2,'M38 264 Q163 304 288 264')
pair(()=>{
if(race){
P(paint,'M119 243 L155 222 L164 259 L150 308 L111 345 L84 342 L113 307Z',ink,3)
L(lit,3,'M121 245 L153 227 L159 252')
P(pale,'M116 279 L160 252 L156 267 L112 298Z')
P(ink,'M110 308 L151 282 L143 305 L113 335 L94 336Z')
for(let j=0;j<3;j++)seg(109+j*12,316-j*9,100+j*12,329-j*10,steel,3)
}else{
P('#237369','M109 272 L133 269 L141 303 L114 344 L87 344 L86 329 L111 316Z',ink,3)
L(trim,3,'M116 276 L127 275 L132 301 L109 339 L91 339')
stud(115,288)
}
})
bevel(91,300,144,32,7,ink);bevel(94,303,138,26,6,trim);bevel(96,305,134,22,5,ink)
if(race){flagBand(66,338,12,2,4,pale);flagBand(213,338,12,2,4,pale)}
else{bar(46,342,235,13);bevel(115,338,96,20,4,ink);bevel(117,340,92,16,3,'#28423f')}
},0,-136)
const grip=layer(110,50,()=>{
bevel(-45,-14,90,32,7,ink);bar(-43,-12,86,27)
bevel(-33,-14,66,29,6,ink);bevel(-31,-12,62,23,4,race?'#ca222b':'#15675e')
rect(-27,-11,54,3,lit)
for(let d of [-1,1])for(let j=0;j<4;j++)seg(d*(16+j*4),-6,d*(12+j*4),8,ink,2)
for(let y of [-3,2]){seg(-7,y,0,y+4,pale,2);seg(0,y+4,7,y,pale,2)}
})
return {body,hatch,grip,hi:pale}
})
if(typeof globalThis.requestIdleCallback==='function')globalThis.requestIdleCallback(()=>{
if(screenId!=='home')return
const tmp=deviceIO.surface(),dst=g
tmp.width=tmp.height=1
try{g=context2D(tmp);garages[1].body();garages[1].grip();garages[1].hatch()}finally{g=dst}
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
g.translate((prize.pool===2?0:17)+round((shock+shake)*sin(89*t)),round((shock+shake)*cos(78*t)))
draw(t,a,balls,r,prize,fx)
g.restore()
}
if(fx)foundryFX.paint(fx,cabinet,capsule,balls[fx.j])
else cabinet()
}
function draw(t,a,balls,r,prize,fx){
const {body,hatch,grip,hi,base,lamp}=prize.pool===2?sets[r]:garages[prize.pool]
const sig=lampSignal(a,fx,prize),led=sig.ink
body()
if(prize.pool===1)bevel(95,118,136,23,6,dark)
if(prize.pool)captionAt(prize.pool===0?'遗 迹 探 险':prize.pool===1?'赛 道 风 云':'四 象 巡 游',165,130,12,sig.lit?led:hi)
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
for(let j=0;prize.pool!==2&&j<results.length;j++){
if(prize.plan.cues.some(cue=>cue.j===j))continue
const elapsed=a-pitch*j-crackAt
if(elapsed<0||j+1<count&&elapsed>.39)continue
const b=balls[j],k=results[j].k,q=limit(elapsed/.26,0,1)
const s=FX.ease.outBack(limit((elapsed-.04)/.26,0,1))
if(q<1)foundryFX.split(capsule,b.x,436,b.c,1,q*.55,false)
if(s>0){
const spin=reduceMotion?0:.28*sin(elapsed*2.3)
const flight=j+1===count?0:limit((elapsed-.11)/.28,0,1),m=1-.5*flight
const px=230+(46+j*67-247)*flight,py=436-8*s+133*flight
if(prize.pool===1)fleetPic(results[j].id,px,py,.85*s*m,t,2.32+spin*.4)
else weaponRig.prizeView(k,px,py,2.32+spin*.4,s*m*([0,4,5,7,8,13].includes(k)?.88:1.16))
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
if(sig.tier>=2&&prize.pool===2){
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
if(prize.pool===2){
for(let j=0;j<11;j++){
const y=177+j*17
if(j>=11-sig.side){
seg(304,y,319,y-12,led+'44',5);seg(304,y,319,y-12,led,3);seg(305,y,318,y-11,'#ffffff99')
}
}
for(let j=0;j<=r;j++)rect(235-j*11,125,7,9,sig.lit?led:'#465468')
rect(97,102,147,4,'#142236')
if(sig.lit)rect(97,102,round(147*sig.lit/5),4,led)
}
const hit=limit(floor((a-seatAt)/pitch),0,count-1)
const time=a-hit*pitch
const open=limit((time-1.16)/.22,0,1)*limit((1.89-time)/.20,0,1)
const lip=round(377+(a>=crackAt?10:24)*(1-open))
bevel(193,367,75,11,3,dark)
rect(198,371,65,3,sig.lit?led:'#54718a')
for(let y=377;y<lip;y+=6){
rect(194,y,73,5,prize.pool?'#3c4e61':'#48534d');rect(194,y,73,1,prize.pool?'#8395a5':'#85917e');if(!prize.pool)rect(210+floor(y/6)%2*31,y,2,5,'#202c2d')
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
if(!prize.pool)captionAt("遗 迹 探 险",163,348,11,"#ffe4a3")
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
const {body,hatch,grip,hi}=pool===2?sets[r]:garages[pool]
body()
if(!pool)captionAt("遗 迹 探 险",163,348,11,"#ffe4a3");else captionAt(['遗迹探险','赛道风云','四 象'][pool],165,130,13,hi)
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
function todayId(){return floor((Date.now()+28800000)/7200000)}
function rollTarget(previous=-1){
const z=Math.random()
return {id:previous<0?floor(Math.random()*3):(previous+1+floor(Math.random()*2))%3,rank:z<.65?0:z<.93?1:2,retry:previous>=0}
}
function validTarget(v){return v&&[0,1,2].includes(v.id)&&[0,1,2].includes(v.rank)}
function openDaily(){
const day=todayId()
coPilot=false
if(!book.fleet.includes(matePaint))matePaint=-1
if(!book.relicKit.includes(mateGuard))mateGuard=-1
if(book.day!==day||!Array.isArray(book.targets)||!book.targets.length||!book.targets.every(validTarget)){
book.targets=[rollTarget(validTarget(book.targets?.[0])?book.targets[0].id:-1)];book.day=day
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
const left=Math.ceil((((book.day+1)*7200000-Date.now()-28800000)/60000))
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
bevel(16,395,157,44,6,'#142237');captionAt('每两小时轮换',94,417,15,skyUI)
btn(185,395,158,44,'难度 · '+(ranks[r]),()=>{
v.rank=(r+1)%3;v.won=false;saveGame()
})
if(!coPilot){
captionAt('我的战备',16,466,16,ivoryMenu,'left')
captionAt('通关  +'+([120,220,1200][r])+(r===2?' 金币＋赠币':' 金币'),344,466,14,c,'right')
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
const y=451+j*69,car=loadCars[j],gun=loadGuns[j],kit=chosenSlot(j,false),relic=chosenSlot(j,true)
pad(15,y,330,60,'#202f46',racers[j])
captionAt((j+1)+'P',37,y+30,15,racers[j]);if(kit>=0)fleetPic(kit,78,y+29,.64,t);else carPic(car,78,y+31,.64,2.24)
if(relic>=0)emblem(relic,218,y+30,.64,t);else weaponArt(gun,218,y+30,2.35,.55)
rect(180,y+8,2,44,'#495f77')
for(let a=0;a<2;a++){
const x=a?282:136
captionAt(a?relic>=0?guardianGuns[relic]:weapons[gun]:kit>=0?paintFleet[kit]:names[car],x,y+20,14)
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
let matePaint=-1,mateGuard=-1
function chosenSlot(j,gun){return j?(gun?mateGuard:matePaint):(gun?book.guardGun:book.paintKit)}
function selectLoadout(j,a){
itemPicker={kind:'kit',gun:!!a,j,tier:-1,page:0,value:chosenSlot(j,a)}
buttons=[];idleView=clickFlash=uiPrev=null;scrollY0=scrollV=0
}
function fitKit({gun,j},i,custom){
const value=custom?i:-1
if(!custom)(gun?loadGuns:loadCars)[j]=i
if(j){
if(gun)mateGuard=value
else matePaint=value
}else{
if(!custom)book[gun?'arm':'car']=i
book[gun?'guardGun':'paintKit']=value;saveGame()
}
closePicker();scrollY0=scrollV=scrollMax=0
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
carPic(selected,180,184,1.72,book.owned.includes(selected)?2.7+sin(t)*.37:2.35,round(7*form),!book.owned.includes(selected),form)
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
const hopperRest=[[74.16225691481382, 253.13222740338801, -18, 3.285126190795211, 2.051504183422409, 0, 0.6519395861851469, 0.1543281827301672, 0, 0],
[109.13553384938821, 261.51941446258377, -18, 1.062338205997479, 0.6789186233915565, 0, 2.245335820358824, 0.10445051061896027, 1.14, 0],
[144.10693940695052, 269.9189220846228, -18, -1.286265119962972, 1.4894263843680056, 0, 3.93438218595805, -0.029603297444440207, 2.28, 0],
[180.03261309051416, 271.7997169030658, -18, -3.710369853135933, 1.6242421162829879, 0, 5.579428477350599, -0.10429429458255758, 3.42, 0],
[215.03088823875564, 263.4004632494599, -18, -4.45962696470324, 1.8961572363554853, 0, 7.334202006128877, -0.16957507810930011, 4.56, 0],
[250.03729555764818, 255.00191694980427, -18, -4.306607016291242, 2.4056769089636387, 0, 8.987087195616452, -0.18305669791735238, 5.699999999999999, 0],
[62, 219.25078074007993, -18, 0.30932120084086695, 3.328623776504301, 0, 11.038712036949079, -0.014278041902504144, 6.84, 0],
[98.93250508699359, 226.99542831247206, -18, -0.3428006139113893, 0.9473934458979458, 0, 12.870524740642061, -0.012092136982340844, 7.9799999999999995, 0],
[133.94151645112746, 235.3840589102481, -18, -0.41335280422908244, 1.3072954413298281, 0, 14.647503110555228, 0.008865824246369084, 9.12, 0],
[190.23819592711098, 237.27659307329978, -18, -3.4291608667288993, 1.6636763473317688, 0, 16.559263720311957, -0.03987634948730955, 10.26, 0],
[225.24880399788245, 228.88098762280256, -18, -3.3359834472769885, 2.1831833134140544, 0, 18.335904622304312, -0.01979169963319703, 11.399999999999999, 0],
[266, 222.73742937064253, -18, -0.30694257348516796, 4.677056734810675, 0, 20.200757268458247, 0.020896360421850134, 12.54, 0],
[77.41828753137342, 255.47255155546753, 21, 5.554059188178487, 2.6852083974529997, 0, 22.33662050065242, 0.3107962340017734, 13.68, 0],
[112.39752036021909, 263.86121559704316, 21, 2.8930464410734924, 1.68188373885329, 0, 23.93289459612735, 0.21490547750530833, 14.819999999999999, 0],
[147.38532265558356, 272.25601457361245, 21, 0.9994191685400868, 0.6462374067882974, 0, 25.557497090105265, 0.113894668758214, 15.959999999999999, 0],
[183.376182973534, 272.54971608992116, 21, 0.06117315983520033, -0.04818608301997063, 0, 27.35292729182804, 0.06497485091453561, 17.099999999999998, 0],
[218.37815918363256, 264.1492260338968, 21, -0.24094647272444925, 0.08853014121081804, 0, 29.149680987286054, 0.050243180700739694, 18.24, 0],
[253.38410563219338, 255.7478146482736, 21, -0.2012215825029129, 0.05624052894606796, 0, 30.867741457584245, -0.0012907816542191291, 19.38, 0],
[62, 222.94447765865402, 21, 0.38334810713615325, 5.507374090953977, 0, 32.63623767250276, -0.01905539008641087, 20.52, 0],
[102.19313683227612, 229.3377372552734, 21, 3.633310294982429, 1.4114599249603135, 0, 34.49124417860787, 0.02140441617416447, 21.659999999999997, 0]]
function openMachine(drop,count=1){
wallet()
const {r,sample=false}=drop
const available=sample?Infinity:availableDraws(drop.pool||0,r)
prize={pool:drop.pool||0,r,sample,demo:sample&&allAccess&&[3,4].includes(drop.demo)?drop.demo:0,available,count:count===5&&available>=5?5:1,results:[],advanced:0,passed:-1,badge:drop.badge}
lootTime=-1;turn=0;showPage('capsule')
crank={wheel:0,rpm:0,phase:.82,want:0,speed:0,handle:0,from:0,lever:0,tick:0,last:-1,wall:-1,elapsed:0,impulse:0,clack:0,agitator:0,fed:0}
balls=hopperRest.map(([x,y,z,vx,vy,vz,q,spin,roll,side],i)=>({
i,c:[1,0,4,0,1,3,2,0][(i*3+r)%8],x,y,z,vx,vy,vz,q,spin,roll,side,settled:false
}))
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
if(typeof globalThis.requestIdleCallback==='function'){
const current=prize,queue=[...new Set(prize.results.filter(o=>!o.gun&&!o.coin).map(o=>o.id))]
function preview(){
if(current!==prize||screenId!=='capsule'||!queue.length)return
const i=queue.shift()
motorPool.sprite(showBase[i],2.32,0,0,0,0,0,false,0,0,false,2,true,true,i)
if(queue.length)globalThis.requestIdleCallback(preview)
}
globalThis.requestIdleCallback(preview)
}
crank.from=turn;crank.lever=crank.handle;lootTime=uiTime;strike(.55,1);return
}
if(!sample){
if(availableDraws(0,r)<count)return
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
if(prize.pool===1&&prize.plan&&a>=prize.plan.end&&mythMotorShow(t,a))return
if(prize.pool===2&&a>=crackAt){
if(fourScene(t,a))return
pageTop('四象巡游',(prize.pool===2?'限定币 '+book.limitedTokens:'币 '+book.tokens+' · 传说 '+book.legend),()=>transition(vault));moneyHit(2,175,11,79,44,true);return fleetReward(t,max(a,prize.plan.end+.2),true)
}
pageTop(prize.pool===2?"四象巡游":poolNames[prize.pool]+"扭蛋",sample?'试用':(prize.pool===2?'限定币 '+book.limitedTokens:'币 '+book.tokens+' · 传说 '+book.legend),()=>transition(vault))
const {time,shown,done,fx}=moveMachine(a,dt)
if(!sample)moneyHit(prize.pool===2?2:1,175,11,79,44,true)
if(prize.pool===1&&done)return fleetReward(t,a,true)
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
if(prize.pool===1&&count===1&&shown){
const o=results[0]
titleAt(o.coin?'限定币 ×1':itemName(o.id,false),180,554,25,ivoryMenu,alloys[o.tier])
captionAt(o.coin?'四象限定机专用':gradeTags[o.tier],180,596,16,alloys[o.tier])
}else if(count===1&&shown&&results[0].coin){
titleAt('限定币 ×1',180,554,25,ivoryMenu,limitedGold)
captionAt(sample?'试用 · 不计奖励':'四象限定机专用  ·  持有 '+book.limitedTokens,180,596,16,limitedGold)
}else if(count===1&&shown){
const {k,duplicate}=results[0]
if(done&&!sample){
rewardHit(15,120,330,510,0,'查看武器')
captionAt('长按奖品查看详情',180,622,13,ivoryMenu)
}
titleAt(weapons[k],180,554,25,ivoryMenu,alloys[grade(k)])
captionAt(metalNames[grade(k)]+'  /  '+(sample?'试用 · 不计奖励':duplicate?'同款材料 +1  ·  现有 '+book.copies[k]+' 件':'已加入收藏室'),180,596,16,alloys[grade(k)])
}else if(count===5){
for(let j=0;j<5;j++){
const x=15+67*j,got=j<shown,k=got?results[j].k:null
const col=got&&results[j].coin?limitedGold:got?alloys[prize.pool===1?results[j].tier:grade(k)]:'#455976'
pad(x,529,62,81,'#152239',col)
if(got&&results[j].coin){limitedCoinArt(x+31,560,19);captionAt('限定币',x+31,595,11,limitedGold);continue}
if(got){
if(done&&!sample)rewardHit(x,529,62,81,j,'查看'+weapons[k])
if(prize.pool===1){
fleetPic(results[j].id,x+31,561,.59,t,2.32)
const label=itemName(results[j].id,false)
captionAt(label,x+31,595,min(11,56/label.length),col)
continue
}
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
prizeActions(skyUI)
}
}
let claimPage=null
function rewardHit(x,y,w,h,j,label){
const result=prize
bind(x,y,w,h,()=>{if(result===prize)prize.focus=j},label)
buttons.at(-1).hold=()=>{
if(screenId==='capsule'&&prize===result)inspectReward(j)
}
}
function inspectReward(j){
const item=prize.results[j]
if(prize.sample||!item||item.coin)return
prize.focus=j
claimPage={prize,crank,balls,turn,elapsed:uiTime-lootTime}
buzz(10)
if(prize.pool)wardrobe(item.id,item.gun,'claim')
else{armView=item.k;compareWith=-1;showPage('weapon');fromPrize=true}
}
function returnClaim(){
if(!claimPage)return vault()
showPage('capsule')
;({prize,crank,balls,turn}=claimPage)
lootTime=uiTime-claimPage.elapsed
claimPage=null
}
function prizeActions(c){
const {r,pool,sample,demo,count}=prize
paneButton(15,641,157,51,'返回大厅',()=>transition(vault),c,false)
const label=sample?'再试一次':count===1?'再抽一次':'继续扭蛋'
paneButton(184,641,161,51,label,()=>{
if(!sample&&!availableDraws(pool,r))return notifyHub(pool===2?(seasonLive()?'限定币不足':'本期已结束'):'扭蛋币不足，请返回大厅兑换')
openMachine({r,pool,sample,demo},count)
},c,sample||availableDraws(pool,r)>0,16)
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
for(const k of ['coins','tokens','limitedTokens','gears','guardPity','roadPity'])if(!Number.isSafeInteger(book[k])||book[k]<0)book[k]=0
for(const [k,n] of [['fleet',20],['relicKit',4],['firstWins',3]]){
book[k]=[...new Set((Array.isArray(book[k])?book[k]:[]).filter(i=>Number.isInteger(i)&&i>=0&&i<n))]
}
if(!Number.isSafeInteger(book.legend)||book.legend<0)book.legend=0
if(book.fleet.includes(14)){book.fleet=book.fleet.filter(x=>x!==14);if(!book.fleet.includes(15))book.fleet.push(15);if(book.paintKit===14)book.paintKit=15}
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
if(t.win&&t.rank===2){
if(Math.random()<.15){book.limitedTokens++;t.gift='限定扭蛋币'}
else{book.legend++;t.gift='传说扭蛋币'}
}
value=t.win?(t.rank===2?1200:base):floor(base*.2*limit((t.stage-1+1-t.hp/t.maxHP)/(t.rank===2?2:1),0,1))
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
if(p===2)return seasonLive()?floor(book.limitedTokens/limitedFee):0
return book.tokens+book.legend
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
return Array(min(n,book.legend)).fill(3).concat(q).slice(0,n)
}
function tierRoll(p,r){
if(book.legend>0){book.legend--;return 3}
book.tokens--
return book.nextDraw?.[p?'regularCar':'regularWeapon']?.shift()??randomTier()
}
const salvageGears=[5,5,15,50,150,1000]
function collectDraw(id,gun,tier){
const bag=gun?book.relicKit:book.fleet,duplicate=bag.includes(id)
const gears=duplicate?salvageGears[tier]:0
if(!duplicate)bag.push(id)
else book.gears=min(Number.MAX_SAFE_INTEGER,book.gears+gears)
return {id,gun,tier,duplicate,gears}
}
function takeCustom(p){
const r=prize.r
if(availableDraws(p,r)<prize.count)return false
const list=[]
for(let j=0;j<prize.count;j++){
if(p===2)book.limitedTokens-=limitedFee
let id,gun=false,tier
if(p===2){
const options=Array.from({length:8},(_,i)=>i).filter(i=>i<4?!book.fleet.includes(i+16):!book.relicKit.includes(i-4))
const k=pick(options.length?options:[0,1,2,3,4,5,6,7]);gun=k>=4;id=gun?k-4:k+16;tier=5
}else{
tier=tierRoll(p,r,j)
if(tier===6){book.limitedTokens++;list.push({coin:true,tier:3});continue}
id=pick(paintFleet.map((_,i)=>i).filter(i=>i!==14&&i<16&&visualGrade(fleetGrade(i))===tier))
}
list.push(collectDraw(id,gun,tier))
}
prize.results=list;prize.plan=p===1?lootShow.plan(list):{peak:min(4,max(...list.map(v=>v.tier))),cues:[],markers:list.map((_,i)=>crackAt+i*pitch),end:crackAt+pitch*(list.length-1)+.4}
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
if(v.gear!==k){v.gear=k;play(174,62,.085,.046);play(1340+120*k,340,.027,.039,"square");airFx(2120,640,.059,.042);buzz(8)}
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
const a=v.pouchA||0,k=book.trip.charm||0,ink='#171627',gold='#ffe092'
g.save();g.translate(232,119);g.rotate(a)
seg(0,0,0,25,ink,3.6);seg(0,1,0,24,'#cc5334',1.6)
for(const [y,r] of [[2,3],[10,4],[17,2.6]]){
ellipse(0,y,r,r,ink);ellipse(0,y,r-1,r-1,y===10?'#c53629':'#cb8d41');ellipse(-1,y-1,1,1,gold)
}
g.translate(0,29+v.jolt);g.rotate(a*.18)
g.scale(.95+.05*cos(a*4+v.time*.8),1)
const face=(p,c)=>shape(p,c)
if(k===1){
const node=(i,r)=>[r*sin(i*PI/6),-r*cos(i*PI/6)]
for(let i=0;i<12;i++){
const slice=(l,r,c)=>face([node(i,l),node(i,r),node(i+1,r),node(i+1,l)],c)
slice(4,14,ink);slice(5,12,['#e1ffdf','#9fe8c1','#54c6a2','#219784','#207c73','#43a88d','#6dc7a3','#b3f1c4','#43b497','#409784','#8de4ba','#daffdf'][i])
slice(5,7,i<5?'#196760':'#c3ffd6')
}
bevel(-4,-14,8,6,1,'#8d542c');rect(-3,-14,5,4,gold)
}else if(k===2){
for(const d of [-1,1]){
g.save();seg(0,-10,d*7,d*5,ink,2);g.translate(d*7,d*5);g.rotate(d*.26+a*.2)
face([[-8,-6],[3,-10],[10,-5],[10,7],[-3,11],[-9,7]],ink)
face([[-7,-5],[3,-8],[8,-5],[-3,-2]],'#ffefbc')
face([[-7,-4],[-3,-1],[-3,9],[-7,6]],'#88603e')
face([[-2,-1],[8,-4],[8,6],[-2,9]],'#e3b36a')
ellipse(1,-5,1.4,1,ink)
for(const x of [0,5])for(const y of [1,5])ellipse(x,y-x*.27,1.15,1.15,ink)
if(d>0)ellipse(2.5,2.4,1,1,ink)
g.restore()
}
}else{
const rim=[[-10,-9],[7,-11],[12,-6],[12,10],[1,18],[-11,12],[-12,-6]]
face(rim,ink)
face([[-10,-5],[-7,-8],[7,-9],[10,-6],[10,10],[1,16],[-9,10]],'#995031')
face([[-10,-6],[-7,-8],[6,-9],[8,-6],[8,9],[0,14],[-10,9]],gold)
face([[-8,-5],[6,-7],[6,8],[0,12],[-8,8]],'#a81e2b')
face([[-8,-5],[6,-7],[-8,7]],'#da4233')
seg(9,-4,9,7,'#ffb453',1);seg(-7,-8,4,-9,'#fff3cc',1)
captionAt('安',-1,2,11,'#fff2bb')
}
g.translate(0,k===1?13:16);g.rotate(a*.5)
for(let j=-2;j<=2;j++)seg(0,2,j*1.6,14-Math.abs(j),['#43192a','#f3924f','#de3e29','#98242e','#491e26'][j+2],1.7)
ellipse(0,2,3,3,ink);ellipse(0,1,2,2,gold);g.restore()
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
bind(x-2,509.1,49,44,()=>{
const side=(i?v.wipeMode:v.lightMode)?0:1
if(i)v.wipeMode=side;else v.lightMode=side
play(side?342:260,112,.06,.025);buzz(6)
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
if(Math.abs(v.gearY-v.gear)<.006)panelStamp(v,'gateStamp',v.gear,303,578,50,125,()=>shiftConsole(v),uiDensity)
else shiftConsole(v)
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
function shiftConsole(v){
const x=328,y=672-v.gearY*32
g.save()
bevel(305,580,46,120,7,'#060c18');bevel(307,582,42,115,6,'#a98d65')
bevel(308,584,40,112,5,'#3c4654');bevel(311,587,34,106,6,'#141925')
bevel(317,589,22,102,5,'#030815')
for(const d of [-1,1]){
rect(x+d*18,589,1,99,d<0?'#e0dcc1':'#75695b')
rect(x+d*10,594,1,91,'#525469')
for(let j=0;j<3;j++){
const Y=672-j*32
rect(x+d*15-2,Y-2,5,5,'#080e19')
rect(x+d*15-1,Y-1,3,3,v.gear===j?'#ffcf69':'#8896a2')
}
for(let j=0;j<6;j++){
const a=j/6,b=(j+1)/6,u=y+((d<0?592:688)-y)*a,w=y+((d<0?592:688)-y)*b
shape([[x-9,u],[x+9,u],[x+8,w],[x-8,w]],j%2?'#191f2b':'#262c38')
shape([[x-9,w],[x+8,w],[x+4,w-d*2],[x-6,w-d*3]],'#4d5361')
}
}
g.translate(x,y)
ellipse(0,7,17,16,'#040814bf')
for(const [w,h,dy,c] of [[17,17,0,'#070915'],[15,16,0,'#706050'],[15,14,-2,'#dbc18b'],[14,14,-3,'#272734'],[13,12,-4,'#4f4140'],[12,12,-3,'#302b32'],[9,9,-5,'#bd9863'],[8,8,-5,'#121d2e']])ellipse(0,dy,w,h,c)
for(const d of [-1,1])for(let i=0;i<6;i++){
const X=d*(10+2*sin(i*.62))
rect(X,-10+3*i,1,2,d<0?'#ecc58b':'#bb8350')
}
rect(-7,-14,10,1,'#fff1cf');rect(-5,10,10,1,'#8a694f')
captionAt(String(v.gear+1),0,-4,12,'#ffda8a')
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
pad(8,461,344,251,'#402b27','#c39158')
captionAt('挂饰',26,672,14,gold,'left')
;['平安符','玉环','双骰子'].forEach((name,i)=>paneButton(78+i*88,654,80,36,name,()=>{p.charm=i;v.pouchV=2;saveGame();v.tab=''},gold,(p.charm||0)===i,14))
captionAt('行车设置',26,492,18,cream,'left')
paneButton(267,474,78,34,'收起',()=>v.tab='',gold)
captionAt('每 5.4 公里 +1 金币  ·  离线最多累计 8 小时',180,529,14,gold)
captionAt('100 金币可兑换 1 枚扭蛋币',180,552,13,cream)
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
}
function panelStamp(v,name,key,x,y,w,h,paint,res=2){
let entry=v[name]
if(!entry||entry.key!==key){
const tile=entry?.tile||deviceIO.surface(),dst=g
if(tile.width!==w*res||tile.height!==h*res){tile.width=w*res;tile.height=h*res}
g=context2D(tile)
try{
g.setTransform(res,0,0,res,-res*x,-res*y)
g.clearRect(x,y,w,h);g.imageSmoothingEnabled=false
paint()
}finally{g=dst}
v[name]=entry={key,tile}
}
g.drawImage(entry.tile,x,y,w,h)
}
function speedClock(v,p,h){
const speed=round(h.v*(v.pace||.6)),cream='#fff1cc',aqua=v.lit?'#8cffee':'#ffc663'
g.save();g.translate(103,-72);g.translate(77,578);g.scale(.91,.91);g.translate(-77,-578)
const cx=77,cy=578
panelStamp(v,'faceStamp',!!v.miles,16,517,122,122,()=>{
for(const [r,c] of [[59,'#070f1d'],[57,'#b68047'],[55,'#f7d28e'],[53,'#5e402c'],[51,'#09171e'],[47,'#132a31']])ellipse(cx,cy,r,r,c)
for(let j=0;j<=40;j++){
const a=PI*(.77+1.46*j/40),l=j%5?43:38
seg(cx+cos(a)*l,cy+sin(a)*l,cx+cos(a)*47,cy+sin(a)*47,j>=32?'#ff654b':'#788f92',j%5?1:2)
if(j%10===0)captionAt(String(v.miles?round(j*12*.62137):j*12),cx+cos(a)*31,cy+sin(a)*31,8,cream)
}
},uiDensity)
for(let j=0;j<=min(31,floor(speed/12));j++){
const a=PI*(.77+1.46*j/40),l=j%5?43:38
seg(cx+cos(a)*l,cy+sin(a)*l,cx+cos(a)*47,cy+sin(a)*47,aqua,j%5?1:2)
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
if(gesture?.cabin==='pull'&&v.pull>.12&&v.time>=(v.nextTension||0)){const p=v.pull;v.nextTension=v.time+.206-.115*p;play(107+p*155,127+p*167,.125,.009+.013*p,'triangle');airFx(1050+p*870,450,.051,.023)}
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
if(p.b?.label==='刹车'){p.cabin='brake';play(184,65,.09,.045);buzz(6);return}
if(!p.b&&p.y>62&&p.y<440&&expedition.sky.rain>0){p.cabin='glass';wipeByHand(expedition,p.x,p.y,p.x,p.y);return}
if(p.b){unlock();const j=["钥匙","平安袋","镜头","挡杆","方向盘","棘轮","涡轮","雨刷","车灯","摆件"].indexOf(p.b.label);if(j>=0){airFx(950+165*j,300,.06,.024);play(260+j*62,89,.069,.018)}}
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
if(p.cabin==='glass'){wipeByHand(expedition,p.X,p.Y,x,y);return}
if(p.cabin==='brake')return
if(["key","wheel","fan","pouch"].includes(p.cabin)){const n=floor((x+y)/16);if(n!==p.detent&&expedition.time>=(p.clickAt||0)){p.detent=n;p.clickAt=expedition.time+.076;play(p.cabin==="key"?1840:378,163,.042,.017);airFx(1300,330,.043,.018)}}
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
panelStamp(v,'wheelHousing',0,11,582,92,92,()=>{
for(const [r,c] of [[44,'#a75d38'],[43,'#311d1d'],[41,'#130f17'],[37,'#3b4554'],[34,black]])ellipse(57,628,r,r,c)
for(const a of [0,PI*.5,PI,PI*1.5])screw(57+40*cos(a),628+40*sin(a))
})
g.save();g.translate(57,627);g.rotate(v.wheel+.14*sin(v.time*1.6))
panelStamp(v,'wheelStamp',0,-37,-37,74,74,()=>{
for(const [r,c] of [[35,black],[33,'#ab6237'],[31,'#743521'],[27,'#3e211e'],[25,'#0a1321']])ellipse(0,0,r,r,c)
for(let j=0;j<32;j++)rect(29*cos(j*PI/16),29*sin(j*PI/16),2,1,'#edb875')
rect(-3,-33,6,8,gold)
for(const a of [0,PI,.5*PI]){
g.save();g.rotate(a);cast(6,-5,20,11);rect(13,-2,9,4,'#172532');g.restore()
}
hub(0,0,12)})
g.restore()
g.beginPath();g.arc(57,627,31,3.48,4.46);g.strokeStyle='#ffc487';g.lineWidth=1.6;g.stroke()
bind(19,588,76,78,()=>v.turnV=2,'方向盘')
const pull=v.pull||0,handle=604+65*pull
const leverArt=()=>{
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
}
if(!pull)panelStamp(v,'restLever',0,246,579,104,121,leverArt);else leverArt()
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
const travel=round(4*(v.brake||0))
bevel(124,693,112,26,5,'#080d17')
cast(127,695+travel,106,20-travel,chrome)
bevel(130,697+travel,100,16-travel,3,'#261e22')
for(let d of [-1,1])for(let i=0;i<6;i++)seg(180+d*(16+i*5),700+travel,180+d*(19+i*5),710,i<2&&travel?'#ff6740':'#766961',2)
captionAt('(!)',180,705+travel/2,12,travel?'#ff8964':'#ffc8a5')
bind(121,692,118,28,()=>{},'刹车')
if(v.sky.night>0){
g.save();g.globalAlpha=v.sky.night*.32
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
function tickTray(v,dt){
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
box.round++;box.rolling=false;box.rest=.28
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
const cover=level(2),cloud=level(1)+cover
const intensity=.31+.69*(.5+.5*sin(sec*.173+1.08*sin(sec*.096)))
const rain=cover*intensity
return {hr,night,amber,rain,cloud,label:['晴天','阴天','下雨'][mix<.5?old:cur],time:[floor(hr),floor(hr*60)%60].map(i=>String(i).padStart(2,'0')).join(':')}
}
function journeySky(v,p,stamp){
if(!Number.isFinite(p.sunrise)||p.sunrise>stamp)p.sunrise=stamp
const s=v.sky=skyState((stamp-p.sunrise)/1000),w=v.road.world
w.night=s.night>.52;w.wet=s.rain>.03;w.rainfall(s.rain)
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
rect(0,0,708,804,f.world.night?'#c68164':'#0b1635')
g.restore()
}
}
let rainAtlas
function makeRainAtlas(){
const cv=deviceIO.surface();cv.width=800;cv.height=80
const c=context2D(cv)
for(let warm=0;warm<2;warm++)for(let i=0;i<20;i++){
const r=.5+i/5
c.setTransform(3,0,0,3,20+i*40,20+warm*40)
const ell=(x,y,w,h,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(x*r,y*r,w*r,h*r,0,0,2*PI);c.fill()}
ell(0,0,1,1.22,'#09203994')
ell(0,-.28,.87,.94,'#b7e2f668')
ell(-.27,-.71,.45,.32,'#fbffff')
if(warm)ell(.28,.46,.55,.32,'#ffdfa1')
if(r>1.7)ell(.18,.69,.59,.21,'#cceeffcc')
}
return cv
}
function windscreen(v,dt){
const rain=v.sky.rain,b=v.blade,prev=v.lastSweep||0
const angle=u=>-.32-1.18*cos(u),a=angle(b),old=angle(prev)
v.lastSweep=b
if(!rain&&!b&&!prev&&!v.beads)return
const lo=b<prev?-1.50:min(a,old),hi=prev<PI&&b>=PI?.86:max(a,old)
const wet=v.beads??=[]
const seed=q=>{q.x=cosmeticRandom()*360;q.y=63+cosmeticRandom()*382;q.r=1.05+cosmeticRandom()**2*2.37;q.age=0;q.life=6+cosmeticRandom()*9}
const target=round(rain*230)
if(target||wet.length)rainAtlas??=makeRainAtlas()
if(wet.length<target){
const add=min(target-wet.length,v.glassStarted?max(1,round(dt*92)):target)
for(let i=0;i<add;i++){const q={};seed(q);if(!v.glassStarted)q.age=cosmeticRandom()*q.life;wet.push(q)}
v.glassStarted=true
}
g.save();g.beginPath();g.rect(0,62,360,388);g.clip()
const cells=v.wetCells??=new Array(46*50)
cells.fill(null)
for(let i=wet.length-1;i>=0;i--){
const q=wet[i]
q.age+=dt
if(q.age<=0)continue
if(q.age>q.life||q.y>448||q.y<62||q.x>360||q.x<0){
if(i>=target){wet.splice(i,1);continue}
if(!q.life){
q.x=limit(q.x+cosmeticRandom()*15-7.5,1,359);q.y=limit(q.y+cosmeticRandom()*14-7,63,447)
q.r=1+cosmeticRandom()**2*2.18;q.age=.01;q.life=6+cosmeticRandom()*7
}else seed(q)
}
const x=q.x,y=q.y,dy=451-y
if(b!==prev){
for(const pivot of [115,271]){
const dx=x-pivot,d=dx*dx+dy*dy
if(d>242*242||d<47*47)continue
const theta=Math.atan2(dx,dy)
if(theta>=lo-.012&&theta<=hi+.012){
if(q.r<1.65&&q.age>.35&&cosmeticRandom()<.21){q.r=1.06;q.age=.32}
else{q.age=-.27-cosmeticRandom()*(1.08-.65*rain);q.life=0}
break
}
}
}
if(q.age<=0)continue
const cell=floor(x/8)+46*floor((y-62)/8),peer=cells[cell]
if(peer&&peer.age>.72&&q.age>.72&&(peer.x-x)**2+(peer.y-y)**2<10){
peer.r=min(4.3,Math.sqrt(peer.r*peer.r+q.r*q.r));q.life=0;q.age=-.85;continue
}
cells[cell]=q
const r=q.r*(.53+.47*min(1,q.age*.79)),run=reduceMotion?0:max(0,r-1.75)*max(0,sin(q.age*2.2+x))
const air=limit((v.pace||.5)-.49,0,1)
const slide=run*(16-31*air)
q.x+=dt*run*air*(x-180)*.085;q.y+=dt*slide
g.globalAlpha=limit(min(.94,q.age*2.1,(q.life-q.age)*2,rain*2.8),0,1)
if(Math.abs(slide)>3)seg(x,y,x-run*air*(x-180)*.032,y-slide*.54,'#ddfaff58',r*.78)
const warm=v.lamps&&y>173&&y<350&&Math.abs(x-(v.beamX??180))<(355-y)*.38
const k=limit(round((r-.5)*5),0,19)
g.drawImage(rainAtlas,k*40,warm?40:0,40,40,x-6.6667,y-6.6667,13.3334,13.3334)
}
if(!wet.length)v.beads=null
g.globalAlpha=1
if(rain>.03){
g.globalAlpha=rain*(.035+.026*v.sky.night)
shape([[0,62],[94,62],[0,220]],'#c6ebff')
shape([[290,62],[316,62],[114,375],[88,375]],'#d7f1ff')
g.globalAlpha=1
}
if(b)for(const pivot of [115,271]){
g.save();g.translate(pivot,451);g.rotate(a)
seg(2,-43,2,-242,'#08142545',6)
seg(0,-43,0,-242,'#0e1824',4)
seg(-1,-47,-1,-240,'#8298a6',1)
seg(0,0,8,-88,'#091420',6);seg(8,-88,0,-151,'#142334',5)
seg(0,0,8,-88,'#627380',2);seg(8,-88,0,-151,'#627380',1)
for(const [x,y] of [[8,-88],[0,-151]]){ellipse(x,y,4,4,'#101828');ellipse(x,y,2,2,'#9dabb2')}
g.restore()
}
g.restore()
}
function wipeByHand(v,x0,y0,x1,y1){
const dx=x1-x0,dy=y1-y0
for(const q of v.beads||[]){
if(q.age<=0)continue
const t=limit(((q.x-x0)*dx+(q.y-y0)*dy)/(dx*dx+dy*dy||1),0,1)
const x=x0+t*dx,y=y0+t*dy,d=Math.hypot(q.x-x,q.y-y)
if(d>26)continue
if(d>16&&q.r>1.65){
q.x=limit(x+(q.x-x)*27/d,1,359);q.y=y+(q.y-y)*27/d
q.r=min(4,q.r+.65);q.life=q.age+2
}else{q.age=-.58-cosmeticRandom()*.72;q.life=0}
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
const tripPlaces=['海岛公路','红岩峡谷','海湾环线','风蚀荒原']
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
if(!book.trip||!Number.isFinite(book.trip.meters)||book.trip.meters<0||!Number.isFinite(book.trip.stamp))book.trip={meters:0,stamp,car:book.owned[0],passes:0}
const p=book.trip
if(!book.owned.includes(p.car))p.car=book.owned[0]
delete p.plan
if(!Number.isSafeInteger(p.passes))p.passes=0
if(!Number.isInteger(p.eventMs)||p.eventMs<0||p.eventMs>=120000)p.eventMs=0
if(p.creditMs>=tripPeriod&&p.creditMs<600000)p.creditMs=floor(p.creditMs*.3)
if(!Number.isSafeInteger(p.creditMs)||p.creditMs<0||p.creditMs>=tripPeriod)p.creditMs=0
if(!Number.isSafeInteger(p.goldEarned)||p.goldEarned<0)p.goldEarned=0
const note=tripAway(p,stamp)
expedition={zone:floor(p.meters/15000)%4,tab:'',page:0,save:0,time:0,zoom:1,notch:2,gear:2,gearY:2,shiftAt:21,lightMode:0,wipeMode:0,keyA:0,pouchA:0,box:newTray(),dice:[1,1,1],ult:0,report:note||p.summary,until:0,summaryTime:7,wheel:0,turnV:0,radio:0,wind:0,blade:0,boostDial:0,rotation:0,shaft:0,thrust:.38,drive:1,fan:1,rev:1,lit:true,pace:.64}
tripRoad(expedition)
showPage('journey');saveGame()
}
function tripRoad(v){
const [theme]=maps[v.zone],old=v.road
const f=v.road=createCircuit({theme,sky:'晴空',laps:Infinity,events:true,seed:87213+floor(book.trip.meters/15000)})
f.track.bend=()=>0;f.travel=v;journeySky(v,book.trip,Date.now());f.world.zones.splice(0);f.throttle(true)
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
journeySky(v,p,stamp);tickTray(v,dt)
if(v.ult>0&&(v.ult-=dt)<=0){h.mod=null;h.four=null}
f.throttle(true)
const before=h.s
const aid=max(0,(v.driveUntil||0)-v.time)
const turbo=(v.powerUp||0)*min(1,aid/2)
const targetPace=(v.ult>0?1.06:.415+v.thrust*.62)*[.90,1,1.08][v.gear]+turbo
const braking=gesture?.cabin==='brake'&&!v.tab
v.brake=(v.brake||0)+((braking?1:0)-(v.brake||0))*(1-Math.exp(-dt*12))
v.pace+=(min(1.53,targetPace)-v.pace)*(1-Math.exp(-dt*2))
advanceCabin(v,dt,h)
v.shaft+=dt*(1.2+h.v*v.pace*.038)
v.fanAngle=(v.fanAngle||0)+dt*v.fan*(2+v.pace*9)
v.piston=(v.piston||0)+dt*v.rev*(3+v.pace*10)
v.remaining=max(0,(v.remaining||0)-dt);v.summaryTime-=dt
h.pedalBrake=v.brake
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
const next=floor(p.meters/15000)%4
if(next!==v.zone&&!v.portal)v.portal=.001
if(v.portal){
v.portal+=dt
if(v.portal>=.7&&next!==v.zone){v.zone=next;tripRoad(v)}
if(v.portal>=1.4)v.portal=0
}
}
function tripChoice(v){
const car=v.tab==='车',list=car?[...book.owned.map(i=>-1-i),...book.fleet]:[...ownedGuns(),...book.relicKit.map(i=>36+i)]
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
let scenicBuffer
function journeyUI(dt){
const v=expedition,p=book.trip
tickTrip(v,dt)
const f=v.road,h=f.hero,k=book.guardGun,match=k>=0&&book.paintKit===16+k,c=match?traceColors[k]:skyUI
pageTop('无尽远行','',()=>{saveGame();transition(()=>{showPage('home')})})
g.save();g.translate(0,57);g.beginPath();g.rect(0,0,360,402);g.clip()
if(!scenicBuffer){scenicBuffer=deviceIO.surface();scenicBuffer.width=360;scenicBuffer.height=402}
const panel=g
g=context2D(scenicBuffer);g.imageSmoothingEnabled=false
try{
g.save();g.translate(180+(v.rattle||0)*10*sin(v.time*102),288);g.scale(.608*v.zoom,.608*v.zoom);g.translate(-354,-568);travelExposure(f);g.restore();cabinTint(v.sky)
}finally{g=panel}
g.drawImage(scenicBuffer,0,0)
g.restore()
windscreen(v,dt)
travelDesk(v,p,h,k,match)
if(v.tab==='配置')tripConfig(v,p,k,match)
else if(v.tab)tripChoice(v)
drawAir(v)
}
function driveTunnel(v,cx){
const t=v.portal,top=max(0,(t-.83)*1490),bottom=min(804,t*1490)
g.save();g.beginPath();g.rect(0,top,708,bottom-top);g.clip()
rect(0,0,708,804,'#101825')
rect(cx-147,0,294,804,'#303746')
for(const d of [-1,1]){
g.save();g.translate(cx,0);g.scale(d,1)
for(const [x,w,c] of [[131,4,'#ffca79'],[141,10,'#0b111e'],[151,24,'#56637a'],[175,18,'#242e43'],[193,42,'#394659'],[235,8,'#091321']])rect(x,0,w,804,c)
for(let i=-1;i<9;i++){
const y=round(i*110+t*710%110)
rect(44,y,3,44,'#a7abb1');rect(152,y,82,5,'#192130');rect(152,y+6,82,2,'#758094')
rect(145,y+21,16,59,'#141c29');rect(148,y+24,8,51,'#ffad53');rect(149,y+25,4,48,'#fff4ce')
flareAt(149,y+48,55,'#ff923b',.29)
for(let j=0;j<4;j++)seg(197,y+18+j*22,227,y+31+j*22,'#293447',7)
}
g.restore()
}
if(t<.55||t>.83){
const y=t<.55?bottom-13:top
rect(0,y,708,13,'#101824');rect(0,y+3,708,3,'#878578')
}
g.restore()
}
const names=models.map(m=>m.name)
const paints=['#ff6849','#5af6ff','#ffc039','#c99aff','#e3eeff','#bbec59','#719dff']
const zonesLab=['弹射起步','连续弯道','跳台试验','车群追逐']
const labInfo=['下拉拉杆，三灯变绿松手 · 暂停可重试','入弯自动漂移，出弯自动喷射','连续七座跳台，试试落地再喷','跟车、超越，试试每台车的专属 666']
const lore=['海湾维修站把两台废旧涡轮装上了它。','港口清障车改装，车鼻藏着双液压臂。','为跨越红岩峡谷的碎石坡而生。','单前轮切开气流，双翼在夜色中展开。','两条独立履带，来自冰原工坊的清障车。','林间巡逻车的长行程悬挂保留至今。','蓝色进气道藏着飞行俱乐部的秘密。']
const features=['双推进器展开，直道加速最强。','自动追击并铲飞一辆车，空道也能加速。','越野悬挂展开，弯道提速，落地再喷。']
const allAccess=/(?:^|[?&])test=all(?:&|$)/.test(deviceIO.query||'')
let testCar=-1,testMateArm=1
const giftSlot='dice.gift.v1'
let freePlay=false
try{freePlay=!allAccess&&deviceIO.load(giftSlot)==='1'}catch{}
const profileKey=freePlay?'zhitouche.review052.free':allAccess?'zhitouche.review052.test':'zhitouche.review052.local',nav=$('nav')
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
const mirrorKey=profileKey+'.mirror'
let book=profile(),loadBlocked=false,loadedKey='',savedRaw=null
function readProfile(){
let failed=false
for(const key of [profileKey,mirrorKey]){
try{
const raw=deviceIO.load(key)
if(raw==null)continue
book=checked(JSON.parse(raw));loadedKey=key;savedRaw=raw
return
}catch{failed=true}
}
loadBlocked=volatileSave=failed
}
readProfile()
function replenish(){
if(!freePlay)return
book.fleet=Array.from({length:20},(_,i)=>i).filter(i=>i!==14);book.relicKit=[0,1,2,3]
book.coins=book.tokens=book.limitedTokens=book.gears=999999
book.levels=weapons.map(()=>6);book.copies=weapons.map(()=>999)
book.medals=Array.from({length:9},(_,i)=>i)
}
replenish()
if(allAccess||freePlay){
book.owned=names.map((_,i)=>i);book.arms=[...new Set([...liveGuns,...book.arms])]
if(!freePlay&&!book.v5kit){book.levels=weapons.map(()=>1);book.copies=weapons.map(()=>5);book.v5kit=true}
book.sandbox=true
}
wallet();sound=book.sound!==false;$('waves').style.display=sound?'':'none'
let lastSavedJSON=JSON.stringify(book),pendingSave=false
const saveWarning=()=>loadBlocked?'存档读取异常，已保护旧数据':'进度未保存，请检查本机存储'
function saveGame(){
if(loadBlocked)return
replenish();book.sound=sound
try{
const data=JSON.stringify(book)
if(data===lastSavedJSON&&loadedKey===profileKey&&!pendingSave&&savedRaw===data)return
deviceIO.save(profileKey,data)
if(deviceIO.load(profileKey)!==data)throw Error('Profile write failed')
loadedKey=profileKey;savedRaw=lastSavedJSON=data;pendingSave=volatileSave=false
try{deviceIO.save(mirrorKey,data)}catch{}
}catch{volatileSave=pendingSave=true}
}
if(loadedKey===mirrorKey)saveGame()
else if(loadedKey===profileKey){
try{if(deviceIO.load(mirrorKey)!==savedRaw)deviceIO.save(mirrorKey,savedRaw)}catch{}
}
function flushProgress(){
if(!loadBlocked&&(pendingSave||JSON.stringify(book)!==lastSavedJSON))saveGame()
}
deviceIO.on('pagehide',flushProgress)
deviceIO.on('visibilitychange',()=>{if(deviceIO.hidden())flushProgress()})
function notifyHub(str){notice=str;noticeEnd=uiTime+2.6}
async function giftMode(){
if(freePlay){if(!await deviceIO.confirm('返回原来的正常存档？'))return}
else{
const code=await deviceIO.ask('输入兑换码','')
if(code==null)return
if(code.trim().toUpperCase()!=='ZYL666')return notifyHub('兑换码无效')
}
saveGame()
if(volatileSave)return notifyHub('本机存储不可用')
try{deviceIO.save(giftSlot,freePlay?'0':'1');deviceIO.home()}catch{notifyHub('请允许本地存储')}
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
$('exitRace').onclick=()=>transition(()=>mode==='lab'&&testReturn?returnSeries():showPage(mode==='lab'?'lab':mode==='myth'&&mission?'daily':'home'))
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
walletTip=null
hubPaused=false
itemPicker=null;dossier=0;drawer='';localDuo=false;touches.clear();tapDust=[];clickFlash=null
if(screenId==='race'){
resetPedal();active=paused=ended=false;prev=null
if(gain)gain.gain.value=0;if(windGain)windGain.gain.value=0;if(rainGain)rainGain.gain.value=0
if(sound)audio?.resume()
}
$('overlay').hidden=true;screenId=id;$('hubSound').hidden=false;nav.hidden=false;$('raceUI').hidden=true;$('guideBtn').hidden=false;$('guide').hidden=true;nav.setAttribute?.('aria-label',({journey:'无尽远行',vault:'扭蛋大厅',wardrobe:'典藏库',friends:'好友名片',driver:'车手档案',medals:'追击纪念章',daily:'每日战备',capsule:'扭蛋机',home:'骰子飞车首页',garage:'收藏室',lab:'试车场',detail:'车辆详情',weapon:'武器详情',records:'战绩册'})[id])
if(id==='home'||id==='vault')claimPage=null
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
if(reduceMotion||['garage','wardrobe','weapon','detail'].includes(screenId)){action();return}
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
function canTurnModel(){
if(screenId==='detail')return book.owned.includes(selected)
if(screenId==='wardrobe')return (showcase?book.relicKit:book.fleet).includes(focusItem)
if(screenId==='weapon')return !previewGun&&!dossier&&book.arms.includes(armView)
return false
}
nav.onpointerdown=e=>{
unlock()
if(gesture||transitioning||confirmTap)return
const [x,y]=xy(e)
const button=hitHub(x,y)
const closeTip=walletTip!=null&&walletTip.i===button?.money
walletTip=null
gesture={x,y,X:x,Y:y,start:e.timeStamp,at:e.timeStamp,id:e.pointerId,turn:canTurnModel()&&y>69&&y<370&&!button,moved:false,b:button,closeTip}
if(gesture.b?.hold){
const p=gesture,result=prize
deviceIO.wait(()=>{
if(gesture!==p||p.moved||screenId!=='capsule'||result!==prize||hubPaused||deviceIO.hidden())return
gesture=null;p.b.hold()
},400)
if(!gesture)return
}
if(screenId==='journey'){takeIdle(gesture,x,y);if(!gesture.tray&&!expedition.tab)grabCabin(gesture,x,y)}
if(gesture.b?.label==='拉杆'){crank.spring=null;crank.ramp=null;crank.want=crank.handle;crank.speed=0;gesture.machine=crank;unlock()}
scrollV=velocity=0;nav.setPointerCapture?.(e.pointerId)
}
nav.onpointermove=e=>{
const p=gesture;if(!p||p.id!==e.pointerId)return
const [x,y]=xy(e),dt=max(8,e.timeStamp-p.at)/1000
if(Math.hypot(x-p.x,y-p.y)>(p.b?.money!=null?10:6)){p.moved=true;if(p.b?.money!=null)walletTip=null}
if(p.cabin){
dragCabin(p,x,y,dt)
if(p.cabin==='pull'&&expedition.pullTarget>=.92)p.fullSince??=e.timeStamp
}
else if(p.tray)moveIdle(p,x,y,dt)
else if(screenId==='capsule'&&p.b?.label==='拉杆'){
if(p.moved)gripCrank(p,x,y,dt)
}else if(p.turn&&canTurnModel()){angleShow+=(x-p.X)*.018;velocity=limit((x-p.X)*.018/dt,-7,7)}
else if(p.moved&&scrollMax){scrollV=limit((p.Y-y)/dt,-1300,1300);rollTo(scrollY0+p.Y-y)}
p.X=x;p.Y=y;p.at=e.timeStamp
}
nav.onpointerup=e=>{
const p=gesture;if(!p||p.id!==e.pointerId)return
gesture=null
if(e.timeStamp-p.at>100)velocity=scrollV=0
const [x,y]=xy(e)
if(p.b?.money!=null){
if(p.moved||Math.hypot(x-p.x,y-p.y)>10||deviceIO.hidden()||hubPaused){walletTip=null;return}
if(!p.closeTip&&hitHub(x,y)?.money===p.b.money)openWalletTip(p)
return
}
if(p.cabin){if(p.cabin==='pull'&&y-p.y>6){dragCabin(p,x,y,.016);fireTray(expedition,p.fullSince==null?0:(e.timeStamp-p.fullSince)/1000)}else if(!p.moved)p.b?.action();return}
if(p.tray){const changed=x!==p.X||y!==p.Y;if(changed)moveIdle(p,x,y,max(8,e.timeStamp-p.at)/1000);releaseIdle(p,false,!changed&&e.timeStamp-p.at>110);return}
if(p.b?.label==='拉杆'){
if(Math.abs(y-p.y)>6||p.moved)gripCrank(p,x,y,max(8,e.timeStamp-p.at)/1000)
unwind(p,false);return
}
if(p.moved||Math.hypot(x-p.x,y-p.y)>7)return
if(!p.b&&screenId==='wardrobe'&&showcase===1&&canTurnModel()&&x>32&&x<328&&y>80&&y<335){triggerRelic();return}
if(p.b?.hold&&!hubPaused&&e.timeStamp-p.start>=400){p.b.hold();return}
if(p.b){
if(screenId==='journey'&&!expedition.tab&&p.b.y>435){p.b.action();return}
clickFlash={...p.b,page:screenId,drawer,at:uiTime}
unlock()
const back=p.b.label==='返回',primary=p.b.h>=50
play(back?481:primary?265:420,back?213:primary?662:672,.058,.026)
if(primary)play(114,69,.074,.04)
const page=screenId,sub=drawer
if(p.b.label==='收藏室'||['records','driver','friends','garage','wardrobe','weapon','detail'].includes(screenId)||reduceMotion){p.b.action();return}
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
nav.onpointercancel=e=>{walletTip=null;if(gesture&&e?.pointerId!=null&&gesture.id!==e.pointerId)return;if(gesture?.tray)releaseIdle(gesture,true);if(gesture?.b?.label==='拉杆')unwind(gesture,true);gesture=null;scrollV=velocity=0}
nav.onwheel=e=>{e.preventDefault();scrollV=0;rollTo(scrollY0+e.deltaY*.65)}
deviceIO.on('keydown',e=>{
if(screenId==='race'){if(e.key==='Escape'&&!paused&&!ended)suspend();else if(e.key==='Escape'&&paused)closeGuide();return}
if(hubPaused){if(e.key==='Escape')closeGuide();return}
if(e.key==='Escape'&&itemPicker&&$('guide').hidden){closePicker();return}
if(e.key==='Escape'&&dossier&&$('guide').hidden){dossier=0;return}
if(e.key==='Escape'&&drawer)return openBoard('')
if(e.key==='Escape'){$('guide').hidden?openGuide():closeGuide();return}
if(canTurnModel()&&e.key.startsWith('Arrow'))angleShow+=(e.key==='ArrowLeft'?-.3:e.key==='ArrowRight'?.3:0)
if(e.key==='Enter'&&screenId==='home'&&!itemPicker){e.preventDefault();transition(quickRace)}
})
function captionAt(str,x,y,size=15,c='#fff5dc',align='center',weight=800){
if(fourLettering(str,x,y,size,align))return
g.font=weight+' '+size+'px "PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif'
g.textAlign=align;g.textBaseline='middle'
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
k/=density
if(locked)lockedPreview(0,0,284,298,()=>g.drawImage(a.surface,round(142-a.origin*k),round(149-a.origin*k),a.surface.width*k,a.surface.height*k),x,y,false,false)
else g.drawImage(a.surface,round(x-a.origin*k),round(y-a.origin*k),a.surface.width*k,a.surface.height*k)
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
if(target&&target.money==null&&!target.ritual&&target.label!=="拉杆"&&target.w>0&&target.h>0){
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
bind(x,627,78,44,()=>{if(j===0){garageY=0;cabinet=0;showPage('garage');return}transition(()=>{garageY=0;cabinet=0;if(j===1){poolTab=1;vault()}else showPage(['garage','','lab','records'][j])})},labels[j])
}
if(volatileSave)captionAt(saveWarning(),180,688,12,'#ffba95')
else currencyBar(690,false)
}
function headerPlate(label,note){
const limited=note==='限定'
const tone=screenId==='wardrobe'?tierShade(showcase?5:fleetGrade(focusItem)):['vault','capsule'].includes(screenId)?tabColors[poolTab]:goldUI
bevel(79,12,176,45,7,'#0a1221')
bevel(79,10,176,45,7,limited?metalGold(79,10,255,55):'#40526a')
bevel(80.5,11.5,173,42,6,limited?'#100f12':'#17273d')
if(limited){
const face=g.createLinearGradient(0,13,0,52)
face.addColorStop(0,'#302920');face.addColorStop(.55,'#161516');face.addColorStop(1,'#0f1013')
bevel(82,13,170,39,5,face)
rect(90,14,58,1,'#976d36');rect(186,50,56,1,'#73532e')
titleAt(label,91,32,label.length>2?21:23,'#fff3c9',tone,'left')
limitedBadge(178,19,68,27,true,15)
return
}
const font='px "PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif'
const measure=(s,h,w)=>{g.font=w+' '+h+font;return g.measureText(s).width}
let h=label.length>=4?20:22,n=13
const width=()=>measure(label,h+(label==='四象巡游'?2:0),900)+(note?12+measure(note,n,800):0)
while(width()>154&&(h>18||n>12)){if(h>18)h--;else n--}
if(!note)titleAt(label,167,32,h,'#ffffff',tone)
else if(width()<=154){
titleAt(label,89,32,h,'#ffffff',tone,'left')
captionAt(note,244,32,n,tone,'right')
}else{
while(measure(note,n,800)>154&&n>10)n--
titleAt(label,167,22,16,'#ffffff',tone)
g.save();g.translate(167,43);g.scale(min(1,154/measure(note,n,800)),1)
captionAt(note,0,0,n,tone);g.restore()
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
rect(0,60,360,9,'#080f1c')
btn(15,17,58,34,'返回',back||(()=>transition(()=>showPage(screenId==='detail'||screenId==='weapon'?'garage':'home'))))
headerPlate(label,note)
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
const own=book.owned.includes(selected),k=selected%3,kit=models[selected],arm=min(1,form*2),age=t-formStart
pageTop(names[selected],'普通  /  0'+(selected+1)+'    /    '+['竞速','冲撞','越野'][k])
turntable(216,angleShow)
const jump=showKit&&age>.53&&age<1.45?sin((age-.53)*PI/.92):0
wheelContact(selected,180,216,2.31,angleShow,jump)
carPic(selected,180,216,2.31,angleShow,round(7*form),!own,arm,jump,false)
if(own)handleSpin(t);else captionAt("解锁后可旋转查看",180,350,13,dimUI)
pad(15,379,330,191,'#1e2c44','#3e5470')
radar(k)
captionAt('666  /  '+kit.part,193,409,15,skyUI,'left')
const lines=[['双涡轮同时开启','直道额外加速'],['自动追击，铲飞一车','无人时获得强推进'],['弯道额外加速','落地再喷射']][k]
lines.forEach((l,i)=>captionAt(l,193,444+i*24,14,'#fff5de','left'))
captionAt('出赛   '+book.uses[selected]+' 次',193,520,13,goldUI,'left')
captionAt(own?lore[selected]:"驾驶该车完成竞速即可解锁",180,597,14,dimUI)
transformSwitch(t)
carActions(()=>{testReturn={base:true,selected,course,pitSky};testSkin=-1;course=3;practiceStart()},own,own&&book.paintKit<0&&book.car===selected,()=>{book.car=selected;book.paintKit=-1;saveGame()},goldUI)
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
btn(16,268,328,42,freePlay?'无限版  ·  返回正常存档':'兑换码',giftMode)
}
captionAt(volatileSave?'本次进度未能保存':'本机记录 · 最近 50 场',18,345,13,volatileSave?goldUI:dimUI,'left')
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
function sceneScale(){return screenId==='journey'?2: ['garage','weapon','wardrobe','detail'].includes(screenId)?3:screenId==='capsule'?2:uiDensity}
function drawHub(t){
const capsulePage=screenId==='capsule'
const dt=uiPrev===null?0:limit((t-uiPrev)/1000,0,capsulePage&&lootTime>=0?.36:.07)
if((screenId==='journey'||screenId==='home')&&uiPrev!==null&&dt<.012)return
if(screenId!=='journey'&&screenId!=='home'&&screenId!=='garage'&&screenId!=='capsule'&&dt<.031&&uiPrev!==null&&!gesture)return
const entering=uiPrev===null
uiPrev=t;uiTime+=dt
const idle=(itemPicker||screenId==='driver'||screenId==='garage'||screenId==='weapon'&&dossier)&&!entering&&!gesture&&
!confirmTap&&!transitioning&&Math.abs(scrollV)<.01&&uiTime>=noticeEnd&&
(!clickFlash||uiTime-clickFlash.at>.22)&&cv.width===360*sceneScale()&&cv.height===720*sceneScale()
const token=idle&&screenId==='garage'&&!reduceMotion&&(cabinet?shelf===5||shelf===-1:carFilter===5||carFilter===-1)?[cabinet,carFilter,shelf,compareWith,round(scrollY0),floor(uiTime*9)].join('/') :idle&&itemPicker?['picker',itemPicker.kind,itemPicker.page,itemPicker.tier,itemPicker.value,round(scrollY0),itemPicker.gun,itemPicker.j].join('/'):idle&&screenId==='driver'?['pit',shopLight(reduceMotion?0:uiTime),book.driver.nick,book.driver.no,book.driver.name,book.driver.car,...book.driver.guns].join('/'):idle?[screenId,dossier,cabinet,carFilter,shelf,armView,compareWith,round(scrollY0)].join('/'):null
if(token&&idleView===token)return
idleView=token;buttons=[]
const scale=sceneScale(dt)
if(cv.width!==360*scale){cv.width=360*scale;cv.height=720*scale}
g=context2D(cv);g.setTransform(scale,0,0,scale,0,0);g.imageSmoothingEnabled=false
if(!gesture){
if(canTurnModel()){angleShow+=velocity*dt;velocity*=Math.exp(-6*dt)}
else velocity=0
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
if(walletTip)drawWalletTip()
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