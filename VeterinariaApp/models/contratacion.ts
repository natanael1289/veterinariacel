export interface Contratacion {
  idContratacion: number;
  idEmpleado: number;
  fechaInicio: string;
  fechaFin: string | null;
  sueldo: number;
  tipoContrato: string;
}

export interface ContratacionCreate {
  idEmpleado: number;
  fechaInicio: string;
  fechaFin?: string | null;
  sueldo: number;
  tipoContrato: string;
}

export interface ContratacionUpdate {
  fechaInicio: string;
  fechaFin?: string | null;
  sueldo: number;
  tipoContrato: string;
}

export type EstadoContratacion = 'Programada' | 'Vigente' | 'Finalizada';

export function estadoContratacion(
  contratacion: Pick<Contratacion, 'fechaInicio' | 'fechaFin'>
): EstadoContratacion {
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);

  const inicio = new Date(`${contratacion.fechaInicio}T12:00:00`);

  if (inicio.getTime() > hoy.getTime()) {
    return 'Programada';
  }

  if (!contratacion.fechaFin) {
    return 'Vigente';
  }

  const fin = new Date(`${contratacion.fechaFin}T12:00:00`);

  return fin.getTime() >= hoy.getTime() ? 'Vigente' : 'Finalizada';
}
