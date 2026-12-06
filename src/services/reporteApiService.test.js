// Pruebas del servicio de cobros, ítems críticos y reportes con Axios simulado (mock).
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { api } from './api';
import { reporteApiService } from './reporteApiService';
import { obtenerMensajeError } from './errores';

vi.mock('./api', () => ({
  api: { get: vi.fn() },
}));

describe('reporteApiService', () => {
  beforeEach(() => vi.clearAllMocks());

  it('listarPagos envía el período como ?desde&hasta y convierte cada cobro', async () => {
    api.get.mockResolvedValue({
      data: [{ id: 1, codigoPedido: 'PED-1001', clienteNombre: 'Cliente Ejemplo', repartidorNombre: 'Repartidor Gotita',
        metodoPago: 'EFECTIVO', monto: 32990, fechaPago: '2026-12-05T23:38:16', comprobante: null }],
    });

    const cobros = await reporteApiService.listarPagos({ desde: '2026-11-01', hasta: '2026-12-31' });

    expect(api.get).toHaveBeenCalledWith('/pagos', { params: { desde: '2026-11-01', hasta: '2026-12-31' } });
    expect(cobros[0]).toMatchObject({ codigoPedido: 'PED-1001', cliente: 'Cliente Ejemplo', monto: 32990, comprobante: '' });
  });

  it('sin fechas no envía parámetros (la API usa el día de hoy)', async () => {
    api.get.mockResolvedValue({ data: [] });
    await reporteApiService.listarPagos({ desde: '', hasta: '' });
    expect(api.get).toHaveBeenCalledWith('/pagos', { params: {} });
  });

  it('listarCriticos hace GET /productos/criticos', async () => {
    api.get.mockResolvedValue({ data: [{ id: 12, codigo: 'AC003', categoria: 'Accesorios', producto: 'Detector de gas', stockActual: 8 }] });
    const criticos = await reporteApiService.listarCriticos();
    expect(api.get).toHaveBeenCalledWith('/productos/criticos');
    expect(criticos).toHaveLength(1);
    expect(criticos[0].codigo).toBe('AC003');
  });

  it('resumen separa lo cobrado por método de pago (0 si no hubo)', async () => {
    api.get.mockResolvedValue({
      data: { desde: '2026-11-01', hasta: '2026-12-31', totalPedidos: 5,
        pedidosPorEstado: { PENDIENTE: 1, EN_CAMINO: 0, ENTREGADO: 4, CANCELADO: 0 },
        totalCobrado: 66460, cobradoPorMetodo: { EFECTIVO: 66460 },
        entregasPorRepartidor: [{ rut: '33333333-3', nombre: 'Repartidor Gotita', entregas: 4, montoCobrado: 66460 }],
        productosCriticos: 4 },
    });

    const r = await reporteApiService.resumen({ desde: '2026-11-01', hasta: '2026-12-31' });

    expect(api.get).toHaveBeenCalledWith('/reportes/resumen', { params: { desde: '2026-11-01', hasta: '2026-12-31' } });
    expect(r.efectivo).toBe(66460);
    expect(r.transferencias).toBe(0);
    expect(r.pedidosPorEstado.ENTREGADO).toBe(4);
    expect(r.entregasPorRepartidor[0].entregas).toBe(4);
  });

  it('un cliente que pide los cobros recibe 403 y el error sube con el mensaje de la API', async () => {
    api.get.mockRejectedValue({ response: { status: 403, data: { mensaje: 'No tienes permiso para esta acción' } } });
    const error = await reporteApiService.listarPagos({}).catch((e) => e);
    expect(error.response.status).toBe(403);
    expect(obtenerMensajeError(error)).toBe('No tienes permiso para esta acción');
  });
});
