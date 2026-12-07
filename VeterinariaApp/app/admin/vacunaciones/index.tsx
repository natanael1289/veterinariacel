import { useMemo, useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import AdminBadge from '../../../components/admin/AdminBadge';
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
  eliminarVacunacion,
  obtenerVacunaciones,
} from '../../../services/vacunacionService';
import type { Vacunacion } from '../../../models/vacunacion';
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

type FiltroVacuna = 'Todas' | 'Próximas' | 'Con refuerzo';

function proximaDentroDe(proximaFecha: string | null, dias: number): boolean {
  const proxima = parseFecha(proximaFecha);

  if (!proxima) {
    return false;
  }

  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);

  const limite = new Date(hoy);
  limite.setDate(limite.getDate() + dias);

  return proxima >= hoy && proxima <= limite;
}

function esProxima(vacunacion: Vacunacion): boolean {
  return proximaDentroDe(vacunacion.proximaFecha, 30);
}

export default function VacunacionesAdmin() {
  const router = useRouter();
  const { rol } = useAdminSesion();
  const { datos, cargando, refrescando, error, recargar } =
    useAdminData(obtenerVacunaciones);

  const [busqueda, setBusqueda] = useState('');
  const [filtro, setFiltro] = useState<FiltroVacuna>('Todas');

  const vacunaciones = useMemo(() => {
    const termino = normalizarTexto(busqueda);

    return (datos ?? [])
      .filter((vacunacion) => {
        if (filtro === 'Próximas' && !esProxima(vacunacion)) {
          return false;
        }

        if (filtro === 'Con refuerzo' && !vacunacion.proximaFecha) {
          return false;
        }

        if (!termino) {
          return true;
        }

        return [
          vacunacion.nombreMascota,
          vacunacion.nombreVacuna,
          vacunacion.observaciones,
        ].some((valor) => normalizarTexto(valor).includes(termino));
      })
      .sort((a, b) => {
        const fechaA = parseFecha(a.fecha)?.getTime() ?? 0;
        const fechaB = parseFecha(b.fecha)?.getTime() ?? 0;

        return fechaB - fechaA;
      });
  }, [datos, busqueda, filtro]);

  const eliminar = (idVacunacion: number) => {
    Alert.alert(
      'Eliminar vacunación',
      'Esta acción no se puede deshacer. ¿Querés continuar?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await eliminarVacunacion(idVacunacion);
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
    <AdminModuleGuard modulo="vacunaciones">
      <AdminScreen refreshing={refrescando} onRefresh={recargar}>
        <AdminHeader
          title="Vacunaciones"
          subtitle="Dosis aplicadas y próximos refuerzos."
          eyebrow="Prevención"
          onBack={() => router.back()}
          action={
            puedeCrear(rol, 'vacunaciones') ? (
              <AdminButton
                label="+ Nueva"
                compact
                onPress={() => router.push('/admin/vacunaciones/nuevo')}
              />
            ) : undefined
          }
        />

        <AdminSearchBar
          value={busqueda}
          onChangeText={setBusqueda}
          placeholder="Buscar por mascota o vacuna"
        />

        <View style={AdminStyles.filterRow}>
          {(['Todas', 'Próximas', 'Con refuerzo'] as const).map((opcion) => {
            const activa = filtro === opcion;

            return (
              <Pressable
                key={opcion}
                style={[
                  AdminStyles.filterChip,
                  activa && AdminStyles.filterChipActive,
                ]}
                onPress={() => setFiltro(opcion)}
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
          <AdminLoading mensaje="Cargando vacunaciones..." />
        ) : error && !datos ? (
          <AdminErrorState mensaje={error} onRetry={recargar} />
        ) : vacunaciones.length === 0 ? (
          <AdminEmptyState
            icon="💉"
            title="No encontramos vacunaciones"
            description={
              busqueda || filtro !== 'Todas'
                ? 'Probá con otros filtros o términos de búsqueda.'
                : 'Todavía no hay vacunaciones registradas.'
            }
            actionLabel={
              puedeCrear(rol, 'vacunaciones')
                ? 'Registrar vacunación'
                : undefined
            }
            onAction={() => router.push('/admin/vacunaciones/nuevo')}
          />
        ) : (
          vacunaciones.map((vacunacion) => {
            const proxima = proximaDentroDe(vacunacion.proximaFecha, 7);

            return (
              <View key={vacunacion.idVacunacion} style={AdminStyles.listCard}>
                <View style={AdminStyles.listHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={AdminStyles.listTitle}>
                      {vacunacion.nombreMascota}
                    </Text>
                    <Text style={AdminStyles.listSubtitle}>
                      {vacunacion.especieMascota} ·{' '}
                      {vacunacion.nombreVacuna}
                    </Text>
                  </View>

                  <AdminBadge
                    label={proxima ? 'Próxima' : 'Aplicada'}
                    tone={proxima ? 'warning' : 'success'}
                  />
                </View>

                <View style={AdminStyles.listRow}>
                  <Text style={AdminStyles.listLabel}>Aplicación</Text>
                  <Text style={AdminStyles.listValue}>
                    {formatearFecha(vacunacion.fecha)}
                  </Text>
                </View>

                <View style={AdminStyles.listRow}>
                  <Text style={AdminStyles.listLabel}>Próxima dosis</Text>
                  <Text style={AdminStyles.listValue}>
                    {vacunacion.proximaFecha
                      ? formatearFecha(vacunacion.proximaFecha)
                      : 'Sin refuerzo'}
                  </Text>
                </View>

                <View style={AdminStyles.listRow}>
                  <Text style={AdminStyles.listLabel}>Precio</Text>
                  <Text style={AdminStyles.listValue}>
                    {formatearMoneda(vacunacion.precio)}
                  </Text>
                </View>

                {vacunacion.observaciones ? (
                  <View style={AdminStyles.listRow}>
                    <Text style={AdminStyles.listLabel}>Observaciones</Text>
                    <Text style={AdminStyles.listValue}>
                      {vacunacion.observaciones}
                    </Text>
                  </View>
                ) : null}

                <View style={AdminStyles.listActions}>
                  <Pressable
                    style={AdminStyles.listAction}
                    onPress={() =>
                      router.push(
                        `/admin/vacunaciones/${vacunacion.idVacunacion}`
                      )
                    }
                  >
                    <Text style={AdminStyles.listActionText}>
                      {puedeEditar(rol, 'vacunaciones')
                        ? 'Editar'
                        : 'Ver detalle'}
                    </Text>
                  </Pressable>

                  {puedeEliminar(rol, 'vacunaciones') ? (
                    <Pressable
                      style={[
                        AdminStyles.listAction,
                        AdminStyles.listActionDanger,
                      ]}
                      onPress={() => eliminar(vacunacion.idVacunacion)}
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
            );
          })
        )}
      </AdminScreen>
    </AdminModuleGuard>
  );
}
