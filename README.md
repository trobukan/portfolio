# portfolio

Portafolio personal de João Vitor (Trobukan), generado con Go y desplegado como sitio estático en Cloudflare Workers.

## Correr local

```sh
go run .
```

Queda en `http://localhost:8080` (o el puerto que pongas en `PORT`).

## Generar el sitio estático

```sh
go run . -out public/index.html
```

El HTML generado queda en `public/index.html`.

## Cloudflare Workers Builds

Configuración del proyecto:

- Build command: `go run . -out public/index.html`
- Deploy command: `npx wrangler deploy`
- Root directory: `/`
- Build variable: `GO_VERSION=1.27.3`

El directorio de assets (`./public`) está configurado en `wrangler.jsonc`.
