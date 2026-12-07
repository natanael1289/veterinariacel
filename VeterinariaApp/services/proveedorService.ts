import { apiRequest, ApiError } from './apiClient';
import type {
  Proveedor,
  ProveedorCreate,
  ProveedorUpdate,
} from '../models/proveedor';

export async function obtenerProveedores(): Promise<Proveedor[]> {
  return await apiRequest<Proveedor[]>('/api/Proveedor', {
    errorMessage: 'No se pudieron cargar los proveedores.',
  });
}

export async function obtenerProveedorPorId(
  idProveedor: number
): Promise<Proveedor> {
  try {
    return await apiRequest<Proveedor>(`/api/Proveedor/${idProveedor}`, {
      errorMessage: 'No se pudo cargar el proveedor.',
    });
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      throw new Error('El proveedor no existe.');
    }

    throw error;
  }
}

export async function crearProveedor(
  datos: ProveedorCreate
): Promise<Proveedor> {
  return await apiRequest<Proveedor>('/api/Proveedor', {
    method: 'POST',
    body: datos,
    errorMessage: 'No se pudo crear el proveedor.',
  });
}

export async function actualizarProveedor(
  idProveedor: number,
  datos: ProveedorUpdate
): Promise<Proveedor> {
  return await apiRequest<Proveedor>(`/api/Proveedor/${idProveedor}`, {
    method: 'PUT',
    body: datos,
    errorMessage: 'No se pudo actualizar el proveedor.',
  });
}

export async function eliminarProveedor(idProveedor: number): Promise<void> {
  await apiRequest<void>(`/api/Proveedor/${idProveedor}`, {
    method: 'DELETE',
    errorMessage: 'No se pudo eliminar el proveedor.',
  });
}
