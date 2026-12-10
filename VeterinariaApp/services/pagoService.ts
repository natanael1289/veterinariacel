import { apiRequest } from './apiClient';
import type { Pago, PagoCreacionResponse } from '../models/pago';

export async function crearPagoCarrito(): Promise<PagoCreacionResponse> {
  return await apiRequest<PagoCreacionResponse>('/api/Pagos/carrito', {
    method: 'POST',
    body: {},
    errorMessage: 'No se pudo iniciar el pago con Mercado Pago.',
  });
}

export async function sincronizarPago(idPago: number): Promise<Pago> {
  return await apiRequest<Pago>(`/api/Pagos/${idPago}/sincronizar`, {
    method: 'POST',
    body: {},
    errorMessage: 'No se pudo consultar el estado del pago.',
  });
}

export async function obtenerMisPagos(): Promise<Pago[]> {
  return await apiRequest<Pago[]>('/api/Pagos/mios', {
    errorMessage: 'No se pudieron cargar tus pagos.',
  });
}
