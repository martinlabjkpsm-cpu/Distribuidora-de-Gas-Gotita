// Pruebas del servicio de catálogo con Axios simulado (mock): no se llama a la API real.
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { api } from './api';
import { catalogoApiService } from './catalogoApiService';

vi.mock('./api', () => ({
  api: { get: vi.fn(), post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn() },
}));

const productoApi = {
  id: 2,
  codigo: 'CL002',
  categoria: 'Cilindros de Gas',
  producto: 'Cilindro GLP 11 kg',
  descripcion: 'Cilindro estándar',
  unidad: 'Unidad',
  precioResidencial: 12000,
  precioComercial: 11000,
  stockActual: 200,
  imagenSrc: null,
  destacado: true,
};

describe('catalogoApiService', () => {
  beforeEach(() => vi.clearAllMocks());

  it('listarProductos hace GET /productos y completa la imagen local', async () => {
    api.get.mockResolvedValue({ data: [productoApi] });

    const lista = await catalogoApiService.listarProductos();

    expect(api.get).toHaveBeenCalledWith('/productos');
    expect(lista).toHaveLength(1);
    expect(lista[0].producto).toBe('Cilindro GLP 11 kg');
    expect(lista[0].imagenSrc).toBe('/img/gas11kg.jpeg');
    expect(lista[0].destacado).toBe(true);
  });

  it('crearProducto envía "nombre" (no "producto") y el código en mayúsculas', async () => {
    api.post.mockResolvedValue({ data: { ...productoApi, codigo: 'AC009' } });

    await catalogoApiService.crearProducto({
      codigo: 'ac009',
      categoria: 'Accesorios',
      producto: '  Llave de paso  ',
      precioResidencial: '5000',
      precioComercial: '4500',
      stockActual: '10',
    });

    const [ruta, cuerpo] = api.post.mock.calls[0];
    expect(ruta).toBe('/productos');
    expect(cuerpo).toMatchObject({
      codigo: 'AC009',
      nombre: 'Llave de paso',
      precioResidencial: 5000,
      stockActual: 10,
      unidad: 'Unidad',
    });
    expect(cuerpo).not.toHaveProperty('producto');
  });

  it('renombrarCategoria hace PUT /categorias/{id} con { nombre }', async () => {
    api.put.mockResolvedValue({ data: { id: 3, nombre: 'Gas' } });

    const categoria = await catalogoApiService.renombrarCategoria(3, ' Gas ');

    expect(api.put).toHaveBeenCalledWith('/categorias/3', { nombre: 'Gas' });
    expect(categoria).toEqual({ id: 3, nombre: 'Gas' });
  });

  it('listarZonas convierte nombre/cobertura en zona/comunas', async () => {
    api.get.mockResolvedValue({
      data: [{ id: 1, nombre: 'Zona Centro', cobertura: 'Chillán', diasDespacho: 'Lunes a Sábado', tiempoEstimado: '1 – 3 horas' }],
    });

    const zonas = await catalogoApiService.listarZonas();

    expect(api.get).toHaveBeenCalledWith('/zonas');
    expect(zonas[0]).toMatchObject({ zona: 'Zona Centro', comunas: 'Chillán' });
  });

  it('deja subir el error de la API (409 código repetido)', async () => {
    const error409 = { response: { status: 409, data: { mensaje: 'Ya existe un producto con ese código' } } };
    api.post.mockRejectedValue(error409);

    await expect(
      catalogoApiService.crearProducto({ codigo: 'CL002', categoria: 'x', producto: 'x', precioResidencial: 1, precioComercial: 1, stockActual: 1 })
    ).rejects.toBe(error409);
  });
});