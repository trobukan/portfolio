// Inventario de habilidades, copiar email y utilidades del sitio.
(() => {
	'use strict';

	// Al cargar otra página, el navegador puede marcar el destino como
	// :focus-visible aunque la navegación se haya iniciado con ratón o toque.
	const projectsPointerKey = 'portfolio:projects-pointer-entry';
	try {
		const pointerArrival = sessionStorage.getItem(projectsPointerKey);
		sessionStorage.removeItem(projectsPointerKey);
		const projects = document.getElementById('proyectos');
		if (pointerArrival && projects && location.hash === '#proyectos') {
			projects.setAttribute('data-pointer-arrival', '');
			projects.addEventListener('blur', () => projects.removeAttribute('data-pointer-arrival'), { once: true });
		}
	} catch { /* Se conserva el foco nativo si el almacenamiento no está disponible. */ }

	for (const link of document.querySelectorAll('a[href="/#proyectos"]')) {
		link.addEventListener('click', event => {
			if (!event.detail || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
			try { sessionStorage.setItem(projectsPointerKey, '1'); }
			catch { /* El enlace funciona sin almacenamiento. */ }
		});
	}

	// Copiar email y botón de imprimir CV
	const copyText = async (text) => {
		if (navigator.clipboard && window.isSecureContext) {
			await navigator.clipboard.writeText(text);
			return;
		}
		const area = document.createElement('textarea');
		area.value = text;
		area.setAttribute('readonly', '');
		area.style.position = 'fixed';
		area.style.opacity = '0';
		document.body.append(area);
		area.select();
		try {
			document.execCommand('copy');
		} finally {
			area.remove();
		}
	};

	for (const button of document.querySelectorAll('[data-copy-email]')) {
		let timer = null;
		const initialLabel = button.textContent;
		button.addEventListener('click', async () => {
			const email = button.dataset.copyEmail;
			if (!email) return;
			try {
				await copyText(email);
				button.textContent = '[ copiado! ]';
				button.classList.add('is-copied');
				clearTimeout(timer);
				timer = setTimeout(() => {
					button.textContent = initialLabel;
					button.classList.remove('is-copied');
				}, 2000);
			} catch {
				button.textContent = '[ error ]';
				clearTimeout(timer);
				timer = setTimeout(() => {
					button.textContent = initialLabel;
				}, 2000);
			}
		});
	}

	for (const button of document.querySelectorAll('[data-print]')) {
		button.addEventListener('click', () => window.print());
	}

	const COLS = 12;
	const ROWS = 6;
	const STORAGE_KEY = 'trobukan:portfolio:skills:v2';
	const TOOLTIP_GAP = 12;
	const TOOLTIP_MARGIN = 8;

	const grid = document.querySelector('.inventory');
	if (!grid) return;

	const cells = Array.from(grid.querySelectorAll('.cell'));
	const skills = Array.from(grid.querySelectorAll('.skill'));
	const layer = grid.querySelector('.inventory-items');
	const state = new Map();

	const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

	// Tooltips

	const tooltips = new Map();
	for (const el of skills) {
		const tooltip = document.getElementById(`tooltip-${el.dataset.skill}`);
		if (tooltip) tooltips.set(el, tooltip);
	}

	let activeSkill = null;
	let hoveredSkill = null;
	let focusedSkill = null;
	let drag = null;

	const positionActiveTooltip = () => {
		if (!activeSkill) return;
		const tooltip = tooltips.get(activeSkill);
		if (!tooltip || tooltip.hidden) return;
		const rect = activeSkill.getBoundingClientRect();
		const width = tooltip.offsetWidth;
		const height = tooltip.offsetHeight;
		const vw = document.documentElement.clientWidth;
		const vh = document.documentElement.clientHeight;
		const right = rect.right + TOOLTIP_GAP;
		const leftSide = rect.left - TOOLTIP_GAP - width;
		let left;
		let top;
		if (right + width <= vw - TOOLTIP_MARGIN) {
			left = right;
			top = rect.top;
		} else if (leftSide >= TOOLTIP_MARGIN) {
			left = leftSide;
			top = rect.top;
		} else {
			left = rect.left + (rect.width - width) / 2;
			const below = rect.bottom + TOOLTIP_GAP;
			const above = rect.top - TOOLTIP_GAP - height;
			if (below + height <= vh - TOOLTIP_MARGIN) {
				top = below;
			} else if (above >= TOOLTIP_MARGIN) {
				top = above;
			} else {
				top = rect.top;
			}
		}
		left = clamp(left, TOOLTIP_MARGIN, Math.max(TOOLTIP_MARGIN, vw - width - TOOLTIP_MARGIN));
		top = clamp(top, TOOLTIP_MARGIN, Math.max(TOOLTIP_MARGIN, vh - height - TOOLTIP_MARGIN));
		tooltip.style.left = `${Math.round(left)}px`;
		tooltip.style.top = `${Math.round(top)}px`;
	};

	const setActiveTooltip = (target) => {
		const next = target && tooltips.has(target) ? target : null;
		if (next === activeSkill) {
			if (next) positionActiveTooltip();
			return;
		}
		if (activeSkill) {
			const current = tooltips.get(activeSkill);
			if (current) current.hidden = true;
		}
		activeSkill = next;
		if (activeSkill) {
			const tooltip = tooltips.get(activeSkill);
			tooltip.hidden = false;
			positionActiveTooltip();
		}
	};

	const updateTooltip = () => {
		setActiveTooltip(drag ? null : hoveredSkill || focusedSkill);
	};

	window.addEventListener('resize', positionActiveTooltip);
	window.addEventListener('scroll', positionActiveTooltip, true);

	// Posiciones y persistencia

	const areaFor = (s) => `${s.row} / ${s.col} / ${s.row + s.rows} / ${s.col + s.cols}`;

	const apply = (el, s) => {
		el.dataset.col = s.col;
		el.dataset.row = s.row;
		el.dataset.cols = s.cols;
		el.dataset.rows = s.rows;
		el.style.gridArea = areaFor(s);
		if (activeSkill === el) positionActiveTooltip();
	};

	const overlaps = (a, b) =>
		a.col < b.col + b.cols &&
		a.col + a.cols > b.col &&
		a.row < b.row + b.rows &&
		a.row + a.rows > b.row;

	const asPlacement = (value) => {
		if (!value || typeof value !== 'object') return null;
		const {col, row, cols, rows} = value;
		if (![col, row, cols, rows].every(Number.isInteger)) return null;
		if (col < 1 || row < 1 || cols < 1 || rows < 1) return null;
		if (col + cols - 1 > COLS || row + rows - 1 > ROWS) return null;
		return {col, row, cols, rows};
	};

	const loadLayout = () => {
		let raw;
		try {
			raw = localStorage.getItem(STORAGE_KEY);
		} catch {
			return null;
		}
		if (!raw) return null;
		let parsed;
		try {
			parsed = JSON.parse(raw);
		} catch {
			return null;
		}
		if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
		const layout = new Map();
		const placed = [];
		for (const el of skills) {
			const placement = asPlacement(parsed[el.dataset.skill]);
			if (!placement) return null;
			if (placed.some((other) => overlaps(placement, other))) return null;
			placed.push(placement);
			layout.set(el, placement);
		}
		return layout;
	};

	const saveLayout = () => {
		const layout = {};
		for (const el of skills) {
			const s = state.get(el);
			layout[el.dataset.skill] = {col: s.col, row: s.row, cols: s.cols, rows: s.rows};
		}
		try {
			localStorage.setItem(STORAGE_KEY, JSON.stringify(layout));
		} catch { }
	};

	const canPlace = (el, col, row, cols, rows) => {
		if (col < 1 || row < 1 || col + cols - 1 > COLS || row + rows - 1 > ROWS) return false;
		const candidate = {col, row, cols, rows};
		for (const other of skills) {
			if (other === el) continue;
			if (overlaps(candidate, state.get(other))) return false;
		}
		return true;
	};

	// Resaltado y geometría de la grilla

	const clearHighlight = () => {
		for (const cell of cells) cell.classList.remove('cell--drop', 'cell--blocked');
	};

	const highlight = (col, row, cols, rows, valid) => {
		clearHighlight();
		if (!col) return;
		const className = valid ? 'cell--drop' : 'cell--blocked';
		for (let r = 0; r < rows; r++) {
			for (let c = 0; c < cols; c++) {
				const cell = cells[(row - 1 + r) * COLS + (col - 1 + c)];
				if (cell) cell.classList.add(className);
			}
		}
	};

	const geometry = () => {
		const rect = layer.getBoundingClientRect();
		const cs = getComputedStyle(layer);
		const padL = parseFloat(cs.paddingLeft) || 0;
		const padT = parseFloat(cs.paddingTop) || 0;
		const padR = parseFloat(cs.paddingRight) || 0;
		const padB = parseFloat(cs.paddingBottom) || 0;
		const gap = parseFloat(cs.columnGap) || 0;
		return {
			rect,
			padL,
			padT,
			gap,
			cellW: (rect.width - padL - padR - gap * (COLS - 1)) / COLS,
			cellH: (rect.height - padT - padB - gap * (ROWS - 1)) / ROWS,
		};
	};

	// Arrastre y rotación

	const flashDenied = (el) => {
		el.classList.add('skill--denied');
		clearTimeout(el.denyTimer);
		el.denyTimer = setTimeout(() => el.classList.remove('skill--denied'), 300);
	};

	const rotateInPlace = (el) => {
		const s = state.get(el);
		const cols = s.rows;
		const rows = s.cols;
		if (!canPlace(el, s.col, s.row, cols, rows)) {
			flashDenied(el);
			return;
		}
		s.cols = cols;
		s.rows = rows;
		apply(el, s);
		saveLayout();
	};

	const onMove = (clientX, clientY) => {
		if (!drag) return;
		const {el, geo} = drag;
		const left = clientX - drag.offsetX;
		const top = clientY - drag.offsetY;
		el.style.left = `${left}px`;
		el.style.top = `${top}px`;
		drag.lastX = clientX;
		drag.lastY = clientY;

		const inside =
			clientX >= geo.rect.left && clientX <= geo.rect.right &&
			clientY >= geo.rect.top && clientY <= geo.rect.bottom;
		if (!inside) {
			drag.candidate = null;
			clearHighlight();
			return;
		}

		const stepX = geo.cellW + geo.gap;
		const stepY = geo.cellH + geo.gap;
		const col = clamp(Math.round((left - geo.rect.left - geo.padL) / stepX) + 1, 1, COLS - drag.cols + 1);
		const row = clamp(Math.round((top - geo.rect.top - geo.padT) / stepY) + 1, 1, ROWS - drag.rows + 1);
		const valid = canPlace(el, col, row, drag.cols, drag.rows);
		drag.candidate = {col, row, cols: drag.cols, rows: drag.rows, valid};
		highlight(col, row, drag.cols, drag.rows, valid);
	};

	const rotateDragging = () => {
		if (!drag) return;
		const {el, geo} = drag;
		const cols = drag.rows;
		const rows = drag.cols;
		drag.cols = cols;
		drag.rows = rows;
		const width = cols * geo.cellW + (cols - 1) * geo.gap;
		const height = rows * geo.cellH + (rows - 1) * geo.gap;
		el.style.width = `${width}px`;
		el.style.height = `${height}px`;
		drag.offsetX = Math.min(drag.offsetX, width - 1);
		drag.offsetY = Math.min(drag.offsetY, height - 1);
		if (drag.lastX != null) onMove(drag.lastX, drag.lastY);
	};

	const endDrag = (el, cancelled) => {
		if (!drag || drag.el !== el) return;
		const {pointerId, pointerType, lastX, lastY} = drag;
		const s = state.get(el);
		let changed = false;
		if (!cancelled && drag.candidate && drag.candidate.valid) {
			s.col = drag.candidate.col;
			s.row = drag.candidate.row;
			s.cols = drag.candidate.cols;
			s.rows = drag.candidate.rows;
			changed = true;
		}
		el.classList.remove('is-dragging');
		document.body.classList.remove('is-dragging');
		el.style.left = '';
		el.style.top = '';
		el.style.width = '';
		el.style.height = '';
		apply(el, s);
		clearHighlight();
		if (changed) saveLayout();
		try {
			el.releasePointerCapture(pointerId);
		} catch { }
		drag = null;
		if (pointerType !== 'touch') {
			const under = document.elementFromPoint(lastX, lastY);
			const target = under && under.closest('.skill');
			if (target && tooltips.has(target)) hoveredSkill = target;
		}
		updateTooltip();
	};

	window.addEventListener('keydown', (e) => {
		if (!drag) return;
		if (e.key === 'r' || e.key === 'R') {
			e.preventDefault();
			rotateDragging();
		} else if (e.key === 'Escape') {
			e.preventDefault();
			endDrag(drag.el, true);
		}
	});

	// Inicialización y eventos

	for (const el of skills) {
		state.set(el, {
			col: parseInt(el.dataset.col, 10),
			row: parseInt(el.dataset.row, 10),
			cols: parseInt(el.dataset.cols, 10),
			rows: parseInt(el.dataset.rows, 10),
		});
	}

	const savedLayout = loadLayout();
	if (savedLayout) {
		for (const [el, placement] of savedLayout) state.set(el, placement);
	}

	for (const el of skills) {
		apply(el, state.get(el));

		el.addEventListener('pointerenter', (e) => {
			if (drag || e.pointerType === 'touch') return;
			hoveredSkill = el;
			updateTooltip();
		});

		el.addEventListener('pointerleave', () => {
			if (hoveredSkill === el) hoveredSkill = null;
			updateTooltip();
		});

		el.addEventListener('focus', () => {
			focusedSkill = el;
			updateTooltip();
		});

		el.addEventListener('blur', () => {
			if (focusedSkill === el) focusedSkill = null;
			updateTooltip();
		});

		el.addEventListener('pointerdown', (e) => {
			if (drag) return;
			if (e.pointerType === 'mouse' && e.button !== 0) return;
			e.preventDefault();
			const s = state.get(el);
			const rect = el.getBoundingClientRect();
			drag = {
				el,
				pointerId: e.pointerId,
				pointerType: e.pointerType,
				geo: geometry(),
				offsetX: e.clientX - rect.left,
				offsetY: e.clientY - rect.top,
				cols: s.cols,
				rows: s.rows,
				lastX: e.clientX,
				lastY: e.clientY,
				candidate: null,
			};
			hoveredSkill = null;
			updateTooltip();
			el.setPointerCapture(e.pointerId);
			el.classList.add('is-dragging');
			document.body.classList.add('is-dragging');
			el.style.width = `${rect.width}px`;
			el.style.height = `${rect.height}px`;
			el.style.left = `${rect.left}px`;
			el.style.top = `${rect.top}px`;
			onMove(e.clientX, e.clientY);
		});

		el.addEventListener('pointermove', (e) => {
			if (!drag || drag.el !== el) return;
			onMove(e.clientX, e.clientY);
		});

		el.addEventListener('pointerup', () => endDrag(el, false));
		el.addEventListener('pointercancel', () => endDrag(el, true));

		el.addEventListener('contextmenu', (e) => {
			e.preventDefault();
			if (drag) return;
			rotateInPlace(el);
		});

		el.addEventListener('keydown', (e) => {
			if (drag) return;
			if (e.key === 'r' || e.key === 'R') {
				if (e.altKey || e.ctrlKey || e.metaKey) return;
				e.preventDefault();
				rotateInPlace(el);
				return;
			}
			const moves = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]};
			const move = moves[e.key];
			if (!move || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
			e.preventDefault();
			const s = state.get(el);
			const col = s.col + move[0];
			const row = s.row + move[1];
			if (canPlace(el, col, row, s.cols, s.rows)) {
				s.col = col;
				s.row = row;
				apply(el, s);
				saveLayout();
			}
		});
	}
})();
