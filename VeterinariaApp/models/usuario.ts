export const ROLES_USUARIO = [
  'Cliente',
  'Empleado',
  'Recepcionista',
  'Veterinario',
] as const;

export type RolUsuario = (typeof ROLES_USUARIO)[number];

export interface UsuarioAdmin {
  idUsuario: number;
  nombreUsuario: string;
  rol: string;
  idCliente: number | null;
  idEmpleado: number | null;
  activo: boolean;
}

export interface UsuarioCreate {
  nombreUsuario: string;
  passwordHash: string;
  rol: string;
  idCliente?: number | null;
  idEmpleado?: number | null;
}

export interface UsuarioUpdate {
  nombreUsuario: string;
  passwordHash?: string | null;
  rol: string;
  idCliente?: number | null;
  idEmpleado?: number | null;
  activo: boolean;
}

export function esRolUsuario(valor: string): valor is RolUsuario {
  return ROLES_USUARIO.some((rol) => rol === valor);
}
