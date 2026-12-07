import { apiRequest, ApiError } from './apiClient';
import type {
  DetalleCompra,
  DetalleCompraCreate,
  DetalleCompraUpdate,
} from '../models/detalleCompra';

export async function obtenerDetallesCompra(): Promise<DetalleCompra[]> {
  return await apiRequest<DetalleCompra[]>('/api/DetalleCompra', {
    errorMessage: 'No se pudieron cargar los productos de la compra.',
  });
}

export async function obtenerDetalleCompraPorId(
  idDetalleCompra: number
): Promise<DetalleCompra> {
  try {
    return await apiRequest<DetalleCompra>(
      `/api/DetalleCompra/${idDetalleCompra}`,
      {
        errorMessage: 'No se pudo cargar el producto de la compra.',
      }
    );
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      throw new Error('El producto de la compra no existe.');
    }

    throw error;
  }
}

export async function crearDetalleCompra(
  datos: DetalleCompraCreate
): Promise<DetalleCompra> {
  return await apiRequest<DetalleCompra>('/api/DetalleCompra', {
    method: 'POST',
    body: datos,
    errorMessage: 'No se pudo agregar el producto a la compra.',
  });
}

export async function actualizarDetalleCompra(
  idDetalleCompra: number,
  datos: DetalleCompraUpdate
): Promise<DetalleCompra> {
  return await apiRequest<DetalleCompra>(
    `/api/DetalleCompra/${idDetalleCompra}`,
    {
      method: 'PUT',
      body: datos,
      errorMessage: 'No se pudo actualizar el producto de la compra.',
    }
  );
}

export async function eliminarDetalleCompra(
  idDetalleCompra: number
): Promise<void> {
  await apiRequest<void>(`/api/DetalleCompra/${idDetalleCompra}`, {
    method: 'DELETE',
    errorMessage: 'No se pudo eliminar el producto de la compra.',
  });
}
