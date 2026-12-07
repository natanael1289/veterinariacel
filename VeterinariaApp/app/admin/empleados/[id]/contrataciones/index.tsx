import { useCallback, useMemo } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';

import AdminBadge, {
  type TonoBadge,
} from '../../../../../components/admin/AdminBadge';
import AdminButton from '../../../../../components/admin/AdminButton';
import AdminEmptyState from '../../../../../components/admin/AdminEmptyState';
import AdminErrorState from '../../../../../components/admin/AdminErrorState';
import AdminHeader from '../../../../../components/admin/AdminHeader';
import AdminLoading from '../../../../../components/admin/AdminLoading';
import AdminModuleGuard from '../../../../../components/admin/AdminModuleGuard';
import AdminScreen from '../../../../../components/admin/AdminScreen';
import AdminStatCard from '../../../../../components/admin/AdminStatCard';
import { useAdminData } from '../../../../../hooks/useAdminData';
import { obtenerEmpleadoPorId } from '../../../../../services/empleadoService';
import { obtenerContratacionesPorEmpleado } from '../../../../../services/contratacionService';
import type { Empleado } from '../../../../../models/empleado';
import {
  estadoContratacion,
  type Contratacion,
  type EstadoContratacion,
} from '../../../../../models/contratacion';
import { AdminStyles } from '../../../../../styles';
import { formatearFecha, formatearMoneda } from '../../../../../utils/adminFormat';
import { puedeCrear } from '../../../../../utils/adminPermissions';
import { useAdminSesion } from '../../../../../components/admin/AdminSesion';

interface DatosContrataciones {
  empleado: Empleado;
  contrataciones: Contratacion[];
}

const TONO_ESTADO: Record<EstadoContratacion, TonoBadge> = {
  Vigente: 'success',
  Programada: 'warning',
  Finalizada: 'neutral',
};

export default function ContratacionesAdmin() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const idEmpleado = Number(id);
  const { rol } = useAdminSesion();
  const idValido = Number.isInteger(idEmpleado) && idEmpleado > 0;

  const cargar = useCallback(async (): Promise<DatosContrataciones> => {
    if (!idValido) {
      throw new Error('El empleado indicado no es válido.');
    }

    const [empleado, contrataciones] = await Promise.all([
      obtenerEmpleadoPorId(idEmpleado),
      obtenerContratacionesPorEmpleado(idEmpleado),
    ]);

    return { empleado, contrataciones };
  }, [idEmpleado, idValido]);

  const { datos, cargando, refrescando, error, recargar } =
    useAdminData(cargar);

  const contrataciones = useMemo(
    () =>
      [...(datos?.contrataciones ?? [])].sort((a, b) =>
        b.fechaInicio.localeCompare(a.fechaInicio)
      ),
    [datos]
  );

  const resumen = useMemo(() => {
    const conteo: Record<EstadoContratacion, number> = {
      Vigente: 0,
      Programada: 0,
      Finalizada: 0,
    };

    contrataciones.forEach((contratacion) => {
      conteo[estadoContratacion(contratacion)] += 1;
    });

    return conteo;
  }, [contrataciones]);

  if (!idValido) {
    return (
      <AdminModuleGuard modulo="contrataciones">
        <AdminScreen>
          <AdminHeader
            title="Contrataciones"
            eyebrow="Personal"
            onBack={() => router.back()}
          />
          <AdminErrorState mensaje="El empleado indicado no es válido." />
        </AdminScreen>
      </AdminModuleGuard>
    );
  }

  return (
    <AdminModuleGuard modulo="contrataciones">
      <AdminScreen refreshing={refrescando} onRefresh={recargar}>
        <AdminHeader
          title="Contrataciones"
          subtitle={
            datos?.empleado
              ? `${datos.empleado.nombre} ${datos.empleado.apellido} · ${datos.empleado.cargo}`
              : 'Historial contractual del empleado.'
          }
          eyebrow="Personal"
          onBack={() => router.back()}
          action={
            puedeCrear(rol, 'contrataciones') ? (
              <AdminButton
                label="+ Nueva"
                compact
                onPress={() =>
                  router.push(
                    `/admin/empleados/${idEmpleado}/contrataciones/nuevo` as never
                  )
                }
              />
            ) : undefined
          }
        />

        <View style={AdminStyles.statGrid}>
          <AdminStatCard
            icon="🧾"
            label="Total"
            value={String(contrataciones.length)}
            hint="Contratos registrados"
          />
          <AdminStatCard
            icon="✓"
            label="Vigentes"
            value={String(resumen.Vigente)}
            hint="Sin fecha de fin o en curso"
          />
          <AdminStatCard
            icon="◷"
            label="Programadas"
            value={String(resumen.Programada)}
            hint="Comienzan a futuro"
          />
          <AdminStatCard
            icon="○"
            label="Finalizadas"
            value={String(resumen.Finalizada)}
            hint="Historial cerrado"
          />
        </View>

        {cargando && !datos ? (
          <AdminLoading mensaje="Cargando contrataciones..." />
        ) : error && !datos ? (
          <AdminErrorState mensaje={error} onRetry={recargar} />
        ) : contrataciones.length === 0 ? (
          <AdminEmptyState
            icon="🧾"
            title="Sin contrataciones registradas"
            description="Este empleado todavía no tiene contratos. Registrá el primero para dejar constancia de su situación laboral."
            actionLabel="Nueva contratación"
            onAction={() =>
              router.push(
                `/admin/empleados/${idEmpleado}/contrataciones/nuevo` as never
              )
            }
          />
        ) : (
          contrataciones.map((contratacion) => {
            const estado = estadoContratacion(contratacion);

            return (
              <View
                key={contratacion.idContratacion}
                style={AdminStyles.listCard}
              >
                <View style={AdminStyles.listHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={AdminStyles.listTitle}>
                      {contratacion.tipoContrato}
                    </Text>
                    <Text style={AdminStyles.listSubtitle}>
                      Inicio {formatearFecha(contratacion.fechaInicio)}
                      {contratacion.fechaFin
                        ? ` · Fin ${formatearFecha(contratacion.fechaFin)}`
                        : ' · Sin fecha de fin'}
                    </Text>
                  </View>

                  <AdminBadge
                    label={estado}
                    tone={TONO_ESTADO[estado]}
                  />
                </View>

                <View style={AdminStyles.listRow}>
                  <Text style={AdminStyles.listLabel}>Sueldo</Text>
                  <Text style={AdminStyles.listValue}>
                    {formatearMoneda(contratacion.sueldo)}
                  </Text>
                </View>

                <View style={AdminStyles.listActions}>
                  <Pressable
                    style={AdminStyles.listAction}
                    onPress={() =>
                      router.push(
                        `/admin/empleados/${idEmpleado}/contrataciones/${contratacion.idContratacion}` as never
                      )
                    }
                  >
                    <Text style={AdminStyles.listActionText}>Editar</Text>
                  </Pressable>
                </View>
              </View>
            );
          })
        )}

        <View style={AdminStyles.infoNote}>
          <Text style={AdminStyles.infoNoteText}>
            Solo puede existir una contratación vigente sin fecha de fin. La API
            rechaza solapamientos entre contratos del mismo empleado.
          </Text>
        </View>
      </AdminScreen>
    </AdminModuleGuard>
  );
}
