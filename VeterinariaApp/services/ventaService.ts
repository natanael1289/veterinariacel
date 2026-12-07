import { apiRequest, ApiError } from './apiClient';
import type { Venta } from '../models/venta';

export async function obtenerVentas(): Promise<Venta[]> {
  return await apiRequest<Venta[]>('/api/Venta', {
    errorMessage: 'No se pudieron cargar las ventas.',
  });
}

export async function obtenerVentaPorId(idVenta: number): Promise<Venta> {
  try {
    return await apiRequest<Venta>(`/api/Venta/${idVenta}`, {
      errorMessage: 'No se pudo cargar la venta.',
    });
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      throw new Error('La venta no existe.');
    }

    throw error;
  }
}

export async function eliminarVenta(idVenta: number): Promise<void> {
  await apiRequest<void>(`/api/Venta/${idVenta}`, {
    method: 'DELETE',
    errorMessage: 'No se pudo eliminar la venta.',
  });
}

export async function comprar(): Promise<Venta> {
  return await apiRequest<Venta>('/api/Venta/comprar', {
    method: 'POST',
    errorMessage: 'No se pudo completar la compra.',
  });
}
