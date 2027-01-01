(() => {
	const demo = document.getElementById('rutcl-demo');
	if (!demo) return;

	const input = demo.querySelector('#rut-input');
	const visible = demo.querySelector('#rut-visible');
	const showDV = demo.querySelector('#rut-dv');
	const output = demo.querySelector('output');
	const group = digits => digits.replace(/(?=(?:.{3})+$)(?!^)/g, '.');

	function checkDigit(digits) {
		let sum = 0;
		for (let i = 0; i < digits.length; i++) {
			sum += Number(digits[digits.length - 1 - i]) * (2 + i % 6);
		}
		return '0123456789K'[(11 - sum % 11) % 11];
	}

	function update() {
		const value = input.value;
		if (!value) {
			output.textContent = 'Elige un ejemplo o escribe un RUT.';
			return;
		}
		// Se valida el formato antes de quitar los separadores.
		const match = /^([1-9]\d{0,7}-?|[1-9]\d{0,2}(?:\.\d{3}){1,2}-)([\dKk])$/.exec(value);
		const digits = match?.[1].replace(/[.-]/g, '');
		if (!digits || digits.length > 8) {
			output.textContent = 'Formato inválido. Revisa las cifras y los separadores.';
			return;
		}
		const dv = checkDigit(digits);
		if (dv !== match[2].toUpperCase()) {
			output.textContent = 'Formato válido · Dígito verificador incorrecto.';
			return;
		}
		const tail = digits.slice(Math.max(0, digits.length - Number(visible.value)));
		const masked = group(tail.padStart(digits.length, '*'));
		output.textContent = `Formato y DV válidos\nNormalizado: ${digits}-${dv}\nMáscara: ${masked}-${showDV.checked ? dv : '*'}`;
	}

	demo.addEventListener('input', update);
	demo.querySelector('#rut-generate').addEventListener('click', () => {
		// Mismo rango que random() en rutcl.
		const digits = String(1_000_000 + Math.floor(Math.random() * 49_000_000));
		input.value = `${group(digits)}-${checkDigit(digits)}`;
		update();
	});
	for (const button of demo.querySelectorAll('[data-example]')) {
		button.addEventListener('click', () => {
			input.value = button.dataset.example;
			update();
			input.focus();
		});
	}
	function reset() {
		input.value = input.defaultValue;
		visible.value = '0';
		showDV.checked = false;
		update();
	}
	window.addEventListener('pagehide', reset);
	reset();
	demo.querySelector('[data-rut-controls]').hidden = false;
})();
