// Página «Ingresar»: iniciar sesión, crear cuenta y recuperar contraseña.
// Usa window.Sesion (public/js/sesion.js). Los textos son los aprobados en docs/fase-2-textos.md.
// Todo texto se pinta con textContent (nunca innerHTML): regla de seguridad del proyecto.
(function () {
  "use strict";

  const Sesion = window.Sesion;
  const sb = Sesion && Sesion.sb;

  // Adónde va el cliente después de ingresar. Cuando exista mi-cuenta.html (paso 5), cambiar
  // a "/mi-cuenta" para que siga con el pago del pedido que dejó en el carrito.
  const DESTINO = "/#catalogo";

  const VALIDACION = {
    vacio: "Este dato es obligatorio.",
    nombre: "Escribe tu nombre completo.",
    correo: "Escribe un correo válido, por ejemplo nombre@correo.com.",
    celular: "Escribe un celular colombiano de 10 dígitos que empiece por 3.",
    clave: "La contraseña debe tener al menos 8 caracteres.",
    acepto: "Debes aceptar la política de privacidad para crear tu cuenta.",
  };

  const $ = function (id) {
    return document.getElementById(id);
  };

  const mensajeGeneral = $("acceso-mensaje");
  const bloqueYa = $("ya-ingresaste");
  const bloqueFormularios = $("acceso-formularios");
  const panelRecuperar = $("panel-recuperar");
  const pestanas = {
    ingresar: { boton: $("pestana-ingresar"), panel: $("panel-ingresar") },
    crear: { boton: $("pestana-crear"), panel: $("panel-crear") },
  };

  // ---------- Utilidades ----------

  function mostrarMensaje(elemento, texto, tipo) {
    elemento.textContent = texto;
    if (tipo) elemento.className = "mensaje mensaje--" + tipo;
    elemento.hidden = !texto;
  }

  // Normaliza: quita espacios de más y deja el correo en minúsculas.
  function limpiarTexto(valor) {
    return valor.replace(/\s+/g, " ").trim();
  }
  function limpiarCorreo(valor) {
    return valor.trim().toLowerCase();
  }
  // Quita espacios, guiones y paréntesis, y el indicativo de Colombia (+57) si el navegador
  // lo autocompletó: «+57 300 123 4567» queda «3001234567».
  function limpiarCelular(valor) {
    const digitos = valor.replace(/[\s\-().]/g, "");
    return digitos.replace(/^\+?57(?=3[0-9]{9}$)/, "");
  }

  const esCorreo = function (v) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
  };
  const esCelular = function (v) {
    return /^3[0-9]{9}$/.test(v);
  };

  // Marca o limpia el error de un campo (texto rojo debajo + aria-invalid para lectores).
  function errorCampo(input, texto) {
    const destino = $(input.id + "-error");
    if (destino) destino.textContent = texto || "";
    if (texto) input.setAttribute("aria-invalid", "true");
    else input.removeAttribute("aria-invalid");
    return !texto;
  }

  // Evita el doble clic: desactiva el botón y cambia su texto mientras se procesa.
  function ocupado(formulario, textoMientras) {
    const boton = formulario.querySelector('button[type="submit"]');
    const original = boton.textContent;
    boton.disabled = true;
    boton.textContent = textoMientras;
    return function liberar() {
      boton.disabled = false;
      boton.textContent = original;
    };
  }

  // Pone el foco en el primer campo con error, para que el cliente vea qué corregir.
  function enfocarPrimerError(formulario) {
    const conError = formulario.querySelector('[aria-invalid="true"]');
    if (conError) conError.focus();
  }

  // ---------- Pestañas y vistas ----------

  function verPestana(nombre, conFoco) {
    panelRecuperar.hidden = true;
    bloqueFormularios.hidden = false;
    Object.keys(pestanas).forEach(function (clave) {
      const activa = clave === nombre;
      pestanas[clave].boton.setAttribute("aria-selected", String(activa));
      pestanas[clave].boton.tabIndex = activa ? 0 : -1;
      pestanas[clave].panel.hidden = !activa;
    });
    if (conFoco) pestanas[nombre].boton.focus();
  }

  function verRecuperar() {
    bloqueFormularios.hidden = true;
    panelRecuperar.hidden = false;
    // Si ya escribió su correo al intentar ingresar, se lo dejamos puesto.
    const correo = $("ingresar-correo").value;
    if (correo && !$("recuperar-correo").value) $("recuperar-correo").value = correo;
    $("recuperar-correo").focus();
  }

  // La dirección decide la vista: /ingresar#crear o /ingresar#recuperar.
  function vistaSegunDireccion() {
    const hash = window.location.hash;
    if (hash === "#crear") verPestana("crear");
    else if (hash === "#recuperar") verRecuperar();
    else verPestana("ingresar");
  }

  Object.keys(pestanas).forEach(function (clave) {
    pestanas[clave].boton.addEventListener("click", function () {
      history.replaceState(null, "", clave === "crear" ? "#crear" : "#ingresar");
      verPestana(clave);
    });
  });

  // Flechas izquierda y derecha para moverse entre pestañas (forma estándar de accesibilidad).
  document.querySelector('[role="tablist"]').addEventListener("keydown", function (evento) {
    if (evento.key !== "ArrowLeft" && evento.key !== "ArrowRight") return;
    const actual = pestanas.ingresar.boton.getAttribute("aria-selected") === "true" ? "ingresar" : "crear";
    const otra = actual === "ingresar" ? "crear" : "ingresar";
    history.replaceState(null, "", "#" + otra);
    verPestana(otra, true);
  });

  window.addEventListener("hashchange", vistaSegunDireccion);

  // Botones «Mostrar» / «Ocultar» de las contraseñas.
  document.querySelectorAll(".campo__mostrar").forEach(function (boton) {
    boton.addEventListener("click", function () {
      const campo = $(boton.getAttribute("aria-controls"));
      const mostrar = campo.type === "password";
      campo.type = mostrar ? "text" : "password";
      boton.textContent = mostrar ? "Ocultar" : "Mostrar";
      boton.setAttribute("aria-pressed", String(mostrar));
    });
  });

  // ---------- Ingresar ----------

  const formIngresar = $("form-ingresar");
  formIngresar.addEventListener("submit", async function (evento) {
    evento.preventDefault();
    const correoInput = $("ingresar-correo");
    const claveInput = $("ingresar-clave");
    const correo = limpiarCorreo(correoInput.value);
    const clave = claveInput.value;

    mostrarMensaje($("ingresar-error"), "");
    $("ingresar-sin-confirmar").hidden = true;

    let valido = errorCampo(correoInput, !correo ? VALIDACION.vacio : !esCorreo(correo) ? VALIDACION.correo : "");
    valido = errorCampo(claveInput, !clave ? VALIDACION.vacio : "") && valido;
    if (!valido) return enfocarPrimerError(formIngresar);

    const liberar = ocupado(formIngresar, "Ingresando…");
    const { error } = await sb.auth.signInWithPassword({ email: correo, password: clave });
    liberar();

    if (!error) {
      window.location.assign(DESTINO);
      return;
    }
    if (error.code === "email_not_confirmed") {
      $("ingresar-sin-confirmar-correo").textContent = correo;
      $("reenviar-resultado").textContent = "";
      $("ingresar-sin-confirmar").hidden = false;
      return;
    }
    mostrarMensaje($("ingresar-error"), Sesion.traducirError(error));
  });

  // Reenviar el correo de activación.
  $("reenviar-enlace").addEventListener("click", async function () {
    const boton = this;
    const correo = $("ingresar-sin-confirmar-correo").textContent;
    boton.disabled = true;
    const { error } = await sb.auth.resend({
      type: "signup",
      email: correo,
      options: { emailRedirectTo: window.location.origin + "/ingresar" },
    });
    boton.disabled = false;
    $("reenviar-resultado").textContent = error
      ? Sesion.traducirError(error)
      : "Listo. Revisa tu correo, también la carpeta de correo no deseado.";
  });

  // ---------- Crear cuenta ----------

  const formCrear = $("form-crear");
  formCrear.addEventListener("submit", async function (evento) {
    evento.preventDefault();
    const nombreInput = $("crear-nombre");
    const celularInput = $("crear-celular");
    const correoInput = $("crear-correo");
    const claveInput = $("crear-clave");
    const aceptoInput = $("crear-acepto");

    const nombre = limpiarTexto(nombreInput.value);
    const celular = limpiarCelular(celularInput.value);
    const correo = limpiarCorreo(correoInput.value);
    const clave = claveInput.value;

    mostrarMensaje($("crear-error"), "");

    // Nombre completo: al menos nombre y apellido (dos palabras).
    let valido = errorCampo(nombreInput, !nombre ? VALIDACION.vacio : nombre.split(" ").length < 2 ? VALIDACION.nombre : "");
    valido = errorCampo(celularInput, !celular ? VALIDACION.vacio : !esCelular(celular) ? VALIDACION.celular : "") && valido;
    valido = errorCampo(correoInput, !correo ? VALIDACION.vacio : !esCorreo(correo) ? VALIDACION.correo : "") && valido;
    valido = errorCampo(claveInput, !clave ? VALIDACION.vacio : clave.length < 8 ? VALIDACION.clave : "") && valido;
    valido = errorCampo(aceptoInput, aceptoInput.checked ? "" : VALIDACION.acepto) && valido;
    if (!valido) return enfocarPrimerError(formCrear);

    const liberar = ocupado(formCrear, "Creando tu cuenta…");
    // El nombre y el celular viajan como datos de la cuenta; el disparador crear_perfil_nuevo
    // de la base los copia a la tabla perfiles y vuelve a validar el celular en el servidor.
    const { data, error } = await sb.auth.signUp({
      email: correo,
      password: clave,
      options: {
        data: { nombre: nombre, celular: celular },
        emailRedirectTo: window.location.origin + "/ingresar",
      },
    });
    liberar();

    if (error) {
      mostrarMensaje($("crear-error"), Sesion.traducirError(error));
      return;
    }

    // Supabase responde igual si el correo ya tenía cuenta (no revela qué correos existen).
    // Por eso el mensaje de éxito también orienta a quien ya estaba registrado.
    formCrear.hidden = true;
    let texto = "¡Listo! Te enviamos un correo a " + correo + ". Ábrelo y toca el enlace para activar tu cuenta.";
    if (data && data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      texto += " Si ya tenías una cuenta con ese correo, ingresa o recupera tu contraseña.";
    }
    mostrarMensaje($("crear-exito"), texto);
    $("crear-exito").focus();
  });

  // ---------- Recuperar contraseña ----------

  const formRecuperar = $("form-recuperar");
  formRecuperar.addEventListener("submit", async function (evento) {
    evento.preventDefault();
    const correoInput = $("recuperar-correo");
    const correo = limpiarCorreo(correoInput.value);
    mostrarMensaje($("recuperar-error"), "");

    if (!errorCampo(correoInput, !correo ? VALIDACION.vacio : !esCorreo(correo) ? VALIDACION.correo : "")) {
      return enfocarPrimerError(formRecuperar);
    }

    const liberar = ocupado(formRecuperar, "Enviando…");
    const { error } = await sb.auth.resetPasswordForEmail(correo, {
      redirectTo: window.location.origin + "/nueva-clave",
    });
    liberar();

    // La respuesta es siempre la misma, exista o no el correo; solo se avisa si no hay
    // conexión o si hubo demasiados intentos.
    const mensaje = error ? Sesion.traducirError(error) : "";
    if (mensaje === Sesion.mensajes.sinConexion || mensaje === Sesion.mensajes.muchosIntentos) {
      mostrarMensaje($("recuperar-error"), mensaje);
      return;
    }
    formRecuperar.hidden = true;
    $("recuperar-exito").hidden = false;
  });

  // ---------- Al abrir la página ----------

  async function iniciar() {
    if (!sb) {
      // La librería no cargó (sin internet o bloqueada): no se puede ingresar.
      bloqueFormularios.hidden = true;
      mostrarMensaje(mensajeGeneral, Sesion ? Sesion.mensajes.sinConexion : "Parece que no tienes internet. Revisa tu conexión e inténtalo de nuevo.", "error");
      return;
    }

    // Llegó desde un enlace del correo que ya venció o ya se usó.
    if (Sesion.enlace.error) {
      mostrarMensaje(mensajeGeneral, "Ese enlace ya venció o ya se usó. Ingresa con tu correo y contraseña, o pide un enlace nuevo.", "aviso");
    }

    const usuario = await Sesion.usuario();
    if (usuario) {
      bloqueFormularios.hidden = true;
      panelRecuperar.hidden = true;
      $("ya-correo").textContent = usuario.email;
      bloqueYa.hidden = false;
      if (Sesion.enlace.tipo === "signup") {
        mostrarMensaje(mensajeGeneral, "¡Tu cuenta quedó activa! Ya puedes hacer tu pedido.", "exito");
      }
      return;
    }
    vistaSegunDireccion();
  }

  $("cerrar-sesion").addEventListener("click", async function () {
    this.disabled = true;
    await sb.auth.signOut();
    this.disabled = false;
    bloqueYa.hidden = true;
    history.replaceState(null, "", "/ingresar");
    verPestana("ingresar");
    mostrarMensaje(mensajeGeneral, "Cerraste sesión. ¡Vuelve pronto!", "exito");
  });

  iniciar();
})();
