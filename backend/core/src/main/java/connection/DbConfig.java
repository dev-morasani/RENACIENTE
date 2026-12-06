package connection;

import java.io.IOException;
import java.io.InputStream;
import java.util.Properties;

/**
 * Configuracion de la conexion. Orden de prioridad:
 * 1) propiedades del sistema (-Drenaciente.db.*)
 * 2) variables de entorno (RENACIENTE_DB_*)
 * 3) archivo db.properties del classpath
 * 4) valores por defecto (MySQL local, esquema renaciente)
 */
public final class DbConfig {

    private static final String PREFIX = "renaciente.db.";
    private static final String DEFAULT_URL =
            "jdbc:mysql://localhost:3306/renaciente?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC";

    private static String url;
    private static String user;
    private static String password;

    static {
        Properties props = new Properties();
        try (InputStream in = DbConfig.class.getClassLoader().getResourceAsStream("db.properties")) {
            if (in != null) {
                props.load(in);
            }
        } catch (IOException ignored) {
            // Si no hay archivo, se usan los valores por defecto.
        }
        url = resolver("url", "RENACIENTE_DB_URL", props, DEFAULT_URL);
        user = resolver("user", "RENACIENTE_DB_USER", props, "root");
        password = resolver("password", "RENACIENTE_DB_PASSWORD", props, "");
    }

    private DbConfig() {
    }

    private static String resolver(String clave, String variableEntorno, Properties props, String valorPorDefecto) {
        String valor = System.getProperty(PREFIX + clave);
        if (valor == null) {
            valor = System.getenv(variableEntorno);
        }
        if (valor == null) {
            valor = props.getProperty(PREFIX + clave);
        }
        return valor != null ? valor : valorPorDefecto;
    }

    /** Permite que el modulo de API inyecte los valores de application.properties. */
    public static void configure(String nuevaUrl, String nuevoUser, String nuevaPassword) {
        if (nuevaUrl != null && !nuevaUrl.isBlank()) {
            url = nuevaUrl;
        }
        if (nuevoUser != null && !nuevoUser.isBlank()) {
            user = nuevoUser;
        }
        if (nuevaPassword != null) {
            password = nuevaPassword;
        }
    }

    public static String getUrl() {
        return url;
    }

    public static String getUser() {
        return user;
    }

    public static String getPassword() {
        return password;
    }
}
