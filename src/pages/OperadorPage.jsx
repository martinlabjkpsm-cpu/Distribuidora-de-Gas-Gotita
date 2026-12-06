import React, { useCallback, useEffect, useState } from 'react';
import { MainLayoutTemplate } from '../components/Templates/MainLayoutTemplate';
import { Title, Boton, Etiqueta } from '../components/Atoms';
import { TarjetaResumenCaja } from '../components/Molecules';
import { MapaPedidos } from '../components/Organisms/MapaPedidos';
import { pedidoApiService } from '../services/pedidoApiService';
import { obtenerMensajeError } from '../services/errores';
import { formatearMoneda } from '../utils/formato';
import { useTituloPagina } from '../hooks/useTituloPagina';

const estadosFiltro = [
  { valor: 'TODOS', texto: 'Todos', color: 'dark' },
  { valor: 'PENDIENTE', texto: 'Pendientes', color: 'warning' },
  { valor: 'EN CAMINO', texto: 'En camino', color: 'info' },
  { valor: 'ENTREGADO', texto: 'Entregados', color: 'success' },
];

export const OperadorPage = () => {
  useTituloPagina('Central de despacho');

  const [pedidos, setPedidos] = useState([]);
  const [repartidores, setRepartidores] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [ocupado, setOcupado] = useState(null); // id del pedido que se está guardando
  const [seleccionados, setSeleccionados] = useState({});
  const [filtroEstado, setFiltroEstado] = useState('TODOS');
  const [soloHoy, setSoloHoy] = useState(true); // por defecto, los pedidos del día
  const [mensaje, setMensaje] = useState(null);

  const mostrarMensaje = (texto, tipo = 'success') => {
    setMensaje({ texto, tipo });
    setTimeout(() => setMensaje(null), 5000);
  };

  const cargar = useCallback(async () => {
    setCargando(true);
    try {
      const [listaPedidos, listaRepartidores] = await Promise.all([
        pedidoApiService.listar(),
        pedidoApiService.listarRepartidores(),
      ]);
      setPedidos(listaPedidos);
      setRepartidores(listaRepartidores);
    } catch (err) {
      setMensaje({ texto: obtenerMensajeError(err), tipo: 'danger' });
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const reemplazar = (actualizado) =>
    setPedidos((lista) => lista.map((p) => (p.id === actualizado.id ? actualizado : p)));

  const asignar = async (pedido) => {
    const rut = seleccionados[pedido.id];
    if (!rut) {
      mostrarMensaje('Selecciona un repartidor antes de presionar Asignar.', 'warning');
      return;
    }
    setOcupado(pedido.id);
    try {
      const actualizado = await pedidoApiService.asignarRepartidor(pedido.id, rut);
      reemplazar(actualizado);
      mostrarMensaje(`Pedido ${pedido.codigo} asignado a ${actualizado.repartidorNombre}.`);
    } catch (err) {
      mostrarMensaje(obtenerMensajeError(err), 'danger');
    } finally {
      setOcupado(null);
    }
  };

  const cambiarEstado = async (pedido, estado) => {
    setOcupado(pedido.id);
    try {
      const actualizado = await pedidoApiService.cambiarEstado(pedido.id, estado);
      reemplazar(actualizado);
      mostrarMensaje(`Pedido ${pedido.codigo} ahora está ${actualizado.estado}.`);
    } catch (err) {
      mostrarMensaje(obtenerMensajeError(err), 'danger');
    } finally {
      setOcupado(null);
    }
  };

  const hoy = new Date().toLocaleDateString('sv-SE'); // formato AAAA-MM-DD en hora local
  const delDia = soloHoy ? pedidos.filter((p) => String(p.fecha).slice(0, 10) === hoy) : pedidos;
  const pedidosFiltrados =
    filtroEstado === 'TODOS' ? delDia : delDia.filter((p) => p.estado === filtroEstado);
  const contar = (estado) => pedidos.filter((p) => p.estado === estado).length;

  return (
    <MainLayoutTemplate tituloHeader="Central de despacho">
      {mensaje && (
        <div className={`alert alert-${mensaje.tipo} text-center fw-bold`} role="alert">
          {mensaje.texto}
        </div>
      )}

      <div className="row row-cols-2 row-cols-md-4 g-3 mb-4">
        <div className="col"><TarjetaResumenCaja titulo="Total pedidos" monto={pedidos.length} esDinero={false} color="dark" /></div>
        <div className="col"><TarjetaResumenCaja titulo="Pendientes" monto={contar('PENDIENTE')} esDinero={false} color="warning" /></div>
        <div className="col"><TarjetaResumenCaja titulo="En camino" monto={contar('EN CAMINO')} esDinero={false} color="info" /></div>
        <div className="col"><TarjetaResumenCaja titulo="Entregados" monto={contar('ENTREGADO')} esDinero={false} color="success" /></div>
      </div>

      <div className="form-check form-switch mb-3">
        <input className="form-check-input" type="checkbox" role="switch" id="solo-hoy"
          checked={soloHoy} onChange={(e) => setSoloHoy(e.target.checked)} />
        <label className="form-check-label small fw-bold" htmlFor="solo-hoy">
          Solo pedidos de hoy ({delDia.length})
        </label>
      </div>

      {/* Mapa con los pedidos filtrados, un color por estado */}
      <MapaPedidos pedidos={pedidosFiltrados} />

      <div className="card shadow-sm border bg-white p-3">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3 pb-3 border-bottom">
          <Title level={2} className="fs-5 fw-bold m-0">Gestión de despachos</Title>
          <div className="d-flex flex-wrap align-items-center gap-2">
            {estadosFiltro.map((f) => (
              <Boton
                texto={f.texto}
                key={f.valor}
                variante={filtroEstado === f.valor ? f.color : `outline-${f.color}`}
                tamano="sm"
                onClick={() => setFiltroEstado(f.valor)}
              />
            ))}
            <Boton texto="🔄" ariaLabel="Actualizar" variante="outline-secondary" tamano="sm" onClick={cargar} />
          </div>
        </div>

        {cargando ? (
          <p className="text-center text-muted py-4 mb-0">Cargando pedidos...</p>
        ) : pedidosFiltrados.length === 0 ? (
          <p className="text-center text-muted py-4 mb-0">No hay pedidos con el filtro seleccionado.</p>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr className="small">
                  <th>Pedido</th>
                  <th>Cliente / dirección</th>
                  <th>Detalle</th>
                  <th>Total</th>
                  <th>Estado</th>
                  <th>Repartidor</th>
                  <th className="col-asignar">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {pedidosFiltrados.map((pedido) => (
                  <tr key={pedido.id}>
                    <td className="fw-bold text-danger">{pedido.codigo}</td>
                    <td>
                      <strong className="d-block small">{pedido.clienteNombre}</strong>
                      <small className="text-muted">{pedido.direccion}{pedido.zona ? ` · ${pedido.zona}` : ''}</small>
                    </td>
                    <td className="small">{pedido.productoResumen}</td>
                    <td className="fw-bold text-success small">{formatearMoneda(pedido.total)}</td>
                    <td><Etiqueta estado={pedido.estado} /></td>
                    <td className="small fw-bold">{pedido.repartidorNombre || 'Sin asignar'}</td>
                    <td>
                      {pedido.estado === 'PENDIENTE' ? (
                        <div className="d-flex flex-column gap-2">
                          <div className="d-flex align-items-center gap-2">
                            <select
                              className="form-select form-select-sm"
                              aria-label={`Repartidor para ${pedido.codigo}`}
                              value={seleccionados[pedido.id] ?? pedido.repartidorRut ?? ''}
                              onChange={(e) => setSeleccionados({ ...seleccionados, [pedido.id]: e.target.value })}
                            >
                              <option value="">-- Seleccionar --</option>
                              {repartidores.map((r) => (
                                <option key={r.rut} value={r.rut}>{r.nombre}</option>
                              ))}
                            </select>
                            <Boton texto="Asignar" variante="danger" tamano="sm" disabled={ocupado === pedido.id} onClick={() => asignar(pedido)} />
                          </div>
                          <Boton
                            texto="Despachar (EN CAMINO)"
                            variante="outline-primary"
                            tamano="sm"
                            disabled={ocupado === pedido.id}
                            onClick={() => cambiarEstado(pedido, 'EN CAMINO')}
                          />
                        </div>
                      ) : (
                        <span className="small text-muted">
                          {pedido.estado === 'EN CAMINO' ? 'En ruta con el repartidor' : 'Pedido cerrado'}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </MainLayoutTemplate>
  );
};

export default OperadorPage;