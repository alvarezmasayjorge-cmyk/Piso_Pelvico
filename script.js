/* ============================================================
   "Sentirse Única" — comportamiento de la landing
   - CTA sticky (aparece al pasar el hero)
   - Formulario multi-paso con barra de progreso (solo front-end)
   - Eventos de Meta Pixel: ViewContent (sec.10), Lead (paso 5), Purchase (paso 7)
   Los acordeones usan <details> nativo: no requieren JS.
   ============================================================ */
(function () {
  'use strict';

  /* ============================================================
     CONFIG — la doctora edita estos valores a mano según su agenda REAL.
     El mes y la fecha de fin de promo se calculan solos: no tocar.
     ============================================================ */
  var CONFIG = {
    // Cupos que quedan este mes (entero 0–30). null => muestra "[X]".
    // Nunca se muestra menos de 2. Si es 0 => "agenda completa".
    cuposRestantes: 10,
    // Mujeres que agendaron su primera sesión este mes (entero real). null => "[X]".
    mujeresAgendadas: null
  };

  /* ---------- Fechas reales (mes en curso) ---------- */
  var MESES = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto',
               'septiembre','octubre','noviembre','diciembre'];
  var ahora = new Date();
  var mesActual = MESES[ahora.getMonth()];
  var mesSiguiente = MESES[(ahora.getMonth() + 1) % 12];
  // Último día del mes en curso, 23:59 — fecha fija y real, no se reinicia por sesión.
  var finMes = new Date(ahora.getFullYear(), ahora.getMonth() + 1, 0, 23, 59, 59);
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  /* ---------- Barras de cupos (hero y oferta) ---------- */
  (function renderCupos() {
    var n = CONFIG.cuposRestantes;
    Array.prototype.forEach.call(document.querySelectorAll('[data-cupos]'), function (nodo) {
      var label = nodo.querySelector('.cupos__label');
      var fill = nodo.querySelector('.cupos__fill');
      nodo.classList.remove('cupos--completa', 'cupos--placeholder');
      if (fill) fill.style.width = '';
      if (n === null || n === undefined) {
        label.textContent = 'Cupos de ' + cap(mesActual) + ': quedan [X] de 30';
        nodo.classList.add('cupos--placeholder');
        return;
      }
      if (n <= 0) {
        label.textContent = 'Agenda de ' + cap(mesActual) + ' completa — reservá tu lugar para ' + cap(mesSiguiente);
        nodo.classList.add('cupos--completa');
        return;
      }
      var mostrar = Math.max(2, n); // nunca menos de 2
      label.textContent = 'Cupos de ' + cap(mesActual) + ': quedan ' + mostrar + ' de 30';
      if (fill) fill.style.width = ((30 - mostrar) / 30 * 100) + '%';
    });
  })();

  /* ---------- Prueba social estática (sin nombres) ---------- */
  (function renderPruebaSocial() {
    var el = document.querySelector('[data-prueba-social]');
    if (!el) return;
    var x = (CONFIG.mujeresAgendadas === null || CONFIG.mujeresAgendadas === undefined)
      ? '[X]' : CONFIG.mujeresAgendadas;
    el.textContent = x + ' mujeres agendaron su primera sesión en ' + cap(mesActual) + '.';
  })();

  /* ---------- Contador regresivo (fin del mes en curso) ---------- */
  (function renderContador() {
    var wrap = document.querySelector('[data-contador]');
    if (!wrap) return;
    var fechaEl = wrap.querySelector('[data-contador-fecha]');
    var relojEl = wrap.querySelector('[data-contador-reloj]');
    if (fechaEl) fechaEl.textContent = finMes.getDate() + ' de ' + mesActual;
    function tick() {
      var diff = finMes - new Date();
      if (diff <= 0) { relojEl.textContent = 'La promoción de 100 Bs termina hoy.'; return; }
      var dias = Math.floor(diff / 86400000);
      var horas = Math.floor((diff % 86400000) / 3600000);
      relojEl.textContent = 'Faltan ' + dias + (dias === 1 ? ' día' : ' días') +
        ' y ' + horas + (horas === 1 ? ' hora' : ' horas') + '.';
    }
    tick();
    setInterval(tick, 60000);
  })();

  // fbq puede no existir si el Pixel no cargó; helper seguro.
  function track(event, params) {
    if (typeof window.fbq === 'function') {
      params ? window.fbq('track', event, params) : window.fbq('track', event);
    }
  }

  /* ---------- CTA sticky: visible al pasar el hero ---------- */
  var hero = document.querySelector('.hero');
  var sticky = document.getElementById('cta-sticky');
  if (hero && sticky && 'IntersectionObserver' in window) {
    var obsHero = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        sticky.hidden = e.isIntersecting; // oculto mientras el hero está a la vista
      });
    }, { rootMargin: '-40px 0px 0px 0px' });
    obsHero.observe(hero);
  } else if (sticky) {
    sticky.hidden = false;
  }

  /* ---------- Meta Pixel: ViewContent al llegar a la oferta ---------- */
  var oferta = document.querySelector('[data-viewcontent]');
  if (oferta && 'IntersectionObserver' in window) {
    var vcFired = false;
    var obsVC = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting && !vcFired) {
          vcFired = true;
          track('ViewContent', { content_name: 'Oferta primera sesion', value: 100, currency: 'BOB' });
          obsVC.disconnect();
        }
      });
    }, { threshold: 0.4 });
    obsVC.observe(oferta);
  }

  /* ---------- Wizard multi-paso ---------- */
  var form = document.getElementById('wizard');
  if (!form) return;

  var pasos = Array.prototype.slice.call(form.querySelectorAll('.wizard__paso'));
  var gracias = form.querySelector('.wizard__gracias');
  var barra = document.getElementById('progreso');
  var contador = document.getElementById('paso-actual');
  var btnSig = document.getElementById('btn-siguiente');
  var btnAtras = document.getElementById('btn-atras');
  var nav = form.querySelector('.wizard__nav');
  var errorP5 = document.getElementById('error-paso5');
  var total = pasos.length; // 7
  var actual = 0;           // índice base 0
  var leadFired = false;
  var respuestas = {};      // estado en memoria

  function esUltimo() { return actual === total - 1; }

  function mostrar(i) {
    pasos.forEach(function (p, idx) {
      p.classList.toggle('is-activo', idx === i);
    });
    if (barra) barra.style.width = Math.round(((i + 1) / total) * 100) + '%';
    if (contador) contador.textContent = String(i + 1);
    btnAtras.hidden = (i === 0);
    // En el último paso (pago) el avance lo hace el botón "confirmar", no "Siguiente".
    btnSig.hidden = esUltimo();
  }

  function pasoValido(i) {
    var paso = pasos[i];
    var radios = paso.querySelectorAll('input[type="radio"]');
    if (radios.length) {
      return Array.prototype.some.call(radios, function (r) { return r.checked; });
    }
    // Paso 5: nombre + whatsapp
    var nombre = paso.querySelector('input[name="nombre"]');
    var wa = paso.querySelector('input[name="whatsapp"]');
    if (nombre && wa) {
      var ok = nombre.value.trim().length > 1 && wa.value.replace(/\D/g, '').length >= 7;
      if (errorP5) errorP5.hidden = ok;
      return ok;
    }
    return true;
  }

  function guardarPaso(i) {
    var paso = pasos[i];
    var checked = paso.querySelector('input[type="radio"]:checked');
    if (checked) respuestas[checked.name] = checked.value;
    var nombre = paso.querySelector('input[name="nombre"]');
    var wa = paso.querySelector('input[name="whatsapp"]');
    if (nombre) respuestas.nombre = nombre.value.trim();
    if (wa) respuestas.whatsapp = wa.value.trim();
  }

  btnSig.addEventListener('click', function () {
    if (!pasoValido(actual)) {
      // feedback visual mínimo
      var paso = pasos[actual];
      paso.classList.remove('shake'); void paso.offsetWidth; paso.classList.add('shake');
      return;
    }
    guardarPaso(actual);

    // Lead se dispara al completar el paso 5 (datos de contacto)
    if (pasos[actual].getAttribute('data-paso') === '5' && !leadFired) {
      leadFired = true;
      track('Lead', { content_name: 'Agenda piso pelvico' });
    }

    if (actual < total - 1) {
      actual++;
      mostrar(actual);
    }
  });

  btnAtras.addEventListener('click', function () {
    if (actual > 0) { actual--; mostrar(actual); }
  });

  // Avanzar automáticamente al elegir una opción (una pregunta por pantalla)
  form.addEventListener('change', function (e) {
    if (e.target.type === 'radio' && !esUltimo()) {
      // pequeño respiro para que se vea la selección
      setTimeout(function () { btnSig.click(); }, 180);
    }
  });

  // Confirmación de pago (paso 7) -> Purchase + pantalla de gracias
  var confirmar = document.getElementById('confirmar-pago');
  if (confirmar) {
    confirmar.addEventListener('click', function () {
      guardarPaso(actual);
      track('Purchase', { value: 100, currency: 'BOB', content_name: 'Primera sesion piso pelvico' });
      pasos.forEach(function (p) { p.classList.remove('is-activo'); });
      if (nav) nav.hidden = true;
      if (barra) barra.style.width = '100%';
      if (contador && contador.parentElement) contador.parentElement.hidden = true;
      if (gracias) { gracias.hidden = false; gracias.classList.add('is-activo'); }
    });
  }

  mostrar(0);
})();
