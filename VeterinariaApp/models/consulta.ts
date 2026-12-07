export interface Consulta {
  idConsulta: number;
  fecha: string;
  motivo: string | null;
  diagnostico: string | null;
  tratamiento: string | null;
  observaciones: string | null;
  precio: number;
  idMascota: number;
  idVeterinario: number;
  idTipoConsulta: number;
  idTurno: number | null;
}

export interface ConsultaCreate {
  fecha: string;
  motivo?: string | null;
  diagnostico?: string | null;
  tratamiento?: string | null;
  observaciones?: string | null;
  precio: number;
  idMascota: number;
  idVeterinario: number;
  idTipoConsulta: number;
  idTurno?: number | null;
}

export type ConsultaUpdate = ConsultaCreate;
