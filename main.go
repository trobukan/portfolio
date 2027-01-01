package main

import (
	"bytes"
	"embed"
	"flag"
	"fmt"
	"html/template"
	"io/fs"
	"net/http"
	"os"
	"path/filepath"
	"strings"
)

//go:embed templates assets
var files embed.FS

type projectPage struct {
	Brand, SiteURL string
	Project
}

func main() {
	out := flag.String("out", "", "write the rendered site to this file and exit")
	flag.Parse()

	assetsFS, err := fs.Sub(files, "assets")
	if err != nil {
		fmt.Fprintf(os.Stderr, "Error: %v\n", err)
		os.Exit(1)
	}

	tmpl := template.Must(template.ParseFS(files, "templates/*.html"))
	data := portfolioData()

	if *out != "" {
		if err := writeSite(*out, tmpl, data, assetsFS); err != nil {
			fmt.Fprintf(os.Stderr, "Error: %v\n", err)
			os.Exit(1)
		}
		return
	}

	mux := newMux(tmpl, data, assetsFS)

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	fmt.Printf("corriendo en el puerto: %s\n", port)
	if err := http.ListenAndServe(":"+port, mux); err != nil {
		fmt.Printf("Error: %v\n", err)
	}
}

func newMux(tmpl *template.Template, data Portfolio, assetsFS fs.FS) *http.ServeMux {
	mux := http.NewServeMux()

	page := func(pattern, name string, view any) {
		mux.HandleFunc(pattern, func(w http.ResponseWriter, r *http.Request) {
			w.Header().Set("Content-Type", "text/html; charset=utf-8")
			tmpl.ExecuteTemplate(w, name, view)
		})
	}
	page("GET /{$}", "index.html", data)
	page("GET /cv", "cv.html", data)
	for _, project := range data.Projects {
		page("GET "+project.Path()+"{$}", "project.html", projectPage{data.Brand, data.SiteURL, project})
	}

	mux.HandleFunc("GET /health", func(w http.ResponseWriter, r *http.Request) {
		w.Write([]byte("ok"))
	})

	mux.Handle("GET /assets/", http.StripPrefix("/assets/", http.FileServerFS(assetsFS)))

	mux.HandleFunc("GET /robots.txt", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "text/plain; charset=utf-8")
		fmt.Fprint(w, robotsTxt(data))
	})

	mux.HandleFunc("GET /sitemap.xml", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/xml; charset=utf-8")
		fmt.Fprint(w, sitemapXML(data))
	})

	return mux
}

func robotsTxt(data Portfolio) string {
	return fmt.Sprintf("User-agent: *\nAllow: /\n\nSitemap: %s/sitemap.xml\n", data.SiteURL)
}

func sitemapXML(data Portfolio) string {
	var projects strings.Builder
	for _, project := range data.Projects {
		fmt.Fprintf(&projects, "\t<url>\n\t\t<loc>%s%s</loc>\n\t</url>\n", data.SiteURL, project.Path())
	}
	return fmt.Sprintf(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
	<url>
		<loc>%s/</loc>
		<changefreq>monthly</changefreq>
		<priority>1.0</priority>
	</url>
	<url>
		<loc>%s/cv</loc>
		<changefreq>monthly</changefreq>
		<priority>0.8</priority>
	</url>
%s</urlset>
`, data.SiteURL, data.SiteURL, projects.String())
}

func writeSite(path string, tmpl *template.Template, data Portfolio, assetsFS fs.FS) error {
	dir := filepath.Dir(path)
	if err := writePage(path, tmpl, "index.html", data); err != nil {
		return err
	}
	if err := writePage(filepath.Join(dir, "cv", "index.html"), tmpl, "cv.html", data); err != nil {
		return err
	}
	for _, project := range data.Projects {
		file := filepath.Join(dir, strings.TrimPrefix(project.Path(), "/"), "index.html")
		if err := writePage(file, tmpl, "project.html", projectPage{data.Brand, data.SiteURL, project}); err != nil {
			return err
		}
	}

	if err := os.WriteFile(filepath.Join(dir, "robots.txt"), []byte(robotsTxt(data)), 0o644); err != nil {
		return fmt.Errorf("write robots.txt: %w", err)
	}
	if err := os.WriteFile(filepath.Join(dir, "sitemap.xml"), []byte(sitemapXML(data)), 0o644); err != nil {
		return fmt.Errorf("write sitemap.xml: %w", err)
	}
	if err := os.CopyFS(filepath.Join(dir, "assets"), assetsFS); err != nil {
		return fmt.Errorf("write assets: %w", err)
	}
	return nil
}

func writePage(path string, tmpl *template.Template, name string, data any) error {
	var output bytes.Buffer
	if err := tmpl.ExecuteTemplate(&output, name, data); err != nil {
		return fmt.Errorf("render %s: %w", path, err)
	}
	if err := os.MkdirAll(filepath.Dir(path), 0o755); err != nil {
		return fmt.Errorf("create directory for %s: %w", path, err)
	}
	if err := os.WriteFile(path, output.Bytes(), 0o644); err != nil {
		return fmt.Errorf("write %s: %w", path, err)
	}
	return nil
}
