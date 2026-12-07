import * as ImagePicker from 'expo-image-picker';

import { apiRequest, apiUploadFile, ApiError } from './apiClient';
import type {
  Mascota,
  MascotaAdminCreate,
  MascotaAdminUpdate,
  MascotaCreate,
  MascotaUpdate,
} from '../models/mascota';

export async function obtenerMisMascotas(): Promise<Mascota[]> {
  return await apiRequest<Mascota[]>('/api/Mascota/mis-mascotas', {
    errorMessage: 'No se pudieron cargar tus mascotas.',
  });
}

export async function registrarMiMascota(
  datos: MascotaCreate
): Promise<Mascota> {
  return await apiRequest<Mascota>('/api/Mascota/mi-mascota', {
    method: 'POST',
    body: datos,
    errorMessage: 'No se pudo registrar la mascota.',
  });
}

export async function obtenerMascotaPorId(
  idMascota: number
): Promise<Mascota> {
  try {
    return await apiRequest<Mascota>(`/api/Mascota/${idMascota}`, {
      errorMessage: 'No se pudo cargar la mascota.',
    });
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      throw new Error('No se encontró la mascota.');
    }

    throw error;
  }
}

export async function actualizarMascota(
  idMascota: number,
  datos: MascotaUpdate
): Promise<Mascota> {
  return await apiRequest<Mascota>(`/api/Mascota/${idMascota}`, {
    method: 'PUT',
    body: datos,
    errorMessage: 'No se pudieron guardar los cambios.',
  });
}

export async function subirImagenMascota(
  idMascota: number,
  imagen: ImagePicker.ImagePickerAsset
): Promise<void> {
  await apiUploadFile(`/api/Mascota/${idMascota}/imagen`, imagen.uri, {
    fieldName: 'file',
    mimeType: imagen.mimeType || 'image/jpeg',
    errorMessage: 'No se pudo subir la fotografía.',
  });
}

export async function obtenerMascotas(): Promise<Mascota[]> {
  return await apiRequest<Mascota[]>('/api/Mascota', {
    errorMessage: 'No se pudieron cargar las mascotas.',
  });
}

export async function crearMascotaAdmin(
  datos: MascotaAdminCreate
): Promise<Mascota> {
  return await apiRequest<Mascota>('/api/Mascota', {
    method: 'POST',
    body: datos,
    errorMessage: 'No se pudo registrar la mascota.',
  });
}

export async function actualizarMascotaAdmin(
  idMascota: number,
  datos: MascotaAdminUpdate
): Promise<Mascota> {
  return await actualizarMascota(idMascota, datos);
}

export async function eliminarMascota(idMascota: number): Promise<void> {
  await apiRequest<void>(`/api/Mascota/${idMascota}`, {
    method: 'DELETE',
    errorMessage: 'No se pudo eliminar la mascota.',
  });
}
