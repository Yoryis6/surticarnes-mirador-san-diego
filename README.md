# Surticarnes Mirador San Diego

Tienda en línea de la carnicería para los vecinos del barrio Mirador San Diego: catálogo con
precios, pedidos desde media libra para clientes registrados, pago con Nequi y recogida en la tienda.

Reglas del proyecto en `CLAUDE.md`; mantenimiento en `docs/mantenimiento.md`.

## Estructura

| Carpeta o archivo | Para qué sirve |
|---|---|
| `*.html` (raíz) | Páginas del sitio |
| `public/js/`, `public/css/`, `public/img/`, `public/data/` | Código, estilos, imágenes y datos públicos |
| `scripts/build-site.sh` | Arma la carpeta `dist/` que publica Cloudflare Pages |
| `supabase/migrations/` | Cambios de la base de datos, en orden |
| `supabase/tests/permisos.sql` | Ataques simulados a la base de datos |
| `tests/` | Pruebas automáticas de Python |
| `docs/` | Mantenimiento y pruebas de seguridad |
| `_headers`, `_redirects`, `robots.txt` | Seguridad, redirecciones y buscadores |
| `CLAUDE.md` / `AGENTS.md` | Reglas para Claude Code y Codex |
| `.claude/` | Protecciones y habilidades de Claude Code |
| `.github/` | Mantenimiento automático y Dependabot |
