// DTOs del catálogo: arman el cuerpo que espera la API (CatalogoDtos.java)

import { catalogoGasElVolcan } from '../data/catalogoGasGotita';


const imagenesLocales = Object.fromEntries(
  catalogoGasElVolcan.productosYTarifas.map((p) => [p.codigo, p.imagenSrc])
);


export const productoDesdeApi = (p) => ({
  id: p.id,
  codigo: p.codigo,
  categoria: p.categoria,
  producto: p.producto,
  descripcion: p.descripcion || '',
  unidad: p.unidad || 'Unidad',
  precioResidencial: p.precioResidencial,
  precioComercial: p.precioComercial,
  stockActual: p.stockActual,
  imagenSrc: p.imagenSrc || imagenesLocales[p.codigo] || '/img/gasGotita.png',
  destacado: Boolean(p.destacado),
});


export const productoRequestDto = (datos) => ({
  codigo: String(datos.codigo).trim().toUpperCase(),
  categoria: datos.categoria,
  nombre: String(datos.producto).trim(),
  descripcion: datos.descripcion ? String(datos.descripcion).trim() : null,
  unidad: datos.unidad || 'Unidad',
  precioResidencial: Number(datos.precioResidencial),
  precioComercial: Number(datos.precioComercial),
  stockActual: Number(datos.stockActual),
  imagenSrc: datos.imagenSrc || null,
  destacado: Boolean(datos.destacado),
});


export const categoriaDesdeApi = (c) => ({ id: c.id, nombre: c.nombre });


export const categoriaRequestDto = (nombre) => ({ nombre: String(nombre).trim() });


export const zonaDesdeApi = (z) => ({
  id: z.id,
  zona: z.nombre,
  comunas: z.cobertura,
  dias: z.diasDespacho,
  tiempo: z.tiempoEstimado,
});