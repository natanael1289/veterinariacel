export interface Mascota {
  idMascota: number;
  nombre: string;
  especie: string;
  raza: string | null;
  sexo: string | null;
  fechaNacimiento: string | null;
  peso: number | null;
  observaciones: string | null;
  imageUrl: string | null;
  imageKey: string | null;
  idCliente: number;
  nombreCliente?: string | null;
}

export interface MascotaCreate {
  nombre: string;
  especie: string;
  raza?: string | null;
  sexo?: string | null;
  fechaNacimiento?: string | null;
  peso?: number | null;
  observaciones?: string | null;
}

export interface MascotaUpdate extends MascotaCreate {
  idCliente: number;
}

export interface MascotaAdminCreate extends MascotaCreate {
  idCliente: number;
}

export type MascotaAdminUpdate = MascotaAdminCreate;
