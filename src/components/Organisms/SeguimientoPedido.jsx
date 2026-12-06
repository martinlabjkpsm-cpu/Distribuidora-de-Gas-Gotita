import React, { useEffect, useState } from 'react';
import { MapaGotita, coloresMapa } from './MapaGotita';
import { pedidoApiService } from '../../services/pedidoApiService';
import { obtenerMensajeError } from '../../services/errores';
import { formatearFecha } from '../../utils/formato';

const CADA_10_SEGUNDOS = 10000;

export const SeguimientoPedido = ({ pedidoId }) => {
  const [datos, setDatos] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let activo = true;
    let temporizador;

    const consultar = async () => {
      try {
        const respuesta = await pedidoApiService.seguimiento(pedidoId);
        if (!activo) return;
        setDatos(respuesta);
        setError('');
        if (respuesta.estado === 'EN CAMINO') temporizador = setTimeout(consultar, CADA_10_SEGUNDOS);
      } catch (err) {
        if (activo) setError(obtenerMensajeError(err));
      }
    };

    consultar();
    return () => {
      activo = false; 
      clearTimeout(temporizador);
    };
  }, [pedidoId]);

  if (error) return <div className="alert alert-warning small">{error}</div>;
  if (!datos) return <p className="small text-muted">Cargando mapa...</p>;

  const marcadores = [];
  if (datos.latitudEntrega != null) {
    marcadores.push({ id: 'entrega', lat: datos.latitudEntrega, lng: datos.longitudEntrega, color: coloresMapa.entrega, texto: `Entrega: ${datos.direccion}` });
  }
  if (datos.ubicacionRepartidor) {
    marcadores.push({
      id: 'repartidor',
      lat: datos.ubicacionRepartidor.latitud,
      lng: datos.ubicacionRepartidor.longitud,
      color: coloresMapa.repartidor,
      radio: 12,
      texto: `Repartidor ${datos.repartidorNombre || ''}`,
    });
  }

  return (
    <div className="card shadow-sm p-3">
      <strong className="small mb-2">Seguimiento en el mapa</strong>
      {marcadores.length === 0 ? (
        <p className="small text-muted mb-0">Este pedido no tiene un punto de entrega marcado.</p>
      ) : (
        <MapaGotita marcadores={marcadores} altura={260} ajustar etiqueta={`Mapa del pedido ${datos.codigo}`} />
      )}
      <p className="small text-muted mt-2 mb-0">
        <span style={{ color: coloresMapa.entrega }}>●</span> Tu dirección
        {datos.estado === 'EN CAMINO' && (
          <>
            {' '}· <span style={{ color: coloresMapa.repartidor }}>●</span> Repartidor{' '}
            {datos.ubicacionRepartidor
              ? `(actualizado ${formatearFecha(datos.ubicacionRepartidor.fechaHora)})`
              : '(todavía no comparte su ubicación)'}
          </>
        )}
      </p>
    </div>
  );
};

export default SeguimientoPedido;