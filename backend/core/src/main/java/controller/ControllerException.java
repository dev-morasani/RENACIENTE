package controller;

/** Envuelve los errores de JDBC para que ni el view ni la API tengan que manejar SQLException. */
public class ControllerException extends RuntimeException {

    public ControllerException(String mensaje) {
        super(mensaje);
    }

    public ControllerException(String mensaje, Throwable causa) {
        super(mensaje, causa);
    }
}
