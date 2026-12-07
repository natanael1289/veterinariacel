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
  eliminarCompra,
  obtenerCompras,
} from '../../../services/compraService';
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

export default function ComprasAdmin() {
  const router = useRouter();
  const { rol } = useAdminSesion();
  const { datos, cargando, refrescando, error, recargar } =
    useAdminData(obtenerCompras);

  const [busqueda, setBusqueda] = useState('');
  const [filtroFecha, setFiltroFecha] = useState<FiltroFecha>('Todas');

  const compras = useMemo(() => {
    const termino = normalizarTexto(busqueda);

    return (datos ?? [])
      .filter((compra) => {
        if (!esDelPeriodo(compra.fecha, filtroFecha)) {
          return false;
        }

        if (!termino) {
          return true;
        }

        return normalizarTexto(compra.nombreProveedor).includes(termino);
      })
      .sort((a, b) => {
        const fechaA = parseFecha(a.fecha)?.getTime() ?? 0;
        const fechaB = parseFecha(b.fecha)?.getTime() ?? 0;

        return fechaB - fechaA || b.idCompra - a.idCompra;
      });
  }, [datos, busqueda, filtroFecha]);

  const delMes = useMemo(
    () => (datos ?? []).filter((compra) => esDelPeriodo(compra.fecha, 'Este mes')),
    [datos]
  );

  const totalMes = delMes.reduce((total, compra) => total + compra.total, 0);

  const eliminar = (idCompra: number) => {
    Alert.alert(
      'Eliminar compra',
      'Se eliminará la compra y sus productos asociados podrían impedir la operación. ¿Continuar?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await eliminarCompra(idCompra);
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
    <AdminModuleGuard modulo="compras">
      <AdminScreen refreshing={refrescando} onRefresh={recargar}>
        <AdminHeader
          title="Compras"
          subtitle="Abastecimiento y stock recibido."
          eyebrow="Finanzas"
          onBack={() => router.back()}
          action={
            puedeCrear(rol, 'compras') ? (
              <AdminButton
                label="+ Nueva"
                compact
                onPress={() => router.push('/admin/compras/nuevo')}
              />
            ) : undefined
          }
        />

        <View style={AdminStyles.statGrid}>
          <AdminStatCard
            icon="🛒"
            label="Compras del mes"
            value={formatearMoneda(totalMes)}
            hint={`${delMes.length} registros`}
          />
        </View>

        <AdminSearchBar
          value={busqueda}
          onChangeText={setBusqueda}
          placeholder="Buscar por proveedor"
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
          <AdminLoading mensaje="Cargando compras..." />
        ) : error && !datos ? (
          <AdminErrorState mensaje={error} onRetry={recargar} />
        ) : compras.length === 0 ? (
          <AdminEmptyState
            icon="🛒"
            title="No encontramos compras"
            description={
              busqueda || filtroFecha !== 'Todas'
                ? 'Probá con otros filtros o términos de búsqueda.'
                : 'Todavía no hay compras registradas.'
            }
            actionLabel={
              puedeCrear(rol, 'compras') ? 'Registrar compra' : undefined
            }
            onAction={() => router.push('/admin/compras/nuevo')}
          />
        ) : (
          compras.map((compra) => (
            <View key={compra.idCompra} style={AdminStyles.listCard}>
              <View style={AdminStyles.listHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={AdminStyles.listTitle}>
                    Compra #{compra.idCompra}
                  </Text>
                  <Text style={AdminStyles.listSubtitle}>
                    {compra.nombreProveedor} · {formatearFecha(compra.fecha)}
                  </Text>
                </View>
              </View>

              <View style={AdminStyles.listRow}>
                <Text style={AdminStyles.listLabel}>Total</Text>
                <Text style={AdminStyles.listValue}>
                  {formatearMoneda(compra.total)}
                </Text>
              </View>

              <View style={AdminStyles.listActions}>
                <Pressable
                  style={AdminStyles.listAction}
                  onPress={() => router.push(`/admin/compras/${compra.idCompra}`)}
                >
                  <Text style={AdminStyles.listActionText}>
                    {puedeEditar(rol, 'compras') ? 'Editar' : 'Ver detalle'}
                  </Text>
                </Pressable>

                {puedeEliminar(rol, 'compras') ? (
                  <Pressable
                    style={[
                      AdminStyles.listAction,
                      AdminStyles.listActionDanger,
                    ]}
                    onPress={() => eliminar(compra.idCompra)}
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
