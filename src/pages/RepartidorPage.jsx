import React, { useCallback, useEffect, useState } from 'react';
import { MainLayoutTemplate } from '../components/Templates/MainLayoutTemplate';
import { Boton, Etiqueta } from '../components/Atoms';
import { TarjetaResumenCaja } from '../components/Molecules';
import { PanelUbicacionRepartidor } from '../components/Organisms/PanelUbicacionRepartidor';
import { useAuth } from '../context/AuthContext';
import { pedidoApiService } from '../services/pedidoApiService';
import { obtenerMensajeError } from '../services/errores';
import { formatearMoneda } from '../utils/formato';
import { useTituloPagina } from '../hooks/useTituloPagina';

export const RepartidorPage = () => {
  useTituloPagina('Mis entregas');
  const { usuario } = useAuth();
  const esRepartidor = String(usuario?.rol).toUpperCase() === 'REPARTIDOR';

  const [misPedidos, setMisPedidos] = useState([]);
  const [rendicion, setRendicion] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [ocupado, setOcupado] = useState(null);
  const [filtroEstado, setFiltroEstado] = useState('TODOS');
  const [notificacion, setNotificacion] = useState(null);

  const avisar = (texto, tipo = 'success') => {
    setNotificacion({ texto, tipo });
    setTimeout(() => setNotificacion(null), 4000);
  };

  const cargar = useCallback(async () => {
    setCargando(true);
    try {
      const lista = await pedidoApiService.listar();
      setMisPedidos(esRepartidor ? lista : lista.filter((p) => p.repartidorRut === usuario?.rut));
      if (esRepartidor) setRendicion(await pedidoApiService.rendicion());
    } catch (err) {
      setNotificacion({ texto: obtenerMensajeError(err), tipo: 'danger' });
    } finally {
      setCargando(false);
    }
  }, [esRepartidor, usuario?.rut]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const cambiarEstado = async (pedido, nuevoEstado) => {
    setOcupado(pedido.id);
    try {
      await pedidoApiService.cambiarEstado(pedido.id, nuevoEstado);
      avisar(`Pedido ${pedido.codigo} actualizado a "${nuevoEstado}".`);
      await cargar();
    } catch (err) {
      avisar(obtenerMensajeError(err), 'danger');
    } finally {
      setOcupado(null);
    }
  };

  const pedidosFiltrados =
    filtroEstado === 'TODOS' ? misPedidos : misPedidos.filter((p) => p.estado === filtroEstado);
  const entregados = misPedidos.filter((p) => p.estado === 'ENTREGADO');
  const totalRecaudado = rendicion ? rendicion.totalARendir : entregados.reduce((acc, p) => acc + (p.total || 0), 0);

  return (
    <MainLayoutTemplate tituloHeader={`Mis entregas - ${usuario?.nombre || 'Repartidor'}`}>
      {notificacion && (
        <div className={`alert alert-${notificacion.tipo} text-center fw-bold`} role="alert">{notificacion.texto}</div>
      )}

      <div className="row row-cols-1 row-cols-sm-3 g-2 mb-3">
        <div className="col"><TarjetaResumenCaja titulo="Por entregar" monto={misPedidos.length - entregados.length} esDinero={false} /></div>
        <div className="col"><TarjetaResumenCaja titulo="Entregados" monto={entregados.length} esDinero={false} color="success" /></div>
        <div className="col"><TarjetaResumenCaja titulo="Dinero a rendir" monto={totalRecaudado} color="dark" /></div>
      </div>

      {/* Mapa: comparte su ubicación y ve los puntos de entrega (POST /ubicaciones) */}
      {esRepartidor && <PanelUbicacionRepartidor pedidos={misPedidos} />}

      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3 bg-white p-2 border rounded shadow-sm">
        <span className="fw-bold small">Hoja de ruta:</span>
        <div className="d-flex flex-wrap gap-1">
          {['TODOS', 'PENDIENTE', 'EN CAMINO', 'ENTREGADO'].map((est) => (
            <Boton texto={est} key={est} variante={filtroEstado === est ? 'dark' : 'outline-dark'} tamano="sm" onClick={() => setFiltroEstado(est)} />
          ))}
          <Boton texto="🔄" ariaLabel="Actualizar" variante="outline-secondary" tamano="sm" onClick={cargar} />
        </div>
      </div>

      {cargando ? (
        <div className="card p-4 text-center text-muted">Cargando tus pedidos...</div>
      ) : pedidosFiltrados.length === 0 ? (
        <div className="card p-4 text-center text-muted">No tienes pedidos en estado "{filtroEstado}".</div>
      ) : (
        <div className="row row-cols-1 row-cols-md-2 g-3">
          {pedidosFiltrados.map((ped) => (
            <div className="col" key={ped.id}>
              <div className="card h-100 shadow-sm">
                <div className="card-header bg-white d-flex justify-content-between align-items-center">
                  <strong className="text-danger">{ped.codigo}</strong>
                  <Etiqueta estado={ped.estado} />
                </div>
                <div className="card-body small">
                  <p className="fw-bold mb-1">{ped.clienteNombre}</p>
                  <p className="mb-1">📍 {ped.direccion}{ped.zona ? ` (${ped.zona})` : ''}</p>
                  {ped.indicaciones && <p className="text-muted fst-italic mb-1">"{ped.indicaciones}"</p>}
                  <p className="mb-1"><strong>Carga:</strong> {ped.productoResumen}</p>
                  <p className="mb-0">
                    <strong>Cobrar:</strong> <span className="text-success fw-bold">{formatearMoneda(ped.total)}</span> · {ped.metodoPago}
                  </p>
                </div>
                <div className="card-footer bg-white border-0 pb-3">
                  {ped.estado === 'PENDIENTE' && (
                    <Boton texto="Iniciar ruta (en camino)" variante="primary" anchoCompleto disabled={ocupado === ped.id} onClick={() => cambiarEstado(ped, 'EN CAMINO')} />
                  )}
                  {ped.estado === 'EN CAMINO' && (
                    <Boton texto="✓ Confirmar entrega y cobro" variante="success" anchoCompleto disabled={ocupado === ped.id} onClick={() => cambiarEstado(ped, 'ENTREGADO')} />
                  )}
                  {ped.estado === 'ENTREGADO' && <p className="text-success fw-bold text-center small mb-0">Pedido entregado</p>}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </MainLayoutTemplate>
  );
};

export default RepartidorPage;