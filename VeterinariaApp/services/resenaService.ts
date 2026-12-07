import { apiRequest, ApiError } from './apiClient';
import type {
  Resena,
  ResenaClienteCreate,
  ResenaClienteUpdate,
} from '../models/resena';

export async function obtenerMisResenas(): Promise<Resena[]> {
  try {
    return await apiRequest<Resena[]>('/api/Resena/mias', {
      errorMessage: 'No se pudieron cargar tus reseñas.',
    });
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      throw new Error(
        'Todavía no completaste tu perfil de cliente para poder reseñar.'
      );
    }

    throw error;
  }
}

export async function crearMiResena(
  datos: ResenaClienteCreate
): Promise<Resena> {
  return await apiRequest<Resena>('/api/Resena/mi-resena', {
    method: 'POST',
    body: datos,
    errorMessage: 'No se pudo guardar la reseña.',
  });
}

export async function actualizarMiResena(
  idResena: number,
  datos: ResenaClienteUpdate
): Promise<Resena> {
  return await apiRequest<Resena>(`/api/Resena/mia/${idResena}`, {
    method: 'PUT',
    body: datos,
    errorMessage: 'No se pudo actualizar la reseña.',
  });
}

export async function eliminarMiResena(idResena: number): Promise<void> {
  try {
    await apiRequest<void>(`/api/Resena/mia/${idResena}`, {
      method: 'DELETE',
      errorMessage: 'No se pudo eliminar la reseña.',
    });
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      throw new Error('La reseña ya no existe.');
    }

    throw error;
  }
}

export async function obtenerResenasPublicas(
  cantidad = 6
): Promise<Resena[]> {
  return await apiRequest<Resena[]>(
    `/api/Resena/publicas?cantidad=${cantidad}`,
    {
      auth: false,
      errorMessage: 'No se pudieron cargar las opiniones.',
    }
  );
}
