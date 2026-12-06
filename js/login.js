// ===============================================
// LOGIN — conectado a la API (backend Maven)
// ===============================================

var API_BASE = window.RENACIENTE_API_BASE || "http://localhost:8080/api";

// Si ya hay sesión, prellenar el correo (sin forzar redirección).
const sesion = leerSesion();
if (sesion && sesion.correo) {
    const campoCorreo = document.getElementById("correo");
    if (campoCorreo && !campoCorreo.value) campoCorreo.value = sesion.correo;
}

document.getElementById("form-login").addEventListener("submit", async function (evento) {
    evento.preventDefault();

    const correo = document.getElementById("correo").value.trim();
    const contrasena = document.getElementById("contrasena").value;
    const boton = evento.submitter || this.querySelector('button[type="submit"]');

    if (!correo || !contrasena) {
        mostrarMensaje("Ingresa tu correo y contraseña.", "error");
        return;
    }

    boton.disabled = true;
    mostrarMensaje("Verificando tus datos...", "exito");

    try {
        const respuesta = await fetch(API_BASE + "/auth/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ correo, contrasena })
        });

        const datos = await leerJsonSeguro(respuesta);
        if (!respuesta.ok) {
            throw new Error((datos && datos.message) || "No se pudo iniciar sesión.");
        }

        localStorage.setItem("usuario", JSON.stringify({
            id: datos.id,
            nombre: datos.nombre,
            correo: datos.correo,
            telefono: datos.telefono
        }));

        mostrarMensaje("¡Bienvenido, " + datos.nombre + "! Redirigiendo...", "exito");
        setTimeout(function () {
            window.location.href = "./index.html";
        }, 900);
    } catch (error) {
        const mensaje = error.name === "TypeError"
            ? "No se pudo conectar con la API. Asegúrate de que el backend esté encendido en http://localhost:8080."
            : error.message;
        mostrarMensaje(mensaje, "error");
    } finally {
        boton.disabled = false;
    }
});

function leerSesion() {
    try {
        return JSON.parse(localStorage.getItem("usuario"));
    } catch (_e) {
        return null;
    }
}

async function leerJsonSeguro(respuesta) {
    try {
        return await respuesta.json();
    } catch (_e) {
        return null;
    }
}

function mostrarMensaje(texto, tipo) {
    const mensaje = document.getElementById("mensaje");
    mensaje.textContent = texto;
    mensaje.className = "mensaje " + tipo;
    mensaje.scrollIntoView({ behavior: "smooth", block: "center" });
}
