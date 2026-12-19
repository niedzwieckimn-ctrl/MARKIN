export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
import { partnerHosts } from './partner-hosts.js';
const hosts=new Set(partnerHosts);
export const safeImage = image => typeof image==='string' && /^(?:assets\/partners-v7\/[a-z0-9-]+\.webp|assets\/products\/[a-f0-9]+\.(?:webp|jpg|png)|\/api\/product-image\?id=[a-f0-9]{64})$/.test(image);
export const galleryOf = p => [...new Map([{image:p.image},...(Array.isArray(p.gallery)?p.gallery:[])].filter(i=>i&&safeImage(i.image)).map(i=>[i.image,i])).values()].slice(0,20);
export function safeProduct(p) {
  try {
    const url = new URL(p.url);
    return p && /^[0-9a-f]{20}$/.test(p.id) && typeof p.title === 'string' && p.title.trim().length >= 2 && p.title.length <= 96
      && !(p.partner === 'Semmelrock' && /pave[\s_-]+care/i.test(p.title+' '+url.pathname) && /impregnat/i.test(p.title+' '+url.pathname))
      && typeof p.partner === 'string' && p.partner.length > 0
      && url.protocol === 'https:' && hosts.has(url.hostname) && !url.username && !url.password && !url.port
      && safeImage(p.image);
  } catch { return false; }
}
const quoteURL = p => 'kontakt.html?temat=' + encodeURIComponent(p.partner + ' — ' + p.title);
export function productCard(p, {home=false}={}) {
  const photo=`<img src="${esc(p.image)}" alt="${esc(p.title)} — materiał ze strony ${esc(p.partner)}" width="800" height="540" loading="lazy"><span class="product-badge">${esc(p.badge)}</span>`;
  return `<article class="news-card product-card" id="produkt-${esc(p.id)}" data-id="${esc(p.id)}" data-kind="${p.kind==='selection'?'selection':'new'}" data-partner="${esc(p.partner)}" data-category="${esc(p.category)}" data-panel="${p.panel===true}">
    ${home?`<a class="product-card-photo" href="nowosci.html#produkt-${esc(p.id)}" aria-label="Poznaj produkt: ${esc(p.title)}">${photo}</a>`:`<button class="product-card-photo" type="button" data-product-gallery="${esc(p.id)}" aria-label="Zobacz zdjęcia: ${esc(p.title)}">${photo}<span class="gallery-hint">Zobacz zdjęcia · ${galleryOf(p).length} ↗</span></button>`}
    <div class="product-card-body"><span class="eyebrow">${esc(p.partner)} / ${esc(p.category)}</span><h3>${esc(p.title)}</h3><p>${esc(p.description)}</p>
    <div class="product-card-actions"><a class="text-link" href="${esc(quoteURL(p))}">Zapytaj o cenę</a><button class="save-product" type="button" data-save="${esc(p.id)}" aria-label="Dodaj ${esc(p.title)} do inspiracji" aria-pressed="false">♡ Zapisz</button></div>
    <a class="product-source" href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">Szczegóły u partnera ↗</a></div></article>`;
}
export function productSlide(p, i, total) {
  return `<article class="product-slide" data-id="${esc(p.id)}" role="group" aria-roledescription="slajd" aria-label="${i+1} z ${total}: ${esc(p.title)}" ${i ? 'inert aria-hidden="true"' : ''}>
    <div class="product-slide-copy"><div class="product-kicker"><span class="product-badge">${esc(p.badge)}</span><span>${esc(p.partner)}</span></div><h2>${esc(p.title)}</h2><p>${esc(p.description)}</p>
    <div class="actions"><a class="btn btn-lime" href="${esc(quoteURL(p))}">Chcę taki efekt ↗</a><button class="btn btn-outline save-product" type="button" data-save="${esc(p.id)}" aria-label="Dodaj ${esc(p.title)} do inspiracji" aria-pressed="false">♡ Zapisz</button></div>
    <a class="product-source" href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">Poznaj produkt u ${esc(p.partner)} ↗</a></div>
    <div class="product-slide-photo"><img src="${esc(p.image)}" alt="${esc(p.title)} — inspiracja producenta ${esc(p.partner)}" width="1200" height="800" ${i === 0 ? 'fetchpriority="high"' : 'loading="eager"'}><span class="image-credit">${esc(p.partner)} / ${esc(p.category)}</span></div></article>`;
}
export function productShowcase(entries, home = false) {
  return `<section class="product-showcase" aria-roledescription="karuzela" aria-label="Nowości produktowe partnerów" data-showcase><div class="wrap">
    <div class="showcase-heading"><div><span class="eyebrow"><span class="live-dot"></span> Nowości produktowe / wybór Markin</span><${home?'h1':'h2'}>Twój dom. <em>Nowe możliwości.</em></${home?'h1':'h2'}></div><a class="text-link" href="nowosci.html">Odkryj wszystkie produkty ↗</a></div>
    <div class="product-viewport" tabindex="0" aria-label="Zdjęcia produktów. Użyj strzałek, aby zmienić produkt."><div class="product-track">${entries.map((p,i)=>productSlide(p,i,entries.length)).join('')}</div></div>
    <div class="product-controls"><div class="product-dots" aria-label="Wybierz produkt">${entries.map((p,i)=>`<button type="button" data-slide="${i}" aria-label="Pokaż ${esc(p.title)}" aria-current="${i===0}"><span></span></button>`).join('')}</div><span class="product-counter">01 / ${String(entries.length).padStart(2,'0')}</span><div class="product-arrows"><button type="button" data-product-prev aria-label="Poprzedni produkt">←</button><button type="button" data-product-pause aria-label="Wstrzymaj pokaz produktów" aria-pressed="false">Ⅱ</button><button type="button" data-product-next aria-label="Następny produkt">→</button></div></div>
  </div></section>`;
}

export function startCarousel(root) {
  const template = root.querySelector('template[data-until]');
  if (!template) return runCarousel(root);
  const deadline = Date.parse(template.dataset.until);
  template.remove();
  if (!(Date.now() < deadline)) return runCarousel(root);

  const track = root.querySelector('.product-track');
  const controls = root.querySelector('.product-dots');
  const content = document.importNode(template.content, true);
  const greeting = content.querySelector('.greeting');
  const marker = content.querySelector('[data-slide]');
  track.prepend(greeting);
  greeting.querySelector('video').load();
  controls.prepend(marker);
  root.dataset.greeting = '';
  reset();
  let stop = runCarousel(root), expiryTimer;
  const listeners = new AbortController();
  function reset() {
    track.style.transition='none';
    track.style.transform='translateX(0%)';
    const count=track.children.length;
    [...track.children].forEach((slide,i)=>{
      slide.inert=i!==0;
      slide.setAttribute('aria-hidden',String(i!==0));
      slide.classList.remove('zooming');
      if(slide!==greeting) slide.setAttribute('aria-label',
        slide.getAttribute('aria-label').replace(/^\d+ z \d+:/, (i+1)+' z '+count+':'));
    });
    [...controls.children].forEach((dot,i)=>{
      dot.dataset.slide=String(i);
      dot.setAttribute('aria-current',String(i===0));
    });
    root.querySelector('.product-counter').textContent='01 / '+String(count).padStart(2,'0');
    void track.offsetWidth;
    track.style.transition='';
  }
  function checkDeadline() {
    clearTimeout(expiryTimer);
    const remaining = deadline - Date.now();
    if (remaining > 0) {
      expiryTimer=setTimeout(checkDeadline, Math.min(remaining, 86400000));
      return;
    }
    listeners.abort();
    stop();
    greeting.remove();
    marker.remove();
    delete root.dataset.greeting;
    root.style.removeProperty('--elapsed');
    reset();
    stop=runCarousel(root);
  }
  // Also expire a page that was asleep or restored from the back-forward cache.
  document.addEventListener('visibilitychange',checkDeadline,{signal:listeners.signal});
  window.addEventListener('pageshow',checkDeadline,{signal:listeners.signal});
  checkDeadline();
  return ()=>{clearTimeout(expiryTimer);listeners.abort();stop();};
}

function runCarousel(root) {
  const track = root.querySelector('.product-track'), viewport = root.querySelector('.product-viewport');
  const slides = [...track.children], n = slides.length;
  if (!n) return () => {};
  const video = slides[0].querySelector('video');
  const firstPhoto = video && n>1 ? 1 : 0;
  // The greeting plays on entry. Only photographs repeat automatically.
  const clone = slides[firstPhoto].cloneNode(true);
  clone.inert=true; clone.setAttribute('aria-hidden','true'); clone.dataset.clone='true'; track.append(clone);
  const dots = [...root.querySelectorAll('[data-slide]')], pause = root.querySelector('[data-product-pause]');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let index=0, timer, endTimer, stopped=motion.matches, hovered=false, focused=false, visible=true;
  let frame, watchdog, wrapping=false, leaving=null;
  const abort = new AbortController(), on = (el,event,fn) => el.addEventListener(event,fn,{signal:abort.signal});
  const canPlay=()=>!stopped && !hovered && !focused && visible && !document.hidden && n>1;
  const wishes=[...slides[0].querySelectorAll('.wish')];
  function caption(t) {
    const fade=(a,b)=>Math.max(0,Math.min(1,(t-a)/.45,(b-t)/.45));
    wishes[0].style.opacity=fade(-1,4.8);
    wishes[1].style.opacity=fade(4.65,9.45);
    wishes[2].style.opacity=fade(9.3,17);
    root.style.setProperty('--elapsed', Math.min(100,t/15*100)+'%');
  }
  function followFilm() {
    caption(video.currentTime);
    if (!video.paused && index===0) frame=requestAnimationFrame(followFilm);
  }
  function advanceFilm() {
    if (index===0 && canPlay()) go(firstPhoto);
  }
  function schedule() {
    clearTimeout(timer);
    clearTimeout(watchdog);
    const play=canPlay();
    root.classList.toggle('is-playing',play);
    if (video && index===0) {
      if (!play) { video.pause(); return; }
      if (video.error || video.ended) { advanceFilm(); return; }
      // A stalled connection should not trap visitors on the intro.
      watchdog=setTimeout(advanceFilm,22000);
      video.play().catch(error=>{
        if(error.name==='AbortError'||index!==0||!canPlay()) return;
        if(error.name==='NotAllowedError') setPause(true);
        else advanceFilm();
      });
    } else if (play) timer=setTimeout(()=>go(index+1),4000);
  }
  function settle() {
    clearTimeout(endTimer);
    if(leaving) leaving.classList.remove('zooming');
    leaving=null;
    if(wrapping) {
      track.style.transition='none';
      track.style.transform=`translateX(-${firstPhoto*100}%)`;
      void track.offsetWidth; track.style.transition='';
      clone.classList.remove('zooming'); slides[firstPhoto].inert=false;
      wrapping=false;
    }
  }
  function go(target) {
    settle();
    const previous=index;
    index=target===n ? firstPhoto : (target+n)%n;
    if (video && previous===0) {
      video.pause(); cancelAnimationFrame(frame);
      if (slides[0].contains(document.activeElement)) viewport.focus({preventScroll:true});
    }
    if (video && index===0) { video.currentTime=0; caption(0); }
    wrapping=target===n && !motion.matches;
    track.style.transform=`translateX(-${(wrapping?n:index)*100}%)`;
    root.dataset.active=String(index);
    slides.forEach((slide,i)=>{slide.inert=i!==index;slide.setAttribute('aria-hidden',String(i!==index));});
    if (previous!==index) leaving=slides[previous];
    if (index>=firstPhoto) slides[index].classList.add('zooming');
    if(wrapping) { slides[firstPhoto].inert=true; clone.classList.add('zooming'); }
    dots.forEach((dot,i)=>{dot.setAttribute('aria-current',String(i===index));const bar=dot.firstElementChild;bar.style.animation='none';void bar.offsetWidth;bar.style.animation='';});
    root.querySelector('.product-counter').textContent=`${String(index+1).padStart(2,'0')} / ${String(n).padStart(2,'0')}`;
    endTimer=setTimeout(settle,motion.matches?0:650);
    schedule();
  }
  function setPause(value) {
    stopped=value;
    pause.setAttribute('aria-pressed',String(value));
    pause.setAttribute('aria-label',value?'Wznów pokaz':'Wstrzymaj pokaz');
    pause.textContent=value?'▶':'Ⅱ'; schedule();
  }
  if(video){
    const sound=slides[0].querySelector('.film-audio');
    video.muted=true;
    on(video,'playing',()=>{cancelAnimationFrame(frame);followFilm();});
    on(video,'ended',advanceFilm);
    on(video,'error',advanceFilm);
    on(sound,'click',()=>{
      video.muted=!video.muted;
      const label=video.muted?'Włącz dźwięk':'Wycisz';
      sound.setAttribute('aria-label',label);
      sound.querySelector('span').textContent=label;
      sound.classList.toggle('audible',!video.muted);
      if (!video.muted && video.paused) setPause(false);
    });
  } else if (!root.hasAttribute('data-scene')) {
    on(root,'pointerenter',e=>{if(e.pointerType==='mouse'){hovered=true;schedule();}});
    on(root,'pointerleave',()=>{hovered=false;schedule();});
    on(root,'focusin',()=>{focused=true;schedule();});
    on(root,'focusout',()=>{queueMicrotask(()=>{focused=root.contains(document.activeElement);schedule();});});
  }
  on(pause,'click',()=>setPause(!stopped));
  on(root.querySelector('[data-product-next]'),'click',()=>go(index+1));
  on(root.querySelector('[data-product-prev]'),'click',()=>go(index-1));
  dots.forEach(dot=>on(dot,'click',()=>go(Number(dot.dataset.slide))));
  on(viewport,'keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();go(index+(e.key==='ArrowRight'?1:-1));}});
  let touchX=null;
  on(viewport,'touchstart',e=>{touchX=e.touches[0].clientX;});
  on(viewport,'touchend',e=>{if(touchX!==null){const delta=e.changedTouches[0].clientX-touchX;if(Math.abs(delta)>50)go(index+(delta<0?1:-1));touchX=null;}});
  on(document,'visibilitychange',schedule);
  on(motion,'change',()=>setPause(motion.matches));
  const observer=new IntersectionObserver(entries=>{
    const inView=entries[0].isIntersecting;
    if(visible!==inView){visible=inView;schedule();}
  },{threshold:.15});
  observer.observe(root);
  if (!video && root.hasAttribute('data-scene')) slides[0].classList.add('zooming');
  root.dataset.active='0'; setPause(stopped);
  return ()=>{abort.abort();observer.disconnect();clearTimeout(timer);clearTimeout(endTimer);clearTimeout(watchdog);cancelAnimationFrame(frame);video?.pause();clone.remove();};
}
