import React, { useState } from 'react';
import { Title } from '../Atoms';
import { FormularioPerfil } from './FormularioPerfil';
import { useAuth } from '../../context/AuthContext';
import { usuarioApiService } from '../../services/usuarioApiService';
import { obtenerMensajeError, obtenerErroresDeCampos } from '../../services/errores';

// Organismo: tarjeta "Mi perfil" (la usan /perfil y la pestaña Mi perfil del administrador).
// Guarda con PUT /usuarios/{id}: la API solo deja editar la propia cuenta (403 si es otra).
export const SeccionPerfil = () => {
  const { usuario, actualizarUsuario } = useAuth();
  const [cargando, setCargando] = useState(false);
  const [mensaje, setMensaje] = useState('');
  const [errorGeneral, setErrorGeneral] = useState('');
  const [erroresCampos, setErroresCampos] = useState({});

  const guardar = async (datos) => {
    setCargando(true);
    setMensaje('');
    setErrorGeneral('');
    setErroresCampos({});
    try {
      const actualizado = await usuarioApiService.actualizar(usuario.id, datos);
      actualizarUsuario(actualizado);
      setMensaje('Tus datos se guardaron correctamente.');
    } catch (error) {
      setErrorGeneral(obtenerMensajeError(error)); // ej: 409 correo repetido, 400 datos inválidos
      setErroresCampos(obtenerErroresDeCampos(error));
    } finally {
      setCargando(false);
    }
  };

  if (!usuario) return null;

  return (
    <div className="card p-4 shadow-sm mx-auto" style={{ maxWidth: 560 }}>
      <Title level={2} className="fs-5 fw-bold mb-3">Mi perfil</Title>
      {mensaje && <div className="alert alert-success py-2 small" role="status">{mensaje}</div>}
      <FormularioPerfil
        key={usuario.id}
        usuario={usuario}
        onEnviar={guardar}
        errorGeneral={errorGeneral}
        erroresCampos={erroresCampos}
        cargando={cargando}
      />
    </div>
  );
};

export default SeccionPerfil;
