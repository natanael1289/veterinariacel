export interface Vacuna {
  idVacuna: number;
  nombre: string;
  descripcion: string | null;
  duracionMeses: number | null;
  precio: number;
}

export interface VacunaCreate {
  nombre: string;
  descripcion?: string | null;
  duracionMeses?: number | null;
  precio: number;
}

export type VacunaUpdate = VacunaCreate;
