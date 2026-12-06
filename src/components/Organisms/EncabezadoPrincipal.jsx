import React from 'react';
import { Boton, LinkNav } from '../Atoms';

// Menú según el rol de quien inició sesión (las mismas rutas que protege RutaProtegida en App.jsx).
// El menú solo guía: la seguridad real la vuelve a validar la API con el token en cada solicitud.
const enlacesPorRol = {
  CLIENTE: [
    { ruta: '/cliente', texto: 'Hacer pedido' },
    { ruta: '/mis-pedidos', texto: 'Mis pedidos' },
    { ruta: '/perfil', texto: 'Mi perfil' },
  ],
  OPERADOR: [
    { ruta: '/operador', texto: 'Central de despacho' },
    { ruta: '/perfil', texto: 'Mi perfil' },
  ],
  REPARTIDOR: [
    { ruta: '/repartidor', texto: 'Mis entregas' },
    { ruta: '/perfil', texto: 'Mi perfil' },
  ],
  ADMINISTRADOR: [
    { ruta: '/admin', texto: 'Administración' },
    { ruta: '/operador', texto: 'Despacho' },
    { ruta: '/repartidor', texto: 'Entregas' },
  ],
};

export const enlacesSegunRol = (rol) => enlacesPorRol[String(rol || '').toUpperCase()] || [];

// Organismo: barra de navegación responsiva (se colapsa en celular con el botón ☰).
export const EncabezadoPrincipal = ({
  titulo = 'Gas Gotita',
  usuario = null,
  enlaces = [],
  cantidadCarrito = 0,
  onNavegar,
  onLogout,
}) => {
  const esCliente = usuario && String(usuario.rol).toUpperCase() === 'CLIENTE';
  const enlacesRol = usuario ? enlacesSegunRol(usuario.rol) : [];

  return (
    <header className="navbar navbar-expand-lg navbar-dark bg-danger shadow-sm">
      <div className="container">
        <LinkNav to="/" onNavegar={onNavegar} className="navbar-brand fw-bold fs-4">
          🔥 {titulo}
        </LinkNav>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#menuPrincipal"
          aria-controls="menuPrincipal"
          aria-expanded="false"
          aria-label="Abrir menú"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <nav className="collapse navbar-collapse" id="menuPrincipal">
          <ul className="navbar-nav me-auto mb-2 mb-lg-0">
            {enlaces.map((enlace) => (
              <li className="nav-item" key={enlace.ruta}>
                <LinkNav to={enlace.ruta} onNavegar={onNavegar} className="nav-link">
                  {enlace.texto}
                </LinkNav>
              </li>
            ))}
          </ul>

          <div className="d-flex flex-wrap align-items-center gap-2 pb-2 pb-lg-0">
            {(!usuario || esCliente) && (
              <Boton
                texto={`🛒 Carrito (${cantidadCarrito})`}
                variante="light"
                tamano="sm"
                className="fw-bold text-danger"
                onClick={() => onNavegar('/cliente')}
              />
            )}

            {usuario ? (
              <>
                <span className="text-white small d-none d-md-inline">
                  Hola, <strong>{usuario.nombre}</strong>{' '}
                  <span className="badge bg-light text-danger">{usuario.rol}</span>
                </span>
                {enlacesRol.map((enlace) => (
                  <Boton
                    key={enlace.ruta}
                    texto={enlace.texto}
                    variante="outline-light"
                    tamano="sm"
                    onClick={() => onNavegar(enlace.ruta)}
                  />
                ))}
                <Boton texto="Cerrar sesión" variante="light" tamano="sm" className="text-danger" onClick={onLogout} />
              </>
            ) : (
              <>
                <Boton texto="Iniciar sesión" variante="outline-light" tamano="sm" onClick={() => onNavegar('/login')} />
                <Boton texto="Registrarse" variante="light" tamano="sm" className="text-danger" onClick={() => onNavegar('/registro')} />
              </>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
};

export default EncabezadoPrincipal;