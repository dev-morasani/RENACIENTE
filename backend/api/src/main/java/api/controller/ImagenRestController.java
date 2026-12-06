package api.controller;

import controller.ImagenProductoController;
import model.ImagenProducto;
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
@RequestMapping("/api/imagenes")
public class ImagenRestController {

    private final ImagenProductoController controller = new ImagenProductoController();

    @GetMapping
    public List<ImagenProducto> listar(@RequestParam(required = false) Integer producto) {
        if (producto != null) {
            return controller.mostrarPorProducto(producto);
        }
        return controller.mostrar();
    }

    @GetMapping("/{id}")
    public ImagenProducto obtener(@PathVariable int id) {
        return controller.buscarPorId(id).orElseThrow(() -> noEncontrada(id));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ImagenProducto crear(@RequestBody ImagenProducto imagen) {
        if (!controller.agregar(imagen)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "No se pudo crear la imagen");
        }
        return imagen;
    }

    @PutMapping("/{id}")
    public ImagenProducto actualizar(@PathVariable int id, @RequestBody ImagenProducto imagen) {
        imagen.setId(id);
        if (!controller.editar(imagen)) {
            throw noEncontrada(id);
        }
        return imagen;
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void eliminar(@PathVariable int id) {
        if (!controller.eliminar(id)) {
            throw noEncontrada(id);
        }
    }

    private static ResponseStatusException noEncontrada(int id) {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, "Imagen no encontrada: " + id);
    }
}
