package controller;

import connection.Conexion;
import model.Usuario;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.sql.Timestamp;
import java.sql.Types;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

public class UsuarioController {

    private static final String SELECT =
            "SELECT id, nombre, correo, hash_contrasena, telefono, fecha_registro FROM usuarios";

    private final Conexion conexion = new Conexion();

    public List<Usuario> mostrar() {
        List<Usuario> lista = new ArrayList<>();
        String sql = SELECT + " ORDER BY fecha_registro DESC, id DESC";
        try (Connection con = conexion.getConexion();
             PreparedStatement ps = con.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            while (rs.next()) {
                lista.add(mapear(rs));
            }
        } catch (SQLException e) {
            throw new ControllerException("No se pudieron listar los usuarios", e);
        }
        return lista;
    }

    public Optional<Usuario> buscarPorId(int id) {
        String sql = SELECT + " WHERE id = ?";
        try (Connection con = conexion.getConexion();
             PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setInt(1, id);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next() ? Optional.of(mapear(rs)) : Optional.empty();
            }
        } catch (SQLException e) {
            throw new ControllerException("No se pudo buscar el usuario con id " + id, e);
        }
    }

    public Optional<Usuario> buscarPorCorreo(String correo) {
        String sql = SELECT + " WHERE correo = ?";
        try (Connection con = conexion.getConexion();
             PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setString(1, correo);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next() ? Optional.of(mapear(rs)) : Optional.empty();
            }
        } catch (SQLException e) {
            throw new ControllerException("No se pudo buscar el usuario con correo " + correo, e);
        }
    }

    public boolean agregar(Usuario usuario) {
        String sql = "INSERT INTO usuarios (nombre, correo, hash_contrasena, telefono) VALUES (?, ?, ?, ?)";
        try (Connection con = conexion.getConexion();
             PreparedStatement ps = con.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            ps.setString(1, usuario.getNombre());
            ps.setString(2, usuario.getCorreo());
            ps.setString(3, usuario.getHashContrasena());
            if (usuario.getTelefono() == null || usuario.getTelefono().isBlank()) {
                ps.setNull(4, Types.VARCHAR);
            } else {
                ps.setString(4, usuario.getTelefono());
            }
            if (ps.executeUpdate() == 0) {
                return false;
            }
            try (ResultSet claves = ps.getGeneratedKeys()) {
                if (claves.next()) {
                    usuario.setId(claves.getInt(1));
                }
            }
            return true;
        } catch (SQLException e) {
            throw new ControllerException("No se pudo agregar el usuario", e);
        }
    }

    public boolean editar(Usuario usuario) {
        String sql = "UPDATE usuarios SET nombre = ?, correo = ?, hash_contrasena = ?, telefono = ? WHERE id = ?";
        try (Connection con = conexion.getConexion();
             PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setString(1, usuario.getNombre());
            ps.setString(2, usuario.getCorreo());
            ps.setString(3, usuario.getHashContrasena());
            if (usuario.getTelefono() == null || usuario.getTelefono().isBlank()) {
                ps.setNull(4, Types.VARCHAR);
            } else {
                ps.setString(4, usuario.getTelefono());
            }
            ps.setInt(5, usuario.getId());
            return ps.executeUpdate() > 0;
        } catch (SQLException e) {
            throw new ControllerException("No se pudo editar el usuario con id " + usuario.getId(), e);
        }
    }

    public boolean eliminar(int id) {
        String sql = "DELETE FROM usuarios WHERE id = ?";
        try (Connection con = conexion.getConexion();
             PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setInt(1, id);
            return ps.executeUpdate() > 0;
        } catch (SQLException e) {
            throw new ControllerException("No se pudo eliminar el usuario con id " + id, e);
        }
    }

    private static Usuario mapear(ResultSet rs) throws SQLException {
        Timestamp fecha = rs.getTimestamp("fecha_registro");
        LocalDateTime fechaRegistro = fecha != null ? fecha.toLocalDateTime() : null;
        return new Usuario(
                rs.getInt("id"),
                rs.getString("nombre"),
                rs.getString("correo"),
                rs.getString("hash_contrasena"),
                rs.getString("telefono"),
                fechaRegistro
        );
    }
}
