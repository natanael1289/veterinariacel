export interface Servicio {
  idServicio: number;
  nombre: string;
  descripcion: string | null;
  precio: number;
}

export interface ServicioCreate {
  nombre: string;
  descripcion?: string | null;
  precio: number;
}

export type ServicioUpdate = ServicioCreate;

export interface Veterinario {
  idEmpleado: number;
  nombreEmpleado: string | null;
  apellidoEmpleado: string | null;
  especialidad: string | null;
  matricula: string | null;
}
