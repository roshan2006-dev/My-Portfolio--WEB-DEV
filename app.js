(() => {
  'use strict';

  document.getElementById('year').textContent = new Date().getFullYear();

  /* ============================================
     CUSTOM DUAL-RING CURSOR
     ============================================ */
  const dot = document.getElementById('cursorDot');
  const ring = document.getElementById('cursorRing');
  const isTouch = window.matchMedia('(hover: none)').matches || window.innerWidth < 860;

  if (!isTouch) {
    let mouseX = 0, mouseY = 0;
    let ringX = 0, ringY = 0;

    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      dot.style.transform = `translate(${mouseX}px, ${mouseY}px) translate(-50%,-50%)`;
    });

    function animateRing() {
      ringX += (mouseX - ringX) * 0.18;
      ringY += (mouseY - ringY) * 0.18;
      ring.style.transform = `translate(${ringX}px, ${ringY}px) translate(-50%,-50%)`;
      requestAnimationFrame(animateRing);
    }
    animateRing();

    const hoverTargets = document.querySelectorAll('[data-cursor-hover]');
    hoverTargets.forEach((el) => {
      el.addEventListener('mouseenter', () => ring.classList.add('hover'));
      el.addEventListener('mouseleave', () => ring.classList.remove('hover'));
    });

    document.addEventListener('mouseleave', () => {
      dot.style.opacity = '0';
      ring.style.opacity = '0';
    });
    document.addEventListener('mouseenter', () => {
      dot.style.opacity = '1';
      ring.style.opacity = '1';
    });
  }

  /* ============================================
     BACKGROUND PARTICLE MESH (vanilla canvas)
     ============================================ */
  const canvas = document.getElementById('meshCanvas');
  const ctx = canvas.getContext('2d');
  let w, h, particles;
  const mouse = { x: -9999, y: -9999 };
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
    initParticles();
  }

  function initParticles() {
    const count = Math.min(90, Math.floor((w * h) / 22000));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.18,
      vy: (Math.random() - 0.5) * 0.18,
      r: Math.random() * 1.4 + 0.6
    }));
  }

  function step() {
    ctx.clearRect(0, 0, w, h);

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];

      // gentle drift
      p.x += p.vx;
      p.y += p.vy;

      // flee from mouse
      const dx = p.x - mouse.x;
      const dy = p.y - mouse.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 130) {
        const force = (130 - dist) / 130;
        p.x += (dx / dist) * force * 1.6;
        p.y += (dy / dist) * force * 1.6;
      }

      if (p.x < 0) p.x = w; if (p.x > w) p.x = 0;
      if (p.y < 0) p.y = h; if (p.y > h) p.y = 0;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(212,175,55,0.45)';
      ctx.fill();

      for (let j = i + 1; j < particles.length; j++) {
        const q = particles[j];
        const ddx = p.x - q.x;
        const ddy = p.y - q.y;
        const d = Math.sqrt(ddx * ddx + ddy * ddy);
        if (d < 130) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.strokeStyle = `rgba(139,92,246,${0.12 * (1 - d / 130)})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    }

    if (!reducedMotion) requestAnimationFrame(step);
  }

  window.addEventListener('resize', resize);
  window.addEventListener('mousemove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; });
  window.addEventListener('mouseleave', () => { mouse.x = -9999; mouse.y = -9999; });

  resize();
  step();

  /* ============================================
     SCROLL-DRIVEN REVEALS
     ============================================ */
  document.querySelectorAll(
    '.trophy-card, .skill-box, .project-card, .timeline-item, .education-row, .section-head'
  ).forEach((el) => el.classList.add('reveal'));

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });

  document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));

  /* ============================================
     TROPHY COUNTERS
     ============================================ */
  const counters = document.querySelectorAll('.counter');
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseInt(el.dataset.target, 10);
      const duration = 1400;
      const start = performance.now();

      function tick(now) {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.floor(eased * target).toLocaleString('en-IN');
        if (progress < 1) requestAnimationFrame(tick);
        else el.textContent = target.toLocaleString('en-IN');
      }
      requestAnimationFrame(tick);
      counterObserver.unobserve(el);
    });
  }, { threshold: 0.6 });

  counters.forEach((c) => counterObserver.observe(c));

  /* ============================================
     SKILL BOX 3D TILT
     ============================================ */
  if (!isTouch) {
    document.querySelectorAll('.skill-box').forEach((box) => {
      box.addEventListener('mousemove', (e) => {
        const rect = box.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const rotateX = ((y / rect.height) - 0.5) * -10;
        const rotateY = ((x / rect.width) - 0.5) * 10;
        box.style.transform = `perspective(700px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-2px)`;
      });
      box.addEventListener('mouseleave', () => {
        box.style.transform = 'perspective(700px) rotateX(0) rotateY(0) translateY(0)';
      });
    });

    /* ============================================
       MAGNETIC FOOTER LINKS
       ============================================ */
    document.querySelectorAll('.magnetic-link').forEach((link) => {
      link.addEventListener('mousemove', (e) => {
        const rect = link.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        link.style.transform = `translate(${x * 0.35}px, ${y * 0.35}px) scale(1.15)`;
      });
      link.addEventListener('mouseleave', () => {
        link.style.transform = 'translate(0,0) scale(1)';
      });
    });
  }

  /* ============================================
     TERMINAL SIGNATURE TYPEWRITER
     ============================================ */
  const terminalEl = document.getElementById('terminalLine');
  if (terminalEl && !reducedMotion) {
    const lines = [
      'status: available_for_hire = true',
      'stack: spring_boot + jpa + mysql + jwt',
      'dsa_problems_solved: 600+',
      'hackathon_podiums: 3 (1st, 2nd, 3rd)'
    ];
    let lineIndex = 0, charIndex = 0, deleting = false;

    function typeLoop() {
      const current = lines[lineIndex];
      if (!deleting) {
        terminalEl.textContent = current.slice(0, charIndex + 1);
        charIndex++;
        if (charIndex === current.length) {
          deleting = true;
          setTimeout(typeLoop, 1600);
          return;
        }
      } else {
        terminalEl.textContent = current.slice(0, charIndex - 1);
        charIndex--;
        if (charIndex === 0) {
          deleting = false;
          lineIndex = (lineIndex + 1) % lines.length;
        }
      }
      setTimeout(typeLoop, deleting ? 28 : 46);
    }
    typeLoop();
  }

  /* ============================================
     SCROLL PROGRESS ON INDICATOR
     ============================================ */
  const scrollFill = document.querySelector('.scroll-fill');
  window.addEventListener('scroll', () => {
    const scrolled = window.scrollY;
    if (scrolled > 60 && scrollFill) {
      scrollFill.style.animationPlayState = 'paused';
      scrollFill.style.opacity = '0';
    } else if (scrollFill) {
      scrollFill.style.animationPlayState = 'running';
      scrollFill.style.opacity = '1';
    }
  });

})();
