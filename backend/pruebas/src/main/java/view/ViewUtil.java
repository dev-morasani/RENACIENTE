package view;

import javax.swing.JOptionPane;
import java.math.BigDecimal;

/** Utilidades de entrada/salida para las vistas de prueba. */
public final class ViewUtil {

    private ViewUtil() {
    }

    public static Object seleccionar(String titulo, String[] opciones) {
        return JOptionPane.showInputDialog(null, titulo, "RENACIENTE - Pruebas JDBC",
                JOptionPane.QUESTION_MESSAGE, null, opciones, opciones[0]);
    }

    public static String texto(String mensaje) {
        return JOptionPane.showInputDialog(null, mensaje);
    }

    public static String texto(String mensaje, String actual) {
        String valor = texto(mensaje + "\n(actual: " + actual + ")");
        return (valor == null || valor.isBlank()) ? actual : valor;
    }

    public static int entero(String mensaje) {
        while (true) {
            String valor = texto(mensaje);
            if (valor == null) {
                return -1;
            }
            try {
                return Integer.parseInt(valor.trim());
            } catch (NumberFormatException e) {
                mensaje("Debes digitar un numero entero.");
            }
        }
    }

    public static int entero(String mensaje, int actual) {
        String valor = texto(mensaje + "\n(actual: " + actual + ")");
        if (valor == null || valor.isBlank()) {
            return actual;
        }
        try {
            return Integer.parseInt(valor.trim());
        } catch (NumberFormatException e) {
            return actual;
        }
    }

    public static BigDecimal decimal(String mensaje) {
        while (true) {
            String valor = texto(mensaje);
            if (valor == null) {
                return BigDecimal.ZERO;
            }
            try {
                return new BigDecimal(valor.trim());
            } catch (NumberFormatException e) {
                mensaje("Debes digitar un numero valido (ejemplo: 45000).");
            }
        }
    }

    public static BigDecimal decimal(String mensaje, BigDecimal actual) {
        String valor = texto(mensaje + "\n(actual: " + actual + ")");
        if (valor == null || valor.isBlank()) {
            return actual;
        }
        try {
            return new BigDecimal(valor.trim());
        } catch (NumberFormatException e) {
            return actual;
        }
    }

    public static boolean siNo(String mensaje) {
        int respuesta = JOptionPane.showConfirmDialog(null, mensaje, "RENACIENTE - Pruebas JDBC",
                JOptionPane.YES_NO_OPTION);
        return respuesta == JOptionPane.YES_OPTION;
    }

    public static boolean siNo(String mensaje, boolean actual) {
        int respuesta = JOptionPane.showConfirmDialog(null,
                mensaje + "\n(actual: " + (actual ? "SI" : "NO") + ")",
                "RENACIENTE - Pruebas JDBC", JOptionPane.YES_NO_CANCEL_OPTION);
        if (respuesta == JOptionPane.CANCEL_OPTION || respuesta == JOptionPane.CLOSED_OPTION) {
            return actual;
        }
        return respuesta == JOptionPane.YES_OPTION;
    }

    public static void mensaje(String mensaje) {
        JOptionPane.showMessageDialog(null, mensaje);
    }

    public static void error(String mensaje) {
        JOptionPane.showMessageDialog(null, mensaje, "Error", JOptionPane.ERROR_MESSAGE);
    }
}
