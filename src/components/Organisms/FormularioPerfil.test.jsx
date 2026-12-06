import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { FormularioPerfil, validarDireccionPerfil } from './FormularioPerfil';

const usuario = { id: 4, rut: '44444444-4', nombre: 'Cliente Ejemplo', email: 'cliente@gotita.cl', telefono: '', direccion: '', rol: 'CLIENTE' };

describe('<FormularioPerfil /> (Mi perfil)', () => {
  it('muestra RUT y rol bloqueados: el usuario no puede cambiarlos', () => {
    render(<FormularioPerfil usuario={usuario} onEnviar={vi.fn()} />);
    expect(screen.getByLabelText('RUT')).toBeDisabled();
    expect(screen.getByLabelText('Rol')).toBeDisabled();
    expect(screen.getByLabelText('Nombre completo')).toHaveValue('Cliente Ejemplo');
  });

  it('no avisa a la página si el nombre queda vacío o la dirección es muy corta', async () => {
    const onEnviar = vi.fn();
    render(<FormularioPerfil usuario={usuario} onEnviar={onEnviar} />);

    await userEvent.clear(screen.getByLabelText('Nombre completo'));
    await userEvent.type(screen.getByLabelText('Dirección de despacho (opcional)'), 'Av');
    await userEvent.click(screen.getByRole('button', { name: /guardar cambios/i }));

    expect(screen.getByText('El nombre es obligatorio')).toBeInTheDocument();
    expect(screen.getByText('La dirección debe tener al menos 5 caracteres')).toBeInTheDocument();
    expect(onEnviar).not.toHaveBeenCalled();
  });

  it('envía los datos limpios cuando todo es válido', async () => {
    const onEnviar = vi.fn();
    render(<FormularioPerfil usuario={usuario} onEnviar={onEnviar} />);

    await userEvent.type(screen.getByLabelText('Teléfono (opcional)'), '+56944444444');
    await userEvent.type(screen.getByLabelText('Dirección de despacho (opcional)'), '  Av. Libertad 123, Chillán ');
    await userEvent.click(screen.getByRole('button', { name: /guardar cambios/i }));

    expect(onEnviar).toHaveBeenCalledWith({
      nombre: 'Cliente Ejemplo',
      email: 'cliente@gotita.cl',
      telefono: '+56944444444',
      direccion: 'Av. Libertad 123, Chillán',
    });
  });

  it('muestra junto al campo el error que devuelve la API (por ejemplo, correo repetido)', () => {
    render(<FormularioPerfil usuario={usuario} onEnviar={vi.fn()} erroresCampos={{ email: 'Ya existe una cuenta con ese correo' }} />);
    expect(screen.getByText('Ya existe una cuenta con ese correo')).toBeInTheDocument();
  });

  it('validarDireccionPerfil acepta vacío (es opcional)', () => {
    expect(validarDireccionPerfil('')).toBe('');
    expect(validarDireccionPerfil('Av')).not.toBe('');
  });
});
