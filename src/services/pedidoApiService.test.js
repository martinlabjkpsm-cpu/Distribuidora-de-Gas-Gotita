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
      latitud: null,
      longitud: null,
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

  it('enviarUbicacion hace POST /ubicaciones con latitud y longitud numéricas', async () => {
    api.post.mockResolvedValue({ data: { latitud: -36.6066, longitud: -72.1034, fechaHora: '2026-12-02T16:00:00' } });

    await pedidoApiService.enviarUbicacion('-36.6066', '-72.1034');

    expect(api.post).toHaveBeenCalledWith('/ubicaciones', { latitud: -36.6066, longitud: -72.1034 });
  });

  it('seguimiento convierte EN_CAMINO y entrega la ubicación del repartidor', async () => {
    api.get.mockResolvedValue({
      data: {
        pedidoId: 1, codigo: 'PED-1001', estado: 'EN_CAMINO', direccion: 'Av. Libertad 123',
        latitudEntrega: -36.61, longitudEntrega: -72.1, repartidorNombre: 'Juan',
        ubicacionRepartidor: { latitud: -36.6, longitud: -72.09, fechaHora: '2026-12-02T16:00:00' },
      },
    });

    const datos = await pedidoApiService.seguimiento(1);

    expect(api.get).toHaveBeenCalledWith('/pedidos/1/seguimiento');
    expect(datos.estado).toBe('EN CAMINO');
    expect(datos.ubicacionRepartidor.latitud).toBe(-36.6);
  });

  it('seguimiento de un pedido ajeno: la API responde 403 y el error sube', async () => {
    const error403 = { response: { status: 403, data: { mensaje: 'No tienes permiso para ver este pedido' } } };
    api.get.mockRejectedValue(error403);

    await expect(pedidoApiService.seguimiento(99)).rejects.toBe(error403);
    expect(obtenerMensajeError(error403)).toBe('No tienes permiso para ver este pedido');
  });

  it('crear envía el punto de entrega marcado en el mapa', async () => {
    api.post.mockResolvedValue({ data: { ...pedidoApi, estado: 'PENDIENTE' } });
    const despacho = { direccion: 'Av. Libertad 123', zona: 'Zona Centro', indicaciones: '', metodoPago: 'EFECTIVO', latitud: -36.61, longitud: -72.1 };

    await pedidoApiService.crear({ carrito: [{ codigo: 'CL002', cantidad: 1 }], despacho, tipoTarifa: 'RESIDENCIAL' });

    expect(api.post.mock.calls[0][1]).toMatchObject({ latitud: -36.61, longitud: -72.1 });
  });

  it('historialCliente pide los pedidos de un usuario con ?clienteId (solo administrador)', async () => {
    api.get.mockResolvedValue({ data: [pedidoApi] });
    const lista = await pedidoApiService.historialCliente(4);
    expect(api.get).toHaveBeenCalledWith('/pedidos', { params: { clienteId: 4 } });
    expect(lista[0].codigo).toBe('PED-1001');
  });
});