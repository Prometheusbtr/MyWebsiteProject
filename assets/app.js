// Configura esto cuando tengamos backend (Cloud Run o tu Nginx):
const FORM_ENDPOINT = ""; // p.ej. "https://tu-servicio.run.app/contacto"
const DEBUG_SIMULATED_DELAY_MS = 700;

function $(sel, ctx = document){ return ctx.querySelector(sel); }
function $all(sel, ctx = document){ return Array.from(ctx.querySelectorAll(sel)); }

function setYear(){
  const y = new Date().getFullYear();
  const el = document.getElementById("year");
  if(el) el.textContent = String(y);
}

function validateEmail(email){
  // Suficiente para validación en cliente
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function serializeForm(form){
  const data = new FormData(form);
  return {
    nombre: (data.get("nombre") || "").toString().trim(),
    email: (data.get("email") || "").toString().trim(),
    empresa: (data.get("empresa") || "").toString().trim(),
    mensaje: (data.get("mensaje") || "").toString().trim(),
  };
}

function validatePayload(payload){
  const errors = [];
  if(payload.nombre.length < 2) errors.push("El nombre es demasiado corto.");
  if(!validateEmail(payload.email)) errors.push("El correo no es válido.");
  if(payload.empresa.length < 2) errors.push("La empresa es requerida.");
  if(payload.mensaje.length < 10) errors.push("El mensaje necesita al menos 10 caracteres.");
  return errors;
}

async function submitForm(form){
  const statusEl = form.querySelector(".form-status");
  const payload = serializeForm(form);
  const errors = validatePayload(payload);

  if(errors.length){
    statusEl.textContent = "Revisa: " + errors.join(" ");
    return;
  }

  statusEl.textContent = "Enviando…";

  try{
    if(FORM_ENDPOINT){
      const res = await fetch(FORM_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if(!res.ok) throw new Error("Error HTTP " + res.status);
      statusEl.textContent = "¡Gracias! Te contactaremos pronto.";
      form.reset();
    }else{
      // Simulación local (sin backend aún)
      await new Promise(r => setTimeout(r, DEBUG_SIMULATED_DELAY_MS));
      console.log("[SIMULATED SEND]", payload);
      statusEl.textContent = "¡Gracias! Te contactaremos pronto.";
      form.reset();
    }
  }catch(err){
    console.error(err);
    statusEl.textContent = "Ocurrió un problema. Inténtalo de nuevo.";
  }
}

function bindForms(){
  $all("form.contact-form").forEach(form => {
    form.addEventListener("submit", (ev) => {
      ev.preventDefault();
      submitForm(form);
    });
  });
}

document.addEventListener("DOMContentLoaded", () => {
  setYear();
  bindForms();
});
