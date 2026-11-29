// Pruebas de los interceptores de Axios: el token viaja en cada solicitud y un 401 cierra la sesión.
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { api } from './api';
import { guardarSesion, leerSesion, borrarSesion } from './sesion';

const alEnviar = api.interceptors.request.handlers[0].fulfilled;
const alFallar = api.interceptors.response.handlers[0].rejected;

describe('api.js (instancia de Axios)', () => {
  beforeEach(() => borrarSesion());

  it('agrega Authorization: Bearer <token> si hay sesión', () => {
    guardarSesion({ token: 'mi.jwt.token', usuario: { rut: '1' }, expiraEn: Date.now() + 60000 });

    const config = alEnviar({ headers: {} });

    expect(config.headers.Authorization).toBe('Bearer mi.jwt.token');
  });

  it('sin sesión no agrega Authorization (rutas públicas)', () => {
    const config = alEnviar({ headers: {} });

    expect(config.headers.Authorization).toBeUndefined();
  });

  it('un 401 en una ruta protegida borra la sesión y avisa con "sesion-expirada"', async () => {
    guardarSesion({ token: 'tok', usuario: { rut: '1' }, expiraEn: Date.now() + 60000 });
    const escuchar = vi.fn();
    window.addEventListener('sesion-expirada', escuchar);
    const error = { config: { url: '/pedidos' }, response: { status: 401 } };

    await expect(alFallar(error)).rejects.toBe(error);

    expect(leerSesion()).toBeNull();
    expect(escuchar).toHaveBeenCalledTimes(1);
    window.removeEventListener('sesion-expirada', escuchar);
  });

  it('un 401 en el login NO cierra sesión (solo son credenciales malas)', async () => {
    guardarSesion({ token: 'tok', usuario: { rut: '1' }, expiraEn: Date.now() + 60000 });
    const error = { config: { url: '/auth/login' }, response: { status: 401 } };

    await expect(alFallar(error)).rejects.toBe(error);

    expect(leerSesion()).not.toBeNull();
  });
});