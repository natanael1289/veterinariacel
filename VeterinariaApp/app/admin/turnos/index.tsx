import { useMemo, useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import AdminBadge, { tonoEstadoTurno } from '../../../components/admin/AdminBadge';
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
  confirmarTurno,
  eliminarTurno,
  obtenerTurnos,
} from '../../../services/turnoService';
import { ESTADOS_TURNO } from '../../../models/turno';
import { AdminStyles } from '../../../styles';
import {
  formatearFecha,
  formatearHora,
  mismoDia,
  normalizarEstado,
  normalizarTexto,
  parseFecha,
} from '../../../utils/adminFormat';
import {
  puedeCrear,
  puedeEditar,
  puedeEliminar,
} from '../../../utils/adminPermissions';

type FiltroFecha = 'Todos' | 'Hoy' | 'Próximos';

export default function TurnosAdmin() {
  const router = useRouter();
  const { rol } = useAdminSesion();
  const { datos, cargando, refrescando, error, recargar } =
    useAdminData(obtenerTurnos);

  const [busqueda, setBusqueda] = useState('');
  const [estadoFiltro, setEstadoFiltro] = useState('Todos');
  const [fechaFiltro, setFechaFiltro] = useState<FiltroFecha>('Todos');
  const [procesandoId, setProcesandoId] = useState<number | null>(null);

  const turnos = useMemo(() => {
    const termino = normalizarTexto(busqueda);
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);

    return (datos ?? [])
      .filter((turno) => {
        if (
          estadoFiltro !== 'Todos' &&
          normalizarEstado(turno.estado) !== normalizarEstado(estadoFiltro)
        ) {
          return false;
        }

        if (fechaFiltro === 'Hoy' && !mismoDia(turno.fecha, hoy)) {
          return false;
        }

        if (fechaFiltro === 'Próximos') {
          const fecha = parseFecha(turno.fecha);

          if (!fecha || fecha < hoy) {
            return false;
          }
        }

        if (!termino) {
          return true;
        }

        return [
          turno.nombreMascota,
          turno.nombreCliente,
          turno.nombreVeterinario,
          turno.nombreServicio,
          turno.motivo,
          turno.estado,
        ].some((valor) => normalizarTexto(valor).includes(termino));
      })
      .sort((a, b) => {
        const fechaA = parseFecha(a.fecha)?.getTime() ?? 0;
        const fechaB = parseFecha(b.fecha)?.getTime() ?? 0;

        return fechaA - fechaB || (a.hora ?? '').localeCompare(b.hora ?? '');
      });
  }, [datos, busqueda, estadoFiltro, fechaFiltro]);

  const confirmar = (idTurno: number) => {
    Alert.alert('Confirmar turno', '¿Confirmás este turno?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Confirmar',
        onPress: async () => {
          try {
            setProcesandoId(idTurno);
            await confirmarTurno(idTurno);
            recargar();
          } catch (err) {
            Alert.alert(
              'No se pudo confirmar',
              err instanceof Error ? err.message : 'Intentá nuevamente.'
            );
          } finally {
            setProcesandoId(null);
          }
        },
      },
    ]);
  };

  const eliminar = (idTurno: number) => {
    Alert.alert(
      'Eliminar turno',
      'Esta acción no se puede deshacer. ¿Querés continuar?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              setProcesandoId(idTurno);
              await eliminarTurno(idTurno);
              recargar();
            } catch (err) {
              Alert.alert(
                'No se pudo eliminar',
                err instanceof Error ? err.message : 'Intentá nuevamente.'
              );
            } finally {
              setProcesandoId(null);
            }
          },
        },
      ]
    );
  };

  return (
    <AdminModuleGuard modulo="turnos">
      <AdminScreen refreshing={refrescando} onRefresh={recargar}>
        <AdminHeader
          title="Turnos"
          subtitle="Agenda de consultas y servicios."
          eyebrow="Operación diaria"
          onBack={() => router.back()}
          action={
            puedeCrear(rol, 'turnos') ? (
              <AdminButton
                label="+ Nuevo"
                compact
                onPress={() => router.push('/admin/turnos/nuevo')}
              />
            ) : undefined
          }
        />

        <AdminSearchBar
          value={busqueda}
          onChangeText={setBusqueda}
          placeholder="Buscar por mascota, cliente o veterinario"
        />

        <View style={AdminStyles.filterRow}>
          {(['Todos', ...ESTADOS_TURNO] as const).map((opcion) => {
            const activa = estadoFiltro === opcion;

            return (
              <Pressable
                key={opcion}
                style={[
                  AdminStyles.filterChip,
                  activa && AdminStyles.filterChipActive,
                ]}
                onPress={() => setEstadoFiltro(opcion)}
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

        <View style={AdminStyles.filterRow}>
          {(['Todos', 'Hoy', 'Próximos'] as const).map((opcion) => {
            const activa = fechaFiltro === opcion;

            return (
              <Pressable
                key={opcion}
                style={[
                  AdminStyles.filterChip,
                  activa && AdminStyles.filterChipActive,
                ]}
                onPress={() => setFechaFiltro(opcion)}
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
          <AdminLoading mensaje="Cargando turnos..." />
        ) : error && !datos ? (
          <AdminErrorState mensaje={error} onRetry={recargar} />
        ) : turnos.length === 0 ? (
          <AdminEmptyState
            icon="▦"
            title="No encontramos turnos"
            description={
              busqueda || estadoFiltro !== 'Todos' || fechaFiltro !== 'Todos'
                ? 'Probá con otros filtros o términos de búsqueda.'
                : 'Todavía no hay turnos registrados.'
            }
            actionLabel={
              puedeCrear(rol, 'turnos') ? 'Crear turno' : undefined
            }
            onAction={() => router.push('/admin/turnos/nuevo')}
          />
        ) : (
          turnos.map((turno) => {
            const procesando = procesandoId === turno.idTurno;
            const pendiente =
              normalizarEstado(turno.estado) === 'pendiente';

            return (
              <View key={turno.idTurno} style={AdminStyles.listCard}>
                <View style={AdminStyles.listHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={AdminStyles.listTitle}>
                      {turno.nombreMascota ?? 'Mascota'}
                    </Text>
                    <Text style={AdminStyles.listSubtitle}>
                      {turno.nombreCliente ?? 'Cliente sin asignar'}
                    </Text>
                  </View>

                  <AdminBadge
                    label={turno.estado || 'Sin estado'}
                    tone={tonoEstadoTurno(turno.estado)}
                  />
                </View>

                <View style={AdminStyles.listRow}>
                  <Text style={AdminStyles.listLabel}>Fecha y hora</Text>
                  <Text style={AdminStyles.listValue}>
                    {formatearFecha(turno.fecha)} · {formatearHora(turno.hora)}
                  </Text>
                </View>

                <View style={AdminStyles.listRow}>
                  <Text style={AdminStyles.listLabel}>Atención</Text>
                  <Text style={AdminStyles.listValue}>
                    {turno.tipoTurno}
                    {turno.nombreVeterinario
                      ? ` · ${turno.nombreVeterinario}`
                      : ''}
                    {turno.nombreServicio
                      ? ` · ${turno.nombreServicio}`
                      : ''}
                  </Text>
                </View>

                {turno.motivo ? (
                  <View style={AdminStyles.listRow}>
                    <Text style={AdminStyles.listLabel}>Motivo</Text>
                    <Text style={AdminStyles.listValue}>{turno.motivo}</Text>
                  </View>
                ) : null}

                <View style={AdminStyles.listActions}>
                  <Pressable
                    style={AdminStyles.listAction}
                    onPress={() => router.push(`/admin/turnos/${turno.idTurno}`)}
                  >
                    <Text style={AdminStyles.listActionText}>
                      {puedeEditar(rol, 'turnos') ? 'Editar' : 'Ver detalle'}
                    </Text>
                  </Pressable>

                  {pendiente && puedeEditar(rol, 'turnos') ? (
                    <Pressable
                      style={AdminStyles.listAction}
                      onPress={() => confirmar(turno.idTurno)}
                      disabled={procesando}
                    >
                      <Text style={AdminStyles.listActionText}>
                        {procesando ? 'Procesando...' : 'Confirmar'}
                      </Text>
                    </Pressable>
                  ) : null}

                  {puedeEliminar(rol, 'turnos') ? (
                    <Pressable
                      style={[
                        AdminStyles.listAction,
                        AdminStyles.listActionDanger,
                      ]}
                      onPress={() => eliminar(turno.idTurno)}
                      disabled={procesando}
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
