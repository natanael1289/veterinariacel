export interface Gasto {
  idGasto: number;
  fecha: string;
  concepto: string;
  importe: number;
  tipoGasto: string;
}

export interface GastoCreate {
  fecha: string;
  concepto: string;
  importe: number;
  tipoGasto: string;
}

export type GastoUpdate = GastoCreate;

export const TIPOS_GASTO = [
  'Insumos',
  'Servicios',
  'Sueldos',
  'Mantenimiento',
  'Impuestos',
  'Alquiler',
  'Marketing',
  'Otros',
] as const;
