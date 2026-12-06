package view;

import controller.CategoriaController;
import controller.ControllerException;
import model.Categoria;

import java.util.List;

public class CategoriaView {

    private static final String[] OPCIONES = {"Mostrar", "Agregar", "Editar", "Eliminar", "Volver"};

    private final CategoriaController controller = new CategoriaController();

    public void menu() {
        while (true) {
            Object opcion = ViewUtil.seleccionar("CATEGORIAS", OPCIONES);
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
        List<Categoria> categorias = controller.mostrar();
        if (categorias.isEmpty()) {
            ViewUtil.mensaje("No hay categorias registradas.");
            return;
        }
        StringBuilder texto = new StringBuilder("CATEGORIAS (" + categorias.size() + ")\n\n");
        for (Categoria c : categorias) {
            texto.append("#").append(c.getId()).append(" - ").append(c.getNombre())
                    .append(" | slug: ").append(c.getSlug()).append('\n');
        }
        ViewUtil.mensaje(texto.toString());
    }

    private void agregar() {
        Categoria categoria = new Categoria();
        categoria.setNombre(ViewUtil.texto("Nombre de la categoria:"));
        categoria.setSlug(ViewUtil.texto("Slug (ej. camisetas):"));

        if (controller.agregar(categoria)) {
            ViewUtil.mensaje("Categoria agregada correctamente.");
        } else {
            ViewUtil.error("No se pudo agregar la categoria.");
        }
    }

    private void editar() {
        int id = ViewUtil.entero("ID de la categoria a editar:");
        if (id <= 0) {
            return;
        }
        Categoria categoria = controller.buscarPorId(id).orElse(null);
        if (categoria == null) {
            ViewUtil.error("No existe una categoria con id " + id);
            return;
        }

        categoria.setNombre(ViewUtil.texto("Nombre", categoria.getNombre()));
        categoria.setSlug(ViewUtil.texto("Slug", categoria.getSlug()));

        if (controller.editar(categoria)) {
            ViewUtil.mensaje("Categoria actualizada correctamente.");
        } else {
            ViewUtil.error("No se pudo actualizar la categoria.");
        }
    }

    private void eliminar() {
        int id = ViewUtil.entero("ID de la categoria a eliminar:");
        if (id <= 0) {
            return;
        }
        if (ViewUtil.siNo("Seguro que deseas eliminar la categoria " + id + "?")) {
            if (controller.eliminar(id)) {
                ViewUtil.mensaje("Categoria eliminada correctamente.");
            } else {
                ViewUtil.error("No se encontro la categoria con id " + id);
            }
        }
    }
}
