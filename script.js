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
    document.title = pageEl.getAttribute('data-title-' + l) || document.title;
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

  /* enquiry form: validate, then send. Shows success only after the server says OK, or hands the message to WhatsApp. */
  var FORM_ENDPOINT = '';   /* shortcut: empty = open WhatsApp with the filled message; paste a form-service URL (e.g. Formspree) to send to a server instead */
  var form = document.querySelector('form[data-enquiry]');
  if(form){
    var status = document.getElementById('form-status'), btn = form.querySelector('button[type=submit]'), busy = false;
    var L = function(i, e){ return root.getAttribute('data-lang') === 'en' ? e : i; };
    var F = function(n){ return form.elements[n]; };
    function setErr(n, m){ var f = F(n), box = document.getElementById('err-' + n); box.textContent = m || ''; if(m){ f.setAttribute('aria-invalid', 'true'); } else { f.removeAttribute('aria-invalid'); } return !m; }
    function check(){
      var ok = [
        setErr('name', F('name').value.trim().length < 2 ? L('Isi nama Anda.', 'Enter your name.') : ''),
        setErr('phone', /^\+?[0-9\s()-]{8,20}$/.test(F('phone').value.trim()) && F('phone').value.replace(/\D/g, '').length >= 8 ? '' : L('Isi nomor telepon yang benar.', 'Enter a valid phone number.')),
        setErr('email', F('email').value && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(F('email').value.trim()) ? L('Email tidak valid. Kosongkan jika tidak ada.', 'Email is not valid. Leave it empty if you have none.') : ''),
        setErr('message', F('message').value.trim().length < 10 ? L('Ceritakan kebutuhan Anda (minimal 10 huruf).', 'Describe what you need (at least 10 characters).') : ''),
        setErr('consent', F('consent').checked ? '' : L('Centang persetujuan untuk melanjutkan.', 'Tick the consent box to continue.'))
      ];
      var bad = ['name', 'phone', 'email', 'message', 'consent'].filter(function(n, i){ return !ok[i]; });
      if(bad.length) F(bad[0]).focus();
      return !bad.length;
    }
    function say(m, good){ status.textContent = m; status.className = good ? 'status-ok' : 'status-bad'; }
    form.addEventListener('submit', function(ev){
      ev.preventDefault();
      if(busy) return;
      status.textContent = '';
      if(!check()) return;
      var l = root.getAttribute('data-lang'), svc = form.getAttribute('data-service-' + l);
      var d = { service: svc, name: F('name').value.trim(), phone: F('phone').value.trim(), email: F('email').value.trim(), message: F('message').value.trim(), page: location.href };
      busy = true; btn.disabled = true;
      function done(){ busy = false; btn.disabled = false; }
      if(FORM_ENDPOINT){
        say(L('Mengirim...', 'Sending...'), true);
        fetch(FORM_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(d) })
          .then(function(r){ if(!r.ok) throw new Error('bad status'); form.reset(); say(L('Terkirim. Kami akan menghubungi Anda lewat nomor yang diberikan.', 'Sent. We will contact you on the number you gave.'), true); })
          .catch(function(){ say(L('Gagal mengirim. Coba lagi atau hubungi kami lewat WhatsApp.', 'Sending failed. Try again or contact us on WhatsApp.'), false); })
          .then(done);
        return;
      }
      var text = L('Halo Klin N Fix, saya ingin penawaran untuk ', 'Hello Klin N Fix, I would like a quotation for ') + svc + '.\n' + L('Nama: ', 'Name: ') + d.name + '\n' + L('Telepon: ', 'Phone: ') + d.phone + (d.email ? '\nEmail: ' + d.email : '') + '\n' + L('Kebutuhan: ', 'Details: ') + d.message;
      var w = window.open(WA[l].split('?')[0] + '?text=' + encodeURIComponent(text), '_blank');   /* not 'noopener' in the features: that makes open() return null */
      if(w) w.opener = null;
      if(w){ say(L('WhatsApp dibuka dengan pesan Anda. Tekan kirim di WhatsApp untuk menyelesaikan.', 'WhatsApp opened with your message. Press send in WhatsApp to finish.'), true); }
      else { say(L('Browser memblokir jendela WhatsApp. Gunakan tombol WhatsApp di samping.', 'Your browser blocked the WhatsApp window. Use the WhatsApp button beside the form.'), false); }
      done();
    });
  }
})();
