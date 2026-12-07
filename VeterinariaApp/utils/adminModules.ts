import type { ModuloAdmin } from './adminPermissions';

export interface ModuloAdminInfo {
  id: ModuloAdmin;
  titulo: string;
  descripcion: string;
  icono: string;
  ruta: string;
  grupo: string;
}

export const GRUPOS_ADMIN = [
  'Operación diaria',
  'Gestión',
  'Prevención',
  'Tienda',
  'Finanzas',
  'Personal',
] as const;

export const MODULOS_ADMIN: ModuloAdminInfo[] = [
  {
    id: 'turnos',
    titulo: 'Turnos',
    descripcion: 'Agenda, confirmación y estados.',
    icono: '▦',
    ruta: '/admin/turnos',
    grupo: 'Operación diaria',
  },
  {
    id: 'mascotas',
    titulo: 'Mascotas',
    descripcion: 'Datos de mascotas.',
    icono: '🐾',
    ruta: '/admin/mascotas',
    grupo: 'Operación diaria',
  },
  {
    id: 'clientes',
    titulo: 'Clientes',
    descripcion: 'Clientes y datos de contacto.',
    icono: '♙',
    ruta: '/admin/clientes',
    grupo: 'Gestión',
  },
  {
    id: 'vacunaciones',
    titulo: 'Vacunaciones',
    descripcion: 'Aplicaciones y próximas dosis.',
    icono: '✚',
    ruta: '/admin/vacunaciones',
    grupo: 'Prevención',
  },
  {
    id: 'vacunas',
    titulo: 'Vacunas',
    descripcion: 'Catálogo de vacunas disponibles.',
    icono: '💉',
    ruta: '/admin/vacunas',
    grupo: 'Prevención',
  },
  {
    id: 'productos',
    titulo: 'Productos',
    descripcion: 'Stock, precios y catálogo.',
    icono: '▤',
    ruta: '/admin/productos',
    grupo: 'Tienda',
  },
  {
    id: 'categorias',
    titulo: 'Categorías',
    descripcion: 'Organización de productos.',
    icono: '▥',
    ruta: '/admin/categorias',
    grupo: 'Tienda',
  },
  {
    id: 'consultas',
    titulo: 'Consultas',
    descripcion: 'Diagnósticos, tratamientos y precios.',
    icono: '🩺',
    ruta: '/admin/consultas',
    grupo: 'Operación diaria',
  },
  {
    id: 'recetas',
    titulo: 'Recetas',
    descripcion: 'Indicaciones y medicamentos.',
    icono: '℞',
    ruta: '/admin/recetas',
    grupo: 'Operación diaria',
  },
  {
    id: 'serviciosRealizados',
    titulo: 'Servicios',
    descripcion: 'Lista de servicios realizados o pendientes.',
    icono: '🧾',
    ruta: '/admin/servicios-realizados',
    grupo: 'Operación diaria',
  },
  {
    id: 'tiposConsulta',
    titulo: 'Tipos de consulta',
    descripcion: 'Categorías y precios de consulta.',
    icono: '☰',
    ruta: '/admin/tipos-consulta',
    grupo: 'Gestión',
  },
  {
    id: 'tiposServicio',
    titulo: 'Tipos de servicio',
    descripcion: 'Catálogo de servicios y precios.',
    icono: '◇',
    ruta: '/admin/tipos-servicio',
    grupo: 'Gestión',
  },
  {
    id: 'proveedores',
    titulo: 'Proveedores',
    descripcion: 'Contactos y datos comerciales.',
    icono: '🚚',
    ruta: '/admin/proveedores',
    grupo: 'Tienda',
  },
  {
    id: 'compras',
    titulo: 'Compras',
    descripcion: 'Abastecimiento y stock.',
    icono: '🛒',
    ruta: '/admin/compras',
    grupo: 'Finanzas',
  },
  {
    id: 'gastos',
    titulo: 'Gastos',
    descripcion: 'Egresos operativos de la clínica.',
    icono: '💸',
    ruta: '/admin/gastos',
    grupo: 'Finanzas',
  },
  {
    id: 'ventas',
    titulo: 'Ventas',
    descripcion: 'Productos vendidos.',
    icono: '💳',
    ruta: '/admin/ventas',
    grupo: 'Finanzas',
  },
  {
    id: 'cargos',
    titulo: 'Cargos',
    descripcion: 'Puestos y funciones del equipo.',
    icono: '🗂️',
    ruta: '/admin/cargos',
    grupo: 'Personal',
  },
  {
    id: 'empleados',
    titulo: 'Empleados',
    descripcion: 'Datos del personal y contrataciones.',
    icono: '👥',
    ruta: '/admin/empleados',
    grupo: 'Personal',
  },
  {
    id: 'usuarios',
    titulo: 'Usuarios',
    descripcion: 'Cuentas, roles y accesos.',
    icono: '🔐',
    ruta: '/admin/usuarios',
    grupo: 'Personal',
  },
];
