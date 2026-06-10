const STORAGE_KEY = 'vehiculos_inventario_v1';

let vehicles = [];
let editingIndex = null;

const $ = id => document.getElementById(id);

function load() {
	const raw = localStorage.getItem(STORAGE_KEY);
	vehicles = raw ? JSON.parse(raw) : [];
	renderTable();
}

function save() {
	localStorage.setItem(STORAGE_KEY, JSON.stringify(vehicles));
}

function formatCurrency(v) {
	return 'L. ' + Number(v).toLocaleString('en-US', {minimumFractionDigits:2, maximumFractionDigits:2});
}

function renderTable() {
	const tbody = document.querySelector('#vehicles-table tbody');
	tbody.innerHTML = '';
	vehicles.forEach((veh, idx) => {
		const tr = document.createElement('tr');
		tr.innerHTML = `
			<td>${veh.codigo}</td>
			<td>${veh.marca}</td>
			<td>${veh.modelo}</td>
			<td>${veh.anio}</td>
			<td>${formatCurrency(veh.precio)}</td>
			<td class="actions-cell">
				<button class="btn-secondary" data-idx="${idx}" data-action="edit">Editar</button>
				<button class="btn-danger" data-idx="${idx}" data-action="delete">Eliminar</button>
			</td>
		`;
		tbody.appendChild(tr);
	});
	updateSummary();
}

function updateSummary() {
	$('total-count').textContent = vehicles.length;
	const total = vehicles.reduce((s,v) => s + Number(v.precio), 0);
	$('total-value').textContent = formatCurrency(total);
}

function showError(msg) {
	$('error').textContent = msg || '';
}

function resetForm() {
	$('vehicle-form').reset();
	editingIndex = null;
	$('submit-btn').textContent = 'Registrar vehículo';
	$('codigo').disabled = false;
	showError('');
}

function validate(data) {
	if (!data.codigo.trim() || !data.marca.trim() || !data.modelo.trim()) return 'No permitir campos vacíos.';
	if (!Number.isInteger(data.anio) || data.anio < 2000) return 'Año inválido. Debe ser 2000 o superior.';
	if (isNaN(data.precio) || Number(data.precio) <= 0) return 'Precio inválido. Debe ser mayor que 0.';
	return null;
}

document.addEventListener('DOMContentLoaded', () => {
	load();

	$('vehicle-form').addEventListener('submit', (e) => {
		e.preventDefault();
		const data = {
			codigo: $('codigo').value.trim(),
			marca: $('marca').value.trim(),
			modelo: $('modelo').value.trim(),
			anio: parseInt($('anio').value, 10),
			precio: parseFloat($('precio').value)
		};

		const err = validate(data);
		if (err) { showError(err); return; }

		if (editingIndex === null) {
			// prevent duplicate codes
			if (vehicles.some(v => v.codigo === data.codigo)) { showError('El código ya existe.'); return; }
			vehicles.push(data);
		} else {
			// update
			vehicles[editingIndex] = data;
		}

		save();
		renderTable();
		resetForm();
	});

	$('reset-btn').addEventListener('click', resetForm);

	document.querySelector('#vehicles-table tbody').addEventListener('click', (e) => {
		const btn = e.target.closest('button');
		if (!btn) return;
		const idx = Number(btn.getAttribute('data-idx'));
		const action = btn.getAttribute('data-action');
		if (action === 'edit') {
			const v = vehicles[idx];
			$('codigo').value = v.codigo; $('marca').value = v.marca; $('modelo').value = v.modelo; $('anio').value = v.anio; $('precio').value = v.precio;
			editingIndex = idx;
			$('submit-btn').textContent = 'Actualizar vehículo';
			$('codigo').disabled = true;
			showError('');
			window.scrollTo({top:0,behavior:'smooth'});
		} else if (action === 'delete') {
			if (!confirm('¿Eliminar este vehículo?')) return;
			vehicles.splice(idx,1);
			save();
			renderTable();
			resetForm();
		}
	});
});
