import { apiRequest, ApiError } from './apiClient';
import type {
  Receta,
  RecetaCreate,
  RecetaUpdate,
} from '../models/receta';
import type { DetalleReceta } from '../models/detalleReceta';

export async function obtenerMisRecetas(): Promise<Receta[]> {
  return await apiRequest<Receta[]>('/api/Receta/mis-recetas', {
    errorMessage: 'No se pudieron cargar tus recetas.',
  });
}

export async function obtenerMisDetallesReceta(
  idReceta: number
): Promise<DetalleReceta[]> {
  try {
    return await apiRequest<DetalleReceta[]>(
      `/api/Receta/${idReceta}/mis-detalles`,
      {
        errorMessage: 'No se pudo consultar la medicación de la receta.',
      }
    );
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      throw new Error('La receta ya no está disponible.');
    }

    throw error;
  }
}

export async function obtenerRecetas(): Promise<Receta[]> {
  return await apiRequest<Receta[]>('/api/Receta', {
    errorMessage: 'No se pudieron cargar las recetas.',
  });
}

export async function obtenerRecetaPorId(idReceta: number): Promise<Receta> {
  try {
    return await apiRequest<Receta>(`/api/Receta/${idReceta}`, {
      errorMessage: 'No se pudo cargar la receta.',
    });
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      throw new Error('La receta no existe.');
    }

    throw error;
  }
}

export async function crearReceta(datos: RecetaCreate): Promise<Receta> {
  return await apiRequest<Receta>('/api/Receta', {
    method: 'POST',
    body: datos,
    errorMessage: 'No se pudo crear la receta.',
  });
}

export async function actualizarReceta(
  idReceta: number,
  datos: RecetaUpdate
): Promise<Receta> {
  return await apiRequest<Receta>(`/api/Receta/${idReceta}`, {
    method: 'PUT',
    body: datos,
    errorMessage: 'No se pudo actualizar la receta.',
  });
}

export async function eliminarReceta(idReceta: number): Promise<void> {
  await apiRequest<void>(`/api/Receta/${idReceta}`, {
    method: 'DELETE',
    errorMessage: 'No se pudo eliminar la receta.',
  });
}
