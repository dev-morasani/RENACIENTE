// ===============================================
// CARRITO — lógica con localStorage, por usuario
// ===============================================

var COSTO_ENVIO = 8000;

// -------------------------
// Clave del carrito según el usuario logueado
// -------------------------
function claveCarrito() {
    const datos = localStorage.getItem("usuario");
    if (datos) {
        try {
            const u = JSON.parse(datos);
            return "carrito_" + u.id;
        } catch (e) {
            return "carrito_invitado";
        }
    }
    return "carrito_invitado";
}

// -------------------------
// Utilidades
// -------------------------
function obtenerCarrito() {
    const datos = localStorage.getItem(claveCarrito());
    return datos ? JSON.parse(datos) : [];
}

function guardarCarrito(carrito) {
    localStorage.setItem(claveCarrito(), JSON.stringify(carrito));
    actualizarBadge();
}

function formatearPrecio(valor) {
    return "$" + valor.toLocaleString("es-CO");
}

function agregarAlCarrito(item) {
    const carrito = obtenerCarrito();
    const existente = carrito.find(function (i) {
        return i.id === item.id;
    });

    const maxStock = Number(item.stockMax ?? (existente ? existente.stockMax : Infinity));
    const cantidadActual = existente ? (Number(existente.cantidad) || 0) : 0;
    const cantidadNueva = (Number(item.cantidad) || 1);

    if (Number.isFinite(maxStock) && (cantidadActual + cantidadNueva) > maxStock) {
        const disponible = Math.max(0, maxStock - cantidadActual);
        return { ok: false, disponible: disponible, maxStock: maxStock, enCarrito: cantidadActual };
    }

    if (existente) {
        existente.cantidad = cantidadActual + cantidadNueva;
        if (Number.isFinite(maxStock)) existente.stockMax = maxStock;
        if (!existente.imagen && item.imagen) existente.imagen = item.imagen;
    } else {
        carrito.push({
            id: item.id,
            productoId: item.productoId,
            nombre: item.nombre,
            precio: Number(item.precio) || 0,
            talla: item.talla,
            color: item.color,
            imagen: item.imagen,
            cantidad: cantidadNueva,
            stockMax: Number.isFinite(maxStock) ? maxStock : undefined
        });
    }

    guardarCarrito(carrito);
    return { ok: true };
}

// -------------------------
// Eliminar un ítem
// -------------------------
function eliminarItem(id) {
    let carrito = obtenerCarrito();
    carrito = carrito.filter(function (item) {
        return item.id !== id;
    });
    guardarCarrito(carrito);
    renderizarCarrito();
}

// -------------------------
// Cambiar cantidad (+1 / -1)
// -------------------------
function cambiarCantidad(id, delta) {
    const carrito = obtenerCarrito();
    const item = carrito.find(function (i) {
        return i.id === id;
    });
    if (!item) return;

    const maxStock = Number(item.stockMax);
    let nueva = (Number(item.cantidad) || 1) + delta;
    if (nueva < 1) nueva = 1;
    if (Number.isFinite(maxStock) && maxStock > 0 && nueva > maxStock) {
        nueva = maxStock;
        mostrarAvisoCarrito("Solo hay " + maxStock + " unidad(es) disponible(s) de este producto.");
    }
    item.cantidad = nueva;

    guardarCarrito(carrito);
    renderizarCarrito();
}

function mostrarAvisoCarrito(texto) {
    let aviso = document.getElementById("aviso-carrito");
    if (!aviso) {
        const contenedor = document.querySelector(".carrito-contenedor") || document.querySelector(".contenido_principal");
        if (!contenedor) { alert(texto); return; }
        aviso = document.createElement("p");
        aviso.id = "aviso-carrito";
        aviso.className = "stock-info sin-stock";
        contenedor.insertBefore(aviso, contenedor.children[2] || null);
    }
    aviso.textContent = texto;
    aviso.style.display = "block";
}

// -------------------------
// Badge del icono del carrito (todas las páginas)
// -------------------------
function actualizarBadge() {
    const carrito = obtenerCarrito();
    const total = carrito.reduce(function (suma, item) {
        return suma + item.cantidad;
    }, 0);

    let badge = document.querySelector(".carrito-badge");
    if (!badge) {
        const icono = document.querySelector(".carrito-menu");
        if (!icono) return;
        badge = document.createElement("span");
        badge.className = "carrito-badge";
        icono.appendChild(badge);
    }

    if (total > 0) {
        badge.textContent = total;
        badge.classList.remove("oculto");
    } else {
        badge.classList.add("oculto");
    }
}

// -------------------------
// Renderizar el carrito (solo en carrito.html)
// -------------------------
function renderizarCarrito() {
    const contenedor = document.getElementById("lista-carrito");
    const resumen = document.getElementById("resumen-carrito");

    // Si no estamos en carrito.html, salir
    if (!contenedor) return;

// Cambiar el título si hay usuario logueado
const titulo = document.getElementById("titulo-carrito");
if (titulo) {
    const datos = localStorage.getItem("usuario");
    if (datos) {
        try {
            const u = JSON.parse(datos);
            titulo.textContent = "Carrito de " + u.nombre;
        } catch (e) {
            titulo.textContent = "Tu carrito";
        }
    } else {
        titulo.textContent = "Tu carrito";
    }
}

    const carrito = obtenerCarrito();

    // Carrito vacío
    if (carrito.length === 0) {
        contenedor.innerHTML = `
            <div class="carrito-vacio">
                <p>Tu carrito está vacío.</p>
                <a href="./index.html">Ver camisetas</a>
            </div>
        `;
        if (resumen) resumen.innerHTML = "";
        return;
    }

    // Ítems
    let html = "";
    let subtotal = 0;

    carrito.forEach(function (item) {
        const precioTotal = item.precio * item.cantidad;
        subtotal += precioTotal;

        const imagen = item.imagen || "../src/assets/modelo_camiseta_renaciente_short.png";

        const maxStock = Number(item.stockMax);
        const enMax = Number.isFinite(maxStock) && maxStock > 0 && (Number(item.cantidad) || 0) >= maxStock;
        const avisoStock = enMax
            ? `<span class="variante" style="color:#860909;">Máximo disponible: ${maxStock}</span>`
            : (Number.isFinite(maxStock) && maxStock > 0 ? `<span class="variante">Disponibles: ${maxStock}</span>` : "");

        html += `
            <div class="item-carrito">
                <img src="${imagen}" alt="${item.nombre}">
                <div class="datos">
                    <h3>${item.nombre}</h3>
                    <span class="variante">Talla ${item.talla} · ${item.color}</span>
                    <span class="precio-unit">${formatearPrecio(item.precio)} c/u</span>
                    ${avisoStock}
                </div>
                <div class="cantidad-control">
                    <button onclick="cambiarCantidad(${item.id}, -1)">−</button>
                    <span>${item.cantidad}</span>
                    <button onclick="cambiarCantidad(${item.id}, 1)" ${enMax ? 'disabled title="No hay más stock disponible"' : ''}>+</button>
                </div>
                <div class="col-precio">
                    <span class="precio-total">${formatearPrecio(precioTotal)}</span>
                    <button class="btn-eliminar" onclick="eliminarItem(${item.id})">Eliminar</button>
                </div>
            </div>
        `;
    });

    contenedor.innerHTML = html;

    // Resumen
    const total = subtotal + COSTO_ENVIO;
    resumen.innerHTML = `
        <div class="linea"><span>Subtotal</span><span>${formatearPrecio(subtotal)}</span></div>
        <div class="linea"><span>Envío</span><span>${formatearPrecio(COSTO_ENVIO)}</span></div>
        <div class="linea total"><span>Total</span><span>${formatearPrecio(total)}</span></div>
        <div class="acciones-carrito">
            <a href="./index.html" class="btn-secundario">Seguir comprando</a>
            <a href="./pago_envio.html" class="btn-primario">Ir a pagar</a>
        </div>
    `;
}

// -------------------------
// Ejecutar al cargar la página
// -------------------------
actualizarBadge();
renderizarCarrito();