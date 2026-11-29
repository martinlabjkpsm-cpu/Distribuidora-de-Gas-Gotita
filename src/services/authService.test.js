// Pruebas del login con JWT: service, DTOs y sesión. Axios simulado (mock).
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { api } from './api';
import { iniciarSesion, registrarCliente } from './authService';
import { crearLoginRequestDto, crearRegistroRequestDto, crearSesionDesdeLogin } from '../dto/auth.dto';
import { guardarSesion, leerSesion, obtenerToken, borrarSesion } from './sesion';

vi.mock('./api', () => ({
  api: { get: vi.fn(), post: vi.fn() },
}));

describe('authService y sesión JWT', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    borrarSesion();
  });

  it('iniciarSesion hace POST /auth/login y devuelve el token', async () => {
    const respuesta = { accessToken: 'abc.def.ghi', tipo: 'Bearer', expiraEnSegundos: 1800, usuario: { rut: '11111111-1', rol: 'ADMINISTRADOR' } };
    api.post.mockResolvedValue({ data: respuesta });

    const datos = await iniciarSesion(crearLoginRequestDto({ rut: ' 11111111-1 ', password: '12345678' }));

    expect(api.post).toHaveBeenCalledWith('/auth/login', { rut: '11111111-1', password: '12345678' });
    expect(datos.accessToken).toBe('abc.def.ghi');
  });

  it('el registro no envía el rol (lo asigna el servidor)', async () => {
    api.post.mockResolvedValue({ data: { rut: '55555555-5', rol: 'CLIENTE' } });
    const formulario = { rut: '55555555-5', nombre: ' Ana ', email: 'ANA@MAIL.CL', telefono: '', password: '12345678', rol: 'ADMINISTRADOR' };

    await registrarCliente(crearRegistroRequestDto(formulario));

    const cuerpo = api.post.mock.calls[0][1];
    expect(cuerpo).not.toHaveProperty('rol');
    expect(cuerpo).toMatchObject({ nombre: 'Ana', email: 'ana@mail.cl', telefono: null });
  });

  it('login con credenciales malas: la API responde 401 y el error sube', async () => {
    const error401 = { response: { status: 401, data: { mensaje: 'RUT o contraseña incorrectos' } } };
    api.post.mockRejectedValue(error401);

    await expect(iniciarSesion({ rut: '11111111-1', password: 'mala' })).rejects.toBe(error401);
  });

  it('la sesión guarda el token y calcula cuándo vence (30 min)', () => {
    const sesion = crearSesionDesdeLogin({ accessToken: 'tok', expiraEnSegundos: 1800, usuario: { rut: '1' } });
    guardarSesion(sesion);

    expect(obtenerToken()).toBe('tok');
    expect(sesion.expiraEn - Date.now()).toBeGreaterThan(1790 * 1000);
  });

  it('un token vencido se borra y ya no se usa', () => {
    guardarSesion({ token: 'viejo', usuario: { rut: '1' }, expiraEn: Date.now() - 1000 });

    expect(leerSesion()).toBeNull();
    expect(obtenerToken()).toBeNull();
  });
});