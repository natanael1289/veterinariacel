export interface ServicioMascota {
  idServicioMascota: number;
  fecha: string;
  precio: number;
  observaciones: string | null;
  idMascota: number;
  nombreMascota: string;
  idServicio: number;
  nombreServicio: string;
  idEmpleado: number;
  nombreEmpleado: string;
}

export interface ServicioMascotaCreate {
  fecha: string;
  precio: number;
  observaciones?: string | null;
  idMascota: number;
  idServicio: number;
  idEmpleado: number;
}

export type ServicioMascotaUpdate = ServicioMascotaCreate;
