import React, { useState } from 'react';
import { Boton } from '../Atoms';
import { CampoFormulario } from '../Molecules';
import {
  validarNombreFormulario,
  validarEmailFormulario,
  validarTelefonoFormulario,
  validarDireccionDespacho,
  sinErrores,
} from '../../utils/validaciones';

// La dirección es opcional en el perfil; si se escribe, debe tener al menos 5 caracteres.
export const validarDireccionPerfil = (direccion) => {
  const limpia = String(direccion || '').trim();
  if (!limpia) return '';
  return validarDireccionDespacho(limpia) ? '' : 'La dirección debe tener al menos 5 caracteres';
};

// Organismo: formulario de "Mi perfil". RUT y rol se muestran pero no se pueden cambiar.
// Valida en React antes de avisar a la página con onEnviar (sin alert()).
export const FormularioPerfil = ({ usuario, onEnviar, errorGeneral = '', erroresCampos = {}, cargando = false }) => {
  const [datos, setDatos] = useState({
    nombre: usuario?.nombre || '',
    email: usuario?.email || '',
    telefono: usuario?.telefono || '',
    direccion: usuario?.direccion || '',
  });
  const [errores, setErrores] = useState({});

  const manejarCambio = (e) => {
    const { name, value } = e.target;
    setDatos({ ...datos, [name]: value });
    setErrores({ ...errores, [name]: '' });
  };

  const manejarEnvio = (e) => {
    e.preventDefault();
    const nuevosErrores = {
      nombre: validarNombreFormulario(datos.nombre),
      email: validarEmailFormulario(datos.email),
      telefono: validarTelefonoFormulario(datos.telefono),
      direccion: validarDireccionPerfil(datos.direccion),
    };
    setErrores(nuevosErrores);
    if (sinErrores(nuevosErrores)) {
      onEnviar({
        nombre: datos.nombre.trim(),
        email: datos.email.trim(),
        telefono: datos.telefono.trim(),
        direccion: datos.direccion.trim(),
      });
    }
  };

  // Los errores del servidor (400 por campo) se muestran junto al campo, igual que los de React.
  const error = (campo) => errores[campo] || erroresCampos[campo] || '';

  return (
    <form onSubmit={manejarEnvio} noValidate>
      {errorGeneral && <div className="alert alert-danger py-2 small" role="alert">{errorGeneral}</div>}

      <div className="row g-2 mb-2">
        <div className="col-6">
          <CampoFormulario id="perfil-rut" name="rut" label="RUT" value={usuario?.rut || ''} disabled onChange={() => {}} />
        </div>
        <div className="col-6">
          <CampoFormulario id="perfil-rol" name="rol" label="Rol" value={usuario?.rol || ''} disabled onChange={() => {}} />
        </div>
      </div>

      <CampoFormulario id="perfil-nombre" name="nombre" label="Nombre completo"
        value={datos.nombre} onChange={manejarCambio} error={error('nombre')} />
      <CampoFormulario id="perfil-email" name="email" type="email" label="Correo electrónico"
        value={datos.email} onChange={manejarCambio} error={error('email')} />
      <CampoFormulario id="perfil-telefono" name="telefono" label="Teléfono (opcional)" placeholder="+56912345678"
        value={datos.telefono} onChange={manejarCambio} error={error('telefono')} />
      <CampoFormulario id="perfil-direccion" name="direccion" label="Dirección de despacho (opcional)"
        placeholder="Ej: Av. Libertad 123, Chillán"
        value={datos.direccion} onChange={manejarCambio} error={error('direccion')} />

      <Boton texto={cargando ? 'Guardando...' : 'Guardar cambios'} type="submit" variante="danger"
        anchoCompleto className="fw-bold" disabled={cargando} />
    </form>
  );
};

export default FormularioPerfil;
