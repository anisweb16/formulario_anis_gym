// js/utils/dom.js
// Helpers de UI para mostrar y limpiar errores accesibles en cada campo.

export function showError(input, message) {
  // Primero limpiamos posibles errores anteriores
  clearError(input);

  // Marcamos el campo como inválido
  input.setAttribute("aria-invalid", "true");

  const container = input.closest(".control") || input.parentElement;

  // Creamos el mensaje
  const p = document.createElement("p");
  p.className = "error-msg";
  p.setAttribute("role", "alert");
  p.textContent = message;

  // Vinculamos el mensaje con aria-describedby para accesibilidad
  const baseId = input.id || input.name;
  if (baseId && !input.getAttribute("aria-describedby")) {
    const errId = baseId + "-error";
    p.id = errId;
    input.setAttribute("aria-describedby", errId);
  }

  container.appendChild(p);
}

export function clearError(input) {
  input.removeAttribute("aria-invalid");
  input.removeAttribute("aria-describedby");

  const container = input.closest(".control") || input.parentElement;
  const msg = container.querySelector(".error-msg");
  if (msg) msg.remove();
}
