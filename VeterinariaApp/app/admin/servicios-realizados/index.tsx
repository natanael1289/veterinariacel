import { useMemo, useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import AdminButton from '../../../components/admin/AdminButton';
import AdminEmptyState from '../../../components/admin/AdminEmptyState';
import AdminErrorState from '../../../components/admin/AdminErrorState';
import AdminHeader from '../../../components/admin/AdminHeader';
import AdminLoading from '../../../components/admin/AdminLoading';
import AdminModuleGuard from '../../../components/admin/AdminModuleGuard';
import AdminScreen from '../../../components/admin/AdminScreen';
import AdminSearchBar from '../../../components/admin/AdminSearchBar';
import { useAdminSesion } from '../../../components/admin/AdminSesion';
import { useAdminData } from '../../../hooks/useAdminData';
import {
  eliminarServicioMascota,
  obtenerServiciosMascota,
} from '../../../services/servicioMascotaService';
import { AdminStyles } from '../../../styles';
import {
  formatearFecha,
  formatearMoneda,
  normalizarTexto,
  parseFecha,
} from '../../../utils/adminFormat';
import {
  puedeCrear,
  puedeEditar,
  puedeEliminar,
} from '../../../utils/adminPermissions';

type FiltroFecha = 'Todas' | 'Hoy' | 'Este mes';

export default function ServiciosRealizadosAdmin() {
  const router = useRouter();
  const { rol } = useAdminSesion();
  const { datos, cargando, refrescando, error, recargar } =
    useAdminData(obtenerServiciosMascota);

  const [busqueda, setBusqueda] = useState('');
  const [filtroFecha, setFiltroFecha] = useState<FiltroFecha>('Todas');

  const servicios = useMemo(() => {
    const termino = normalizarTexto(busqueda);
    const hoy = new Date();

    return (datos ?? [])
      .filter((servicio) => {
        if (filtroFecha !== 'Todas') {
          const fecha = parseFecha(servicio.fecha);

          if (!fecha) {
            return false;
          }

          if (
            fecha.getFullYear() !== hoy.getFullYear() ||
            fecha.getMonth() !== hoy.getMonth()
          ) {
            return false;
          }

          if (filtroFecha === 'Hoy' && fecha.getDate() !== hoy.getDate()) {
            return false;
          }
        }

        if (!termino) {
          return true;
        }

        return [
          servicio.nombreMascota,
          servicio.nombreServicio,
          servicio.nombreEmpleado,
          servicio.observaciones,
        ].some((valor) => normalizarTexto(valor).includes(termino));
      })
      .sort((a, b) => {
        const fechaA = parseFecha(a.fecha)?.getTime() ?? 0;
        const fechaB = parseFecha(b.fecha)?.getTime() ?? 0;

        return fechaB - fechaA || b.idServicioMascota - a.idServicioMascota;
      });
  }, [datos, busqueda, filtroFecha]);

  const eliminar = (idServicioMascota: number) => {
    Alert.alert(
      'Eliminar servicio realizado',
      'Si tiene reseñas asociadas, la API podría impedir la eliminación. ¿Continuar?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await eliminarServicioMascota(idServicioMascota);
              recargar();
            } catch (err) {
              Alert.alert(
                'No se pudo eliminar',
                err instanceof Error ? err.message : 'Intentá nuevamente.'
              );
            }
          },
        },
      ]
    );
  };

  return (
    <AdminModuleGuard modulo="serviciosRealizados">
      <AdminScreen refreshing={refrescando} onRefresh={recargar}>
        <AdminHeader
          title="Servicios realizados"
          subtitle="Servicios aplicados a cada paciente."
          eyebrow="Operación diaria"
          onBack={() => router.back()}
          action={
            puedeCrear(rol, 'serviciosRealizados') ? (
              <AdminButton
                label="+ Nuevo"
                compact
                onPress={() => router.push('/admin/servicios-realizados/nuevo')}
              />
            ) : undefined
          }
        />

        <AdminSearchBar
          value={busqueda}
          onChangeText={setBusqueda}
          placeholder="Buscar por mascota, servicio o responsable"
        />

        <View style={AdminStyles.filterRow}>
          {(['Todas', 'Hoy', 'Este mes'] as const).map((opcion) => {
            const activa = filtroFecha === opcion;

            return (
              <Pressable
                key={opcion}
                style={[
                  AdminStyles.filterChip,
                  activa && AdminStyles.filterChipActive,
                ]}
                onPress={() => setFiltroFecha(opcion)}
              >
                <Text
                  style={[
                    AdminStyles.filterChipText,
                    activa && AdminStyles.filterChipTextActive,
                  ]}
                >
                  {opcion}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {cargando && !datos ? (
          <AdminLoading mensaje="Cargando servicios realizados..." />
        ) : error && !datos ? (
          <AdminErrorState mensaje={error} onRetry={recargar} />
        ) : servicios.length === 0 ? (
          <AdminEmptyState
            icon="🧾"
            title="No encontramos servicios realizados"
            description={
              busqueda || filtroFecha !== 'Todas'
                ? 'Probá con otros filtros o términos de búsqueda.'
                : 'Todavía no hay servicios realizados registrados.'
            }
            actionLabel={
              puedeCrear(rol, 'serviciosRealizados')
                ? 'Registrar servicio'
                : undefined
            }
            onAction={() => router.push('/admin/servicios-realizados/nuevo')}
          />
        ) : (
          servicios.map((servicio) => (
            <View key={servicio.idServicioMascota} style={AdminStyles.listCard}>
              <View style={AdminStyles.listHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={AdminStyles.listTitle}>
                    {servicio.nombreServicio || 'Servicio'}
                  </Text>
                  <Text style={AdminStyles.listSubtitle}>
                    {servicio.nombreMascota} · {formatearFecha(servicio.fecha)}
                  </Text>
                </View>
              </View>

              <View style={AdminStyles.listRow}>
                <Text style={AdminStyles.listLabel}>Responsable</Text>
                <Text style={AdminStyles.listValue}>
                  {servicio.nombreEmpleado || '—'}
                </Text>
              </View>

              <View style={AdminStyles.listRow}>
                <Text style={AdminStyles.listLabel}>Observaciones</Text>
                <Text style={AdminStyles.listValue}>
                  {servicio.observaciones || '—'}
                </Text>
              </View>

              <View style={AdminStyles.listRow}>
                <Text style={AdminStyles.listLabel}>Precio</Text>
                <Text style={AdminStyles.listValue}>
                  {formatearMoneda(servicio.precio)}
                </Text>
              </View>

              <View style={AdminStyles.listActions}>
                <Pressable
                  style={AdminStyles.listAction}
                  onPress={() =>
                    router.push(
                      `/admin/servicios-realizados/${servicio.idServicioMascota}`
                    )
                  }
                >
                  <Text style={AdminStyles.listActionText}>
                    {puedeEditar(rol, 'serviciosRealizados')
                      ? 'Editar'
                      : 'Ver detalle'}
                  </Text>
                </Pressable>

                {puedeEliminar(rol, 'serviciosRealizados') ? (
                  <Pressable
                    style={[
                      AdminStyles.listAction,
                      AdminStyles.listActionDanger,
                    ]}
                    onPress={() => eliminar(servicio.idServicioMascota)}
                  >
                    <Text
                      style={[
                        AdminStyles.listActionText,
                        AdminStyles.listActionDangerText,
                      ]}
                    >
                      Eliminar
                    </Text>
                  </Pressable>
                ) : null}
              </View>
            </View>
          ))
        )}
      </AdminScreen>
    </AdminModuleGuard>
  );
}
