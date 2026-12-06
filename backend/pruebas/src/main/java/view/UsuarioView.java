package view;

import controller.ControllerException;
import controller.UsuarioController;
import model.Usuario;

import java.util.List;

public class UsuarioView {

    private static final String[] OPCIONES = {"Mostrar", "Agregar", "Editar", "Eliminar", "Volver"};

    private final UsuarioController controller = new UsuarioController();

    public void menu() {
        while (true) {
            Object opcion = ViewUtil.seleccionar("USUARIOS", OPCIONES);
            if (opcion == null) {
                return;
            }
            try {
                switch (opcion.toString()) {
                    case "Mostrar" -> mostrar();
                    case "Agregar" -> agregar();
                    case "Editar" -> editar();
                    case "Eliminar" -> eliminar();
                    default -> {
                        return;
                    }
                }
            } catch (ControllerException e) {
                ViewUtil.error(e.getMessage());
            }
        }
    }

    private void mostrar() {
        List<Usuario> usuarios = controller.mostrar();
        if (usuarios.isEmpty()) {
            ViewUtil.mensaje("No hay usuarios registrados.");
            return;
        }
        StringBuilder texto = new StringBuilder("USUARIOS (" + usuarios.size() + ")\n\n");
        for (Usuario u : usuarios) {
            texto.append("#").append(u.getId())
                    .append(" - ").append(u.getNombre())
                    .append(" | correo: ").append(u.getCorreo())
                    .append(" | telefono: ").append(u.getTelefono() == null ? "-" : u.getTelefono())
                    .append(" | registro: ").append(u.getFechaRegistro() == null ? "-" : u.getFechaRegistro())
                    .append('\n');
        }
        ViewUtil.mensaje(texto.toString());
    }

    private void agregar() {
        Usuario usuario = new Usuario();
        usuario.setNombre(ViewUtil.texto("Nombre del usuario:"));
        usuario.setCorreo(ViewUtil.texto("Correo:"));
        usuario.setHashContrasena(ViewUtil.texto("Hash de contrasena (no guardar texto plano):"));
        usuario.setTelefono(telefonoOpcional(ViewUtil.texto("Telefono (opcional, dejar vacio para ninguno):")));

        if (controller.agregar(usuario)) {
            ViewUtil.mensaje("Usuario agregado correctamente.");
        } else {
            ViewUtil.error("No se pudo agregar el usuario.");
        }
    }

    private void editar() {
        int id = ViewUtil.entero("ID del usuario a editar:");
        if (id <= 0) {
            return;
        }
        Usuario usuario = controller.buscarPorId(id).orElse(null);
        if (usuario == null) {
            ViewUtil.error("No existe un usuario con id " + id);
            return;
        }

        usuario.setNombre(ViewUtil.texto("Nombre", usuario.getNombre()));
        usuario.setCorreo(ViewUtil.texto("Correo", usuario.getCorreo()));
        usuario.setHashContrasena(ViewUtil.texto("Hash de contrasena", usuario.getHashContrasena()));
        String telefonoActual = usuario.getTelefono() == null ? "" : usuario.getTelefono();
        String telefono = ViewUtil.texto("Telefono (vacio para ninguno)", telefonoActual);
        usuario.setTelefono(telefonoOpcional(telefono));

        if (controller.editar(usuario)) {
            ViewUtil.mensaje("Usuario actualizado correctamente.");
        } else {
            ViewUtil.error("No se pudo actualizar el usuario.");
        }
    }

    private static String telefonoOpcional(String valor) {
        return (valor == null || valor.isBlank()) ? null : valor.trim();
    }

    private void eliminar() {
        int id = ViewUtil.entero("ID del usuario a eliminar:");
        if (id <= 0) {
            return;
        }
        if (ViewUtil.siNo("Seguro que deseas eliminar el usuario " + id + "?")) {
            if (controller.eliminar(id)) {
                ViewUtil.mensaje("Usuario eliminado correctamente.");
            } else {
                ViewUtil.error("No se encontro el usuario con id " + id);
            }
        }
    }
}
