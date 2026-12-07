import { useCallback, useMemo, useState } from 'react';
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
  eliminarReceta,
  obtenerRecetas,
} from '../../../services/recetaService';
import { obtenerDetallesReceta } from '../../../services/detalleRecetaService';
import { AdminStyles } from '../../../styles';
import { formatearFecha, normalizarTexto } from '../../../utils/adminFormat';
import {
  puedeCrear,
  puedeEditar,
  puedeEliminar,
} from '../../../utils/adminPermissions';

export default function RecetasAdmin() {
  const router = useRouter();
  const { rol } = useAdminSesion();

  const cargar = useCallback(async () => {
    const [recetas, detalles] = await Promise.all([
      obtenerRecetas(),
      obtenerDetallesReceta(),
    ]);

    return { recetas, detalles };
  }, []);

  const { datos, cargando, refrescando, error, recargar } =
    useAdminData(cargar);

  const [busqueda, setBusqueda] = useState('');

  const recetas = useMemo(() => {
    const termino = normalizarTexto(busqueda);

    return (datos?.recetas ?? [])
      .filter((receta) => {
        if (!termino) {
          return true;
        }

        return [receta.nombreMascota, receta.indicaciones].some((valor) =>
          normalizarTexto(valor).includes(termino)
        );
      })
      .sort((a, b) => b.idReceta - a.idReceta);
  }, [datos, busqueda]);

  const medicamentosPorReceta = useMemo(() => {
    const mapa = new Map<number, number>();

    for (const detalle of datos?.detalles ?? []) {
      mapa.set(detalle.idReceta, (mapa.get(detalle.idReceta) ?? 0) + 1);
    }

    return mapa;
  }, [datos]);

  const eliminar = (idReceta: number) => {
    Alert.alert(
      'Eliminar receta',
      'Si tiene medicamentos asociados, primero deberás eliminarlos. ¿Continuar?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await eliminarReceta(idReceta);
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
    <AdminModuleGuard modulo="recetas">
      <AdminScreen refreshing={refrescando} onRefresh={recargar}>
        <AdminHeader
          title="Recetas"
          subtitle="Indicaciones y medicamentos de cada consulta."
          eyebrow="Atención veterinaria"
          onBack={() => router.back()}
          action={
            puedeCrear(rol, 'recetas') ? (
              <AdminButton
                label="+ Nueva"
                compact
                onPress={() => router.push('/admin/recetas/nuevo')}
              />
            ) : undefined
          }
        />

        <AdminSearchBar
          value={busqueda}
          onChangeText={setBusqueda}
          placeholder="Buscar por mascota o indicaciones"
        />

        {cargando && !datos ? (
          <AdminLoading mensaje="Cargando recetas..." />
        ) : error && !datos ? (
          <AdminErrorState mensaje={error} onRetry={recargar} />
        ) : recetas.length === 0 ? (
          <AdminEmptyState
            icon="℞"
            title="No encontramos recetas"
            description={
              busqueda
                ? 'Probá con otro nombre o indicación.'
                : 'Todavía no hay recetas registradas.'
            }
            actionLabel={
              puedeCrear(rol, 'recetas') ? 'Crear receta' : undefined
            }
            onAction={() => router.push('/admin/recetas/nuevo')}
          />
        ) : (
          recetas.map((receta) => {
            const cantidadMedicamentos =
              medicamentosPorReceta.get(receta.idReceta) ?? 0;

            return (
              <View key={receta.idReceta} style={AdminStyles.listCard}>
                <View style={AdminStyles.listHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={AdminStyles.listTitle}>
                      {receta.nombreMascota || `Receta #${receta.idReceta}`}
                    </Text>
                    <Text style={AdminStyles.listSubtitle}>
                      {formatearFecha(receta.fecha)} · Consulta #
                      {receta.idConsulta}
                    </Text>
                  </View>
                </View>

                <View style={AdminStyles.listRow}>
                  <Text style={AdminStyles.listLabel}>Indicaciones</Text>
                  <Text style={AdminStyles.listValue}>
                    {receta.indicaciones || '—'}
                  </Text>
                </View>

                <View style={AdminStyles.listRow}>
                  <Text style={AdminStyles.listLabel}>Medicamentos</Text>
                  <Text style={AdminStyles.listValue}>
                    {cantidadMedicamentos}
                  </Text>
                </View>

                <View style={AdminStyles.listActions}>
                  <Pressable
                    style={AdminStyles.listAction}
                    onPress={() =>
                      router.push(`/admin/recetas/${receta.idReceta}`)
                    }
                  >
                    <Text style={AdminStyles.listActionText}>
                      {puedeEditar(rol, 'recetas') ? 'Editar' : 'Ver detalle'}
                    </Text>
                  </Pressable>

                  {puedeEliminar(rol, 'recetas') ? (
                    <Pressable
                      style={[
                        AdminStyles.listAction,
                        AdminStyles.listActionDanger,
                      ]}
                      onPress={() => eliminar(receta.idReceta)}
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
