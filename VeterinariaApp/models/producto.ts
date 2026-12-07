export interface ProductoCatalogo {
  idProducto: number;
  nombre: string;
  descripcion: string | null;
  precioVenta: number;
  nombreCategoria: string;
  disponible: boolean;
  imageUrl: string | null;
}

export interface ProductoAdmin {
  idProducto: number;
  nombre: string;
  descripcion: string | null;
  costoCompra: number;
  precioVenta: number;
  stock: number;
  idCategoria: number;
  nombreCategoria: string;
  imageUrl: string | null;
}

export interface ProductoCreate {
  nombre: string;
  descripcion?: string | null;
  costoCompra: number;
  precioVenta: number;
  stock: number;
  idCategoria: number;
}

export type ProductoUpdate = ProductoCreate;
