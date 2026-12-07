export interface Resena {
  idResena: number;
  idCliente: number;
  nombreCliente: string;
  idServicioMascota: number | null;
  idConsulta: number | null;
  nombreServicio: string | null;
  nombreConsulta: string | null;
  calificacion: number;
  comentario: string | null;
  fecha: string;
}

export interface ResenaClienteCreate {
  idServicioMascota?: number | null;
  idConsulta?: number | null;
  calificacion: number;
  comentario?: string | null;
}

export type ResenaClienteUpdate = ResenaClienteCreate;

export function referenciaResena(resena: Resena): string {
  return (
    resena.nombreServicio ??
    resena.nombreConsulta ??
    'Atención en Tramana'
  );
}

export function estrellasResena(calificacion: number): string {
  const llenas = Math.max(0, Math.min(5, Math.round(calificacion)));

  return `${'★'.repeat(llenas)}${'☆'.repeat(5 - llenas)}`;
}
