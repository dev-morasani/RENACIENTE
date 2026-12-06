package view;

import controller.ControllerException;
import controller.VarianteProductoController;
import model.VarianteProducto;

import java.util.List;

public class VarianteView {

    private static final String[] OPCIONES = {"Mostrar", "Agregar", "Editar", "Eliminar", "Volver"};

    private final VarianteProductoController controller = new VarianteProductoController();

    public void menu() {
        while (true) {
            Object opcion = ViewUtil.seleccionar("VARIANTES DE PRODUCTO", OPCIONES);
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
        List<VarianteProducto> variantes = controller.mostrar();
        if (variantes.isEmpty()) {
            ViewUtil.mensaje("No hay variantes registradas.");
            return;
        }
        StringBuilder texto = new StringBuilder("VARIANTES (" + variantes.size() + ")\n\n");
        for (VarianteProducto v : variantes) {
            texto.append("#").append(v.getId()).append(" - producto: ").append(v.getProducto_id()).append('\n')
                    .append("  talla: ").append(v.getTalla())
                    .append(" | color: ").append(v.getColor())
                    .append(" | stock: ").append(v.getStock()).append('\n')
                    .append("----------------------------------------\n");
        }
        ViewUtil.mensaje(texto.toString());
    }

    private void agregar() {
        VarianteProducto variante = new VarianteProducto();
        variante.setProducto_id(ViewUtil.entero("ID del producto:"));
        variante.setTalla(ViewUtil.texto("Talla (ej. S, M, L):"));
        variante.setColor(ViewUtil.texto("Color (ej. Negro):"));
        variante.setStock(ViewUtil.entero("Stock:"));

        if (controller.agregar(variante)) {
            ViewUtil.mensaje("Variante agregada correctamente.");
        } else {
            ViewUtil.error("No se pudo agregar la variante.");
        }
    }

    private void editar() {
        int id = ViewUtil.entero("ID de la variante a editar:");
        if (id <= 0) {
            return;
        }
        VarianteProducto variante = controller.buscarPorId(id).orElse(null);
        if (variante == null) {
            ViewUtil.error("No existe una variante con id " + id);
            return;
        }

        variante.setProducto_id(ViewUtil.entero("Producto", variante.getProducto_id()));
        variante.setTalla(ViewUtil.texto("Talla", variante.getTalla()));
        variante.setColor(ViewUtil.texto("Color", variante.getColor()));
        variante.setStock(ViewUtil.entero("Stock", variante.getStock()));

        if (controller.editar(variante)) {
            ViewUtil.mensaje("Variante actualizada correctamente.");
        } else {
            ViewUtil.error("No se pudo actualizar la variante.");
        }
    }

    private void eliminar() {
        int id = ViewUtil.entero("ID de la variante a eliminar:");
        if (id <= 0) {
            return;
        }
        if (ViewUtil.siNo("Seguro que deseas eliminar la variante " + id + "?")) {
            if (controller.eliminar(id)) {
                ViewUtil.mensaje("Variante eliminada correctamente.");
            } else {
                ViewUtil.error("No se encontro la variante con id " + id);
            }
        }
    }
}
