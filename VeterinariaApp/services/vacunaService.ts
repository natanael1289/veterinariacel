import { apiRequest, ApiError } from './apiClient';
import type {
  Vacuna,
  VacunaCreate,
  VacunaUpdate,
} from '../models/vacuna';

export async function obtenerVacunas(): Promise<Vacuna[]> {
  return await apiRequest<Vacuna[]>('/api/Vacuna', {
    errorMessage: 'No se pudieron cargar las vacunas.',
  });
}

export async function obtenerVacunaPorId(idVacuna: number): Promise<Vacuna> {
  try {
    return await apiRequest<Vacuna>(`/api/Vacuna/${idVacuna}`, {
      errorMessage: 'No se pudo cargar la vacuna.',
    });
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      throw new Error('La vacuna no existe.');
    }

    throw error;
  }
}

export async function crearVacuna(datos: VacunaCreate): Promise<Vacuna> {
  return await apiRequest<Vacuna>('/api/Vacuna', {
    method: 'POST',
    body: datos,
    errorMessage: 'No se pudo crear la vacuna.',
  });
}

export async function actualizarVacuna(
  idVacuna: number,
  datos: VacunaUpdate
): Promise<Vacuna> {
  return await apiRequest<Vacuna>(`/api/Vacuna/${idVacuna}`, {
    method: 'PUT',
    body: datos,
    errorMessage: 'No se pudo actualizar la vacuna.',
  });
}

export async function eliminarVacuna(idVacuna: number): Promise<void> {
  await apiRequest<void>(`/api/Vacuna/${idVacuna}`, {
    method: 'DELETE',
    errorMessage: 'No se pudo eliminar la vacuna.',
  });
}
