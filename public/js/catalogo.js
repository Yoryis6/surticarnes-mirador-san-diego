// Catálogo: carga los productos, dibuja los filtros por categoría y las tarjetas con
// el selector «− 0,5 lb +». Usa window.Carrito (public/js/carrito.js, cargado antes).
//
// Por ahora lee public/data/productos-ejemplo.json. En el paso 3 se cambia por la
// tabla «productos» de Supabase; el resto de este archivo no cambia.
(function () {
  "use strict";

  const ORIGEN_PRODUCTOS = "/public/data/productos-ejemplo.json";
  const ES_EJEMPLO = true; // Muestra la etiqueta «Ejemplo» mientras no haya datos reales.
  const AVISO_EJEMPLO = ES_EJEMPLO
    ? "Productos y precios de ejemplo: el catálogo real llegará con los datos de la tienda."
    : "";

  const lista = document.getElementById("productos");
  const estado = document.getElementById("catalogo-estado");
  const filtros = document.getElementById("filtros");
  const Carrito = window.Carrito;
  if (!lista || !Carrito) return;

  function crear(etiqueta, clase, texto) {
    const elemento = document.createElement(etiqueta);
    if (clase) elemento.className = clase;
    if (texto !== undefined) elemento.textContent = texto;
    return elemento;
  }

  // Solo se dibujan productos con datos completos y del tipo correcto.
  function productoValido(p) {
    return (
      p !== null &&
      typeof p === "object" &&
      typeof p.id === "string" &&
      typeof p.nombre === "string" &&
      typeof p.categoria === "string" &&
      Number.isInteger(p.precioLibra) &&
      p.precioLibra > 0 &&
      typeof p.disponible === "boolean"
    );
  }

  // ---------- Tarjeta de producto ----------
  function dibujarProducto(producto) {
    let medias = Carrito.MEDIAS_MIN;

    const tarjeta = crear("li", "producto");
    tarjeta.dataset.categoria = producto.categoria;
    if (!producto.disponible) tarjeta.classList.add("producto--agotado");

    // Foto (o un espacio con icono mientras no haya foto real).
    let foto;
    if (producto.foto) {
      foto = crear("img", "producto__foto");
      foto.src = producto.foto;
      foto.alt = producto.nombre;
      foto.width = 400;
      foto.height = 300;
      foto.loading = "lazy";
      foto.decoding = "async";
    } else {
      foto = crear("div", "producto__foto producto__foto--vacia", "🥩");
      foto.setAttribute("aria-hidden", "true");
    }

    const cuerpo = crear("div", "producto__cuerpo");

    const fila = crear("div", "producto__fila");
    fila.append(crear("span", "producto__categoria", producto.categoria));
    if (ES_EJEMPLO) fila.append(crear("span", "etiqueta etiqueta--ejemplo", "Ejemplo"));
    if (!producto.disponible) fila.append(crear("span", "etiqueta etiqueta--agotado", "Agotado"));

    const nombre = crear("h3", "producto__nombre", producto.nombre);

    const precio = crear("p", "producto__precio", Carrito.formatoPrecio(producto.precioLibra));
    precio.append(crear("small", "", " / lb"));

    const selector = crear("div", "cantidad");
    const menos = crear("button", "", "−");
    menos.type = "button";
    menos.setAttribute("aria-label", "Quitar media libra");
    const peso = crear("output", "", Carrito.formatoPeso(medias));
    const mas = crear("button", "", "+");
    mas.type = "button";
    mas.setAttribute("aria-label", "Agregar media libra");
    selector.append(menos, peso, mas);

    const subtotal = crear("p", "producto__subtotal");
    const aviso = crear("p", "producto__aviso");
    aviso.setAttribute("role", "status");

    const agregar = crear("button", "boton", producto.disponible ? "Agregar al pedido" : "No disponible hoy");
    agregar.type = "button";

    function actualizar() {
      peso.textContent = Carrito.formatoPeso(medias);
      subtotal.textContent = "Subtotal: " + Carrito.formatoPrecio((producto.precioLibra * medias) / 2);
      mas.disabled = medias >= Carrito.MEDIAS_MAX;
    }

    menos.addEventListener("click", function () {
      if (medias <= Carrito.MEDIAS_MIN) {
        aviso.textContent = "La cantidad mínima es media libra.";
        return;
      }
      medias -= 1;
      aviso.textContent = "";
      actualizar();
    });
    mas.addEventListener("click", function () {
      if (medias < Carrito.MEDIAS_MAX) medias += 1;
      aviso.textContent = "";
      actualizar();
    });

    if (producto.disponible) {
      agregar.addEventListener("click", function () {
        Carrito.agregar(producto, medias);
        agregar.textContent = "✓ Agregado";
        agregar.disabled = true;
        setTimeout(function () {
          agregar.textContent = "Agregar al pedido";
          agregar.disabled = false;
        }, 2000);
      });
    } else {
      agregar.disabled = true;
      menos.disabled = true;
      mas.disabled = true;
    }

    cuerpo.append(fila, nombre, precio, selector, subtotal, aviso, agregar);
    tarjeta.append(foto, cuerpo);
    actualizar();
    if (!producto.disponible) mas.disabled = true;
    return tarjeta;
  }

  // ---------- Filtros por categoría ----------
  function dibujarFiltros(categorias) {
    const botonTodo = filtros.querySelector("button");
    const botones = [botonTodo];
    categorias.forEach(function (categoria) {
      const boton = crear("button", "filtro", categoria);
      boton.type = "button";
      boton.setAttribute("aria-pressed", "false");
      boton.dataset.categoria = categoria;
      filtros.append(boton);
      botones.push(boton);
    });

    filtros.addEventListener("click", function (evento) {
      const elegido = evento.target.closest("button");
      if (!elegido) return;
      botones.forEach(function (b) {
        b.setAttribute("aria-pressed", String(b === elegido));
      });
      const categoria = elegido.dataset.categoria; // «Todo» no tiene categoría
      let visibles = 0;
      lista.querySelectorAll(".producto").forEach(function (tarjeta) {
        const mostrar = !categoria || tarjeta.dataset.categoria === categoria;
        tarjeta.hidden = !mostrar;
        if (mostrar) visibles += 1;
      });
      estado.textContent = visibles === 0 ? "Por ahora no hay productos en esta categoría." : AVISO_EJEMPLO;
    });
  }

  // ---------- Carga ----------
  function cargar() {
    estado.textContent = "Cargando productos…";
    fetch(ORIGEN_PRODUCTOS, { cache: "no-store" })
      .then(function (respuesta) {
        if (!respuesta.ok) throw new Error("respuesta " + respuesta.status);
        return respuesta.json();
      })
      .then(function (datos) {
        const productos = Array.isArray(datos) ? datos.filter(productoValido) : [];
        lista.replaceChildren.apply(lista, productos.map(dibujarProducto));
        const categorias = Array.from(
          new Set(
            productos.map(function (p) {
              return p.categoria;
            })
          )
        );
        dibujarFiltros(categorias);
        estado.textContent = productos.length === 0 ? "Por ahora no hay productos en esta categoría." : AVISO_EJEMPLO;
      })
      .catch(function () {
        estado.textContent = "No pudimos cargar el catálogo. Revisa tu conexión e inténtalo de nuevo. ";
        const reintentar = crear("button", "boton boton--secundario", "Reintentar");
        reintentar.type = "button";
        reintentar.addEventListener("click", cargar, { once: true });
        estado.append(reintentar);
      });
  }

  cargar();
})();
