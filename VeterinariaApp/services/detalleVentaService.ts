import { apiRequest, ApiError } from './apiClient';
import type { DetalleVenta } from '../models/detalleVenta';

export async function obtenerDetallesVenta(): Promise<DetalleVenta[]> {
  return await apiRequest<DetalleVenta[]>('/api/DetalleVenta', {
    errorMessage: 'No se pudieron cargar los productos de la venta.',
  });
}

export async function obtenerDetalleVentaPorId(
  idDetalleVenta: number
): Promise<DetalleVenta> {
  try {
    return await apiRequest<DetalleVenta>(
      `/api/DetalleVenta/${idDetalleVenta}`,
      {
        errorMessage: 'No se pudo cargar el producto de la venta.',
      }
    );
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      throw new Error('El producto de la venta no existe.');
    }

    throw error;
  }
}
