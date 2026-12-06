// ===============================================
// DETALLE DE PRODUCTO — conectado a la API
// Muestra tallas/colores reales y stock por variante
// ===============================================

var API_BASE = window.RENACIENTE_API_BASE || "http://localhost:8080/api";

var estado = window.__detalleEstado || (window.__detalleEstado = {
    producto: null,
    variantes: [],
    imagenes: [],
    talla: null,
    color: null,
    variante: null
});

document.addEventListener("DOMContentLoaded", iniciarDetalle);

async function iniciarDetalle() {
    prepararEventosBase();
    let id = obtenerIdProducto();
    const nombre = obtenerNombreProducto();

    // Si no viene ?id=, intentamos resolver por ?nombre= o tomar el primer producto.
    if (!id) {
        try {
            const urlLista = nombre
                ? (API_BASE + "/productos?buscar=" + encodeURIComponent(nombre))
                : (API_BASE + "/productos");
            const res = await fetch(urlLista);
            if (res.ok) {
                const productos = await res.json();
                if (Array.isArray(productos) && productos.length > 0) {
                    const elegido = nombre
                        ? (productos.find(function (p) { return normalizar(p.nombre) === normalizar(nombre); }) || productos[0])
                        : productos[0];
                    id = elegido.id;
                    const url = new URL(window.location.href);
                    url.searchParams.set("id", String(id));
                    window.history.replaceState({}, "", url);
                }
            }
        } catch (_e) {
            // sin API, seguimos al mensaje de error
        }
    }

    if (!id) {
        setEstadoCarga("No se encontró el producto. Vuelve al catálogo y elige una camiseta.", true);
        mostrarEstado("No se pudo cargar un producto (verifica que exista en la base de datos y que la API esté encendida).", true);
        desactivarCompra();
        return;
    }

    await cargarProducto(id);
}

function obtenerIdProducto() {
    const params = new URLSearchParams(window.location.search);
    const valor = Number(params.get("id"));
    return Number.isInteger(valor) && valor > 0 ? valor : null;
}

function obtenerNombreProducto() {
    const params = new URLSearchParams(window.location.search);
    const nombre = params.get("nombre");
    return nombre ? nombre.trim() : "";
}

function prepararEventosBase() {
    const btn = document.getElementById("btn-agregar");
    if (btn) btn.addEventListener("click", agregarProductoAlCarrito);
    const btnPagar = document.getElementById("btn-comprar-ahora");
    if (btnPagar) btnPagar.addEventListener("click", irAPagar);
}

async function cargarProducto(id) {
    setEstadoCarga("Cargando producto...", false);
    mostrarEstado("Cargando información de stock...", false);
    try {
        const [productoRes, variantesRes, imagenesRes] = await Promise.all([
            fetch(API_BASE + "/productos/" + id),
            fetch(API_BASE + "/variantes?producto=" + id),
            fetch(API_BASE + "/imagenes?producto=" + id)
        ]);

        if (!productoRes.ok) {
            throw new Error(productoRes.status === 404
                ? "No se encontró el producto solicitado."
                : "No se pudo cargar el producto.");
        }

        estado.producto = await productoRes.json();
        estado.variantes = variantesRes.ok ? await variantesRes.json() : [];
        estado.imagenes = imagenesRes.ok ? await imagenesRes.json() : [];

        renderizarProducto();
        renderizarOpciones();
        actualizarDisponibilidad();
        setEstadoCarga("", false);
        cargarRelacionados(estado.producto.id);
    } catch (error) {
        console.error(error);
        const mensaje = error.name === "TypeError"
            ? "No se pudo conectar con la API. Asegúrate de que el backend esté encendido en http://localhost:8080."
            : error.message;
        mostrarEstado(mensaje, true);
        desactivarCompra();
    }
}

function renderizarProducto() {
    const p = estado.producto;
    document.title = p.nombre + " — RENACIENTE";
    document.getElementById("nombre-producto").textContent = p.nombre;
    document.getElementById("precio-detalle").textContent = formatearPrecioLocal(Number(p.precio));
    document.getElementById("descripcion-producto").textContent =
        p.descripcion || "Sin descripción disponible.";

    const principal = document.getElementById("imagen-principal");
    const miniaturas = document.getElementById("miniaturas");
    const imagenes = (estado.imagenes || [])
        .map(function (img) { return img.ruta; })
        .filter(function (ruta) { return !!ruta; });

    const fallback = "../src/assets/modelo_camiseta_renaciente_short.png";
    const lista = imagenes.length > 0 ? imagenes : [fallback];

    principal.src = resolverRutaImagen(lista[0]);
    principal.alt = p.nombre;

    miniaturas.innerHTML = "";
    lista.forEach(function (ruta, indice) {
        const img = document.createElement("img");
        img.src = resolverRutaImagen(ruta);
        img.alt = p.nombre + " - imagen " + (indice + 1);
        if (indice === 0) img.classList.add("activa");
        img.addEventListener("click", function () {
            cambiarImagen(img, img.src);
        });
        miniaturas.appendChild(img);
    });
}

function resolverRutaImagen(ruta) {
    if (!ruta) return "../src/assets/modelo_camiseta_renaciente_short.png";
    if (/^https?:\/\//i.test(ruta) || ruta.startsWith("../") || ruta.startsWith("./") || ruta.startsWith("/")) {
        return ruta;
    }
    // Rutas guardadas como "src/assets/..." en BD
    return "../" + ruta.replace(/^\/+/, "");
}

function renderizarOpciones() {
    const tallas = valoresUnicos(estado.variantes.map(function (v) { return v.talla; }));
    const colores = valoresUnicos(estado.variantes.map(function (v) { return v.color; }));

    renderizarGrupo("opciones-talla", tallas, "talla", seleccionarTalla);
    renderizarGrupo("opciones-color", colores, "color", seleccionarColor);

    if (tallas.length === 0 || colores.length === 0) {
        mostrarEstado("Este producto no tiene variantes configuradas (talla/color).", true);
    }
}

function renderizarGrupo(contenedorId, valores, dataKey, onClick) {
    const contenedor = document.getElementById(contenedorId);
    contenedor.innerHTML = "";

    if (valores.length === 0) {
        const vacio = document.createElement("span");
        vacio.className = "texto-secundario";
        vacio.textContent = "No disponible";
        contenedor.appendChild(vacio);
        return;
    }

    valores.forEach(function (valor) {
        const boton = document.createElement("button");
        boton.type = "button";
        boton.textContent = valor;
        boton.dataset[dataKey] = valor;
        boton.addEventListener("click", function () { onClick(valor, boton); });
        contenedor.appendChild(boton);
    });
}

function seleccionarTalla(valor, boton) {
    estado.talla = valor;
    marcarActivo("opciones-talla", boton);
    actualizarDisponibilidad();
}

function seleccionarColor(valor, boton) {
    estado.color = valor;
    marcarActivo("opciones-color", boton);
    actualizarDisponibilidad();
}

function marcarActivo(contenedorId, botonActivo) {
    const botones = document.querySelectorAll("#" + contenedorId + " button");
    botones.forEach(function (b) { b.classList.toggle("activo", b === botonActivo); });
}

function actualizarDisponibilidad() {
    const btn = document.getElementById("btn-agregar");
    const btnPagar = document.getElementById("btn-comprar-ahora");
    const stockInfo = document.getElementById("stock-info");

    if (!estado.producto) {
        desactivarCompra();
        return;
    }

    // Refrescar qué opciones tienen stock según la otra selección
    refrescarOpcionesDisponibles();

    if (!estado.talla || !estado.color) {
        estado.variante = null;
        btn.disabled = true;
        if (btnPagar) btnPagar.disabled = true;
        stockInfo.textContent = "Selecciona talla y color para ver la disponibilidad.";
        stockInfo.className = "stock-info";
        return;
    }

    estado.variante = estado.variantes.find(function (v) {
        return normalizar(v.talla) === normalizar(estado.talla)
            && normalizar(v.color) === normalizar(estado.color);
    }) || null;

    if (!estado.variante) {
        btn.disabled = true;
        if (btnPagar) btnPagar.disabled = true;
        stockInfo.textContent = "No hay una variante disponible para " + estado.talla + " / " + estado.color + ".";
        stockInfo.className = "stock-info sin-stock";
        return;
    }

    const stock = Number(estado.variante.stock) || 0;
    if (stock > 0) {
        btn.disabled = false;
        if (btnPagar) btnPagar.disabled = false;
        stockInfo.textContent = "Disponible: " + stock + " unidad" + (stock === 1 ? "" : "es") + " en stock.";
        stockInfo.className = "stock-info con-stock";
    } else {
        btn.disabled = true;
        if (btnPagar) btnPagar.disabled = true;
        stockInfo.textContent = "Agotado para " + estado.talla + " / " + estado.color + ".";
        stockInfo.className = "stock-info sin-stock";
    }
}

function refrescarOpcionesDisponibles() {
    // Deshabilita visualmente tallas/colores que no tienen stock con la selección actual
    const botonesTalla = document.querySelectorAll("#opciones-talla button[data-talla]");
    botonesTalla.forEach(function (b) {
        const talla = b.dataset.talla;
        const hayStock = estado.variantes.some(function (v) {
            return normalizar(v.talla) === normalizar(talla)
                && (!estado.color || normalizar(v.color) === normalizar(estado.color))
                && Number(v.stock) > 0;
        });
        b.classList.toggle("sin-disponibilidad", !hayStock);
        b.disabled = !hayStock;
        if (!hayStock && normalizar(estado.talla) === normalizar(talla)) {
            estado.talla = null;
            b.classList.remove("activo");
        }
    });

    const botonesColor = document.querySelectorAll("#opciones-color button[data-color]");
    botonesColor.forEach(function (b) {
        const color = b.dataset.color;
        const hayStock = estado.variantes.some(function (v) {
            return normalizar(v.color) === normalizar(color)
                && (!estado.talla || normalizar(v.talla) === normalizar(estado.talla))
                && Number(v.stock) > 0;
        });
        b.classList.toggle("sin-disponibilidad", !hayStock);
        b.disabled = !hayStock;
        if (!hayStock && normalizar(estado.color) === normalizar(color)) {
            estado.color = null;
            b.classList.remove("activo");
        }
    });
}

function construirItemCarrito() {
    if (!estado.producto || !estado.variante) return null;
    const stock = Number(estado.variante.stock) || 0;
    if (stock <= 0) return null;
    const imagen = document.getElementById("imagen-principal").getAttribute("src");
    return {
        id: estado.variante.id, // id de variante: identifica talla+color+producto
        productoId: estado.producto.id,
        nombre: estado.producto.nombre,
        precio: Number(estado.producto.precio),
        talla: estado.variante.talla,
        color: estado.variante.color,
        imagen: imagen,
        cantidad: 1,
        stockMax: stock
    };
}

function agregarProductoAlCarrito() {
    const item = construirItemCarrito();
    if (!item) {
        mostrarEstado("Esta variante está agotada o no has seleccionado talla y color.", true);
        return null;
    }

    const resultado = agregarAlCarrito(item);
    if (!resultado || resultado.ok) {
        mostrarEstado("Producto añadido al carrito (" + item.talla + " / " + item.color + ").", false, true);
        return { ok: true };
    } else {
        const msg = resultado.disponible > 0
            ? "Solo puedes agregar " + resultado.disponible + " más. Ya tienes " + resultado.enCarrito + " en el carrito y el stock disponible es " + resultado.maxStock + "."
            : "Ya tienes en el carrito el máximo disponible (" + resultado.maxStock + ") para esta talla y color.";
        mostrarEstado(msg, true);
        return { ok: false, sinCupo: resultado.disponible === 0 };
    }
}

function irAPagar() {
    const item = construirItemCarrito();
    if (!item) {
        mostrarEstado("Selecciona una talla y color disponibles antes de continuar.", true);
        return;
    }
    const resultado = agregarProductoAlCarrito();
    // Si se agregó, o ya estaba el máximo en carrito, igual puede ir a pagar
    if (!resultado || resultado.ok || resultado.sinCupo) {
        window.location.href = "./pago_envio.html";
    }
}

function desactivarCompra() {
    const btn = document.getElementById("btn-agregar");
    if (btn) btn.disabled = true;
}

function mostrarEstado(mensaje, esError, exito) {
    const el = document.getElementById("stock-info");
    el.textContent = mensaje;
    el.className = "stock-info" + (esError ? " sin-stock" : (exito ? " con-stock" : ""));
}

function setEstadoCarga(mensaje, esError) {
    const el = document.getElementById("estado-carga");
    if (!el) return;
    el.textContent = mensaje;
    el.className = "stock-info" + (esError ? " sin-stock" : "");
    el.style.display = mensaje ? "block" : "none";
}

function valoresUnicos(lista) {
    const vistos = new Set();
    const salida = [];
    lista.forEach(function (v) {
        if (v === null || v === undefined) return;
        const texto = String(v).trim();
        if (!texto) return;
        const clave = normalizar(texto);
        if (vistos.has(clave)) return;
        vistos.add(clave);
        salida.push(texto);
    });
    return salida;
}

function normalizar(texto) {
    return String(texto).trim().toLowerCase();
}

function formatearPrecioLocal(valor) {
    if (typeof formatearPrecio === "function") return formatearPrecio(valor);
    return "$" + Number(valor).toLocaleString("es-CO");
}

// Expuesta para los onclick inline que pueda haber en HTML
async function cargarRelacionados(idActual) {
    const contenedor = document.getElementById("relacionados-vitrina");
    if (!contenedor) return;
    try {
        const [prodRes, imgRes] = await Promise.all([
            fetch(API_BASE + "/productos"),
            fetch(API_BASE + "/imagenes")
        ]);
        if (!prodRes.ok) return;
        const productos = await prodRes.json();
        const imagenes = imgRes.ok ? await imgRes.json() : [];
        const mapaImagen = {};
        imagenes.forEach(function (img) {
            const pid = Number(img.productoId ?? img.producto_id);
            if (Number.isFinite(pid) && !mapaImagen[pid] && img.ruta) mapaImagen[pid] = img.ruta;
        });

        const otros = productos.filter(function (p) { return Number(p.id) !== Number(idActual); });
        // Mezclar aleatoriamente (Fisher-Yates) y tomar 3
        for (let i = otros.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            const tmp = otros[i];
            otros[i] = otros[j];
            otros[j] = tmp;
        }
        const seleccion = otros.slice(0, 3);

        contenedor.innerHTML = "";
        seleccion.forEach(function (p) {
            const img = resolverRutaImagen(mapaImagen[Number(p.id)]);
            const article = document.createElement("article");
            article.className = "prenda";
            article.innerHTML =
                '<a href="./detalleProductos.html?id=' + encodeURIComponent(p.id) + '">' +
                    '<img src="' + escapeHtml(img) + '" alt="' + escapeHtml(p.nombre || "Camiseta") + '">' +
                '</a>' +
                '<h3>' + escapeHtml(p.nombre || "") + '</h3>' +
                '<p class="precio">' + formatearPrecioLocal(Number(p.precio)) + '</p>';
            contenedor.appendChild(article);
        });
    } catch (_e) {
        // si falla, no rompemos el detalle
    }
}

function escapeHtml(texto) {
    return String(texto)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function cambiarImagen(miniatura, nuevaSrc) {
    document.getElementById("imagen-principal").src = nuevaSrc;
    document.querySelectorAll(".miniaturas img").forEach(function (img) {
        img.classList.toggle("activa", img === miniatura);
    });
}
window.cambiarImagen = cambiarImagen;
