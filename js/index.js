// ===============================================
// VITRINA - carga desde la DB (API) y ordena por precio
// ===============================================

var API_BASE = window.RENACIENTE_API_BASE || "http://localhost:8080/api";

var productosCache = [];
var variantesPorProducto = new Map();
var imagenPorProducto = new Map();

document.addEventListener("DOMContentLoaded", () => {
    inicializarFiltros();
    cargarVitrina();
});

async function cargarVitrina() {
    const contenedor = document.getElementById("vitrina");
    mostrarEstadoVitrina("Cargando productos...");

    try {
        const [prodRes, varRes, imgRes] = await Promise.all([
            fetch(API_BASE + "/productos"),
            fetch(API_BASE + "/variantes"),
            fetch(API_BASE + "/imagenes")
        ]);

        if (!prodRes.ok) throw new Error("No se pudieron cargar los productos");

        const productos = await prodRes.json();
        const variantes = varRes.ok ? await varRes.json() : [];
        const imagenes = imgRes.ok ? await imgRes.json() : [];

        variantesPorProducto = agruparVariantes(variantes);
        imagenPorProducto = agruparImagenes(imagenes);
        productosCache = Array.isArray(productos) ? productos : [];

        aplicarOrdenYRender();
    } catch (error) {
        console.error(error);
        const mensaje = error.name === "TypeError"
            ? "No se pudo conectar con la API (http://localhost:8080). Enciende el backend para ver los productos de la base de datos."
            : error.message;
        mostrarEstadoVitrina(mensaje, true);
    }
}

function agruparVariantes(variantes) {
    const mapa = new Map();
    (variantes || []).forEach(v => {
        const id = Number(v.productoId ?? v.producto_id);
        if (!Number.isFinite(id)) return;
        if (!mapa.has(id)) mapa.set(id, []);
        mapa.get(id).push(v);
    });
    return mapa;
}

function agruparImagenes(imagenes) {
    const mapa = new Map();
    (imagenes || []).forEach(img => {
        const id = Number(img.productoId ?? img.producto_id);
        if (!Number.isFinite(id)) return;
        if (!mapa.has(id) && img.ruta) mapa.set(id, img.ruta);
    });
    return mapa;
}

function aplicarOrdenYRender() {
    const orden = document.getElementById("orden-precio")?.value || "desc";
    const lista = [...productosCache].sort((a, b) => {
        const pa = Number(a.precio);
        const pb = Number(b.precio);
        return orden === "asc" ? pa - pb : pb - pa; // asc = menor->mayor, desc = mayor->menor
    });
    renderizarProductos(lista);
    aplicarFiltros();
}

function renderizarProductos(productos) {
    const contenedor = document.getElementById("vitrina");
    if (!contenedor) return;

    if (!productos || productos.length === 0) {
        mostrarEstadoVitrina("No hay productos en la base de datos.");
        return;
    }

    contenedor.innerHTML = "";
    productos.forEach(p => {
        const variantes = variantesPorProducto.get(Number(p.id)) || [];
        // Solo tallas con stock disponible (> 0) para que el filtro refleje disponibilidad real
        const tallasConStock = [...new Set(
            variantes
                .filter(v => Number(v.stock) > 0)
                .map(v => String(v.talla).trim())
                .filter(Boolean)
        )];
        const dataTallas = tallasConStock.join(" ");
        const categoria = inferirCategoria(p.nombre);
        const imagen = resolverRutaImagen(imagenPorProducto.get(Number(p.id)));
        const precioNumero = Number(p.precio);

        const article = document.createElement("article");
        article.className = "prenda";
        article.dataset.tallas = dataTallas;
        article.dataset.categoria = categoria;
        article.dataset.precio = String(precioNumero);
        article.dataset.nombre = (p.nombre || "").toLowerCase();
        article.dataset.id = String(p.id);

        article.innerHTML = `
            <a href="../pages/detalleProductos.html?id=${encodeURIComponent(p.id)}">
                <img src="${escapeHtml(imagen)}" alt="${escapeHtml(p.nombre || "Camiseta")}">
            </a>
            <h3>${escapeHtml(p.nombre || "")}</h3>
            <p class="precio" data-precio="${precioNumero}">${formatearCOP(precioNumero)}</p>
        `;
        contenedor.appendChild(article);
    });
}

function resolverRutaImagen(ruta) {
    const fallback = "../src/assets/modelo_camiseta_renaciente_short.png";
    if (!ruta) return fallback;
    if (/^https?:\/\//i.test(ruta) || ruta.startsWith("../") || ruta.startsWith("./") || ruta.startsWith("/")) {
        return ruta;
    }
    return "../" + ruta.replace(/^\/+/, "");
}

function inferirCategoria(nombre) {
    const n = (nombre || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    // coincide con los data-categoria usados por el sidebar (especifico primero)
    if (n.includes("cuello redondo")) return "cuello-redondo";
    if (n.includes("cuello en v")) return "cuello-en-v";
    if (n.includes("cuello alto")) return "cuello-alto";
    if (n.includes("cuello barco")) return "cuello-barco";
    if (n.includes("cuello henley")) return "cuello-henley";
    if (n.includes("cuello polo")) return "cuello-polo";

    if (n.includes("sin mangas")) return "sin-mangas";
    if (n.includes("manga corta")) return "manga-corta";
    if (n.includes("manga larga")) return "manga-larga";
    if (n.includes("manga tres cuartos")) return "manga-tres-cuartos";
    if (n.includes("manga raglan")) return "manga-raglan";
    if (n.includes("manga caida")) return "manga-caida";
    if (n.includes("manga jamon")) return "manga-jamon";
    if (n.includes("manga farol")) return "manga-farol";
    if (n.includes("manga murcielago")) return "manga-murcielago";

    if (n.includes("slim fit")) return "slim-fit";
    if (n.includes("regular fit")) return "regular-fit";
    if (n.includes("relaxed fit")) return "relaxed-fit";
    if (n.includes("oversize")) return "oversize";
    if (n.includes("cropped")) return "cropped";
    if (n.includes("boxy")) return "boxy";
    return "otros";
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

function mostrarEstadoVitrina(mensaje, esError) {
    const contenedor = document.getElementById("vitrina");
    if (!contenedor) return;
    contenedor.innerHTML = `<p id="estado-vitrina" class="stock-info ${esError ? "sin-stock" : ""}">${escapeHtml(mensaje)}</p>`;
}

// ===============================================
// FILTROS (talla, buscador, categoria, limpiar)
// ===============================================

function inicializarFiltros() {
    const orden = document.getElementById("orden-precio");
    if (orden) {
        orden.addEventListener("change", () => {
            aplicarOrdenYRender();
        });
    }

    document.querySelectorAll(".opciones-tallas input").forEach(cb => {
        cb.addEventListener("change", aplicarFiltros);
    });

    const cajaBusqueda = document.getElementById("buscar");
    if (cajaBusqueda) {
        cajaBusqueda.addEventListener("input", aplicarFiltros);
    }

    document.querySelectorAll(".grupo-categorias a[data-categoria]").forEach(enlace => {
        enlace.addEventListener("click", function (evento) {
            evento.preventDefault();
            // toggle visual simple: marcar categoria activa
            const yaActiva = this.classList.contains("activa");
            document.querySelectorAll(".grupo-categorias a[data-categoria]").forEach(a => a.classList.remove("activa"));
            if (!yaActiva) this.classList.add("activa");
            aplicarFiltros();
        });
    });

    const btnLimpiar = document.getElementById("btn-limpiar");
    if (btnLimpiar) {
        btnLimpiar.addEventListener("click", () => {
            document.querySelectorAll(".opciones-tallas input").forEach(cb => { cb.checked = false; });
            const caja = document.getElementById("buscar");
            if (caja) caja.value = "";
            const ordenSel = document.getElementById("orden-precio");
            if (ordenSel) ordenSel.value = "desc";
            document.querySelectorAll(".grupo-categorias a[data-categoria]").forEach(a => a.classList.remove("activa"));
            aplicarOrdenYRender();
        });
    }
}

function obtenerTallasMarcadas() {
    return Array.from(document.querySelectorAll(".opciones-tallas input:checked")).map(cb => cb.value);
}

function obtenerCategoriaActiva() {
    const activa = document.querySelector(".grupo-categorias a[data-categoria].activa");
    return activa ? activa.getAttribute("data-categoria") : null;
}

function aplicarFiltros() {
    const prendas = Array.from(document.querySelectorAll(".vitrina .prenda"));
    if (prendas.length === 0) return; // nada cargado aun

    const tallasMarcadas = obtenerTallasMarcadas();
    const texto = (document.getElementById("buscar")?.value || "").toLowerCase().trim();
    const categoriaActiva = obtenerCategoriaActiva();

    let visibles = 0;
    prendas.forEach(prenda => {
        const tallasDeLaPrenda = (prenda.dataset.tallas || "").split(/\s+/).filter(Boolean);
        const nombre = (prenda.dataset.nombre || prenda.querySelector("h3")?.textContent || "").toLowerCase();
        const categoriaPrenda = prenda.dataset.categoria || "";

        let mostrar = true;

        // filtro talla (al menos una coincidencia)
        if (tallasMarcadas.length > 0) {
            mostrar = tallasDeLaPrenda.some(t => tallasMarcadas.includes(t));
        }

        // filtro busqueda
        if (mostrar && texto) {
            mostrar = nombre.includes(texto);
        }

        // filtro categoria (sidebar)
        if (mostrar && categoriaActiva) {
            mostrar = categoriaPrenda === categoriaActiva;
        }

        prenda.style.display = mostrar ? "" : "none";
        if (mostrar) visibles++;
    });

    mostrarMensajeVacio(visibles);
}

function mostrarMensajeVacio(visibles) {
    let mensaje = document.getElementById("sin-resultados");
    if (visibles === 0) {
        if (!mensaje) {
            mensaje = document.createElement("p");
            mensaje.id = "sin-resultados";
            mensaje.className = "stock-info sin-stock";
            mensaje.textContent = "No hay prendas que coincidan con los filtros.";
            document.getElementById("vitrina").appendChild(mensaje);
        }
        mensaje.style.display = "block";
    } else if (mensaje) {
        mensaje.style.display = "none";
    }
}
