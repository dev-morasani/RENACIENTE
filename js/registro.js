// ===============================================
// REGISTRO — conectado a la API (backend Maven)
// ===============================================

var API_BASE = window.RENACIENTE_API_BASE || "http://localhost:8080/api";

document.getElementById("form-registro").addEventListener("submit", async function (evento) {
    evento.preventDefault();

    const nombre = document.getElementById("nombre").value.trim();
    const correo = document.getElementById("correo").value.trim();
    const telefono = document.getElementById("telefono").value.trim();
    const contrasena = document.getElementById("contrasena").value;
    const confirmar = document.getElementById("confirmar").value;
    const boton = evento.submitter || this.querySelector('button[type="submit"]');

    if (!nombre || !correo || !contrasena || !confirmar) {
        mostrarMensaje("Completa todos los campos obligatorios.", "error");
        return;
    }
    if (contrasena.length < 8) {
        mostrarMensaje("La contraseña debe tener al menos 8 caracteres.", "error");
        return;
    }
    if (contrasena !== confirmar) {
        mostrarMensaje("Las contraseñas no coinciden.", "error");
        return;
    }
    const regexCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!regexCorreo.test(correo)) {
        mostrarMensaje("El correo no es válido.", "error");
        return;
    }

    boton.disabled = true;
    mostrarMensaje("Creando tu cuenta...", "exito");

    try {
        const respuesta = await fetch(API_BASE + "/auth/registro", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ nombre, correo, telefono: telefono || null, contrasena })
        });

        const datos = await leerJsonSeguro(respuesta);
        if (!respuesta.ok) {
            throw new Error((datos && datos.message) || "No se pudo crear la cuenta.");
        }

        localStorage.setItem("usuario", JSON.stringify({
            id: datos.id,
            nombre: datos.nombre,
            correo: datos.correo,
            telefono: datos.telefono
        }));

        mostrarMensaje("¡Cuenta creada! Redirigiendo al inicio de sesión...", "exito");
        setTimeout(function () {
            window.location.href = "./login.html";
        }, 1200);
    } catch (error) {
        const mensaje = error.name === "TypeError"
            ? "No se pudo conectar con la API. Asegúrate de que el backend esté encendido en http://localhost:8080."
            : error.message;
        mostrarMensaje(mensaje, "error");
    } finally {
        boton.disabled = false;
    }
});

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
