import { apiRequest } from './apiClient';
import type { Carrito, DetalleCarrito } from '../models/carrito';

export async function obtenerMiCarrito(): Promise<Carrito> {
  return await apiRequest<Carrito>('/api/Carrito/mio', {
    errorMessage: 'No se pudo cargar tu carrito.',
  });
}

export async function agregarProductoAlCarrito(
  idProducto: number,
  cantidad: number
): Promise<DetalleCarrito> {
  return await apiRequest<DetalleCarrito>('/api/Carrito/mio/productos', {
    method: 'POST',
    body: { idProducto, cantidad },
    errorMessage: 'No se pudo agregar el producto al carrito.',
  });
}

export async function actualizarCantidadCarrito(
  idProducto: number,
  cantidad: number
): Promise<DetalleCarrito> {
  return await apiRequest<DetalleCarrito>(
    `/api/Carrito/mio/productos/${idProducto}`,
    {
      method: 'PUT',
      body: { cantidad },
      errorMessage: 'No se pudo actualizar la cantidad del producto.',
    }
  );
}

export async function eliminarProductoDelCarrito(
  idProducto: number
): Promise<void> {
  await apiRequest<void>(`/api/Carrito/mio/productos/${idProducto}`, {
    method: 'DELETE',
    errorMessage: 'No se pudo eliminar el producto del carrito.',
  });
}
