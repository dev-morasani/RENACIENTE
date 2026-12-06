// ===============================================
// PAGO / CHECKOUT — conectado a la API
// Descuenta stock al confirmar el pedido
// ===============================================

var API_BASE_PAGO = window.RENACIENTE_API_BASE || "http://localhost:8080/api";
var ENVIO_PAGO = (typeof COSTO_ENVIO === "number") ? COSTO_ENVIO : 8000;

document.addEventListener("DOMContentLoaded", () => {
    prellenarUsuario();
    renderizarResumen();
    conectarFormulario();
});

function prellenarUsuario() {
    const datos = leerUsuario();
    aplicarReglasMetodoPago(datos);
    if (!datos) return;
    const nombre = document.getElementById("nombre_cliente");
    const correo = document.getElementById("correo");
    const telefono = document.getElementById("telefono");
    if (nombre && !nombre.value) nombre.value = datos.nombre || "";
    if (correo && !correo.value) correo.value = datos.correo || "";
    if (telefono && !telefono.value) telefono.value = datos.telefono || "";
}

function aplicarReglasMetodoPago(usuario) {
    const select = document.getElementById("metodo_pago");
    const opcionEfectivo = document.getElementById("opcion-efectivo");
    const aviso = document.getElementById("aviso-contraentrega");
    if (!select || !opcionEfectivo) return;

    const logueado = !!(usuario && Number(usuario.id) > 0);
    opcionEfectivo.disabled = !logueado;
    opcionEfectivo.hidden = !logueado;
    if (!logueado && select.value === "efectivo") {
        select.value = "";
    }
    if (aviso) aviso.style.display = logueado ? "none" : "block";
}

function leerUsuario() {
    try {
        return JSON.parse(localStorage.getItem("usuario"));
    } catch (_e) {
        return null;
    }
}

function renderizarResumen() {
    const contenedor = document.getElementById("resumen-items");
    const totales = document.getElementById("resumen-totales");
    if (!contenedor || !totales) return;

    const carrito = obtenerCarrito();
    if (carrito.length === 0) {
        contenedor.innerHTML = `
            <p class="vacio">Tu carrito está vacío.</p>
            <p><a href="./index.html">Ir a la tienda</a></p>
        `;
        totales.innerHTML = "";
        const btn = document.getElementById("btn-confirmar");
        if (btn) btn.disabled = true;
        return;
    }

    let subtotal = 0;
    contenedor.innerHTML = carrito.map(item => {
        const cantidad = Number(item.cantidad) || 1;
        const precio = Number(item.precio) || 0;
        const linea = precio * cantidad;
        subtotal += linea;
        const imagen = item.imagen || "../src/assets/modelo_camiseta_renaciente_short.png";
        return `
            <div class="item-resumen">
                <img src="${escapeHtml(imagen)}" alt="${escapeHtml(item.nombre || "Producto")}" class="img-resumen">
                <div class="info-resumen">
                    <p class="nombre-resumen">${escapeHtml(item.nombre || "Producto")}</p>
                    <p class="detalle-resumen">Talla ${escapeHtml(item.talla || "-")} · ${escapeHtml(item.color || "-")} · x${cantidad}</p>
                </div>
                <p class="precio-resumen">${formatearCOP(linea)}</p>
            </div>
        `;
    }).join("");

    const total = subtotal + ENVIO_PAGO;
    totales.innerHTML = `
        <div class="linea-total"><span>Subtotal</span><span>${formatearCOP(subtotal)}</span></div>
        <div class="linea-total"><span>Envío</span><span>${formatearCOP(ENVIO_PAGO)}</span></div>
        <div class="linea-total total-final"><span>Total</span><span>${formatearCOP(total)}</span></div>
    `;
}

function conectarFormulario() {
    const form = document.getElementById("form-pago");
    if (!form) return;
    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        await confirmarPedido(form);
    });
}

async function confirmarPedido(form) {
    const mensaje = asegurarMensajePago();
    const btn = document.getElementById("btn-confirmar");
    const carrito = obtenerCarrito();

    if (carrito.length === 0) {
        mostrarMensajePago("Tu carrito está vacío.", "error");
        return;
    }

    // Validar que los items tengan varianteId (id de variante)
    const items = carrito.map(item => ({
        varianteId: Number(item.id),
        cantidad: Number(item.cantidad) || 1
    }));
    const invalido = items.find(i => !Number.isInteger(i.varianteId) || i.varianteId <= 0 || i.cantidad <= 0);
    if (invalido) {
        mostrarMensajePago("Hay un producto del carrito que no es válido. Vacía el carrito y vuelve a agregar los productos.", "error");
        return;
    }

    const usuario = leerUsuario();
    const metodoPago = document.getElementById("metodo_pago").value;
    const usuarioLogueado = !!(usuario && Number(usuario.id) > 0);
    if (metodoPago === "efectivo" && !usuarioLogueado) {
        aplicarReglasMetodoPago(usuario);
        mostrarMensajePago("Para pagar contra entrega debes iniciar sesión con una cuenta.", "error");
        return;
    }

    const payload = {
        usuarioId: usuarioLogueado ? Number(usuario.id) : null,
        nombreCliente: document.getElementById("nombre_cliente").value.trim(),
        correo: document.getElementById("correo").value.trim(),
        telefono: document.getElementById("telefono").value.trim(),
        direccion: document.getElementById("direccion").value.trim(),
        ciudad: document.getElementById("ciudad").value.trim(),
        departamento: document.getElementById("departamento").value.trim(),
        metodoPago: metodoPago,
        notas: document.getElementById("notas").value.trim(),
        envio: ENVIO_PAGO,
        items: items
    };

    btn.disabled = true;
    mostrarMensajePago("Procesando tu pedido...", "exito");

    try {
        const res = await fetch(API_BASE_PAGO + "/pedidos/checkout", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });

        const data = await leerJsonSeguro(res);
        if (!res.ok) {
            throw new Error((data && data.message) || "No se pudo confirmar el pedido.");
        }

        // Pedido exitoso: vaciar carrito y mostrar confirmación
        try { localStorage.removeItem(claveCarrito()); } catch (_e) {}
        try { actualizarBadge(); } catch (_e) {}
        try { renderizarResumen(); } catch (_e) {}

        const msg = asegurarMensajePago();
        msg.style.display = "none";
        mostrarConfirmacionPedido(data);
        try { form.reset(); prellenarUsuario(); } catch (_e) {}
        form.querySelectorAll("input, select, textarea, button").forEach(el => {
            if (el.id !== "btn-confirmar") el.disabled = true;
        });
        btn.textContent = "Pedido confirmado";
    } catch (error) {
        console.error(error);
        const msg = error.name === "TypeError"
            ? "No se pudo conectar con la API (http://localhost:8080). Enciende el backend para confirmar el pedido."
            : error.message;
        mostrarMensajePago(msg, "error");
        btn.disabled = false;
    }
}

function asegurarMensajePago() {
    let el = document.getElementById("mensaje-pago");
    if (!el) {
        el = document.createElement("div");
        el.id = "mensaje-pago";
        el.className = "mensaje";
        const form = document.getElementById("form-pago");
        form.parentNode.insertBefore(el, form);
    }
    return el;
}

function mostrarMensajePago(texto, tipo) {
    const el = asegurarMensajePago();
    el.textContent = texto;
    el.className = "mensaje " + (tipo || "");
    el.style.display = "block";
}

function mostrarConfirmacionPedido(data) {
    const anterior = document.getElementById("modal-confirmacion-pedido");
    if (anterior) anterior.remove();

    const codigo = (data && data.codigo) ? data.codigo : "-";
    const total = formatearCOP(Number(data && data.total));

    const overlay = document.createElement("div");
    overlay.id = "modal-confirmacion-pedido";
    overlay.className = "modal-pedido-overlay";
    overlay.innerHTML = `
        <div class="modal-pedido" role="dialog" aria-modal="true" aria-label="Pedido confirmado">
            <div class="modal-pedido-icono" aria-hidden="true">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-checkbox">
                    <path stroke="none" d="M0 0h24v24H0z" fill="none" />
                    <path d="M9 11l3 3l8 -8" />
                    <path d="M20 12v6a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2v-12a2 2 0 0 1 2 -2h9" />
                </svg>
            </div>
            <p class="modal-pedido-etiqueta">RENACIENTE</p>
            <h2>¡Pedido confirmado!</h2>
            <p class="modal-pedido-texto">Tu compra fue registrada con éxito.</p>
            <div class="modal-pedido-datos">
                <p><span>Código</span><strong>${escapeHtml(codigo)}</strong></p>
                <p><span>Total</span><strong>${escapeHtml(total)}</strong></p>
            </div>
            <p class="modal-pedido-nota">Guarda tu código para consultar tu pedido.</p>
            <div class="modal-pedido-acciones">
                <a class="btn-primario" href="./index.html">Seguir comprando</a>
                <button type="button" class="btn-secundario" id="cerrar-modal-pedido">Cerrar</button>
            </div>
        </div>
    `;
    document.body.appendChild(overlay);

    const cerrar = () => overlay.remove();
    overlay.addEventListener("click", (e) => { if (e.target === overlay) cerrar(); });
    overlay.querySelector("#cerrar-modal-pedido").addEventListener("click", cerrar);
}

async function leerJsonSeguro(res) {
    try { return await res.json(); } catch (_e) { return null; }
}

function formatearCOP(valor) {
    const numero = Number(valor);
    if (!Number.isFinite(numero)) return "$0";
    return numero.toLocaleString("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });
}

function escapeHtml(texto) {
    return String(texto)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}
