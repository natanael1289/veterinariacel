import { apiRequest, ApiError } from './apiClient';
import type {
  Servicio,
  ServicioCreate,
  ServicioUpdate,
  Veterinario,
} from '../models/catalogo';

export async function obtenerServicios(): Promise<Servicio[]> {
  return await apiRequest<Servicio[]>('/api/Servicio', {
    errorMessage: 'No se pudieron cargar los servicios.',
  });
}

export async function obtenerServicioPorId(
  idServicio: number
): Promise<Servicio> {
  try {
    return await apiRequest<Servicio>(`/api/Servicio/${idServicio}`, {
      errorMessage: 'No se pudo cargar el servicio.',
    });
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      throw new Error('El servicio no existe.');
    }

    throw error;
  }
}

export async function crearServicio(
  datos: ServicioCreate
): Promise<Servicio> {
  return await apiRequest<Servicio>('/api/Servicio', {
    method: 'POST',
    body: datos,
    errorMessage: 'No se pudo crear el servicio.',
  });
}

export async function actualizarServicio(
  idServicio: number,
  datos: ServicioUpdate
): Promise<Servicio> {
  return await apiRequest<Servicio>(`/api/Servicio/${idServicio}`, {
    method: 'PUT',
    body: datos,
    errorMessage: 'No se pudo actualizar el servicio.',
  });
}

export async function eliminarServicio(idServicio: number): Promise<void> {
  await apiRequest<void>(`/api/Servicio/${idServicio}`, {
    method: 'DELETE',
    errorMessage: 'No se pudo eliminar el servicio.',
  });
}

export async function obtenerVeterinarios(): Promise<Veterinario[]> {
  return await apiRequest<Veterinario[]>('/api/Veterinario', {
    errorMessage: 'No se pudieron cargar los veterinarios.',
  });
}
