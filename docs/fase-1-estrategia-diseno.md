# Fase 1 — Estrategia y diseño · Surticarnes Mirador San Diego

Estado: **aprobado por el usuario el 2026-12-07.** La paleta y las tipografías están fijadas en
`CLAUDE.md` (sección 2) y no se cambian sin su permiso. Las preguntas al dueño (sección 4) siguen abiertas.

---

## 1. Mapa del sitio

| Página | Archivo | Acceso | Para qué sirve |
|---|---|---|---|
| Inicio y catálogo | `index.html` | Pública | Portada, catálogo con precios por libra, «Cómo funciona», ubicación y horario. El carrito vive aquí (panel lateral) |
| Ingresar | `ingresar.html` | Pública | Iniciar sesión, crear cuenta y recuperar contraseña |
| Mi cuenta | `mi-cuenta.html` | Privada (sesión + RLS) | Revisar el pedido, pagar con Nequi, ver los pedidos y su estado, y los datos del cliente |
| Panel | `panel.html` | Privada (solo administrador) | Productos, precios y disponibilidad; pedidos y cambio de estado |
| Privacidad | `privacidad.html` | Pública | Tratamiento de datos (Ley 1581 de 2012) |
| Condiciones | `condiciones.html` | Pública | Cómo funcionan los pedidos, el pago, la recogida y las cancelaciones |
| No encontrada | `404.html` | Pública | Página de error con un enlace al catálogo |

Las páginas privadas ya están en `_headers` y `robots.txt` (`/panel` y `/mi-cuenta`).

---

## 2. Recorrido del cliente (flujo de conversión)

```
Inicio / catálogo ──► elige producto y cantidad (desde 0,5 lb) ──► «Agregar al pedido»
        │                                                                   │
        │                                                     carrito (se guarda en el navegador)
        ▼                                                                   │
  ¿Tiene sesión? ── no ──► Ingresar / Crear cuenta ──► vuelve al carrito ◄──┘
        │ sí
        ▼
  Mi cuenta: revisa el pedido ──► el SERVIDOR calcula el total con los precios de la base
        │
        ▼
  «Pagar con Nequi» ──► el cliente aprueba en su celular
        │
        ▼
  Nequi confirma al servidor ──► pedido «Pagado» ──► la tienda lo prepara ──► «Listo para recoger»
        │                                                                          │
        ▼                                                                          ▼
  El cliente ve el número de pedido y el estado                          Recoge en la tienda ──► «Entregado»
```

**Estados del pedido** (solo los cambia el servidor o el administrador, nunca el cliente):

| Estado | Quién lo pone | Color de la etiqueta |
|---|---|---|
| Esperando pago | El servidor al crear el pedido | Ocre |
| Pagado | El servidor, cuando Nequi confirma | Verde |
| Listo para recoger | El administrador | Verde oscuro, resaltado |
| Entregado | El administrador | Gris |
| Cancelado | El servidor (pago rechazado o vencido) o el administrador | Rojo |

---

## 3. Historias de usuario y criterios de aceptación

**Vecino (visitante)**
1. *Quiero ver los productos con su precio por libra sin registrarme, para saber cuánto voy a gastar.*
   - El catálogo carga sin iniciar sesión y muestra nombre, foto, precio por libra y si está disponible.
   - Los productos agotados se ven, pero no se pueden agregar.
2. *Quiero armar mi pedido indicando cuánto quiero de cada producto.*
   - El selector empieza en 0,5 lb y sube o baja de 0,5 en 0,5 lb. No permite menos de 0,5 lb.
   - Cada línea muestra su subtotal y el carrito su total aproximado (el definitivo lo da el servidor).
   - El carrito no se pierde si se cierra la página.

**Cliente registrado**
3. *Quiero crear mi cuenta rápido, para poder pedir.*
   - Datos: nombre, celular (el de Nequi) y correo. Contraseña de al menos 8 caracteres.
   - Aceptar la política de privacidad es obligatorio (casilla sin marcar por defecto).
   - Al terminar, vuelve al carrito con lo que había agregado.
4. *Quiero pagar con Nequi y saber que mi pago llegó.*
   - El total lo calcula el servidor con los precios de la base; si un precio cambió, se avisa antes de pagar.
   - El botón de pagar se desactiva después del primer clic (sin pagos dobles).
   - Al confirmarse el pago se muestran el número de pedido y el estado «Pagado».
5. *Quiero saber cuándo mi pedido está listo, para ir a recogerlo.*
   - «Mi cuenta» muestra cada pedido con su estado, fecha, productos, cantidades y total.
   - (Por definir: aviso por correo cuando pase a «Listo para recoger».)

**Administrador (una persona)**
6. *Quiero cambiar precios y disponibilidad sin ayuda técnica.*
   - El panel lista los productos y permite editar nombre, precio por libra, foto, categoría y «disponible».
   - Ningún otro usuario puede hacerlo (RLS y su prueba en `permisos.sql`).
7. *Quiero ver los pedidos pagados y marcarlos como listos y entregados.*
   - Los pedidos se ven ordenados por fecha; primero los pagados pendientes de preparar.
   - Cambiar el estado queda registrado con la fecha.

---

## 4. Preguntas para el dueño (antes de la Fase 2)

1. **Categorías y productos:** lista de productos con su precio por libra (res, cerdo, pollo, embutidos…). ¿Alguno se vende por unidad?
2. **Libra:** se asume la libra colombiana de 500 g (0,5 lb = 250 g). ¿Correcto?
3. **Tiempo de preparación:** ¿en cuánto tiempo está listo un pedido pagado?
4. **Plazo para recoger:** ¿cuánto tiempo guardan un pedido? ¿Qué pasa si nadie lo recoge?
5. **Cancelaciones y devoluciones de dinero:** ¿se permiten? ¿Hasta cuándo?
6. **Notas del cliente:** ¿se aceptan indicaciones de corte (molida, en filetes, en cubos)?
7. **Pedido mínimo o máximo** (por la comisión de la pasarela).
8. **Datos de la tienda:** dirección, horario, teléfono o WhatsApp, logo y fotos.

---

## 5. Sistema de diseño

Ideas de estructura tomadas de la referencia (https://meat-shop-theme.myshopify.com/), adaptadas a una
carnicería de barrio. No se copian su diseño, sus textos ni sus imágenes.

### 5.1 Paleta (aprobada)

| Uso | Nombre | HEX | Contraste comprobado |
|---|---|---|---|
| Principal: botones, enlaces, encabezados | Rojo vino | `#8B1E2D` | Blanco sobre vino 9,05 · vino sobre crema 8,41 |
| Principal al pasar el mouse o al presionar | Vino oscuro | `#6E1723` | — |
| Fondo general | Crema | `#FBF6EE` | — |
| Tarjetas y formularios | Blanco | `#FFFFFF` | — |
| Texto principal y pie de página | Carbón | `#2B2420` | 14,19 sobre crema |
| Texto secundario | Gris cálido | `#6B5F57` | 5,74 sobre crema · 6,18 sobre blanco |
| Bordes y separadores | Arena | `#E6DCCF` | (decorativo) |
| Éxito, «Pagado», «Disponible» | Verde | `#2E6B3F` | Blanco sobre verde 6,38 |
| Aviso, «Esperando pago» | Ocre | `#8A5A00` | 5,51 sobre crema |
| Error, «Cancelado», «Agotado» | Rojo error | `#B42318` | 6,57 sobre blanco |
| Detalles sobre fondo oscuro (barra superior, iconos del pie) | Dorado | `#E8B04B` | 7,81 sobre carbón |

Todas superan el mínimo WCAG AA (4,5:1) para texto normal. El botón «Pagar con Nequi» usa el logo
oficial de Nequi según su manual de marca, no un color inventado.

### 5.2 Tipografías (aprobadas; licencia libre OFL, alojadas en `public/fonts/`)

| Uso | Fuente | Pesos | Por qué |
|---|---|---|---|
| Títulos, precios, botones | **Bitter** (serifa gruesa) | 600 y 700 | Recuerda los letreros de las carnicerías tradicionales; se lee bien en grande |
| Texto, formularios, panel | **Source Sans 3** | 400 y 600 | Muy legible en celular, con números claros para precios y cantidades |

Solo 4 archivos `.woff2` (subconjunto latino) para que la página cargue rápido.
Tamaños: texto 16–18 px · títulos de sección 28–36 px · portada 36–48 px · precios 20–22 px en negrita.

### 5.3 Componentes principales

- **Barra superior** (carbón con texto crema y dorado): «Recoge en la tienda · Paga con Nequi · Horario: …».
- **Encabezado:** logo a la izquierda; Catálogo, Cómo funciona, Ubicación; a la derecha «Ingresar / Mi cuenta» y el carrito con contador. En celular, menú desplegable.
- **Portada:** foto grande de la carne con capa oscura, título, una frase y el botón «Ver catálogo».
- **Filtros por categoría:** botones tipo pastilla (Todo, Res, Cerdo, Pollo…), desplazables en celular.
- **Tarjeta de producto:**
  - Foto 4:3, nombre, categoría y precio «$00.000 / lb» en Bitter.
  - Selector «− 0,5 lb +» de al menos 44 px de alto, el subtotal en vivo y el botón «Agregar al pedido».
  - Etiqueta «Agotado» en rojo cuando no hay.
- **Carrito:** panel lateral en computador y pantalla completa en celular. En celular, una barra fija abajo: «Ver pedido (3) · $00.000».
- **Franja de confianza** (iconos): «Carne fresca del día», «Pago seguro con Nequi», «Recoge sin filas». Se usa solo lo que sea cierto, confirmado por el dueño.
- **Cómo funciona:** 3 pasos con iconos: Elige → Paga con Nequi → Recoge en la tienda.
- **Ubicación y horario:** dirección, horario y un botón «Cómo llegar», que es un enlace a Google Maps, no un mapa incrustado: así no hay que abrir la CSP y la página carga más rápido.
- **Pie de página** (carbón): contacto, horario, enlaces a Privacidad y Condiciones, y el logo de Nequi.
- **Etiquetas de estado:** los colores de la tabla de la sección 2.
- **Mensajes:** franja verde para éxito, ocre para aviso y roja para error, con icono y texto, nunca solo color.

### 5.4 Reglas de diseño

- **Primero para celular.** Catálogo en 1 columna (menos de 600 px), 2 columnas (600–1023 px) y 3–4 columnas (1024 px o más).
- **Toques fáciles:** áreas de toque de al menos 44 × 44 px y un foco visible al usar el teclado (contorno dorado o vino).
- **Movimiento:** animaciones cortas (máximo 200 ms); se apagan con «reducir movimiento».
- **Imágenes:** WebP con su ancho y alto escritos para que la página no salte al cargar. Las fotos de productos se cargan solo cuando aparecen en pantalla.
- **Formato colombiano:** precios `$18.900` (punto de miles, sin decimales) y pesos `0,5 lb` / `1,5 lb` (coma decimal).
- **Testimonios y cifras:** solo reales y autorizados; no se usan hasta tenerlos.
