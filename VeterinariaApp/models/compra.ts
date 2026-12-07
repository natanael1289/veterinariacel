export interface Compra {
  idCompra: number;
  fecha: string;
  total: number;
  idProveedor: number;
  nombreProveedor: string;
}

export interface CompraCreate {
  fecha: string;
  total: number;
  idProveedor: number;
}

export type CompraUpdate = CompraCreate;
