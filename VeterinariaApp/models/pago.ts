export interface PagoCreacionResponse {
  pagoId: number;
  url: string;
}

export interface Pago {
  idPago: number;
  idCliente: number;
  idVenta: number | null;
  origen: string;
  mercadoPagoOrderId: string | null;
  monto: number;
  moneda: string;
  estado: string;
  estadoMercadoPago: string | null;
  estadoDetalle: string | null;
  fechaCreacion: string;
  fechaActualizacion: string | null;
}
