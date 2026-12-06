// DTOs de pedidos: arman el cuerpo que espera la API (PedidoDtos.java)

const estadosDesdeApi = {
  PENDIENTE: 'PENDIENTE',
  EN_CAMINO: 'EN CAMINO',
  ENTREGADO: 'ENTREGADO',
  CANCELADO: 'CANCELADO',
};

export const estadoDesdeApi = (estado) => estadosDesdeApi[estado] || estado;
export const estadoHaciaApi = (estado) => String(estado).trim().toUpperCase().replace(' ', '_');

export const crearPedidoRequestDto = ({ carrito, despacho, tipoTarifa }) => ({
  items: carrito.map((item) => ({ codigo: item.codigo, cantidad: Number(item.cantidad) })),
  tipoTarifa,
  direccion: despacho.direccion.trim(),
  zona: despacho.zona,
  latitud: despacho.latitud ?? null, // punto marcado en el mapa (opcional en la API)
  longitud: despacho.longitud ?? null,
  indicaciones: despacho.indicaciones ? despacho.indicaciones.trim() : null,
  metodoPago: despacho.metodoPago,
});

export const asignarRepartidorRequestDto = (rutRepartidor) => ({ rutRepartidor });

export const cambiarEstadoRequestDto = (estado, comprobante = null) => ({
  estado: estadoHaciaApi(estado),
  comprobante: comprobante ? String(comprobante).trim() : null,
});

export const pedidoDesdeApi = (p) => {
  const items = (p.detalles || []).map((d) => ({
    codigo: d.codigo,
    nombre: d.nombre,
    cantidad: d.cantidad,
    precioUnitario: d.precioUnitario,
    subtotal: d.subtotal,
  }));
  return {
    id: p.id,
    codigo: p.codigo,
    clienteRut: p.clienteRut,
    clienteNombre: p.clienteNombre,
    repartidorRut: p.repartidorRut,
    repartidorNombre: p.repartidorNombre,
    zona: p.zona,
    direccion: p.direccion,
    latitud: p.latitud ?? null,
    longitud: p.longitud ?? null,
    indicaciones: p.indicaciones,
    tipoTarifa: p.tipoTarifa,
    metodoPago: p.metodoPago,
    estado: estadoDesdeApi(p.estado),
    total: p.total,
    fecha: p.fecha,
    items,
    productoResumen: items.map((i) => `${i.cantidad}x ${i.nombre}`).join(', '),
  };
};

export const historialDesdeApi = (h) => ({ estado: estadoDesdeApi(h.estado), fechaHora: h.fechaHora });

export const ubicacionRequestDto = (latitud, longitud) => ({ latitud: Number(latitud), longitud: Number(longitud) });

export const seguimientoDesdeApi = (s) => ({
  pedidoId: s.pedidoId,
  codigo: s.codigo,
  estado: estadoDesdeApi(s.estado),
  direccion: s.direccion,
  latitudEntrega: s.latitudEntrega ?? null,
  longitudEntrega: s.longitudEntrega ?? null,
  repartidorNombre: s.repartidorNombre,
  ubicacionRepartidor: s.ubicacionRepartidor
    ? { latitud: s.ubicacionRepartidor.latitud, longitud: s.ubicacionRepartidor.longitud, fechaHora: s.ubicacionRepartidor.fechaHora }
    : null,
});