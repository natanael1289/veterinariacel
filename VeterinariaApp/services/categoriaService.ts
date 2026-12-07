import { apiRequest, ApiError } from './apiClient';
import type {
  Categoria,
  CategoriaCreate,
  CategoriaUpdate,
} from '../models/categoria';

export async function obtenerCategorias(): Promise<Categoria[]> {
  return await apiRequest<Categoria[]>('/api/CategoriaProducto', {
    errorMessage: 'No se pudieron cargar las categorías.',
  });
}

export async function obtenerCategoriaPorId(
  idCategoria: number
): Promise<Categoria> {
  try {
    return await apiRequest<Categoria>(`/api/CategoriaProducto/${idCategoria}`, {
      errorMessage: 'No se pudo cargar la categoría.',
    });
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      throw new Error('La categoría no existe.');
    }

    throw error;
  }
}

export async function crearCategoria(
  datos: CategoriaCreate
): Promise<Categoria> {
  return await apiRequest<Categoria>('/api/CategoriaProducto', {
    method: 'POST',
    body: datos,
    errorMessage: 'No se pudo crear la categoría.',
  });
}

export async function actualizarCategoria(
  idCategoria: number,
  datos: CategoriaUpdate
): Promise<Categoria> {
  return await apiRequest<Categoria>(
    `/api/CategoriaProducto/${idCategoria}`,
    {
      method: 'PUT',
      body: datos,
      errorMessage: 'No se pudo actualizar la categoría.',
    }
  );
}

export async function eliminarCategoria(idCategoria: number): Promise<void> {
  await apiRequest<void>(`/api/CategoriaProducto/${idCategoria}`, {
    method: 'DELETE',
    errorMessage: 'No se pudo eliminar la categoría.',
  });
}
