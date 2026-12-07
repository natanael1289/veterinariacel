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
  eliminarTipoConsulta,
  obtenerTiposConsulta,
} from '../../../services/tipoConsultaService';
import { AdminStyles } from '../../../styles';
import { formatearMoneda, normalizarTexto } from '../../../utils/adminFormat';
import {
  puedeCrear,
  puedeEditar,
  puedeEliminar,
} from '../../../utils/adminPermissions';

export default function TiposConsultaAdmin() {
  const router = useRouter();
  const { rol } = useAdminSesion();
  const { datos, cargando, refrescando, error, recargar } =
    useAdminData(obtenerTiposConsulta);

  const [busqueda, setBusqueda] = useState('');

  const tipos = useMemo(() => {
    const termino = normalizarTexto(busqueda);

    return (datos ?? [])
      .filter((tipo) => {
        if (!termino) {
          return true;
        }

        return [tipo.nombre, tipo.descripcion].some((valor) =>
          normalizarTexto(valor).includes(termino)
        );
      })
      .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
  }, [datos, busqueda]);

  const eliminar = (idTipoConsulta: number) => {
    Alert.alert(
      'Eliminar tipo de consulta',
      'Las consultas asociadas podrían verse afectadas. ¿Continuar?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await eliminarTipoConsulta(idTipoConsulta);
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
    <AdminModuleGuard modulo="tiposConsulta">
      <AdminScreen refreshing={refrescando} onRefresh={recargar}>
        <AdminHeader
          title="Tipos de consulta"
          subtitle="Categorías y precios que se usan en las consultas."
          eyebrow="Gestión"
          onBack={() => router.back()}
          action={
            puedeCrear(rol, 'tiposConsulta') ? (
              <AdminButton
                label="+ Nuevo"
                compact
                onPress={() => router.push('/admin/tipos-consulta/nuevo')}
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
          <AdminLoading mensaje="Cargando tipos de consulta..." />
        ) : error && !datos ? (
          <AdminErrorState mensaje={error} onRetry={recargar} />
        ) : tipos.length === 0 ? (
          <AdminEmptyState
            icon="☰"
            title="No encontramos tipos de consulta"
            description={
              busqueda
                ? 'Probá con otro nombre o descripción.'
                : 'Todavía no hay tipos de consulta registrados.'
            }
            actionLabel={
              puedeCrear(rol, 'tiposConsulta')
                ? 'Crear tipo de consulta'
                : undefined
            }
            onAction={() => router.push('/admin/tipos-consulta/nuevo')}
          />
        ) : (
          tipos.map((tipo) => (
            <View key={tipo.idTipoConsulta} style={AdminStyles.listCard}>
              <View style={AdminStyles.listHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={AdminStyles.listTitle}>{tipo.nombre}</Text>
                  <Text style={AdminStyles.listSubtitle}>
                    {tipo.descripcion || 'Sin descripción'}
                  </Text>
                </View>
              </View>

              <View style={AdminStyles.listRow}>
                <Text style={AdminStyles.listLabel}>Precio</Text>
                <Text style={AdminStyles.listValue}>
                  {formatearMoneda(tipo.precio)}
                </Text>
              </View>

              <View style={AdminStyles.listActions}>
                <Pressable
                  style={AdminStyles.listAction}
                  onPress={() =>
                    router.push(
                      `/admin/tipos-consulta/${tipo.idTipoConsulta}`
                    )
                  }
                >
                  <Text style={AdminStyles.listActionText}>
                    {puedeEditar(rol, 'tiposConsulta')
                      ? 'Editar'
                      : 'Ver detalle'}
                  </Text>
                </Pressable>

                {puedeEliminar(rol, 'tiposConsulta') ? (
                  <Pressable
                    style={[
                      AdminStyles.listAction,
                      AdminStyles.listActionDanger,
                    ]}
                    onPress={() => eliminar(tipo.idTipoConsulta)}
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
