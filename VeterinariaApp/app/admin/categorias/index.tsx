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
  eliminarCategoria,
  obtenerCategorias,
} from '../../../services/categoriaService';
import { AdminStyles } from '../../../styles';
import { normalizarTexto } from '../../../utils/adminFormat';
import {
  puedeCrear,
  puedeEditar,
  puedeEliminar,
} from '../../../utils/adminPermissions';

export default function CategoriasAdmin() {
  const router = useRouter();
  const { rol } = useAdminSesion();
  const { datos, cargando, refrescando, error, recargar } =
    useAdminData(obtenerCategorias);

  const [busqueda, setBusqueda] = useState('');

  const categorias = useMemo(() => {
    const termino = normalizarTexto(busqueda);

    return (datos ?? [])
      .filter((categoria) => {
        if (!termino) {
          return true;
        }

        return [categoria.nombre, categoria.descripcion].some((valor) =>
          normalizarTexto(valor).includes(termino)
        );
      })
      .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
  }, [datos, busqueda]);

  const eliminar = (idCategoria: number) => {
    Alert.alert(
      'Eliminar categoría',
      'Los productos asociados podrían quedar sin categoría. ¿Continuar?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await eliminarCategoria(idCategoria);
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
    <AdminModuleGuard modulo="categorias">
      <AdminScreen refreshing={refrescando} onRefresh={recargar}>
        <AdminHeader
          title="Categorías"
          subtitle="Organización del catálogo de productos."
          eyebrow="Tienda"
          onBack={() => router.back()}
          action={
            puedeCrear(rol, 'categorias') ? (
              <AdminButton
                label="+ Nueva"
                compact
                onPress={() => router.push('/admin/categorias/nuevo')}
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
          <AdminLoading mensaje="Cargando categorías..." />
        ) : error && !datos ? (
          <AdminErrorState mensaje={error} onRetry={recargar} />
        ) : categorias.length === 0 ? (
          <AdminEmptyState
            icon="▥"
            title="No encontramos categorías"
            description={
              busqueda
                ? 'Probá con otro nombre o descripción.'
                : 'Todavía no hay categorías registradas.'
            }
            actionLabel={
              puedeCrear(rol, 'categorias') ? 'Crear categoría' : undefined
            }
            onAction={() => router.push('/admin/categorias/nuevo')}
          />
        ) : (
          categorias.map((categoria) => (
            <View key={categoria.idCategoria} style={AdminStyles.listCard}>
              <View style={AdminStyles.listHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={AdminStyles.listTitle}>{categoria.nombre}</Text>
                  <Text style={AdminStyles.listSubtitle}>
                    {categoria.descripcion || 'Sin descripción'}
                  </Text>
                </View>
              </View>

              <View style={AdminStyles.listActions}>
                <Pressable
                  style={AdminStyles.listAction}
                  onPress={() =>
                    router.push(`/admin/categorias/${categoria.idCategoria}`)
                  }
                >
                  <Text style={AdminStyles.listActionText}>
                    {puedeEditar(rol, 'categorias') ? 'Editar' : 'Ver detalle'}
                  </Text>
                </Pressable>

                {puedeEliminar(rol, 'categorias') ? (
                  <Pressable
                    style={[
                      AdminStyles.listAction,
                      AdminStyles.listActionDanger,
                    ]}
                    onPress={() => eliminar(categoria.idCategoria)}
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
