package controller;

import connection.Conexion;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.List;

/**
 * En este esquema las tallas no tienen tabla propia: son valores distintos
 * de variantes_producto.talla. Se exponen solo para los filtros del catalogo.
 */
public class TallaController {

    private final Conexion conexion = new Conexion();

    public List<String> mostrar() {
        String sql = "SELECT DISTINCT talla FROM variantes_producto "
                + "WHERE talla IS NOT NULL AND talla <> '' ORDER BY talla";
        List<String> lista = new ArrayList<>();
        try (Connection con = conexion.getConexion();
             PreparedStatement ps = con.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            while (rs.next()) {
                lista.add(rs.getString(1));
            }
        } catch (SQLException e) {
            throw new ControllerException("No se pudieron listar las tallas", e);
        }
        return lista;
    }
}
