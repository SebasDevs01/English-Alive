/* ==========================================================================
   English Alive — Core Interactivity, Auto-Rotating Banner, WhatsApp Pre-Form,
   Plan Selector, FAQ Accordion, Countdown & Meta Pixel Lead
   ========================================================================== */

(function () {
  const WHATSAPP_NUMBER = "573168706057"; // Número principal English Alive (Colombia)

  // UTM capture para atribución Meta Ads
  function getUTM() {
    const p = new URLSearchParams(window.location.search);
    const parts = [];
    if (p.get("utm_campaign")) parts.push(`*Campaña:* ${p.get("utm_campaign")}`);
    if (p.get("utm_content"))  parts.push(`*Anuncio:* ${p.get("utm_content")}`);
    if (p.get("utm_source"))   parts.push(`*Fuente:* ${p.get("utm_source")}`);
    return parts.length ? "\n" + parts.join("\n") : "";
  }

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

  // 2. Auto-Rotating Course Visual Banner (5s interval + pause on hover + arrows/dots)
  const bannerTabs = Array.from(document.querySelectorAll("[data-banner-tab]"));
  const bannerSlides = Array.from(document.querySelectorAll("[data-banner-slide]"));
  const bannerDots = Array.from(document.querySelectorAll("[data-banner-dot]"));
  const bannerStage = document.querySelector(".course-banner-stage");
  const prevBtn = document.getElementById("bannerPrev");
  const nextBtn = document.getElementById("bannerNext");

  if (bannerTabs.length && bannerSlides.length) {
    let currentIndex = 0;
    let autoPlayTimer = null;

    function activateSlide(index) {
      currentIndex = (index + bannerSlides.length) % bannerSlides.length;
      const target = bannerTabs[currentIndex].getAttribute("data-banner-tab");

      bannerTabs.forEach((t) => t.classList.remove("active"));
      bannerSlides.forEach((s) => s.classList.remove("active"));
      bannerDots.forEach((d) => d.classList.remove("active"));

      bannerTabs[currentIndex].classList.add("active");
      const activeSlide = document.querySelector(`[data-banner-slide="${target}"]`);
      if (activeSlide) activeSlide.classList.add("active");
      if (bannerDots[currentIndex]) bannerDots[currentIndex].classList.add("active");
    }

    function startAutoPlay() {
      stopAutoPlay();
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.hidden) return;
      autoPlayTimer = setInterval(() => {
        activateSlide(currentIndex + 1);
      }, 5000);
    }

    function stopAutoPlay() {
      if (autoPlayTimer) {
        clearInterval(autoPlayTimer);
        autoPlayTimer = null;
      }
    }

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stopAutoPlay();
      else startAutoPlay();
    });

    bannerTabs.forEach((tab, idx) => {
      tab.addEventListener("click", () => {
        activateSlide(idx);
        startAutoPlay();
      });
    });

    bannerDots.forEach((dot, idx) => {
      dot.addEventListener("click", () => {
        activateSlide(idx);
        startAutoPlay();
      });
    });

    prevBtn?.addEventListener("click", () => {
      activateSlide(currentIndex - 1);
      startAutoPlay();
    });

    nextBtn?.addEventListener("click", () => {
      activateSlide(currentIndex + 1);
      startAutoPlay();
    });

    bannerStage?.addEventListener("mouseenter", stopAutoPlay);
    bannerStage?.addEventListener("mouseleave", startAutoPlay);

    startAutoPlay();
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

  // 4. Urgency Countdown Timer (persists across page navigation in session)
  const timerEl = document.getElementById("urgencyCountdown");
  if (timerEl) {
    const STORAGE_KEY = "ea_urgency_end";
    const DURATION_MS = (14 * 60 + 47) * 1000;
    let endAt = 0;
    try {
      endAt = Number(sessionStorage.getItem(STORAGE_KEY) || 0);
      if (!endAt || endAt <= Date.now()) {
        endAt = Date.now() + DURATION_MS;
        sessionStorage.setItem(STORAGE_KEY, String(endAt));
      }
    } catch (_) {
      endAt = Date.now() + DURATION_MS;
    }

    let countdownTimer = null;
    const tick = () => {
      const remaining = Math.max(0, Math.floor((endAt - Date.now()) / 1000));
      const mins = String(Math.floor(remaining / 60)).padStart(2, "0");
      const secs = String(remaining % 60).padStart(2, "0");
      timerEl.textContent = `${mins}:${secs}`;
      if (remaining === 0 && countdownTimer) {
        clearInterval(countdownTimer);
        countdownTimer = null;
      }
    };
    tick();
    countdownTimer = setInterval(tick, 1000);
  }

  function isValidPhone(raw) {
    return raw.replace(/\D/g, "").length >= 7;
  }

  function getFieldValue(container, selector) {
    const el = container.querySelector(selector);
    if (
      el instanceof HTMLInputElement ||
      el instanceof HTMLSelectElement ||
      el instanceof HTMLTextAreaElement
    ) {
      return el.value.trim();
    }
    return "";
  }

  function trackLeadEvent(contentName) {
    const fbqFn = window["fbq"];
    if (typeof fbqFn === "function") {
      fbqFn("track", "Lead", { content_name: contentName });
    }
  }

  // 5. WhatsApp Floating Quick-Form Popover (asks basic data before opening WhatsApp)
  const waTooltip = document.getElementById("waTooltip");
  if (waTooltip) {
    setTimeout(() => {
      waTooltip.classList.add("visible");
    }, 4000);
  }

  const waFabBtn = document.getElementById("waFabBtn");
  const waPopover = document.getElementById("waPopover");
  const waPopoverClose = document.getElementById("waPopoverClose");
  const waQuickForm = document.getElementById("waQuickForm");

  function toggleWaPopover(forceOpen) {
    if (!waPopover) return;
    const shouldOpen = typeof forceOpen === "boolean" ? forceOpen : !waPopover.classList.contains("open");
    waPopover.classList.toggle("open", shouldOpen);
    if (shouldOpen && waTooltip) waTooltip.classList.remove("visible");
    if (shouldOpen) {
      const nameInput = waPopover.querySelector('input[name="nombre"]');
      if (nameInput instanceof HTMLElement) nameInput.focus();
    }
  }

  waFabBtn?.addEventListener("click", () => toggleWaPopover());
  waTooltip?.addEventListener("click", () => toggleWaPopover(true));
  waPopoverClose?.addEventListener("click", () => toggleWaPopover(false));

  document.querySelectorAll("[data-open-wa]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      toggleWaPopover(true);
    });
  });

  document.addEventListener("click", (e) => {
    if (!waPopover?.classList.contains("open")) return;
    const target = e.target instanceof Element ? e.target : null;
    if (!target) return;
    if (
      !waPopover.contains(target) &&
      !waFabBtn?.contains(target) &&
      !waTooltip?.contains(target) &&
      !target.closest("[data-open-wa]")
    ) {
      toggleWaPopover(false);
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      toggleWaPopover(false);
      mobileDrawer?.classList.remove("open");
    }
  });

  waQuickForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const nombre = getFieldValue(waQuickForm, '[name="nombre"]');
    const whatsapp = getFieldValue(waQuickForm, '[name="whatsapp"], [name="telefono"]');
    const programa = getFieldValue(waQuickForm, '[name="programa"]') || "Diagnóstico General";
    const modalidad = getFieldValue(waQuickForm, '[name="modalidad"]') || "Por definir";
    const statusEl = waQuickForm.querySelector(".form-status");

    if (!nombre || !isValidPhone(whatsapp)) {
      if (statusEl instanceof HTMLElement) {
        statusEl.style.color = "var(--crimson)";
        statusEl.textContent = "Ingresa tu nombre y un WhatsApp válido (mín. 7 dígitos).";
      }
      return;
    }

    trackLeadEvent(`WhatsApp QuickForm - ${programa}`);

    const msg =
      `¡Hola English Alive! 👋 Quiero pedir mi *Clase de Diagnóstico + Evaluación GRATIS*:\n\n` +
      `*Nombre:* ${nombre}\n` +
      `*WhatsApp:* ${whatsapp}\n` +
      `*Programa:* ${programa}\n` +
      `*Modalidad:* ${modalidad}${getUTM()}`;

    if (statusEl instanceof HTMLElement) {
      statusEl.style.color = "var(--emerald)";
      statusEl.textContent = "¡Listo! Abriendo WhatsApp...";
    }

    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`, "_blank", "noopener,noreferrer");
    setTimeout(() => toggleWaPopover(false), 600);
  });

  // 6. Modality Toggle in Plans + Direct Plan Pre-Selection Buttons
  let selectedPlanModality = "Presencial (Bucaramanga)";
  const modalityButtons = document.querySelectorAll("[data-modality-choice]");
  if (modalityButtons.length > 0) {
    modalityButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const choice = btn.getAttribute("data-modality-choice") || "Presencial (Bucaramanga)";
        selectedPlanModality = choice;
        modalityButtons.forEach((b) => b.classList.toggle("active", b === btn));
        const isVirtual = choice.toLowerCase().includes("virtual");
        document.querySelectorAll("[data-plan-meta-presencial]").forEach((metaEl) => {
          const nextText = isVirtual
            ? metaEl.getAttribute("data-plan-meta-virtual")
            : metaEl.getAttribute("data-plan-meta-presencial");
          if (nextText) metaEl.textContent = nextText;
        });
      });
    });
  }

  document.querySelectorAll("[data-select-plan]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const planValue = btn.getAttribute("data-select-plan");
      const programSelect = document.querySelector('#contacto select[name="programa"], #registro select[name="programa"]');
      if (programSelect instanceof HTMLSelectElement && planValue) {
        const match = Array.from(programSelect.options).find((opt) => opt.value === planValue || opt.text === planValue);
        if (match) programSelect.value = match.value;
      }
      const modalitySelect = document.querySelector('#contacto select[name="modalidad"], #registro select[name="modalidad"]');
      if (modalitySelect instanceof HTMLSelectElement && modalityButtons.length > 0) {
        const isVirtual = selectedPlanModality.toLowerCase().includes("virtual");
        const matchMod = Array.from(modalitySelect.options).find((opt) =>
          isVirtual ? opt.value.toLowerCase().includes("virtual") : opt.value.toLowerCase().includes("presencial")
        );
        if (matchMod) modalitySelect.value = matchMod.value;
      }
    });
  });

  // 7. High-Conversion Lead Form Submit -> Meta Pixel Lead Event + WhatsApp Redirect
  const leadForms = document.querySelectorAll(".cro-form");
  leadForms.forEach((form) => {
    if (form.id === "waQuickForm" || form.id === "quizFinalForm") return;
    form.addEventListener("submit", (e) => {
      e.preventDefault();

      const nombre = getFieldValue(form, '[name="nombre"]');
      const whatsapp = getFieldValue(form, '[name="whatsapp"]');
      const programa = getFieldValue(form, '[name="programa"]') || "Inglés General";
      const modalidad = getFieldValue(form, '[name="modalidad"]') || "Por definir";
      const objetivo = getFieldValue(form, '[name="objetivo"]') || "Recibir diagnóstico gratuito";
      const statusEl = form.querySelector(".form-status");

      if (!nombre || !isValidPhone(whatsapp)) {
        if (statusEl instanceof HTMLElement) {
          statusEl.style.color = "var(--crimson)";
          statusEl.textContent = "Por favor ingresa tu nombre y un WhatsApp válido (mín. 7 dígitos).";
        }
        return;
      }

      /* ====================================================================
         META PIXEL EVENTO LEAD:
         Dispara automáticamente el evento Lead cuando se envía el formulario.
         ==================================================================== */
      trackLeadEvent(programa);

      const text =
        `¡Hola English Alive! 👋 Quiero reclamar mi *Clase de Diagnóstico + Evaluación de Nivel GRATIS*.\n\n` +
        `*Nombre:* ${nombre}\n` +
        `*WhatsApp:* ${whatsapp}\n` +
        `*Programa de interés:* ${programa}\n` +
        `*Modalidad preferida:* ${modalidad}\n` +
        `*Objetivo / Meta:* ${objetivo}${getUTM()}`;

      const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;

      if (statusEl instanceof HTMLElement) {
        statusEl.style.color = "var(--emerald)";
        statusEl.textContent = "¡Listo! Abriendo WhatsApp con tu diagnóstico...";
      }

      window.open(waUrl, "_blank", "noopener,noreferrer");
    });
  });
})();
