import { apiRequest, ApiError } from './apiClient';
import type { Cargo, CargoCreate, CargoUpdate } from '../models/cargo';

export async function obtenerCargos(): Promise<Cargo[]> {
  return await apiRequest<Cargo[]>('/api/Cargo', {
    errorMessage: 'No se pudieron cargar los cargos.',
  });
}

export async function obtenerCargoPorId(idCargo: number): Promise<Cargo> {
  try {
    return await apiRequest<Cargo>(`/api/Cargo/${idCargo}`, {
      errorMessage: 'No se pudo cargar el cargo.',
    });
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      throw new Error('El cargo no existe.');
    }

    throw error;
  }
}

export async function crearCargo(datos: CargoCreate): Promise<Cargo> {
  return await apiRequest<Cargo>('/api/Cargo', {
    method: 'POST',
    body: datos,
    errorMessage: 'No se pudo crear el cargo.',
  });
}

export async function actualizarCargo(
  idCargo: number,
  datos: CargoUpdate
): Promise<Cargo> {
  return await apiRequest<Cargo>(`/api/Cargo/${idCargo}`, {
    method: 'PUT',
    body: datos,
    errorMessage: 'No se pudo actualizar el cargo.',
  });
}
