import { apiRequest, ApiError } from './apiClient';
import type {
  Vacunacion,
  VacunacionCreate,
  VacunacionUpdate,
} from '../models/vacunacion';

export async function obtenerMisVacunaciones(): Promise<Vacunacion[]> {
  return await apiRequest<Vacunacion[]>('/api/Vacunacion/mis-vacunaciones', {
    errorMessage: 'No se pudieron cargar tus vacunaciones.',
  });
}

export async function obtenerVacunaciones(): Promise<Vacunacion[]> {
  return await apiRequest<Vacunacion[]>('/api/Vacunacion', {
    errorMessage: 'No se pudieron cargar las vacunaciones.',
  });
}

export async function obtenerVacunacionPorId(
  idVacunacion: number
): Promise<Vacunacion> {
  try {
    return await apiRequest<Vacunacion>(`/api/Vacunacion/${idVacunacion}`, {
      errorMessage: 'No se pudo cargar la vacunación.',
    });
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      throw new Error('La vacunación no existe.');
    }

    throw error;
  }
}

export async function crearVacunacion(
  datos: VacunacionCreate
): Promise<Vacunacion> {
  return await apiRequest<Vacunacion>('/api/Vacunacion', {
    method: 'POST',
    body: datos,
    errorMessage: 'No se pudo registrar la vacunación.',
  });
}

export async function actualizarVacunacion(
  idVacunacion: number,
  datos: VacunacionUpdate
): Promise<Vacunacion> {
  return await apiRequest<Vacunacion>(`/api/Vacunacion/${idVacunacion}`, {
    method: 'PUT',
    body: datos,
    errorMessage: 'No se pudo actualizar la vacunación.',
  });
}

export async function eliminarVacunacion(
  idVacunacion: number
): Promise<void> {
  await apiRequest<void>(`/api/Vacunacion/${idVacunacion}`, {
    method: 'DELETE',
    errorMessage: 'No se pudo eliminar la vacunación.',
  });
}
