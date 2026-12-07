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
  eliminarProveedor,
  obtenerProveedores,
} from '../../../services/proveedorService';
import { AdminStyles } from '../../../styles';
import { normalizarTexto } from '../../../utils/adminFormat';
import {
  puedeCrear,
  puedeEditar,
  puedeEliminar,
} from '../../../utils/adminPermissions';

export default function ProveedoresAdmin() {
  const router = useRouter();
  const { rol } = useAdminSesion();
  const { datos, cargando, refrescando, error, recargar } =
    useAdminData(obtenerProveedores);

  const [busqueda, setBusqueda] = useState('');

  const proveedores = useMemo(() => {
    const termino = normalizarTexto(busqueda);

    return (datos ?? [])
      .filter((proveedor) => {
        if (!termino) {
          return true;
        }

        return [
          proveedor.nombre,
          proveedor.telefono,
          proveedor.mail,
          proveedor.direccion,
        ].some((valor) => normalizarTexto(valor).includes(termino));
      })
      .sort((a, b) => a.nombre.localeCompare(b.nombre));
  }, [datos, busqueda]);

  const eliminar = (idProveedor: number, nombre: string) => {
    Alert.alert(
      'Eliminar proveedor',
      `¿Querés eliminar a ${nombre}? Si tiene compras asociadas, la API podría impedir la operación.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await eliminarProveedor(idProveedor);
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
    <AdminModuleGuard modulo="proveedores">
      <AdminScreen refreshing={refrescando} onRefresh={recargar}>
        <AdminHeader
          title="Proveedores"
          subtitle="Contactos y datos comerciales."
          eyebrow="Tienda"
          onBack={() => router.back()}
          action={
            puedeCrear(rol, 'proveedores') ? (
              <AdminButton
                label="+ Nuevo"
                compact
                onPress={() => router.push('/admin/proveedores/nuevo')}
              />
            ) : undefined
          }
        />

        <AdminSearchBar
          value={busqueda}
          onChangeText={setBusqueda}
          placeholder="Buscar por nombre, teléfono o correo"
        />

        {cargando && !datos ? (
          <AdminLoading mensaje="Cargando proveedores..." />
        ) : error && !datos ? (
          <AdminErrorState mensaje={error} onRetry={recargar} />
        ) : proveedores.length === 0 ? (
          <AdminEmptyState
            icon="🚚"
            title="No encontramos proveedores"
            description={
              busqueda
                ? 'Probá con otro término de búsqueda.'
                : 'Todavía no hay proveedores registrados.'
            }
            actionLabel={
              puedeCrear(rol, 'proveedores') ? 'Crear proveedor' : undefined
            }
            onAction={() => router.push('/admin/proveedores/nuevo')}
          />
        ) : (
          proveedores.map((proveedor) => (
            <View key={proveedor.idProveedor} style={AdminStyles.listCard}>
              <View style={AdminStyles.listHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={AdminStyles.listTitle}>
                    {proveedor.nombre}
                  </Text>
                  <Text style={AdminStyles.listSubtitle}>
                    {proveedor.telefono || 'Sin teléfono'} ·{' '}
                    {proveedor.mail || 'Sin correo'}
                  </Text>
                </View>
              </View>

              <View style={AdminStyles.listRow}>
                <Text style={AdminStyles.listLabel}>Dirección</Text>
                <Text style={AdminStyles.listValue}>
                  {proveedor.direccion || '—'}
                </Text>
              </View>

              <View style={AdminStyles.listActions}>
                <Pressable
                  style={AdminStyles.listAction}
                  onPress={() =>
                    router.push(`/admin/proveedores/${proveedor.idProveedor}`)
                  }
                >
                  <Text style={AdminStyles.listActionText}>
                    {puedeEditar(rol, 'proveedores')
                      ? 'Editar'
                      : 'Ver detalle'}
                  </Text>
                </Pressable>

                {puedeEliminar(rol, 'proveedores') ? (
                  <Pressable
                    style={[
                      AdminStyles.listAction,
                      AdminStyles.listActionDanger,
                    ]}
                    onPress={() =>
                      eliminar(proveedor.idProveedor, proveedor.nombre)
                    }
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
