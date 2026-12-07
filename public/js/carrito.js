// Carrito de Surticarnes: guarda el pedido en el navegador (localStorage) y dibuja
// el panel «Tu pedido», el contador del encabezado y la barra fija del celular.
//
// IMPORTANTE: el total de aquí es APROXIMADO. El total real lo calcula el servidor
// con los precios de la base de datos (regla de CLAUDE.md); nunca se confía en este.
//
// Las cantidades se guardan en «medias libras» (números enteros: 1 = 0,5 lb, 3 = 1,5 lb)
// para no tener errores de decimales al sumar.
(function () {
  "use strict";

  const CLAVE = "surticarnes-carrito-v1";
  const MEDIAS_MIN = 1; // media libra: mínimo aprobado por el dueño
  const MEDIAS_MAX = 40; // 20 lb por producto: tope provisional, por definir con el dueño

  // ---------- Formatos colombianos ----------
  function formatoPrecio(valor) {
    return "$" + Math.round(valor).toLocaleString("es-CO");
  }
  function formatoPeso(medias) {
    return (medias / 2).toLocaleString("es-CO") + " lb";
  }

  // ---------- Datos guardados ----------
  // Lo que viene del navegador se revisa: si alguien lo alteró, esa línea se descarta.
  function lineaValida(l) {
    return (
      l !== null &&
      typeof l === "object" &&
      typeof l.id === "string" &&
      typeof l.nombre === "string" &&
      Number.isInteger(l.precioLibra) &&
      l.precioLibra > 0 &&
      Number.isInteger(l.medias) &&
      l.medias >= MEDIAS_MIN &&
      l.medias <= MEDIAS_MAX
    );
  }

  function leer() {
    try {
      const datos = JSON.parse(localStorage.getItem(CLAVE) || "[]");
      return Array.isArray(datos) ? datos.filter(lineaValida) : [];
    } catch (error) {
      return [];
    }
  }

  let lineas = leer();
  const oyentes = [];

  function guardar() {
    try {
      localStorage.setItem(CLAVE, JSON.stringify(lineas));
    } catch (error) {
      // Modo privado o sin espacio: el carrito funciona igual mientras la página esté abierta.
    }
    oyentes.forEach(function (funcion) {
      funcion();
    });
  }

  function limitar(medias) {
    return Math.min(MEDIAS_MAX, Math.max(MEDIAS_MIN, medias));
  }

  // ---------- Operaciones ----------
  function agregar(producto, medias) {
    const existente = lineas.find(function (l) {
      return l.id === producto.id;
    });
    if (existente) {
      existente.medias = limitar(existente.medias + medias);
      existente.precioLibra = producto.precioLibra;
    } else {
      lineas.push({
        id: producto.id,
        nombre: producto.nombre,
        precioLibra: producto.precioLibra,
        medias: limitar(medias),
      });
    }
    guardar();
  }

  function cambiar(id, medias) {
    const linea = lineas.find(function (l) {
      return l.id === id;
    });
    if (!linea) return;
    linea.medias = limitar(medias);
    guardar();
  }

  function quitar(id) {
    lineas = lineas.filter(function (l) {
      return l.id !== id;
    });
    guardar();
  }

  function subtotal(linea) {
    return Math.round((linea.precioLibra * linea.medias) / 2);
  }

  function total() {
    return lineas.reduce(function (suma, l) {
      return suma + subtotal(l);
    }, 0);
  }

  // Lo que pueden usar los demás archivos (catalogo.js, y luego mi-cuenta).
  window.Carrito = {
    MEDIAS_MIN: MEDIAS_MIN,
    MEDIAS_MAX: MEDIAS_MAX,
    formatoPrecio: formatoPrecio,
    formatoPeso: formatoPeso,
    agregar: agregar,
    cambiar: cambiar,
    quitar: quitar,
    total: total,
    lineas: function () {
      return lineas.slice();
    },
    alCambiar: function (funcion) {
      oyentes.push(funcion);
    },
  };

  // Si el cliente tiene la tienda abierta en dos pestañas, ambas quedan iguales.
  window.addEventListener("storage", function (evento) {
    if (evento.key === CLAVE) {
      lineas = leer();
      oyentes.forEach(function (funcion) {
        funcion();
      });
    }
  });

  // ---------- Dibujo en pantalla ----------
  // Todo el texto se pone con textContent (nunca innerHTML): regla de seguridad.
  const panel = document.getElementById("carrito");
  const botonAbrir = document.getElementById("carrito-boton");
  const botonCerrar = document.getElementById("carrito-cerrar");
  const contador = document.getElementById("carrito-contador");
  const textoLector = document.getElementById("carrito-lector");
  const listaLineas = document.getElementById("carrito-lineas");
  const bloqueVacio = document.getElementById("carrito-vacio");
  const bloquePie = document.getElementById("carrito-pie");
  const textoTotal = document.getElementById("carrito-total");
  const barra = document.getElementById("barra-pedido");
  const barraCantidad = document.getElementById("barra-cantidad");
  const barraTotal = document.getElementById("barra-total");
  if (!panel) return; // Página sin carrito.

  function crear(etiqueta, clase, texto) {
    const elemento = document.createElement(etiqueta);
    if (clase) elemento.className = clase;
    if (texto !== undefined) elemento.textContent = texto;
    return elemento;
  }

  function dibujarLinea(linea) {
    const item = crear("li", "carrito__linea");

    const nombre = crear("p", "carrito__nombre", linea.nombre);

    const selector = crear("div", "cantidad");
    const menos = crear("button", "", "−");
    menos.type = "button";
    menos.setAttribute("aria-label", "Quitar media libra de " + linea.nombre);
    menos.disabled = linea.medias <= MEDIAS_MIN;
    const peso = crear("output", "", formatoPeso(linea.medias));
    const mas = crear("button", "", "+");
    mas.type = "button";
    mas.setAttribute("aria-label", "Agregar media libra de " + linea.nombre);
    mas.disabled = linea.medias >= MEDIAS_MAX;
    menos.addEventListener("click", function () {
      cambiar(linea.id, linea.medias - 1);
    });
    mas.addEventListener("click", function () {
      cambiar(linea.id, linea.medias + 1);
    });
    selector.append(menos, peso, mas);

    const sub = crear("p", "carrito__subtotal", formatoPrecio(subtotal(linea)));

    const botonQuitar = crear("button", "carrito__quitar", "Quitar");
    botonQuitar.type = "button";
    botonQuitar.setAttribute("aria-label", "Quitar " + linea.nombre + " del pedido");
    botonQuitar.addEventListener("click", function () {
      quitar(linea.id);
    });

    item.append(nombre, selector, sub, botonQuitar);
    return item;
  }

  function dibujar() {
    const cantidad = lineas.length;
    const valorTotal = formatoPrecio(total());

    contador.textContent = String(cantidad);
    textoLector.textContent = "Tu pedido: " + cantidad + (cantidad === 1 ? " producto" : " productos");

    listaLineas.replaceChildren.apply(listaLineas, lineas.map(dibujarLinea));
    bloqueVacio.hidden = cantidad > 0;
    bloquePie.hidden = cantidad === 0;
    listaLineas.hidden = cantidad === 0;
    textoTotal.textContent = valorTotal;

    barra.hidden = cantidad === 0;
    barraCantidad.textContent = String(cantidad);
    barraTotal.textContent = valorTotal;
    document.body.classList.toggle("con-barra-pedido", cantidad > 0);
  }

  function abrir() {
    if (!panel.open) panel.showModal();
  }
  function cerrar() {
    panel.close();
  }

  botonAbrir.addEventListener("click", abrir);
  barra.addEventListener("click", abrir);
  botonCerrar.addEventListener("click", cerrar);
  // Tocar fuera del panel (en la parte oscura) también lo cierra.
  panel.addEventListener("click", function (evento) {
    if (evento.target === panel) cerrar();
  });
  // «Ver catálogo» desde el carrito vacío: cierra el panel y baja al catálogo.
  const verCatalogo = document.getElementById("carrito-ver-catalogo");
  if (verCatalogo) verCatalogo.addEventListener("click", cerrar);

  oyentes.push(dibujar);
  dibujar();
})();
