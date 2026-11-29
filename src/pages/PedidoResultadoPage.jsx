import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { MainLayoutTemplate } from '../components/Templates/MainLayoutTemplate';
import { Boton } from '../components/Atoms';
import { ComprobantePedido } from '../components/Organisms/ComprobantePedido';
import { pedidoApiService } from '../services/pedidoApiService';
import { obtenerMensajeError } from '../services/errores';
import { useTituloPagina } from '../hooks/useTituloPagina';

// Página: resultado del pedido. Ruta /pedido/:id (id = número que devolvió POST /pedidos).

export const PedidoResultadoPage = () => {
  const navigate = useNavigate();
  const params = useParams();
  const [pedido, setPedido] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!/^\d+$/.test(params.id)) {
      setCargando(false); 
      return;
    }
    pedidoApiService
      .obtener(params.id)
      .then(setPedido)
      .catch((err) => setError(obtenerMensajeError(err)))
      .finally(() => setCargando(false));
  }, [params.id]);

  useTituloPagina(pedido ? 'Pedido confirmado' : 'Pedido');

  if (cargando) {
    return (
      <MainLayoutTemplate>
        <p className="text-muted">Cargando pedido...</p>
      </MainLayoutTemplate>
    );
  }

  if (!pedido) {
    return (
      <MainLayoutTemplate tituloHeader="No pudimos mostrar tu pedido">
        <div className="alert alert-danger">
          {error || 'Ocurrió un problema al guardar el pedido. Tu carrito sigue guardado, puedes intentarlo de nuevo.'}
        </div>
        <Boton texto="Volver al portal" variante="danger" onClick={() => navigate('/cliente')} />
      </MainLayoutTemplate>
    );
  }

  return (
    <MainLayoutTemplate tituloHeader="¡Pedido confirmado!">
      <p className="text-muted">
        Tu número de pedido es <strong>{pedido.codigo}</strong>. La operadora lo asignará a un repartidor y podrás
        seguir su estado en "Mis pedidos".
      </p>
      <ComprobantePedido pedido={pedido} />
      <div className="d-flex flex-wrap gap-2 mt-3">
        <Boton texto="Ver mis pedidos" variante="danger" onClick={() => navigate('/mis-pedidos')} />
        <Boton texto="Seguir comprando" variante="outline-secondary" onClick={() => navigate('/catalogo')} />
      </div>
    </MainLayoutTemplate>
  );
};

export default PedidoResultadoPage;