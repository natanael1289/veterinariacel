export interface Vacunacion {
  idVacunacion: number;
  fecha: string;
  proximaFecha: string | null;
  precio: number;
  observaciones: string | null;
  idMascota: number;
  nombreMascota: string;
  especieMascota: string;
  idVacuna: number;
  nombreVacuna: string;
}

export interface VacunacionCreate {
  fecha: string;
  proximaFecha?: string | null;
  precio: number;
  observaciones?: string | null;
  idMascota: number;
  idVacuna: number;
}

export type VacunacionUpdate = VacunacionCreate;
