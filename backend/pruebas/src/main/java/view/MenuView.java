package view;

import javax.swing.JOptionPane;

/**
 * Punto de entrada del modulo de pruebas.
 * Ejecutar con: mvn -pl pruebas exec:java
 */
public class MenuView {

    public static void main(String[] args) {
        String[] opciones = {"Productos", "Categorias", "Variantes", "Tallas", "Colores", "Imagenes", "Usuarios", "Salir"};
        boolean salir = false;

        while (!salir) {
            Object opcion = ViewUtil.seleccionar("Que tabla deseas probar?", opciones);
            if (opcion == null) {
                break;
            }
            switch (opcion.toString()) {
                case "Productos" -> new ProductoView().menu();
                case "Categorias" -> new CategoriaView().menu();
                case "Variantes" -> new VarianteView().menu();
                case "Tallas" -> new TallaView().menu();
                case "Colores" -> new ColorView().menu();
                case "Imagenes" -> new ImagenView().menu();
                case "Usuarios" -> new UsuarioView().menu();
                default -> salir = true;
            }
        }

        JOptionPane.showMessageDialog(null, "Pruebas finalizadas.");
    }
}
