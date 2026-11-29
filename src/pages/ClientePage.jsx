import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MainLayoutTemplate } from '../components/Templates/MainLayoutTemplate';
import { Boton } from '../components/Atoms';
import { CatalogoGas } from '../components/Organisms/CatalogoGas';
import { CarritoCompras } from '../components/Organisms/CarritoCompras';
import { FormularioPedido } from '../components/Organisms/FormularioPedido';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useProductos } from '../context/ProductosContext';
import { pedidoApiService } from '../services/pedidoApiService';
import { catalogoApiService } from '../services/catalogoApiService';
import { obtenerMensajeError } from '../services/errores';
import { useTituloPagina } from '../hooks/useTituloPagina';

// Página: portal del cliente = catálogo + carrito + confirmación del pedido (checkout).

export const ClientePage = () => {
  useTituloPagina('Portal cliente');
  const navigate = useNavigate();
  const { usuario } = useAuth();
  const { productos, categorias, cargando, error, recargar } = useProductos();
  const { carrito, agregarAlCarrito, disminuirCantidad, eliminarDelCarrito, limpiarCarrito } = useCart();

  const [tipoTarifa, setTipoTarifa] = useState('RESIDENCIAL');
  const [categoria, setCategoria] = useState('TODAS');
  const [zonas, setZonas] = useState([]);
  const [enviando, setEnviando] = useState(false);
  const [errorPedido, setErrorPedido] = useState('');

  // GET /zonas
  useEffect(() => {
    catalogoApiService
      .listarZonas()
      .then(setZonas)
      .catch((err) => setErrorPedido(obtenerMensajeError(err)));
  }, []);

  const productosVisibles =
    categoria === 'TODAS' ? productos : productos.filter((p) => p.categoria === categoria);

  // Se llama solo cuando FormularioPedido validó todos los campos.
  const confirmarPedido = async (datosDespacho) => {
    setEnviando(true);
    setErrorPedido('');
    try {
      const nuevoPedido = await pedidoApiService.crear({ carrito, despacho: datosDespacho, tipoTarifa });
      limpiarCarrito();
      await recargar(); 
      navigate(`/pedido/${nuevoPedido.id}`); 
    } catch (err) {
      // 409 sin stock, 400 datos inválidos, 404 producto o zona: el carrito se conserva
      setErrorPedido(obtenerMensajeError(err));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <MainLayoutTemplate tituloHeader="Portal cliente">
      <div className="row g-4">
        <div className="col-12 col-lg-8">
          <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
            <span className="small fw-bold">Categoría:</span>
            {['TODAS', ...categorias].map((cat) => (
              <Boton
                texto={cat === 'TODAS' ? 'Todas' : cat}
                key={cat}
                variante={categoria === cat ? 'dark' : 'outline-dark'}
                tamano="sm"
                onClick={() => setCategoria(cat)}
              />
            ))}
          </div>

          {cargando && <p className="text-muted">Cargando productos...</p>}
          {error && <div className="alert alert-danger" role="alert">{error}</div>}

          <CatalogoGas
            productos={productosVisibles}
            tipoTarifa={tipoTarifa}
            onAgregar={agregarAlCarrito}
            onVerDetalle={(p) => navigate(`/producto/${p.codigo}`)}
          />
        </div>

        <div className="col-12 col-lg-4">
          <div className="card shadow-sm border bg-white p-3">
            <CarritoCompras
              items={carrito}
              tipoTarifa={tipoTarifa}
              onCambiarTarifa={setTipoTarifa}
              onSumar={agregarAlCarrito}
              onRestar={disminuirCantidad}
              onEliminar={eliminarDelCarrito}
              onVaciar={limpiarCarrito}
            />

            {errorPedido && (
              <div className="alert alert-danger small mt-3 mb-0" role="alert">
                {errorPedido}
              </div>
            )}

            {/* key: si cambia el usuario, el formulario se vuelve a completar con sus datos */}
            <FormularioPedido
              key={usuario?.rut || 'anonimo'}
              datosIniciales={usuario || {}}
              zonas={zonas}
              deshabilitado={carrito.length === 0 || enviando}
              onEnviar={confirmarPedido}
            />
            {enviando && <p className="small text-muted text-center mt-2 mb-0">Enviando pedido...</p>}
          </div>
        </div>
      </div>
    </MainLayoutTemplate>
  );
};

export default ClientePage;