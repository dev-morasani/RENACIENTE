package api.controller;

import controller.ProductoController;
import model.Producto;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/productos")
public class ProductoRestController {

    private final ProductoController controller = new ProductoController();

    @GetMapping
    public List<Producto> listar(@RequestParam(required = false) Integer categoria,
                                 @RequestParam(required = false) String buscar) {
        if (buscar != null && !buscar.isBlank()) {
            return controller.buscar(buscar);
        }
        if (categoria != null) {
            return controller.mostrarPorCategoria(categoria);
        }
        return controller.mostrar();
    }

    @GetMapping("/{id}")
    public Producto obtener(@PathVariable int id) {
        return controller.buscarPorId(id).orElseThrow(() -> noEncontrado(id));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Producto crear(@RequestBody Producto producto) {
        if (!controller.agregar(producto)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "No se pudo crear el producto");
        }
        return producto;
    }

    @PutMapping("/{id}")
    public Producto actualizar(@PathVariable int id, @RequestBody Producto producto) {
        producto.setId(id);
        if (!controller.editar(producto)) {
            throw noEncontrado(id);
        }
        return producto;
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void eliminar(@PathVariable int id) {
        if (!controller.eliminar(id)) {
            throw noEncontrado(id);
        }
    }

    private static ResponseStatusException noEncontrado(int id) {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, "Producto no encontrado: " + id);
    }
}
