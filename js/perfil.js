// ===============================================
// PERFIL — datos de cuenta + historial de compras
// ===============================================
var API_BASE_PERFIL = window.RENACIENTE_API_BASE || "http://localhost:8080/api";

document.addEventListener("DOMContentLoaded", () => {
    const usuario = leerUsuario();
    const sinSesion = document.getElementById("perfil-sin-sesion");
    const datos = document.getElementById("perfil-datos");

    if (!usuario) {
        sinSesion.style.display = "block";
        datos.style.display = "none";
        document.getElementById("historial-estado").textContent = "Inicia sesión para ver tu historial de compras.";
        return;
    }

    datos.style.display = "block";
    document.getElementById("perfil-nombre").textContent = usuario.nombre || "-";
    document.getElementById("perfil-correo").textContent = usuario.correo || "-";
    document.getElementById("perfil-telefono").textContent = usuario.telefono || "-";

    document.getElementById("perfil-cerrar-sesion").addEventListener("click", () => {
        localStorage.removeItem("usuario");
        window.location.href = "./index.html";
    });

    cargarHistorial(usuario.correo);
});

function leerUsuario() {
    try { return JSON.parse(localStorage.getItem("usuario")); }
    catch (_e) { return null; }
}

async function cargarHistorial(correo) {
    const estado = document.getElementById("historial-estado");
    const contenedor = document.getElementById("historial-compras");
    try {
        const res = await fetch(API_BASE_PERFIL + "/pedidos?correo=" + encodeURIComponent(correo));
        const pedidos = await leerJsonSeguro(res);
        if (!res.ok) {
            throw new Error((pedidos && pedidos.message) || "No se pudo cargar el historial.");
        }
        if (!Array.isArray(pedidos) || pedidos.length === 0) {
            estado.textContent = "Aún no tienes compras registradas.";
            contenedor.innerHTML = "";
            return;
        }

        estado.textContent = "Tienes " + pedidos.length + " compra(s).";
        contenedor.innerHTML = pedidos.map(renderPedido).join("");
    } catch (error) {
        console.error(error);
        estado.textContent = error.name === "TypeError"
            ? "No se pudo conectar con la API (http://localhost:8080). Enciende el backend para ver tu historial."
            : error.message;
        estado.className = "subtitulo sin-stock";
    }
}

function renderPedido(p) {
    const items = Array.isArray(p.items) ? p.items : [];
    const itemsHtml = items.map(it => `
        <tr>
            <td>${escapeHtml(it.productoNombre || "Producto")}</td>
            <td>${escapeHtml(it.talla || "-")}</td>
            <td>${escapeHtml(it.color || "-")}</td>
            <td>${Number(it.cantidad) || 0}</td>
            <td>${formatearCOP(it.precioUnitario)}</td>
        </tr>
    `).join("");

    return `
        <article class="pedido-card">
            <div class="pedido-header">
                <div>
                    <p class="pedido-codigo">Pedido ${escapeHtml(p.codigo || ("#" + p.id))}</p>
                    <p class="pedido-fecha">${escapeHtml(formatearFecha(p.fecha))} · Estado: ${escapeHtml(p.estado || "-")}</p>
                </div>
                <p class="pedido-total">${formatearCOP(p.total)}</p>
            </div>
            <div class="pedido-detalle">
                <p><strong>Envío a:</strong> ${escapeHtml(p.nombreCliente || "-")} — ${escapeHtml(p.direccion || "-")}, ${escapeHtml(p.ciudad || "-")}</p>
                <p><strong>Teléfono:</strong> ${escapeHtml(p.telefono || "-")} · <strong>Correo:</strong> ${escapeHtml(p.correo || "-")}</p>
                <p><strong>Método de pago:</strong> ${escapeHtml(p.metodoPago || "-")}</p>
                ${p.notas ? `<p><strong>Notas:</strong> ${escapeHtml(p.notas)}</p>` : ""}
            </div>
            <div class="pedido-items">
                <table class="pedido-tabla">
                    <thead><tr><th>Producto</th><th>Talla</th><th>Color</th><th>Cant.</th><th>Precio</th></tr></thead>
                    <tbody>${itemsHtml || '<tr><td colspan="5">Sin items</td></tr>'}</tbody>
                </table>
            </div>
            <div class="pedido-totales">
                <span>Subtotal: ${formatearCOP(p.subtotal)}</span>
                <span>Envío: ${formatearCOP(p.envio)}</span>
                <span class="total-final">Total: ${formatearCOP(p.total)}</span>
            </div>
        </article>
    `;
}

function formatearFecha(valor) {
    if (!valor) return "-";
    const d = new Date(String(valor).replace(' ', 'T'));
    if (isNaN(d.getTime())) return String(valor);
    return d.toLocaleString('es-CO');
}

function formatearCOP(valor) {
    const numero = Number(valor);
    if (!Number.isFinite(numero)) return "$0";
    return numero.toLocaleString("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });
}

async function leerJsonSeguro(res) { try { return await res.json(); } catch (_e) { return null; } }

function escapeHtml(texto) {
    return String(texto)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}
