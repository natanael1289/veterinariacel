import { useMemo, useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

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
  eliminarVenta,
  obtenerVentas,
} from '../../../services/ventaService';
import { AdminStyles } from '../../../styles';
import {
  formatearFecha,
  formatearMoneda,
  normalizarTexto,
  parseFecha,
} from '../../../utils/adminFormat';
import { puedeEliminar } from '../../../utils/adminPermissions';

type FiltroFecha = 'Todas' | 'Hoy' | 'Este mes';

function esDelPeriodo(valor: string, filtro: FiltroFecha): boolean {
  if (filtro === 'Todas') {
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

export default function VentasAdmin() {
  const router = useRouter();
  const { rol } = useAdminSesion();
  const { datos, cargando, refrescando, error, recargar } =
    useAdminData(obtenerVentas);

  const [busqueda, setBusqueda] = useState('');
  const [filtroFecha, setFiltroFecha] = useState<FiltroFecha>('Todas');

  const ventas = useMemo(() => {
    const termino = normalizarTexto(busqueda);

    return (datos ?? [])
      .filter((venta) => {
        if (!esDelPeriodo(venta.fecha, filtroFecha)) {
          return false;
        }

        if (!termino) {
          return true;
        }

        return normalizarTexto(venta.nombreCliente).includes(termino);
      })
      .sort((a, b) => {
        const fechaA = parseFecha(a.fecha)?.getTime() ?? 0;
        const fechaB = parseFecha(b.fecha)?.getTime() ?? 0;

        return fechaB - fechaA || b.idVenta - a.idVenta;
      });
  }, [datos, busqueda, filtroFecha]);

  const delMes = useMemo(
    () => (datos ?? []).filter((venta) => esDelPeriodo(venta.fecha, 'Este mes')),
    [datos]
  );

  const totalMes = delMes.reduce((total, venta) => total + venta.total, 0);

  const eliminar = (idVenta: number) => {
    Alert.alert(
      'Eliminar venta',
      'Se eliminará la venta y sus productos asociados podrían impedir la operación. ¿Continuar?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await eliminarVenta(idVenta);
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
    <AdminModuleGuard modulo="ventas">
      <AdminScreen refreshing={refrescando} onRefresh={recargar}>
        <AdminHeader
          title="Ventas"
          subtitle="Comprobantes y productos vendidos."
          eyebrow="Finanzas"
          onBack={() => router.back()}
        />

        <View style={AdminStyles.statGrid}>
          <AdminStatCard
            icon="💳"
            label="Ventas del mes"
            value={formatearMoneda(totalMes)}
            hint={`${delMes.length} registros`}
          />
        </View>

        <AdminSearchBar
          value={busqueda}
          onChangeText={setBusqueda}
          placeholder="Buscar por cliente"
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
          <AdminLoading mensaje="Cargando ventas..." />
        ) : error && !datos ? (
          <AdminErrorState mensaje={error} onRetry={recargar} />
        ) : ventas.length === 0 ? (
          <AdminEmptyState
            icon="💳"
            title="No encontramos ventas"
            description={
              busqueda || filtroFecha !== 'Todas'
                ? 'Probá con otros filtros o términos de búsqueda.'
                : 'Todavía no hay ventas registradas.'
            }
          />
        ) : (
          ventas.map((venta) => (
            <View key={venta.idVenta} style={AdminStyles.listCard}>
              <View style={AdminStyles.listHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={AdminStyles.listTitle}>
                    Venta #{venta.idVenta}
                  </Text>
                  <Text style={AdminStyles.listSubtitle}>
                    {venta.nombreCliente || 'Sin cliente'} ·{' '}
                    {formatearFecha(venta.fecha)}
                  </Text>
                </View>
              </View>

              <View style={AdminStyles.listRow}>
                <Text style={AdminStyles.listLabel}>Total</Text>
                <Text style={AdminStyles.listValue}>
                  {formatearMoneda(venta.total)}
                </Text>
              </View>

              <View style={AdminStyles.listActions}>
                <Pressable
                  style={AdminStyles.listAction}
                  onPress={() => router.push(`/admin/ventas/${venta.idVenta}`)}
                >
                  <Text style={AdminStyles.listActionText}>Ver detalle</Text>
                </Pressable>

                {puedeEliminar(rol, 'ventas') ? (
                  <Pressable
                    style={[
                      AdminStyles.listAction,
                      AdminStyles.listActionDanger,
                    ]}
                    onPress={() => eliminar(venta.idVenta)}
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
