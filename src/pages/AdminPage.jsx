import React, { useCallback, useEffect, useState } from 'react';
import { MainLayoutTemplate } from '../components/Templates/MainLayoutTemplate';
import { Title, Boton, Etiqueta, Input } from '../components/Atoms';
import { TarjetaResumenCaja } from '../components/Molecules';
import { FormularioProducto } from '../components/Organisms/FormularioProducto';
import { TablaProductos } from '../components/Organisms/TablaProductos';
import { FormularioUsuario } from '../components/Organisms/FormularioUsuario';
import { TablaUsuarios } from '../components/Organisms/TablaUsuarios';
import { ComprobantePedido } from '../components/Organisms/ComprobantePedido';
import { SeccionReporteCaja } from '../components/Organisms/SeccionReporteCaja';
import { SeccionPerfil } from '../components/Organisms/SeccionPerfil';
import { FiltroFechas } from '../components/Organisms/FiltroFechas';
import { TablaCobros } from '../components/Organisms/TablaCobros';
import { useProductos } from '../context/ProductosContext';
import { usuarioApiService } from '../services/usuarioApiService';
import { obtenerMensajeError, obtenerErroresDeCampos } from '../services/errores';
import { pedidoApiService } from '../services/pedidoApiService';
import { reporteApiService } from '../services/reporteApiService';
import { formatearMoneda, formatearFecha } from '../utils/formato';
import { useTituloPagina } from '../hooks/useTituloPagina';

const pestanas = [
  { id: 'RESUMEN', texto: 'Resumen' },
  { id: 'PEDIDOS', texto: 'Pedidos' },
  { id: 'PRODUCTOS', texto: 'Productos' },
  { id: 'CRITICOS', texto: 'Stock crítico' },
  { id: 'CATEGORIAS', texto: 'Categorías' },
  { id: 'USUARIOS', texto: 'Usuarios' },
  { id: 'REPORTES', texto: 'Reportes' },
  { id: 'COBROS', texto: 'Cobros' },
  { id: 'PERFIL', texto: 'Mi perfil' },
];

const sumarTotales = (lista) => lista.reduce((acc, p) => acc + (p.total || 0), 0);

// Período por defecto de cobros y reportes: desde el día 1 del mes hasta hoy (hora local, AAAA-MM-DD).
const aTexto = (fecha) => {
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');
  return `${fecha.getFullYear()}-${mes}-${dia}`;
};
const hoy = new Date();
const periodoInicial = { desde: aTexto(new Date(hoy.getFullYear(), hoy.getMonth(), 1)), hasta: aTexto(hoy) };

// Página: panel de administración (solo rol ADMINISTRADOR).
export const AdminPage = () => {
  useTituloPagina('Panel de administración');
  const {
    productos, categorias, crear, actualizar, eliminar,
    crearCategoria, actualizarCategoria, eliminarCategoria,
  } = useProductos();

  const [pestana, setPestana] = useState('RESUMEN');
  const [usuarios, setUsuarios] = useState([]);
  const [cargandoUsuarios, setCargandoUsuarios] = useState(true);
  const [errorCargaUsuarios, setErrorCargaUsuarios] = useState('');
  const [guardandoUsuario, setGuardandoUsuario] = useState(false);
  const [erroresCamposUsuario, setErroresCamposUsuario] = useState({});
  const [pedidos, setPedidos] = useState([]); // GET /pedidos (la API devuelve todos al administrador)
  const [mensaje, setMensaje] = useState(null);


  const [productoEditar, setProductoEditar] = useState(null);
  const [errorProducto, setErrorProducto] = useState('');
  const [usuarioEditar, setUsuarioEditar] = useState(null);
  const [errorUsuario, setErrorUsuario] = useState('');
  const [filtroRol, setFiltroRol] = useState('TODOS');
  const [pedidoVer, setPedidoVer] = useState(null);
  const [filtroCliente, setFiltroCliente] = useState('TODOS');
  const [nuevaCategoria, setNuevaCategoria] = useState('');
  const [categoriaEditar, setCategoriaEditar] = useState(null);
  const [nombreCategoria, setNombreCategoria] = useState('');
  const [porEliminar, setPorEliminar] = useState(null); // confirmación sin window.confirm

  // Datos calculados en el backend (no en el navegador)
  const [criticos, setCriticos] = useState([]);       // GET /productos/criticos
  const [cobros, setCobros] = useState([]);           // GET /pagos
  const [resumen, setResumen] = useState(null);       // GET /reportes/resumen
  const [historial, setHistorial] = useState([]);     // GET /pedidos?clienteId=
  const [cargandoReporte, setCargandoReporte] = useState(false);
  const [errorReporte, setErrorReporte] = useState('');

  const avisar = (texto, tipo = 'success') => {
    setMensaje({ texto, tipo });
    setTimeout(() => setMensaje(null), 4000);
  };

  const cambiarPestana = (id) => {
    setPestana(id);
    setPorEliminar(null);
    setErrorReporte('');
    cargarPedidos();
    if (id === 'CRITICOS' || id === 'RESUMEN') cargarCriticos();
    if (id === 'COBROS') cargarCobros(periodoInicial);
    if (id === 'REPORTES') cargarResumen(periodoInicial);
  };

  const cargarCriticos = useCallback(async () => {
    try {
      setCriticos(await reporteApiService.listarCriticos());
    } catch (error) {
      setErrorReporte(obtenerMensajeError(error));
    }
  }, []);

  useEffect(() => {
    cargarCriticos();
  }, [cargarCriticos]);

  const cargarCobros = async (filtro) => {
    setCargandoReporte(true);
    setErrorReporte('');
    try {
      setCobros(await reporteApiService.listarPagos(filtro));
    } catch (error) {
      setErrorReporte(obtenerMensajeError(error));
    } finally {
      setCargandoReporte(false);
    }
  };

  const cargarResumen = async (filtro) => {
    setCargandoReporte(true);
    setErrorReporte('');
    try {
      setResumen(await reporteApiService.resumen(filtro));
    } catch (error) {
      setErrorReporte(obtenerMensajeError(error));
    } finally {
      setCargandoReporte(false);
    }
  };

  // Historial de un cliente: lo pide a la API con su id (GET /pedidos?clienteId=)
  useEffect(() => {
    if (filtroCliente === 'TODOS') return;
    pedidoApiService.historialCliente(filtroCliente)
      .then(setHistorial)
      .catch((error) => setMensaje({ texto: obtenerMensajeError(error), tipo: 'danger' }));
  }, [filtroCliente]);


  const cargarPedidos = useCallback(async () => {
    try {
      setPedidos(await pedidoApiService.listar());
    } catch (error) {
      setMensaje({ texto: obtenerMensajeError(error), tipo: 'danger' });
    }
  }, []);

  useEffect(() => {
    cargarPedidos();
  }, [cargarPedidos]);


  const guardarProducto = async (datos) => {
    try {
      if (productoEditar) {
        await actualizar(productoEditar.codigo, datos);
        avisar(`Producto ${productoEditar.codigo} actualizado.`);
        setProductoEditar(null);
      } else {
        await crear(datos);
        avisar(`Producto ${datos.codigo.toUpperCase()} creado.`);
      }
      setErrorProducto('');
    } catch (error) {
      setErrorProducto(obtenerMensajeError(error)); // ej: 409 código repetido, 400 datos inválidos
    }
  };


  const cargarUsuarios = useCallback(async () => {
    setCargandoUsuarios(true);
    setErrorCargaUsuarios('');
    try {
      setUsuarios(await usuarioApiService.listar());
    } catch (error) {
      setErrorCargaUsuarios(obtenerMensajeError(error));
    } finally {
      setCargandoUsuarios(false);
    }
  }, []);

  useEffect(() => {
    cargarUsuarios();
  }, [cargarUsuarios]);

  const guardarUsuario = async (datos) => {
    setGuardandoUsuario(true);
    setErrorUsuario('');
    setErroresCamposUsuario({});
    try {
      if (usuarioEditar) {
        await usuarioApiService.actualizar(usuarioEditar.id, datos);
        if (datos.rol !== usuarioEditar.rol) {
          await usuarioApiService.cambiarRol(usuarioEditar.id, datos.rol);
        }
        avisar(`Usuario ${datos.nombre} actualizado.`);
        setUsuarioEditar(null);
      } else {
        const creado = await usuarioApiService.crear(datos);
        avisar(`Usuario ${creado.nombre} creado como ${creado.rol}.`);
      }
      await cargarUsuarios();
      return true;
    } catch (error) {
      setErrorUsuario(obtenerMensajeError(error));
      setErroresCamposUsuario(obtenerErroresDeCampos(error));
      if (usuarioEditar) await cargarUsuarios(); 
      return false;
    } finally {
      setGuardandoUsuario(false);
    }
  };


  const cambiarActivoUsuario = async (u) => {
    setGuardandoUsuario(true);
    try {
      const actualizado = await usuarioApiService.cambiarActivo(u.id, u.activo === false);
      setUsuarios((lista) => lista.map((x) => (x.id === actualizado.id ? actualizado : x)));
      avisar(`Cuenta de ${actualizado.nombre} ${actualizado.activo ? 'activada' : 'desactivada'}.`);
    } catch (error) {
      avisar(obtenerMensajeError(error), 'danger');
    } finally {
      setGuardandoUsuario(false);
    }
  };

 
  const guardarCategoria = async (e) => {
    e.preventDefault();
    try {
      if (categoriaEditar) {
        await actualizarCategoria(categoriaEditar, nombreCategoria);
        avisar(`Categoría renombrada a ${nombreCategoria}.`);
        setCategoriaEditar(null);
      } else {
        await crearCategoria(nuevaCategoria);
        avisar(`Categoría ${nuevaCategoria} creada.`);
        setNuevaCategoria('');
      }
    } catch (error) {
      avisar(obtenerMensajeError(error), 'danger');
    }
  };

 
  const confirmarEliminacion = async () => {
    try {
      if (porEliminar.tipo === 'producto') await eliminar(porEliminar.id); 
      if (porEliminar.tipo === 'categoria') await eliminarCategoria(porEliminar.id); 
      if (porEliminar.tipo === 'usuario') {
       await usuarioApiService.eliminar(porEliminar.id);
        await cargarUsuarios();
        avisar(`${porEliminar.texto} eliminado (cuenta desactivada).`);
      } else {
        avisar(`${porEliminar.texto} eliminado.`);
      }
    } catch (error) {
      avisar(obtenerMensajeError(error), 'danger');
    }
    setPorEliminar(null);
  };

  // ---------- Datos calculados ----------
  const entregados = pedidos.filter((p) => p.estado === 'ENTREGADO');
  const clientes = usuarios.filter((u) => u.rol === 'CLIENTE');
  const pedidosFiltrados = filtroCliente === 'TODOS' ? pedidos : historial;
  const usuariosFiltrados = filtroRol === 'TODOS' ? usuarios : usuarios.filter((u) => u.rol === filtroRol);

  return (
    <MainLayoutTemplate tituloHeader="Panel de administración">
      {mensaje && <div className={`alert alert-${mensaje.tipo}`} role="alert">{mensaje.texto}</div>}

      {porEliminar && (
        <div className="alert alert-warning d-flex flex-wrap justify-content-between align-items-center gap-2" role="alert">
          <span>
            ¿Seguro que quieres eliminar <strong>{porEliminar.texto}</strong>?
            {porEliminar.tipo === 'usuario' && ' La cuenta quedará desactivada y se conservan sus pedidos.'}
          </span>
          <div className="d-flex gap-2">
            <Boton texto="Sí, eliminar" variante="danger" tamano="sm" onClick={confirmarEliminacion} />
            <Boton texto="Cancelar" variante="outline-secondary" tamano="sm" onClick={() => setPorEliminar(null)} />
          </div>
        </div>
      )}

      {errorReporte && <div className="alert alert-danger" role="alert">{errorReporte}</div>}

      {/* Pestañas: en celular se ordenan en varias filas (flex-wrap) */}
      <div className="d-flex flex-wrap gap-2 mb-4">
        {pestanas.map((p) => (
          <Boton
            key={p.id}
            texto={p.texto}
            variante={pestana === p.id ? 'danger' : 'outline-danger'}
            onClick={() => cambiarPestana(p.id)}
          />
        ))}
      </div>

      {pestana === 'RESUMEN' && (
        <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-4 g-3">
          <div className="col"><TarjetaResumenCaja titulo="Pedidos totales" monto={pedidos.length} esDinero={false} /></div>
          <div className="col"><TarjetaResumenCaja titulo="Pendientes" monto={pedidos.filter((p) => p.estado === 'PENDIENTE').length} esDinero={false} color="warning" /></div>
          <div className="col"><TarjetaResumenCaja titulo="Productos en catálogo" monto={productos.length} esDinero={false} color="dark" /></div>
          <div className="col"><TarjetaResumenCaja titulo="Usuarios" monto={usuarios.length} esDinero={false} color="info" /></div>
          <div className="col"><TarjetaResumenCaja titulo="Productos con stock crítico" monto={criticos.length} esDinero={false} color="danger" /></div>
          <div className="col"><TarjetaResumenCaja titulo="Total vendido" monto={sumarTotales(entregados)} color="success" /></div>
        </div>
      )}

      {pestana === 'PEDIDOS' && (
        <div className="row g-4">
          <div className="col-12 col-xl-7">
            <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
              <label htmlFor="filtro-cliente" className="small fw-bold">Historial de:</label>
              <select id="filtro-cliente" className="form-select form-select-sm w-auto" value={filtroCliente}
                onChange={(e) => setFiltroCliente(e.target.value)}>
                <option value="TODOS">Todos los clientes</option>
                {clientes.map((c) => <option key={c.id} value={String(c.id)}>{c.nombre}</option>)}
              </select>
            </div>
            <div className="table-responsive bg-white border rounded shadow-sm">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light">
                  <tr className="small"><th>Pedido</th><th>Cliente</th><th>Fecha</th><th>Total</th><th>Estado</th><th></th></tr>
                </thead>
                <tbody>
                  {pedidosFiltrados.length === 0 ? (
                    <tr><td colSpan="6" className="text-center text-muted py-3">No hay pedidos.</td></tr>
                  ) : (
                    pedidosFiltrados.map((p) => (
                      <tr key={p.id}>
                        <td className="fw-bold small">{p.codigo}</td>
                        <td className="small">{p.clienteNombre}</td>
                        <td className="small">{formatearFecha(p.fecha)}</td>
                        <td className="small">{formatearMoneda(p.total)}</td>
                        <td><Etiqueta estado={p.estado} /></td>
                        <td><Boton texto="Comprobante" variante="outline-danger" tamano="sm" onClick={() => setPedidoVer(p)} /></td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
          <div className="col-12 col-xl-5">
            {pedidoVer ? <ComprobantePedido pedido={pedidoVer} /> : <p className="text-muted">Elige un pedido para ver su comprobante.</p>}
          </div>
        </div>
      )}

      {pestana === 'PRODUCTOS' && (
        <div className="row g-4">
          <div className="col-12 col-lg-5">
            <div className="card p-3 shadow-sm">
              <FormularioProducto
                key={productoEditar?.codigo || 'nuevo'}
                productoEditar={productoEditar}
                categorias={categorias}
                errorGeneral={errorProducto}
                onEnviar={guardarProducto}
                onCancelar={() => setProductoEditar(null)}
              />
            </div>
          </div>
          <div className="col-12 col-lg-7">
            <div className="card p-3 shadow-sm">
              <Title level={3} className="fs-5 fw-bold mb-3">Catálogo ({productos.length})</Title>
              <TablaProductos
                productos={productos}
                onEditar={(p) => { setProductoEditar(p); setErrorProducto(''); }}
                onEliminar={(p) => setPorEliminar({ tipo: 'producto', id: p.codigo, texto: p.producto })}
              />
            </div>
          </div>
        </div>
      )}

      {pestana === 'CRITICOS' && (
        <div className="card p-3 shadow-sm">
          <Title level={3} className="fs-5 fw-bold">Productos con stock crítico (20 o menos)</Title>
          <TablaProductos
            productos={criticos}
            onEditar={(p) => { setProductoEditar(p); setPestana('PRODUCTOS'); }}
          />
        </div>
      )}

      {pestana === 'CATEGORIAS' && (
        <div className="row g-4">
          <div className="col-12 col-md-5">
            <form className="card p-3 shadow-sm" onSubmit={guardarCategoria}>
              <Title level={3} className="fs-5 fw-bold mb-3">
                {categoriaEditar ? `Renombrar "${categoriaEditar}"` : 'Nueva categoría'}
              </Title>
              <Input
                id="categoria-nombre"
                value={categoriaEditar ? nombreCategoria : nuevaCategoria}
                onChange={(e) => (categoriaEditar ? setNombreCategoria(e.target.value) : setNuevaCategoria(e.target.value))}
                placeholder="Nombre de la categoría"
              />
              <div className="d-flex gap-2 mt-3">
                <Boton texto={categoriaEditar ? 'Guardar' : 'Crear'} type="submit" variante="primary" />
                {categoriaEditar && <Boton texto="Cancelar" variante="outline-secondary" onClick={() => setCategoriaEditar(null)} />}
              </div>
            </form>
          </div>
          <div className="col-12 col-md-7">
            <ul className="list-group shadow-sm">
              {categorias.map((cat) => (
                <li key={cat} className="list-group-item d-flex flex-wrap justify-content-between align-items-center gap-2">
                  <span>{cat} <small className="text-muted">({productos.filter((p) => p.categoria === cat).length} productos)</small></span>
                  <div className="d-flex gap-1">
                    <Boton texto="Editar" variante="outline-primary" tamano="sm" onClick={() => { setCategoriaEditar(cat); setNombreCategoria(cat); }} />
                    <Boton texto="Eliminar" variante="outline-danger" tamano="sm" onClick={() => setPorEliminar({ tipo: 'categoria', id: cat, texto: cat })} />
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {pestana === 'USUARIOS' && (
        <div className="row g-4">
          <div className="col-12 col-lg-4">
            <div className="card p-3 shadow-sm">
              <FormularioUsuario
                key={usuarioEditar?.id || 'nuevo'}
                usuarioEditar={usuarioEditar}
                errorGeneral={errorUsuario}
                erroresCampos={erroresCamposUsuario}
                cargando={guardandoUsuario}
                onEnviar={guardarUsuario}
                onCancelar={() => { setUsuarioEditar(null); setErrorUsuario(''); setErroresCamposUsuario({}); }}
              />
            </div>
          </div>
          <div className="col-12 col-lg-8">
            <div className="card p-3 shadow-sm">
              <div className="d-flex flex-wrap gap-1 mb-3">
                {['TODOS', 'ADMINISTRADOR', 'OPERADOR', 'REPARTIDOR', 'CLIENTE'].map((r) => (
                  <Boton texto={r} key={r} variante={filtroRol === r ? 'dark' : 'outline-dark'} tamano="sm" onClick={() => setFiltroRol(r)} />
                ))}
              </div>
              {cargandoUsuarios ? (
                <div className="text-center py-4">
                  <div className="spinner-border text-danger" role="status">
                    <span className="visually-hidden">Cargando usuarios...</span>
                  </div>
                  <p className="text-muted small mt-2 mb-0">Cargando usuarios desde la API...</p>
                </div>
              ) : errorCargaUsuarios ? (
                <div className="alert alert-danger d-flex flex-wrap justify-content-between align-items-center gap-2" role="alert">
                  <span>{errorCargaUsuarios}</span>
                  <Boton texto="Reintentar" variante="outline-danger" tamano="sm" onClick={cargarUsuarios} />
                </div>
              ) : (
                <TablaUsuarios
                  usuarios={usuariosFiltrados}
                  ocupado={guardandoUsuario}
                  onEditar={(u) => { setUsuarioEditar(u); setErrorUsuario(''); setErroresCamposUsuario({}); }}
                  onCambiarActivo={cambiarActivoUsuario}
                  onEliminar={(u) => setPorEliminar({ tipo: 'usuario', id: u.id, texto: u.nombre })}
                  onVerHistorial={(u) => { setFiltroCliente(String(u.id)); cambiarPestana('PEDIDOS'); }}
                />
              )}
            </div>
          </div>
        </div>
      )}

      {pestana === 'REPORTES' && (
        <>
          <FiltroFechas valorInicial={periodoInicial} onConsultar={cargarResumen} cargando={cargandoReporte} />
          {!resumen ? (
            <p className="text-muted">{cargandoReporte ? 'Cargando reporte...' : 'Elige un período y presiona Consultar.'}</p>
          ) : (
            <>
              <p className="small text-muted mb-3">
                Período {resumen.desde} a {resumen.hasta}: {resumen.totalPedidos} pedidos. Datos calculados en el servidor.
              </p>
              <div className="row row-cols-2 row-cols-lg-4 g-3 mb-4">
                {Object.entries(resumen.pedidosPorEstado).map(([estado, cantidad]) => (
                  <div className="col" key={estado}>
                    <TarjetaResumenCaja titulo={estado.replace('_', ' ')} monto={cantidad} esDinero={false} color="dark" />
                  </div>
                ))}
              </div>
              <SeccionReporteCaja
                reporte={{
                  totalVentas: resumen.totalCobrado,
                  efectivo: resumen.efectivo,
                  transferencias: resumen.transferencias,
                  debito: resumen.debito,
                }}
              />
              <Title level={3} className="fs-5 fw-bold mb-3">Entregas por repartidor</Title>
              <div className="table-responsive bg-white border rounded shadow-sm mb-3">
                <table className="table align-middle mb-0">
                  <thead className="table-light">
                    <tr className="small"><th>Repartidor</th><th>Entregas</th><th>Total cobrado</th></tr>
                  </thead>
                  <tbody>
                    {resumen.entregasPorRepartidor.length === 0 ? (
                      <tr><td colSpan="3" className="text-center text-muted py-3">Sin entregas en este período.</td></tr>
                    ) : (
                      resumen.entregasPorRepartidor.map((rep) => (
                        <tr key={rep.rut}>
                          <td><strong className="d-block small">{rep.nombre}</strong><small className="text-muted">{rep.rut}</small></td>
                          <td>{rep.entregas}</td>
                          <td>{formatearMoneda(rep.montoCobrado)}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
              <p className="small mb-0">Productos con stock crítico hoy: <strong>{resumen.productosCriticos}</strong></p>
            </>
          )}
        </>
      )}

      {pestana === 'COBROS' && (
        <>
          <Title level={3} className="fs-5 fw-bold mb-3">Registro de cobros</Title>
          <p className="small text-muted">Cada cobro se guarda cuando el repartidor confirma la entrega (pago en efectivo al recibir).</p>
          <FiltroFechas valorInicial={periodoInicial} onConsultar={cargarCobros} cargando={cargandoReporte} />
          <TablaCobros cobros={cobros} />
        </>
      )}

      {pestana === 'PERFIL' && <SeccionPerfil />}
    </MainLayoutTemplate>
  );
};

export default AdminPage;