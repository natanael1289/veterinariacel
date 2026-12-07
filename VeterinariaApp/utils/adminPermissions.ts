export type RolAdmin =
  | 'Administrador'
  | 'Recepcionista'
  | 'Veterinario'
  | 'Empleado';

export type ModuloAdmin =
  | 'panel'
  | 'turnos'
  | 'clientes'
  | 'mascotas'
  | 'productos'
  | 'categorias'
  | 'vacunaciones'
  | 'vacunas'
  | 'consultas'
  | 'tiposConsulta'
  | 'recetas'
  | 'tiposServicio'
  | 'serviciosRealizados'
  | 'proveedores'
  | 'compras'
  | 'gastos'
  | 'ventas'
  | 'cargos'
  | 'empleados'
  | 'contrataciones'
  | 'usuarios';

export interface PermisoModulo {
  ver: RolAdmin[];
  crear: RolAdmin[];
  editar: RolAdmin[];
  eliminar: RolAdmin[];
}

const TODOS: RolAdmin[] = [
  'Administrador',
  'Recepcionista',
  'Veterinario',
  'Empleado',
];

export const PERMISOS_ADMIN: Record<ModuloAdmin, PermisoModulo> = {
  panel: {
    ver: TODOS,
    crear: [],
    editar: [],
    eliminar: [],
  },
  turnos: {
    ver: ['Administrador', 'Recepcionista', 'Veterinario'],
    crear: ['Administrador', 'Recepcionista'],
    editar: ['Administrador', 'Recepcionista'],
    eliminar: ['Administrador', 'Recepcionista'],
  },
  clientes: {
    ver: ['Administrador', 'Recepcionista', 'Empleado'],
    crear: ['Administrador', 'Recepcionista', 'Empleado'],
    // La API solo permite editar clientes a Empleado y Administrador.
    editar: ['Administrador', 'Empleado'],
    eliminar: ['Administrador', 'Recepcionista', 'Empleado'],
  },
  mascotas: {
    ver: ['Administrador', 'Recepcionista', 'Veterinario'],
    crear: ['Administrador', 'Recepcionista'],
    editar: ['Administrador', 'Recepcionista', 'Veterinario'],
    eliminar: ['Administrador', 'Recepcionista'],
  },
  productos: {
    ver: ['Administrador', 'Recepcionista', 'Veterinario'],
    crear: ['Administrador', 'Recepcionista'],
    editar: ['Administrador', 'Recepcionista'],
    eliminar: ['Administrador'],
  },
  categorias: {
    ver: ['Administrador', 'Recepcionista'],
    crear: ['Administrador', 'Recepcionista'],
    editar: ['Administrador', 'Recepcionista'],
    eliminar: ['Administrador'],
  },
  vacunaciones: {
    ver: ['Administrador', 'Recepcionista', 'Veterinario'],
    crear: ['Administrador', 'Veterinario'],
    editar: ['Administrador', 'Veterinario'],
    eliminar: ['Administrador'],
  },
  vacunas: {
    ver: ['Administrador', 'Recepcionista', 'Veterinario'],
    crear: ['Administrador', 'Recepcionista', 'Veterinario'],
    editar: ['Administrador', 'Recepcionista', 'Veterinario'],
    eliminar: ['Administrador'],
  },
  consultas: {
    ver: ['Administrador', 'Recepcionista', 'Veterinario'],
    crear: ['Administrador', 'Recepcionista', 'Veterinario'],
    editar: ['Administrador', 'Recepcionista', 'Veterinario'],
    eliminar: ['Administrador', 'Recepcionista', 'Veterinario'],
  },
  tiposConsulta: {
    ver: ['Administrador', 'Recepcionista', 'Veterinario'],
    crear: ['Administrador', 'Recepcionista'],
    editar: ['Administrador', 'Recepcionista'],
    eliminar: ['Administrador'],
  },
  recetas: {
    ver: ['Administrador', 'Recepcionista', 'Veterinario'],
    crear: ['Administrador', 'Veterinario'],
    editar: ['Administrador', 'Veterinario'],
    eliminar: ['Administrador'],
  },
  tiposServicio: {
    ver: ['Administrador', 'Recepcionista', 'Veterinario'],
    crear: ['Administrador', 'Recepcionista'],
    editar: ['Administrador', 'Recepcionista'],
    eliminar: ['Administrador', 'Recepcionista'],
  },
  serviciosRealizados: {
    ver: ['Administrador', 'Recepcionista', 'Veterinario'],
    crear: ['Administrador', 'Recepcionista', 'Veterinario'],
    editar: ['Administrador', 'Recepcionista', 'Veterinario'],
    eliminar: ['Administrador', 'Recepcionista', 'Veterinario'],
  },
  proveedores: {
    ver: ['Administrador', 'Recepcionista'],
    crear: ['Administrador', 'Recepcionista'],
    editar: ['Administrador', 'Recepcionista'],
    eliminar: ['Administrador'],
  },
  compras: {
    ver: ['Administrador', 'Recepcionista'],
    crear: ['Administrador', 'Recepcionista'],
    editar: ['Administrador', 'Recepcionista'],
    eliminar: ['Administrador'],
  },
  gastos: {
    ver: ['Administrador', 'Recepcionista'],
    crear: ['Administrador', 'Recepcionista'],
    editar: ['Administrador'],
    eliminar: ['Administrador'],
  },
  ventas: {
    ver: ['Administrador', 'Recepcionista'],
    crear: [],
    editar: [],
    eliminar: ['Administrador'],
  },
  cargos: {
    ver: ['Administrador'],
    crear: ['Administrador'],
    editar: ['Administrador'],
    eliminar: [],
  },
  empleados: {
    ver: ['Administrador', 'Recepcionista'],
    crear: ['Administrador'],
    editar: ['Administrador'],
    eliminar: [],
  },
  contrataciones: {
    ver: ['Administrador'],
    crear: ['Administrador'],
    editar: ['Administrador'],
    eliminar: [],
  },
  usuarios: {
    ver: ['Administrador'],
    crear: ['Administrador'],
    editar: ['Administrador'],
    eliminar: [],
  },
};

export function esRolAdmin(valor: string | null | undefined): valor is RolAdmin {
  return (
    valor === 'Administrador' ||
    valor === 'Recepcionista' ||
    valor === 'Veterinario' ||
    valor === 'Empleado'
  );
}

export function esAdministrador(rol: RolAdmin | null | undefined): boolean {
  return rol === 'Administrador';
}

function incluye(roles: RolAdmin[], rol: RolAdmin | null | undefined): boolean {
  return rol != null && roles.includes(rol);
}

export function puedeVer(
  rol: RolAdmin | null | undefined,
  modulo: ModuloAdmin
): boolean {
  return incluye(PERMISOS_ADMIN[modulo].ver, rol);
}

export function puedeCrear(
  rol: RolAdmin | null | undefined,
  modulo: ModuloAdmin
): boolean {
  return incluye(PERMISOS_ADMIN[modulo].crear, rol);
}

export function puedeEditar(
  rol: RolAdmin | null | undefined,
  modulo: ModuloAdmin
): boolean {
  return incluye(PERMISOS_ADMIN[modulo].editar, rol);
}

export function puedeEliminar(
  rol: RolAdmin | null | undefined,
  modulo: ModuloAdmin
): boolean {
  return incluye(PERMISOS_ADMIN[modulo].eliminar, rol);
}

export function puedeGestionar(
  rol: RolAdmin | null | undefined,
  modulo: ModuloAdmin
): boolean {
  return (
    puedeCrear(rol, modulo) ||
    puedeEditar(rol, modulo) ||
    puedeEliminar(rol, modulo)
  );
}
