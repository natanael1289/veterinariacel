export interface Venta {
  idVenta: number;
  fecha: string;
  total: number;
  idCliente: number | null;
  nombreCliente: string | null;
}
