package api.controller;

import controller.TallaController;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/** Tallas distintas tomadas de las variantes (no hay tabla de tallas en este esquema). */
@RestController
@RequestMapping("/api/tallas")
public class TallaRestController {

    private final TallaController controller = new TallaController();

    @GetMapping
    public List<String> listar() {
        return controller.mostrar();
    }
}
