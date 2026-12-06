// Pedidos contra la API (/api/v1/pedidos). Todas las rutas exigen sesión.
import { api } from './api';
import {
  crearPedidoRequestDto,
  asignarRepartidorRequestDto,
  cambiarEstadoRequestDto,
  estadoHaciaApi,
  pedidoDesdeApi,
  historialDesdeApi,
  ubicacionRequestDto,
  seguimientoDesdeApi,
} from '../dto/pedido.dto';
import { usuarioDesdeApi } from '../dto/usuario.dto';

export const pedidoApiService = {
  async crear({ carrito, despacho, tipoTarifa }) {
    const { data } = await api.post('/pedidos', crearPedidoRequestDto({ carrito, despacho, tipoTarifa }));
    return pedidoDesdeApi(data);
  },

  async listar(estado) {
    const params = estado ? { estado: estadoHaciaApi(estado) } : undefined;
    const { data } = await api.get('/pedidos', { params });
    return data.map(pedidoDesdeApi);
  },

  // Historial de un usuario (solo ADMINISTRADOR): GET /pedidos?clienteId=5 → 403 para otro rol
  async historialCliente(clienteId) {
    const { data } = await api.get('/pedidos', { params: { clienteId } });
    return data.map(pedidoDesdeApi);
  },

  async obtener(id) {
    const { data } = await api.get(`/pedidos/${id}`);
    return pedidoDesdeApi(data);
  },

  async historial(id) {
    const { data } = await api.get(`/pedidos/${id}/historial`);
    return data.map(historialDesdeApi);
  },

  async asignarRepartidor(id, rutRepartidor) {
    const { data } = await api.patch(`/pedidos/${id}/repartidor`, asignarRepartidorRequestDto(rutRepartidor));
    return pedidoDesdeApi(data);
  },

  async cambiarEstado(id, estado, comprobante) {
    const { data } = await api.patch(`/pedidos/${id}/estado`, cambiarEstadoRequestDto(estado, comprobante));
    return pedidoDesdeApi(data);
  },

  async eliminar(id) {
    await api.delete(`/pedidos/${id}`);
  },

  async rendicion() {
    const { data } = await api.get('/pedidos/rendicion');
    return data;
  },

  async listarRepartidores() {
    const { data } = await api.get('/usuarios/repartidores');
    return data.map(usuarioDesdeApi);
  },

  
  async enviarUbicacion(latitud, longitud) {
    const { data } = await api.post('/ubicaciones', ubicacionRequestDto(latitud, longitud));
    return data;
  },

  
  async seguimiento(id) {
    const { data } = await api.get(`/pedidos/${id}/seguimiento`);
    return seguimientoDesdeApi(data);
  },
};

export default pedidoApiService;