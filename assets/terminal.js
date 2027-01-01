// Terminal del portafolio y buscaminas secreto.
(() => {
	'use strict';

	const trigger = document.querySelector('.terminal-trigger');
	const terminal = document.getElementById('terminal');
	if (!trigger || !terminal) return;

	const output = document.getElementById('terminal-output');
	const form = document.getElementById('terminal-form');
	const input = document.getElementById('terminal-input');
	const minesDialog = document.getElementById('mines');

	const COMMANDS = [
		['about', 'quién soy'],
		['skills', 'abrir el inventario'],
		['projects', 'ver proyectos'],
		['contact', 'cómo contactarme'],
		['cv', 'abrir currículum'],
		['whoami', 'resumen rápido'],
		['ls', 'listar secciones'],
		['open github', 'abrir GitHub'],
		['clear', 'limpiar pantalla'],
	];

	const COMPLETIONS = [
		'help',
		'about',
		'skills',
		'projects',
		'contact',
		'cv',
		'whoami',
		'ls',
		'open github',
		'clear',
		'exit',
		'quit',
	];

	const TARGETS = {
		about: '#sobre',
		skills: '.skills',
		projects: '#proyectos',
		contact: '#contacto',
	};

	const history = [];
	let historyIndex = 0;
	let draft = '';

	const updateBodyLock = () => {
		document.body.classList.toggle('is-modal-open', terminal.open || Boolean(minesDialog && minesDialog.open));
	};

	// Terminal

	const scrollOutput = () => {
		output.scrollTop = output.scrollHeight;
	};

	const appendLine = (text, className = '') => {
		const line = document.createElement('div');
		line.className = `terminal-line${className ? ` ${className}` : ''}`;
		line.textContent = text;
		output.append(line);
		scrollOutput();
		return line;
	};

	const appendCommandList = () => {
		for (const [command, description] of COMMANDS) {
			const row = document.createElement('div');
			row.className = 'terminal-line terminal-line--command';
			const key = document.createElement('span');
			key.textContent = command;
			const value = document.createElement('span');
			value.textContent = description;
			row.append(key, value);
			output.append(row);
		}
		scrollOutput();
	};

	const renderWelcome = () => {
		appendLine('> help', 'terminal-line--cmd terminal-line--help');
		appendCommandList();
	};

	const navigateTo = (command) => {
		const target = document.querySelector(TARGETS[command]);
		closeTerminal();
		if (!target) return;
		if (command === 'projects') target.focus({ preventScroll: true });
		const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
	};

	const longestCommonPrefix = (items) => {
		if (!items.length) return '';
		let prefix = items[0];
		for (let i = 1; i < items.length; i++) {
			while (!items[i].startsWith(prefix)) {
				prefix = prefix.slice(0, -1);
				if (!prefix) return '';
			}
		}
		return prefix;
	};

	const moveCaretToEnd = () => {
		const end = input.value.length;
		input.setSelectionRange(end, end);
	};

	const autocomplete = () => {
		const raw = input.value.trimStart().toLowerCase();
		if (!raw) {
			appendLine(COMPLETIONS.join('  '));
			return;
		}
		const matches = COMPLETIONS.filter((cmd) => cmd.startsWith(raw));
		if (matches.length === 1) {
			input.value = matches[0];
			moveCaretToEnd();
			return;
		}
		if (matches.length > 1) {
			const prefix = longestCommonPrefix(matches);
			if (prefix.length > raw.length) {
				input.value = prefix;
				moveCaretToEnd();
			} else {
				appendLine(matches.join('  '));
			}
		}
	};

	const runCommand = (raw) => {
		const command = raw.trim();
		if (!command) return;
		if (history[history.length - 1] !== command) {
			history.push(command);
		}
		historyIndex = history.length;
		draft = '';

		const name = command.toLowerCase().replace(/\s+/g, ' ');
		appendLine(`> ${command}`, 'terminal-line--cmd');

		switch (name) {
			case 'help':
				output.lastElementChild.classList.add('terminal-line--help');
				appendCommandList();
				break;
			case 'about':
			case 'skills':
			case 'projects':
			case 'contact':
				navigateTo(name);
				break;
			case 'cv':
				window.location.href = '/cv';
				break;
			case 'whoami':
				appendLine('joão vitor (trobukan) — desarrollador backend en Go · Linux / Neovim');
				break;
			case 'ls':
				appendLine('sobre/  habilidades/  objetivos/  proyectos/  contacto/  cv.html');
				break;
			case 'open github':
				appendLine('abriendo github.com/trobukan...');
				window.open('https://github.com/trobukan', '_blank', 'noopener,noreferrer');
				break;
			case 'clear':
				output.replaceChildren();
				break;
			case 'mines':
				closeTerminal();
				openMines();
				break;
			case 'exit':
			case 'quit':
				closeTerminal();
				break;
			default:
				appendLine(`comando no encontrado: ${command} — escribe help`, 'terminal-line--error');
		}
	};

	const openTerminal = () => {
		if (terminal.open) return;
		if (!output.childElementCount) renderWelcome();
		terminal.showModal();
		updateBodyLock();
		input.focus();
		scrollOutput();
	};

	const closeTerminal = () => {
		if (terminal.open) terminal.close();
		updateBodyLock();
	};

	trigger.addEventListener('click', openTerminal);

	form.addEventListener('submit', (event) => {
		event.preventDefault();
		const value = input.value;
		input.value = '';
		runCommand(value);
		input.focus();
	});

	input.addEventListener('keydown', (event) => {
		if ((event.ctrlKey || event.metaKey) && !event.altKey && event.key.toLowerCase() === 'l') {
			event.preventDefault();
			output.replaceChildren();
			return;
		}
		if (event.key === 'Tab' && !event.shiftKey && !event.ctrlKey && !event.metaKey && !event.altKey) {
			event.preventDefault();
			autocomplete();
			return;
		}
		if (event.key === 'ArrowUp' && !event.ctrlKey && !event.metaKey && !event.altKey) {
			if (!history.length) return;
			event.preventDefault();
			if (historyIndex === history.length) draft = input.value;
			historyIndex = Math.max(0, historyIndex - 1);
			input.value = history[historyIndex];
			moveCaretToEnd();
			return;
		}
		if (event.key === 'ArrowDown' && !event.ctrlKey && !event.metaKey && !event.altKey) {
			if (historyIndex >= history.length) return;
			event.preventDefault();
			historyIndex = Math.min(history.length, historyIndex + 1);
			input.value = historyIndex === history.length ? draft : history[historyIndex];
			moveCaretToEnd();
		}
	});

	terminal.addEventListener('click', (event) => {
		if (event.target === terminal) closeTerminal();
	});

	terminal.addEventListener('close', () => {
		input.value = '';
		input.blur();
		updateBodyLock();
	});

	window.addEventListener('keydown', (event) => {
		if (event.key !== '`' || (!event.ctrlKey && !event.metaKey) || event.altKey) return;
		event.preventDefault();
		if (terminal.open) {
			closeTerminal();
		} else if (!minesDialog || !minesDialog.open) {
			openTerminal();
		}
	});

	renderWelcome();

	// Buscaminas secreto

	let openMines = () => { };
	let closeMines = () => { };

	if (minesDialog) {
		const SIZE = 9;
		const MINES = 10;
		const TOTAL = SIZE * SIZE;
		const grid = document.getElementById('mines-grid');
		const timerEl = document.getElementById('mines-timer');
		const countEl = document.getElementById('mines-count');
		const messageEl = document.getElementById('mines-message');
		const restartButton = document.getElementById('mines-restart');
		const exitButton = document.getElementById('mines-exit');

		if (grid && timerEl && countEl && messageEl && restartButton && exitButton) {
			const cells = [];
			let mines = new Set();
			let revealed = [];
			let flagged = [];
			let adjacent = [];
			let started = false;
			let finished = false;
			let lost = false;
			let boomIndex = -1;
			let revealedCount = 0;
			let flagsCount = 0;
			let elapsed = 0;
			let timerId = null;

			const indexOf = (row, col) => row * SIZE + col;

			const neighborsOf = (row, col) => {
				const result = [];
				for (let dr = -1; dr <= 1; dr++) {
					for (let dc = -1; dc <= 1; dc++) {
						if (!dr && !dc) continue;
						const nr = row + dr;
						const nc = col + dc;
						if (nr < 0 || nr >= SIZE || nc < 0 || nc >= SIZE) continue;
						result.push([nr, nc]);
					}
				}
				return result;
			};

			const formatTime = (seconds) => String(Math.min(seconds, 999)).padStart(3, '0');

			const stopTimer = () => {
				if (timerId !== null) {
					clearInterval(timerId);
					timerId = null;
				}
			};

			const startTimer = () => {
				stopTimer();
				timerId = setInterval(() => {
					elapsed = Math.min(elapsed + 1, 999);
					timerEl.textContent = formatTime(elapsed);
					if (elapsed >= 999) stopTimer();
				}, 1000);
			};

			const placeMines = (safeRow, safeCol) => {
				const forbidden = new Set([indexOf(safeRow, safeCol)]);
				for (const [nr, nc] of neighborsOf(safeRow, safeCol)) forbidden.add(indexOf(nr, nc));

				const candidates = [];
				for (let i = 0; i < TOTAL; i++) {
					if (!forbidden.has(i)) candidates.push(i);
				}
				for (let i = candidates.length - 1; i > 0; i--) {
					const j = Math.floor(Math.random() * (i + 1));
					[candidates[i], candidates[j]] = [candidates[j], candidates[i]];
				}
				mines = new Set(candidates.slice(0, MINES));

				for (let row = 0; row < SIZE; row++) {
					for (let col = 0; col < SIZE; col++) {
						const index = indexOf(row, col);
						if (mines.has(index)) continue;
						let count = 0;
						for (const [nr, nc] of neighborsOf(row, col)) {
							if (mines.has(indexOf(nr, nc))) count++;
						}
						adjacent[index] = count;
					}
				}
			};

			const floodReveal = (row, col) => {
				const stack = [[row, col]];
				while (stack.length) {
					const [currentRow, currentCol] = stack.pop();
					const index = indexOf(currentRow, currentCol);
					if (revealed[index] || flagged[index] || mines.has(index)) continue;
					revealed[index] = true;
					revealedCount++;
					if (adjacent[index] !== 0) continue;
					for (const [nr, nc] of neighborsOf(currentRow, currentCol)) {
						const neighborIndex = indexOf(nr, nc);
						if (revealed[neighborIndex] || flagged[neighborIndex] || mines.has(neighborIndex)) continue;
						stack.push([nr, nc]);
					}
				}
			};

			const render = () => {
				for (let row = 0; row < SIZE; row++) {
					for (let col = 0; col < SIZE; col++) {
						const index = indexOf(row, col);
						const button = cells[index];
						const showMine = lost && mines.has(index) && !flagged[index];
						const isRevealed = revealed[index] || showMine;
						let text = '';

						if (isRevealed) {
							if (showMine || index === boomIndex) {
								text = '*';
							} else if (revealed[index] && adjacent[index] > 0) {
								text = String(adjacent[index]);
							}
						} else if (flagged[index]) {
							text = '⚑';
						}

						button.textContent = text;
						button.classList.toggle('mine-cell--revealed', isRevealed);
						button.classList.toggle('mine-cell--flagged', flagged[index] && !isRevealed);
						button.classList.toggle('mine-cell--mine', (showMine || index === boomIndex));
						button.classList.toggle('mine-cell--boom', index === boomIndex);

						const label = [
							`casilla ${row + 1}, ${col + 1}`,
							flagged[index] && !isRevealed ? 'marcada con bandera' : isRevealed
								? (showMine || index === boomIndex) ? 'mina' : adjacent[index] > 0
									? `${adjacent[index]} minas alrededor`
									: 'vacía'
								: 'oculta',
						].join(', ');
						button.setAttribute('aria-label', label);
					}
				}
			};

			const checkWin = () => {
				if (revealedCount !== TOTAL - MINES) return;
				finished = true;
				stopTimer();
				for (const mine of mines) flagged[mine] = true;
				messageEl.textContent = '// ganaste';
				messageEl.className = 'mines-message mines-message--win';
				render();
			};

			const lose = (hitIndex) => {
				finished = true;
				lost = true;
				boomIndex = hitIndex;
				stopTimer();
				messageEl.textContent = '// boom';
				messageEl.className = 'mines-message mines-message--lose';
				render();
			};

			const reveal = (row, col) => {
				if (finished) return;
				const index = indexOf(row, col);
				if (flagged[index] || revealed[index]) return;

				if (!started) {
					started = true;
					placeMines(row, col);
					startTimer();
				}
				if (mines.has(index)) {
					lose(index);
					return;
				}
				floodReveal(row, col);
				render();
				checkWin();
			};

			const toggleFlag = (row, col) => {
				if (finished) return;
				const index = indexOf(row, col);
				if (revealed[index]) return;
				if (flagged[index]) {
					flagged[index] = false;
					flagsCount--;
				} else if (flagsCount < MINES) {
					flagged[index] = true;
					flagsCount++;
				}
				render();
			};

			const resetGame = () => {
				stopTimer();
				mines = new Set();
				revealed = Array(TOTAL).fill(false);
				flagged = Array(TOTAL).fill(false);
				adjacent = Array(TOTAL).fill(0);
				started = false;
				finished = false;
				lost = false;
				boomIndex = -1;
				revealedCount = 0;
				flagsCount = 0;
				elapsed = 0;
				countEl.textContent = String(MINES);
				timerEl.textContent = '000';
				messageEl.textContent = '';
				messageEl.className = 'mines-message';
				render();
			};

			for (let row = 0; row < SIZE; row++) {
				for (let col = 0; col < SIZE; col++) {
					const button = document.createElement('button');
					button.type = 'button';
					button.className = 'mine-cell';
					let pressTimer = null;
					let longPress = false;
					const cancelPress = () => {
						if (pressTimer !== null) {
							clearTimeout(pressTimer);
							pressTimer = null;
						}
					};

					button.addEventListener('pointerdown', (event) => {
						if (event.pointerType !== 'touch') return;
						longPress = false;
						pressTimer = setTimeout(() => {
							longPress = true;
							toggleFlag(row, col);
						}, 450);
					});
					button.addEventListener('pointerup', cancelPress);
					button.addEventListener('pointercancel', cancelPress);
					button.addEventListener('pointerleave', cancelPress);

					button.addEventListener('contextmenu', (event) => {
						event.preventDefault();
						toggleFlag(row, col);
					});

					button.addEventListener('click', () => {
						if (longPress) {
							longPress = false;
							return;
						}
						reveal(row, col);
					});

					button.addEventListener('keydown', (event) => {
						if (event.key !== 'f' && event.key !== 'F') return;
						if (event.ctrlKey || event.metaKey || event.altKey) return;
						event.preventDefault();
						toggleFlag(row, col);
					});

					grid.append(button);
					cells.push(button);
				}
			}

			restartButton.addEventListener('click', resetGame);
			exitButton.addEventListener('click', () => closeMines());

			minesDialog.addEventListener('click', (event) => {
				if (event.target === minesDialog) closeMines();
			});

			minesDialog.addEventListener('close', () => {
				stopTimer();
				updateBodyLock();
			});

			openMines = () => {
				if (minesDialog.open) return;
				resetGame();
				minesDialog.showModal();
				updateBodyLock();
				if (cells[0]) cells[0].focus();
			};

			closeMines = () => {
				if (minesDialog.open) minesDialog.close();
				updateBodyLock();
			};

			resetGame();
		}
	}
})();
