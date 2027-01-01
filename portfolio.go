package main

type Project struct {
	Slug        string
	Name        string
	Description string
	Stack       string
	Status      string
	Solved      string
	URL         string
	Link        string
	DemoURL     string
}

func (p Project) Path() string {
	return "/proyectos/" + p.Slug + "/"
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
	Name    string
	Title   string
	Kicker  string
	Bullets []string
	Note    string
	Col     int
	Row     int
	Cols    int
	Rows    int
}

type Cell struct{}

type Portfolio struct {
	SiteURL      string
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

func portfolioData() Portfolio {
	return Portfolio{
		SiteURL:      "https://trobukan.pages.dev",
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
			{
				Name:    "golang",
				Title:   "Go",
				Kicker:  "// lenguaje",
				Bullets: []string{"Backend y servicios", "Herramientas CLI", "Proyectos: docv y Loglens"},
				Note:    "Mi lenguaje principal.",
				Col:     5, Row: 3, Cols: 3, Rows: 3,
			},
			{
				Name:    "linux",
				Title:   "Linux",
				Kicker:  "// sistema",
				Bullets: []string{"Uso diario", "Distro: Void Linux"},
				Note:    "Donde trabajo todos los días.",
				Col:     1, Row: 2, Cols: 2, Rows: 2,
			},
			{
				Name:    "docker",
				Title:   "Docker",
				Kicker:  "// herramienta",
				Bullets: []string{"Empaquetar aplicaciones", "Entornos reproducibles"},
				Note:    "El mismo entorno en cada máquina.",
				Col:     8, Row: 4, Cols: 3, Rows: 2,
			},
			{
				Name:    "html5",
				Title:   "HTML5",
				Kicker:  "// web",
				Bullets: []string{"Estructura de páginas", "Templates de este sitio"},
				Note:    "La base de la web.",
				Col:     10, Row: 1, Cols: 2, Rows: 1,
			},
			{
				Name:    "lua",
				Title:   "Lua",
				Kicker:  "// lenguaje",
				Bullets: []string{"Scripts y configuración"},
				Note:    "Pequeño y fácil de integrar.",
				Col:     2, Row: 5, Cols: 2, Rows: 1,
			},
			{
				Name:    "nvim",
				Title:   "Neovim",
				Kicker:  "// editor",
				Bullets: []string{"Uso diario", "Se configura con Lua"},
				Note:    "Todo desde el teclado.",
				Col:     3, Row: 2, Cols: 1, Rows: 2,
			},
			{
				Name:    "postgres",
				Title:   "PostgreSQL",
				Kicker:  "// base de datos",
				Bullets: []string{"Datos relacionales", "Consultas SQL"},
				Note:    "Para guardar lo importante.",
				Col:     11, Row: 5, Cols: 2, Rows: 2,
			},
			{
				Name:    "git",
				Title:   "Git",
				Kicker:  "// herramienta",
				Bullets: []string{"Control de versiones", "Historial de cambios"},
				Note:    "Siempre se puede volver atrás.",
				Col:     10, Row: 2, Cols: 2, Rows: 1,
			},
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
				Slug:        "rutcl",
				Name:        "rutcl",
				Description: "Biblioteca para validar y formatear el RUT chileno.",
				Stack:       "V · librería · sin dependencias",
				Status:      "activo",
				Solved:      "Calcula el dígito verificador con módulo 11, oculta parte del RUT en registros y genera datos de prueba.",
				URL:         "https://github.com/trobukan/rutcl",
				Link:        "github.com/trobukan/rutcl",
			},
			{
				Slug:        "docv",
				Name:        "docv",
				Description: "Lector de documentación instalada en Linux.",
				Stack:       "Go · net/http · Markdown · Linux",
				Status:      "alfa",
				Solved:      "Permite buscar paquetes en /usr/share/doc y leer sus archivos Markdown sin conexión desde el navegador.",
				URL:         "https://github.com/trobukan/docv",
				Link:        "github.com/trobukan/docv",
			},
			{
				Slug:        "loglens",
				Name:        "Loglens",
				Description: "Analizador de registros HTTP para la terminal.",
				Stack:       "Go · CLI · JSONL",
				Status:      "publicado",
				Solved:      "Procesa registros línea por línea e identifica las cinco rutas con más errores 4xx y 5xx, incluso si hay líneas dañadas.",
				URL:         "https://github.com/trobukan/loglens",
				Link:        "github.com/trobukan/loglens",
			},
			{
				Slug:        "linkcheck",
				Name:        "Linkcheck",
				Description: "Verificador de enlaces rotos para proyectos de software.",
				Stack:       "Go · net/http · concurrencia",
				Status:      "publicado",
				Solved:      "Comprueba en paralelo los enlaces de este portafolio. El límite de peticiones simultáneas evita saturar un sitio sin obligar a revisar los enlaces de a uno.",
				URL:         "https://github.com/trobukan/linkcheck",
				Link:        "github.com/trobukan/linkcheck",
				DemoURL:     "https://github.com/trobukan/portfolio/actions/runs/53159496462",
			},
		},
		ProjectsNote: "// más código en github.com/trobukan",
		Contacts: []Contact{
			{Label: "email", Href: "mailto:trobukan@proton.me", Value: "trobukan@proton.me"},
			{Label: "github", Href: "https://github.com/trobukan", Value: "github.com/trobukan", External: true},
		},
		FooterNote: "hecho con Go (net/http + html/template)",
		Copyright:  "© 2026 joão vitor",
	}
}
