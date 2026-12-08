// Conexión con Supabase y sesión del cliente. Se carga en todas las páginas, después de la
// librería de Supabase (public/js/vendor/) y antes del código propio de cada página.
// Expone window.Sesion para que las demás páginas no repitan la conexión.
(function () {
  "use strict";

  // Dirección y clave PÚBLICA del proyecto (la misma de .env.example). Esta clave puede ir en
  // el navegador: los datos los protegen las reglas RLS de la base, probadas en
  // supabase/tests/permisos.sql. La clave secreta (sb_secret_ / service_role) NUNCA va aquí.
  const SUPABASE_URL = "https://qtweoywuobbirjvlgwyz.supabase.co";
  const SUPABASE_CLAVE_PUBLICA = "sb_publishable_At35Y8C15KrodDara0Q18w_InMNsbxq";

  // Los enlaces de los correos (activar cuenta, recuperar contraseña) llegan con datos después
  // de «#». Se leen ANTES de crear la conexión, porque la librería los borra al usarlos.
  const datosEnlace = new URLSearchParams(window.location.hash.slice(1));
  const enlace = {
    tipo: datosEnlace.get("type"), // «signup», «recovery»…
    error: datosEnlace.get("error_code") || datosEnlace.get("error"),
  };

  let sb = null;
  if (window.supabase && typeof window.supabase.createClient === "function") {
    sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_CLAVE_PUBLICA, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
    });
  }

  // Mensajes aprobados en docs/fase-2-textos.md.
  const MENSAJES = {
    sinConexion: "Parece que no tienes internet. Revisa tu conexión e inténtalo de nuevo.",
    inesperado: "Algo salió mal de nuestro lado. Inténtalo de nuevo en un momento.",
    muchosIntentos: "Hiciste muchos intentos seguidos. Espera unos minutos y vuelve a intentarlo.",
    credenciales: "Correo o contraseña incorrectos. Revísalos e inténtalo de nuevo.",
    claveCorta: "La contraseña debe tener al menos 8 caracteres.",
    claveIgual: "La nueva contraseña debe ser distinta de la anterior.",
  };

  // Convierte un error de Supabase en un mensaje claro en español (nunca se muestra el
  // mensaje en inglés que trae la librería).
  function traducirError(error) {
    if (!error) return MENSAJES.inesperado;
    const codigo = error.code || "";
    if (!navigator.onLine || error.name === "AuthRetryableFetchError" || error.status === 0) {
      return MENSAJES.sinConexion;
    }
    if (error.status === 429 || codigo.indexOf("over_") === 0) return MENSAJES.muchosIntentos;
    if (codigo === "invalid_credentials") return MENSAJES.credenciales;
    if (codigo === "weak_password") return MENSAJES.claveCorta;
    if (codigo === "same_password") return MENSAJES.claveIgual;
    return MENSAJES.inesperado;
  }

  // Devuelve el usuario con sesión, o null si no hay sesión (o no hay conexión con Supabase).
  async function usuario() {
    if (!sb) return null;
    const { data } = await sb.auth.getSession();
    return data && data.session ? data.session.user : null;
  }

  // Página del cliente con sesión. Mientras no exista mi-cuenta.html (paso 5), lleva a
  // /ingresar, que muestra «Ya ingresaste» y el botón «Cerrar sesión». En el paso 5: "/mi-cuenta".
  const PAGINA_CUENTA = "/ingresar";

  // Primer nombre para el encabezado: «José Cruz» → «José». Si no hay nombre, «Mi cuenta».
  function primerNombre(nombre) {
    const limpio = (nombre || "").trim();
    return limpio ? limpio.split(/\s+/)[0] : "Mi cuenta";
  }

  // Encabezado y panel del pedido: cambian según haya sesión o no.
  // Con sesión, el enlace muestra «👤 José» en vez de «Ingresar».
  function pintarEncabezado(nombre, hayUsuario) {
    const enlaceCuenta = document.getElementById("enlace-cuenta");
    if (enlaceCuenta) {
      enlaceCuenta.href = hayUsuario ? PAGINA_CUENTA : "/ingresar";
      enlaceCuenta.classList.toggle("enlace-cuenta--usuario", hayUsuario);
      if (hayUsuario) {
        // Se arma con nodos y textContent (nunca innerHTML): el nombre lo escribe el usuario.
        const icono = document.createElement("span");
        icono.setAttribute("aria-hidden", "true");
        icono.textContent = "👤 ";
        const texto = document.createElement("span");
        texto.className = "enlace-cuenta__nombre";
        texto.textContent = primerNombre(nombre);
        const lector = document.createElement("span");
        lector.className = "solo-lector";
        lector.textContent = ", mi cuenta";
        enlaceCuenta.replaceChildren(icono, texto, lector);
      } else {
        enlaceCuenta.textContent = "Ingresar";
      }
    }
    // Con sesión ya no hace falta el aviso de «necesitas una cuenta».
    const aviso = document.getElementById("carrito-aviso-cuenta");
    if (aviso) aviso.hidden = hayUsuario;
    const continuar = document.getElementById("carrito-continuar");
    if (continuar) continuar.href = hayUsuario ? PAGINA_CUENTA : "/ingresar";
  }

  // Pinta enseguida con el nombre guardado al crear la cuenta y luego lo confirma con la
  // tabla perfiles (ahí queda el nombre si el cliente lo cambia en «Mi cuenta»).
  async function actualizarEncabezado(u) {
    if (!u) return pintarEncabezado("", false);
    const datos = u.user_metadata || {};
    pintarEncabezado(datos.nombre, true);
    const { data } = await sb.from("perfiles").select("nombre").eq("id", u.id).maybeSingle();
    if (data && data.nombre) pintarEncabezado(data.nombre, true);
  }

  if (sb) {
    usuario().then(actualizarEncabezado);
    // Si inicia o cierra sesión (también en otra pestaña), el encabezado se actualiza.
    // setTimeout: la librería pide no consultar la base dentro de este aviso (se bloquearía).
    sb.auth.onAuthStateChange(function (_evento, sesion) {
      setTimeout(function () {
        actualizarEncabezado(sesion ? sesion.user : null);
      }, 0);
    });
  }

  window.Sesion = {
    sb: sb,
    enlace: enlace,
    usuario: usuario,
    traducirError: traducirError,
    mensajes: MENSAJES,
  };
})();
