// Abre y cierra el menú principal en celular (en computador el menú siempre se ve).
// Se carga con «defer», así que el HTML ya existe cuando este código corre.
(function () {
  "use strict";

  const boton = document.getElementById("menu-boton");
  const menu = document.getElementById("menu");
  const texto = document.getElementById("menu-boton-texto");
  if (!boton || !menu) return;

  function cambiarMenu(abrir) {
    menu.classList.toggle("abierto", abrir);
    boton.setAttribute("aria-expanded", String(abrir));
    // textContent (no innerHTML): regla de seguridad del proyecto.
    if (texto) texto.textContent = abrir ? "Cerrar menú" : "Abrir menú";
  }

  boton.addEventListener("click", function () {
    cambiarMenu(boton.getAttribute("aria-expanded") !== "true");
  });

  // Al tocar un enlace del menú, se cierra para dejar ver la sección elegida.
  menu.addEventListener("click", function (evento) {
    if (evento.target.closest("a")) cambiarMenu(false);
  });

  // La tecla Escape también lo cierra y devuelve el foco al botón.
  document.addEventListener("keydown", function (evento) {
    if (evento.key === "Escape" && boton.getAttribute("aria-expanded") === "true") {
      cambiarMenu(false);
      boton.focus();
    }
  });
})();
