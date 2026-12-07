import { apiRequest, ApiError } from './apiClient';
import type {
  Consulta,
  ConsultaCreate,
  ConsultaUpdate,
} from '../models/consulta';

export async function obtenerMisConsultas(): Promise<Consulta[]> {
  return await apiRequest<Consulta[]>('/api/Consulta/mis-consultas', {
    errorMessage: 'No se pudieron cargar tus consultas.',
  });
}

export async function obtenerConsultas(): Promise<Consulta[]> {
  return await apiRequest<Consulta[]>('/api/Consulta', {
    errorMessage: 'No se pudieron cargar las consultas.',
  });
}

export async function obtenerConsultaPorId(
  idConsulta: number
): Promise<Consulta> {
  try {
    return await apiRequest<Consulta>(`/api/Consulta/${idConsulta}`, {
      errorMessage: 'No se pudo cargar la consulta.',
    });
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      throw new Error('La consulta no existe.');
    }

    throw error;
  }
}

export async function crearConsulta(
  datos: ConsultaCreate
): Promise<Consulta> {
  return await apiRequest<Consulta>('/api/Consulta', {
    method: 'POST',
    body: datos,
    errorMessage: 'No se pudo registrar la consulta.',
  });
}

export async function actualizarConsulta(
  idConsulta: number,
  datos: ConsultaUpdate
): Promise<Consulta> {
  return await apiRequest<Consulta>(`/api/Consulta/${idConsulta}`, {
    method: 'PUT',
    body: datos,
    errorMessage: 'No se pudo actualizar la consulta.',
  });
}

export async function eliminarConsulta(idConsulta: number): Promise<void> {
  await apiRequest<void>(`/api/Consulta/${idConsulta}`, {
    method: 'DELETE',
    errorMessage: 'No se pudo eliminar la consulta.',
  });
}
