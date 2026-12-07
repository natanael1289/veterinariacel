export interface Receta {
  idReceta: number;
  fecha: string;
  indicaciones: string | null;
  nombreMascota: string;
  idConsulta: number;
}

export interface RecetaCreate {
  fecha: string;
  indicaciones?: string | null;
  idConsulta: number;
}

export type RecetaUpdate = RecetaCreate;
