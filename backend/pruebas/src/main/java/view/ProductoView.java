package view;

import controller.ControllerException;
import controller.ProductoController;
import model.Producto;

import java.util.List;

public class ProductoView {

    private static final String[] OPCIONES = {"Mostrar", "Agregar", "Editar", "Eliminar", "Volver"};

    private final ProductoController controller = new ProductoController();

    public void menu() {
        while (true) {
            Object opcion = ViewUtil.seleccionar("PRODUCTOS", OPCIONES);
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
        List<Producto> productos = controller.mostrar();
        if (productos.isEmpty()) {
            ViewUtil.mensaje("No hay productos registrados.");
            return;
        }
        StringBuilder texto = new StringBuilder("PRODUCTOS (" + productos.size() + ")\n\n");
        for (Producto p : productos) {
            texto.append("#").append(p.getId()).append(" - ").append(p.getNombre()).append('\n')
                    .append("  categoria: ").append(p.getCategoria_id()).append('\n')
                    .append("  precio: ").append(p.getPrecio()).append('\n')
                    .append("  descripcion: ").append(p.getDescripcion()).append('\n')
                    .append("----------------------------------------\n");
        }
        ViewUtil.mensaje(texto.toString());
    }

    private void agregar() {
        Producto producto = new Producto();
        producto.setCategoria_id(ViewUtil.entero("ID de la categoria:"));
        producto.setNombre(ViewUtil.texto("Nombre del producto:"));
        producto.setDescripcion(ViewUtil.texto("Descripcion:"));
        producto.setPrecio(ViewUtil.decimal("Precio:"));

        if (controller.agregar(producto)) {
            ViewUtil.mensaje("Producto agregado correctamente.");
        } else {
            ViewUtil.error("No se pudo agregar el producto.");
        }
    }

    private void editar() {
        int id = ViewUtil.entero("ID del producto a editar:");
        if (id <= 0) {
            return;
        }
        Producto producto = controller.buscarPorId(id).orElse(null);
        if (producto == null) {
            ViewUtil.error("No existe un producto con id " + id);
            return;
        }

        producto.setCategoria_id(ViewUtil.entero("Categoria", producto.getCategoria_id()));
        producto.setNombre(ViewUtil.texto("Nombre", producto.getNombre()));
        producto.setDescripcion(ViewUtil.texto("Descripcion", producto.getDescripcion()));
        producto.setPrecio(ViewUtil.decimal("Precio", producto.getPrecio()));

        if (controller.editar(producto)) {
            ViewUtil.mensaje("Producto actualizado correctamente.");
        } else {
            ViewUtil.error("No se pudo actualizar el producto.");
        }
    }

    private void eliminar() {
        int id = ViewUtil.entero("ID del producto a eliminar:");
        if (id <= 0) {
            return;
        }
        if (ViewUtil.siNo("Seguro que deseas eliminar el producto " + id + "?")) {
            if (controller.eliminar(id)) {
                ViewUtil.mensaje("Producto eliminado correctamente.");
            } else {
                ViewUtil.error("No se encontro el producto con id " + id);
            }
        }
    }
}
