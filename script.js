(function(){
  'use strict';
  var root = document.documentElement;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;
  function store(k, v){ try{ if(v===undefined) return localStorage.getItem(k); localStorage.setItem(k, v); }catch(e){ return null; } }

  /* language */
  var pageEl = document.getElementById('page');
  var WA = { id: pageEl.getAttribute('data-wa-id'), en: pageEl.getAttribute('data-wa-en') };
  function setLang(l){
    root.setAttribute('data-lang', l); root.setAttribute('lang', l);
    document.querySelectorAll('.lang button').forEach(function(b){ b.setAttribute('aria-pressed', b.getAttribute('data-l') === l ? 'true' : 'false'); });
    document.querySelectorAll('a[data-wa]').forEach(function(a){ a.href = WA[l]; });
    document.title = l === 'en' ? 'Klin N Fix | Home Cleaning, Repair and Renovation in Greater Jakarta' : 'Klin N Fix | Pembersihan, Perbaikan dan Renovasi Rumah Jabodetabek';
    store('klinnfix-lang', l);
  }
  var saved = store('klinnfix-lang');
  setLang(saved === 'en' || saved === 'id' ? saved : 'id');
  document.querySelectorAll('.lang button').forEach(function(b){ b.addEventListener('click', function(){ setLang(b.getAttribute('data-l')); }); });

  /* menu (phones and tablets) */
  var mb = document.getElementById('menu-btn'), panel = document.getElementById('nav-panel');
  function closeMenu(){ panel.classList.remove('open'); mb.setAttribute('aria-expanded', 'false'); }
  mb.addEventListener('click', function(){ var o = panel.classList.toggle('open'); mb.setAttribute('aria-expanded', o ? 'true' : 'false'); });
  panel.addEventListener('click', function(e){ if(e.target.closest('a')) closeMenu(); });
  document.addEventListener('keydown', function(e){ if(e.key === 'Escape' && panel.classList.contains('open')){ closeMenu(); mb.focus(); } });

  /* reveal + count-up: start only when the element is mostly on screen, so slow scrollers see it play */
  function whenSeen(el, cb){
    var h = el.offsetHeight, th = h ? Math.min(0.45, (innerHeight * 0.6) / h) : 0.45;   /* very tall elements still trigger */
    new IntersectionObserver(function(es, o){ es.forEach(function(e){ if(e.isIntersecting){ o.unobserve(e.target); cb(e.target); } }); },
      { threshold: th, rootMargin: '0px 0px -10% 0px' }).observe(el);
  }
  var rvs = [].slice.call(document.querySelectorAll('.rv'));
  rvs.forEach(function(el){ if(reduce || !hasIO){ el.classList.add('in'); } else { whenSeen(el, function(t){ t.classList.add('in'); }); } });


  /* highlight the section in view */
  var links = [].slice.call(document.querySelectorAll('[data-spy]'));
  if(hasIO && links.length){
    var map = {};
    links.forEach(function(a){ var id = a.getAttribute('href').slice(1); (map[id] = map[id] || []).push(a); });
    var spy = new IntersectionObserver(function(es){
      es.forEach(function(e){ if(e.isIntersecting){
        links.forEach(function(a){ a.classList.remove('is-current'); a.removeAttribute('aria-current'); });
        (map[e.target.id] || []).forEach(function(a){ a.classList.add('is-current'); a.setAttribute('aria-current', 'true'); });
      } });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(map).forEach(function(id){ var el = document.getElementById(id); if(el) spy.observe(el); });
  }

  /* copy buttons */
  var live = document.getElementById('live');
  document.querySelectorAll('.copy').forEach(function(b){
    b.addEventListener('click', function(){
      var text = b.getAttribute('data-copy'), en = root.getAttribute('data-lang') === 'en';
      function done(){ live.textContent = en ? 'Copied: ' + text : 'Tersalin: ' + text; setTimeout(function(){ live.textContent = ''; }, 2500); }
      function fallback(){
        var v = b.closest('.crow').querySelector('.v'), r = document.createRange(); r.selectNodeContents(v);
        var s = getSelection(); s.removeAllRanges(); s.addRange(r); live.textContent = en ? 'Selected. Press copy.' : 'Teks dipilih. Salin manual.';
      }
      if(navigator.clipboard && navigator.clipboard.writeText){ navigator.clipboard.writeText(text).then(done, fallback); } else { fallback(); }
    });
  });
})();
