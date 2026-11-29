/* ==========================================================================
   English Alive — Core Interactivity, Banner, FAQ, Countdown & Meta Pixel
   ========================================================================== */

(function () {
  const WHATSAPP_NUMBER = "573168706057"; // Número principal English Alive (Colombia)

  // 1. Mobile Navigation Drawer
  const menuToggle = document.getElementById("menuToggle");
  const mobileDrawer = document.getElementById("mobileDrawer");
  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener("click", () => {
      mobileDrawer.classList.toggle("open");
    });
    mobileDrawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => mobileDrawer.classList.remove("open"));
    });
  }

  // 2. Interactive Course Visual Banner Tabs
  const bannerTabs = document.querySelectorAll("[data-banner-tab]");
  const bannerSlides = document.querySelectorAll("[data-banner-slide]");
  if (bannerTabs.length && bannerSlides.length) {
    bannerTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const target = tab.getAttribute("data-banner-tab");
        bannerTabs.forEach((t) => t.classList.remove("active"));
        bannerSlides.forEach((s) => s.classList.remove("active"));
        tab.classList.add("active");
        const activeSlide = document.querySelector(`[data-banner-slide="${target}"]`);
        if (activeSlide) activeSlide.classList.add("active");
      });
    });
  }

  // 3. FAQ Anti-Objection Accordion
  const faqItems = document.querySelectorAll(".faq-item");
  faqItems.forEach((item) => {
    const btn = item.querySelector(".faq-question");
    if (!btn) return;
    btn.addEventListener("click", () => {
      const isOpen = item.classList.contains("open");
      faqItems.forEach((i) => i.classList.remove("open"));
      if (!isOpen) item.classList.add("open");
    });
  });

  // 4. Urgency Countdown Timer (resets cleanly per session for real-time urgency)
  const timerEl = document.getElementById("urgencyCountdown");
  if (timerEl) {
    let remaining = 14 * 60 + 47; // 14m 47s
    const tick = () => {
      const mins = String(Math.floor(remaining / 60)).padStart(2, "0");
      const secs = String(remaining % 60).padStart(2, "0");
      timerEl.textContent = `${mins}:${secs}`;
      if (remaining > 0) remaining -= 1;
    };
    tick();
    setInterval(tick, 1000);
  }

  // 5. WhatsApp Floating Hook Tooltip (appears after 4 seconds)
  const waTooltip = document.getElementById("waTooltip");
  if (waTooltip) {
    setTimeout(() => {
      waTooltip.classList.add("visible");
    }, 4000);
  }

  // 6. High-Conversion Lead Form Submit -> Meta Pixel Lead Event + WhatsApp Redirect
  const leadForms = document.querySelectorAll(".cro-form");
  leadForms.forEach((form) => {
    form.addEventListener("submit", (e) => {
      e.preventDefault();

      const nombre = form.querySelector('[name="nombre"]')?.value.trim() || "";
      const whatsapp = form.querySelector('[name="whatsapp"]')?.value.trim() || "";
      const programa = form.querySelector('[name="programa"]')?.value.trim() || "Inglés General";
      const modalidad = form.querySelector('[name="modalidad"]')?.value.trim() || "Por definir";
      const objetivo = form.querySelector('[name="objetivo"]')?.value.trim() || "Recibir diagnóstico gratuito";
      const statusEl = form.querySelector(".form-status");

      if (!nombre || !whatsapp) {
        if (statusEl) statusEl.textContent = "Por favor ingresa tu nombre y número de WhatsApp.";
        return;
      }

      /* ====================================================================
         META PIXEL EVENTO LEAD:
         Descomenta la siguiente línea cuando pegues tu Meta Pixel ID en <head>:
         if (typeof fbq === 'function') { fbq('track', 'Lead', { content_name: programa }); }
         ==================================================================== */
      if (typeof fbq === "function") {
        fbq("track", "Lead", { content_name: programa });
      }

      const text =
        `¡Hola English Alive! 👋 Quiero reclamar mi *Clase de Diagnóstico + Evaluación de Nivel GRATIS*.\n\n` +
        `*Nombre:* ${nombre}\n` +
        `*WhatsApp:* ${whatsapp}\n` +
        `*Programa de interés:* ${programa}\n` +
        `*Modalidad preferida:* ${modalidad}\n` +
        `*Objetivo / Meta:* ${objetivo}`;

      const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;

      if (statusEl) {
        statusEl.textContent = "¡Listo! Abriendo WhatsApp con tu diagnóstico...";
      }

      window.open(waUrl, "_blank", "noopener,noreferrer");
    });
  });
})();
