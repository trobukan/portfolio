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

//go:embed templates/index.html assets
var files embed.FS

func main() {
	out := flag.String("out", "", "write the rendered site to this file and exit")
	flag.Parse()

	assetsFS, err := fs.Sub(files, "assets")
	if err != nil {
		fmt.Fprintf(os.Stderr, "Error: %v\n", err)
		os.Exit(1)
	}

	tmpl := template.Must(template.ParseFS(files, "templates/index.html"))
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
		tmpl.Execute(w, data)
	})

	mux.HandleFunc("GET /health", func(w http.ResponseWriter, r *http.Request) {
		w.Write([]byte("ok"))
	})

	mux.Handle("GET /assets/", http.StripPrefix("/assets/", http.FileServerFS(assetsFS)))

	return mux
}

func writeSite(path string, tmpl *template.Template, data Portfolio, assetsFS fs.FS) error {
	var buf bytes.Buffer
	if err := tmpl.Execute(&buf, data); err != nil {
		return fmt.Errorf("render template: %w", err)
	}

	dir := filepath.Dir(path)
	if err := os.MkdirAll(dir, 0o755); err != nil {
		return fmt.Errorf("create output directory: %w", err)
	}
	if err := os.WriteFile(path, buf.Bytes(), 0o644); err != nil {
		return fmt.Errorf("write output file: %w", err)
	}
	if err := os.CopyFS(filepath.Join(dir, "assets"), assetsFS); err != nil {
		return fmt.Errorf("write assets: %w", err)
	}
	return nil
}
