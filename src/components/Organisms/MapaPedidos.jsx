import React from 'react';
import { MapaGotita, coloresMapa } from './MapaGotita';

export const MapaPedidos = ({ pedidos = [] }) => {
  const conUbicacion = pedidos.filter((p) => p.latitud != null && p.longitud != null);
  const marcadores = conUbicacion.map((p) => ({
    id: p.id,
    lat: p.latitud,
    lng: p.longitud,
    color: coloresMapa[p.estado],
    texto: `${p.codigo} · ${p.estado} · ${p.clienteNombre} · ${p.direccion}${p.repartidorNombre ? ` · ${p.repartidorNombre}` : ''}`,
  }));

  return (
    <div className="card shadow-sm border bg-white p-3 mb-4">
      <strong className="small mb-2">Mapa de pedidos ({conUbicacion.length} con ubicación)</strong>
      <MapaGotita marcadores={marcadores} altura={320} ajustar etiqueta="Mapa de pedidos" />
      <p className="small text-muted mt-2 mb-0">
        {['PENDIENTE', 'EN CAMINO', 'ENTREGADO'].map((estado) => (
          <span key={estado} className="me-3">
            <span style={{ color: coloresMapa[estado] }}>●</span> {estado}
          </span>
        ))}
      </p>
    </div>
  );
};

export default MapaPedidos;