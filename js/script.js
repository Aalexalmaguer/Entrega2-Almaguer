// ================================
// Simulador USD -> MXN con Comisión (opcional)
// DOM + Eventos + localStorage + eliminación individual
// ================================

const KEY = "opsDivisas";
let operaciones = [];

// DOM
const form     = document.getElementById("form");
const tbody    = document.getElementById("tbody");
const resumen  = document.getElementById("resumen");
const msg      = document.getElementById("msg");
const btnClear = document.getElementById("limpiar");

// Origen/Destino fijos
const $origen  = document.getElementById("origen");
const $destino = document.getElementById("destino");
if ($origen)  { $origen.value  = "USD"; $origen.readOnly = true; }
if ($destino) { $destino.value = "MXN"; $destino.readOnly = true; }

// -------- Storage --------
function cargar() {
    const data = localStorage.getItem(KEY);
    operaciones = data ? JSON.parse(data) : [];
}
function guardar() {
    localStorage.setItem(KEY, JSON.stringify(operaciones));
}
function setMsg(texto, esError = false) {
    msg.textContent = texto;
    msg.className = esError ? "error" : "";
    setTimeout(() => { msg.textContent = ""; }, 2000);
}

// -------- Lógica --------
function crearOperacion(montoUSD, tc, comisionPct) {
        const brutoMXN = montoUSD * tc;                   // USD -> MXN
        const comision = brutoMXN * (comisionPct / 100);  // comisión en MXN
        const netoMXN  = brutoMXN - comision;             // total neto en MXN
    return {
        monto: montoUSD,
        origen: "USD",
        destino: "MXN",
        tc,
        comisionPct,
        comision,
        neto: netoMXN
    };
}

function render() {
    tbody.innerHTML = "";
    let total = 0;

    operaciones.forEach((op, i) => {
    total += op.neto;

    const tr = document.createElement("tr");
    tr.innerHTML = `
        <td>${i + 1}</td>
        <td>${op.monto.toFixed(2)}</td>
        <td>${op.origen}</td>
        <td>${op.destino}</td>
        <td>${op.tc}</td>
        <td>${op.comision.toFixed(2)} ${op.destino}</td>
        <td>${op.neto.toFixed(2)} ${op.destino}</td>
        <td><button class="btn-del" data-index="${i}">Eliminar</button></td>
    `;
    tbody.appendChild(tr);
    });

    resumen.textContent =
        `Operaciones: ${operaciones.length} | Total Neto: ${total.toFixed(2)} MXN`;
}

// -------- Eventos --------
form.addEventListener("submit", (e) => {
    e.preventDefault();

    const montoUSD = Number(document.getElementById("monto").value);
    const tc       = Number(document.getElementById("tc").value);

  // Comisión opcional: si está vacío, es 0
    const comisionRaw = document.getElementById("comision").value;
    const comisionPct = comisionRaw.trim() === "" ? 0 : Number(comisionRaw);

    if ([montoUSD, tc].some(v => Number.isNaN(v) || v <= 0)) {
        return setMsg("Monto y TC deben ser > 0.", true);
    }
    if (Number.isNaN(comisionPct) || comisionPct < 0) {
        return setMsg("La comisión debe ser >= 0 (o dejar vacío).", true);
    }

    const op = crearOperacion(montoUSD, tc, comisionPct);
    operaciones.push(op);
    guardar();
    render();
    form.reset();

  // Mantener visibles USD/MXN
    if ($origen)  $origen.value = "USD";
    if ($destino) $destino.value = "MXN";

    setMsg("Orden agregada.");
});

// Eliminar fila individual
tbody.addEventListener("click", (e) => {
    if (!e.target.matches(".btn-del")) return;
    const idx = Number(e.target.getAttribute("data-index"));
    if (Number.isNaN(idx)) return;

    operaciones.splice(idx, 1);
    guardar();
    render();
    setMsg("Orden eliminada.");
});

btnClear.addEventListener("click", () => {
    if (!operaciones.length) return setMsg("No hay datos.", true);
    operaciones = [];
    guardar();
    render();
    setMsg("Todo limpiado.");
});

// -------- Init --------
cargar();
render();
