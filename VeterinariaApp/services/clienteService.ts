import { apiRequest, ApiError } from './apiClient';
import type {
  Cliente,
  ClienteCreate,
  ClienteUpdate,
} from '../models/cliente';

export async function obtenerMiPerfil(): Promise<Cliente> {
  try {
    return await apiRequest<Cliente>('/api/Cliente/mi-registro', {
      errorMessage: 'No se pudieron cargar tus datos personales.',
    });
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      throw new Error('Todavía no completaste tu perfil de cliente.');
    }

    throw error;
  }
}

export async function registrarPerfil(
  datos: ClienteCreate
): Promise<Cliente> {
  return await apiRequest<Cliente>('/api/Cliente/mi-registro', {
    method: 'POST',
    body: datos,
    errorMessage: 'No se pudieron guardar tus datos personales.',
  });
}

export async function actualizarPerfil(
  datos: ClienteCreate
): Promise<Cliente> {
  return await apiRequest<Cliente>('/api/Cliente/mi-registro', {
    method: 'PUT',
    body: datos,
    errorMessage: 'No se pudieron guardar tus datos personales.',
  });
}

export async function obtenerClientes(): Promise<Cliente[]> {
  return await apiRequest<Cliente[]>('/api/Cliente', {
    errorMessage: 'No se pudieron cargar los clientes.',
  });
}

export async function obtenerClientePorId(idCliente: number): Promise<Cliente> {
  try {
    return await apiRequest<Cliente>(`/api/Cliente/${idCliente}`, {
      errorMessage: 'No se pudo cargar el cliente.',
    });
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      throw new Error('El cliente no existe.');
    }

    throw error;
  }
}

export async function crearCliente(datos: ClienteCreate): Promise<Cliente> {
  return await apiRequest<Cliente>('/api/Cliente', {
    method: 'POST',
    body: datos,
    errorMessage: 'No se pudo crear el cliente.',
  });
}

export async function actualizarClienteAdmin(
  idCliente: number,
  datos: ClienteUpdate
): Promise<Cliente> {
  return await apiRequest<Cliente>(`/api/Cliente/${idCliente}`, {
    method: 'PUT',
    body: datos,
    errorMessage: 'No se pudo actualizar el cliente.',
  });
}

export async function eliminarCliente(idCliente: number): Promise<void> {
  try {
    await apiRequest<void>(`/api/Cliente/${idCliente}`, {
      method: 'DELETE',
      errorMessage: 'No se pudo eliminar el cliente.',
    });
  } catch (error) {
    if (error instanceof ApiError && error.status === 409) {
      throw new Error(
        'No se puede eliminar el cliente porque tiene mascotas u otros registros asociados.'
      );
    }

    throw error;
  }
}
