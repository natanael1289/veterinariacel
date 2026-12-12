import * as FileSystem from 'expo-file-system/legacy';

import { obtenerApiUrl } from './apiConfigService';
import { obtenerToken } from './sessionStorage';

export class ApiError extends Error {
  readonly status: number;

  constructor(mensaje: string, status: number) {
    super(mensaje);
    this.name = 'ApiError';
    this.status = status;
  }
}

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

export interface ApiRequestOptions {
  method?: HttpMethod;
  body?: unknown;
  auth?: boolean;
  headers?: Record<string, string>;
  errorMessage?: string;
}

export interface ApiUploadOptions {
  fieldName?: string;
  mimeType?: string;
  errorMessage?: string;
}

async function obtenerMensajeError(
  respuesta: Response,
  mensajePorDefecto: string
): Promise<string> {
  try {
    const texto = await respuesta.text();

    if (!texto.trim()) {
      return mensajePorDefecto;
    }

    try {
      const datos = JSON.parse(texto);

      if (typeof datos === 'string' && datos.trim()) {
        return datos;
      }

      if (datos && typeof datos === 'object') {
        const error = datos as {
          mensaje?: string;
          title?: string;
          Message?: string;
          errors?: Record<string, string[]>;
        };

        if (error.errors && typeof error.errors === 'object') {
          const mensajes = Object.values(error.errors)
            .flat()
            .filter(
              (valor): valor is string =>
                typeof valor === 'string' && valor.trim() !== ''
            );

          if (mensajes.length > 0) {
            return mensajes.join(' ');
          }
        }

        return error.mensaje || error.title || error.Message || texto;
      }
    } catch {
      return texto;
    }

    return texto;
  } catch {
    return mensajePorDefecto;
  }
}

function mensajeSegunEstado(
  status: number,
  mensajePorDefecto: string
): string {
  if (status === 401) {
    return 'Tu sesión expiró. Iniciá sesión nuevamente.';
  }

  return mensajePorDefecto;
}

export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {}
): Promise<T> {
  const {
    method = 'GET',
    body,
    auth = true,
    headers = {},
    errorMessage = 'Ocurrió un error al comunicarse con el servidor.',
  } = options;

  const apiUrl = await obtenerApiUrl();
  const token = auth ? await obtenerToken() : null;

  if (auth && !token) {
    throw new ApiError(
      'No hay una sesión activa. Iniciá sesión nuevamente.',
      401
    );
  }

  const respuesta = await fetch(`${apiUrl}${path}`, {
    method,
    headers: {
      Accept: 'application/json',
      ...(body !== undefined
        ? { 'Content-Type': 'application/json' }
        : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });

  if (!respuesta.ok) {
    const mensaje = await obtenerMensajeError(
      respuesta,
      mensajeSegunEstado(respuesta.status, errorMessage)
    );

    throw new ApiError(mensaje, respuesta.status);
  }

  if (respuesta.status === 204) {
    return undefined as T;
  }

  const texto = await respuesta.text();

  if (!texto) {
    return undefined as T;
  }

  try {
    return JSON.parse(texto) as T;
  } catch {
    return texto as unknown as T;
  }
}

export async function apiUploadFile(
  path: string,
  fileUri: string,
  options: ApiUploadOptions = {}
): Promise<void> {
  const {
    fieldName = 'file',
    mimeType = 'image/jpeg',
    errorMessage = 'No se pudo subir el archivo.',
  } = options;

  const token = await obtenerToken();

  if (!token) {
    throw new ApiError(
      'No hay una sesión activa. Iniciá sesión nuevamente.',
      401
    );
  }

  const apiUrl = await obtenerApiUrl();
  const respuesta = await FileSystem.uploadAsync(
    `${apiUrl}${path}`,
    fileUri,
    {
      httpMethod: 'POST',
      uploadType: FileSystem.FileSystemUploadType.MULTIPART,
      fieldName,
      mimeType,
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  if (respuesta.status < 200 || respuesta.status >= 300) {
    let mensaje = mensajeSegunEstado(respuesta.status, errorMessage);

    try {
      const datos = JSON.parse(respuesta.body);

      if (typeof datos === 'string' && datos.trim()) {
        mensaje = datos;
      } else if (datos && typeof datos === 'object') {
        mensaje = datos.mensaje || datos.title || datos.Message || mensaje;
      }
    } catch {
      if (respuesta.body) {
        mensaje = respuesta.body;
      }
    }

    throw new ApiError(mensaje, respuesta.status);
  }
}
