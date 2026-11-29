import React, { useCallback, useEffect, useState } from 'react';
import { MainLayoutTemplate } from '../components/Templates/MainLayoutTemplate';
import { Boton, Etiqueta } from '../components/Atoms';
import { ComprobantePedido } from '../components/Organisms/ComprobantePedido';
import { pedidoApiService } from '../services/pedidoApiService';
import { obtenerMensajeError } from '../services/errores';
import { useTituloPagina } from '../hooks/useTituloPagina';
import { formatearMoneda, formatearFecha } from '../utils/formato';

// Página: seguimiento de los pedidos del cliente.

export const MisPedidosPage = () => {
  useTituloPagina('Mis pedidos');
  const [pedidos, setPedidos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [seleccionado, setSeleccionado] = useState(null);
  const [historial, setHistorial] = useState([]);

  const cargar = useCallback(async () => {
    setCargando(true);
    setError('');
    try {
      setPedidos(await pedidoApiService.listar());
    } catch (err) {
      setError(obtenerMensajeError(err));
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  
  const verDetalle = async (pedido) => {
    setSeleccionado(pedido);
    setHistorial([]);
    try {
      setHistorial(await pedidoApiService.historial(pedido.id));
    } catch (err) {
      setError(obtenerMensajeError(err));
    }
  };

  return (
    <MainLayoutTemplate tituloHeader="Mis pedidos">
      <div className="d-flex justify-content-end mb-3">
        <Boton texto="🔄 Actualizar estados" variante="outline-secondary" tamano="sm" onClick={cargar} disabled={cargando} />
      </div>

      {error && <div className="alert alert-danger" role="alert">{error}</div>}

      {cargando ? (
        <p className="text-muted">Cargando pedidos...</p>
      ) : pedidos.length === 0 ? (
        <div className="alert alert-info">Todavía no tienes pedidos.</div>
      ) : (
        <div className="table-responsive bg-white border rounded shadow-sm mb-4">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>Pedido</th>
                <th>Fecha</th>
                <th>Total</th>
                <th>Estado</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {pedidos.map((p) => (
                <tr key={p.id}>
                  <td className="fw-bold">{p.codigo}</td>
                  <td className="small">{formatearFecha(p.fecha)}</td>
                  <td>{formatearMoneda(p.total)}</td>
                  <td><Etiqueta estado={p.estado} /></td>
                  <td>
                    <Boton texto="Ver detalle" variante="outline-danger" tamano="sm" onClick={() => verDetalle(p)} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {seleccionado && (
        <div className="row g-3">
          <div className="col-12 col-lg-8">
            <ComprobantePedido pedido={seleccionado} />
          </div>
          <div className="col-12 col-lg-4">
            <div className="card shadow-sm p-3">
              <strong className="small mb-2">Seguimiento</strong>
              <ul className="list-unstyled small mb-0">
                {historial.map((h) => (
                  <li key={`${h.estado}-${h.fechaHora}`} className="d-flex justify-content-between gap-2 mb-1">
                    <Etiqueta estado={h.estado} />
                    <span className="text-muted">{formatearFecha(h.fechaHora)}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </MainLayoutTemplate>
  );
};

export default MisPedidosPage;