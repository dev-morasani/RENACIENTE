package model;

public class ImagenProducto {

    private int id;
    private int producto_id;
    private String ruta;
    private String alt;

    public ImagenProducto() {
    }

    public ImagenProducto(int id, int producto_id, String ruta, String alt) {
        this.id = id;
        this.producto_id = producto_id;
        this.ruta = ruta;
        this.alt = alt;
    }

    public ImagenProducto(int producto_id, String ruta, String alt) {
        this.producto_id = producto_id;
        this.ruta = ruta;
        this.alt = alt;
    }

    public int getId() {
        return id;
    }

    public void setId(int id) {
        this.id = id;
    }

    public int getProducto_id() {
        return producto_id;
    }

    public void setProducto_id(int producto_id) {
        this.producto_id = producto_id;
    }

    public String getRuta() {
        return ruta;
    }

    public void setRuta(String ruta) {
        this.ruta = ruta;
    }

    public String getAlt() {
        return alt;
    }

    public void setAlt(String alt) {
        this.alt = alt;
    }
}
