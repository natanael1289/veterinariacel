import * as ImagePicker from 'expo-image-picker';

import { apiRequest, apiUploadFile, ApiError } from './apiClient';
import type {
  ProductoAdmin,
  ProductoCatalogo,
  ProductoCreate,
  ProductoUpdate,
} from '../models/producto';

export async function obtenerCatalogo(): Promise<ProductoCatalogo[]> {
  return await apiRequest<ProductoCatalogo[]>('/api/Producto/publico', {
    auth: false,
    errorMessage: 'No se pudo cargar el catálogo de productos.',
  });
}

export async function obtenerProductosAdmin(): Promise<ProductoAdmin[]> {
  return await apiRequest<ProductoAdmin[]>('/api/Producto', {
    errorMessage: 'No se pudieron cargar los productos.',
  });
}

export async function obtenerProductoPorId(
  idProducto: number
): Promise<ProductoAdmin> {
  try {
    return await apiRequest<ProductoAdmin>(`/api/Producto/${idProducto}`, {
      errorMessage: 'No se pudo cargar el producto.',
    });
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      throw new Error('El producto no existe.');
    }

    throw error;
  }
}

export async function crearProducto(
  datos: ProductoCreate
): Promise<ProductoAdmin> {
  return await apiRequest<ProductoAdmin>('/api/Producto', {
    method: 'POST',
    body: datos,
    errorMessage: 'No se pudo crear el producto.',
  });
}

export async function actualizarProducto(
  idProducto: number,
  datos: ProductoUpdate
): Promise<ProductoAdmin> {
  return await apiRequest<ProductoAdmin>(`/api/Producto/${idProducto}`, {
    method: 'PUT',
    body: datos,
    errorMessage: 'No se pudo actualizar el producto.',
  });
}

export async function eliminarProducto(idProducto: number): Promise<void> {
  await apiRequest<void>(`/api/Producto/${idProducto}`, {
    method: 'DELETE',
    errorMessage: 'No se pudo eliminar el producto.',
  });
}

export async function subirImagenProducto(
  idProducto: number,
  imagen: ImagePicker.ImagePickerAsset
): Promise<void> {
  await apiUploadFile(`/api/Producto/${idProducto}/imagen`, imagen.uri, {
    fieldName: 'file',
    mimeType: imagen.mimeType || 'image/jpeg',
    errorMessage: 'No se pudo subir la imagen del producto.',
  });
}
