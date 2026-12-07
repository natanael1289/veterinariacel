export interface TipoConsulta {
  idTipoConsulta: number;
  nombre: string;
  descripcion: string | null;
  precio: number;
}

export interface TipoConsultaCreate {
  nombre: string;
  descripcion?: string | null;
  precio: number;
}

export type TipoConsultaUpdate = TipoConsultaCreate;
