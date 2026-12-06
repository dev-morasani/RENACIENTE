package model;

public class VarianteProducto {

    private int id;
    private int producto_id;
    private String talla;
    private String color;
    private int stock;

    public VarianteProducto() {
    }

    public VarianteProducto(int id, int producto_id, String talla, String color, int stock) {
        this.id = id;
        this.producto_id = producto_id;
        this.talla = talla;
        this.color = color;
        this.stock = stock;
    }

    public VarianteProducto(int producto_id, String talla, String color, int stock) {
        this.producto_id = producto_id;
        this.talla = talla;
        this.color = color;
        this.stock = stock;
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

    public String getTalla() {
        return talla;
    }

    public void setTalla(String talla) {
        this.talla = talla;
    }

    public String getColor() {
        return color;
    }

    public void setColor(String color) {
        this.color = color;
    }

    public int getStock() {
        return stock;
    }

    public void setStock(int stock) {
        this.stock = stock;
    }
}
