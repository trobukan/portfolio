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

type Project struct {
	Name        string
	Description string
	URL         string
	Link        string
}

type Fact struct {
	Key   string
	Value string
}

type Contact struct {
	Label    string
	Href     string
	Value    string
	External bool
}

type Skill struct {
	Name string
	Col  int
	Row  int
	Cols int
	Rows int
}

type Cell struct{}

type Portfolio struct {
	Title        string
	Brand        string
	Name         string
	Kicker       string
	Bio          string
	Tagline      string
	Availability string
	Email        string
	GitHub       string
	GitHubURL    string
	Skills       []Skill
	Cells        []Cell
	Goal         string
	Facts        []Fact
	Projects     []Project
	ProjectsNote string
	Contacts     []Contact
	FooterNote   string
	Copyright    string
}

//go:embed templates/index.html assets/fonts/*.woff2
var files embed.FS

var fontFiles = []string{"jetbrains-mono-normal.woff2", "jetbrains-mono-italic.woff2"}

func main() {
	out := flag.String("out", "", "write the rendered HTML to this file and exit")
	flag.Parse()

	data := Portfolio{
		Title:        "João Vitor | Trobukan — Portafolio",
		Brand:        "joao vitor | trobukan",
		Name:         "João Vitor",
		Kicker:       "// desarrollador backend · golang",
		Bio:          "Desarrollador backend brasileño especializado en Go. Construyo herramientas CLI y servicios simples, con foco en código claro y fácil de mantener. Además, trabajo todos los días en Linux (Void Linux) y Neovim.",
		Tagline:      "código claro, herramientas simples y un buen terminal.",
		Availability: "disponible para trabajo remoto o reubicación",
		Email:        "trobukan@proton.me",
		GitHub:       "github.com/trobukan",
		GitHubURL:    "https://github.com/trobukan",
		Skills: []Skill{
			{Name: "golang", Col: 5, Row: 3, Cols: 3, Rows: 3},
			{Name: "linux", Col: 1, Row: 2, Cols: 2, Rows: 2},
			{Name: "docker", Col: 8, Row: 4, Cols: 3, Rows: 2},
			{Name: "html5", Col: 10, Row: 1, Cols: 2, Rows: 1},
			{Name: "lua", Col: 2, Row: 5, Cols: 2, Rows: 1},
			{Name: "nvim", Col: 3, Row: 2, Cols: 1, Rows: 2},
			{Name: "postgres", Col: 11, Row: 5, Cols: 2, Rows: 2},
			{Name: "git", Col: 10, Row: 2, Cols: 2, Rows: 1},
		},
		Cells: make([]Cell, 12*6),
		Goal:  "Busco una oportunidad profesional en Chile. Quiero establecerme en el país, por lo que mi intención es de largo plazo. Estoy abierto a trabajo remoto o reubicación.",
		Facts: []Fact{
			{Key: "modalidad", Value: "remoto · reubicación"},
			{Key: "disponibilidad", Value: "inmediata"},
			{Key: "intención", Value: "largo plazo"},
			{Key: "idiomas", Value: "portugués (nativo) · español · inglés"},
		},
		Projects: []Project{
			{
				Name:        "docv",
				Description: "Visualizador CLI de documentación local en Go.",
				URL:         "https://github.com/trobukan/docv",
				Link:        "github.com/trobukan/docv",
			},
		},
		ProjectsNote: "// más proyectos próximamente",
		Contacts: []Contact{
			{Label: "email", Href: "mailto:trobukan@proton.me", Value: "trobukan@proton.me"},
			{Label: "github", Href: "https://github.com/trobukan", Value: "github.com/trobukan", External: true},
		},
		FooterNote: "hecho con Go (net/http + html/template)",
		Copyright:  "© 2026 joão vitor",
	}

	tmpl := template.Must(template.ParseFS(files, "templates/index.html"))

	if *out != "" {
		if err := writePage(*out, tmpl, data); err != nil {
			fmt.Fprintf(os.Stderr, "Error: %v\n", err)
			os.Exit(1)
		}
		return
	}

	mux := http.NewServeMux()

	mux.HandleFunc("GET /{$}", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "text/html; charset=utf-8")
		tmpl.Execute(w, data)
	})

	mux.HandleFunc("GET /health", func(w http.ResponseWriter, r *http.Request) {
		w.Write([]byte("ok"))
	})

	fontFS, err := fs.Sub(files, "assets/fonts")
	if err != nil {
		fmt.Fprintf(os.Stderr, "Error: %v\n", err)
		os.Exit(1)
	}

	mux.Handle("GET /fonts/", http.StripPrefix("/fonts/", http.FileServerFS(fontFS)))

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	fmt.Printf("corriendo en el puerto: %s\n", port)
	if err := http.ListenAndServe(":"+port, mux); err != nil {
		fmt.Printf("Error: %v\n", err)
	}
}

func writePage(path string, tmpl *template.Template, data Portfolio) error {
	var buf bytes.Buffer
	if err := tmpl.Execute(&buf, data); err != nil {
		return fmt.Errorf("render template: %w", err)
	}
	if err := os.MkdirAll(filepath.Dir(path), 0o755); err != nil {
		return fmt.Errorf("create output directory: %w", err)
	}
	if err := os.WriteFile(path, buf.Bytes(), 0o644); err != nil {
		return fmt.Errorf("write output file: %w", err)
	}
	fontsDir := filepath.Join(filepath.Dir(path), "fonts")
	if err := os.MkdirAll(fontsDir, 0o755); err != nil {
		return fmt.Errorf("create fonts directory: %w", err)
	}
	for _, name := range fontFiles {
		font, err := files.ReadFile("assets/fonts/" + name)
		if err != nil {
			return fmt.Errorf("read embedded font %s: %w", name, err)
		}
		if err := os.WriteFile(filepath.Join(fontsDir, name), font, 0o644); err != nil {
			return fmt.Errorf("write output font %s: %w", name, err)
		}
	}
	return nil
}
