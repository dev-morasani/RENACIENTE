package api.controller;

import controller.VarianteProductoController;
import model.VarianteProducto;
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
@RequestMapping("/api/variantes")
public class VarianteRestController {

    private final VarianteProductoController controller = new VarianteProductoController();

    @GetMapping
    public List<VarianteProducto> listar(@RequestParam(required = false) Integer producto,
                                         @RequestParam(required = false) String talla,
                                         @RequestParam(required = false) String color) {
        if (producto != null) {
            return controller.mostrarPorProducto(producto);
        }
        if (talla != null && !talla.isBlank()) {
            return controller.mostrarPorTalla(talla);
        }
        if (color != null && !color.isBlank()) {
            return controller.mostrarPorColor(color);
        }
        return controller.mostrar();
    }

    @GetMapping("/{id}")
    public VarianteProducto obtener(@PathVariable int id) {
        return controller.buscarPorId(id).orElseThrow(() -> noEncontrada(id));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public VarianteProducto crear(@RequestBody VarianteProducto variante) {
        if (!controller.agregar(variante)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "No se pudo crear la variante");
        }
        return variante;
    }

    @PutMapping("/{id}")
    public VarianteProducto actualizar(@PathVariable int id, @RequestBody VarianteProducto variante) {
        variante.setId(id);
        if (!controller.editar(variante)) {
            throw noEncontrada(id);
        }
        return variante;
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void eliminar(@PathVariable int id) {
        if (!controller.eliminar(id)) {
            throw noEncontrada(id);
        }
    }

    private static ResponseStatusException noEncontrada(int id) {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, "Variante no encontrada: " + id);
    }
}
