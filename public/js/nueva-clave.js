// Página «Crea tu nueva contraseña»: aquí llega el enlace del correo de recuperación.
// La librería de Supabase lee el enlace (lo que va después de «#») y abre una sesión temporal;
// con esa sesión se guarda la nueva contraseña. Todo texto se pinta con textContent.
(function () {
  "use strict";

  const Sesion = window.Sesion;
  const sb = Sesion && Sesion.sb;
  const $ = function (id) {
    return document.getElementById(id);
  };

  const cargando = $("clave-cargando");
  const sinEnlace = $("clave-sin-enlace");
  const formulario = $("form-clave");
  const lista = $("clave-lista");
  const campo = $("clave-nueva");

  // Botón «Mostrar» / «Ocultar».
  document.querySelectorAll(".campo__mostrar").forEach(function (boton) {
    boton.addEventListener("click", function () {
      const mostrar = campo.type === "password";
      campo.type = mostrar ? "text" : "password";
      boton.textContent = mostrar ? "Ocultar" : "Mostrar";
      boton.setAttribute("aria-pressed", String(mostrar));
    });
  });

  function errorCampo(texto) {
    $("clave-nueva-error").textContent = texto;
    if (texto) campo.setAttribute("aria-invalid", "true");
    else campo.removeAttribute("aria-invalid");
  }

  formulario.addEventListener("submit", async function (evento) {
    evento.preventDefault();
    const clave = campo.value;
    const errorGeneral = $("clave-error");
    errorGeneral.hidden = true;

    if (!clave) return errorCampo("Este dato es obligatorio."), campo.focus();
    if (clave.length < 8) return errorCampo("La contraseña debe tener al menos 8 caracteres."), campo.focus();
    errorCampo("");

    // Evita el doble clic mientras se guarda.
    const boton = formulario.querySelector('button[type="submit"]');
    boton.disabled = true;
    boton.textContent = "Guardando…";
    const { error } = await sb.auth.updateUser({ password: clave });
    boton.disabled = false;
    boton.textContent = "Guardar contraseña";

    if (error) {
      errorGeneral.textContent = Sesion.traducirError(error);
      errorGeneral.hidden = false;
      return;
    }
    // Se cierra la sesión temporal del enlace: el cliente ingresa de nuevo con su contraseña.
    await sb.auth.signOut();
    formulario.hidden = true;
    lista.hidden = false;
  });

  async function iniciar() {
    if (!sb) {
      cargando.textContent = "Parece que no tienes internet. Revisa tu conexión e inténtalo de nuevo.";
      return;
    }
    const usuario = await Sesion.usuario();
    cargando.hidden = true;
    if (usuario && !Sesion.enlace.error) {
      formulario.hidden = false;
      campo.focus();
    } else {
      sinEnlace.hidden = false;
    }
  }

  iniciar();
})();
