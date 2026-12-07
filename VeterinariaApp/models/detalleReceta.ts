export interface DetalleReceta {
  idDetalleReceta: number;
  idReceta: number;
  idProducto: number;
  nombreProducto: string;
  cantidad: number;
  dosis: string | null;
  frecuencia: string | null;
  duracion: string | null;
}

export interface DetalleRecetaCreate {
  idReceta: number;
  idProducto: number;
  cantidad: number;
  dosis?: string | null;
  frecuencia?: string | null;
  duracion?: string | null;
}

export interface DetalleRecetaUpdate {
  idProducto: number;
  cantidad: number;
  dosis?: string | null;
  frecuencia?: string | null;
  duracion?: string | null;
}
