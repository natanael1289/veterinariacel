import { apiRequest, ApiError } from './apiClient';
import type {
  Empleado,
  EmpleadoConPerfilCreate,
  EmpleadoConPerfilUpdate,
} from '../models/empleado';
import type { Veterinario } from '../models/catalogo';

export async function obtenerEmpleados(): Promise<Empleado[]> {
  return await apiRequest<Empleado[]>('/api/Empleado', {
    errorMessage: 'No se pudieron cargar los empleados.',
  });
}

export async function obtenerEmpleadoPorId(
  idEmpleado: number
): Promise<Empleado> {
  try {
    return await apiRequest<Empleado>(`/api/Empleado/${idEmpleado}`, {
      errorMessage: 'No se pudo cargar el empleado.',
    });
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      throw new Error('El empleado no existe.');
    }

    throw error;
  }
}

export async function crearEmpleadoConPerfil(
  datos: EmpleadoConPerfilCreate
): Promise<Empleado> {
  return await apiRequest<Empleado>('/api/Empleado/con-perfil', {
    method: 'POST',
    body: datos,
    errorMessage: 'No se pudo registrar el empleado.',
  });
}

export async function actualizarEmpleadoConPerfil(
  idEmpleado: number,
  datos: EmpleadoConPerfilUpdate
): Promise<Empleado> {
  return await apiRequest<Empleado>(`/api/Empleado/${idEmpleado}`, {
    method: 'PUT',
    body: datos,
    errorMessage: 'No se pudo actualizar el empleado.',
  });
}

export async function obtenerPerfilVeterinario(
  idEmpleado: number
): Promise<Veterinario | null> {
  try {
    return await apiRequest<Veterinario>(`/api/Veterinario/${idEmpleado}`, {
      errorMessage: 'No se pudo cargar el perfil veterinario.',
    });
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      return null;
    }

    throw error;
  }
}
