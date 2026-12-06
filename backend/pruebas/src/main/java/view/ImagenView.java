package view;

import controller.ControllerException;
import controller.ImagenProductoController;
import model.ImagenProducto;

import java.util.List;

public class ImagenView {

    private static final String[] OPCIONES = {"Mostrar", "Agregar", "Editar", "Eliminar", "Volver"};

    private final ImagenProductoController controller = new ImagenProductoController();

    public void menu() {
        while (true) {
            Object opcion = ViewUtil.seleccionar("IMAGENES DE PRODUCTO", OPCIONES);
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
        List<ImagenProducto> imagenes = controller.mostrar();
        if (imagenes.isEmpty()) {
            ViewUtil.mensaje("No hay imagenes registradas.");
            return;
        }
        StringBuilder texto = new StringBuilder("IMAGENES (" + imagenes.size() + ")\n\n");
        for (ImagenProducto i : imagenes) {
            texto.append("#").append(i.getId()).append(" - producto: ").append(i.getProducto_id()).append('\n')
                    .append("  ruta: ").append(i.getRuta()).append('\n')
                    .append("  alt: ").append(i.getAlt()).append('\n')
                    .append("----------------------------------------\n");
        }
        ViewUtil.mensaje(texto.toString());
    }

    private void agregar() {
        ImagenProducto imagen = new ImagenProducto();
        imagen.setProducto_id(ViewUtil.entero("ID del producto:"));
        imagen.setRuta(ViewUtil.texto("Ruta de la imagen (ej. ../src/assets/foto.png):"));
        imagen.setAlt(ViewUtil.texto("Texto alternativo:"));

        if (controller.agregar(imagen)) {
            ViewUtil.mensaje("Imagen agregada correctamente.");
        } else {
            ViewUtil.error("No se pudo agregar la imagen.");
        }
    }

    private void editar() {
        int id = ViewUtil.entero("ID de la imagen a editar:");
        if (id <= 0) {
            return;
        }
        ImagenProducto imagen = controller.buscarPorId(id).orElse(null);
        if (imagen == null) {
            ViewUtil.error("No existe una imagen con id " + id);
            return;
        }

        imagen.setProducto_id(ViewUtil.entero("Producto", imagen.getProducto_id()));
        imagen.setRuta(ViewUtil.texto("Ruta", imagen.getRuta()));
        imagen.setAlt(ViewUtil.texto("Texto alternativo", imagen.getAlt()));

        if (controller.editar(imagen)) {
            ViewUtil.mensaje("Imagen actualizada correctamente.");
        } else {
            ViewUtil.error("No se pudo actualizar la imagen.");
        }
    }

    private void eliminar() {
        int id = ViewUtil.entero("ID de la imagen a eliminar:");
        if (id <= 0) {
            return;
        }
        if (ViewUtil.siNo("Seguro que deseas eliminar la imagen " + id + "?")) {
            if (controller.eliminar(id)) {
                ViewUtil.mensaje("Imagen eliminada correctamente.");
            } else {
                ViewUtil.error("No se encontro la imagen con id " + id);
            }
        }
    }
}
