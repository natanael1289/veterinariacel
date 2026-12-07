import { apiRequest, ApiError } from './apiClient';
import type {
  DetalleReceta,
  DetalleRecetaCreate,
  DetalleRecetaUpdate,
} from '../models/detalleReceta';

export async function obtenerDetallesReceta(): Promise<DetalleReceta[]> {
  return await apiRequest<DetalleReceta[]>('/api/DetalleReceta', {
    errorMessage: 'No se pudieron cargar los medicamentos de la receta.',
  });
}

export async function obtenerDetalleRecetaPorId(
  idDetalleReceta: number
): Promise<DetalleReceta> {
  try {
    return await apiRequest<DetalleReceta>(
      `/api/DetalleReceta/${idDetalleReceta}`,
      {
        errorMessage: 'No se pudo cargar el medicamento.',
      }
    );
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      throw new Error('El medicamento de la receta no existe.');
    }

    throw error;
  }
}

export async function crearDetalleReceta(
  datos: DetalleRecetaCreate
): Promise<DetalleReceta> {
  return await apiRequest<DetalleReceta>('/api/DetalleReceta', {
    method: 'POST',
    body: datos,
    errorMessage: 'No se pudo agregar el medicamento.',
  });
}

export async function actualizarDetalleReceta(
  idDetalleReceta: number,
  datos: DetalleRecetaUpdate
): Promise<DetalleReceta> {
  return await apiRequest<DetalleReceta>(
    `/api/DetalleReceta/${idDetalleReceta}`,
    {
      method: 'PUT',
      body: datos,
      errorMessage: 'No se pudo actualizar el medicamento.',
    }
  );
}

export async function eliminarDetalleReceta(
  idDetalleReceta: number
): Promise<void> {
  await apiRequest<void>(`/api/DetalleReceta/${idDetalleReceta}`, {
    method: 'DELETE',
    errorMessage: 'No se pudo eliminar el medicamento.',
  });
}
