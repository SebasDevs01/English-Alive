/* ==========================================================================
   English Alive — Floating Sales-Hook Diagnostic Modal
   Asks qualifying sales-hook questions before capturing lead & opening WhatsApp
   ========================================================================== */

(function () {
  const WHATSAPP_NUMBER = "573168706057";

  const modalHTML = `
    <button type="button" class="fab-quiz" id="openQuizBtn" aria-label="Abrir diagnóstico rápido de inglés">
      <span class="fab-quiz-dot"></span>
      <span>🎯 Diagnóstico Gratis (1 min)</span>
    </button>

    <div class="quiz-backdrop" id="quizBackdrop" role="dialog" aria-modal="true" aria-labelledby="quizTitle">
      <div class="quiz-modal">
        <button type="button" class="quiz-close" id="closeQuizBtn" aria-label="Cerrar">✕</button>
        <div class="quiz-progress"><div class="quiz-progress-bar" id="quizProgressBar"></div></div>

        <!-- Step 1: Hook - Who & Goal -->
        <div class="quiz-step active" data-quiz-step="1">
          <span class="kicker">Paso 1 de 3 · Análisis rápido</span>
          <h3 id="quizTitle" style="font-size:1.45rem;color:var(--navy);margin-bottom:6px;">¿Por qué quieres aprender o certificar tu inglés hoy?</h3>
          <p style="color:var(--muted);font-size:0.92rem;margin:0;">Elige tu meta principal para recomendarte la ruta exacta:</p>
          <div class="quiz-options">
            <button type="button" class="quiz-option" data-goal="Inglés para mi hijo/a (Niños o Jóvenes)">🧒 Para mi hijo/a: quiero que domine el inglés desde joven</button>
            <button type="button" class="quiz-option" data-goal="Certificación Internacional (B1-B2 / IELTS / TOEFL)">🎓 Certificación Internacional (B1-B2, IELTS, TOEFL, grado o visa)</button>
            <button type="button" class="quiz-option" data-goal="Adultos: Trabajo, Ascenso o Intérprete Bilingüe">💼 Trabajo, ascenso salarial o formación como intérprete bilingüe</button>
            <button type="button" class="quiz-option" data-goal="Adultos: Hablar con fluidez y viajar sin miedo">✈️ Quiero hablar con confianza, entender y viajar sin bloqueos</button>
          </div>
        </div>

        <!-- Step 2: Hook - Pain Point -->
        <div class="quiz-step" data-quiz-step="2">
          <span class="kicker">Paso 2 de 3 · Tu punto de partida</span>
          <h3 style="font-size:1.45rem;color:var(--navy);margin-bottom:6px;">¿Qué es lo que más te ha frenado hasta ahora?</h3>
          <p style="color:var(--muted);font-size:0.92rem;margin:0;">Esto nos ayuda a personalizar tu clase de diagnóstico gratuita:</p>
          <div class="quiz-options">
            <button type="button" class="quiz-option" data-pain="Entiendo algo pero me bloqueo al hablar">🗣️ Entiendo un poco, pero me da miedo o me bloqueo al hablar</button>
            <button type="button" class="quiz-option" data-pain="He probado cursos aburridos sin resultados">📚 He intentado cursos tradicionales y siento que no avanzo</button>
            <button type="button" class="quiz-option" data-pain="Necesito aprobar un examen con fecha límite">⏱️ Tengo una meta o examen con fecha límite y necesito estrategia</button>
            <button type="button" class="quiz-option" data-pain="Busco un método dinámico y acompañamiento real">🧭 Busco horarios flexibles y acompañamiento cercano</button>
          </div>
          <button type="button" class="quiz-back" data-quiz-back="1" style="margin-top:14px;background:none;border:0;color:var(--muted);font-weight:700;cursor:pointer;font-size:0.86rem;padding:4px 0;">← Volver al paso anterior</button>
        </div>

        <!-- Step 3: Lead Capture -->
        <div class="quiz-step" data-quiz-step="3">
          <span class="kicker">Paso 3 de 3 · ¡Perfil listo!</span>
          <h3 style="font-size:1.4rem;color:var(--navy);margin-bottom:6px;">Reclama tu Clase de Diagnóstico + Evaluación GRATIS</h3>
          <p id="quizSummaryText" style="color:var(--emerald);background:var(--emerald-soft);padding:10px 12px;border-radius:10px;font-size:0.86rem;font-weight:700;margin:0 0 16px;"></p>

          <form id="quizFinalForm" class="cro-form" novalidate>
            <div class="field">
              <label for="quizName">Tu nombre completo</label>
              <input id="quizName" name="nombre" required placeholder="Ej: Laura Martínez">
            </div>
            <div class="field">
              <label for="quizPhone">Tu WhatsApp (para enviarte el diagnóstico)</label>
              <input id="quizPhone" name="whatsapp" type="tel" required placeholder="Ej: 316 870 6057">
            </div>
            <div class="field">
              <label for="quizMode">Modalidad que prefieres</label>
              <select id="quizMode" name="modalidad">
                <option value="Virtual en vivo">Virtual en vivo</option>
                <option value="Presencial">Presencial</option>
                <option value="Quiero asesoría para elegir">Quiero asesoría para elegir</option>
              </select>
            </div>
            <button type="submit" class="btn btn-gold btn-lg" style="width:100%;">
              Enviar mi perfil y reclamar bono GRATIS ↗
            </button>
            <p class="form-status" id="quizFormStatus" role="status" aria-live="polite" style="color:var(--crimson);"></p>
          </form>
          <button type="button" class="quiz-back" data-quiz-back="2" style="margin-top:10px;background:none;border:0;color:var(--muted);font-weight:700;cursor:pointer;font-size:0.86rem;padding:4px 0;">← Cambiar respuesta anterior</button>
        </div>
      </div>
    </div>
  `;

  document.body.insertAdjacentHTML("beforeend", modalHTML);

  const openBtn = document.getElementById("openQuizBtn");
  const closeBtn = document.getElementById("closeQuizBtn");
  const backdrop = document.getElementById("quizBackdrop");
  const progressBar = document.getElementById("quizProgressBar");
  const steps = document.querySelectorAll("[data-quiz-step]");
  const summaryEl = document.getElementById("quizSummaryText");
  const finalForm = document.getElementById("quizFinalForm");

  const state = {
    goal: "",
    pain: "",
  };

  function showStep(num) {
    steps.forEach((s) => s.classList.remove("active"));
    const target = document.querySelector(`[data-quiz-step="${num}"]`);
    if (target) target.classList.add("active");
    if (progressBar) progressBar.style.width = `${num * 33.33}%`;
  }

  function openModal() {
    backdrop.classList.add("open");
    showStep(1);
  }

  function closeModal() {
    backdrop.classList.remove("open");
  }

  openBtn?.addEventListener("click", openModal);
  closeBtn?.addEventListener("click", closeModal);
  backdrop?.addEventListener("click", (e) => {
    if (e.target === backdrop) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && backdrop?.classList.contains("open")) {
      closeModal();
    }
  });

  document.querySelectorAll("[data-quiz-back]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetStep = Number(btn.getAttribute("data-quiz-back") || 1);
      showStep(targetStep);
    });
  });

  // Also allow any button with [data-open-quiz] on the page to open this diagnostic modal
  document.querySelectorAll("[data-open-quiz]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      openModal();
    });
  });

  document.querySelectorAll("[data-goal]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.goal = btn.getAttribute("data-goal") || "";
      showStep(2);
    });
  });

  document.querySelectorAll("[data-pain]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.pain = btn.getAttribute("data-pain") || "";
      if (summaryEl) {
        summaryEl.textContent = `Ruta recomendada: ${state.goal} · Enfoque: ${state.pain}`;
      }
      showStep(3);
    });
  });

  finalForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const nombre = document.getElementById("quizName").value.trim();
    const whatsapp = document.getElementById("quizPhone").value.trim();
    const modalidad = document.getElementById("quizMode").value;
    const statusEl = document.getElementById("quizFormStatus");

    if (!nombre || whatsapp.replace(/\D/g, "").length < 7) {
      if (statusEl) {
        statusEl.textContent = "Por favor ingresa tu nombre y un número de WhatsApp válido (mín. 7 dígitos).";
      }
      return;
    }
    if (statusEl) statusEl.textContent = "";

    /* ====================================================================
       META PIXEL EVENTO LEAD (DIAGNÓSTICO FLOTANTE):
       Dispara automáticamente el evento Lead cuando el usuario completa el embudo.
       ==================================================================== */
    if (typeof fbq === "function") {
      fbq("track", "Lead", { content_name: state.goal || "Diagnóstico Quiz" });
    }

    const msg =
      `¡Hola English Alive! 🎯 Completé el *Diagnóstico Rápido* en la web:\n\n` +
      `*Nombre:* ${nombre}\n` +
      `*WhatsApp:* ${whatsapp}\n` +
      `*Meta principal:* ${state.goal}\n` +
      `*Reto actual:* ${state.pain}\n` +
      `*Modalidad:* ${modalidad}\n\n` +
      `Quiero reclamar mi *Clase de Diagnóstico + Evaluación de Nivel GRATIS*.`;

    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`, "_blank", "noopener,noreferrer");
    closeModal();
  });
})();
