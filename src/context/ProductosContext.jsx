// ProductosContext: el puente entre la API (catálogo) y las pantallas.
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { catalogoApiService } from '../services/catalogoApiService';
import { obtenerMensajeError } from '../services/errores';

const ProductosContext = createContext(null);

export function ProductosProvider({ children }) {
  const [productos, setProductos] = useState([]);
  const [listaCategorias, setListaCategorias] = useState([]); 
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

 
  const recargar = useCallback(async () => {
    try {
      const [listaProductos, categoriasApi] = await Promise.all([
        catalogoApiService.listarProductos(),
        catalogoApiService.listarCategorias(),
      ]);
      setProductos(listaProductos);
      setListaCategorias(categoriasApi);
      setError('');
    } catch (err) {
      setError(obtenerMensajeError(err));
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    recargar();
  }, [recargar]);

 
  const categorias = listaCategorias.map((c) => c.nombre);

  const idCategoria = (nombre) => {
    const encontrada = listaCategorias.find((c) => c.nombre === nombre);
    if (!encontrada) throw new Error(`No existe la categoría "${nombre}".`);
    return encontrada.id;
  };

   const crear = async (datos) => {
    await catalogoApiService.crearProducto(datos);
    await recargar();
  };


  const actualizar = async (codigo, cambios) => {
    const actual = productos.find((p) => p.codigo === codigo) || {};
    await catalogoApiService.actualizarProducto(codigo, { ...actual, ...cambios, codigo });
    await recargar();
  };

  const eliminar = async (codigo) => {
    await catalogoApiService.eliminarProducto(codigo);
    await recargar();
  };

  const descontarStock = () => recargar();

  const crearCategoria = async (nombre) => {
    await catalogoApiService.crearCategoria(nombre);
    await recargar();
  };

  const actualizarCategoria = async (nombreActual, nombreNuevo) => {
    await catalogoApiService.renombrarCategoria(idCategoria(nombreActual), nombreNuevo);
    await recargar();
  };

  const eliminarCategoria = async (nombre) => {
    await catalogoApiService.eliminarCategoria(idCategoria(nombre));
    await recargar();
  };

  return (
    <ProductosContext.Provider
      value={{
        productos,
        categorias,
        cargando,
        error,
        crear,
        actualizar,
        eliminar,
        descontarStock,
        crearCategoria,
        actualizarCategoria,
        eliminarCategoria,
        recargar,
      }}
    >
      {children}
    </ProductosContext.Provider>
  );
}

export function useProductos() {
  const contexto = useContext(ProductosContext);
  if (!contexto) {
    throw new Error('useProductos debe usarse dentro de un ProductosProvider');
  }
  return contexto;
}

export default ProductosContext;