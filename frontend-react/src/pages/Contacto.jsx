import { useState } from 'react'
import { Link } from 'react-router-dom'
import useBodyClass from '../hooks/useBodyClass'

export default function Contacto() {
  useBodyClass('contacto')
  const [enviado, setEnviado] = useState(false)

  function onSubmit(e) {
    e.preventDefault()
    // El backend aún no expone un endpoint para mensajes_contacto:
    // se confirma en pantalla sin enviar datos.
    setEnviado(true)
    e.target.reset()
  }

  return (
    <div className="contacto">
      <main className="contenido_principal">
        <header className="topbar_contacto">
          <nav className="topbar-nav">
            <ul>
              <li><Link to="/">Inicio</Link></li>
              <li><Link to="/sobre-nosotros">Sobre Nosotros</Link></li>
              <li><Link to="/contacto" aria-current="page">Contacto</Link></li>
            </ul>
          </nav>
        </header>

        <section className="formulario">
          <h1>Contacto</h1>
          <p className="subtitulo">¿Tienes alguna pregunta? Escríbenos y te responderemos pronto</p>

          {enviado && (
            <div className="mensaje exito" style={{ display: 'block' }}>
              Gracias por tu mensaje. Te responderemos pronto.
            </div>
          )}

          <form onSubmit={onSubmit}>
            <div className="campo">
              <label htmlFor="nombre">Nombre completo</label>
              <input id="nombre" type="text" name="nombre" placeholder="Tu nombre completo" required autoComplete="name" />
            </div>

            <div className="campo">
              <label htmlFor="correo">Correo electrónico</label>
              <input id="correo" type="email" name="correo" placeholder="tu@correo.com" required autoComplete="email" />
            </div>

            <div className="campo">
              <label htmlFor="asunto">Asunto</label>
              <input id="asunto" type="text" name="asunto" placeholder="¿En qué podemos ayudarte?" required />
            </div>

            <div className="campo">
              <label htmlFor="mensaje">Mensaje</label>
              <textarea id="mensaje" name="mensaje" rows="6" placeholder="Escribe tu mensaje aquí..." required></textarea>
            </div>

            <button type="submit">Enviar mensaje</button>
          </form>

          <div className="info-contacto">
            <h2>También puedes encontrarnos</h2>

            <div className="dato">
              <strong>Correo</strong>
              <span>contacto@renaciente.com</span>
            </div>
            <div className="dato">
              <strong>Teléfono</strong>
              <span>+57 300 123 4567</span>
            </div>
            <div className="dato">
              <strong>Dirección</strong>
              <span>Calle 10 #5-20, Bogotá D.C</span>
            </div>
            <div className="dato">
              <strong>Horario</strong>
              <span>Lun a Vie, 9 a.m. — 6 p.m.</span>
            </div>
          </div>
        </section>
      </main>

      <footer>TODOS LOS DERECHOS RESERVADOS</footer>
    </div>
  )
}
