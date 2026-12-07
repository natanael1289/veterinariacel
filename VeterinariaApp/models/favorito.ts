export interface Favorito {
  idFavorito: number;
  idCliente: number;
  nombreCliente: string;
  idProducto: number;
  nombreProducto: string;
  precioVenta: number;
  imageUrl: string | null;
}
