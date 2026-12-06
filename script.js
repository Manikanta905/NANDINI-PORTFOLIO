/* ============================================================
   Boddu Nandhini — Portfolio interactions
   Vanilla JS — particles, 3D tilt, scroll reveal, nav spy,
   mobile menu, parallax, form validation
   ============================================================ */

(() => {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------------------------------------------------
     1. Particle background (canvas)
     --------------------------------------------------------- */
  const canvas = document.getElementById("particle-canvas");
  const ctx = canvas.getContext("2d");
  let particles = [];
  let width, height, rafId;
  const PARTICLE_COUNT = prefersReducedMotion ? 0 : 90;
  const LINK_DIST = 120;

  function resizeCanvas() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  }

  function initParticles() {
    particles = Array.from({ length: PARTICLE_COUNT }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      r: Math.random() * 1.8 + 0.6,
      hue: Math.random() > 0.5 ? "34,211,238" : "168,85,247",
      pulse: Math.random() * Math.PI * 2
    }));
  }

  function drawParticles() {
    ctx.clearRect(0, 0, width, height);

    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.pulse += 0.02;
      if (p.x < -10) p.x = width + 10;
      if (p.x > width + 10) p.x = -10;
      if (p.y < -10) p.y = height + 10;
      if (p.y > height + 10) p.y = -10;

      const alpha = 0.35 + Math.sin(p.pulse) * 0.25;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${p.hue},${alpha})`;
      ctx.shadowColor = `rgba(${p.hue},0.8)`;
      ctx.shadowBlur = 8;
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    // connective lines
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const a = particles[i], b = particles[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        const dist = Math.hypot(dx, dy);
        if (dist < LINK_DIST) {
          const alpha = (1 - dist / LINK_DIST) * 0.16;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = `rgba(120,180,255,${alpha})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    }
    rafId = requestAnimationFrame(drawParticles);
  }

  if (!prefersReducedMotion && canvas) {
    resizeCanvas();
    initParticles();
    drawParticles();
    window.addEventListener("resize", () => {
      resizeCanvas();
      initParticles();
    });
  }

  /* ---------------------------------------------------------
     2. 3D card tilt (mouse-follow perspective)
     --------------------------------------------------------- */
  const TILT_MAX = 10; // degrees

  document.querySelectorAll("[data-tilt], .tilt-card").forEach((card) => {
    if (prefersReducedMotion) return;

    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform =
        `perspective(900px) rotateX(${(-py * TILT_MAX).toFixed(2)}deg) ` +
        `rotateY(${(px * TILT_MAX).toFixed(2)}deg) translateZ(6px)`;
    });

    card.addEventListener("mouseleave", () => {
      card.style.transform = "";
    });
  });

  /* ---------------------------------------------------------
     3. Hero profile stage — mouse-controlled 3D
     --------------------------------------------------------- */
  const stage = document.getElementById("profile-stage");
  const heroVisual = document.getElementById("profile-scene");

  if (stage && heroVisual && !prefersReducedMotion) {
    heroVisual.addEventListener("mousemove", (e) => {
      const rect = heroVisual.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      stage.classList.add("tilting");
      stage.style.transform =
        `rotateY(${(px * 22).toFixed(2)}deg) rotateX(${(-py * 16).toFixed(2)}deg)`;
      // parallax depth on floating chips
      stage.querySelectorAll(".float-chip").forEach((chip) => {
        const depth = parseFloat(chip.dataset.depth || 40);
        chip.style.setProperty("--px", `${(px * depth * 0.4).toFixed(1)}px`);
        chip.style.setProperty("--py", `${(py * depth * 0.4).toFixed(1)}px`);
        chip.style.translate = `var(--px) var(--py)`;
      });
    });

    heroVisual.addEventListener("mouseleave", () => {
      stage.classList.remove("tilting");
      stage.style.transform = "";
      stage.querySelectorAll(".float-chip").forEach((chip) => {
        chip.style.translate = "";
      });
    });
  }

  /* ---------------------------------------------------------
     4. Scroll reveal (IntersectionObserver)
     --------------------------------------------------------- */
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("visible"));
  }

  /* ---------------------------------------------------------
     5. Navbar — scrolled state + scroll-spy + mobile menu
     --------------------------------------------------------- */
  const navbar = document.getElementById("navbar");
  const navLinks = document.querySelectorAll(".nav-link");
  const sections = [...navLinks]
    .map((l) => document.querySelector(l.getAttribute("href")))
    .filter(Boolean);

  function onScroll() {
    navbar.classList.toggle("scrolled", window.scrollY > 40);

    // scroll spy
    let current = sections[0];
    for (const sec of sections) {
      if (window.scrollY >= sec.offsetTop - 160) current = sec;
    }
    navLinks.forEach((l) =>
      l.classList.toggle("active", l.getAttribute("href") === `#${current.id}`)
    );
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // smooth anchor offset handled by CSS scroll-behavior + scroll-margin
  sections.forEach((s) => (s.style.scrollMarginTop = "90px"));

  const navToggle = document.getElementById("nav-toggle");
  const navLinksList = document.getElementById("nav-links");

  navToggle.addEventListener("click", () => {
    const open = navLinksList.classList.toggle("open");
    navToggle.classList.toggle("open", open);
    navToggle.setAttribute("aria-expanded", String(open));
  });

  navLinks.forEach((link) =>
    link.addEventListener("click", () => {
      navLinksList.classList.remove("open");
      navToggle.classList.remove("open");
      navToggle.setAttribute("aria-expanded", "false");
    })
  );

  /* ---------------------------------------------------------
     6. Role chip typewriter-style entrance (hero)
     --------------------------------------------------------- */
  const roleChips = document.querySelectorAll(".role-chip");
  if (!prefersReducedMotion) {
    roleChips.forEach((chip, i) => {
      chip.style.opacity = "0";
      chip.style.transform = "translateY(14px)";
      chip.style.transition = `opacity 0.6s ease ${0.4 + i * 0.15}s, transform 0.6s ease ${0.4 + i * 0.15}s, border-color 0.3s, color 0.3s, box-shadow 0.3s`;
      requestAnimationFrame(() => {
        chip.style.opacity = "1";
        chip.style.transform = "";
      });
    });
  }

  /* ---------------------------------------------------------
     7. Mouse parallax on background glows
     --------------------------------------------------------- */
  if (!prefersReducedMotion) {
    let mx = 0, my = 0, tx = 0, ty = 0;
    window.addEventListener("mousemove", (e) => {
      tx = (e.clientX / window.innerWidth - 0.5) * 2;
      ty = (e.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });

    (function parallaxLoop() {
      mx += (tx - mx) * 0.04;
      my += (ty - my) * 0.04;
      document.querySelectorAll(".bg-glow").forEach((g, i) => {
        const depth = i === 0 ? 30 : -25;
        g.style.transform = `translate(${mx * depth}px, ${my * depth}px)`;
      });
      rafId = requestAnimationFrame(parallaxLoop);
    })();
  }

  /* ---------------------------------------------------------
     8. Contact form validation + feedback
     --------------------------------------------------------- */
  const form = document.getElementById("contact-form");
  const status = document.getElementById("form-status");

  // Optional: set a Formspree/EmailJS endpoint here to enable real delivery.
  const FORM_ENDPOINT = ""; // e.g. "https://formspree.io/f/xxxx"

  const validators = {
    "cf-name": (v) => (v.trim().length >= 2 ? "" : "Please enter your name."),
    "cf-email": (v) =>
      /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? "" : "Please enter a valid email address.",
    "cf-subject": (v) => (v.trim().length >= 3 ? "" : "Please enter a subject."),
    "cf-message": (v) => (v.trim().length >= 10 ? "" : "Message should be at least 10 characters.")
  };

  function setError(inputId, msg) {
    const input = document.getElementById(inputId);
    const errEl = document.querySelector(`[data-error="${inputId}"]`);
    input.closest(".form-group").classList.toggle("invalid", !!msg);
    if (errEl) errEl.textContent = msg;
    return !msg;
  }

  Object.keys(validators).forEach((id) => {
    const input = document.getElementById(id);
    input.addEventListener("blur", () => setError(id, validators[id](input.value)));
    input.addEventListener("input", () => {
      if (input.closest(".form-group").classList.contains("invalid")) {
        setError(id, validators[id](input.value));
      }
    });
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    status.className = "form-status";
    status.textContent = "";

    let valid = true;
    for (const id of Object.keys(validators)) {
      if (!setError(id, validators[id](document.getElementById(id).value))) valid = false;
    }
    if (!valid) {
      status.textContent = "Please fix the highlighted fields.";
      status.classList.add("error");
      return;
    }

    const data = {
      name: document.getElementById("cf-name").value.trim(),
      email: document.getElementById("cf-email").value.trim(),
      subject: document.getElementById("cf-subject").value.trim(),
      message: document.getElementById("cf-message").value.trim()
    };

    const btn = form.querySelector('button[type="submit"]');
    btn.disabled = true;
    btn.textContent = "Sending…";

    try {
      if (FORM_ENDPOINT) {
        const res = await fetch(FORM_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(data)
        });
        if (!res.ok) throw new Error("Request failed");
      } else {
        // No endpoint configured — compose a mailto as a graceful fallback
        const body = encodeURIComponent(
          `Name: ${data.name}\nEmail: ${data.email}\nSubject: ${data.subject}\n\n${data.message}`
        );
        window.location.href =
          `mailto:nandhiniboddu123@gmail.com?subject=${encodeURIComponent("Portfolio: " + data.subject)}&body=${body}`;
        await new Promise((r) => setTimeout(r, 600));
      }
      status.textContent = "Message sent — thank you! I'll get back to you soon.";
      status.classList.add("success");
      form.reset();
    } catch (err) {
      status.textContent = "Something went wrong. Please email me directly at nandhiniboddu123@gmail.com";
      status.classList.add("error");
    } finally {
      btn.disabled = false;
      btn.textContent = "Send Message";
    }
  });

  /* ---------------------------------------------------------
     9. Navbar link hover — subtle 3D tilt
     --------------------------------------------------------- */
  navLinks.forEach((link) => {
    link.addEventListener("mousemove", (e) => {
      if (prefersReducedMotion) return;
      const rect = link.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      link.style.transform = `perspective(400px) rotateX(${(-py * 18).toFixed(1)}deg) rotateY(${(px * 18).toFixed(1)}deg) translateZ(10px)`;
    });
    link.addEventListener("mouseleave", () => {
      link.style.transform = "";
    });
  });
})();
