export interface DetalleCarrito {
  idDetalleCarrito: number;
  idCarrito: number;
  idProducto: number;
  nombreProducto: string;
  imageUrl: string | null;
  precioVenta: number;
  cantidad: number;
  subtotal: number;
}

export interface Carrito {
  idCarrito: number;
  idCliente: number;
  nombreCliente: string;
  fechaCreacion: string;
  detalles: DetalleCarrito[];
  total: number;
}
