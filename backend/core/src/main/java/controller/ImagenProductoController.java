package controller;

import connection.Conexion;
import model.ImagenProducto;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

public class ImagenProductoController {

    private static final String SELECT =
            "SELECT id, producto_id, ruta, alt FROM imagenes_producto";

    private final Conexion conexion = new Conexion();

    public List<ImagenProducto> mostrar() {
        return listar(null);
    }

    public List<ImagenProducto> mostrarPorProducto(int productoId) {
        return listar("producto_id = ?", productoId);
    }

    public Optional<ImagenProducto> buscarPorId(int id) {
        return listar("id = ?", id).stream().findFirst();
    }

    public boolean agregar(ImagenProducto imagen) {
        String sql = "INSERT INTO imagenes_producto (producto_id, ruta, alt) VALUES (?, ?, ?)";
        try (Connection con = conexion.getConexion();
             PreparedStatement ps = con.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            ps.setInt(1, imagen.getProducto_id());
            ps.setString(2, imagen.getRuta());
            ps.setString(3, imagen.getAlt());
            if (ps.executeUpdate() == 0) {
                return false;
            }
            try (ResultSet claves = ps.getGeneratedKeys()) {
                if (claves.next()) {
                    imagen.setId(claves.getInt(1));
                }
            }
            return true;
        } catch (SQLException e) {
            throw new ControllerException("No se pudo agregar la imagen", e);
        }
    }

    public boolean editar(ImagenProducto imagen) {
        String sql = "UPDATE imagenes_producto SET producto_id = ?, ruta = ?, alt = ? WHERE id = ?";
        try (Connection con = conexion.getConexion();
             PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setInt(1, imagen.getProducto_id());
            ps.setString(2, imagen.getRuta());
            ps.setString(3, imagen.getAlt());
            ps.setInt(4, imagen.getId());
            return ps.executeUpdate() > 0;
        } catch (SQLException e) {
            throw new ControllerException("No se pudo editar la imagen con id " + imagen.getId(), e);
        }
    }

    public boolean eliminar(int id) {
        String sql = "DELETE FROM imagenes_producto WHERE id = ?";
        try (Connection con = conexion.getConexion();
             PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setInt(1, id);
            return ps.executeUpdate() > 0;
        } catch (SQLException e) {
            throw new ControllerException("No se pudo eliminar la imagen con id " + id, e);
        }
    }

    private List<ImagenProducto> listar(String where, Object... parametros) {
        String sql = SELECT + (where == null ? "" : " WHERE " + where) + " ORDER BY id";
        List<ImagenProducto> lista = new ArrayList<>();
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
            throw new ControllerException("No se pudieron consultar las imagenes", e);
        }
        return lista;
    }

    private static ImagenProducto mapear(ResultSet rs) throws SQLException {
        return new ImagenProducto(
                rs.getInt("id"),
                rs.getInt("producto_id"),
                rs.getString("ruta"),
                rs.getString("alt")
        );
    }
}
