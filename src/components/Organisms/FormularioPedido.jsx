import React, { useState } from 'react';
import { Boton } from '../Atoms';
import { CampoFormulario } from '../Molecules';
import { MapaGotita, coloresMapa } from './MapaGotita';
import {
  validarNombreFormulario,
  validarEmailFormulario,
  validarDireccionFormulario,
  validarCampoObligatorio,
  sinErrores,
} from '../../utils/validaciones';


export const FormularioPedido = ({ datosIniciales = {}, zonas = [], deshabilitado = false, onEnviar }) => {
  const [nombreInicial = '', ...resto] = String(datosIniciales.nombre || '').split(' ');

  const [datos, setDatos] = useState({
    nombre: nombreInicial,
    apellidos: resto.join(' '),
    email: datosIniciales.email || '',
    direccion: datosIniciales.direccion || '', // si el cliente guardó su dirección en Mi perfil, se propone aquí
    zona: '',
    indicaciones: '',
    metodoPago: 'EFECTIVO',
    latitud: null, 
    longitud: null,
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
      nombre: validarNombreFormulario(datos.nombre, 'El nombre'),
      apellidos: validarNombreFormulario(datos.apellidos, 'El apellido'),
      email: validarEmailFormulario(datos.email),
      direccion: validarDireccionFormulario(datos.direccion),
      zona: validarCampoObligatorio(datos.zona, 'La zona de despacho'),
      ubicacion: datos.latitud == null ? 'Toca el mapa para marcar dónde entregamos el gas.' : '',
    };
    setErrores(nuevosErrores);
    if (sinErrores(nuevosErrores)) {
      onEnviar({ ...datos, direccion: datos.direccion.trim(), indicaciones: datos.indicaciones.trim() });
    }
  };

  const opcionesZona = [
    { value: '', label: '-- Selecciona tu zona --' },
    ...zonas.map((z) => ({ value: z.zona, label: `${z.zona} (${z.comunas})` })),
  ];

  return (
    <form onSubmit={manejarEnvio} noValidate className="mt-3 border-top pt-3">
      <h3 className="fs-6 fw-bold mb-3">Datos para el despacho</h3>

      <div className="row g-2">
        <div className="col-12 col-sm-6">
          <CampoFormulario id="ped-nombre" name="nombre" label="Nombre" value={datos.nombre}
            onChange={manejarCambio} error={errores.nombre} />
        </div>
        <div className="col-12 col-sm-6">
          <CampoFormulario id="ped-apellidos" name="apellidos" label="Apellidos" value={datos.apellidos}
            onChange={manejarCambio} error={errores.apellidos} />
        </div>
      </div>

      <CampoFormulario id="ped-email" name="email" type="email" label="Correo" value={datos.email}
        onChange={manejarCambio} error={errores.email} />

      <CampoFormulario id="ped-direccion" name="direccion" label="Dirección de entrega"
        placeholder="Ej: Av. Libertad 450, Depto 302" value={datos.direccion}
        onChange={manejarCambio} error={errores.direccion} />

      <div className="mb-3">
        <span className="form-label d-block small fw-semibold">Punto de entrega (toca el mapa)</span>
        <MapaGotita
          etiqueta="Mapa para marcar el punto de entrega"
          altura={220}
          onSeleccionar={(latitud, longitud) => {
            
            setDatos((actual) => ({ ...actual, latitud, longitud }));
            setErrores((actual) => ({ ...actual, ubicacion: '' }));
          }}
          marcadores={datos.latitud == null ? [] : [{ id: 'entrega', lat: datos.latitud, lng: datos.longitud, color: coloresMapa.entrega, texto: 'Aquí entregamos' }]}
        />
        {errores.ubicacion ? (
          <div className="text-danger small mt-1" role="alert">{errores.ubicacion}</div>
        ) : (
          datos.latitud != null && <div className="text-success small mt-1">Punto marcado ✓</div>
        )}
      </div>

      <CampoFormulario id="ped-zona" name="zona" label="Zona de despacho" value={datos.zona}
        onChange={manejarCambio} options={opcionesZona} error={errores.zona} />

      <CampoFormulario id="ped-indicaciones" name="indicaciones" label="Indicaciones para el repartidor (opcional)"
        placeholder="Ej: Timbre descompuesto, llamar al llegar" value={datos.indicaciones}
        onChange={manejarCambio} rows={2} />

      <CampoFormulario id="ped-pago" name="metodoPago" label="Método de pago (al recibir)" value={datos.metodoPago}
        onChange={manejarCambio}
        options={[
          { value: 'EFECTIVO', label: 'Efectivo al repartidor' },
          { value: 'TRANSFERENCIA', label: 'Transferencia bancaria' },
          { value: 'DEBITO', label: 'Débito / tarjeta (POS en terreno)' },
        ]} />

      <Boton texto="Confirmar pedido" type="submit" variante="success" anchoCompleto className="fw-bold" disabled={deshabilitado} />
      {deshabilitado && (
        <p className="small text-muted text-center mt-2 mb-0">Agrega productos al carrito para confirmar.</p>
      )}
    </form>
  );
};

export default FormularioPedido;