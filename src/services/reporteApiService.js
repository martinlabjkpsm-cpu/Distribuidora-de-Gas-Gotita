// Cobros, ítems críticos y reportes: todo se calcula en el backend con los datos de la base.
// El token lo agrega el interceptor de api.js; los errores (401, 403) suben a la página.
import { api } from './api';
import { filtroFechasDto, pagoDesdeApi, resumenDesdeApi } from '../dto/reporte.dto';
import { productoDesdeApi } from '../dto/producto.dto';

export const reporteApiService = {
  // GET /pagos?desde&hasta → cobros registrados al confirmar la entrega (solo ADMINISTRADOR)
  async listarPagos(filtro) {
    const { data } = await api.get('/pagos', { params: filtroFechasDto(filtro) });
    return data.map(pagoDesdeApi);
  },

  // GET /productos/criticos → productos con 20 unidades o menos (ADMINISTRADOR u OPERADOR)
  async listarCriticos() {
    const { data } = await api.get('/productos/criticos');
    return data.map(productoDesdeApi);
  },

  // GET /reportes/resumen?desde&hasta → pedidos por estado, cobros y entregas por repartidor
  async resumen(filtro) {
    const { data } = await api.get('/reportes/resumen', { params: filtroFechasDto(filtro) });
    return resumenDesdeApi(data);
  },
};

export default reporteApiService;
