import type { ProductoAdmin } from './producto';
import type { Turno } from './turno';
import type { Vacunacion } from './vacunacion';

export interface MesImporte {
  inicio: string;
  total: number;
}

export interface GrupoServicio {
  nombre: string;
  cantidad: number;
  porcentaje: number;
  color: string;
}

export interface ResumenDashboard {
  actualizado: string;
  errores: string[];
  totalClientes: number | null;
  totalMascotas: number | null;
  turnosHoy: Turno[];
  pendientesTotales: number | null;
  proximasVacunas: Vacunacion[];
  stockBajo: ProductoAdmin[];
  consultasMes: number | null;
  consultasMesImporte: number | null;
  serviciosMesImporte: number | null;
  comprasMes: number | null;
  ventasMes: number | null;
  gastosMes: number | null;
  resultadoEstimadoMes: number | null;
  meses: MesImporte[];
  distribucion: GrupoServicio[];
}
