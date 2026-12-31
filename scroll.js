/* Natural, smooth scroll-driven motion without any sticky scroll lock:
   1) .reel-open: gentle 3D tilt-in as featured stages enter viewport
   2) .fan: cards fan smoothly out of deck on natural scroll */
window.SCENES=(()=>{
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>t*t*(3-2*t);
let on=false,raf=0;

function fan(el,r,vh){
  const m=G(el,()=>[...el.children].map(c=>[c,el.clientWidth/2-(c.offsetLeft-el.offsetLeft)-c.offsetWidth/2,el.clientHeight/2-(c.offsetTop-el.offsetTop)-c.offsetHeight/2]));
  const t=ease(cl((vh-r.top)/(vh*.82)));
  m.forEach(([c,x,y],i)=>c.style.transform=t===1?'none':`translate(${x*(1-t)}px,${y*(1-t)+54*(1-t)}px) rotate(${(x>0?-1:1)*(7+i*2.5)*(1-t)}deg) scale(${mix(.74,1,t)})`);
}

function reelOpen(el,r,vh){
  const t=ease(cl((vh-r.top)/(vh*.78)));
  const rx=mix(10,0,t),sc=mix(.91,1,t);
  el.style.transform=t===1?'none':`perspective(1400px) rotateX(${rx.toFixed(2)}deg) scale(${sc.toFixed(3)})`;
}

const S=[
  ['.reel-open',reelOpen],
  ['.fan',fan]
].flatMap(([q,f])=>$$(q).map(e=>[e,f]));

let memo=new Map(),box=[],vh=innerHeight;
function G(el,f){let m=memo.get(el);if(!m)memo.set(el,m=f());return m}
function measure(){memo=new Map();vh=innerHeight;box=S.map(([e])=>{const r=e.getBoundingClientRect();return{y:r.top+scrollY,h:r.height}})}
const paint=all=>S.forEach(([e,f],i)=>{const top=box[i].y-scrollY,h=box[i].h;if(all||top+h>-vh*.3&&top<vh*1.3)f(e,{top,height:h,bottom:top+h},vh)});
function draw(){raf=0;if(on)paint()}
const ask=()=>{raf||=requestAnimationFrame(draw)};
const again=()=>{if(on){measure();paint(true)}};
addEventListener('scroll',ask,{passive:true});addEventListener('resize',again);addEventListener('load',again);new ResizeObserver(again).observe(document.body);

function set(v){
  if(v===on)return;
  on=v;document.body.classList.toggle('moving',v);
  if(!v)$$('.fan>*,.reel-open').forEach(e=>e.removeAttribute('style'));
  else again();
}
return{set,draw:again};
})();
