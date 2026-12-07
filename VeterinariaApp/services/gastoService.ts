import { apiRequest, ApiError } from './apiClient';
import type {
  Gasto,
  GastoCreate,
  GastoUpdate,
} from '../models/gasto';

export async function obtenerGastos(): Promise<Gasto[]> {
  return await apiRequest<Gasto[]>('/api/Gasto', {
    errorMessage: 'No se pudieron cargar los gastos.',
  });
}

export async function obtenerGastoPorId(idGasto: number): Promise<Gasto> {
  try {
    return await apiRequest<Gasto>(`/api/Gasto/${idGasto}`, {
      errorMessage: 'No se pudo cargar el gasto.',
    });
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      throw new Error('El gasto no existe.');
    }

    throw error;
  }
}

export async function crearGasto(datos: GastoCreate): Promise<Gasto> {
  return await apiRequest<Gasto>('/api/Gasto', {
    method: 'POST',
    body: datos,
    errorMessage: 'No se pudo registrar el gasto.',
  });
}

export async function actualizarGasto(
  idGasto: number,
  datos: GastoUpdate
): Promise<Gasto> {
  return await apiRequest<Gasto>(`/api/Gasto/${idGasto}`, {
    method: 'PUT',
    body: datos,
    errorMessage: 'No se pudo actualizar el gasto.',
  });
}

export async function eliminarGasto(idGasto: number): Promise<void> {
  await apiRequest<void>(`/api/Gasto/${idGasto}`, {
    method: 'DELETE',
    errorMessage: 'No se pudo eliminar el gasto.',
  });
}
