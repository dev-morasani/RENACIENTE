package api.controller;

import api.util.PasswordUtil;
import controller.UsuarioController;
import model.Usuario;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.util.regex.Pattern;

@RestController
@RequestMapping("/api/auth")
public class AuthRestController {

    private static final Pattern EMAIL = Pattern.compile("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$");

    private final UsuarioController usuarioController = new UsuarioController();

    @PostMapping("/registro")
    @ResponseStatus(HttpStatus.CREATED)
    public UsuarioRespuesta registro(@RequestBody RegistroRequest request) {
        validarRegistro(request);

        String correo = request.correo().trim().toLowerCase();
        if (usuarioController.buscarPorCorreo(correo).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ya existe un usuario con ese correo");
        }

        Usuario usuario = new Usuario();
        usuario.setNombre(request.nombre().trim());
        usuario.setCorreo(correo);
        usuario.setHashContrasena(PasswordUtil.hash(request.contrasena()));
        usuario.setTelefono(limpiarTelefono(request.telefono()));

        if (!usuarioController.agregar(usuario)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "No se pudo registrar el usuario");
        }

        Usuario creado = usuarioController.buscarPorId(usuario.getId()).orElse(usuario);
        return aRespuesta(creado);
    }

    @PostMapping("/login")
    public UsuarioRespuesta login(@RequestBody LoginRequest request) {
        if (request == null || esVacio(request.correo()) || esVacio(request.contrasena())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Correo y contrasena son obligatorios");
        }

        String correo = request.correo().trim().toLowerCase();
        Usuario usuario = usuarioController.buscarPorCorreo(correo)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Correo o contrasena incorrectos"));

        if (!PasswordUtil.verificar(request.contrasena(), usuario.getHashContrasena())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Correo o contrasena incorrectos");
        }

        return aRespuesta(usuario);
    }

    private static void validarRegistro(RegistroRequest request) {
        if (request == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Datos de registro invalidos");
        }
        if (esVacio(request.nombre()) || esVacio(request.correo()) || esVacio(request.contrasena())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Nombre, correo y contrasena son obligatorios");
        }
        String correo = request.correo().trim();
        if (!EMAIL.matcher(correo).matches()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El correo no es valido");
        }
        if (request.contrasena().length() < 8) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "La contrasena debe tener al menos 8 caracteres");
        }
    }

    private static String limpiarTelefono(String telefono) {
        if (telefono == null || telefono.isBlank()) {
            return null;
        }
        return telefono.trim();
    }

    private static boolean esVacio(String valor) {
        return valor == null || valor.isBlank();
    }

    private static UsuarioRespuesta aRespuesta(Usuario usuario) {
        return new UsuarioRespuesta(
                usuario.getId(),
                usuario.getNombre(),
                usuario.getCorreo(),
                usuario.getTelefono(),
                usuario.getFechaRegistro() == null ? null : usuario.getFechaRegistro().toString()
        );
    }

    public record RegistroRequest(String nombre, String correo, String telefono, String contrasena) {
    }

    public record LoginRequest(String correo, String contrasena) {
    }

    public record UsuarioRespuesta(int id, String nombre, String correo, String telefono, String fechaRegistro) {
    }
}
