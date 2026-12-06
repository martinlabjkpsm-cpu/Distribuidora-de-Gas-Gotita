import React, { useCallback, useEffect, useState } from 'react';
import { MainLayoutTemplate } from '../components/Templates/MainLayoutTemplate';
import { Boton, Etiqueta } from '../components/Atoms';
import { ComprobantePedido } from '../components/Organisms/ComprobantePedido';
import { SeguimientoPedido } from '../components/Organisms/SeguimientoPedido';
import { pedidoApiService } from '../services/pedidoApiService';
import { obtenerMensajeError } from '../services/errores';
import { useTituloPagina } from '../hooks/useTituloPagina';
import { formatearMoneda, formatearFecha } from '../utils/formato';

const CADA_10_SEGUNDOS = 10000;
const ESTADOS_ACTIVOS = ['PENDIENTE', 'EN CAMINO'];

// Página: seguimiento de los pedidos del cliente.
export const MisPedidosPage = () => {
  useTituloPagina('Mis pedidos');
  const [pedidos, setPedidos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [seleccionado, setSeleccionado] = useState(null);
  const [historial, setHistorial] = useState([]);

  // silencioso = true: actualización automática, sin mostrar "Cargando..." ni borrar la tabla
  const cargar = useCallback(async ({ silencioso = false } = {}) => {
    if (!silencioso) {
      setCargando(true);
      setError('');
    }
    try {
      const lista = await pedidoApiService.listar();
      setPedidos(lista);
      // si hay un pedido abierto, se reemplaza por su versión nueva (estado actualizado)
      setSeleccionado((actual) => (actual ? lista.find((p) => p.id === actual.id) || actual : actual));
    } catch (err) {
      if (!silencioso) setError(obtenerMensajeError(err));
    } finally {
      if (!silencioso) setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  // Actualización automática solo mientras queden pedidos en curso
  const hayActivos = pedidos.some((p) => ESTADOS_ACTIVOS.includes(p.estado));
  useEffect(() => {
    if (!hayActivos) return undefined;
    const intervalo = setInterval(() => cargar({ silencioso: true }), CADA_10_SEGUNDOS);
    return () => clearInterval(intervalo);
  }, [hayActivos, cargar]);

  // El historial se vuelve a pedir al abrir un pedido y cada vez que cambia su estado
  const idSeleccionado = seleccionado?.id;
  const estadoSeleccionado = seleccionado?.estado;
  useEffect(() => {
    if (!idSeleccionado) return undefined;
    let activo = true;
    pedidoApiService
      .historial(idSeleccionado)
      .then((h) => {
        if (activo) setHistorial(h);
      })
      .catch((err) => {
        if (activo) setError(obtenerMensajeError(err));
      });
    return () => {
      activo = false;
    };
  }, [idSeleccionado, estadoSeleccionado]);

  const verDetalle = (pedido) => {
    setHistorial([]);
    setSeleccionado(pedido);
  };

  return (
    <MainLayoutTemplate tituloHeader="Mis pedidos">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <span className="small text-muted">
          {hayActivos ? 'Los estados se actualizan solos cada 10 segundos.' : ''}
        </span>
        <Boton texto="🔄 Actualizar estados" variante="outline-secondary" tamano="sm" onClick={() => cargar()} disabled={cargando} />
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
          <div className="col-12">
            {/* key con el estado: si el pedido cambia de estado, el mapa se reinicia
                (empieza a seguir al repartidor al pasar a EN CAMINO y se detiene al ENTREGADO) */}
            <SeguimientoPedido key={`${seleccionado.id}-${seleccionado.estado}`} pedidoId={seleccionado.id} />
          </div>
        </div>
      )}
    </MainLayoutTemplate>
  );
};

export default MisPedidosPage;