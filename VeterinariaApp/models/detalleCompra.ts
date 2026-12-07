export interface DetalleCompra {
  idDetalleCompra: number;
  idCompra: number;
  idProducto: number;
  nombreProducto: string;
  cantidad: number;
  precioCompra: number;
  subtotal: number;
}

export interface DetalleCompraCreate {
  idCompra: number;
  idProducto: number;
  cantidad: number;
  precioCompra: number;
}

export interface DetalleCompraUpdate {
  idCompra: number;
  idProducto: number;
  cantidad: number;
  precioCompra: number;
}
