import React from 'react';
import { MainLayoutTemplate } from '../components/Templates/MainLayoutTemplate';
import { SeccionPerfil } from '../components/Organisms/SeccionPerfil';
import { useTituloPagina } from '../hooks/useTituloPagina';

// Página: Mi perfil (cualquier usuario con sesión).
export const PerfilPage = () => {
  useTituloPagina('Mi perfil');
  return (
    <MainLayoutTemplate tituloHeader="Mi perfil">
      <SeccionPerfil />
    </MainLayoutTemplate>
  );
};

export default PerfilPage;
