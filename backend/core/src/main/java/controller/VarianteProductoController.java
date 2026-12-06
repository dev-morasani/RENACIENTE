package controller;

import connection.Conexion;
import model.VarianteProducto;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

public class VarianteProductoController {

    private static final String SELECT =
            "SELECT id, producto_id, talla, color, stock FROM variantes_producto";

    private final Conexion conexion = new Conexion();

    public List<VarianteProducto> mostrar() {
        return listar(null);
    }

    public List<VarianteProducto> mostrarPorProducto(int productoId) {
        return listar("producto_id = ?", productoId);
    }

    public List<VarianteProducto> mostrarPorTalla(String talla) {
        return listar("talla = ?", talla);
    }

    public List<VarianteProducto> mostrarPorColor(String color) {
        return listar("color = ?", color);
    }

    public Optional<VarianteProducto> buscarPorId(int id) {
        return listar("id = ?", id).stream().findFirst();
    }

    public boolean agregar(VarianteProducto variante) {
        String sql = "INSERT INTO variantes_producto (producto_id, talla, color, stock) VALUES (?, ?, ?, ?)";
        try (Connection con = conexion.getConexion();
             PreparedStatement ps = con.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            ps.setInt(1, variante.getProducto_id());
            ps.setString(2, variante.getTalla());
            ps.setString(3, variante.getColor());
            ps.setInt(4, variante.getStock());
            if (ps.executeUpdate() == 0) {
                return false;
            }
            try (ResultSet claves = ps.getGeneratedKeys()) {
                if (claves.next()) {
                    variante.setId(claves.getInt(1));
                }
            }
            return true;
        } catch (SQLException e) {
            throw new ControllerException("No se pudo agregar la variante", e);
        }
    }

    public boolean editar(VarianteProducto variante) {
        String sql = "UPDATE variantes_producto SET producto_id = ?, talla = ?, color = ?, stock = ? WHERE id = ?";
        try (Connection con = conexion.getConexion();
             PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setInt(1, variante.getProducto_id());
            ps.setString(2, variante.getTalla());
            ps.setString(3, variante.getColor());
            ps.setInt(4, variante.getStock());
            ps.setInt(5, variante.getId());
            return ps.executeUpdate() > 0;
        } catch (SQLException e) {
            throw new ControllerException("No se pudo editar la variante con id " + variante.getId(), e);
        }
    }

    public boolean eliminar(int id) {
        String sql = "DELETE FROM variantes_producto WHERE id = ?";
        try (Connection con = conexion.getConexion();
             PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setInt(1, id);
            return ps.executeUpdate() > 0;
        } catch (SQLException e) {
            throw new ControllerException("No se pudo eliminar la variante con id " + id, e);
        }
    }

    private List<VarianteProducto> listar(String where, Object... parametros) {
        String sql = SELECT + (where == null ? "" : " WHERE " + where) + " ORDER BY id";
        List<VarianteProducto> lista = new ArrayList<>();
        try (Connection con = conexion.getConexion();
             PreparedStatement ps = con.prepareStatement(sql)) {
            for (int i = 0; i < parametros.length; i++) {
                ps.setObject(i + 1, parametros[i]);
            }
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    lista.add(mapear(rs));
                }
            }
        } catch (SQLException e) {
            throw new ControllerException("No se pudieron consultar las variantes", e);
        }
        return lista;
    }

    private static VarianteProducto mapear(ResultSet rs) throws SQLException {
        return new VarianteProducto(
                rs.getInt("id"),
                rs.getInt("producto_id"),
                rs.getString("talla"),
                rs.getString("color"),
                rs.getInt("stock")
        );
    }
}
