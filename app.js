{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const isAr=()=>document.documentElement.lang==='ar';
const fmt=s=>{if(!Number.isFinite(s)||s<0)return'0:00';const m=Math.floor(s/60),sec=Math.floor(s%60);return`${m}:${sec<10?'0':''}${sec}`};

let still=calm;

/* ---- scroll progress bar ---- */
const prog=$('#progress');
const upProg=()=>{if(prog){const h=document.documentElement.scrollHeight-innerHeight;prog.style.transform=`scaleX(${h>0?Math.min(1,scrollY/h):0})`}};
addEventListener('scroll',upProg,{passive:true});addEventListener('resize',upProg);upProg();

/* ---- word-by-word heading rise & tabular stats count-up (no re-flicker on lang switch) ---- */
const seenOnce=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){seenOnce.unobserve(e.target);e.target.go()}}),{rootMargin:'0px 0px -8% 0px'});
function words(instant=false){
  if(still)return;
  $$('h1,.band h2').forEach(h=>{
    const already=h.dataset.shown==='1';
    h.innerHTML=h.textContent.trim().match(isAr()?/[!-~]+(?:\s+[!-~]+)*|\S+/g:/\S+/g).map((w,i)=>`<span class="w"><span style="--i:${i}">${w}</span></span>`).join(' ');
    if(already||instant){h.classList.add('up');h.dataset.shown='1';return}
    h.classList.remove('up');
    h.go=()=>{h.classList.add('up');h.dataset.shown='1'};
    seenOnce.observe(h);
  });
}
if(!calm)$$('.big').forEach(b=>{
  const n=b.firstChild,m=n&&n.nodeType===3&&n.data.match(/^([\d.]+)(.*)$/);if(!m)return;
  const end=n.data,dec=(m[1].split('.')[1]||'').length;
  b.go=()=>{if(still)return;let s=0;const f=ts=>{s||=ts;const p=Math.min(1,(ts-s)/1400);if(p<1&&!still){n.data=(m[1]*(1-(1-p)**4)).toFixed(dec)+m[2];requestAnimationFrame(f)}else n.data=end};requestAnimationFrame(f)};
  seenOnce.observe(b)});

/* ---- magnetic 3D tilt, spotlight glow & stage mouse parallax ---- */
if(matchMedia('(hover:hover)').matches){
  document.addEventListener('pointermove',e=>{
    if(still)return;
    const el=e.target.closest('.clip,.shotcard');
    if(el){
      const r=el.getBoundingClientRect();
      const px=(e.clientX-r.left)/r.width,py=(e.clientY-r.top)/r.height;
      el.style.setProperty('--mx',(px*100).toFixed(1)+'%');
      el.style.setProperty('--my',(py*100).toFixed(1)+'%');
      el.style.setProperty('--rx',((.5-py)*5.5).toFixed(2)+'deg');
      el.style.setProperty('--ry',((px-.5)*5.5).toFixed(2)+'deg');
    }
    const stage=e.target.closest('.reels-pin,.onebrand');
    const scr=stage&&stage.querySelector('.screen');
    if(scr){
      const r=stage.getBoundingClientRect();
      const px=(e.clientX-r.left)/r.width-.5,py=(e.clientY-r.top)/r.height-.5;
      scr.style.setProperty('--px',(-py*5).toFixed(2)+'deg');
      scr.style.setProperty('--py',(px*6).toFixed(2)+'deg');
    }
  },{passive:true});
  document.addEventListener('pointerout',e=>{
    const el=e.target.closest('.milestone,.clip,.shotcard');
    if(el&&!el.contains(e.relatedTarget)){el.style.setProperty('--rx','0deg');el.style.setProperty('--ry','0deg')}
    const stage=e.target.closest('.reels-pin,.onebrand');
    const scr=stage&&stage.querySelector('.screen');
    if(scr&&!stage.contains(e.relatedTarget)){scr.style.setProperty('--px','0deg');scr.style.setProperty('--py','0deg')}
  });
}

/* ---- bilingual AR <-> EN switcher ---- */
const texts=$$('[data-en]').map(e=>({e,ar:e.innerHTML,en:e.dataset.en}));
const idea=$('#idea'),ph=idea.placeholder;
let firstInit=true;
function lang(l){
  const d=document.documentElement;d.lang=l;d.dir=l==='ar'?'rtl':'ltr';
  texts.forEach(t=>{t.e.innerHTML=t[l]});words(!firstInit);firstInit=false;SCENES.draw();BALL.words();
  idea.placeholder=l==='ar'?ph:idea.dataset.ph;
  const b=$('#lang');b.textContent=l==='ar'?'EN':'ع';b.setAttribute('aria-label',l==='ar'?'Switch to English':'التحويل للعربية');
  brief();stillness();
  $('#shut').setAttribute('aria-label',l==='ar'?'إغلاق':'Close');
  $('#imgshut').setAttribute('aria-label',l==='ar'?'إغلاق':'Close');
  const rp=$('#replay-btn');if(rp)rp.textContent=l==='ar'?'إعادة التشغيل':'Replay';
  if($('#player').open)syncVidNav();
  if($('#imgbox').open)syncImgNav();
}
$('#lang').onclick=()=>{const l=isAr()?'en':'ar';lang(l);try{localStorage.setItem('lang',l)}catch{}};

/* ---- WhatsApp brief ---- */
function brief(){
  const [a,e]=$('[name=kind]:checked').value.split('|'),t=idea.value.trim();
  const msg=isAr()?`مرحبًا آدم، أرغب في ${a}.`:`Hi Adam, I need: ${e}.`;
  $('#wa').href='https://wa.me/201111932375?text='+encodeURIComponent(msg+(t?'\n'+t:''));
}
$('.brief').addEventListener('input',brief);
$$('[data-copy]').forEach(b=>b.onclick=async()=>{
  try{await navigator.clipboard.writeText(b.dataset.copy);b.textContent=isAr()?'تم النسخ':'Copied'}
  catch{b.textContent=isAr()?'انسخه يدويًا':'Copy it by hand'}
  setTimeout(()=>b.textContent=isAr()?'نسخ':'Copy',1800)});

/* ---- interactive Before/After split slider ---- */
$$('.cmp').forEach(c=>{
  const r=c.querySelector('input[type=range]');
  const set=v=>{c.style.setProperty('--pos',v+'%')};
  if(r){set(r.value);r.addEventListener('input',()=>set(r.value))}
});

/* ---- interactive category filters ---- */
$$('.filters').forEach(bar=>{
  const sec=bar.closest('section');
  const btns=[...bar.querySelectorAll('button[data-filter]')];
  const cards=[...sec.querySelectorAll('[data-cat]')];
  btns.forEach(b=>b.onclick=()=>{
    const f=b.dataset.filter;
    btns.forEach(x=>x.setAttribute('aria-pressed',x===b));
    cards.forEach(c=>{
      const cats=(c.dataset.cat||'').split(' ');
      c.hidden=f!=='all'&&!cats.includes(f);
    });
    sec.querySelectorAll('.design-wall,.g3,.g2').forEach(g=>{
      if(!g.querySelector('[data-cat]'))return;
      const hasVis=[...g.querySelectorAll('[data-cat]')].some(c=>!c.hidden);
      g.hidden=!hasVis;
    });
  });
});

/* ---- Pro Custom Video Player (.vp-host): full duration + ±10s + 1x/1.25x/1.5x/2x + seek ---- */
const SVG_PLAY='<svg viewBox="0 0 24 24"><path d="M6 4l15 8-15 8z"/></svg>';
const SVG_PAUSE='<svg viewBox="0 0 24 24"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>';
const SVG_VOL='<svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02z"/></svg>';
const SVG_MUTE='<svg viewBox="0 0 24 24"><path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z"/></svg>';
const SVG_FS='<svg viewBox="0 0 24 24"><path d="M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z"/></svg>';

function attachProPlayer(host){
  const isInline=host.classList.contains('screen')||host.classList.contains('wide-stage');
  let vid=host.querySelector('video');
  if(!vid){
    const k=host.dataset.v;
    vid=document.createElement('video');
    vid.playsInline=true;vid.preload='metadata';vid.loop=false;
    vid.poster=`v/${k}.webp`;vid.src=VSRC(k);
    host.append(vid);
  }else{
    vid.controls=false;vid.loop=false;
  }

  let badge=null,bigPlay=null;
  if(isInline){
    badge=document.createElement('span');badge.className='vp-badge';
    badge.textContent=host.dataset.title||'';
    bigPlay=document.createElement('button');bigPlay.type='button';bigPlay.className='vp-bigplay';
    bigPlay.setAttribute('aria-label','تشغيل الفيديو كاملًا');bigPlay.innerHTML=SVG_PLAY;
    host.append(badge,bigPlay);
  }

  const bar=document.createElement('div');bar.className='vp-bar';
  const speeds=host.dataset.watch?'1,1.5,2':'1,1.25,1.5,2';
  bar.innerHTML=`
    <div class="vp-prog-row">
      <input type="range" class="vp-seek" min="0" max="1000" value="0" aria-label="Seek timeline">
      <span class="vp-time">0:00 / 0:00</span>
    </div>
    <div class="vp-ctrl-row">
      <div class="vp-grp">
        <button type="button" class="vp-btn vp-play" aria-label="Play/Pause">${SVG_PLAY}</button>
        <button type="button" class="vp-btn vp-rew" title="-10s">-10s</button>
        <button type="button" class="vp-btn vp-fwd" title="+10s">+10s</button>
      </div>
      <div class="vp-speeds" role="group" aria-label="Playback speed">
        ${speeds.split(',').map(s=>`<button type="button" class="vp-spd" data-rate="${s}" aria-pressed="${s==='1'}">${s}x</button>`).join('')}
      </div>
      <div class="vp-grp">
        <button type="button" class="vp-btn vp-loop" aria-pressed="false" title="تكرار / Repeat">↻</button>
        <button type="button" class="vp-btn vp-mute" aria-label="Mute">${SVG_VOL}</button>
        <button type="button" class="vp-btn vp-fs" aria-label="Fullscreen">${SVG_FS}</button>
      </div>
    </div>`;
  host.append(bar);

  const q=s=>bar.querySelector(s),seek=q('.vp-seek'),timeEl=q('.vp-time'),playBtn=q('.vp-play'),
        rewBtn=q('.vp-rew'),fwdBtn=q('.vp-fwd'),loopBtn=q('.vp-loop'),muteBtn=q('.vp-mute'),
        fsBtn=q('.vp-fs'),spdBtns=[...bar.querySelectorAll('.vp-spd')];
  let rate=1,scrubbing=false;

  const syncPlay=()=>{
    const playing=!vid.paused&&!vid.ended;
    host.classList.toggle('playing',playing);
    playBtn.innerHTML=playing?SVG_PAUSE:SVG_PLAY;
  };
  const syncMute=()=>{muteBtn.innerHTML=(vid.muted||vid.volume===0)?SVG_MUTE:SVG_VOL};
  const syncLoop=()=>{if(loopBtn){loopBtn.classList.toggle('on',vid.loop);loopBtn.setAttribute('aria-pressed',String(vid.loop))}};
  const syncTime=()=>{
    const d=vid.duration||0,c=vid.currentTime||0;
    if(!scrubbing)seek.value=d>0?Math.round((c/d)*1000):0;
    timeEl.textContent=`${fmt(c)} / ${fmt(d)}`;
  };
  const applyRate=r=>{
    rate=r;vid.playbackRate=r;
    spdBtns.forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.rate===r)));
  };
  const togglePlay=()=>{
    if(isInline)host.dataset.userLocked='1';
    if(vid.paused||vid.ended){
      if(vid.ended)vid.currentTime=0;
      vid.playbackRate=rate;vid.muted=false;
      if(vid.volume<0.1)vid.volume=0.8;
      $$('.screen video,.wide-stage video').forEach(o=>{if(o!==vid&&!o.paused)o.pause()});
      BALL.pause();vid.play().catch(()=>{});
    }else vid.pause();
    pick();
  };

  if(bigPlay)bigPlay.onclick=e=>{e.stopPropagation();togglePlay()};
  vid.onclick=e=>{e.stopPropagation();togglePlay()};
  playBtn.onclick=e=>{e.stopPropagation();togglePlay()};
  rewBtn.onclick=e=>{e.stopPropagation();vid.currentTime=Math.max(0,(vid.currentTime||0)-10);syncTime()};
  fwdBtn.onclick=e=>{e.stopPropagation();const d=vid.duration||1e6;vid.currentTime=Math.min(d,(vid.currentTime||0)+10);syncTime()};
  if(loopBtn)loopBtn.onclick=e=>{e.stopPropagation();vid.loop=!vid.loop;syncLoop()};
  muteBtn.onclick=e=>{e.stopPropagation();vid.muted=!vid.muted;if(!vid.muted&&vid.volume===0)vid.volume=0.8;syncMute()};
  spdBtns.forEach(b=>b.onclick=e=>{e.stopPropagation();applyRate(+b.dataset.rate)});
  seek.addEventListener('pointerdown',()=>{scrubbing=true});
  seek.addEventListener('pointerup',()=>{scrubbing=false});
  seek.addEventListener('input',e=>{e.stopPropagation();const d=vid.duration||0;if(d>0)vid.currentTime=(+seek.value/1000)*d;timeEl.textContent=`${fmt(vid.currentTime)} / ${fmt(d)}`});
  fsBtn.onclick=e=>{
    e.stopPropagation();
    if(host.classList.contains('screen')){
      const sec=host.closest('.onebrand');
      const cur=sec&&sec.querySelector(`.thumbs .clip[data-v="${host.dataset.v}"]`);
      vid.pause();
      vidList=sec?[...sec.querySelectorAll('.thumbs .clip')]:[];
      const idx=cur?vidList.indexOf(cur):0;
      openVidAt(idx>=0?idx:0);
      return;
    }
    if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
    else(host.requestFullscreen?host.requestFullscreen():vid.requestFullscreen?.())?.catch?.(()=>{});
  };

  vid.addEventListener('play',()=>{vid.playbackRate=rate;syncPlay();syncMute()});
  vid.addEventListener('pause',syncPlay);
  vid.addEventListener('ended',()=>{syncPlay();syncTime()});
  vid.addEventListener('loadedmetadata',()=>{vid.playbackRate=rate;syncTime();syncMute();syncLoop()});
  vid.addEventListener('timeupdate',syncTime);
  vid.addEventListener('volumechange',syncMute);
  vid.addEventListener('vp:reset',()=>{seek.value=0;timeEl.textContent='0:00 / 0:00';vid.playbackRate=rate;syncPlay();syncMute();syncLoop()});

  host.vpLoad=(k,title,autoPlay=true)=>{
    host.dataset.v=k;
    if(badge&&title!==undefined)badge.textContent=title;
    const targetSrc=VSRC(k),same=vid.getAttribute('src')===targetSrc;
    if(!same){
      vid.poster=`v/${k}.webp`;
      vid.src=targetSrc;
      vid.loop=false;
      vid.dispatchEvent(new Event('vp:reset'));
    }
    if(autoPlay){
      host.dataset.userLocked='1';
      vid.muted=false;if(vid.volume<0.1)vid.volume=0.8;
      $$('.screen video,.wide-stage video').forEach(o=>{if(o!==vid&&!o.paused)o.pause()});
      BALL.pause();vid.play().catch(()=>{});
      pick();
    }
  };
  host.vpRate=()=>rate;
  syncPlay();syncMute();syncLoop();
}
$$('.vp-host').forEach(attachProPlayer);

/* ---- natural staggered card entrance as you scroll down ---- */
$$('.stagger').forEach(g=>{
  [...g.children].forEach((c,i)=>c.style.setProperty('--i',i));
  if(still||calm){g.classList.add('show');return}
  const o=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){o.disconnect();g.classList.add('show')}},{rootMargin:'0px 0px -8% 0px'});
  o.observe(g);
});

/* ---- lightweight silent loop previews on grid card hover; full video plays in Pro Player on click ---- */
const vids=$$('.clip video'),on=new Set(),cores=navigator.hardwareConcurrency||4;
let cap=innerWidth<760?2:cores>=8?5:cores>=6?4:3,hot=null,busy=0,lastPick=0;
const halt=()=>still||$('#player').open||$('#imgbox').open||document.hidden||BALL.busy()||$$('.vp-host.playing').length>0;
const start=v=>{if(!v.src)v.src=`v/${v.closest('.clip').dataset.v}_loop.mp4`;if(v.paused)v.play().catch(()=>{})};
const stop=v=>{if(!v.paused)v.pause()};
function pick(){
  busy=0;lastPick=performance.now();
  const h=halt(),mid=innerHeight/2,cx=innerWidth/2;
  const near=h?[]:[...on].filter(v=>!v.closest('.off')).map(v=>{const r=v.parentNode.getBoundingClientRect();return[v,Math.round(Math.abs(r.top+r.height/2-mid)/60)*1e4+Math.abs(r.left+r.width/2-cx)-(v===hot?1e7:0)]}).sort((a,b)=>a[1]-b[1]).map(x=>x[0]);
  near.length=Math.min(near.length,near[0]?.closest('.rail')?cap+(innerWidth<760?1:3):cap);
  vids.forEach(v=>near.includes(v)?start(v):stop(v));
}
const later=()=>{if(performance.now()-lastPick>500)pick();else{clearTimeout(busy);busy=setTimeout(pick,140)}};
window.PLAY=pick;
const eye=new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting)on.add(e.target);else{on.delete(e.target);stop(e.target)}});later()});
const far=new IntersectionObserver(es=>es.forEach(({target:v,isIntersecting:x})=>{if(!x&&v.src){v.classList.remove('live');v.removeAttribute('src');v.load()}}),{rootMargin:'90% 0px'});
vids.forEach(v=>{v.muted=true;v.addEventListener('playing',()=>v.classList.add('live'));eye.observe(v);far.observe(v);
  const c=v.closest('.clip');c.onpointerenter=e=>{if(e.pointerType==='mouse'){hot=v;pick()}};c.onpointerleave=()=>{hot=null}});
addEventListener('scroll',later,{passive:true});document.addEventListener('visibilitychange',pick);

/* ---- prefetch strip images near viewport ---- */
const rows=new IntersectionObserver(es=>es.forEach(({target:r,isIntersecting:x})=>{if(x){rows.unobserve(r);r.querySelectorAll('img[data-src]').forEach(i=>{i.loading='eager';i.src=i.dataset.src;i.removeAttribute('data-src')})}}),{rootMargin:'1200px 0px'});
$$('.run').forEach(r=>rows.observe(r));

/* ---- stop / start all motion ---- */
function stillness(){
  document.body.classList.toggle('still',still);SCENES.set(!still);BALL.set(!still);RAILS.wake();
  const b=$('#still');b.setAttribute('aria-pressed',still);
  b.setAttribute('aria-label',still?(isAr()?'تشغيل الحركة':'Play all motion'):(isAr()?'إيقاف الحركة':'Pause all motion'));
  b.querySelector('path').setAttribute('d',still?'M5 2l16 10L5 22z':'M5 3h5v18H5zM14 3h5v18h-5z');
}
$('#still').onclick=()=>{still=!still;stillness();pick()};

/* ---- comfortable modal player with Prev/Next, Replay & Pro Speed/±10s ---- */
const dlg=$('#player'),film=dlg.querySelector('video'),repOv=$('#replay-ov'),repBtn=$('#replay-btn');
const hush=()=>{BALL.pause();$$('.screen video,.wide-stage video').forEach(v=>{v.muted=true;if(!v.paused)v.pause()})};
let vidList=[],vidIdx=0;

function openVidAt(idx){
  if(!vidList.length)return;
  vidIdx=(idx+vidList.length)%vidList.length;
  const c=vidList[vidIdx],k=c.dataset.v;
  hush();repOv.hidden=true;
  film.loop=false;film.muted=false;if(film.volume<0.1)film.volume=0.85;
  film.poster=`v/${k}.webp`;film.src=VSRC(k);
  film.dispatchEvent(new Event('vp:reset'));
  dlg.className=c.classList.contains('h')?'wide':'';
  $('#pt').textContent=c.querySelector('b')?.textContent||'';
  $('#pd').textContent=c.querySelector('small')?.textContent||'';
  syncVidNav();
  if(!dlg.open)dlg.showModal();
  pick();film.play().catch(()=>{});
}
function syncVidNav(){
  $('#vcnt').textContent=`${vidIdx+1} / ${vidList.length}`;
  $('#vprev').disabled=vidList.length<2;
  $('#vnext').disabled=vidList.length<2;
  $('#vprev').textContent=isAr()?'السابق':'Prev';
  $('#vnext').textContent=isAr()?'التالي':'Next';
}
film.addEventListener('ended',()=>{repOv.hidden=false});
film.addEventListener('play',()=>{repOv.hidden=true});
repBtn.onclick=()=>{repOv.hidden=true;film.currentTime=0;film.play().catch(()=>{})};
$('#vprev').onclick=()=>openVidAt(vidIdx-1);
$('#vnext').onclick=()=>openVidAt(vidIdx+1);

$$('button.clip').forEach(c=>c.onclick=()=>{
  const s=c.closest('.onebrand');if(s&&c.closest('.thumbs'))return screen(s,c);
  const sec=c.closest('section');
  vidList=[...(sec?sec.querySelectorAll('button.clip'):[c])].filter(x=>!x.closest('[aria-hidden="true"]'));
  const i=vidList.indexOf(c);
  openVidAt(i>=0?i:0);
});

let from=0;
function screen(s,c){
  hush();
  const box=s.querySelector('.screen.vp-host'),k=c.dataset.v,title=c.querySelector('b')?.textContent||'';
  from=scrollY;
  s.querySelectorAll('.thumbs .clip').forEach(t=>t.setAttribute('aria-pressed',t.dataset.v===k));
  if(box&&box.vpLoad){box.vpLoad(k,title,true)}
  const r=box.getBoundingClientRect(),hh=$('header').offsetHeight;
  if(r.top<hh-60||r.bottom>innerHeight+60){const to=scrollY+r.top-hh-12;from=to;scrollTo({top:to,behavior:'instant'})}
  pick();
}
addEventListener('scroll',()=>{if(Math.abs(scrollY-from)<40)return;$$('.screen video,.wide-stage video').forEach(v=>{v.muted=true});BALL.mute()},{passive:true});
$$('.screen,.wide-stage').forEach(b=>new IntersectionObserver(([e])=>{const f=b.querySelector('video');if(!f)return;if(!e.isIntersecting&&!f.paused)f.pause()}).observe(b));
$('#shut').onclick=()=>dlg.close();
dlg.onclick=e=>{if(e.target===dlg)dlg.close()};
dlg.onclose=()=>{repOv.hidden=true;RAILS.wake();film.pause();film.removeAttribute('src');film.load();pick()};

/* ---- image lightbox with Prev/Next navigation ---- */
const idlg=$('#imgbox'),ipic=$('#ipic');
let imgList=[],imgIdx=0;
function openImgAt(idx){
  if(!imgList.length)return;
  imgIdx=(idx+imgList.length)%imgList.length;
  const b=imgList[imgIdx];
  hush();ipic.src=b.dataset.img;
  $('#it').textContent=b.dataset.title||'';
  $('#id').textContent=b.dataset.sub||'';
  syncImgNav();
  if(!idlg.open)idlg.showModal();
  pick();
}
function syncImgNav(){
  $('#icnt').textContent=`${imgIdx+1} / ${imgList.length}`;
  $('#iprev').disabled=imgList.length<2;
  $('#inext').disabled=imgList.length<2;
  $('#iprev').textContent=isAr()?'السابق':'Prev';
  $('#inext').textContent=isAr()?'التالي':'Next';
}
$('#iprev').onclick=()=>openImgAt(imgIdx-1);
$('#inext').onclick=()=>openImgAt(imgIdx+1);
$$('[data-img]').forEach(b=>b.onclick=()=>{
  const sec=b.closest('section');
  imgList=[...(sec?sec.querySelectorAll('[data-img]'):[b])].filter(x=>!x.hidden&&!x.closest('[aria-hidden="true"]')&&!x.closest('[hidden]'));
  const i=imgList.indexOf(b);
  openImgAt(i>=0?i:0);
});
$('#imgshut').onclick=()=>idlg.close();
idlg.onclick=e=>{if(e.target===idlg)idlg.close()};
idlg.onclose=()=>{RAILS.wake();pick()};

/* ---- keyboard navigation & ±10s skip shortcuts ---- */
addEventListener('keydown',e=>{
  if(e.target.matches('input[type=text],textarea'))return;
  if(dlg.open){
    if(e.shiftKey&&e.key==='ArrowLeft'){film.currentTime=Math.max(0,(film.currentTime||0)-10);return}
    if(e.shiftKey&&e.key==='ArrowRight'){film.currentTime=Math.min(film.duration||1e6,(film.currentTime||0)+10);return}
    if(e.key==='ArrowLeft')openVidAt(isAr()?vidIdx+1:vidIdx-1);
    if(e.key==='ArrowRight')openVidAt(isAr()?vidIdx-1:vidIdx+1);
    if(e.key==='j'||e.key==='J')film.currentTime=Math.max(0,(film.currentTime||0)-10);
    if(e.key==='l'||e.key==='L')film.currentTime=Math.min(film.duration||1e6,(film.currentTime||0)+10);
    if(e.key==='k'||e.key==='K'){if(film.paused)film.play().catch(()=>{});else film.pause()}
  }else if(idlg.open){
    if(e.key==='ArrowLeft')openImgAt(isAr()?imgIdx+1:imgIdx-1);
    if(e.key==='ArrowRight')openImgAt(isAr()?imgIdx-1:imgIdx+1);
  }
});

/* ---- header color tint matches active visible section ---- */
const nav=$('header nav'),bar=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;
  $('header').style.setProperty('--hb',getComputedStyle(e.target).getPropertyValue('--s')+'e8');
  nav.querySelectorAll('a').forEach(a=>{if(a.hash==='#'+e.target.id){a.setAttribute('aria-current','true');const x=a.getBoundingClientRect(),n=nav.getBoundingClientRect();nav.scrollBy({left:x.left+x.width/2-n.left-n.width/2,behavior:still?'instant':'smooth'})}else a.removeAttribute('aria-current')})}),{rootMargin:'-120px 0px -84% 0px'});
$$('main>section').forEach(s=>bar.observe(s));

let saved='ar';try{saved=localStorage.getItem('lang')==='en'?'en':'ar'}catch{}
lang(saved);
}
