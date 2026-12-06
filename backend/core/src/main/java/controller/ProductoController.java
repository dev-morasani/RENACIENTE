package controller;

import connection.Conexion;
import model.Producto;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

public class ProductoController {

    private static final String SELECT =
            "SELECT id, categoria_id, nombre, descripcion, precio FROM productos";

    private final Conexion conexion = new Conexion();

    public List<Producto> mostrar() {
        return listar(null);
    }

    public List<Producto> mostrarPorCategoria(int categoriaId) {
        return listar("categoria_id = ?", categoriaId);
    }

    public List<Producto> buscar(String texto) {
        return listar("nombre LIKE ?", "%" + texto + "%");
    }

    public Optional<Producto> buscarPorId(int id) {
        return listar("id = ?", id).stream().findFirst();
    }

    public boolean agregar(Producto producto) {
        String sql = "INSERT INTO productos (categoria_id, nombre, descripcion, precio) VALUES (?, ?, ?, ?)";
        try (Connection con = conexion.getConexion();
             PreparedStatement ps = con.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            ps.setInt(1, producto.getCategoria_id());
            ps.setString(2, producto.getNombre());
            ps.setString(3, producto.getDescripcion());
            ps.setBigDecimal(4, producto.getPrecio());
            if (ps.executeUpdate() == 0) {
                return false;
            }
            try (ResultSet claves = ps.getGeneratedKeys()) {
                if (claves.next()) {
                    producto.setId(claves.getInt(1));
                }
            }
            return true;
        } catch (SQLException e) {
            throw new ControllerException("No se pudo agregar el producto", e);
        }
    }

    public boolean editar(Producto producto) {
        String sql = "UPDATE productos SET categoria_id = ?, nombre = ?, descripcion = ?, precio = ? WHERE id = ?";
        try (Connection con = conexion.getConexion();
             PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setInt(1, producto.getCategoria_id());
            ps.setString(2, producto.getNombre());
            ps.setString(3, producto.getDescripcion());
            ps.setBigDecimal(4, producto.getPrecio());
            ps.setInt(5, producto.getId());
            return ps.executeUpdate() > 0;
        } catch (SQLException e) {
            throw new ControllerException("No se pudo editar el producto con id " + producto.getId(), e);
        }
    }

    public boolean eliminar(int id) {
        String sql = "DELETE FROM productos WHERE id = ?";
        try (Connection con = conexion.getConexion();
             PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setInt(1, id);
            return ps.executeUpdate() > 0;
        } catch (SQLException e) {
            throw new ControllerException("No se pudo eliminar el producto con id " + id, e);
        }
    }

    private List<Producto> listar(String where, Object... parametros) {
        String sql = SELECT + (where == null ? "" : " WHERE " + where) + " ORDER BY id";
        List<Producto> lista = new ArrayList<>();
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
            throw new ControllerException("No se pudieron consultar los productos", e);
        }
        return lista;
    }

    private static Producto mapear(ResultSet rs) throws SQLException {
        return new Producto(
                rs.getInt("id"),
                rs.getInt("categoria_id"),
                rs.getString("nombre"),
                rs.getString("descripcion"),
                rs.getBigDecimal("precio")
        );
    }
}
