export interface Turno {
  idTurno: number;
  fecha: string;
  hora: string;
  estado: string;
  tipoTurno: string;
  motivo: string | null;
  idMascota: number;
  nombreMascota: string | null;
  nombreCliente: string | null;
  idServicio: number | null;
  nombreServicio: string | null;
  idVeterinario: number | null;
  nombreVeterinario: string | null;
}

export interface TurnoClienteCreate {
  fecha: string;
  hora: string;
  tipoTurno: 'Consulta' | 'Servicio';
  motivo?: string | null;
  idMascota: number;
  idServicio?: number | null;
  idVeterinario?: number | null;
}

export interface TurnoAdminCreate {
  fecha: string;
  hora: string;
  estado: string;
  tipoTurno: 'Consulta' | 'Servicio';
  motivo?: string | null;
  idMascota: number;
  idServicio?: number | null;
  idVeterinario?: number | null;
}

export type TurnoAdminUpdate = TurnoAdminCreate;

export const ESTADOS_TURNO = [
  'Pendiente',
  'Confirmado',
  'Atendido',
  'Realizado',
  'Cancelado',
] as const;

export const TIPOS_TURNO = ['Consulta', 'Servicio'] as const;
