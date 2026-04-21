/**
 * ============================================================
 * ANTIGRAVITY TAEKWONDO — app.js
 * ============================================================
 * Módulos:
 *  1. Navbar (scroll + mobile toggle)
 *  2. Hero Carrusel (automático + manual)
 *  3. Testimonios (fetch JSON dinámico + carrusel)
 *  4. Formulario de Contacto (fetch POST preparado)
 *  5. Scroll-to-top
 *  6. Utilidades
 * ============================================================
 */

'use strict';

/* ──────────────────────────────────────────────────────────────
   CONFIGURACIÓN GLOBAL — edita estos valores antes de desplegar
   ────────────────────────────────────────────────────────────── */
const CONFIG = {
  // URL del endpoint para leer testimonios (JSON)
  // Ej: API de Google Sheets publicada como JSON, o tu propio endpoint Node.js
  TESTIMONIALS_ENDPOINT: 'https://api.example.com/testimonios',

  // URL del endpoint para recibir los datos del formulario de contacto
  // Ej: Google Apps Script Web App (doPost), backend Node.js, Formspree, etc.
  CONTACT_ENDPOINT: 'https://api.example.com/contacto',

  // Número de WhatsApp en formato internacional sin + (ej. 5219991234567)
  WA_NUMBER: '7226798321',
  WA_MESSAGE: 'Hola, me interesa información sobre las clases de Haran Black Panthers Taekwondo.',

  // Intervalos automáticos (ms)
  HERO_INTERVAL:         5000,
  TESTIMONIALS_INTERVAL: 6000,
};


/* ══════════════════════════════════════════════════════════════
   1. NAVBAR — scroll opaco + toggle móvil
   ══════════════════════════════════════════════════════════════ */
(function initNavbar() {
  const navbar    = document.getElementById('navbar');
  const navToggle = document.getElementById('navToggle');
  const navMenu   = document.getElementById('navMenu');

  // Opacidad al hacer scroll
  const onScroll = () => {
    navbar.classList.toggle('scrolled', window.scrollY > 50);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // estado inicial

  // Menú hamburguesa (móvil)
  navToggle.addEventListener('click', () => {
    const isOpen = navMenu.classList.toggle('open');
    navToggle.classList.toggle('open', isOpen);
    navToggle.setAttribute('aria-expanded', isOpen);
  });

  // Cerrar menú al hacer clic en un enlace
  navMenu.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      navMenu.classList.remove('open');
      navToggle.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });
})();


/* ══════════════════════════════════════════════════════════════
   2. HERO CARRUSEL — slides + dots + prev/next + autoplay
   ══════════════════════════════════════════════════════════════ */
(function initHeroCarousel() {
  const slides    = document.querySelectorAll('.hero-slide');
  const dotsWrap  = document.getElementById('heroDots');
  const prevBtn   = document.getElementById('heroPrev');
  const nextBtn   = document.getElementById('heroNext');

  if (!slides.length) return;

  let current  = 0;
  let autoplay = null;

  /** Crea los puntos indicadores */
  slides.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.className = 'hero-dot' + (i === 0 ? ' active' : '');
    dot.setAttribute('aria-label', `Ir al slide ${i + 1}`);
    dot.addEventListener('click', () => goTo(i));
    dotsWrap.appendChild(dot);
  });

  const dots = dotsWrap.querySelectorAll('.hero-dot');

  /** Muestra el slide indicado */
  function goTo(index) {
    slides[current].classList.remove('active');
    dots[current].classList.remove('active');
    current = (index + slides.length) % slides.length;
    slides[current].classList.add('active');
    dots[current].classList.add('active');
  }

  function next() { goTo(current + 1); }
  function prev() { goTo(current - 1); }

  /** Autoplay */
  function startAutoplay() {
    stopAutoplay();
    autoplay = setInterval(next, CONFIG.HERO_INTERVAL);
  }
  function stopAutoplay() {
    if (autoplay) clearInterval(autoplay);
  }

  prevBtn.addEventListener('click', () => { prev(); startAutoplay(); });
  nextBtn.addEventListener('click', () => { next(); startAutoplay(); });

  // Pausa al hover sobre el hero
  const heroEl = document.getElementById('hero');
  heroEl.addEventListener('mouseenter', stopAutoplay);
  heroEl.addEventListener('mouseleave', startAutoplay);

  // Soporte swipe en táctil
  let touchStartX = 0;
  heroEl.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
  heroEl.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 40) { dx > 0 ? prev() : next(); startAutoplay(); }
  });

  startAutoplay();
})();


/* ══════════════════════════════════════════════════════════════
   3. TESTIMONIOS — fetch JSON dinámico + carrusel
   ══════════════════════════════════════════════════════════════ */
(function initTestimonials() {
  const track   = document.getElementById('testimonialsTrack');
  const loading = document.getElementById('testimonialsLoading');
  const dotsEl  = document.getElementById('tDots');
  const prevBtn = document.getElementById('tPrev');
  const nextBtn = document.getElementById('tNext');

  if (!track) return;

  // ── Datos de respaldo (se usan si el endpoint no está disponible) ──
  const FALLBACK_TESTIMONIALS = [
    {
      nombre: 'María González',
      nivel:  'Cinturón Verde',
      estrellas: 5,
      opinion: 'Llevo 8 meses entrenando y el cambio ha sido increíble. El Maestro explica muy bien cada técnica y el ambiente es súper motivador.',
      avatar: null
    },
    {
      nombre: 'Carlos Ramírez',
      nivel:  'Papá de alumno',
      estrellas: 5,
      opinion: 'Mi hijo de 6 años adora las clases. Ha ganado muchísima disciplina y confianza. Totalmente recomendado para niños.',
      avatar: null
    },
    {
      nombre: 'Ana Martínez',
      nivel:  'Cinturón Rojo',
      estrellas: 5,
      opinion: 'Vine para mejorar mi acondicionamiento físico y me enamoré del Taekwondo. Los instructores son apasionados y muy pacientes.',
      avatar: null
    },
    {
      nombre: 'Roberto Solis',
      nivel:  'Cinturón Negro – 1° Dan',
      estrellas: 5,
      opinion: 'Empecé desde cero hace 3 años. Gracias a la metodología de Antigravity llegué a obtener mi 1° Dan. Excelente escuela.',
      avatar: null
    },
    {
      nombre: 'Sofía Torres',
      nivel:  'Cinturón Azul',
      estrellas: 5,
      opinion: 'El ambiente es familiar y profesional al mismo tiempo. Las instalaciones están limpias y siempre hay actividades adicionales torneos y campamentos.',
      avatar: null
    },
  ];

  let testimonials = [];
  let current      = 0;
  let autoplay     = null;
  let perPage      = getPerPage();

  /** Cuántas tarjetas mostrar según ancho de pantalla */
  function getPerPage() {
    if (window.innerWidth <= 768) return 1;
    if (window.innerWidth <= 1024) return 2;
    return 3;
  }

  /** ─── FETCH desde tu endpoint JSON ───────────────────────────
   *
   *  El endpoint debe devolver un array JSON con objetos así:
   *  [
   *    {
   *      "nombre":    "María González",
   *      "nivel":     "Cinturón Verde",
   *      "estrellas": 5,
   *      "opinion":   "...",
   *      "avatar":    "https://..." // opcional
   *    },
   *    ...
   *  ]
   *
   *  Si prefieres leer desde Google Sheets → publica la hoja como
   *  CSV y conviértela con un pequeño parser, o usa la URL de
   *  Google Apps Script que devuelva application/json.
   * ──────────────────────────────────────────────────────────── */
  async function fetchTestimonials() {
    try {
      const response = await fetch(CONFIG.TESTIMONIALS_ENDPOINT, {
        method:  'GET',
        headers: { 'Accept': 'application/json' },
        // signal: AbortSignal.timeout(5000)  // descomenta en entornos modernos
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();

      // Valida que sea un array con al menos un elemento
      if (!Array.isArray(data) || data.length === 0) {
        throw new Error('El endpoint no devolvió datos válidos');
      }

      return data;

    } catch (err) {
      console.warn('[Testimonios] No se pudo cargar el endpoint remoto:', err.message);
      console.info('[Testimonios] Usando datos de respaldo.');
      return FALLBACK_TESTIMONIALS;
    }
  }

  /** Genera las estrellas HTML */
  function renderStars(count) {
    const total = Math.min(Math.max(Math.round(count), 0), 5);
    return '★'.repeat(total) + '☆'.repeat(5 - total);
  }

  /** Devuelve las iniciales del nombre para el avatar genérico */
  function getInitials(nombre) {
    return nombre.split(' ').slice(0, 2).map(w => w[0]?.toUpperCase() || '').join('');
  }

  /** Construye una tarjeta de testimonio */
  function buildCard(t) {
    const card = document.createElement('div');
    card.className = 'testimonial-card';

    const avatarHtml = t.avatar
      ? `<img src="${t.avatar}" alt="Foto de ${t.nombre}" loading="lazy" />`
      : getInitials(t.nombre);

    card.innerHTML = `
      <div class="testimonial-stars" aria-label="${t.estrellas} de 5 estrellas">${renderStars(t.estrellas)}</div>
      <p class="testimonial-quote">"${t.opinion}"</p>
      <div class="testimonial-author">
        <div class="author-avatar">${avatarHtml}</div>
        <div>
          <p class="author-name">${t.nombre}</p>
          <p class="author-level">${t.nivel}</p>
        </div>
      </div>
    `;
    return card;
  }

  /** Mueve el carrusel al índice dado */
  function goTo(index) {
    const maxIndex = Math.ceil(testimonials.length / perPage) - 1;
    current = Math.min(Math.max(index, 0), maxIndex);

    const cardW   = track.querySelector('.testimonial-card')?.offsetWidth || 0;
    const gap     = 24;
    const offset  = current * (perPage * (cardW + gap));
    track.style.transform = `translateX(-${offset}px)`;

    // Actualiza dots
    dotsEl.querySelectorAll('.carousel-dot').forEach((d, i) => {
      d.classList.toggle('active', i === current);
    });
  }

  /** Inicializa carrusel una vez que hay datos */
  function buildCarousel() {
    // Limpia estado anterior
    track.innerHTML = '';
    dotsEl.innerHTML = '';

    // Inserta tarjetas
    testimonials.forEach(t => track.appendChild(buildCard(t)));

    // Crea dots de paginación
    const pageCount = Math.ceil(testimonials.length / perPage);
    for (let i = 0; i < pageCount; i++) {
      const dot = document.createElement('button');
      dot.className = 'carousel-dot' + (i === 0 ? ' active' : '');
      dot.setAttribute('aria-label', `Página ${i + 1}`);
      dot.addEventListener('click', () => { goTo(i); resetAutoplay(); });
      dotsEl.appendChild(dot);
    }

    goTo(0);
  }

  function startAutoplay() {
    stopAutoplay();
    autoplay = setInterval(() => {
      const maxIndex = Math.ceil(testimonials.length / perPage) - 1;
      goTo(current < maxIndex ? current + 1 : 0);
    }, CONFIG.TESTIMONIALS_INTERVAL);
  }
  function stopAutoplay()  { if (autoplay) clearInterval(autoplay); }
  function resetAutoplay() { startAutoplay(); }

  prevBtn.addEventListener('click', () => { goTo(current - 1); resetAutoplay(); });
  nextBtn.addEventListener('click', () => { goTo(current + 1); resetAutoplay(); });

  // Recalcula al redimensionar ventana
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      const newPer = getPerPage();
      if (newPer !== perPage) {
        perPage  = newPer;
        current  = 0;
        buildCarousel();
        startAutoplay();
      }
    }, 250);
  });

  // Pausa al hover
  const section = document.getElementById('testimonials');
  section?.addEventListener('mouseenter', stopAutoplay);
  section?.addEventListener('mouseleave', startAutoplay);

  // ── Bootstrap ───────────────────────────────────────────────
  fetchTestimonials().then(data => {
    testimonials = data;
    loading?.remove();
    buildCarousel();
    startAutoplay();
  });
})();


/* ══════════════════════════════════════════════════════════════
   4. FORMULARIO DE CONTACTO — Envía por WhatsApp
   ══════════════════════════════════════════════════════════════ */
(function initContactForm() {
  const form      = document.getElementById('contactForm');
  const statusEl  = document.getElementById('formStatus');
  const submitBtn = document.getElementById('submitBtn');

  if (!form) return;

  /** Muestra mensaje de estado temporal */
  function showStatus(msg, type) {
    statusEl.textContent = msg;
    statusEl.className   = `form-status ${type}`;
    setTimeout(() => {
      statusEl.textContent = '';
      statusEl.className   = 'form-status';
    }, 5000);
  }

  /** Valida campos requeridos */
  function validate(nombre, telefono) {
    if (!nombre.trim())   return 'Por favor ingresa tu nombre.';
    if (!telefono.trim()) return 'Por favor ingresa tu teléfono.';
    const phoneRe = /^[\d\s\-\+\(\)]{7,15}$/;
    if (!phoneRe.test(telefono)) return 'Ingresa un número de teléfono válido.';
    return null;
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const nombre   = form.nombre.value.trim();
    const telefono = form.telefono.value.trim();
    const mensaje  = form.mensaje.value.trim();

    // Validación
    const error = validate(nombre, telefono);
    if (error) { showStatus(error, 'error'); return; }

    // Arma el texto del mensaje de WhatsApp con los datos del formulario
    const texto = encodeURIComponent(
      `Hola, soy *${nombre}*.\n` +
      `📞 Mi teléfono es: ${telefono}.\n` +
      (mensaje ? `💬 Mensaje: ${mensaje}` : `Me interesa información sobre las clases de Haran Black Panthers Taekwondo.`)
    );

    const waUrl = `https://wa.me/${CONFIG.WA_NUMBER}?text=${texto}`;

    // Abre WhatsApp con los datos pre-llenados
    window.open(waUrl, '_blank', 'noopener,noreferrer');

    showStatus('✔ ¡Redirigiendo a WhatsApp con tu mensaje!', 'success');
    form.reset();
  });

  /* ── Actualiza todos los botones/links de WhatsApp con el número real ── */
  const waMessage = encodeURIComponent(CONFIG.WA_MESSAGE);
  const waUrl     = `https://wa.me/${CONFIG.WA_NUMBER}?text=${waMessage}`;

  document.querySelectorAll('[id^="wa"]').forEach(el => {
    el.href = waUrl;
  });
})();


/* ══════════════════════════════════════════════════════════════
   5. SCROLL-TO-TOP
   ══════════════════════════════════════════════════════════════ */
(function initScrollTop() {
  const btn = document.createElement('button');
  btn.className   = 'scroll-top';
  btn.innerHTML   = '<i class="fa-solid fa-chevron-up"></i>';
  btn.setAttribute('aria-label', 'Volver al inicio');
  document.body.appendChild(btn);

  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 400);
  }, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();


/* ══════════════════════════════════════════════════════════════
   6. AÑO ACTUAL EN EL FOOTER
   ══════════════════════════════════════════════════════════════ */
(function setYear() {
  const el = document.getElementById('currentYear');
  if (el) el.textContent = new Date().getFullYear();
})();


/* ══════════════════════════════════════════════════════════════
   7. INTERSECTION OBSERVER — Animación de entrada de secciones
   ══════════════════════════════════════════════════════════════ */
(function initRevealOnScroll() {
  const targets = document.querySelectorAll(
    '.about-card, .gallery-item, .testimonial-card, .info-item, .schedule-table-wrap, .map-wrap'
  );

  if (!('IntersectionObserver' in window)) return; // Degradación segura

  const style = document.createElement('style');
  style.textContent = `
    .reveal { opacity: 0; transform: translateY(28px); transition: opacity 0.6s ease, transform 0.6s ease; }
    .reveal.visible { opacity: 1; transform: translateY(0); }
  `;
  document.head.appendChild(style);

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  targets.forEach((el, i) => {
    el.classList.add('reveal');
    el.style.transitionDelay = `${(i % 3) * 80}ms`; // stagger sutil
    observer.observe(el);
  });
})();
