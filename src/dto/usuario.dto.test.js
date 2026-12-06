import { describe, it, expect } from 'vitest';
import { actualizarUsuarioRequestDto, usuarioDesdeApi } from './usuario.dto';

describe('usuario.dto (perfil)', () => {
  it('incluye la dirección solo cuando el formulario la trae (Mi perfil)', () => {
    const conDireccion = actualizarUsuarioRequestDto({ nombre: ' Ana ', email: 'ANA@correo.cl', telefono: '', direccion: ' Av. Libertad 123 ' });
    expect(conDireccion).toEqual({ nombre: 'Ana', email: 'ana@correo.cl', telefono: null, direccion: 'Av. Libertad 123' });

    const sinDireccion = actualizarUsuarioRequestDto({ nombre: 'Ana', email: 'ana@correo.cl', telefono: '' });
    expect(sinDireccion).not.toHaveProperty('direccion'); // la tabla del admin no borra la dirección
  });

  it('usuarioDesdeApi nunca deja la dirección en null', () => {
    expect(usuarioDesdeApi({ id: 1, rut: '1-9', nombre: 'Ana', email: 'a@b.cl', telefono: null, rol: 'CLIENTE', activo: true, direccion: null }).direccion).toBe('');
  });
});
