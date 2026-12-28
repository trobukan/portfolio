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
)

//go:embed templates assets
var files embed.FS

func main() {
	out := flag.String("out", "", "write the rendered site to this file and exit")
	flag.Parse()

	assetsFS, err := fs.Sub(files, "assets")
	if err != nil {
		fmt.Fprintf(os.Stderr, "Error: %v\n", err)
		os.Exit(1)
	}

	tmpl := template.Must(template.ParseFS(files, "templates/index.html", "templates/cv.html"))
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

	mux.HandleFunc("GET /{$}", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "text/html; charset=utf-8")
		tmpl.ExecuteTemplate(w, "index.html", data)
	})

	mux.HandleFunc("GET /cv", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "text/html; charset=utf-8")
		tmpl.ExecuteTemplate(w, "cv.html", data)
	})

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
</urlset>
`, data.SiteURL, data.SiteURL)
}

func writeSite(path string, tmpl *template.Template, data Portfolio, assetsFS fs.FS) error {
	var buf bytes.Buffer
	if err := tmpl.ExecuteTemplate(&buf, "index.html", data); err != nil {
		return fmt.Errorf("render index template: %w", err)
	}

	dir := filepath.Dir(path)
	if err := os.MkdirAll(dir, 0o755); err != nil {
		return fmt.Errorf("create output directory: %w", err)
	}
	if err := os.WriteFile(path, buf.Bytes(), 0o644); err != nil {
		return fmt.Errorf("write output file: %w", err)
	}

	var cvBuf bytes.Buffer
	if err := tmpl.ExecuteTemplate(&cvBuf, "cv.html", data); err != nil {
		return fmt.Errorf("render cv template: %w", err)
	}
	cvDir := filepath.Join(dir, "cv")
	if err := os.MkdirAll(cvDir, 0o755); err != nil {
		return fmt.Errorf("create cv directory: %w", err)
	}
	if err := os.WriteFile(filepath.Join(cvDir, "index.html"), cvBuf.Bytes(), 0o644); err != nil {
		return fmt.Errorf("write cv file: %w", err)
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
