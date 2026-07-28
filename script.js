/* ==========================================================================
   100M — script.js
   Loading screen · Lenis smooth scroll · cursor · particles · stars
   Three.js rotating coin · GSAP reveals · counters · accordion · nav
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('year').textContent = new Date().getFullYear();

  initLoader();
  initLenis();
  initCursor();
  initNav();
  initStars();
  initParticles();
  initCoin();
  initReveals();
  initFloatParallax();
  initCounters();
  initTimelineFill();
  initAccordion();
  initButtonRipple();
});

/* ------------------------------------------------------------------------
   Loading screen
   ------------------------------------------------------------------------ */
function initLoader() {
  const loader = document.getElementById('loader');
  const bar = document.getElementById('loaderProgress');
  let progress = 0;
  const timer = setInterval(() => {
    progress += Math.random() * 18 + 6;
    if (progress >= 100) {
      progress = 100;
      clearInterval(timer);
      setTimeout(() => loader.classList.add('hidden'), 300);
    }
    bar.style.width = progress + '%';
  }, 140);
}

/* ------------------------------------------------------------------------
   Lenis smooth scroll
   ------------------------------------------------------------------------ */
function initLenis() {
  if (typeof Lenis === 'undefined') return;
  const lenis = new Lenis({ duration: 1.1, smoothWheel: true });
  function raf(time) { lenis.raf(time); requestAnimationFrame(raf); }
  requestAnimationFrame(raf);

  // keep GSAP ScrollTrigger in sync with Lenis
  if (window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  // smooth anchor links
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
      const target = document.querySelector(a.getAttribute('href'));
      if (target) {
        e.preventDefault();
        lenis.scrollTo(target, { offset: -60 });
        document.getElementById('navMobile')?.classList.remove('open');
      }
    });
  });
}

/* ------------------------------------------------------------------------
   Cursor glow + dot (desktop only)
   ------------------------------------------------------------------------ */
function initCursor() {
  if (window.matchMedia('(max-width: 900px)').matches) return;
  const glow = document.getElementById('cursorGlow');
  const dot = document.getElementById('cursorDot');
  let gx = 0, gy = 0, dx = 0, dy = 0;

  window.addEventListener('mousemove', (e) => {
    dx = e.clientX; dy = e.clientY;
  });

  function loop() {
    gx += (dx - gx) * 0.12;
    gy += (dy - gy) * 0.12;
    glow.style.transform = `translate(${gx}px, ${gy}px)`;
    dot.style.transform = `translate(${dx}px, ${dy}px)`;
    requestAnimationFrame(loop);
  }
  loop();

  document.querySelectorAll('a, button, .accordion-trigger').forEach(el => {
    el.addEventListener('mouseenter', () => dot.classList.add('hovering'));
    el.addEventListener('mouseleave', () => dot.classList.remove('hovering'));
  });
}

/* ------------------------------------------------------------------------
   Nav: scroll state + mobile burger
   ------------------------------------------------------------------------ */
function initNav() {
  const nav = document.getElementById('nav');
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 40);
  }, { passive: true });

  const burger = document.getElementById('navBurger');
  const mobile = document.getElementById('navMobile');
  burger.addEventListener('click', () => mobile.classList.toggle('open'));
  mobile.querySelectorAll('a').forEach(a => a.addEventListener('click', () => mobile.classList.remove('open')));
}

/* ------------------------------------------------------------------------
   Animated stars
   ------------------------------------------------------------------------ */
function initStars() {
  const container = document.getElementById('stars');
  const count = window.matchMedia('(max-width: 700px)').matches ? 40 : 90;
  const frag = document.createDocumentFragment();
  for (let i = 0; i < count; i++) {
    const s = document.createElement('span');
    s.className = 'star';
    s.style.left = Math.random() * 100 + '%';
    s.style.top = Math.random() * 100 + '%';
    s.style.animationDelay = (Math.random() * 3.5) + 's';
    s.style.opacity = (Math.random() * 0.6 + 0.2).toFixed(2);
    frag.appendChild(s);
  }
  container.appendChild(frag);
}

/* ------------------------------------------------------------------------
   Floating neon particles (canvas 2D — lightweight, no library needed)
   ------------------------------------------------------------------------ */
function initParticles() {
  const canvas = document.getElementById('particles');
  const ctx = canvas.getContext('2d');
  let w, h, particles;

  const COUNT = window.matchMedia('(max-width: 700px)').matches ? 35 : 70;

  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  }
  function makeParticles() {
    particles = Array.from({ length: COUNT }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 1.8 + 0.5,
      vx: (Math.random() - 0.5) * 0.25,
      vy: (Math.random() - 0.5) * 0.25 - 0.08,
      a: Math.random() * 0.5 + 0.15
    }));
  }
  resize();
  makeParticles();
  window.addEventListener('resize', () => { resize(); }, { passive: true });

  function tick() {
    ctx.clearRect(0, 0, w, h);
    particles.forEach(p => {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0) p.x = w; if (p.x > w) p.x = 0;
      if (p.y < -10) p.y = h + 10; if (p.y > h + 10) p.y = -10;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(182,255,0,${p.a})`;
      ctx.shadowColor = 'rgba(182,255,0,0.8)';
      ctx.shadowBlur = 6;
      ctx.fill();
    });
    requestAnimationFrame(tick);
  }
  tick();
}

/* ------------------------------------------------------------------------
   Three.js rotating 3D coin with "100M" engraved
   ------------------------------------------------------------------------ */
function initCoin() {
  if (typeof THREE === 'undefined') return;
  const canvas = document.getElementById('coinCanvas');
  const frame = canvas.parentElement;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.set(0, 0, 7);

  // Lights
  scene.add(new THREE.AmbientLight(0xffffff, 0.5));
  const key = new THREE.PointLight(0xB6FF00, 3, 20);
  key.position.set(4, 4, 6);
  scene.add(key);
  const rim = new THREE.PointLight(0xffffff, 1.4, 20);
  rim.position.set(-5, -3, 4);
  scene.add(rim);

  // Coin geometry
  const coinGroup = new THREE.Group();
  const radius = 2.1, thickness = 0.42;
  const bodyGeo = new THREE.CylinderGeometry(radius, radius, thickness, 96);
  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0x0c0f0a, metalness: 0.85, roughness: 0.28,
    emissive: 0x1a2a05, emissiveIntensity: 0.25
  });
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  coinGroup.add(body);

  // Edge ring accent
  const ringGeo = new THREE.TorusGeometry(radius, 0.045, 16, 100);
  const ringMat = new THREE.MeshStandardMaterial({ color: 0xB6FF00, emissive: 0xB6FF00, emissiveIntensity: 1.1, metalness: 0.6, roughness: 0.3 });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.x = Math.PI / 2;
  coinGroup.add(ring);

  // Engraved text via canvas texture, applied to both faces
  function makeFaceTexture() {
    const size = 512;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#0c0f0a';
    ctx.fillRect(0, 0, size, size);

    // subtle radial sheen
    const grad = ctx.createRadialGradient(size/2, size/2, size*0.1, size/2, size/2, size*0.5);
    grad.addColorStop(0, 'rgba(182,255,0,0.10)');
    grad.addColorStop(1, 'rgba(182,255,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // outer ring line
    ctx.strokeStyle = 'rgba(182,255,0,0.55)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(size/2, size/2, size*0.44, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(182,255,0,0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(size/2, size/2, size*0.39, 0, Math.PI * 2);
    ctx.stroke();

    // engraved text
    ctx.fillStyle = '#B6FF00';
    ctx.font = '700 120px "Space Grotesk", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(182,255,0,0.9)';
    ctx.shadowBlur = 30;
    ctx.fillText('100M', size/2, size/2 + 6);

    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 8;
    return tex;
  }

  const faceTexture = makeFaceTexture();
  const faceMat = new THREE.MeshStandardMaterial({
    map: faceTexture, metalness: 0.5, roughness: 0.4,
    emissive: 0x223a05, emissiveIntensity: 0.4
  });
  // Cylinder material order: [side, top, bottom]
  body.material = [bodyMat, faceMat, faceMat];

  scene.add(coinGroup);

  // Resize handling
  function resize() {
    const size = frame.clientWidth;
    renderer.setSize(size, size, false);
    camera.aspect = 1;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });

  // Mouse parallax tilt
  let targetX = 0, targetY = 0;
  window.addEventListener('mousemove', (e) => {
    targetX = (e.clientX / window.innerWidth - 0.5) * 0.5;
    targetY = (e.clientY / window.innerHeight - 0.5) * 0.3;
  });

  let baseRotation = 0;
  function animate() {
    baseRotation += 0.008;
    coinGroup.rotation.y = baseRotation + targetX;
    coinGroup.rotation.x = 0.15 + targetY * -1;
    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  }
  animate();
}

/* ------------------------------------------------------------------------
   Scroll reveals via GSAP + ScrollTrigger (fallback: IntersectionObserver)
   ------------------------------------------------------------------------ */
function initReveals() {
  const items = document.querySelectorAll('[data-reveal]');
  if (window.gsap && window.ScrollTrigger) {
    items.forEach((el, i) => {
      ScrollTrigger.create({
        trigger: el,
        start: 'top 85%',
        onEnter: () => el.classList.add('in-view'),
        once: true
      });
    });
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });
    items.forEach(el => io.observe(el));
  }
}

/* ------------------------------------------------------------------------
   Subtle parallax on floating glass cards driven by scroll
   ------------------------------------------------------------------------ */
function initFloatParallax() {
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.utils.toArray('.blur-orb').forEach((orb, i) => {
    gsap.to(orb, {
      y: i % 2 === 0 ? -80 : 80,
      ease: 'none',
      scrollTrigger: { trigger: document.body, start: 'top top', end: 'bottom bottom', scrub: 1 }
    });
  });
}

/* ------------------------------------------------------------------------
   Counter animations
   ------------------------------------------------------------------------ */
function formatCompact(num) {
  if (num >= 1e6) return (num / 1e6).toFixed(0) + 'M';
  if (num >= 1e3) return (num / 1e3).toFixed(0) + 'K';
  return String(num);
}

function initCounters() {
  const counters = document.querySelectorAll('[data-count]');
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      io.unobserve(el);
      const target = parseFloat(el.getAttribute('data-count'));
      const suffix = el.getAttribute('data-suffix') || '';
      const isCompact = el.getAttribute('data-format') === 'compact';
      const duration = 1600;
      const start = performance.now();

      function step(now) {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const value = Math.floor(target * eased);
        el.textContent = (isCompact ? formatCompact(value) : value.toLocaleString()) + suffix;
        if (progress < 1) requestAnimationFrame(step);
        else el.textContent = (isCompact ? formatCompact(target) : target.toLocaleString()) + suffix;
      }
      requestAnimationFrame(step);
    });
  }, { threshold: 0.4 });
  counters.forEach(el => io.observe(el));
}

/* ------------------------------------------------------------------------
   Roadmap timeline fill tied to scroll position
   ------------------------------------------------------------------------ */
function initTimelineFill() {
  const fill = document.getElementById('timelineFill');
  const timeline = document.querySelector('.timeline');
  if (!fill || !timeline) return;

  function update() {
    const rect = timeline.getBoundingClientRect();
    const vh = window.innerHeight;
    const total = rect.height;
    const visible = Math.min(Math.max(vh * 0.75 - rect.top, 0), total);
    const pct = total > 0 ? (visible / total) * 100 : 0;
    fill.style.height = pct + '%';
  }
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update, { passive: true });
  update();
}

/* ------------------------------------------------------------------------
   FAQ accordion
   ------------------------------------------------------------------------ */
function initAccordion() {
  document.querySelectorAll('.accordion-item').forEach(item => {
    const trigger = item.querySelector('.accordion-trigger');
    const panel = item.querySelector('.accordion-panel');
    trigger.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      // close all others
      document.querySelectorAll('.accordion-item.open').forEach(other => {
        if (other !== item) {
          other.classList.remove('open');
          other.querySelector('.accordion-panel').style.maxHeight = null;
        }
      });
      if (isOpen) {
        item.classList.remove('open');
        panel.style.maxHeight = null;
      } else {
        item.classList.add('open');
        panel.style.maxHeight = panel.scrollHeight + 'px';
      }
    });
  });
}

/* ------------------------------------------------------------------------
   Button ripple on click
   ------------------------------------------------------------------------ */
function initButtonRipple() {
  document.querySelectorAll('.btn').forEach(btn => {
    btn.addEventListener('click', () => {
      btn.classList.remove('rippling');
      void btn.offsetWidth; // reflow to restart animation
      btn.classList.add('rippling');
      setTimeout(() => btn.classList.remove('rippling'), 650);
    });
  });
}
