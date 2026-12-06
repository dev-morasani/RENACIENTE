package controller;

import connection.Conexion;
import model.Categoria;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

public class CategoriaController {

    private static final String SELECT = "SELECT id, nombre, slug FROM categorias";

    private final Conexion conexion = new Conexion();

    public List<Categoria> mostrar() {
        List<Categoria> lista = new ArrayList<>();
        String sql = SELECT + " ORDER BY nombre";
        try (Connection con = conexion.getConexion();
             PreparedStatement ps = con.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            while (rs.next()) {
                lista.add(mapear(rs));
            }
        } catch (SQLException e) {
            throw new ControllerException("No se pudieron listar las categorias", e);
        }
        return lista;
    }

    public Optional<Categoria> buscarPorId(int id) {
        String sql = SELECT + " WHERE id = ?";
        try (Connection con = conexion.getConexion();
             PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setInt(1, id);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next() ? Optional.of(mapear(rs)) : Optional.empty();
            }
        } catch (SQLException e) {
            throw new ControllerException("No se pudo buscar la categoria con id " + id, e);
        }
    }

    public Optional<Categoria> buscarPorSlug(String slug) {
        String sql = SELECT + " WHERE slug = ?";
        try (Connection con = conexion.getConexion();
             PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setString(1, slug);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next() ? Optional.of(mapear(rs)) : Optional.empty();
            }
        } catch (SQLException e) {
            throw new ControllerException("No se pudo buscar la categoria " + slug, e);
        }
    }

    public boolean agregar(Categoria categoria) {
        String sql = "INSERT INTO categorias (nombre, slug) VALUES (?, ?)";
        try (Connection con = conexion.getConexion();
             PreparedStatement ps = con.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            ps.setString(1, categoria.getNombre());
            ps.setString(2, categoria.getSlug());
            if (ps.executeUpdate() == 0) {
                return false;
            }
            try (ResultSet claves = ps.getGeneratedKeys()) {
                if (claves.next()) {
                    categoria.setId(claves.getInt(1));
                }
            }
            return true;
        } catch (SQLException e) {
            throw new ControllerException("No se pudo agregar la categoria", e);
        }
    }

    public boolean editar(Categoria categoria) {
        String sql = "UPDATE categorias SET nombre = ?, slug = ? WHERE id = ?";
        try (Connection con = conexion.getConexion();
             PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setString(1, categoria.getNombre());
            ps.setString(2, categoria.getSlug());
            ps.setInt(3, categoria.getId());
            return ps.executeUpdate() > 0;
        } catch (SQLException e) {
            throw new ControllerException("No se pudo editar la categoria con id " + categoria.getId(), e);
        }
    }

    public boolean eliminar(int id) {
        String sql = "DELETE FROM categorias WHERE id = ?";
        try (Connection con = conexion.getConexion();
             PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setInt(1, id);
            return ps.executeUpdate() > 0;
        } catch (SQLException e) {
            throw new ControllerException("No se pudo eliminar la categoria con id " + id, e);
        }
    }

    private static Categoria mapear(ResultSet rs) throws SQLException {
        return new Categoria(
                rs.getInt("id"),
                rs.getString("nombre"),
                rs.getString("slug")
        );
    }
}
