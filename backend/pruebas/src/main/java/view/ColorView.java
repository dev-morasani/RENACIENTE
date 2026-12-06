package view;

import controller.ColorController;
import controller.ControllerException;

import java.util.List;

/** Los colores se derivan de las variantes; por eso esta vista es solo de consulta. */
public class ColorView {

    private static final String[] OPCIONES = {"Mostrar", "Volver"};

    private final ColorController controller = new ColorController();

    public void menu() {
        while (true) {
            Object opcion = ViewUtil.seleccionar("COLORES (derivados de variantes)", OPCIONES);
            if (opcion == null) {
                return;
            }
            try {
                if ("Mostrar".equals(opcion.toString())) {
                    mostrar();
                } else {
                    return;
                }
            } catch (ControllerException e) {
                ViewUtil.error(e.getMessage());
            }
        }
    }

    private void mostrar() {
        List<String> colores = controller.mostrar();
        if (colores.isEmpty()) {
            ViewUtil.mensaje("No hay colores registrados en las variantes.");
            return;
        }
        ViewUtil.mensaje("COLORES\n\n" + String.join("\n", colores));
    }
}
