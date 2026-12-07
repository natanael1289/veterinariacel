import { useMemo, useState } from 'react';
import { Alert, Image, Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import AdminBadge from '../../../components/admin/AdminBadge';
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
  eliminarProducto,
  obtenerProductosAdmin,
} from '../../../services/productoService';
import { AdminStyles } from '../../../styles';
import { formatearMoneda, normalizarTexto } from '../../../utils/adminFormat';
import {
  puedeCrear,
  puedeEditar,
  puedeEliminar,
} from '../../../utils/adminPermissions';

export default function ProductosAdmin() {
  const router = useRouter();
  const { rol } = useAdminSesion();
  const { datos, cargando, refrescando, error, recargar } =
    useAdminData(obtenerProductosAdmin);

  const [busqueda, setBusqueda] = useState('');
  const [categoria, setCategoria] = useState('Todas');
  const [soloStockBajo, setSoloStockBajo] = useState(false);

  const categorias = useMemo(
    () =>
      Array.from(
        new Set((datos ?? []).map((producto) => producto.nombreCategoria))
      ).sort((a, b) => a.localeCompare(b, 'es')),
    [datos]
  );

  const productos = useMemo(() => {
    const termino = normalizarTexto(busqueda);

    return (datos ?? [])
      .filter((producto) => {
        if (categoria !== 'Todas' && producto.nombreCategoria !== categoria) {
          return false;
        }

        if (soloStockBajo && producto.stock > 5) {
          return false;
        }

        if (!termino) {
          return true;
        }

        return [
          producto.nombre,
          producto.descripcion,
          producto.nombreCategoria,
        ].some((valor) => normalizarTexto(valor).includes(termino));
      })
      .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
  }, [datos, busqueda, categoria, soloStockBajo]);

  const eliminar = (idProducto: number) => {
    Alert.alert(
      'Eliminar producto',
      'Esta acción no se puede deshacer. ¿Querés continuar?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await eliminarProducto(idProducto);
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
    <AdminModuleGuard modulo="productos">
      <AdminScreen refreshing={refrescando} onRefresh={recargar}>
        <AdminHeader
          title="Productos"
          subtitle="Catálogo, precios y stock de la tienda."
          eyebrow="Tienda"
          onBack={() => router.back()}
          action={
            puedeCrear(rol, 'productos') ? (
              <AdminButton
                label="+ Nuevo"
                compact
                onPress={() => router.push('/admin/productos/nuevo')}
              />
            ) : undefined
          }
        />

        <AdminSearchBar
          value={busqueda}
          onChangeText={setBusqueda}
          placeholder="Buscar por nombre o categoría"
        />

        <View style={AdminStyles.filterRow}>
          <Pressable
            style={[
              AdminStyles.filterChip,
              categoria === 'Todas' && AdminStyles.filterChipActive,
            ]}
            onPress={() => setCategoria('Todas')}
          >
            <Text
              style={[
                AdminStyles.filterChipText,
                categoria === 'Todas' && AdminStyles.filterChipTextActive,
              ]}
            >
              Todas
            </Text>
          </Pressable>

          {categorias.map((opcion) => {
            const activa = categoria === opcion;

            return (
              <Pressable
                key={opcion}
                style={[
                  AdminStyles.filterChip,
                  activa && AdminStyles.filterChipActive,
                ]}
                onPress={() => setCategoria(opcion)}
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

          <Pressable
            style={[
              AdminStyles.filterChip,
              soloStockBajo && AdminStyles.filterChipActive,
            ]}
            onPress={() => setSoloStockBajo((actual) => !actual)}
          >
            <Text
              style={[
                AdminStyles.filterChipText,
                soloStockBajo && AdminStyles.filterChipTextActive,
              ]}
            >
              Stock bajo
            </Text>
          </Pressable>
        </View>

        {cargando && !datos ? (
          <AdminLoading mensaje="Cargando productos..." />
        ) : error && !datos ? (
          <AdminErrorState mensaje={error} onRetry={recargar} />
        ) : productos.length === 0 ? (
          <AdminEmptyState
            icon="▤"
            title="No encontramos productos"
            description={
              busqueda || categoria !== 'Todas' || soloStockBajo
                ? 'Probá con otros filtros o términos de búsqueda.'
                : 'Todavía no hay productos en el catálogo.'
            }
            actionLabel={
              puedeCrear(rol, 'productos') ? 'Crear producto' : undefined
            }
            onAction={() => router.push('/admin/productos/nuevo')}
          />
        ) : (
          productos.map((producto) => (
            <View key={producto.idProducto} style={AdminStyles.listCard}>
              <View style={AdminStyles.listHeader}>
                <View style={{ flexDirection: 'row', gap: 11, flex: 1 }}>
                  {producto.imageUrl ? (
                    <Image
                      source={{ uri: producto.imageUrl }}
                      style={{
                        width: 58,
                        height: 58,
                        borderRadius: 12,
                        backgroundColor: '#E9E0F4',
                      }}
                    />
                  ) : (
                    <View
                      style={{
                        width: 58,
                        height: 58,
                        borderRadius: 12,
                        backgroundColor: '#E9E0F4',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Text style={{ fontSize: 22 }}>▤</Text>
                    </View>
                  )}

                  <View style={{ flex: 1 }}>
                    <Text style={AdminStyles.listTitle}>{producto.nombre}</Text>
                    <Text style={AdminStyles.listSubtitle}>
                      {producto.nombreCategoria}
                    </Text>
                    <Text style={AdminStyles.listSubtitle}>
                      {formatearMoneda(producto.precioVenta)}
                    </Text>
                  </View>
                </View>

                <AdminBadge
                  label={`Stock ${producto.stock}`}
                  tone={
                    producto.stock <= 0
                      ? 'danger'
                      : producto.stock <= 5
                        ? 'warning'
                        : 'success'
                  }
                />
              </View>

              <View style={AdminStyles.listRow}>
                <Text style={AdminStyles.listLabel}>Costo</Text>
                <Text style={AdminStyles.listValue}>
                  {formatearMoneda(producto.costoCompra)}
                </Text>
              </View>

              {producto.descripcion ? (
                <View style={AdminStyles.listRow}>
                  <Text style={AdminStyles.listLabel}>Descripción</Text>
                  <Text style={AdminStyles.listValue}>
                    {producto.descripcion}
                  </Text>
                </View>
              ) : null}

              <View style={AdminStyles.listActions}>
                <Pressable
                  style={AdminStyles.listAction}
                  onPress={() =>
                    router.push(`/admin/productos/${producto.idProducto}`)
                  }
                >
                  <Text style={AdminStyles.listActionText}>
                    {puedeEditar(rol, 'productos') ? 'Editar' : 'Ver detalle'}
                  </Text>
                </Pressable>

                {puedeEliminar(rol, 'productos') ? (
                  <Pressable
                    style={[
                      AdminStyles.listAction,
                      AdminStyles.listActionDanger,
                    ]}
                    onPress={() => eliminar(producto.idProducto)}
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
