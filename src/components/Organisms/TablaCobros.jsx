import React from 'react';
import { formatearMoneda, formatearFecha } from '../../utils/formato';

// Organismo: tabla de cobros (un cobro por pedido entregado) con el total al final.
export const TablaCobros = ({ cobros = [] }) => {
  const total = cobros.reduce((acc, c) => acc + (c.monto || 0), 0);
  return (
    <div className="table-responsive bg-white border rounded shadow-sm">
      <table className="table table-hover align-middle mb-0">
        <thead className="table-light">
          <tr className="small"><th>Pedido</th><th>Cliente</th><th>Repartidor</th><th>Método</th><th>Fecha</th><th className="text-end">Monto</th></tr>
        </thead>
        <tbody>
          {cobros.length === 0 ? (
            <tr><td colSpan="6" className="text-center text-muted py-3">No hay cobros en este período.</td></tr>
          ) : (
            cobros.map((c) => (
              <tr key={c.id}>
                <td className="fw-bold small">{c.codigoPedido}</td>
                <td className="small">{c.cliente}</td>
                <td className="small">{c.repartidor}</td>
                <td className="small">{c.metodoPago}</td>
                <td className="small">{formatearFecha(c.fecha)}</td>
                <td className="small text-end">{formatearMoneda(c.monto)}</td>
              </tr>
            ))
          )}
        </tbody>
        {cobros.length > 0 && (
          <tfoot>
            <tr className="fw-bold"><td colSpan="5">Total cobrado ({cobros.length})</td><td className="text-end">{formatearMoneda(total)}</td></tr>
          </tfoot>
        )}
      </table>
    </div>
  );
};

export default TablaCobros;
