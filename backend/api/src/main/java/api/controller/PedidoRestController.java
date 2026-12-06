package api.controller;

import connection.Conexion;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/pedidos")
public class PedidoRestController {

    private final Conexion conexion = new Conexion();


    @GetMapping
    public List<Map<String, Object>> listarPorCorreo(@RequestParam String correo) {
        if (correo == null || correo.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El correo es obligatorio");
        }
        String sqlPedido = "SELECT id, codigo, usuario_id, nombre_cliente, correo, telefono, direccion, ciudad, subtotal, envio, total, metodo_pago, estado, notas, fecha " +
                "FROM pedidos WHERE correo = ? ORDER BY fecha DESC, id DESC";
        String sqlDetalle = "SELECT dp.id, dp.variante_id, dp.cantidad, dp.precio_unitario, v.talla, v.color, p.nombre AS producto_nombre " +
                "FROM detalle_pedido dp " +
                "JOIN variantes_producto v ON v.id = dp.variante_id " +
                "JOIN productos p ON p.id = v.producto_id " +
                "WHERE dp.pedido_id = ? ORDER BY dp.id";

        List<Map<String, Object>> pedidos = new ArrayList<>();
        try (Connection con = conexion.getConexion();
             PreparedStatement ps = con.prepareStatement(sqlPedido)) {
            ps.setString(1, correo.trim().toLowerCase());
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    Map<String, Object> p = new java.util.LinkedHashMap<>();
                    int pedidoId = rs.getInt("id");
                    p.put("id", pedidoId);
                    p.put("codigo", rs.getString("codigo"));
                    int usuarioId = rs.getInt("usuario_id");
                    p.put("usuarioId", rs.wasNull() ? null : usuarioId);
                    p.put("nombreCliente", rs.getString("nombre_cliente"));
                    p.put("correo", rs.getString("correo"));
                    p.put("telefono", rs.getString("telefono"));
                    p.put("direccion", rs.getString("direccion"));
                    p.put("ciudad", rs.getString("ciudad"));
                    p.put("subtotal", rs.getBigDecimal("subtotal"));
                    p.put("envio", rs.getBigDecimal("envio"));
                    p.put("total", rs.getBigDecimal("total"));
                    p.put("metodoPago", rs.getString("metodo_pago"));
                    p.put("estado", rs.getString("estado"));
                    p.put("notas", rs.getString("notas"));
                    p.put("fecha", rs.getTimestamp("fecha") == null ? null : rs.getTimestamp("fecha").toString());
                    p.put("items", listarDetalle(con, sqlDetalle, pedidoId));
                    pedidos.add(p);
                }
            }
        } catch (SQLException e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "No se pudieron consultar los pedidos", e);
        }
        return pedidos;
    }

    private List<Map<String, Object>> listarDetalle(Connection con, String sqlDetalle, int pedidoId) throws SQLException {
        List<Map<String, Object>> items = new ArrayList<>();
        try (PreparedStatement ps = con.prepareStatement(sqlDetalle)) {
            ps.setInt(1, pedidoId);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    Map<String, Object> item = new java.util.LinkedHashMap<>();
                    item.put("id", rs.getInt("id"));
                    item.put("varianteId", rs.getInt("variante_id"));
                    item.put("cantidad", rs.getInt("cantidad"));
                    item.put("precioUnitario", rs.getBigDecimal("precio_unitario"));
                    item.put("talla", rs.getString("talla"));
                    item.put("color", rs.getString("color"));
                    item.put("productoNombre", rs.getString("producto_nombre"));
                    items.add(item);
                }
            }
        }
        return items;
    }
    @PostMapping("/checkout")
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Object> checkout(@RequestBody CheckoutRequest request) {
        validar(request);

        try (Connection con = conexion.getConexion()) {
            validarMetodoPago(con, request);
            con.setAutoCommit(false);
            try {
                List<ItemValidado> items = new ArrayList<>();
                BigDecimal subtotal = BigDecimal.ZERO;

                for (ItemRequest item : request.items()) {
                    ItemValidado validado = validarYBloquearItem(con, item);
                    items.add(validado);
                    subtotal = subtotal.add(validado.precioUnitario.multiply(BigDecimal.valueOf(validado.cantidad)));
                }

                BigDecimal envio = request.envio() == null ? BigDecimal.ZERO : request.envio();
                if (envio.compareTo(BigDecimal.ZERO) < 0) envio = BigDecimal.ZERO;
                BigDecimal total = subtotal.add(envio);
                String codigo = generarCodigo();

                int pedidoId = insertarPedido(con, codigo, request, subtotal, envio, total);

                for (ItemValidado item : items) {
                    descontarStock(con, item);
                    insertarDetalle(con, pedidoId, item);
                }

                con.commit();
                java.util.LinkedHashMap<String, Object> resp = new java.util.LinkedHashMap<>();
                resp.put("id", pedidoId);
                resp.put("codigo", codigo);
                resp.put("usuarioId", request.usuarioId());
                resp.put("subtotal", subtotal);
                resp.put("envio", envio);
                resp.put("total", total);
                resp.put("estado", "pagado");
                return resp;
            } catch (RuntimeException e) {
                con.rollback();
                throw e;
            } finally {
                con.setAutoCommit(true);
            }
        } catch (SQLException e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR,
                    "No se pudo procesar el pedido: " + e.getMessage(), e);
        }
    }

    private ItemValidado validarYBloquearItem(Connection con, ItemRequest item) throws SQLException {
        if (item == null || item.varianteId() <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Item de carrito invalido");
        }
        if (item.cantidad() <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "La cantidad debe ser mayor a 0");
        }

        String sql = "SELECT v.id, v.stock, v.talla, v.color, p.nombre, p.precio " +
                "FROM variantes_producto v JOIN productos p ON p.id = v.producto_id " +
                "WHERE v.id = ? FOR UPDATE";
        try (PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setInt(1, item.varianteId());
            try (ResultSet rs = ps.executeQuery()) {
                if (!rs.next()) {
                    throw new ResponseStatusException(HttpStatus.NOT_FOUND,
                            "La variante " + item.varianteId() + " no existe");
                }
                int stock = rs.getInt("stock");
                if (stock < item.cantidad()) {
                    String nombre = rs.getString("nombre");
                    String talla = rs.getString("talla");
                    String color = rs.getString("color");
                    throw new ResponseStatusException(HttpStatus.CONFLICT,
                            "Stock insuficiente para " + nombre + " (" + talla + " / " + color + "). Disponible: " + stock);
                }
                return new ItemValidado(
                        rs.getInt("id"),
                        item.cantidad(),
                        rs.getBigDecimal("precio"),
                        rs.getString("nombre"),
                        rs.getString("talla"),
                        rs.getString("color")
                );
            }
        }
    }

    private void descontarStock(Connection con, ItemValidado item) throws SQLException {
        String sql = "UPDATE variantes_producto SET stock = stock - ? WHERE id = ? AND stock >= ?";
        try (PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setInt(1, item.cantidad());
            ps.setInt(2, item.varianteId());
            ps.setInt(3, item.cantidad());
            int updated = ps.executeUpdate();
            if (updated == 0) {
                throw new ResponseStatusException(HttpStatus.CONFLICT,
                        "El stock cambió mientras se procesaba el pedido. Intenta de nuevo.");
            }
        }
    }

    private int insertarPedido(Connection con, String codigo, CheckoutRequest request,
                               BigDecimal subtotal, BigDecimal envio, BigDecimal total) throws SQLException {
        Integer usuarioId = resolverUsuarioId(con, request);
        String sql = "INSERT INTO pedidos (codigo, usuario_id, nombre_cliente, correo, telefono, direccion, ciudad, subtotal, envio, total, metodo_pago, estado, notas) " +
                "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pagado', ?)";
        try (PreparedStatement ps = con.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            ps.setString(1, codigo);
            if (usuarioId == null) {
                ps.setNull(2, java.sql.Types.INTEGER);
            } else {
                ps.setInt(2, usuarioId);
            }
            ps.setString(3, request.nombreCliente().trim());
            ps.setString(4, request.correo().trim().toLowerCase());
            ps.setString(5, request.telefono().trim());
            ps.setString(6, request.direccion().trim());
            ps.setString(7, request.ciudad().trim());
            ps.setBigDecimal(8, subtotal);
            ps.setBigDecimal(9, envio);
            ps.setBigDecimal(10, total);
            ps.setString(11, request.metodoPago().trim());
            ps.setString(12, request.notas() == null ? null : request.notas().trim());
            ps.executeUpdate();
            try (ResultSet keys = ps.getGeneratedKeys()) {
                if (keys.next()) return keys.getInt(1);
            }
        }
        throw new SQLException("No se pudo obtener el id del pedido");
    }

    private void insertarDetalle(Connection con, int pedidoId, ItemValidado item) throws SQLException {
        String sql = "INSERT INTO detalle_pedido (pedido_id, variante_id, cantidad, precio_unitario) VALUES (?, ?, ?, ?)";
        try (PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setInt(1, pedidoId);
            ps.setInt(2, item.varianteId());
            ps.setInt(3, item.cantidad());
            ps.setBigDecimal(4, item.precioUnitario());
            ps.executeUpdate();
        }
    }

    private void validar(CheckoutRequest request) {
        if (request == null) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Solicitud invalida");
        if (esVacio(request.nombreCliente()) || esVacio(request.correo()) || esVacio(request.telefono())
                || esVacio(request.direccion()) || esVacio(request.ciudad()) || esVacio(request.metodoPago())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Faltan datos obligatorios del pedido");
        }
        if (request.items() == null || request.items().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El carrito está vacío");
        }
    }

    private void validarMetodoPago(Connection con, CheckoutRequest request) throws SQLException {
        if ("efectivo".equalsIgnoreCase(request.metodoPago())) {
            // Contra entrega solo para sesión iniciada (usuarioId válido).
            Integer usuarioId = null;
            if (request.usuarioId() != null && request.usuarioId() > 0 && existeUsuario(con, request.usuarioId())) {
                usuarioId = request.usuarioId();
            }
            if (usuarioId == null) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "El pago contra entrega solo está disponible para usuarios con cuenta iniciada.");
            }
        }
    }

    private static boolean esVacio(String v) {
        return v == null || v.isBlank();
    }

    private Integer resolverUsuarioId(Connection con, CheckoutRequest request) throws SQLException {
        // Prioriza el id enviado por el frontend (usuario logueado) y valida que exista.
        if (request.usuarioId() != null && request.usuarioId() > 0) {
            if (existeUsuario(con, request.usuarioId())) return request.usuarioId();
        }
        // Fallback: si no vino id, intenta asociar por correo.
        if (request.correo() != null && !request.correo().isBlank()) {
            String sql = "SELECT id FROM usuarios WHERE correo = ? LIMIT 1";
            try (PreparedStatement ps = con.prepareStatement(sql)) {
                ps.setString(1, request.correo().trim().toLowerCase());
                try (ResultSet rs = ps.executeQuery()) {
                    if (rs.next()) return rs.getInt(1);
                }
            }
        }
        return null;
    }

    private boolean existeUsuario(Connection con, int usuarioId) throws SQLException {
        String sql = "SELECT 1 FROM usuarios WHERE id = ?";
        try (PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setInt(1, usuarioId);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next();
            }
        }
    }

    private static String generarCodigo() {
        return "RNC-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
    }

    public record CheckoutRequest(
            Integer usuarioId,
            String nombreCliente,
            String correo,
            String telefono,
            String direccion,
            String ciudad,
            String departamento,
            String metodoPago,
            String notas,
            BigDecimal envio,
            List<ItemRequest> items
    ) { }

    public record ItemRequest(int varianteId, int cantidad) { }

    private record ItemValidado(int varianteId, int cantidad, BigDecimal precioUnitario,
                                String nombre, String talla, String color) { }
}
