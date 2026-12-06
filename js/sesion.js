// ===============================================
// SESIÓN — indicador de cuenta en el topbar
// ===============================================
(function () {
    const contenedor = document.getElementById("usuario-menu");
    if (!contenedor) return;

    const datos = localStorage.getItem("usuario");
    if (!datos) {
        // sin sesión: mostrar botones de login/registro
        contenedor.innerHTML =
            '<a href="../pages/login.html" class="login-menu" aria-label="Iniciar sesión">' +
                '<button class="btn-login" type="button">Iniciar sesión</button>' +
            '</a>' +
            '<a href="../pages/registro_user.html" class="login-menu" aria-label="Registrarse">' +
                '<button class="btn-login" type="button">Registrarse</button>' +
            '</a>';
        return;
    }

    let usuario;
    try { usuario = JSON.parse(datos); } catch (_e) { localStorage.removeItem("usuario"); return; }

    const nombre = usuario.nombre || "Mi cuenta";
    const inicial = nombre.charAt(0).toUpperCase();

    contenedor.innerHTML =
        '<div class="cuenta-wrap">' +
            '<button class="cuenta-btn" id="cuenta-btn" type="button" aria-haspopup="true" aria-expanded="false">' +
                '<span class="avatar-inicial">' + escapeHtml(inicial) + '</span>' +
                '<span class="cuenta-nombre">' + escapeHtml(primerNombre(nombre)) + '</span>' +
            '</button>' +
            '<div class="cuenta-dropdown" id="cuenta-dropdown">' +
                '<p class="cuenta-dropdown-nombre">Hola, ' + escapeHtml(nombre) + '</p>' +
                '<p class="cuenta-dropdown-correo">' + escapeHtml(usuario.correo || "") + '</p>' +
                '<a href="../pages/perfil.html">Mi perfil / Compras</a>' +
                '<button type="button" id="btn-cerrar-sesion" class="btn-cerrar-sesion">Cerrar sesión</button>' +
            '</div>' +
        '</div>';

    const btn = document.getElementById("cuenta-btn");
    const dropdown = document.getElementById("cuenta-dropdown");
    btn.addEventListener("click", function (e) {
        e.stopPropagation();
        const abierto = dropdown.classList.toggle("abierto");
        btn.setAttribute("aria-expanded", abierto ? "true" : "false");
    });
    document.addEventListener("click", function () {
        dropdown.classList.remove("abierto");
        btn.setAttribute("aria-expanded", "false");
    });
    dropdown.addEventListener("click", function (e) { e.stopPropagation(); });

    document.getElementById("btn-cerrar-sesion").addEventListener("click", function () {
        // conserva carritos? eliminamos solo sesion
        localStorage.removeItem("usuario");
        window.location.href = "./index.html";
    });

    function primerNombre(n) {
        return String(n).trim().split(/\s+/)[0] || "Cuenta";
    }
    function escapeHtml(texto) {
        return String(texto)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    }
})();
