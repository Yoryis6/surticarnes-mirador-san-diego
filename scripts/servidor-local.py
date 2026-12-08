"""Servidor local para revisar el sitio antes de publicarlo.

Imita lo que hace Cloudflare Pages:
  * /ingresar abre ingresar.html (direcciones sin «.html»).
  * Aplica las cabeceras del bloque «/*» de _headers, incluida la CSP, para que un
    script o conexión bloqueada se note aquí y no después de publicar.

Uso (dentro de la carpeta del proyecto):
    python scripts/servidor-local.py
y abrir http://127.0.0.1:8765 en el navegador. Para apagarlo: Ctrl + C.
"""

import http.server
import os
import pathlib
import socketserver

RAIZ = pathlib.Path(__file__).resolve().parent.parent
PUERTO = 8765


def leer_cabeceras():
    """Lee las cabeceras del bloque «/*» de _headers."""
    cabeceras = []
    dentro = False
    for linea in (RAIZ / "_headers").read_text(encoding="utf-8").splitlines():
        if not linea.strip() or linea.lstrip().startswith("#"):
            continue
        if not linea.startswith((" ", "\t")):
            dentro = linea.strip() == "/*"
            continue
        if dentro and ":" in linea:
            nombre, valor = linea.strip().split(":", 1)
            valor = valor.strip()
            if nombre == "Strict-Transport-Security":
                continue  # solo tiene sentido con https
            if nombre == "Content-Security-Policy":
                # En http://127.0.0.1 no hay https al que subir las peticiones.
                valor = valor.replace("; upgrade-insecure-requests", "")
            cabeceras.append((nombre, valor))
    return cabeceras


CABECERAS = leer_cabeceras()


class Manejador(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(RAIZ), **kwargs)

    def translate_path(self, path):
        ruta = super().translate_path(path)
        # Dirección sin extensión: probar con «.html», como Cloudflare.
        if not os.path.exists(ruta) and os.path.exists(ruta + ".html"):
            return ruta + ".html"
        return ruta

    def end_headers(self):
        for nombre, valor in CABECERAS:
            self.send_header(nombre, valor)
        # Sin caché local: cada recarga muestra el último cambio.
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


class Servidor(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True


if __name__ == "__main__":
    with Servidor(("127.0.0.1", PUERTO), Manejador) as servidor:
        print(f"Sitio en http://127.0.0.1:{PUERTO}  (Ctrl + C para apagar)")
        servidor.serve_forever()
