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
  eliminarServicio,
  obtenerServicios,
} from '../../../services/catalogoService';
import { AdminStyles } from '../../../styles';
import { formatearMoneda, normalizarTexto } from '../../../utils/adminFormat';
import {
  puedeCrear,
  puedeEditar,
  puedeEliminar,
} from '../../../utils/adminPermissions';

export default function TiposServicioAdmin() {
  const router = useRouter();
  const { rol } = useAdminSesion();
  const { datos, cargando, refrescando, error, recargar } =
    useAdminData(obtenerServicios);

  const [busqueda, setBusqueda] = useState('');

  const servicios = useMemo(() => {
    const termino = normalizarTexto(busqueda);

    return (datos ?? [])
      .filter((servicio) => {
        if (!termino) {
          return true;
        }

        return [servicio.nombre, servicio.descripcion].some((valor) =>
          normalizarTexto(valor).includes(termino)
        );
      })
      .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
  }, [datos, busqueda]);

  const eliminar = (idServicio: number) => {
    Alert.alert(
      'Eliminar tipo de servicio',
      'Los servicios realizados asociados podrían verse afectados. ¿Continuar?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await eliminarServicio(idServicio);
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
    <AdminModuleGuard modulo="tiposServicio">
      <AdminScreen refreshing={refrescando} onRefresh={recargar}>
        <AdminHeader
          title="Tipos de servicio"
          subtitle="Catálogo de servicios que se aplican a las mascotas."
          eyebrow="Gestión"
          onBack={() => router.back()}
          action={
            puedeCrear(rol, 'tiposServicio') ? (
              <AdminButton
                label="+ Nuevo"
                compact
                onPress={() => router.push('/admin/tipos-servicio/nuevo')}
              />
            ) : undefined
          }
        />

        <AdminSearchBar
          value={busqueda}
          onChangeText={setBusqueda}
          placeholder="Buscar por nombre o descripción"
        />

        {cargando && !datos ? (
          <AdminLoading mensaje="Cargando tipos de servicio..." />
        ) : error && !datos ? (
          <AdminErrorState mensaje={error} onRetry={recargar} />
        ) : servicios.length === 0 ? (
          <AdminEmptyState
            icon="◇"
            title="No encontramos tipos de servicio"
            description={
              busqueda
                ? 'Probá con otro nombre o descripción.'
                : 'Todavía no hay tipos de servicio registrados.'
            }
            actionLabel={
              puedeCrear(rol, 'tiposServicio')
                ? 'Crear tipo de servicio'
                : undefined
            }
            onAction={() => router.push('/admin/tipos-servicio/nuevo')}
          />
        ) : (
          servicios.map((servicio) => (
            <View key={servicio.idServicio} style={AdminStyles.listCard}>
              <View style={AdminStyles.listHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={AdminStyles.listTitle}>{servicio.nombre}</Text>
                  <Text style={AdminStyles.listSubtitle}>
                    {servicio.descripcion || 'Sin descripción'}
                  </Text>
                </View>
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
                      `/admin/tipos-servicio/${servicio.idServicio}`
                    )
                  }
                >
                  <Text style={AdminStyles.listActionText}>
                    {puedeEditar(rol, 'tiposServicio')
                      ? 'Editar'
                      : 'Ver detalle'}
                  </Text>
                </Pressable>

                {puedeEliminar(rol, 'tiposServicio') ? (
                  <Pressable
                    style={[
                      AdminStyles.listAction,
                      AdminStyles.listActionDanger,
                    ]}
                    onPress={() => eliminar(servicio.idServicio)}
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
