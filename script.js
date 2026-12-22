(() => {
  'use strict';
  const dictionary = window.FATA_TRANSLATIONS;
  const nav = document.querySelector('#navigation');
  const toggle = document.querySelector('.menu-toggle');
  let language = 'uk';
  const names = {mare:'MARE',safeway:'SafeWay UA',maison:'Maison',grauhorn:'Grauhorn',linea:'Linea',metalpro:'MetalPro',athletique:'Athlétique',kuro:'Kuro Katana',sela:'SELA',eravelle:'ÉRAVELLE',haneul:'HANEUL',tarso:'TARSO'};
  const labels = {
    uk: {nav:'Головна навігація',language:'Мова',viewwork:'Переглянути роботи',legalnav:'Інформація та умови',open:'Відкрити меню',close:'Закрити меню'},
    ro: {nav:'Navigare principală',language:'Limbă',viewwork:'Vezi proiectele',legalnav:'Informații și condiții',open:'Deschide meniul',close:'Închide meniul'},
    en: {nav:'Main navigation',language:'Language',viewwork:'View our work',legalnav:'Information and terms',open:'Open menu',close:'Close menu'}
  };
  const metadata = {
    ro: {b2b:["Site-uri pentru producție și logistică | Fata Digital","Site-uri pentru companii de producție și logistică: catalog, cereri de ofertă, două limbi pentru parteneri. Proiecte: MARE, SafeWay UA, MetalPro."]},
    uk: {home:['Fata Digital — дизайн і розробка сайтів для бізнесу','Створюємо сайти для бізнесу: стратегія, структура, дизайн, розробка та запуск. Перегляньте роботи Fata Digital.'],prices:['Ціни | Fata Digital','Вартість сайтів, брендингу та автоматизації заявок у Fata Digital.'],b2b:["Сайти для виробництва та логістики | Fata Digital", "Сайти для виробничих і логістичних компаній: каталог, заявка на розрахунок, дві мови для партнерів. Роботи: MARE, SafeWay UA, MetalPro."]},
    en: {home:['Fata Digital — Web Design & Development Studio','Websites that make your business clear, compelling and easy to choose. Strategy, design, development and launch by Fata Digital.'],prices:['Pricing | Fata Digital','Explore Fata Digital pricing for websites, brand identity, enquiry automation and CRM integration.'],b2b:["Websites for Manufacturing & Logistics | Fata Digital", "Websites for manufacturing and logistics companies: catalogue, quote requests, two languages for partners. Work: MARE, SafeWay UA, MetalPro."]}
  };
  function setLanguage(next, persist = true) {
    language = next === 'en' || next === 'ro' ? next : 'uk';
    document.documentElement.lang = language;
    document.querySelectorAll('[data-i18n]').forEach(el => {const text = dictionary[language][el.dataset.i18n]; if(text !== undefined) el.textContent = text;});
    document.querySelectorAll('[data-label]').forEach(el => el.setAttribute('aria-label',labels[language][el.dataset.label]));
    document.querySelectorAll('[data-project]').forEach(el => el.setAttribute('aria-label', language === 'uk' ? `Відкрити ${names[el.dataset.project]} — нова вкладка` : `View ${names[el.dataset.project]} — opens in a new tab`));
    document.querySelectorAll('[data-alt]').forEach(el => el.alt = `${language === 'uk' ? 'Сайт' : 'Website preview:'} ${names[el.dataset.alt]}`);
    document.querySelectorAll('[data-lang]').forEach(el => { if(el.dataset.lang === language) el.setAttribute('aria-current','page'); else el.removeAttribute('aria-current'); });
    toggle.setAttribute('aria-label',labels[language][toggle.getAttribute('aria-expanded') === 'true' ? 'close' : 'open']);
    const [title,description] = metadata[language][document.body.dataset.page] || [document.title, document.querySelector('meta[name="description"]').content];
    document.title = title;
    document.querySelector('meta[name="description"]').content = description;
    document.querySelector('meta[property="og:title"]').content = title;
    document.querySelector('meta[property="og:description"]').content = description;
    document.querySelector('meta[property="og:locale"]').content = language === 'uk' ? 'uk_UA' : language === 'ro' ? 'ro_RO' : 'en_US';

  }
  function setMenu(open, restoreFocus = false) {
    if(open) nav.style.setProperty('--menu-top', `${document.querySelector('.header').getBoundingClientRect().bottom}px`);
    nav.classList.toggle('is-open',open);
    toggle.setAttribute('aria-expanded',String(open));
    toggle.setAttribute('aria-label',labels[language][open ? 'close' : 'open']);
    document.body.classList.toggle('menu-open',open);
    document.querySelector('main').inert = open;
    document.querySelector('footer').inert = open;
    if(open) nav.querySelector('a').focus();
    else if(restoreFocus) toggle.focus();
  }
  // Language links navigate to independently rendered, indexable pages.
  toggle.addEventListener('click',() => setMenu(toggle.getAttribute('aria-expanded') !== 'true',true));
  nav.querySelectorAll('a').forEach(el => el.addEventListener('click',() => {
    const wasOpen = toggle.getAttribute('aria-expanded') === 'true';
    setMenu(false);
    if (wasOpen && el.getAttribute('href').startsWith('#')) {
      const target = document.getElementById(el.hash.slice(1));
      if (target) {
        target.setAttribute('tabindex','-1');
        target.focus({preventScroll:true});
        target.addEventListener('blur',() => target.removeAttribute('tabindex'),{once:true});
      }
    }
  }));
  document.addEventListener('keydown',event => {
    if(toggle.getAttribute('aria-expanded') !== 'true') return;
    if(event.key === 'Escape') {event.preventDefault();setMenu(false,true);}
    if(event.key === 'Tab') {
      const focusable = [...document.querySelectorAll('.header a,.header button')].filter(el => el.getClientRects().length);
      const first=focusable[0],last=focusable[focusable.length-1];
      if(event.shiftKey && document.activeElement===first){event.preventDefault();last.focus();}
      if(!event.shiftKey && document.activeElement===last){event.preventDefault();first.focus();}
    }
  });
  window.addEventListener('resize', () => { if(toggle.getAttribute('aria-expanded') === 'true') nav.style.setProperty('--menu-top', `${document.querySelector('.header').getBoundingClientRect().bottom}px`); });
  window.matchMedia('(min-width:801px)').addEventListener('change',event => {if(event.matches) setMenu(false);});
  setLanguage(document.documentElement.lang,false);
  document.querySelector('#year').textContent = new Date().getFullYear();
})();

// Equal groups keep the moving testimonials seamless; full reviews open in a dialog.
(() => {
  const section = document.querySelector('.reviews');
  if (!section || !section.querySelector('.reviews-group')) return;
  const track = section.querySelector('.reviews-track');
  const group = section.querySelector('.reviews-group');
  const viewport = section.querySelector('.reviews-viewport');
  const cards = [...group.querySelectorAll('.review-card')];
  const copy = window.FATA_TRANSLATIONS[document.documentElement.lang];
  const supportsDialog = typeof HTMLDialogElement !== 'undefined' && HTMLDialogElement.prototype.showModal;
  if (supportsDialog) {
    const dialog = document.createElement('dialog');
    dialog.className = 'review-dialog';
    dialog.setAttribute('aria-labelledby', 'review-dialog-title');
    const close = document.createElement('button');
    close.type = 'button'; close.className = 'review-dialog-close';
    close.setAttribute('aria-label', copy.reviewclose); close.textContent = '×';
    const country = document.createElement('p'); country.className = 'eyebrow';
    const title = document.createElement('h2'); title.id = 'review-dialog-title';
    const text = document.createElement('p'); text.className = 'review-dialog-text';
    dialog.append(close, country, title, text); document.body.append(dialog);
    cards.forEach((card, index) => {
      const button = document.createElement('button');
      button.type = 'button'; button.className = 'review-read-more';
      button.dataset.review = String(index); button.textContent = copy.reviewreadmore;
      button.setAttribute('aria-haspopup', 'dialog');
      card.insertBefore(button, card.querySelector('.review-source'));
    });
    section.classList.add('has-review-dialog');
    section.addEventListener('click', event => {
      const button = event.target.closest('.review-read-more');
      if (!button) return;
      const card = cards[Number(button.dataset.review)];
      title.textContent = card.querySelector('.review-card-top .eyebrow').textContent;
      country.textContent = card.querySelector('.review-source').textContent;
      text.textContent = card.querySelector('.review-copy').textContent;
      dialog.showModal(); dialog.scrollTop = 0;
      document.body.classList.add('review-dialog-open');
    });
    close.addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
    });
    dialog.addEventListener('close', () => {
      document.body.classList.remove('review-dialog-open');
      viewport.focus({preventScroll:true});
    });
  }
  const clone = group.cloneNode(true);
  clone.setAttribute('aria-hidden', 'true');
  // Visual copies also open reviews with a pointer; keyboard users visit each original once.
  clone.querySelectorAll('button').forEach(button => button.tabIndex = -1);
  clone.addEventListener('pointerdown', event => {
    if (event.target.closest('button')) event.preventDefault();
  });
  track.append(clone);
  section.classList.add('is-ready');
})();

// One-time scroll reveals. Content remains visible without JS or animation support.
(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reducedMotion.matches || !('IntersectionObserver' in window) || !Element.prototype.animate) return;
  const selectors = [
    '.section-heading', '.project', '.studio-intro > *', '.values article',
    '.feature-copy', '.feature-visual', '.process-list article',
    '.services-intro', '.services-list article', '.section-cta',
    '.reviews-viewport', '.faq-list details', '.contact > .eyebrow',
    '.contact-grid > *', '.footer-top', '.footer-bottom',
    '.pricing-hero > *', '.price-section > h2', '.price-list article',
    '.format-grid article', '.included > *', '.support > *'
  ].join(',');
  // Do not fade out anything already visible (including restored scroll positions).
  const elements = [...document.querySelectorAll(selectors)].filter(element => element.getBoundingClientRect().top >= window.innerHeight);
  elements.forEach(element => element.classList.add('reveal-pending'));
  const pending = new Set(elements);
  const active = new Map();
  const groupCounts = new Map();
  const delays = new WeakMap();
  elements.forEach(element => {
    const index = groupCounts.get(element.parentElement) || 0;
    delays.set(element, Math.min(index % 4, 2) * 80);
    groupCounts.set(element.parentElement, index + 1);
  });
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const element = entry.target;
      observer.unobserve(element);
      if (!pending.has(element)) return;
      pending.delete(element);
      if (reducedMotion.matches || element.contains(document.activeElement)) {
        element.classList.remove('reveal-pending');
        return;
      }
      const animation = element.animate([
        { opacity: 0, transform: `translateY(${window.innerWidth <= 560 ? 28 : 48}px)` },
        { opacity: 1, transform: 'translateY(0)' }
      ], {
        duration: 600, delay: delays.get(element),
        easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards'
      });
      // Start the hidden first frame before releasing the pending style.
      element.classList.remove('reveal-pending');
      active.set(element, animation);
      animation.finished.then(() => active.delete(element), () => active.delete(element));
    });
  }, { threshold: 0, rootMargin: '0px' });
  elements.forEach(element => observer.observe(element));
  // Focused links and controls are immediately readable and usable.
  document.addEventListener('focusin', event => {
    pending.forEach(element => {
      if (!element.contains(event.target)) return;
      observer.unobserve(element);
      element.classList.remove('reveal-pending');
      pending.delete(element);
    });
    active.forEach((animation, element) => { if (element.contains(event.target)) animation.finish(); });
  });
  const finishAll = () => {
    observer.disconnect();
    pending.forEach(element => element.classList.remove('reveal-pending'));
    pending.clear();
    active.forEach(animation => animation.finish());
    active.clear();
  };
  reducedMotion.addEventListener('change', event => { if (event.matches) finishAll(); });
  window.addEventListener('beforeprint', finishAll);
})();

(() => {
  'use strict';
  const KEY = 'fata_consent';
  const text = {
    ro: {label:'Acord cookies', body:'Folosim cookies pentru a măsura rezultatele reclamelor. Poți accepta sau refuza.', accept:'Accept', decline:'Refuz'},
    en: {label:'Cookie consent', body:'We use cookies to measure how our ads perform. You can accept or decline.', accept:'Accept', decline:'Decline'},
    uk: {label:'Згода на cookies', body:'Ми використовуємо cookies, щоб вимірювати ефективність реклами. Ви можете погодитися або відмовитися.', accept:'Прийняти', decline:'Відхилити'}
  };
  let saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) {}
  if (saved === 'granted' || saved === 'denied') return;
  const box = document.createElement('div');
  box.className = 'consent';
  box.setAttribute('role', 'dialog');
  box.innerHTML = '<span class="consent-cookie" aria-hidden="true"><svg viewBox="-24 0 88 64" xmlns="http://www.w3.org/2000/svg"><defs><mask id="fata-bite"><rect width="64" height="64" fill="#fff"/><circle cx="10" cy="15" r="9"/><circle cx="19" cy="6" r="7"/><circle cx="4" cy="28" r="6"/></mask></defs><g mask="url(#fata-bite)"><circle cx="32" cy="32" r="30" fill="#d8a25f" stroke="#202522" stroke-width="2"/><ellipse cx="22" cy="26" rx="3.2" ry="2.6" fill="#202522"/><ellipse cx="28" cy="12" rx="3" ry="2.4" fill="#202522"/><ellipse cx="14" cy="40" rx="3.4" ry="2.7" fill="#202522"/><ellipse cx="27" cy="46" rx="2.8" ry="2.3" fill="#202522"/><ellipse cx="22" cy="57" rx="3" ry="2.5" fill="#202522"/></g><g fill="#d8a25f" stroke="#202522" stroke-width="1"><circle cx="-3" cy="22" r="2.4"/><circle cx="-9" cy="34" r="1.8"/><circle cx="-14" cy="16" r="1.5"/><circle cx="-6" cy="46" r="2.2"/><circle cx="-13" cy="56" r="1.6"/><circle cx="-1" cy="61" r="1.4"/></g></svg></span><p></p><div class="consent-actions"><button type="button" data-consent="denied"></button><button type="button" data-consent="granted"></button></div>';
  const paint = () => {
    const t = text[document.documentElement.lang] || text.en;
    box.setAttribute('aria-label', t.label);
    box.querySelector('p').textContent = t.body;
    box.querySelector('[data-consent="denied"]').textContent = t.decline;
    box.querySelector('[data-consent="granted"]').textContent = t.accept;
  };
  paint();
  new MutationObserver(paint).observe(document.documentElement, {attributes: true, attributeFilter: ['lang']});
  box.addEventListener('click', event => {
    const button = event.target.closest('button[data-consent]');
    if (!button) return;
    const value = button.dataset.consent;
    try { localStorage.setItem(KEY, value); } catch (e) {}
    if (value === 'granted' && typeof window.gtag === 'function') {
      window.gtag('consent', 'update', {ad_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'granted', analytics_storage: 'granted'});
    }
    box.remove();
  });
  setTimeout(() => document.body.appendChild(box), 4000);
})();


(function(){var r=document.getElementById('rv');if(!r)return;var s=[].slice.call(r.querySelectorAll('.rv-slide')),d=[].slice.call(r.querySelectorAll('.rv-dot')),i=0,tm;
var stage=r.querySelector('.rv-stage');function fit(){if(stage&&s[i])stage.style.height=s[i].offsetHeight+'px'}
function go(n){i=(n+s.length)%s.length;s.forEach(function(e,k){e.classList.toggle('is-on',k===i)});d.forEach(function(e,k){e.classList.toggle('is-on',k===i)});fit()}
addEventListener('resize',fit);addEventListener('load',fit);setTimeout(fit,50);
function auto(){clearInterval(tm);if(!matchMedia('(prefers-reduced-motion:reduce)').matches)tm=setInterval(function(){go(i+1)},9000)}
r.addEventListener('click',function(e){var b=e.target.closest('[data-d],[data-i].rv-dot');if(!b)return;go(b.hasAttribute('data-d')?i+ +b.getAttribute('data-d'):+b.getAttribute('data-i'));auto()});
r.addEventListener('mouseenter',function(){clearInterval(tm)});r.addEventListener('mouseleave',auto);auto()})();


(function(){var f=document.getElementById('lead-form');if(!f)return;var st=document.getElementById('lead-status');
function tr(k){var d=(window.FATA_TRANSLATIONS||{})[document.documentElement.lang]||(window.FATA_TRANSLATIONS||{}).en||{};return d[k]||''}
var next=f.querySelector('input[name=_next]');if(next)next.value=location.origin+location.pathname+'?sent=1#contact';
if(/[?&]sent=1/.test(location.search)){st.textContent=tr('formok');try{window.gtag&&gtag('event','generate_lead',{method:'form'})}catch(x){}setTimeout(function(){try{history.replaceState(null,'',location.pathname+'#contact')}catch(x){}},5000)}
f.addEventListener('submit',function(e){st.classList.remove('is-error');var n=f.elements.name.value.trim(),c=f.elements.contact.value.trim();
if(!n||!c){e.preventDefault();st.textContent=tr('formreq');st.classList.add('is-error');return}
var b=f.querySelector('button[type=submit]');if(b){b.disabled=true;var l=b.querySelector('span');if(l)l.textContent=tr('formsending')}st.textContent=tr('formsending')});
document.addEventListener('click',function(e){var a=e.target.closest('a[href*="t.me/"],a[href*="wa.me/"],a[href^="mailto:"]');if(!a)return;try{window.gtag&&gtag('event','contact_click',{method:a.href.indexOf('t.me')>-1?'telegram':a.href.indexOf('wa.me')>-1?'whatsapp':'email'})}catch(x){}})})();


(function(){var el=document.getElementById('karaoke');if(!el)return;var sec=el.closest('.karaoke-sec'),words=[];
function build(){var d=(window.FATA_TRANSLATIONS||{})[document.documentElement.lang]||window.FATA_TRANSLATIONS.en;var txt=d.karaoke||'';el.setAttribute('aria-label',txt);el.textContent='';words=txt.split(' ').map(function(w,i,a){var s=document.createElement('span');s.className='w';s.setAttribute('aria-hidden','true');s.textContent=w+(i<a.length-1?' ':'');el.appendChild(s);return s});update()}
function update(){var r=sec.getBoundingClientRect(),vh=innerHeight,p=Math.min(1,Math.max(0,-r.top/(r.height-vh)));if(matchMedia('(prefers-reduced-motion:reduce)').matches)p=1;var n=Math.round(p*1.12*words.length);words.forEach(function(s,i){s.classList.toggle('on',i<n)})}
build();addEventListener('scroll',update,{passive:true});addEventListener('resize',update);new MutationObserver(build).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})})();


(function(){if(matchMedia('(prefers-reduced-motion:reduce)').matches||!('IntersectionObserver' in window))return;
var els=[].slice.call(document.querySelectorAll('.format-grid article,.price-list article,.included li,.support .section-heading,.support article'));if(!els.length)return;
els.forEach(function(e,i){e.classList.add('js-rise');e.style.transitionDelay=(i%3)*120+'ms'});
var io=new IntersectionObserver(function(en){en.forEach(function(x){if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}})},{threshold:.12,rootMargin:'0px 0px -6% 0px'});
els.forEach(function(e){io.observe(e)})})();

(function(){var c=document.querySelector('.hero-flow');if(!c)return;var x=c.getContext('2d'),dpr=Math.min(devicePixelRatio||1,2),W,H,mx=.5,my=.5,tx=.5,ty=.5,t=0,still=matchMedia('(prefers-reduced-motion:reduce)').matches;
function size(){var r=c.getBoundingClientRect();W=r.width;H=r.height;c.width=W*dpr;c.height=H*dpr;x.setTransform(dpr,0,0,dpr,0,0)}
size();addEventListener('resize',size);
c.parentNode.addEventListener('pointermove',function(e){var r=c.getBoundingClientRect();tx=(e.clientX-r.left)/r.width;ty=(e.clientY-r.top)/r.height});
var N=26;
function draw(){mx+=(tx-mx)*.04;my+=(ty-my)*.04;x.clearRect(0,0,W,H);
var g=x.createRadialGradient(W*.8,H*.2,0,W*.8,H*.2,W*.7);g.addColorStop(0,'rgba(37,113,190,.35)');g.addColorStop(1,'rgba(37,113,190,0)');x.fillStyle=g;x.fillRect(0,0,W,H);
for(var i=0;i<N;i++){var k=i/(N-1);x.beginPath();
for(var px=-10;px<=W+10;px+=8){var u=px/W;
var y=H*(.25+.6*k)+Math.sin(u*3.2+t*.6+k*2.4)*H*.09*(.4+k)+Math.sin(u*7+t*.9-k*3)*H*.025+(my-.5)*40*(k-.5)+Math.exp(-Math.pow((u-mx)*5,2))*-34*(1-k*.5);
if(px<0)x.moveTo(px,y);else x.lineTo(px,y)}
x.strokeStyle='rgba('+(102+Math.round(k*-65))+','+(156+Math.round(k*-43))+','+(202-Math.round(k*12))+','+(.12+.38*Math.sin(k*Math.PI))+')';x.lineWidth=1;x.stroke()}
if(!still){t+=.012;requestAnimationFrame(draw)}}
draw()})();

(function(){var sec=document.querySelector('.feature-scroll');if(!sec)return;var st=sec.querySelector('.fv-stack');if(!st)return;
var imgs=[].slice.call(st.querySelectorAll('img')),dots=[].slice.call(sec.querySelectorAll('#fv-dots i')),url=document.getElementById('fv-url'),c1=document.getElementById('fv-c1'),c2=document.getElementById('fv-c2'),steps=[].slice.call(sec.querySelectorAll('.fc-step'));
var names=['kuro-katana','maison','athletique','grauhorn'],cur=-1,stp=-1;
function L(){return (document.documentElement.lang||'en').slice(0,2)}
var T={en:['New enquiry via Telegram','Quote request · 2 min ago'],uk:['Нова заявка в Telegram','Запит розрахунку · 2 хв тому']};
function txt(){var t=T[L()]||T.en;c1.querySelector('span').textContent=t[0];c2.querySelector('span').textContent=t[1]}
function upd(){var r=sec.getBoundingClientRect(),vh=innerHeight,span=r.height-vh;var p=span>0?Math.min(1,Math.max(0,-r.top/span)):1;
var i=Math.min(3,Math.floor(p*4)),s=p<.5?0:1;
if(i!==cur){cur=i;imgs.forEach(function(m,k){m.classList.toggle('on',k===i)});dots.forEach(function(d,k){d.classList.toggle('on',k===i)});url.textContent=names[i]}
if(s!==stp){stp=s;steps.forEach(function(e,k){e.classList.toggle('on',k===s)})}
c1.classList.toggle('show',p>.1&&p<.5);c2.classList.toggle('show',p>=.6)}
txt();upd();addEventListener('scroll',upd,{passive:true});addEventListener('resize',upd);new MutationObserver(txt).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})})();

(function(){var sec=document.querySelector('.ks-light');if(!sec)return;var els=[].slice.call(sec.querySelectorAll('[data-kw]')),btn=sec.querySelector('.ks-btn'),words=[];
function lang(){var l=document.documentElement.lang;return (window.FATA_TRANSLATIONS||{})[l]||(window.FATA_TRANSLATIONS||{}).en||{}}
function build(){var d=lang();words=[];els.forEach(function(el){var t=d[el.getAttribute('data-kw')]||el.getAttribute('data-orig')||el.textContent;if(!el.getAttribute('data-orig'))el.setAttribute('data-orig',t);el.setAttribute('aria-label',t);el.textContent='';t.split(' ').forEach(function(w,i,a){var s=document.createElement('span');s.className='w';s.setAttribute('aria-hidden','true');s.textContent=w+(i<a.length-1?' ':'');el.appendChild(s);words.push(s)})});upd()}
function upd(){var r=sec.getBoundingClientRect(),vh=innerHeight,p=Math.min(1,Math.max(0,-r.top/(r.height-vh)));if(matchMedia('(prefers-reduced-motion:reduce)').matches)p=1;var n=Math.round(Math.min(1,p*1.1)*words.length);words.forEach(function(s,i){s.classList.toggle('on',i<n)});if(btn)btn.classList.toggle('show',p>.9)}
build();addEventListener('scroll',upd,{passive:true});addEventListener('resize',upd);new MutationObserver(build).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})})();

;(function(){
var rv=document.getElementById('rv');if(!rv)return;
var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function run(el){var n=+el.getAttribute('data-count'),p=el.getAttribute('data-pre')||'',s=el.getAttribute('data-suf')||'';
if(reduce){el.textContent=p+n+s;return}
var t0=null,d=1400;cancelAnimationFrame(el._r);
function f(t){if(t0===null)t0=t;var k=Math.min(1,(t-t0)/d),e=1-Math.pow(1-k,3);el.textContent=p+Math.round(n*e)+s;if(k<1)el._r=requestAnimationFrame(f)}
el.textContent=p+'0'+s;el._r=requestAnimationFrame(f)}
function check(){var on=rv.querySelector('.rv-slide.is-on strong[data-count]');if(on&&rv._seen&&on._last!==rv._seen){}
if(on&&rv._seen)run(on)}
var seen=false;
if('IntersectionObserver' in window){new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting&&!seen){seen=true;rv._seen=1;check()}})},{threshold:.35}).observe(rv)}else{seen=true;rv._seen=1}
new MutationObserver(function(ms){ms.forEach(function(m){var t=m.target;if(m.attributeName==='class'&&t.classList.contains('is-on')&&seen){var st=t.querySelector('strong[data-count]');if(st)run(st)}})}).observe(rv,{subtree:true,attributes:true,attributeFilter:['class']});
})();

;(function(){
var list=document.querySelector('.faq-list');
if(!list||!window.matchMedia||!matchMedia('(hover:hover) and (pointer:fine)').matches)return;
var ds=[].slice.call(list.querySelectorAll('details'));
ds.forEach(function(d){
d.addEventListener('mouseenter',function(){clearTimeout(d._c);clearTimeout(d._o);d._o=setTimeout(function(){ds.forEach(function(x){if(x!==d){clearTimeout(x._o);x.open=false}});d.open=true},110)});
d.addEventListener('mouseleave',function(){clearTimeout(d._o);d._c=setTimeout(function(){d.open=false},260)});
var s=d.querySelector('summary');
if(s)s.addEventListener('click',function(e){e.preventDefault();d.open=true});
});
})();

/* Google Ads conversion "Contact": click on Telegram or WhatsApp links */
(function(){
document.addEventListener('click',function(e){
var a=e.target&&e.target.closest?e.target.closest('a[href]'):null;
if(!a)return;
var h=a.getAttribute('href')||'';
if(!/^https?:\/\/(t\.me|wa\.me)\//.test(h))return;
if(typeof gtag!=='function')return;
gtag('event','conversion',{'send_to':'AW-18498293585/EfYiCLP8iqodENGe1vRE'});
},true);
})();
