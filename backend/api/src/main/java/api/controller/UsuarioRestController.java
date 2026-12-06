package api.controller;

import controller.UsuarioController;
import model.Usuario;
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
@RequestMapping("/api/usuarios")
public class UsuarioRestController {

    private final UsuarioController controller = new UsuarioController();

    @GetMapping
    public List<Usuario> listar() {
        return controller.mostrar().stream().map(UsuarioRestController::sinHash).toList();
    }

    @GetMapping("/{id}")
    public Usuario obtener(@PathVariable int id) {
        return controller.buscarPorId(id).map(UsuarioRestController::sinHash).orElseThrow(() -> noEncontrado(id));
    }

    @GetMapping("/correo/{correo}")
    public Usuario obtenerPorCorreo(@PathVariable String correo) {
        return controller.buscarPorCorreo(correo).map(UsuarioRestController::sinHash)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Usuario no encontrado: " + correo));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Usuario crear(@RequestBody Usuario usuario) {
        if (!controller.agregar(usuario)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "No se pudo crear el usuario");
        }
        return sinHash(usuario);
    }

    @PutMapping("/{id}")
    public Usuario actualizar(@PathVariable int id, @RequestBody Usuario usuario) {
        usuario.setId(id);
        if (!controller.editar(usuario)) {
            throw noEncontrado(id);
        }
        return sinHash(usuario);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void eliminar(@PathVariable int id) {
        if (!controller.eliminar(id)) {
            throw noEncontrado(id);
        }
    }

    private static Usuario sinHash(Usuario usuario) {
        Usuario respuesta = new Usuario();
        respuesta.setId(usuario.getId());
        respuesta.setNombre(usuario.getNombre());
        respuesta.setCorreo(usuario.getCorreo());
        respuesta.setTelefono(usuario.getTelefono());
        respuesta.setFechaRegistro(usuario.getFechaRegistro());
        return respuesta;
    }

    private static ResponseStatusException noEncontrado(int id) {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, "Usuario no encontrado: " + id);
    }
}
