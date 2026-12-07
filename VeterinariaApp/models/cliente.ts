export interface Cliente {
  idCliente: number;
  nombre: string;
  segundoNombre: string;
  apellido: string;
  segundoApellido: string;
  documento: string | null;
  telefono: string;
  mail: string | null;
  direccion: string | null;
  puntos: number;
}

export interface ClienteCreate {
  nombre: string;
  segundoNombre?: string | null;
  apellido: string;
  segundoApellido?: string | null;
  documento?: string | null;
  telefono: string;
  mail?: string | null;
  direccion?: string | null;
}

export type ClienteUpdate = ClienteCreate;
