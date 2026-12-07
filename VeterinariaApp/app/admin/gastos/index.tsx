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
import AdminStatCard from '../../../components/admin/AdminStatCard';
import { useAdminSesion } from '../../../components/admin/AdminSesion';
import { useAdminData } from '../../../hooks/useAdminData';
import {
  eliminarGasto,
  obtenerGastos,
} from '../../../services/gastoService';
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

type FiltroFecha = 'Todos' | 'Hoy' | 'Este mes';

function esDelPeriodo(valor: string, filtro: FiltroFecha): boolean {
  if (filtro === 'Todos') {
    return true;
  }

  const fecha = parseFecha(valor);
  const hoy = new Date();

  if (!fecha) {
    return false;
  }

  if (
    fecha.getFullYear() !== hoy.getFullYear() ||
    fecha.getMonth() !== hoy.getMonth()
  ) {
    return false;
  }

  return filtro !== 'Hoy' || fecha.getDate() === hoy.getDate();
}

export default function GastosAdmin() {
  const router = useRouter();
  const { rol } = useAdminSesion();
  const { datos, cargando, refrescando, error, recargar } =
    useAdminData(obtenerGastos);

  const [busqueda, setBusqueda] = useState('');
  const [filtroFecha, setFiltroFecha] = useState<FiltroFecha>('Todos');

  const gastos = useMemo(() => {
    const termino = normalizarTexto(busqueda);

    return (datos ?? [])
      .filter((gasto) => {
        if (!esDelPeriodo(gasto.fecha, filtroFecha)) {
          return false;
        }

        if (!termino) {
          return true;
        }

        return [gasto.concepto, gasto.tipoGasto].some((valor) =>
          normalizarTexto(valor).includes(termino)
        );
      })
      .sort((a, b) => {
        const fechaA = parseFecha(a.fecha)?.getTime() ?? 0;
        const fechaB = parseFecha(b.fecha)?.getTime() ?? 0;

        return fechaB - fechaA || b.idGasto - a.idGasto;
      });
  }, [datos, busqueda, filtroFecha]);

  const totalMes = useMemo(
    () =>
      (datos ?? [])
        .filter((gasto) => esDelPeriodo(gasto.fecha, 'Este mes'))
        .reduce((total, gasto) => total + gasto.importe, 0),
    [datos]
  );

  const eliminar = (idGasto: number, concepto: string) => {
    Alert.alert(
      'Eliminar gasto',
      `¿Querés eliminar el gasto "${concepto}"? Esta acción no se puede deshacer.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await eliminarGasto(idGasto);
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
    <AdminModuleGuard modulo="gastos">
      <AdminScreen refreshing={refrescando} onRefresh={recargar}>
        <AdminHeader
          title="Gastos"
          subtitle="Egresos operativos de la clínica."
          eyebrow="Finanzas"
          onBack={() => router.back()}
          action={
            puedeCrear(rol, 'gastos') ? (
              <AdminButton
                label="+ Nuevo"
                compact
                onPress={() => router.push('/admin/gastos/nuevo')}
              />
            ) : undefined
          }
        />

        <View style={AdminStyles.statGrid}>
          <AdminStatCard
            icon="📄"
            label="Gastos del mes"
            value={formatearMoneda(totalMes)}
            hint={`${(datos ?? []).filter((gasto) =>
              esDelPeriodo(gasto.fecha, 'Este mes')
            ).length} registros`}
          />
        </View>

        <AdminSearchBar
          value={busqueda}
          onChangeText={setBusqueda}
          placeholder="Buscar por concepto o tipo de gasto"
        />

        <View style={AdminStyles.filterRow}>
          {(['Todos', 'Hoy', 'Este mes'] as const).map((opcion) => {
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
          <AdminLoading mensaje="Cargando gastos..." />
        ) : error && !datos ? (
          <AdminErrorState mensaje={error} onRetry={recargar} />
        ) : gastos.length === 0 ? (
          <AdminEmptyState
            icon="💸"
            title="No encontramos gastos"
            description={
              busqueda || filtroFecha !== 'Todos'
                ? 'Probá con otros filtros o términos de búsqueda.'
                : 'Todavía no hay gastos registrados.'
            }
            actionLabel={
              puedeCrear(rol, 'gastos') ? 'Registrar gasto' : undefined
            }
            onAction={() => router.push('/admin/gastos/nuevo')}
          />
        ) : (
          gastos.map((gasto) => (
            <View key={gasto.idGasto} style={AdminStyles.listCard}>
              <View style={AdminStyles.listHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={AdminStyles.listTitle}>{gasto.concepto}</Text>
                  <Text style={AdminStyles.listSubtitle}>
                    {gasto.tipoGasto} · {formatearFecha(gasto.fecha)}
                  </Text>
                </View>
              </View>

              <View style={AdminStyles.listRow}>
                <Text style={AdminStyles.listLabel}>Importe</Text>
                <Text style={AdminStyles.listValue}>
                  {formatearMoneda(gasto.importe)}
                </Text>
              </View>

              <View style={AdminStyles.listActions}>
                <Pressable
                  style={AdminStyles.listAction}
                  onPress={() => router.push(`/admin/gastos/${gasto.idGasto}`)}
                >
                  <Text style={AdminStyles.listActionText}>
                    {puedeEditar(rol, 'gastos') ? 'Editar' : 'Ver detalle'}
                  </Text>
                </Pressable>

                {puedeEliminar(rol, 'gastos') ? (
                  <Pressable
                    style={[
                      AdminStyles.listAction,
                      AdminStyles.listActionDanger,
                    ]}
                    onPress={() => eliminar(gasto.idGasto, gasto.concepto)}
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
