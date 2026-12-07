import { useMemo, useState } from 'react';
import { Alert, Image, Pressable, Text, View } from 'react-native';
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
  eliminarMascota,
  obtenerMascotas,
} from '../../../services/mascotaService';
import { AdminStyles } from '../../../styles';
import { formatearFecha, normalizarTexto } from '../../../utils/adminFormat';
import {
  puedeCrear,
  puedeEditar,
  puedeEliminar,
} from '../../../utils/adminPermissions';

export default function MascotasAdmin() {
  const router = useRouter();
  const { rol } = useAdminSesion();
  const { datos, cargando, refrescando, error, recargar } =
    useAdminData(obtenerMascotas);

  const [busqueda, setBusqueda] = useState('');

  const mascotas = useMemo(() => {
    const termino = normalizarTexto(busqueda);

    return (datos ?? [])
      .filter((mascota) => {
        if (!termino) {
          return true;
        }

        return [
          mascota.nombre,
          mascota.especie,
          mascota.raza,
          mascota.nombreCliente,
          mascota.sexo,
        ].some((valor) => normalizarTexto(valor).includes(termino));
      })
      .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
  }, [datos, busqueda]);

  const eliminar = (idMascota: number) => {
    Alert.alert(
      'Eliminar mascota',
      'Esta acción no se puede deshacer. ¿Querés continuar?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await eliminarMascota(idMascota);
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
    <AdminModuleGuard modulo="mascotas">
      <AdminScreen refreshing={refrescando} onRefresh={recargar}>
        <AdminHeader
          title="Mascotas"
          subtitle="Pacientes de la clínica y sus dueños."
          eyebrow="Operación diaria"
          onBack={() => router.back()}
          action={
            puedeCrear(rol, 'mascotas') ? (
              <AdminButton
                label="+ Nueva"
                compact
                onPress={() => router.push('/admin/mascotas/nuevo')}
              />
            ) : undefined
          }
        />

        <AdminSearchBar
          value={busqueda}
          onChangeText={setBusqueda}
          placeholder="Buscar por nombre, especie o dueño"
        />

        {cargando && !datos ? (
          <AdminLoading mensaje="Cargando mascotas..." />
        ) : error && !datos ? (
          <AdminErrorState mensaje={error} onRetry={recargar} />
        ) : mascotas.length === 0 ? (
          <AdminEmptyState
            icon="🐾"
            title="No encontramos mascotas"
            description={
              busqueda
                ? 'Probá con otro nombre, especie o dueño.'
                : 'Todavía no hay mascotas registradas.'
            }
            actionLabel={
              puedeCrear(rol, 'mascotas') ? 'Registrar mascota' : undefined
            }
            onAction={() => router.push('/admin/mascotas/nuevo')}
          />
        ) : (
          mascotas.map((mascota) => (
            <View key={mascota.idMascota} style={AdminStyles.listCard}>
              <View style={AdminStyles.listHeader}>
                <View style={{ flexDirection: 'row', gap: 11, flex: 1 }}>
                  {mascota.imageUrl ? (
                    <Image
                      source={{ uri: mascota.imageUrl }}
                      style={{
                        width: 54,
                        height: 54,
                        borderRadius: 12,
                        backgroundColor: '#E9E0F4',
                      }}
                    />
                  ) : (
                    <View
                      style={{
                        width: 54,
                        height: 54,
                        borderRadius: 12,
                        backgroundColor: '#E9E0F4',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Text style={{ fontSize: 22 }}>🐾</Text>
                    </View>
                  )}

                  <View style={{ flex: 1 }}>
                    <Text style={AdminStyles.listTitle}>{mascota.nombre}</Text>
                    <Text style={AdminStyles.listSubtitle}>
                      {[mascota.especie, mascota.raza]
                        .filter(Boolean)
                        .join(' · ') || 'Sin raza registrada'}
                    </Text>
                    <Text style={AdminStyles.listSubtitle}>
                      Dueño: {mascota.nombreCliente || 'Sin asignar'}
                    </Text>
                  </View>
                </View>
              </View>

              <View style={AdminStyles.listRow}>
                <Text style={AdminStyles.listLabel}>Sexo</Text>
                <Text style={AdminStyles.listValue}>
                  {mascota.sexo || 'No especificado'}
                </Text>
              </View>

              <View style={AdminStyles.listRow}>
                <Text style={AdminStyles.listLabel}>Nacimiento</Text>
                <Text style={AdminStyles.listValue}>
                  {mascota.fechaNacimiento
                    ? formatearFecha(mascota.fechaNacimiento)
                    : 'Sin fecha'}
                </Text>
              </View>

              <View style={AdminStyles.listRow}>
                <Text style={AdminStyles.listLabel}>Peso</Text>
                <Text style={AdminStyles.listValue}>
                  {mascota.peso != null ? `${mascota.peso} kg` : 'Sin dato'}
                </Text>
              </View>

              <View style={AdminStyles.listActions}>
                <Pressable
                  style={AdminStyles.listAction}
                  onPress={() =>
                    router.push(`/admin/mascotas/${mascota.idMascota}`)
                  }
                >
                  <Text style={AdminStyles.listActionText}>
                    {puedeEditar(rol, 'mascotas') ? 'Editar' : 'Ver detalle'}
                  </Text>
                </Pressable>

                {puedeEliminar(rol, 'mascotas') ? (
                  <Pressable
                    style={[
                      AdminStyles.listAction,
                      AdminStyles.listActionDanger,
                    ]}
                    onPress={() => eliminar(mascota.idMascota)}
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
