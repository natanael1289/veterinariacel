import { apiRequest, ApiError } from './apiClient';
import type {
  UsuarioAdmin,
  UsuarioCreate,
  UsuarioUpdate,
} from '../models/usuario';

export async function obtenerUsuarios(): Promise<UsuarioAdmin[]> {
  return await apiRequest<UsuarioAdmin[]>('/api/Usuario', {
    errorMessage: 'No se pudieron cargar los usuarios.',
  });
}

export async function obtenerUsuarioPorId(
  idUsuario: number
): Promise<UsuarioAdmin> {
  try {
    return await apiRequest<UsuarioAdmin>(`/api/Usuario/${idUsuario}`, {
      errorMessage: 'No se pudo cargar el usuario.',
    });
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      throw new Error('El usuario no existe.');
    }

    throw error;
  }
}

export async function crearUsuario(
  datos: UsuarioCreate
): Promise<UsuarioAdmin> {
  return await apiRequest<UsuarioAdmin>('/api/Usuario', {
    method: 'POST',
    body: datos,
    errorMessage: 'No se pudo crear el usuario.',
  });
}

export async function actualizarUsuario(
  idUsuario: number,
  datos: UsuarioUpdate
): Promise<UsuarioAdmin> {
  return await apiRequest<UsuarioAdmin>(`/api/Usuario/${idUsuario}`, {
    method: 'PUT',
    body: datos,
    errorMessage: 'No se pudo actualizar el usuario.',
  });
}
