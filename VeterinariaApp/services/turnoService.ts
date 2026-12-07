import { apiRequest, ApiError } from './apiClient';
import type {
  Turno,
  TurnoAdminCreate,
  TurnoAdminUpdate,
  TurnoClienteCreate,
} from '../models/turno';

export async function obtenerMisTurnos(): Promise<Turno[]> {
  return await apiRequest<Turno[]>('/api/Turno/mis-turnos', {
    errorMessage: 'No se pudieron cargar tus turnos.',
  });
}

export async function reservarTurno(
  datos: TurnoClienteCreate
): Promise<Turno> {
  return await apiRequest<Turno>('/api/Turno/mi-turno', {
    method: 'POST',
    body: datos,
    errorMessage: 'No se pudo reservar el turno.',
  });
}

export async function cancelarTurno(idTurno: number): Promise<Turno> {
  try {
    return await apiRequest<Turno>(
      `/api/Turno/mi-turno/${idTurno}/cancelar`,
      {
        method: 'PUT',
        errorMessage: 'No se pudo cancelar el turno.',
      }
    );
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      throw new Error('El turno ya no existe.');
    }

    throw error;
  }
}

export async function obtenerTurnos(): Promise<Turno[]> {
  return await apiRequest<Turno[]>('/api/Turno', {
    errorMessage: 'No se pudieron cargar los turnos.',
  });
}

export async function obtenerTurnoPorId(idTurno: number): Promise<Turno> {
  try {
    return await apiRequest<Turno>(`/api/Turno/${idTurno}`, {
      errorMessage: 'No se pudo cargar el turno.',
    });
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      throw new Error('El turno no existe.');
    }

    throw error;
  }
}

export async function crearTurno(
  datos: TurnoAdminCreate
): Promise<Turno> {
  return await apiRequest<Turno>('/api/Turno', {
    method: 'POST',
    body: datos,
    errorMessage: 'No se pudo crear el turno.',
  });
}

export async function actualizarTurnoAdmin(
  idTurno: number,
  datos: TurnoAdminUpdate
): Promise<Turno> {
  return await apiRequest<Turno>(`/api/Turno/${idTurno}`, {
    method: 'PUT',
    body: datos,
    errorMessage: 'No se pudo actualizar el turno.',
  });
}

export async function confirmarTurno(idTurno: number): Promise<Turno> {
  return await apiRequest<Turno>(`/api/Turno/${idTurno}/confirmar`, {
    method: 'PUT',
    errorMessage: 'No se pudo confirmar el turno.',
  });
}

export async function eliminarTurno(idTurno: number): Promise<void> {
  await apiRequest<void>(`/api/Turno/${idTurno}`, {
    method: 'DELETE',
    errorMessage: 'No se pudo eliminar el turno.',
  });
}
