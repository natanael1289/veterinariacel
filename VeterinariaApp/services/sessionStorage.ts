import * as SecureStore from 'expo-secure-store';

import type { UsuarioAutenticado } from '../models/auth';

const TOKEN_KEY = 'tramana_access_token';
const USER_KEY = 'tramana_user';

export async function guardarSesion(
  usuario: UsuarioAutenticado
): Promise<void> {
  await SecureStore.setItemAsync(TOKEN_KEY, usuario.token);
  await SecureStore.setItemAsync(USER_KEY, JSON.stringify(usuario));
}

export async function obtenerToken(): Promise<string | null> {
  return await SecureStore.getItemAsync(TOKEN_KEY);
}

export async function obtenerUsuario(): Promise<UsuarioAutenticado | null> {
  const datos = await SecureStore.getItemAsync(USER_KEY);

  if (!datos) {
    return null;
  }

  return JSON.parse(datos) as UsuarioAutenticado;
}

export async function actualizarUsuarioGuardado(
  cambios: Partial<UsuarioAutenticado>
): Promise<void> {
  const actual = await obtenerUsuario();

  if (!actual) {
    return;
  }

  const actualizado: UsuarioAutenticado = { ...actual, ...cambios };

  await SecureStore.setItemAsync(USER_KEY, JSON.stringify(actualizado));
}

export async function cerrarSesion(): Promise<void> {
  await SecureStore.deleteItemAsync(TOKEN_KEY);
  await SecureStore.deleteItemAsync(USER_KEY);
}
