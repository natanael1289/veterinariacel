export interface Cargo {
  idCargo: number;
  nombre: string;
  descripcion: string | null;
  activo: boolean;
  cantidadEmpleados: number;
}

export interface CargoCreate {
  nombre: string;
  descripcion?: string | null;
}

export interface CargoUpdate {
  descripcion?: string | null;
  activo: boolean;
}

export const CARGOS_BASE = ['Veterinario', 'Recepcionista'] as const;

export function esCargoBase(nombre: string): boolean {
  return CARGOS_BASE.some((cargo) => cargo === nombre);
}
