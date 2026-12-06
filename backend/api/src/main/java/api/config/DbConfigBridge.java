package api.config;

import connection.DbConfig;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

/** Pasa los valores de application.properties al nucleo JDBC (que no depende de Spring). */
@Component
public class DbConfigBridge {

    @Value("${renaciente.db.url}")
    private String url;

    @Value("${renaciente.db.user}")
    private String user;

    @Value("${renaciente.db.password}")
    private String password;

    @PostConstruct
    public void aplicarConfiguracion() {
        DbConfig.configure(url, user, password);
    }
}
