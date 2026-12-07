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
  eliminarVacuna,
  obtenerVacunas,
} from '../../../services/vacunaService';
import { AdminStyles } from '../../../styles';
import { formatearMoneda, normalizarTexto } from '../../../utils/adminFormat';
import {
  puedeCrear,
  puedeEditar,
  puedeEliminar,
} from '../../../utils/adminPermissions';

export default function VacunasAdmin() {
  const router = useRouter();
  const { rol } = useAdminSesion();
  const { datos, cargando, refrescando, error, recargar } =
    useAdminData(obtenerVacunas);

  const [busqueda, setBusqueda] = useState('');

  const vacunas = useMemo(() => {
    const termino = normalizarTexto(busqueda);

    return (datos ?? [])
      .filter((vacuna) => {
        if (!termino) {
          return true;
        }

        return [vacuna.nombre, vacuna.descripcion].some((valor) =>
          normalizarTexto(valor).includes(termino)
        );
      })
      .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
  }, [datos, busqueda]);

  const eliminar = (idVacuna: number) => {
    Alert.alert(
      'Eliminar vacuna',
      'Las vacunaciones asociadas podrían verse afectadas. ¿Continuar?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await eliminarVacuna(idVacuna);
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
    <AdminModuleGuard modulo="vacunas">
      <AdminScreen refreshing={refrescando} onRefresh={recargar}>
        <AdminHeader
          title="Vacunas"
          subtitle="Catálogo de vacunas disponibles."
          eyebrow="Prevención"
          onBack={() => router.back()}
          action={
            puedeCrear(rol, 'vacunas') ? (
              <AdminButton
                label="+ Nueva"
                compact
                onPress={() => router.push('/admin/vacunas/nuevo')}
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
          <AdminLoading mensaje="Cargando vacunas..." />
        ) : error && !datos ? (
          <AdminErrorState mensaje={error} onRetry={recargar} />
        ) : vacunas.length === 0 ? (
          <AdminEmptyState
            icon="💉"
            title="No encontramos vacunas"
            description={
              busqueda
                ? 'Probá con otro nombre o descripción.'
                : 'Todavía no hay vacunas en el catálogo.'
            }
            actionLabel={puedeCrear(rol, 'vacunas') ? 'Crear vacuna' : undefined}
            onAction={() => router.push('/admin/vacunas/nuevo')}
          />
        ) : (
          vacunas.map((vacuna) => (
            <View key={vacuna.idVacuna} style={AdminStyles.listCard}>
              <View style={AdminStyles.listHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={AdminStyles.listTitle}>{vacuna.nombre}</Text>
                  <Text style={AdminStyles.listSubtitle}>
                    {vacuna.descripcion || 'Sin descripción'}
                  </Text>
                </View>

                <View style={AdminStyles.countBadge}>
                  <Text style={AdminStyles.countBadgeText}>
                    {vacuna.duracionMeses
                      ? `${vacuna.duracionMeses} meses`
                      : 'Sin duración'}
                  </Text>
                </View>
              </View>

              <View style={AdminStyles.listRow}>
                <Text style={AdminStyles.listLabel}>Precio</Text>
                <Text style={AdminStyles.listValue}>
                  {formatearMoneda(vacuna.precio)}
                </Text>
              </View>

              <View style={AdminStyles.listActions}>
                <Pressable
                  style={AdminStyles.listAction}
                  onPress={() =>
                    router.push(`/admin/vacunas/${vacuna.idVacuna}`)
                  }
                >
                  <Text style={AdminStyles.listActionText}>
                    {puedeEditar(rol, 'vacunas') ? 'Editar' : 'Ver detalle'}
                  </Text>
                </Pressable>

                {puedeEliminar(rol, 'vacunas') ? (
                  <Pressable
                    style={[
                      AdminStyles.listAction,
                      AdminStyles.listActionDanger,
                    ]}
                    onPress={() => eliminar(vacuna.idVacuna)}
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
