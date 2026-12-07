import { apiRequest, ApiError } from './apiClient';
import type {
  TipoConsulta,
  TipoConsultaCreate,
  TipoConsultaUpdate,
} from '../models/tipoConsulta';

export async function obtenerTiposConsulta(): Promise<TipoConsulta[]> {
  return await apiRequest<TipoConsulta[]>('/api/TipoConsulta', {
    errorMessage: 'No se pudieron cargar los tipos de consulta.',
  });
}

export async function obtenerTipoConsultaPorId(
  idTipoConsulta: number
): Promise<TipoConsulta> {
  try {
    return await apiRequest<TipoConsulta>(
      `/api/TipoConsulta/${idTipoConsulta}`,
      {
        errorMessage: 'No se pudo cargar el tipo de consulta.',
      }
    );
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      throw new Error('El tipo de consulta no existe.');
    }

    throw error;
  }
}

export async function crearTipoConsulta(
  datos: TipoConsultaCreate
): Promise<TipoConsulta> {
  return await apiRequest<TipoConsulta>('/api/TipoConsulta', {
    method: 'POST',
    body: datos,
    errorMessage: 'No se pudo crear el tipo de consulta.',
  });
}

export async function actualizarTipoConsulta(
  idTipoConsulta: number,
  datos: TipoConsultaUpdate
): Promise<TipoConsulta> {
  return await apiRequest<TipoConsulta>(
    `/api/TipoConsulta/${idTipoConsulta}`,
    {
      method: 'PUT',
      body: datos,
      errorMessage: 'No se pudo actualizar el tipo de consulta.',
    }
  );
}

export async function eliminarTipoConsulta(
  idTipoConsulta: number
): Promise<void> {
  await apiRequest<void>(`/api/TipoConsulta/${idTipoConsulta}`, {
    method: 'DELETE',
    errorMessage: 'No se pudo eliminar el tipo de consulta.',
  });
}
