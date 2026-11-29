// Catálogo contra la API: productos, categorías y zonas de despacho.

import { api } from './api';
import {
  productoDesdeApi,
  productoRequestDto,
  categoriaDesdeApi,
  categoriaRequestDto,
  zonaDesdeApi,
} from '../dto/producto.dto';

export const catalogoApiService = {
 
  async listarProductos() {
    const { data } = await api.get('/productos');
    return data.map(productoDesdeApi);
  },


  async obtenerProducto(codigo) {
    const { data } = await api.get(`/productos/${encodeURIComponent(codigo)}`);
    return productoDesdeApi(data);
  },

  async crearProducto(datos) {
    const { data } = await api.post('/productos', productoRequestDto(datos));
    return productoDesdeApi(data);
  },


  async actualizarProducto(codigo, datos) {
    const { data } = await api.put(`/productos/${encodeURIComponent(codigo)}`, productoRequestDto(datos));
    return productoDesdeApi(data);
  },


  async eliminarProducto(codigo) {
    await api.delete(`/productos/${encodeURIComponent(codigo)}`);
  },


  async listarCategorias() {
    const { data } = await api.get('/categorias');
    return data.map(categoriaDesdeApi);
  },

  async crearCategoria(nombre) {
    const { data } = await api.post('/categorias', categoriaRequestDto(nombre));
    return categoriaDesdeApi(data);
  },


  async renombrarCategoria(id, nombre) {
    const { data } = await api.put(`/categorias/${id}`, categoriaRequestDto(nombre));
    return categoriaDesdeApi(data);
  },


  async eliminarCategoria(id) {
    await api.delete(`/categorias/${id}`);
  },


  async listarZonas() {
    const { data } = await api.get('/zonas');
    return data.map(zonaDesdeApi);
  },
};

export default catalogoApiService;