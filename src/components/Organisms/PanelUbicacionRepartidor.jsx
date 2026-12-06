import React, { useState } from 'react';
import { Boton } from '../Atoms';
import { MapaGotita, coloresMapa } from './MapaGotita';
import { pedidoApiService } from '../../services/pedidoApiService';
import { obtenerMensajeError } from '../../services/errores';

export const PanelUbicacionRepartidor = ({ pedidos = [] }) => {
  const [miUbicacion, setMiUbicacion] = useState(null);
  const [mensaje, setMensaje] = useState(null);
  const [enviando, setEnviando] = useState(false);

  const enviar = async (latitud, longitud) => {
    setEnviando(true);
    try {
      await pedidoApiService.enviarUbicacion(latitud, longitud);
      setMiUbicacion({ latitud, longitud });
      setMensaje({ tipo: 'success', texto: 'Ubicación compartida. El cliente ya la ve en su mapa.' });
    } catch (err) {
      setMensaje({ tipo: 'danger', texto: obtenerMensajeError(err) });
    } finally {
      setEnviando(false);
    }
  };

  const usarGps = () => {
    if (!navigator.geolocation) {
      setMensaje({ tipo: 'warning', texto: 'Este navegador no tiene GPS. Toca el mapa donde estás.' });
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => enviar(Number(pos.coords.latitude.toFixed(6)), Number(pos.coords.longitude.toFixed(6))),
      () => setMensaje({ tipo: 'warning', texto: 'El navegador no permitió usar el GPS (requiere HTTPS). Toca el mapa donde estás.' }),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const marcadores = pedidos
    .filter((p) => p.latitud != null && p.estado !== 'ENTREGADO' && p.estado !== 'CANCELADO')
    .map((p) => ({ id: p.id, lat: p.latitud, lng: p.longitud, color: coloresMapa[p.estado], texto: `${p.codigo} · ${p.direccion}` }));
  if (miUbicacion) {
    marcadores.push({ id: 'yo', lat: miUbicacion.latitud, lng: miUbicacion.longitud, color: coloresMapa.repartidor, radio: 12, texto: 'Mi ubicación' });
  }

  return (
    <div className="card shadow-sm p-3 mb-3">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
        <strong className="small">Mi ubicación (toca el mapa donde estás)</strong>
        <Boton texto="📍 Usar GPS" variante="outline-success" tamano="sm" disabled={enviando} onClick={usarGps} />
      </div>
      {mensaje && <div className={`alert alert-${mensaje.tipo} small py-2`} role="status">{mensaje.texto}</div>}
      <MapaGotita marcadores={marcadores} onSeleccionar={enviar} altura={260} etiqueta="Mapa de mis entregas" />
      <p className="small text-muted mt-2 mb-0">
        <span style={{ color: coloresMapa.PENDIENTE }}>●</span> Pendiente · <span style={{ color: coloresMapa['EN CAMINO'] }}>●</span> En camino ·{' '}
        <span style={{ color: coloresMapa.repartidor }}>●</span> Yo
      </p>
    </div>
  );
};

export default PanelUbicacionRepartidor;