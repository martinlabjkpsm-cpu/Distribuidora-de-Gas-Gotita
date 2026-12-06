// DTOs de cobros y reportes: convierten la respuesta de la API (ReporteDtos.java)
// al objeto que usan las tablas y tarjetas del panel de administración.

// Filtro de fechas → parámetros ?desde=AAAA-MM-DD&hasta=AAAA-MM-DD (vacío = la API usa el día de hoy)
export const filtroFechasDto = ({ desde, hasta } = {}) => {
  const params = {};
  if (desde) params.desde = desde;
  if (hasta) params.hasta = hasta;
  return params;
};

// PagoResponse → fila de la tabla de cobros
export const pagoDesdeApi = (p) => ({
  id: p.id,
  codigoPedido: p.codigoPedido,
  cliente: p.clienteNombre,
  repartidor: p.repartidorNombre || '—',
  metodoPago: p.metodoPago,
  monto: p.monto,
  fecha: p.fechaPago,
  comprobante: p.comprobante || '',
});

// ResumenResponse → datos para las tarjetas y la tabla por repartidor
export const resumenDesdeApi = (r) => ({
  desde: r.desde,
  hasta: r.hasta,
  totalPedidos: r.totalPedidos,
  pedidosPorEstado: r.pedidosPorEstado || {},
  totalCobrado: r.totalCobrado,
  efectivo: r.cobradoPorMetodo?.EFECTIVO || 0,
  transferencias: r.cobradoPorMetodo?.TRANSFERENCIA || 0,
  debito: r.cobradoPorMetodo?.DEBITO || 0,
  entregasPorRepartidor: r.entregasPorRepartidor || [],
  productosCriticos: r.productosCriticos,
});
