import { apiRequest, ApiError } from './apiClient';
import type {
  Contratacion,
  ContratacionCreate,
  ContratacionUpdate,
} from '../models/contratacion';

export async function obtenerContratacionesPorEmpleado(
  idEmpleado: number
): Promise<Contratacion[]> {
  return await apiRequest<Contratacion[]>(
    `/api/Contratacion/empleado/${idEmpleado}`,
    {
      errorMessage: 'No se pudieron cargar las contrataciones.',
    }
  );
}

export async function obtenerContratacionPorId(
  idContratacion: number
): Promise<Contratacion> {
  try {
    return await apiRequest<Contratacion>(
      `/api/Contratacion/${idContratacion}`,
      {
        errorMessage: 'No se pudo cargar la contratación.',
      }
    );
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      throw new Error('La contratación no existe.');
    }

    throw error;
  }
}

export async function crearContratacion(
  datos: ContratacionCreate
): Promise<Contratacion> {
  return await apiRequest<Contratacion>('/api/Contratacion', {
    method: 'POST',
    body: datos,
    errorMessage: 'No se pudo registrar la contratación.',
  });
}

export async function actualizarContratacion(
  idContratacion: number,
  datos: ContratacionUpdate
): Promise<Contratacion> {
  return await apiRequest<Contratacion>(
    `/api/Contratacion/${idContratacion}`,
    {
      method: 'PUT',
      body: datos,
      errorMessage: 'No se pudo actualizar la contratación.',
    }
  );
}
