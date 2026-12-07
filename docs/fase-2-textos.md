# Fase 2 — Textos del sitio · Surticarnes Mirador San Diego

Estado: **aprobado por el usuario el 2026-12-07.** Los datos `[DUEÑO: …]` y `[CONFIRMAR]` siguen pendientes.

- Todo lo marcado `[DUEÑO: …]` es un dato que solo puede dar el dueño. No se publica hasta tenerlo.
- Lo marcado `[CONFIRMAR]` es una promesa que debe ser cierta para usarse (regla: no se inventan datos).
- `{…}` es un valor que pone el sistema (nombre, número de pedido, total…).
- Formato: precios `$18.900`, pesos `0,5 lb`, fechas «7 de diciembre de 2026, 3:15 p. m.».

---

## 1. Tono de voz

Cercano, como el carnicero del barrio que conoce a sus clientes: trato de **tú**, frases cortas,
palabras sencillas y sin tecnicismos. Seguro al hablar de pagos («tu pago está protegido»), claro en
los errores (qué pasó y qué hacer) y nunca alarmista. Sin palabras en inglés.

---

## 2. Textos que se repiten en todas las páginas

### Barra superior
> 🏪 Recoge en la tienda · 📱 Paga con Nequi · 🕗 [DUEÑO: horario corto, ej. «Lun a sáb 7:00 a. m. – 7:00 p. m.»]

En celular solo se muestra: «Recoge en la tienda · Paga con Nequi».

### Menú
- Catálogo · Cómo funciona · Ubicación
- Sin sesión: **Ingresar** · Con sesión: **Mi cuenta**
- Carrito: icono con contador; texto para lectores de pantalla: «Tu pedido: {n} productos».
- Botón del menú en celular: «Abrir menú» / «Cerrar menú» (texto oculto para lectores de pantalla).

### Pie de página
- **Surticarnes Mirador San Diego** — Carnes frescas para tu familia, en el barrio de siempre.
- **Visítanos:** [DUEÑO: dirección] · [DUEÑO: barrio y ciudad]
- **Horario:** [DUEÑO: horario completo]
- **Contacto:** [DUEÑO: teléfono o WhatsApp]
- **Enlaces:** Política de privacidad · Condiciones de compra
- **Pagos:** logo de Nequi + «Pagos protegidos con Nequi».
- © 2026 Surticarnes Mirador San Diego. Todos los derechos reservados.

### Título de la pestaña y descripción para buscadores

| Página | Título | Descripción |
|---|---|---|
| Inicio | Surticarnes Mirador San Diego · Carnicería con pedidos en línea | Pide carne de res, cerdo y pollo por libras, paga con Nequi y recógela en tu carnicería del barrio Mirador San Diego. |
| Ingresar | Ingresar · Surticarnes Mirador San Diego | Ingresa o crea tu cuenta para hacer pedidos en Surticarnes. |
| Mi cuenta | Mi cuenta · Surticarnes | (privada: sin descripción) |
| Panel | Panel · Surticarnes | (privada: sin descripción) |
| Privacidad | Política de privacidad · Surticarnes Mirador San Diego | Cómo cuidamos y usamos tus datos personales. |
| Condiciones | Condiciones de compra · Surticarnes Mirador San Diego | Cómo funcionan los pedidos, los pagos con Nequi y la recogida en la tienda. |
| 404 | Página no encontrada · Surticarnes | — |

---

## 3. Inicio (`index.html`)

### Portada
- **Título:** Carne fresca del barrio, lista para recoger
- **Frase:** Elige tus cortes por libras, paga con Nequi desde tu celular y pasa por ellos sin hacer fila.
- **Botón principal:** Ver catálogo
- **Enlace secundario:** ¿Cómo funciona?

### Cómo funciona
- **Título:** Así de fácil es pedir
1. **Elige** — Escoge tus productos y cuánto quieres, desde media libra.
2. **Paga con Nequi** — Confirma el pago en tu celular. Rápido y seguro.
3. **Recoge** — Te avisamos cuando esté listo y pasas por él a la tienda.

### Franja de confianza (solo lo que el dueño confirme)
- 🥩 **Carne fresca** — [CONFIRMAR: «Cortamos tu pedido el mismo día» u otra promesa real]
- 🔒 **Pago seguro** — Pagas con Nequi; no guardamos datos de tus cuentas.
- ⏱️ **Sin filas** — Tu pedido te espera listo en la tienda.

### Catálogo
- **Título:** Nuestro catálogo
- **Subtítulo:** Precios por libra (500 g). Pide desde media libra.
- **Filtros:** Todo · [DUEÑO: categorías, ej. Res · Cerdo · Pollo · Embutidos]
- **Mientras carga:** Cargando productos…
- **Si falla la carga:** No pudimos cargar el catálogo. Revisa tu conexión e inténtalo de nuevo. · Botón: Reintentar
- **Si una categoría está vacía:** Por ahora no hay productos en esta categoría.

### Tarjeta de producto
- Precio: **$18.900** / lb
- Selector: botones «Quitar media libra» / «Agregar media libra» (texto para lectores de pantalla) y en pantalla «0,5 lb».
- Subtotal: «Subtotal: $9.450»
- **Botón:** Agregar al pedido → después de agregar: «✓ Agregado» (2 segundos) y el contador del carrito sube.
- **Agotado:** etiqueta «Agotado» y botón desactivado «No disponible hoy».
- Aviso si intenta bajar de 0,5 lb: «La cantidad mínima es media libra».

### Ubicación
- **Título:** Visítanos
- [DUEÑO: dirección] · [DUEÑO: horario]
- **Botón:** Cómo llegar (abre Google Maps en otra pestaña)

### Carrito (panel lateral)
- **Título:** Tu pedido
- **Vacío:** Tu pedido está vacío. Agrega productos desde el catálogo. · Botón: Ver catálogo
- Cada línea: nombre · cantidad · subtotal · botón «Quitar» (lector de pantalla: «Quitar {producto} del pedido»).
- **Total aproximado:** «Total aproximado: $45.000»
- Nota: «El total final se confirma antes de pagar, con los precios del día.»
- **Botón:** Continuar con el pago
- Sin sesión, al continuar: «Para hacer tu pedido necesitas una cuenta. Tu pedido se guarda mientras ingresas.»
- **Barra fija en celular:** Ver pedido ({n}) · ${total}

---

## 4. Ingresar (`ingresar.html`)

### Pestaña «Ingresar»
- **Título:** Ingresa a tu cuenta
- Campos: **Correo electrónico** · **Contraseña** (botón «Mostrar» / «Ocultar»)
- **Botón:** Ingresar → mientras procesa: «Ingresando…»
- Enlaces: ¿Olvidaste tu contraseña? · ¿No tienes cuenta? Créala aquí
- **Error:** Correo o contraseña incorrectos. Revísalos e inténtalo de nuevo.
  (Mismo mensaje para los dos casos: así no se revela qué correos están registrados.)
- **Correo sin confirmar:** Primero confirma tu correo. Te enviamos un enlace a {correo}. · Botón: Reenviar enlace

### Pestaña «Crear cuenta»
- **Título:** Crea tu cuenta
- **Frase:** Solo te toma un minuto y así puedes pedir y seguir tus pedidos.
- Campos y ayudas:
  - **Nombre completo**
  - **Celular (el de tu Nequi)** — Ayuda: «Lo usamos para el cobro con Nequi y para avisarte si hay novedades con tu pedido.»
  - **Correo electrónico**
  - **Contraseña** — Ayuda: «Mínimo 8 caracteres.»
  - Casilla (sin marcar): «Acepto la [Política de privacidad] y las [Condiciones de compra].»
- **Botón:** Crear cuenta → mientras procesa: «Creando tu cuenta…»
- **Éxito:** ¡Listo! Te enviamos un correo a {correo}. Ábrelo y toca el enlace para activar tu cuenta.

### Recuperar contraseña
- **Título:** Recupera tu contraseña
- **Frase:** Escribe tu correo y te enviamos un enlace para crear una nueva.
- **Botón:** Enviar enlace
- **Respuesta (siempre la misma):** Si ese correo está registrado, en unos minutos te llegará el enlace. Revisa también la carpeta de correo no deseado.
- **Nueva contraseña:** Título «Crea tu nueva contraseña» · Botón «Guardar contraseña» · Éxito «Tu contraseña se cambió. Ya puedes ingresar.»

### Mensajes de validación (en el navegador y otra vez en el servidor)
| Caso | Mensaje |
|---|---|
| Campo vacío | Este dato es obligatorio. |
| Nombre muy corto | Escribe tu nombre completo. |
| Correo inválido | Escribe un correo válido, por ejemplo nombre@correo.com. |
| Celular inválido | Escribe un celular colombiano de 10 dígitos que empiece por 3. |
| Contraseña corta | La contraseña debe tener al menos 8 caracteres. |
| Sin aceptar políticas | Debes aceptar la política de privacidad para crear tu cuenta. |
| Correo ya registrado | Ya existe una cuenta con ese correo. ¿Quieres ingresar o recuperar tu contraseña? |
| Demasiados intentos | Hiciste muchos intentos seguidos. Espera unos minutos y vuelve a intentarlo. |

---

## 5. Mi cuenta (`mi-cuenta.html`)

- **Saludo:** Hola, {nombre}
- Pestañas: **Pedido actual** · **Mis pedidos** · **Mis datos** · botón **Cerrar sesión**

### Revisar y pagar
- **Título:** Revisa tu pedido
- Tabla: Producto · Cantidad · Precio por libra · Subtotal
- **Total a pagar:** $45.000
- **Recoges en:** Surticarnes Mirador San Diego — [DUEÑO: dirección]
- Campo opcional (si el dueño lo acepta): **Indicaciones para tu pedido** — ejemplo: «Molida, en filetes delgados…» [DUEÑO: ¿se aceptan?]
- **Botón:** Pagar ${total} con Nequi → mientras procesa: «Enviando el cobro a tu Nequi…»
- **Precio cambiado:** Algunos precios cambiaron desde que armaste tu pedido. Revisa el nuevo total antes de pagar.
- **Producto agotado:** {producto} se agotó y lo quitamos de tu pedido.

### Esperando el pago (pantalla tras pulsar pagar)
- **Título:** Aprueba el pago en tu celular
- **Frase:** Te enviamos una notificación de Nequi al {celular oculto, ej. 300 *** 4567}. Ábrela y acepta el pago de ${total}.
- Aviso: «No cierres esta página. Se actualiza sola cuando el pago se confirme.»
- [Texto final depende de la pasarela que se elija.]

### Resultado del pago
- **Aprobado:** ✅ ¡Pago recibido! Tu pedido **#{número}** está pagado. Te avisaremos cuando esté listo para recoger.
- **Rechazado:** ❌ El pago no se completó. No se hizo ningún cobro. Puedes intentarlo de nuevo. · Botón: Intentar de nuevo
- **Tiempo agotado:** ⏱️ No recibimos la confirmación a tiempo. Si Nequi te cobró, tu pedido se actualizará solo en unos minutos; si no, intenta de nuevo.

### Mis pedidos
- **Vacío:** Todavía no tienes pedidos. ¡Haz el primero desde el catálogo!
- Cada pedido: **#{número}** · {fecha} · {n} productos · ${total} · etiqueta de estado · botón «Ver detalle»

| Estado | Etiqueta | Explicación para el cliente |
|---|---|---|
| Esperando pago | Esperando pago | Aún no recibimos la confirmación de Nequi. |
| Pagado | Pagado | Recibimos tu pago. Estamos preparando tu pedido. |
| Listo para recoger | Listo para recoger | ¡Tu pedido te espera! Pasa por él a la tienda. [DUEÑO: plazo para recoger] |
| Entregado | Entregado | Gracias por tu compra. ¡Te esperamos pronto! |
| Cancelado | Cancelado | Este pedido se canceló. Si pagaste, [DUEÑO: cómo se devuelve el dinero]. |

### Mis datos
- Campos: Nombre · Celular · Correo (solo lectura).
- **Botón:** Guardar cambios → «Tus datos se guardaron.»

---

## 6. Panel del administrador (`panel.html`)

- **Título:** Panel de Surticarnes
- Pestañas: **Pedidos** · **Productos**

### Pedidos
- Filtros: Por preparar · Listos · Entregados · Todos
- Cada pedido: #{número} · {cliente} · {celular} · {hora de pago} · ${total} · productos y cantidades · indicaciones.
- Botones: **Marcar como listo** · **Marcar como entregado** · **Cancelar pedido**
- Confirmación al cancelar: «¿Cancelar el pedido #{número}? El cliente verá el pedido como cancelado.» · Sí, cancelar / No
- **Vacío:** No hay pedidos por preparar. 🎉

### Productos
- **Botón:** Agregar producto
- Campos: Nombre · Categoría · Precio por libra · Foto · Descripción corta (opcional) · Interruptor «Disponible hoy»
- Ayuda del precio: «Escribe el precio de una libra, sin puntos ni signos. Ejemplo: 18900.»
- **Guardar:** «Producto guardado.» · Error: «No se pudo guardar. Revisa tu conexión e inténtalo de nuevo.»
- Validaciones: «El precio debe ser mayor que cero.» · «La foto debe ser JPG, PNG o WebP de máximo 2 MB.»

---

## 7. Mensajes generales del sistema

| Caso | Mensaje |
|---|---|
| Sin conexión | Parece que no tienes internet. Revisa tu conexión e inténtalo de nuevo. |
| Error inesperado | Algo salió mal de nuestro lado. Inténtalo de nuevo en un momento. |
| Sesión vencida | Tu sesión se cerró por seguridad. Ingresa de nuevo para continuar. |
| Página privada sin permiso | Esta sección es solo para el administrador. |
| Cerrar sesión | Cerraste sesión. ¡Vuelve pronto! |
| Envío repetido (doble clic) | Ya estamos procesando tu solicitud… |

---

## 8. Página no encontrada (`404.html`)

- **Título:** Esta página no existe
- **Frase:** Puede que el enlace esté mal escrito o que la página se haya movido.
- **Botón:** Volver al catálogo

---

## 9. Correos (Brevo)

| Correo | Asunto | Texto |
|---|---|---|
| Confirmar cuenta | Activa tu cuenta en Surticarnes | Hola, {nombre}. Toca el botón para activar tu cuenta y empezar a pedir. · Botón: Activar mi cuenta · Si no creaste esta cuenta, ignora este correo. |
| Recuperar contraseña | Crea tu nueva contraseña | Hola. Recibimos una solicitud para cambiar tu contraseña. · Botón: Crear nueva contraseña · El enlace vence en 1 hora. Si no fuiste tú, ignora este correo. |
| Pedido pagado | Recibimos tu pago · Pedido #{número} | Hola, {nombre}. Tu pago de ${total} fue aprobado. Ya estamos preparando tu pedido. Te escribiremos cuando esté listo. |
| Listo para recoger | ¡Tu pedido #{número} está listo! | Hola, {nombre}. Tu pedido te espera en [DUEÑO: dirección]. Horario: [DUEÑO: horario]. Recógelo antes de [DUEÑO: plazo]. Muestra el número **#{número}** al llegar. |

Pie de todos los correos: «Surticarnes Mirador San Diego · [DUEÑO: dirección] · Recibiste este correo porque tienes una cuenta con nosotros.»

---

## 10. Política de privacidad (`privacidad.html`) — BORRADOR

> **Aviso:** borrador base según la Ley 1581 de 2012 y el Decreto 1377 de 2013. Debe revisarlo el
> dueño, y si es posible un abogado, antes de publicarse.

**Política de tratamiento de datos personales**

1. **Responsable:** [DUEÑO: nombre o razón social], [DUEÑO: NIT o cédula], [DUEÑO: dirección], correo [DUEÑO: correo], teléfono [DUEÑO: teléfono].
2. **Datos que recogemos:** nombre, celular, correo electrónico, los pedidos que haces y el estado de tus pagos. **No** recogemos ni guardamos contraseñas de Nequi, números de tarjetas ni claves bancarias.
3. **Para qué los usamos:**
   - crear y administrar tu cuenta;
   - procesar tus pedidos y pagos;
   - avisarte del estado de tu pedido;
   - atender tus preguntas y reclamos;
   - cumplir obligaciones legales y contables.
   No los vendemos ni los usamos para publicidad de terceros.
4. **Con quién los compartimos:** solo con los proveedores necesarios para prestar el servicio, que los protegen con contratos y medidas de seguridad:
   - el procesador de pagos [PASARELA: Nequi / Wompi];
   - el alojamiento del sitio y de la base de datos (Cloudflare y Supabase);
   - el envío de correos (Brevo).
   Algunos de estos servicios guardan los datos fuera de Colombia, con niveles adecuados de protección.
5. **Tus derechos:** conocer, actualizar, rectificar y suprimir tus datos; pedir prueba de tu autorización; saber cómo se usan; revocar la autorización y presentar quejas ante la Superintendencia de Industria y Comercio.
6. **Cómo ejercerlos:** escribe a [DUEÑO: correo]. Respondemos consultas en máximo 10 días hábiles y reclamos en máximo 15 días hábiles, como dice la ley.
7. **Seguridad:** tus datos se guardan con acceso restringido, conexión cifrada y permisos que impiden que otros clientes vean tu información.
8. **Cuánto tiempo los guardamos:** mientras tengas tu cuenta y durante el tiempo que exijan las normas contables y tributarias.
9. **Vigencia:** desde [fecha de publicación]. Si cambia, lo avisaremos en el sitio.

---

## 11. Condiciones de compra (`condiciones.html`) — BORRADOR

> **Aviso:** varios puntos dependen de las respuestas del dueño (preguntas de la Fase 1, sección 4).

1. **Quién vende:** [DUEÑO: nombre o razón social y NIT], [DUEÑO: dirección].
2. **Pedidos:** se hacen solo con cuenta registrada. Cantidad mínima por producto: media libra (250 g). Libra = 500 g. [DUEÑO: pedido mínimo o máximo, si hay.]
3. **Precios:** en pesos colombianos, con IVA incluido si aplica [DUEÑO: confirmar]. El precio que vale es el que aparece al confirmar el pago.
4. **Pago:** solo en línea con Nequi [PASARELA]. El pedido se confirma cuando el pago se aprueba.
5. **Peso:** se cobra exactamente la cantidad que pides. [CONFIRMAR: tolerancia de peso al cortar, si la hay.]
6. **Recogida:** en la tienda, en el horario [DUEÑO: horario], cuando el pedido esté «Listo para recoger». Tiempo de preparación: [DUEÑO]. Plazo para recogerlo: [DUEÑO]. Si no se recoge a tiempo: [DUEÑO].
7. **Cancelaciones y devoluciones de dinero:** [DUEÑO: si se permiten, hasta cuándo y cómo se devuelve el dinero].
8. **Calidad:** si tienes un reclamo sobre tu producto, avísanos al recogerlo o [DUEÑO: plazo y medio de contacto]. (Al ser un alimento perecedero, se aplican las excepciones al derecho de retracto del Estatuto del Consumidor, Ley 1480 de 2011.)
9. **Contacto:** [DUEÑO: teléfono, WhatsApp y correo].
