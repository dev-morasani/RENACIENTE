package view;

import controller.ControllerException;
import controller.TallaController;

import java.util.List;

/** Las tallas se derivan de las variantes; por eso esta vista es solo de consulta. */
public class TallaView {

    private static final String[] OPCIONES = {"Mostrar", "Volver"};

    private final TallaController controller = new TallaController();

    public void menu() {
        while (true) {
            Object opcion = ViewUtil.seleccionar("TALLAS (derivadas de variantes)", OPCIONES);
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
        List<String> tallas = controller.mostrar();
        if (tallas.isEmpty()) {
            ViewUtil.mensaje("No hay tallas registradas en las variantes.");
            return;
        }
        ViewUtil.mensaje("TALLAS\n\n" + String.join("\n", tallas));
    }
}
