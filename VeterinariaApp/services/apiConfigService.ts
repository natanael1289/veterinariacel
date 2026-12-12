import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '../constants/api';

const API_URL_KEY = 'tramana_api_url';

export async function obtenerApiUrl(): Promise<string> {
  const urlGuardada = await AsyncStorage.getItem(API_URL_KEY);

  console.log('URL guardada:', urlGuardada);
  console.log('URL predeterminada:', API_URL);

  return urlGuardada || API_URL;
}

export async function guardarApiUrl(url: string): Promise<void> {
  const urlNormalizada = url.trim().replace(/\/+$/, '');

  if (!urlNormalizada) {
    throw new Error('Ingresá una dirección de API.');
  }

  try {
    const urlValidada = new URL(urlNormalizada);

    if (
      urlValidada.protocol !== 'http:' &&
      urlValidada.protocol !== 'https:'
    ) {
      throw new Error();
    }
  } catch {
    throw new Error(
      'La dirección no es válida. Ejemplo: http://192.168.1.62:5080'
    );
  }

  await AsyncStorage.setItem(API_URL_KEY, urlNormalizada);
}