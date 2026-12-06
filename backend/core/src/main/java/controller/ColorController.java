package controller;

import connection.Conexion;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.List;

/**
 * En este esquema los colores no tienen tabla propia: son valores distintos
 * de variantes_producto.color. Se exponen solo para los filtros del catalogo.
 */
public class ColorController {

    private final Conexion conexion = new Conexion();

    public List<String> mostrar() {
        String sql = "SELECT DISTINCT color FROM variantes_producto "
                + "WHERE color IS NOT NULL AND color <> '' ORDER BY color";
        List<String> lista = new ArrayList<>();
        try (Connection con = conexion.getConexion();
             PreparedStatement ps = con.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            while (rs.next()) {
                lista.add(rs.getString(1));
            }
        } catch (SQLException e) {
            throw new ControllerException("No se pudieron listar los colores", e);
        }
        return lista;
    }
}
