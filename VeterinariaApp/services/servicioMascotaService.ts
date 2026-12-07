import { apiRequest, ApiError } from './apiClient';
import type {
  ServicioMascota,
  ServicioMascotaCreate,
  ServicioMascotaUpdate,
} from '../models/servicioMascota';

export async function obtenerMisServicios(): Promise<ServicioMascota[]> {
  return await apiRequest<ServicioMascota[]>(
    '/api/ServicioMascota/mis-servicios',
    {
      errorMessage: 'No se pudieron cargar tus servicios realizados.',
    }
  );
}

export async function obtenerServiciosMascota(): Promise<ServicioMascota[]> {
  return await apiRequest<ServicioMascota[]>('/api/ServicioMascota', {
    errorMessage: 'No se pudieron cargar los servicios realizados.',
  });
}

export async function obtenerServicioMascotaPorId(
  idServicioMascota: number
): Promise<ServicioMascota> {
  try {
    return await apiRequest<ServicioMascota>(
      `/api/ServicioMascota/${idServicioMascota}`,
      {
        errorMessage: 'No se pudo cargar el servicio realizado.',
      }
    );
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      throw new Error('El servicio realizado no existe.');
    }

    throw error;
  }
}

export async function crearServicioMascota(
  datos: ServicioMascotaCreate
): Promise<ServicioMascota> {
  return await apiRequest<ServicioMascota>('/api/ServicioMascota', {
    method: 'POST',
    body: datos,
    errorMessage: 'No se pudo registrar el servicio realizado.',
  });
}

export async function actualizarServicioMascota(
  idServicioMascota: number,
  datos: ServicioMascotaUpdate
): Promise<ServicioMascota> {
  return await apiRequest<ServicioMascota>(
    `/api/ServicioMascota/${idServicioMascota}`,
    {
      method: 'PUT',
      body: datos,
      errorMessage: 'No se pudo actualizar el servicio realizado.',
    }
  );
}

export async function eliminarServicioMascota(
  idServicioMascota: number
): Promise<void> {
  await apiRequest<void>(`/api/ServicioMascota/${idServicioMascota}`, {
    method: 'DELETE',
    errorMessage: 'No se pudo eliminar el servicio realizado.',
  });
}
