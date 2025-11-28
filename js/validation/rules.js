// js/validation/rules.js

export const rules = {
  nombre: (v) => v.trim().length >= 2,

  apellidos: (v) => v.trim().length >= 2,

  email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),

  telefono: (v) => /^[0-9\s+()\-]{9,20}$/.test(v),

  cp: (v) => /^[0-9]{5}$/.test(v),

  dni: (v) => /^[A-Za-z0-9]{5,15}$/.test(v),

  iban_ultimos: (v) => /^[0-9]{4}$/.test(v),

  fecha_nacimiento: (v) => {
    const d = new Date(v);
    if (Number.isNaN(d.getTime())) return false;

    const hoy = new Date();
    let edad = hoy.getFullYear() - d.getFullYear();
    const m = hoy.getMonth() - d.getMonth();
    if (m < 0 || (m === 0 && hoy.getDate() < d.getDate())) edad--;

    return edad >= 16 && edad < 120;
  },

  altura: (v) => {
    const n = Number(v);
    return n >= 120 && n <= 230;
  },

  peso: (v) => {
    const n = Number(v);
    return n >= 35 && n <= 250;
  },

  objetivos: (v) => {
    const words = v
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-zA-Z0-9\s]/g, " ")
      .trim()
      .split(/\s+/)
      .filter(w => w.length >= 3);

    return words.length >= 3;
  }
};
