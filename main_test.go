package main

import (
	"bytes"
	"html/template"
	"io/fs"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"
)

func TestProjectPages(t *testing.T) {
	tmpl := template.Must(template.ParseFS(files, "templates/*.html"))
	assets, err := fs.Sub(files, "assets")
	if err != nil {
		t.Fatal(err)
	}
	data := portfolioData()
	dir := t.TempDir()
	if err := writeSite(filepath.Join(dir, "index.html"), tmpl, data, assets); err != nil {
		t.Fatal(err)
	}
	mux := newMux(tmpl, data, assets)

	get := func(path string) *httptest.ResponseRecorder {
		w := httptest.NewRecorder()
		mux.ServeHTTP(w, httptest.NewRequest(http.MethodGet, path, nil))
		return w
	}
	home := get("/").Body.String()
	sitemap := get("/sitemap.xml").Body.String()
	for _, tc := range []struct {
		slug, demo string
	}{
		{"rutcl", "Generar RUT de ejemplo"},
		{"docv", "3. Leer sin conexión"},
		{"loglens", "Líneas inválidas: 1"},
		{"linkcheck", "tiempo agotado  /slow"},
	} {
		t.Run(tc.slug, func(t *testing.T) {
			route := "/proyectos/" + tc.slug + "/"
			local := get(route)
			if local.Code != http.StatusOK || !strings.Contains(local.Body.String(), tc.demo) {
				t.Fatalf("GET %s: estado %d; se esperaba la demo %q", route, local.Code, tc.demo)
			}
			exported, err := os.ReadFile(filepath.Join(dir, "proyectos", tc.slug, "index.html"))
			if err != nil {
				t.Fatal(err)
			}
			if !bytes.Equal(local.Body.Bytes(), exported) {
				t.Error("la página exportada difiere de la que sirve Go")
			}
			if !strings.Contains(home, `href="`+route+`"`) ||
				!strings.Contains(home, `id="`+tc.slug+`-demo"`) {
				t.Error("falta el enlace de la portada o su ancla")
			}
			if !strings.Contains(sitemap, "<loc>"+data.SiteURL+route+"</loc>") {
				t.Error("falta el enlace en el sitemap")
			}
		})
	}
	if status := get("/proyectos/no-existe/").Code; status != http.StatusNotFound {
		t.Errorf("ruta desconocida: estado %d, se esperaba 404", status)
	}
}
