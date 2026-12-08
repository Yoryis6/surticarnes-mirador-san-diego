# Arquitectura del sistema — Surticarnes Mirador San Diego

Resumen corto para orientarse. La fuente completa y obligatoria es `CLAUDE.md` (y su copia `AGENTS.md`); si algo de aquí no coincide, manda `CLAUDE.md`.

## Qué es
Tienda en línea de la carnicería Surticarnes Mirador San Diego para los vecinos del barrio: catálogo público con precios por libra y pedidos (desde media libra) que el cliente registrado paga con Nequi y recoge en la tienda.

## Cómo está hecho
- Stack: páginas HTML/CSS estáticas + JavaScript propio, Supabase (base de datos, cuentas y funciones del servidor), Cloudflare Pages, correos con Brevo, pagos con Nequi (integración por definir).
- Páginas (propuesta; se confirma en la Fase 1):
  - Públicas: inicio con catálogo y precios (`index.html`), ingresar / registrarse (`ingresar.html`), políticas (privacidad y términos).
  - Privadas (sesión + RLS, `no-store` y `noindex`): `mi-cuenta` (carrito, pago y pedidos del cliente) y `panel` (administrador).
- Código propio: `public/js/` · Estilos: `public/css/` · Imágenes: `public/img/` · Datos públicos: `public/data/`.
- Archivos que no se editan a mano: `dist/`, `build/`, las migraciones ya aplicadas, `LEEME-PLANTILLA.md` y `originales/` (los mismos de `.claude/hooks/proteger.py`).

## Publicación
`bash scripts/build-site.sh` arma `dist/`; Cloudflare Pages publica solo cada envío a `main`. GitHub Actions: `mantenimiento.yml` (revisiones automáticas, ver `docs/mantenimiento.md`).

## Datos (Supabase)
- Tablas (migración `20261207120000_tienda_inicial.sql`):
  - `perfiles`: nombre, celular y `es_admin`; se crea solo al registrarse.
  - `productos`: precio por libra, `disponible` (falso = agotado) y `visible` (falso = oculto).
  - `pedidos`: número, total, estado y fechas de cada estado.
  - `pedido_items`: cantidad en medias libras y copia del nombre y del precio del momento.
- Funciones del servidor:
  - `crear_pedido(items, indicaciones)`: valida y calcula el total con los precios de la base, y permite un solo pedido sin pagar a la vez.
  - `cambiar_estado_pedido(pedido, estado)`: solo el administrador, con los pasos pagado → listo → entregado, o cancelado.
  - `es_admin()`: dice si quien llama es el administrador.
- Roles de usuario: visitante (ve el catálogo), cliente registrado (hace y ve sus propios pedidos) y un administrador (productos, precios y estados).
- El total y el estado «pagado» los pone el servidor: el total con una función de la base y el pago con una función de Supabase que recibe la confirmación de Nequi.
- Seguridad: RLS en todas las tablas; pruebas en `supabase/tests/permisos.sql`.
- Migraciones en `supabase/migrations/` (una nueva por cada cambio; las aplicadas no se tocan).
