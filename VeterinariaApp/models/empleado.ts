export interface Empleado {
  idEmpleado: number;
  nombre: string;
  apellido: string;
  documento: string | null;
  telefono: string;
  mail: string | null;
  cargo: string;
}

export interface EmpleadoCreate {
  nombre: string;
  apellido: string;
  documento?: string | null;
  telefono: string;
  mail?: string | null;
  cargo: string;
}

export type EmpleadoUpdate = EmpleadoCreate;

export interface EmpleadoConPerfilCreate {
  empleado: EmpleadoCreate;
  especialidad?: string | null;
  matricula?: string | null;
}

export interface EmpleadoConPerfilUpdate {
  empleado: EmpleadoUpdate;
  especialidad?: string | null;
  matricula?: string | null;
}

export function nombreCompletoEmpleado(
  empleado: Pick<Empleado, 'nombre' | 'apellido'> | null | undefined
): string {
  if (!empleado) {
    return 'Empleado';
  }

  return `${empleado.nombre} ${empleado.apellido}`.trim();
}
