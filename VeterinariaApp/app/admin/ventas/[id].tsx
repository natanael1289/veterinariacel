/* eslint-disable react-hooks/set-state-in-effect -- la pantalla se hidrata con los datos del servidor */
import { useCallback, useEffect, useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';

import AdminButton from '../../../components/admin/AdminButton';
import AdminErrorState from '../../../components/admin/AdminErrorState';
import AdminHeader from '../../../components/admin/AdminHeader';
import AdminLoading from '../../../components/admin/AdminLoading';
import AdminModuleGuard from '../../../components/admin/AdminModuleGuard';
import AdminScreen from '../../../components/admin/AdminScreen';
import { useAdminSesion } from '../../../components/admin/AdminSesion';
import { useAdminData } from '../../../hooks/useAdminData';
import {
  eliminarVenta,
  obtenerVentaPorId,
} from '../../../services/ventaService';
import { obtenerDetallesVenta } from '../../../services/detalleVentaService';
import { AdminStyles } from '../../../styles';
import {
  formatearFecha,
  formatearMoneda,
} from '../../../utils/adminFormat';
import { puedeEliminar } from '../../../utils/adminPermissions';

export default function DetalleVentaAdmin() {
  const router = useRouter();
  const { rol } = useAdminSesion();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const idVenta = Number(id);

  const cargar = useCallback(async () => {
    if (!Number.isInteger(idVenta) || idVenta <= 0) {
      throw new Error('La venta no existe.');
    }

    const [venta, detalles] = await Promise.all([
      obtenerVentaPorId(idVenta),
      obtenerDetallesVenta(),
    ]);

    return {
      venta,
      detalles: detalles.filter((detalle) => detalle.idVenta === idVenta),
    };
  }, [idVenta]);

  const { datos, cargando, error, recargar } = useAdminData(cargar);

  const [eliminando, setEliminando] = useState(false);

  useEffect(() => {
    setEliminando(false);
  }, [idVenta]);

  const eliminar = () => {
    if (!datos) {
      return;
    }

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
              setEliminando(true);
              await eliminarVenta(datos.venta.idVenta);
              router.back();
            } catch (err) {
              setEliminando(false);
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
      <AdminScreen>
        <AdminHeader
          title="Detalle de venta"
          subtitle="Comprobante y productos vendidos."
          eyebrow="Finanzas"
          onBack={() => router.back()}
        />

        {cargando && !datos ? (
          <AdminLoading mensaje="Cargando venta..." />
        ) : error && !datos ? (
          <AdminErrorState mensaje={error} onRetry={recargar} />
        ) : datos ? (
          <>
            <View style={AdminStyles.card}>
              <View style={AdminStyles.rowBetween}>
                <Text style={AdminStyles.sectionTitle}>
                  Venta #{datos.venta.idVenta}
                </Text>
                <Text style={AdminStyles.listValue}>
                  {formatearMoneda(datos.venta.total)}
                </Text>
              </View>

              <View style={AdminStyles.listRow}>
                <Text style={AdminStyles.listLabel}>Cliente</Text>
                <Text style={AdminStyles.listValue}>
                  {datos.venta.nombreCliente || 'Sin cliente'}
                </Text>
              </View>

              <View style={AdminStyles.listRow}>
                <Text style={AdminStyles.listLabel}>Fecha</Text>
                <Text style={AdminStyles.listValue}>
                  {formatearFecha(datos.venta.fecha)}
                </Text>
              </View>

              <View style={AdminStyles.listRow}>
                <Text style={AdminStyles.listLabel}>Total</Text>
                <Text style={AdminStyles.listValue}>
                  {formatearMoneda(datos.venta.total)}
                </Text>
              </View>
            </View>

            <View style={AdminStyles.card}>
              <Text style={AdminStyles.sectionTitle}>Productos</Text>

              {datos.detalles.length === 0 ? (
                <Text style={AdminStyles.emptyDescription}>
                  Esta venta no tiene productos registrados.
                </Text>
              ) : (
                datos.detalles.map((detalle) => (
                  <View
                    key={detalle.idDetalleVenta}
                    style={AdminStyles.listCard}
                  >
                    <View style={AdminStyles.listHeader}>
                      <View style={{ flex: 1 }}>
                        <Text style={AdminStyles.listTitle}>
                          {detalle.nombreProducto}
                        </Text>
                        <Text style={AdminStyles.listSubtitle}>
                          {detalle.cantidad} ×{' '}
                          {formatearMoneda(detalle.precioVenta)}
                        </Text>
                      </View>
                    </View>

                    <View style={AdminStyles.listRow}>
                      <Text style={AdminStyles.listLabel}>Subtotal</Text>
                      <Text style={AdminStyles.listValue}>
                        {formatearMoneda(detalle.subtotal)}
                      </Text>
                    </View>
                  </View>
                ))
              )}
            </View>

            {puedeEliminar(rol, 'ventas') ? (
              <AdminButton
                label="Eliminar venta"
                variant="danger"
                onPress={eliminar}
                loading={eliminando}
              />
            ) : null}
          </>
        ) : null}
      </AdminScreen>
    </AdminModuleGuard>
  );
}
