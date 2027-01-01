# João Vitor · Backend developer

[![Go version](https://img.shields.io/github/go-mod/go-version/trobukan/portfolio?style=flat-square&color=7985D2)](go.mod)

I build command-line tools and backend services in Go. My portfolio brings
together my projects, the tools I use on Linux, and my CV. Both the site and
the CV are in Spanish.

**[Visit my portfolio](https://trobukan.pages.dev/)** · **[Read my CV](https://trobukan.pages.dev/cv)**

| Home | Interactive terminal |
|---|---|
| [![Introduction and skills inventory](docs/home.png)](docs/home.png) | [![Terminal showing the output of whoami and ls](docs/terminal.png)](docs/terminal.png) |

## Featured projects

- [rutcl](https://github.com/trobukan/rutcl) — a V library for validating, formatting and masking Chilean RUT identifiers. [Try the browser demo](https://trobukan.pages.dev/proyectos/rutcl/).
- [docv](https://github.com/trobukan/docv) — a local browser for Linux package documentation with offline Markdown rendering. [Explore a sample package](https://trobukan.pages.dev/proyectos/docv/).
- [Loglens](https://github.com/trobukan/loglens) — a Go CLI that ranks HTTP routes by error count while reading JSONL logs line by line. [See a sample report](https://trobukan.pages.dev/proyectos/loglens/).
- [Linkcheck](https://github.com/trobukan/linkcheck) — a concurrent link checker that verifies project links in the [daily monitor](.github/workflows/monitor.yml). [See the demo](https://trobukan.pages.dev/proyectos/linkcheck/).

## Explore the site

Select `>_` in the header and type `help` for the available commands.
Try `whoami` for a short introduction, `projects` to jump to my work, or `cv`
to open my résumé. The terminal runs a fixed set of commands in the browser.
You can also drag the tiles in the skills section to rearrange them.

## How it works

The same Go program serves the site during development and exports static
files for Cloudflare Pages. Both modes render the portfolio and CV from
[shared data](portfolio.go) using `html/template`. Go embeds the templates
and assets at build time, so production only needs the exported files.

## Run locally

With Git and Go 1.27.3 or later:

```sh
git clone https://github.com/trobukan/portfolio.git
cd portfolio
go run .
```

Open [localhost:8080](http://localhost:8080) or [localhost:8080/cv](http://localhost:8080/cv).
Set `PORT` to change the listening port. The development server also exposes
`GET /health`, which returns `ok`.

For automatic rebuilds, run `air` instead of `go run .` if you have
[Air](https://github.com/air-verse/air) installed. The [configuration](.air.toml)
watches Go, HTML, CSS and JavaScript files.

## Build and deploy

Start with a fresh output directory. The exporter copies embedded assets
without overwriting existing files.

```sh
go run . -out public/index.html
```

The output includes `index.html`, `cv/index.html`, each demo under
`proyectos/<project>/index.html`, `robots.txt`, `sitemap.xml` and `assets/`.
Cloudflare Pages serves the contents of `public/`.

| Cloudflare Pages setting | Value |
|---|---|
| Production branch | `main` |
| Framework preset | None |
| Root directory | `/` |
| Build command | `go run . -out public/index.html` |
| Output directory | `public` |
| Build variable | `GO_VERSION=1.27.3` |

## Project structure

| Path | Purpose |
|---|---|
| `main.go` | HTTP routes, static export, sitemap and robots.txt |
| `portfolio.go` | Portfolio content and data types |
| `templates/` | Home and CV templates |
| `assets/styles.css` | Layout, skills inventory and terminal styles |
| `assets/app.js` | Skills inventory and page interactions |
| `assets/terminal.js` | Browser terminal and navigation commands |
| `assets/rutcl.js` | Local JavaScript demo of rutcl's generation, validation and masking rules |
| `assets/fonts/` | Self-hosted JetBrains Mono fonts |
