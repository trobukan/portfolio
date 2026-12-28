# portfolio

Portafolio personal de João Vitor (Trobukan), generado con Go y desplegado como sitio estático en Cloudflare Pages.

## Correr local

```sh
go run .
```

Queda en `http://localhost:8080` (o el puerto que pongas en `PORT`).

## Recarga en vivo con Air

```sh
air
```

La configuración está en `.air.toml`: recompila al cambiar los archivos `.go`, las plantillas `.html` o los assets `.css` / `.js`, y reinicia el servidor automáticamente. `air` queda corriendo en primer plano; usa otra terminal para probar los cambios.

## Estructura

- `main.go`: servidor HTTP y exportación estática.
- `portfolio.go`: modelos y contenido del portafolio.
- `templates/index.html`: plantilla HTML.
- `assets/styles.css`: estilos del sitio, del inventario, del terminal y del buscaminas.
- `assets/app.js`: interacciones del inventario.
- `assets/terminal.js`: terminal de navegación (`>_`) y buscaminas secreto (`mines`).
- `assets/fonts/`: fuentes JetBrains Mono autoalojadas.

## Generar el sitio estático

```sh
go run . -out public/index.html
```

El HTML generado queda en `public/index.html` y los assets se copian a `public/assets/`.

## Cloudflare Pages

Configuración del proyecto:

- Production branch: `main`
- Framework preset: `None`
- Build command: `go run . -out public/index.html`
- Build output directory: `public`
- Root directory: `/`
- Build variable: `GO_VERSION=1.27.3`
