import { apiRequest } from './apiClient';
import {
  actualizarUsuarioGuardado,
  cerrarSesion,
  guardarSesion,
  obtenerToken,
  obtenerUsuario,
} from './sessionStorage';
import type { UsuarioAutenticado } from '../models/auth';

export {
  actualizarUsuarioGuardado,
  cerrarSesion,
  obtenerToken,
  obtenerUsuario,
};

export async function iniciarSesion(
  nombreUsuario: string,
  passwordHash: string
): Promise<UsuarioAutenticado> {
  const usuario = await apiRequest<UsuarioAutenticado>(
    '/api/Usuario/Login',
    {
      method: 'POST',
      auth: false,
      body: {
        nombreUsuario,
        passwordHash,
      },
      errorMessage: 'No se pudo iniciar sesión.',
    }
  );

  await guardarSesion(usuario);

  return usuario;
}

export async function registrarUsuario(
  nombreUsuario: string,
  password: string
): Promise<void> {
  await apiRequest<void>('/api/Usuario/registro', {
    method: 'POST',
    auth: false,
    body: {
      nombreUsuario,
      passwordHash: password,
      rol: 'Cliente',
      idCliente: null,
      idEmpleado: null,
    },
    errorMessage: 'No se pudo crear la cuenta.',
  });
}
