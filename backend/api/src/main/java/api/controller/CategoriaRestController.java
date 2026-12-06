package api.controller;

import controller.CategoriaController;
import model.Categoria;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/categorias")
public class CategoriaRestController {

    private final CategoriaController controller = new CategoriaController();

    @GetMapping
    public List<Categoria> listar() {
        return controller.mostrar();
    }

    @GetMapping("/{id}")
    public Categoria obtener(@PathVariable int id) {
        return controller.buscarPorId(id).orElseThrow(() -> noEncontrada(id));
    }

    @GetMapping("/slug/{slug}")
    public Categoria obtenerPorSlug(@PathVariable String slug) {
        return controller.buscarPorSlug(slug)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Categoria no encontrada: " + slug));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Categoria crear(@RequestBody Categoria categoria) {
        if (!controller.agregar(categoria)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "No se pudo crear la categoria");
        }
        return categoria;
    }

    @PutMapping("/{id}")
    public Categoria actualizar(@PathVariable int id, @RequestBody Categoria categoria) {
        categoria.setId(id);
        if (!controller.editar(categoria)) {
            throw noEncontrada(id);
        }
        return categoria;
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void eliminar(@PathVariable int id) {
        if (!controller.eliminar(id)) {
            throw noEncontrada(id);
        }
    }

    private static ResponseStatusException noEncontrada(int id) {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, "Categoria no encontrada: " + id);
    }
}
