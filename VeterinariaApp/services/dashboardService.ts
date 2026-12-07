import { ApiError } from './apiClient';
import { obtenerClientes } from './clienteService';
import { obtenerMascotas } from './mascotaService';
import { obtenerTurnos } from './turnoService';
import { obtenerVacunaciones } from './vacunacionService';
import { obtenerProductosAdmin } from './productoService';
import { obtenerConsultas } from './consultaService';
import { obtenerCompras } from './compraService';
import { obtenerServiciosMascota } from './servicioMascotaService';
import { obtenerGastos } from './gastoService';
import { obtenerVentas } from './ventaService';

import type { Cliente } from '../models/cliente';
import type { Compra } from '../models/compra';
import type { Consulta } from '../models/consulta';
import type { Gasto } from '../models/gasto';
import type { Venta } from '../models/venta';
import type {
  GrupoServicio,
  MesImporte,
  ResumenDashboard,
} from '../models/dashboard';
import type { Mascota } from '../models/mascota';
import type { ProductoAdmin } from '../models/producto';
import type { ServicioMascota } from '../models/servicioMascota';
import type { Turno } from '../models/turno';
import type { Vacunacion } from '../models/vacunacion';
import { puedeVer, type RolAdmin } from '../utils/adminPermissions';
import { fechaISO, parseFecha } from '../utils/adminFormat';

const COLORES = [
  '#70439e',
  '#9665c1',
  '#ba8cdb',
  '#d7b4ef',
  '#a89bc9',
  '#e9d9f5',
];

const LIMITE_STOCK = 5;
const DIAS_VACUNAS = 7;

function describirError(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 401) {
      return 'Sesión expirada';
    }

    if (error.status === 403) {
      return 'Sin permisos para este módulo';
    }

    return `HTTP ${error.status}`;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return 'Error desconocido';
}

async function consultar<T>(
  modulo: string,
  obtener: () => Promise<T>,
  errores: string[]
): Promise<T | null> {
  try {
    return await obtener();
  } catch (error) {
    errores.push(`${modulo}: ${describirError(error)}`);
    return null;
  }
}

function sumarDias(fecha: Date, dias: number): Date {
  const resultado = new Date(fecha);
  resultado.setDate(resultado.getDate() + dias);
  return resultado;
}

export async function obtenerResumenDashboard(
  rol: RolAdmin
): Promise<ResumenDashboard> {
  const errores: string[] = [];

  const [clientes, mascotas, turnos, vacunaciones, productos, consultas, compras, servicios, gastos, ventas] =
    await Promise.all([
      puedeVer(rol, 'clientes')
        ? consultar<Cliente[]>('clientes', obtenerClientes, errores)
        : Promise.resolve<Cliente[] | null>(null),

      puedeVer(rol, 'mascotas')
        ? consultar<Mascota[]>('mascotas', obtenerMascotas, errores)
        : Promise.resolve<Mascota[] | null>(null),

      puedeVer(rol, 'turnos')
        ? consultar<Turno[]>('turnos', obtenerTurnos, errores)
        : Promise.resolve<Turno[] | null>(null),

      puedeVer(rol, 'vacunaciones')
        ? consultar<Vacunacion[]>(
            'vacunaciones',
            obtenerVacunaciones,
            errores
          )
        : Promise.resolve<Vacunacion[] | null>(null),

      puedeVer(rol, 'productos')
        ? consultar<ProductoAdmin[]>('productos', obtenerProductosAdmin, errores)
        : Promise.resolve<ProductoAdmin[] | null>(null),

      puedeVer(rol, 'turnos')
        ? consultar<Consulta[]>('consultas', obtenerConsultas, errores)
        : Promise.resolve<Consulta[] | null>(null),

      rol === 'Administrador' || rol === 'Recepcionista'
        ? consultar<Compra[]>('compras', obtenerCompras, errores)
        : Promise.resolve<Compra[] | null>(null),

      puedeVer(rol, 'turnos')
        ? consultar<ServicioMascota[]>(
            'servicios realizados',
            obtenerServiciosMascota,
            errores
          )
        : Promise.resolve<ServicioMascota[] | null>(null),

      rol === 'Administrador' || rol === 'Recepcionista'
        ? consultar<Gasto[]>('gastos', obtenerGastos, errores)
        : Promise.resolve<Gasto[] | null>(null),

      rol === 'Administrador' || rol === 'Recepcionista'
        ? consultar<Venta[]>('ventas', obtenerVentas, errores)
        : Promise.resolve<Venta[] | null>(null),
    ]);

  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);

  const inicioMes = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
  const finPeriodo = sumarDias(hoy, 1);
  const finVacunas = sumarDias(hoy, DIAS_VACUNAS + 1);

  const turnosHoy = (turnos ?? [])
    .filter((turno) => {
      const fecha = parseFecha(turno.fecha);

      if (!fecha) {
        return false;
      }

      return (
        fecha.getFullYear() === hoy.getFullYear() &&
        fecha.getMonth() === hoy.getMonth() &&
        fecha.getDate() === hoy.getDate()
      );
    })
    .sort((a, b) => (a.hora ?? '').localeCompare(b.hora ?? ''));

  const pendientesTotales = turnos
    ? turnos.filter(
        (turno) => (turno.estado ?? '').trim().toLowerCase() === 'pendiente'
      ).length
    : null;

  const ultimasVacunas = new Map<string, Vacunacion>();

  for (const vacunacion of vacunaciones ?? []) {
    const fecha = parseFecha(vacunacion.fecha);

    if (!fecha || fecha >= finPeriodo) {
      continue;
    }

    const clave = `${vacunacion.idMascota}-${vacunacion.idVacuna}`;
    const actual = ultimasVacunas.get(clave);

    if (!actual) {
      ultimasVacunas.set(clave, vacunacion);
      continue;
    }

    const fechaActual = parseFecha(actual.fecha);

    if (
      !fechaActual ||
      fecha > fechaActual ||
      (fecha.getTime() === fechaActual.getTime() &&
        vacunacion.idVacunacion > actual.idVacunacion)
    ) {
      ultimasVacunas.set(clave, vacunacion);
    }
  }

  const proximasVacunas = Array.from(ultimasVacunas.values())
    .filter((vacunacion) => {
      const proxima = parseFecha(vacunacion.proximaFecha);

      return Boolean(proxima && proxima >= hoy && proxima < finVacunas);
    })
    .sort((a, b) => {
      const fechaA = parseFecha(a.proximaFecha)?.getTime() ?? 0;
      const fechaB = parseFecha(b.proximaFecha)?.getTime() ?? 0;

      return fechaA - fechaB;
    });

  const stockBajo = productos
    ? productos
        .filter((producto) => producto.stock <= LIMITE_STOCK)
        .sort(
          (a, b) =>
            a.stock - b.stock || a.nombre.localeCompare(b.nombre)
        )
    : [];

  const consultasPeriodo = (consultas ?? []).filter((consulta) => {
    const fecha = parseFecha(consulta.fecha);

    return Boolean(fecha && fecha >= inicioMes && fecha < finPeriodo);
  });

  const consultasMes = consultas ? consultasPeriodo.length : null;
  const consultasMesImporte = consultas
    ? consultasPeriodo.reduce((total, consulta) => total + consulta.precio, 0)
    : null;

  const comprasMes = compras
    ? compras
        .filter((compra) => {
          const fecha = parseFecha(compra.fecha);

          return Boolean(fecha && fecha >= inicioMes && fecha < finPeriodo);
        })
        .reduce((total, compra) => total + compra.total, 0)
    : null;

  const gastosMes = gastos
    ? gastos
        .filter((gasto) => {
          const fecha = parseFecha(gasto.fecha);

          return Boolean(fecha && fecha >= inicioMes && fecha < finPeriodo);
        })
        .reduce((total, gasto) => total + gasto.importe, 0)
    : null;

  const ventasMes = ventas
    ? ventas
        .filter((venta) => {
          const fecha = parseFecha(venta.fecha);

          return Boolean(fecha && fecha >= inicioMes && fecha < finPeriodo);
        })
        .reduce((total, venta) => total + venta.total, 0)
    : null;

  const resultadoEstimadoMes =
    ventasMes != null && gastosMes != null && comprasMes != null
      ? ventasMes - gastosMes - comprasMes
      : null;

  let meses: MesImporte[] = [];
  let serviciosMesImporte: number | null = null;
  let distribucion: GrupoServicio[] = [];

  if (servicios) {
    const historico = servicios.filter((servicio) => {
      const fecha = parseFecha(servicio.fecha);

      return Boolean(fecha && fecha < finPeriodo);
    });

    meses = Array.from({ length: 12 }, (_, indice) => {
      const inicio = new Date(
        inicioMes.getFullYear(),
        inicioMes.getMonth() + indice - 11,
        1
      );
      const fin = new Date(inicio.getFullYear(), inicio.getMonth() + 1, 1);

      const total = historico
        .filter((servicio) => {
          const fecha = parseFecha(servicio.fecha);

          return Boolean(fecha && fecha >= inicio && fecha < fin);
        })
        .reduce((suma, servicio) => suma + servicio.precio, 0);

      return {
        inicio: fechaISO(inicio),
        total,
      };
    });

    const delMes = historico.filter((servicio) => {
      const fecha = parseFecha(servicio.fecha);

      return Boolean(fecha && fecha >= inicioMes);
    });

    serviciosMesImporte = delMes.reduce(
      (total, servicio) => total + servicio.precio,
      0
    );

    const grupos = new Map<number, { nombre: string; cantidad: number }>();

    for (const servicio of delMes) {
      const actual = grupos.get(servicio.idServicio);

      if (actual) {
        actual.cantidad += 1;
        continue;
      }

      grupos.set(servicio.idServicio, {
        nombre:
          servicio.nombreServicio || `Servicio #${servicio.idServicio}`,
        cantidad: 1,
      });
    }

    const lista = Array.from(grupos.values()).sort(
      (a, b) =>
        b.cantidad - a.cantidad || a.nombre.localeCompare(b.nombre)
    );

    const visibles = lista.slice(0, 5);

    if (lista.length > 5) {
      visibles.push({
        nombre: 'Otros',
        cantidad: lista
          .slice(5)
          .reduce((total, grupo) => total + grupo.cantidad, 0),
      });
    }

    distribucion = visibles.map((grupo, indice) => ({
      nombre: grupo.nombre,
      cantidad: grupo.cantidad,
      porcentaje: delMes.length > 0 ? (grupo.cantidad * 100) / delMes.length : 0,
      color: COLORES[indice % COLORES.length],
    }));
  }

  return {
    actualizado: new Date().toISOString(),
    errores,
    totalClientes: clientes ? clientes.length : null,
    totalMascotas: mascotas ? mascotas.length : null,
    turnosHoy,
    pendientesTotales,
    proximasVacunas,
    stockBajo,
    consultasMes,
    consultasMesImporte,
    serviciosMesImporte,
    comprasMes,
    ventasMes,
    gastosMes,
    resultadoEstimadoMes,
    meses,
    distribucion,
  };
}
