import React, { useEffect } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup, useMap, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';


export const CENTRO_CHILLAN = [-36.6066, -72.1034];

export const coloresMapa = {
  negocio: '#dc3545',
  entrega: '#0d6efd',
  repartidor: '#198754',
  PENDIENTE: '#ffc107',
  'EN CAMINO': '#0dcaf0',
  ENTREGADO: '#198754',
  CANCELADO: '#6c757d',
};

const CapturarClic = ({ onSeleccionar }) => {
  useMapEvents({
    click: (e) => onSeleccionar(Number(e.latlng.lat.toFixed(6)), Number(e.latlng.lng.toFixed(6))),
  });
  return null;
};

const AjustarVista = ({ puntos }) => {
  const mapa = useMap();
  const cantidad = puntos.length;
  useEffect(() => {
    if (cantidad > 1) mapa.fitBounds(puntos, { padding: [40, 40], maxZoom: 16 });
    else if (cantidad === 1) mapa.setView(puntos[0], 15);
    
  }, [cantidad, mapa]);
  return null;
};

export const MapaGotita = ({
  marcadores = [],
  onSeleccionar,
  centro = CENTRO_CHILLAN,
  zoom = 14,
  altura = 300,
  ajustar = false,
  etiqueta = 'Mapa',
}) => {
  const validos = marcadores.filter((m) => Number.isFinite(Number(m.lat)) && Number.isFinite(Number(m.lng)));
  const puntos = validos.map((m) => [Number(m.lat), Number(m.lng)]);

  return (
    <div className="border rounded overflow-hidden" style={{ height: altura }} role="region" aria-label={etiqueta}>
      <MapContainer center={centro} zoom={zoom} scrollWheelZoom={false} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {validos.map((m) => (
          <CircleMarker
            key={m.id}
            center={[Number(m.lat), Number(m.lng)]}
            radius={m.radio || 10}
            pathOptions={{ color: m.color || coloresMapa.entrega, fillColor: m.color || coloresMapa.entrega, fillOpacity: 0.6 }}
          >
            {m.texto && <Popup>{m.texto}</Popup>}
          </CircleMarker>
        ))}
        {onSeleccionar && <CapturarClic onSeleccionar={onSeleccionar} />}
        {ajustar && <AjustarVista puntos={puntos} />}
      </MapContainer>
    </div>
  );
};

export default MapaGotita;