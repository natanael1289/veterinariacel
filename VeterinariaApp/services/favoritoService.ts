import { apiRequest } from './apiClient';
import type { Favorito } from '../models/favorito';

export async function obtenerMisFavoritos(): Promise<Favorito[]> {
  return await apiRequest<Favorito[]>('/api/Favorito/mios', {
    errorMessage: 'No se pudieron cargar tus favoritos.',
  });
}

export async function agregarFavorito(idProducto: number): Promise<Favorito> {
  return await apiRequest<Favorito>('/api/Favorito/mi-favorito', {
    method: 'POST',
    body: { idProducto },
    errorMessage: 'No se pudo agregar el producto a favoritos.',
  });
}

export async function quitarFavorito(idProducto: number): Promise<void> {
  await apiRequest<void>(`/api/Favorito/mi-favorito/${idProducto}`, {
    method: 'DELETE',
    errorMessage: 'No se pudo quitar el producto de favoritos.',
  });
}
