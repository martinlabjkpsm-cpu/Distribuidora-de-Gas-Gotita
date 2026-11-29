// Pruebas del menú según rol.
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { EncabezadoPrincipal, enlacesSegunRol } from './EncabezadoPrincipal';

describe('EncabezadoPrincipal - menú según rol', () => {
  it('sin sesión muestra Iniciar sesión y Registrarse', () => {
    render(<EncabezadoPrincipal usuario={null} onNavegar={vi.fn()} onLogout={vi.fn()} />);

    expect(screen.getByRole('button', { name: 'Iniciar sesión' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Registrarse' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Cerrar sesión' })).not.toBeInTheDocument();
  });

  it('el cliente ve Hacer pedido y Mis pedidos, pero no Administración', () => {
    render(<EncabezadoPrincipal usuario={{ nombre: 'Pedro', rol: 'CLIENTE' }} onNavegar={vi.fn()} onLogout={vi.fn()} />);

    expect(screen.getByRole('button', { name: 'Mis pedidos' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Administración' })).not.toBeInTheDocument();
  });

  it('el repartidor navega a /repartidor desde su menú', async () => {
    const onNavegar = vi.fn();
    render(<EncabezadoPrincipal usuario={{ nombre: 'Juan', rol: 'REPARTIDOR' }} onNavegar={onNavegar} onLogout={vi.fn()} />);

    await userEvent.click(screen.getByRole('button', { name: 'Mis entregas' }));

    expect(onNavegar).toHaveBeenCalledWith('/repartidor');
    expect(screen.queryByText(/Carrito/)).not.toBeInTheDocument();
  });

  it('el administrador tiene acceso a los tres paneles', () => {
    expect(enlacesSegunRol('ADMINISTRADOR').map((e) => e.ruta)).toEqual(['/admin', '/operador', '/repartidor']);
    expect(enlacesSegunRol('desconocido')).toEqual([]);
  });
});