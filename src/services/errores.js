// Convierte un error de Axios en un mensaje para mostrar en pantalla (sin alert()).

export function obtenerMensajeError(error) {
  if (error.response) {

    const datos = error.response.data;
    if (datos && typeof datos.mensaje === 'string') {
      const campos = datos.campos ? Object.values(datos.campos).join(' ') : '';
      return campos ? `${datos.mensaje}: ${campos}` : datos.mensaje;
    }
    return `La API respondió con un error (${error.response.status}).`;
  }
  if (error.code === 'ECONNABORTED') {
  
    return 'La API tardó demasiado. Inténtalo de nuevo.';
  }
 
  if (error instanceof Error && !error.isAxiosError) {
    return error.message;
  }

  return 'No fue posible contactar la API. Revisa tu conexión.';
}


export function obtenerErroresDeCampos(error) {
  return error.response?.data?.campos ?? {};
}