export interface DetalleVenta {
  idDetalleVenta: number;
  idVenta: number;
  idProducto: number;
  nombreProducto: string;
  cantidad: number;
  precioVenta: number;
  subtotal: number;
}
