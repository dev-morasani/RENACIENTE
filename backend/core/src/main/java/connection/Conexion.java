package connection;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;

/**
 * Misma idea que Conexion.java del proyecto MULTITRACK:
 * entrega una Connection JDBC nueva en cada llamada.
 * La diferencia es que aqui se reportan los errores con SQLException.
 */
public class Conexion {

    public Connection getConexion() throws SQLException {
        try {
            Class.forName("com.mysql.cj.jdbc.Driver");
        } catch (ClassNotFoundException e) {
            throw new SQLException("No se encontro el driver de MySQL en el classpath", e);
        }
        return DriverManager.getConnection(DbConfig.getUrl(), DbConfig.getUser(), DbConfig.getPassword());
    }
}
