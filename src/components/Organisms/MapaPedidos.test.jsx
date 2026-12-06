import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MapaPedidos } from './MapaPedidos';

vi.mock('react-leaflet', () => ({
  MapContainer: ({ children }) => <div data-testid="mapa">{children}</div>,
  TileLayer: () => null,
  CircleMarker: ({ children }) => <div data-testid="marcador">{children}</div>,
  Popup: ({ children }) => <span>{children}</span>,
  useMap: () => ({ fitBounds: vi.fn(), setView: vi.fn() }),
  useMapEvents: () => null,
}));

const pedido = (id, estado, latitud) => ({
  id, codigo: `PED-${1000 + id}`, estado, latitud, longitud: latitud == null ? null : -72.1,
  clienteNombre: 'Pedro', direccion: 'Av. Libertad 123', repartidorNombre: null,
});

describe('MapaPedidos', () => {
  it('dibuja un punto por cada pedido con ubicación', () => {
    render(<MapaPedidos pedidos={[pedido(1, 'PENDIENTE', -36.6), pedido(2, 'EN CAMINO', -36.61), pedido(3, 'PENDIENTE', null)]} />);

    expect(screen.getAllByTestId('marcador')).toHaveLength(2);
    expect(screen.getByText(/2 con ubicación/)).toBeInTheDocument();
  });

  it('el popup muestra código y estado del pedido', () => {
    render(<MapaPedidos pedidos={[pedido(1, 'EN CAMINO', -36.6)]} />);

    expect(screen.getByText(/PED-1001 · EN CAMINO/)).toBeInTheDocument();
  });
});