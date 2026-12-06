package model;

import java.time.LocalDateTime;

public class Usuario {

    private int id;
    private String nombre;
    private String correo;
    private String hashContrasena;
    private String telefono;
    private LocalDateTime fechaRegistro;

    public Usuario() {
    }

    public Usuario(int id, String nombre, String correo, String hashContrasena, String telefono,
            LocalDateTime fechaRegistro) {
        this.id = id;
        this.nombre = nombre;
        this.correo = correo;
        this.hashContrasena = hashContrasena;
        this.telefono = telefono;
        this.fechaRegistro = fechaRegistro;
    }

    public Usuario(String nombre, String correo, String hashContrasena, String telefono) {
        this.nombre = nombre;
        this.correo = correo;
        this.hashContrasena = hashContrasena;
        this.telefono = telefono;
    }

    public int getId() {
        return id;
    }

    public void setId(int id) {
        this.id = id;
    }

    public String getNombre() {
        return nombre;
    }

    public void setNombre(String nombre) {
        this.nombre = nombre;
    }

    public String getCorreo() {
        return correo;
    }

    public void setCorreo(String correo) {
        this.correo = correo;
    }

    public String getHashContrasena() {
        return hashContrasena;
    }

    public void setHashContrasena(String hashContrasena) {
        this.hashContrasena = hashContrasena;
    }

    public String getTelefono() {
        return telefono;
    }

    public void setTelefono(String telefono) {
        this.telefono = telefono;
    }

    public LocalDateTime getFechaRegistro() {
        return fechaRegistro;
    }

    public void setFechaRegistro(LocalDateTime fechaRegistro) {
        this.fechaRegistro = fechaRegistro;
    }
}
