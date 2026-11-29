// Pruebas del servicio de pedidos con Axios simulado (mock).
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { api } from './api';
import { pedidoApiService } from './pedidoApiService';
import { obtenerMensajeError } from './errores';

vi.mock('./api', () => ({
  api: { get: vi.fn(), post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn() },
}));


const pedidoApi = {
  id: 1,
  codigo: 'PED-1001',
  clienteRut: '44444444-4',
  clienteNombre: 'Pedro Rojas',
  repartidorRut: null,
  repartidorNombre: null,
  zona: 'Zona Centro',
  direccion: 'Av. Libertad 123',
  indicaciones: null,
  tipoTarifa: 'RESIDENCIAL',
  metodoPago: 'EFECTIVO',
  estado: 'EN_CAMINO',
  total: 24000,
  fecha: '2026-11-29T15:30:00',
  detalles: [{ codigo: 'CL002', nombre: 'Cilindro GLP 11 kg', cantidad: 2, precioUnitario: 12000, subtotal: 24000 }],
};

describe('pedidoApiService', () => {
  beforeEach(() => vi.clearAllMocks());

  it('crear envía solo códigos y cantidades (el precio lo pone el servidor)', async () => {
    api.post.mockResolvedValue({ data: { ...pedidoApi, estado: 'PENDIENTE' } });
    const carrito = [{ codigo: 'CL002', nombre: 'Cilindro GLP 11 kg', cantidad: 2, precioResidencial: 1 }];
    const despacho = { direccion: ' Av. Libertad 123 ', zona: 'Zona Centro', indicaciones: '', metodoPago: 'EFECTIVO' };

    const creado = await pedidoApiService.crear({ carrito, despacho, tipoTarifa: 'RESIDENCIAL' });

    expect(api.post).toHaveBeenCalledWith('/pedidos', {
      items: [{ codigo: 'CL002', cantidad: 2 }],
      tipoTarifa: 'RESIDENCIAL',
      direccion: 'Av. Libertad 123',
      zona: 'Zona Centro',
      indicaciones: null,
      metodoPago: 'EFECTIVO',
    });
    expect(creado.codigo).toBe('PED-1001');
  });

  it('listar convierte EN_CAMINO en "EN CAMINO" y arma el resumen', async () => {
    api.get.mockResolvedValue({ data: [pedidoApi] });

    const [pedido] = await pedidoApiService.listar();

    expect(api.get).toHaveBeenCalledWith('/pedidos', { params: undefined });
    expect(pedido.estado).toBe('EN CAMINO');
    expect(pedido.productoResumen).toBe('2x Cilindro GLP 11 kg');
    expect(pedido.items[0].precioUnitario).toBe(12000);
  });

  it('listar con filtro envía ?estado=EN_CAMINO', async () => {
    api.get.mockResolvedValue({ data: [] });

    await pedidoApiService.listar('EN CAMINO');

    expect(api.get).toHaveBeenCalledWith('/pedidos', { params: { estado: 'EN_CAMINO' } });
  });

  it('asignarRepartidor hace PATCH /pedidos/{id}/repartidor', async () => {
    api.patch.mockResolvedValue({ data: { ...pedidoApi, repartidorRut: '33333333-3', repartidorNombre: 'Juan' } });

    const pedido = await pedidoApiService.asignarRepartidor(1, '33333333-3');

    expect(api.patch).toHaveBeenCalledWith('/pedidos/1/repartidor', { rutRepartidor: '33333333-3' });
    expect(pedido.repartidorNombre).toBe('Juan');
  });

  it('cambiarEstado envía EN_CAMINO y, sin repartidor, muestra el mensaje del 409', async () => {
    const error409 = {
      response: { status: 409, data: { status: 409, mensaje: 'El pedido no puede pasar a EN CAMINO sin repartidor asignado' } },
    };
    api.patch.mockRejectedValue(error409);

    const promesa = pedidoApiService.cambiarEstado(1, 'EN CAMINO');

    await expect(promesa).rejects.toBe(error409);
    expect(api.patch).toHaveBeenCalledWith('/pedidos/1/estado', { estado: 'EN_CAMINO', comprobante: null });
    expect(obtenerMensajeError(error409)).toBe('El pedido no puede pasar a EN CAMINO sin repartidor asignado');
  });

  it('listarRepartidores hace GET /usuarios/repartidores', async () => {
    api.get.mockResolvedValue({ data: [{ id: 3, rut: '33333333-3', nombre: 'Juan', email: 'j@x.cl', rol: 'REPARTIDOR', activo: true }] });

    const lista = await pedidoApiService.listarRepartidores();

    expect(api.get).toHaveBeenCalledWith('/usuarios/repartidores');
    expect(lista[0].rut).toBe('33333333-3');
  });
});
