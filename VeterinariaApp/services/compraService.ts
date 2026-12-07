import { apiRequest, ApiError } from './apiClient';
import type { Compra, CompraCreate, CompraUpdate } from '../models/compra';

export async function obtenerCompras(): Promise<Compra[]> {
  return await apiRequest<Compra[]>('/api/Compra', {
    errorMessage: 'No se pudieron cargar las compras.',
  });
}

export async function obtenerCompraPorId(idCompra: number): Promise<Compra> {
  try {
    return await apiRequest<Compra>(`/api/Compra/${idCompra}`, {
      errorMessage: 'No se pudo cargar la compra.',
    });
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      throw new Error('La compra no existe.');
    }

    throw error;
  }
}

export async function crearCompra(datos: CompraCreate): Promise<Compra> {
  return await apiRequest<Compra>('/api/Compra', {
    method: 'POST',
    body: datos,
    errorMessage: 'No se pudo registrar la compra.',
  });
}

export async function actualizarCompra(
  idCompra: number,
  datos: CompraUpdate
): Promise<Compra> {
  return await apiRequest<Compra>(`/api/Compra/${idCompra}`, {
    method: 'PUT',
    body: datos,
    errorMessage: 'No se pudo actualizar la compra.',
  });
}

export async function eliminarCompra(idCompra: number): Promise<void> {
  await apiRequest<void>(`/api/Compra/${idCompra}`, {
    method: 'DELETE',
    errorMessage: 'No se pudo eliminar la compra.',
  });
}
