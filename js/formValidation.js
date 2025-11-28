// js/formValidation.js
// Validación completa ANIS GYM





import { rules } from "./validation/rules.js";
import { messages } from "./validation/messages.js";
import { showError, clearError } from "./utils/dom.js";

const FORM_ID = "form-inscripcion";

/* ------------------------ Mensajes nativos HTML5 ------------------------ */
function getNativeMessage(input) {
  const v = input.validity;

  if (v.valueMissing) return "Este campo es obligatorio.";

  if (v.typeMismatch) {
    if (input.type === "email") return "Correo electrónico no válido.";
    if (input.type === "url") return "URL no válida.";
    return "Formato inválido.";
  }

  if (v.patternMismatch) {
    return input.title || "Formato inválido.";
  }

  if (v.rangeUnderflow) return `El valor debe ser ≥ ${input.min}.`;
  if (v.rangeOverflow) return `El valor debe ser ≤ ${input.max}.`;

  if (v.tooShort) return `Debe tener al menos ${input.minLength} caracteres.`;
  if (v.tooLong) return `Debe tener como máximo ${input.maxLength} caracteres.`;

  if (v.stepMismatch) {
    if (input.step && input.step !== "any") {
      return `Usa incrementos de ${input.step}.`;
    }
    return "Valor no válido.";
  }

  return "";
}

/* ------------------------ Validación de campo ------------------------ */
function validateField(input, { paint = true } = {}) {
  const name = input.name;
  const val = input.value;

  // Checkboxes/radios → solo validación nativa
  if (input.type === "checkbox" || input.type === "radio") {
    input.setCustomValidity("");
    if (!input.checkValidity()) {
      if (paint) showError(input, getNativeMessage(input));
      return false;
    }
    if (paint) clearError(input);
    return true;
  }

  input.setCustomValidity("");

  // Validación nativa HTML5
  if (!input.checkValidity()) {
    if (paint) {
      const msg = getNativeMessage(input) || "Valor inválido.";
      showError(input, msg);
    }
    return false;
  }

  // Validación JS personalizada
  const rule = rules[name];
  if (rule && !rule(val)) {
    if (paint) {
      const msg = messages[name] || "Valor inválido.";
      showError(input, msg);
    }
    return false;
  }

  if (paint) clearError(input);
  return true;
}

/* ------------------------ Condiciones Médicas ------------------------ */
function wireCondicionesMedicas(form) {
  const group = form.querySelector('[role="group"][aria-label="Condiciones médicas"]');
  const container = form.querySelector("#condiciones-container");

  if (!group || !container) {
    return ({ silent = false } = {}) => true;
  }

  const checkboxes = Array.from(group.querySelectorAll('input[name="condiciones[]"]'));
  const none = checkboxes.find(c => c.value === "ninguna");
  const others = checkboxes.filter(c => c !== none);

  // Cuando marco "Ninguna"
  function toggleFromNone() {
    if (none.checked) {
      others.forEach(cb => {
        cb.checked = false;
        cb.disabled = true;
        cb.closest("label")?.classList.add("is-disabled");
      });
    } else {
      others.forEach(cb => {
        cb.disabled = false;
        cb.closest("label")?.classList.remove("is-disabled");
      });
    }
  }

  // Cuando marco otra condición
  function toggleFromOthers() {
    const anyOther = others.some(cb => cb.checked);

    if (anyOther) {
      none.checked = false;          // 🔥 Correction IMPORTANTE
      none.disabled = true;
      none.closest("label")?.classList.add("is-disabled");
    } else {
      none.disabled = false;
      none.closest("label")?.classList.remove("is-disabled");
    }
  }

  // Listeners
  none?.addEventListener("change", toggleFromNone);
  others.forEach(cb => cb.addEventListener("change", toggleFromOthers));

  toggleFromNone();
  toggleFromOthers();

  // RESET
  form.addEventListener("reset", () => {
    setTimeout(() => {
      checkboxes.forEach(cb => {
        cb.checked = false;
        cb.disabled = false;
        cb.closest("label")?.classList.remove("is-disabled");
      });
      clearErrorGroup(container);
    }, 0);
  });

  // Validación del grupo
  function validateCond({ silent = false } = {}) {
    const ok = checkboxes.some(cb => cb.checked);

    if (!ok) {
      if (!silent) {
        showErrorGroup(container, "Selecciona al menos una opción (o marca 'Ninguna').");
      }
      return false;
    }

    clearErrorGroup(container);
    return true;
  }

  return validateCond;
}

/* ---- Helpers de error del grupo ---- */
function showErrorGroup(container, message) {
  let p = container.querySelector(".error-msg-group");
  if (!p) {
    p = document.createElement("p");
    p.className = "error-msg error-msg-group";
    p.setAttribute("role", "alert");
    container.appendChild(p);
  }
  p.textContent = message;
}

function clearErrorGroup(container) {
  const p = container.querySelector(".error-msg-group");
  if (p) p.remove();
}

/* ------------------------ Validación global ------------------------ */
function isFormValid(form, validateCondSilent) {

  // ONLY required fields (★)
  const requiredFields = form.querySelectorAll("[required]");

  for (const el of requiredFields) {
    if (!validateField(el, { paint: false })) {
      return false;     // si un campo obligatorio falla → FALSE
    }
  }

  if (
    validateCondSilent &&
    !validateCondSilent({ silent: true })
  ) {
    return false;
  }

  return true;
}

/* ------------------------ Gate Botón Enviar ------------------------ */
function wireSubmitGate(form, validateCond) {
  const submitBtn = form.querySelector('button[type="submit"]');
  const tos = form.querySelector('input[name="tos"]');

  function update() {
    const allValid = isFormValid(form, validateCond);
    const consentsOK = tos ? tos.checked : true;

    const allow = allValid && consentsOK;

    submitBtn.disabled = !allow;
    submitBtn.setAttribute("aria-disabled", String(!allow));
  }

  form.addEventListener("input", update, true);
  form.addEventListener("change", update, true);
  form.addEventListener("reset", () => setTimeout(update, 0));

  update();
}

/* ------------------------ UI y Submit ------------------------ */
function wireValidationUI(form, validateCond) {
  const fields = form.querySelectorAll("input, select, textarea");

  fields.forEach(el => {
    el.addEventListener("blur", () => validateField(el, { paint: true }));
    el.addEventListener("input", () => validateField(el, { paint: true }));
    el.addEventListener("change", () => validateField(el, { paint: true }));
  });

  form.addEventListener("submit", e => {
    const invalids = [];
    fields.forEach(el => {
      if (!validateField(el, { paint: true })) invalids.push(el);
    });

    const okCond = validateCond({ silent: false });

    if (invalids.length || !okCond) {
      e.preventDefault();
      (invalids[0] || form.querySelector("#condiciones-container"))?.focus?.();
    }
  });
}

/* ------------------------ Reset Limpio ------------------------ */
function wireResetCleanup(form) {
  form.addEventListener("reset", () => {
    setTimeout(() => {
      form.querySelectorAll(".error-msg").forEach(n => n.remove());
      form.querySelectorAll("[aria-invalid]").forEach(el => el.removeAttribute("aria-invalid"));
      form.querySelectorAll("[aria-describedby]").forEach(el => el.removeAttribute("aria-describedby"));
    }, 0);
  });
}

/* ------------------------ Inicialización ------------------------ */
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById(FORM_ID);
  if (!form) return;

  const validateCond = wireCondicionesMedicas(form);

  wireSubmitGate(form, validateCond);
  wireValidationUI(form, validateCond);
  wireResetCleanup(form);
});
