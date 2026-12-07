export interface Proveedor {
  idProveedor: number;
  nombre: string;
  telefono: string | null;
  mail: string | null;
  direccion: string | null;
}

export interface ProveedorCreate {
  nombre: string;
  telefono?: string | null;
  mail?: string | null;
  direccion?: string | null;
}

export type ProveedorUpdate = ProveedorCreate;
