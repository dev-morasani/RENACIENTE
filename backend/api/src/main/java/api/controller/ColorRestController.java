package api.controller;

import controller.ColorController;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/** Colores distintos tomados de las variantes (no hay tabla de colores en este esquema). */
@RestController
@RequestMapping("/api/colores")
public class ColorRestController {

    private final ColorController controller = new ColorController();

    @GetMapping
    public List<String> listar() {
        return controller.mostrar();
    }
}
