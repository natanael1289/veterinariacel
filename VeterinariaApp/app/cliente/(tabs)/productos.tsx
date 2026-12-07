import { useCallback, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useFocusEffect, useRouter } from 'expo-router';

import CantidadStepper from '../../../components/CantidadStepper';
import ImagenProducto from '../../../components/ImagenProducto';
import {
  agregarProductoAlCarrito,
  obtenerMiCarrito,
} from '../../../services/carritoService';
import {
  agregarFavorito,
  obtenerMisFavoritos,
  quitarFavorito,
} from '../../../services/favoritoService';
import { obtenerCatalogo } from '../../../services/productoService';
import type { ProductoCatalogo } from '../../../models/producto';
import { Colors, TiendaStyles } from '../../../styles';
import { formatearPrecio } from '../../../utils/format';

export default function Productos() {
  const router = useRouter();

  const [productos, setProductos] = useState<ProductoCatalogo[]>([]);
  const [cargando, setCargando] = useState(true);
  const [actualizando, setActualizando] = useState(false);
  const [error, setError] = useState('');

  const [favoritosIds, setFavoritosIds] = useState<Set<number>>(new Set());
  const [carritoUnidades, setCarritoUnidades] = useState(0);
  const [procesandoFavorito, setProcesandoFavorito] = useState<number | null>(
    null
  );

  const [productoSeleccionado, setProductoSeleccionado] =
    useState<ProductoCatalogo | null>(null);
  const [cantidad, setCantidad] = useState(1);
  const [modalVisible, setModalVisible] = useState(false);
  const [agregando, setAgregando] = useState(false);

  const cargarCatalogo = useCallback(async (refrescar = false) => {
    try {
      if (refrescar) {
        setActualizando(true);
      } else {
        setCargando(true);
      }

      setError('');

      const resultado = await obtenerCatalogo();

      setProductos(resultado);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'No se pudo cargar el catálogo de productos.'
      );
    } finally {
      setCargando(false);
      setActualizando(false);
    }
  }, []);

  const cargarContexto = useCallback(async () => {
    const [favoritosResultado, carritoResultado] = await Promise.allSettled([
      obtenerMisFavoritos(),
      obtenerMiCarrito(),
    ]);

    if (favoritosResultado.status === 'fulfilled') {
      setFavoritosIds(
        new Set(
          favoritosResultado.value.map((favorito) => favorito.idProducto)
        )
      );
    }

    if (carritoResultado.status === 'fulfilled') {
      setCarritoUnidades(
        carritoResultado.value.detalles.reduce(
          (total, detalle) => total + detalle.cantidad,
          0
        )
      );
    }
  }, []);

  const catalogoCargado = useRef(false);

  useFocusEffect(
    useCallback(() => {
      if (!catalogoCargado.current) {
        catalogoCargado.current = true;
        cargarCatalogo();
      }

      cargarContexto();
    }, [cargarCatalogo, cargarContexto])
  );

  const alternarFavorito = async (producto: ProductoCatalogo) => {
    if (procesandoFavorito !== null) {
      return;
    }

    const esFavorito = favoritosIds.has(producto.idProducto);

    try {
      setProcesandoFavorito(producto.idProducto);

      if (esFavorito) {
        await quitarFavorito(producto.idProducto);

        setFavoritosIds((anteriores) => {
          const siguientes = new Set(anteriores);
          siguientes.delete(producto.idProducto);
          return siguientes;
        });
      } else {
        await agregarFavorito(producto.idProducto);

        setFavoritosIds(
          (anteriores) => new Set(anteriores).add(producto.idProducto)
        );
      }
    } catch (err) {
      Alert.alert(
        'Favoritos',
        err instanceof Error
          ? err.message
          : 'No se pudieron actualizar tus favoritos.'
      );
    } finally {
      setProcesandoFavorito(null);
    }
  };

  const abrirModal = (producto: ProductoCatalogo) => {
    setProductoSeleccionado(producto);
    setCantidad(1);
    setModalVisible(true);
  };

  const cerrarModal = () => {
    if (agregando) {
      return;
    }

    setModalVisible(false);
    setProductoSeleccionado(null);
    setCantidad(1);
  };

  const confirmarAgregar = async () => {
    if (!productoSeleccionado || cantidad < 1 || agregando) {
      return;
    }

    const producto = productoSeleccionado;
    const cantidadAgregada = cantidad;

    try {
      setAgregando(true);

      await agregarProductoAlCarrito(producto.idProducto, cantidadAgregada);

      setModalVisible(false);
      setProductoSeleccionado(null);
      setCantidad(1);

      try {
        const carrito = await obtenerMiCarrito();

        setCarritoUnidades(
          carrito.detalles.reduce(
            (total, detalle) => total + detalle.cantidad,
            0
          )
        );
      } catch {
        // El contador se actualizará al volver a la pantalla.
      }

      Alert.alert(
        'Producto agregado',
        `Se agregaron ${cantidadAgregada} unidad(es) de ${producto.nombre} al carrito.`
      );
    } catch (err) {
      Alert.alert(
        'No se pudo agregar',
        err instanceof Error
          ? err.message
          : 'Verificá el stock disponible e intentá nuevamente.'
      );
    } finally {
      setAgregando(false);
    }
  };

  return (
    <View style={TiendaStyles.container}>
      <StatusBar style="dark" />

      <ScrollView
        contentContainerStyle={TiendaStyles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={actualizando}
            onRefresh={() => cargarCatalogo(true)}
            tintColor={Colors.primary}
          />
        }
      >
        <View style={TiendaStyles.header}>
          <Text style={TiendaStyles.title}>Tienda</Text>

          <Text style={TiendaStyles.subtitle}>
            Encontrá todo lo que necesitás para el cuidado de tu mascota.
          </Text>

          <View style={TiendaStyles.quickActions}>
            <Pressable
              style={({ pressed }) => [
                TiendaStyles.quickButton,
                pressed && TiendaStyles.quickButtonPressed,
              ]}
              onPress={() => router.push('/cliente/carrito')}
            >
              <Text style={TiendaStyles.quickButtonText}>🛒 Mi carrito</Text>

              {carritoUnidades > 0 ? (
                <View style={TiendaStyles.badge}>
                  <Text style={TiendaStyles.badgeText}>
                    {carritoUnidades}
                  </Text>
                </View>
              ) : null}
            </Pressable>

            <Pressable
              style={({ pressed }) => [
                TiendaStyles.quickButton,
                pressed && TiendaStyles.quickButtonPressed,
              ]}
              onPress={() => router.push('/cliente/favoritos')}
            >
              <Text style={TiendaStyles.quickButtonText}>♡ Favoritos</Text>

              {favoritosIds.size > 0 ? (
                <View style={TiendaStyles.badge}>
                  <Text style={TiendaStyles.badgeText}>
                    {favoritosIds.size}
                  </Text>
                </View>
              ) : null}
            </Pressable>
          </View>
        </View>

        {cargando ? (
          <View style={TiendaStyles.centerContent}>
            <ActivityIndicator size="large" color={Colors.primary} />

            <Text style={TiendaStyles.loadingText}>
              Cargando productos...
            </Text>
          </View>
        ) : error ? (
          <View style={TiendaStyles.emptyCard}>
            <Text style={TiendaStyles.emptyIcon}>⚠️</Text>

            <Text style={TiendaStyles.emptyTitle}>
              No pudimos cargar los productos
            </Text>

            <Text style={TiendaStyles.emptyDescription}>{error}</Text>

            <Text
              style={TiendaStyles.retryText}
              onPress={() => cargarCatalogo()}
            >
              Volver a intentar
            </Text>
          </View>
        ) : productos.length === 0 ? (
          <View style={TiendaStyles.emptyCard}>
            <Text style={TiendaStyles.emptyIcon}>▤</Text>

            <Text style={TiendaStyles.emptyTitle}>
              Todavía no hay productos
            </Text>

            <Text style={TiendaStyles.emptyDescription}>
              Cuando se carguen productos, aparecerán acá.
            </Text>
          </View>
        ) : (
          <>
            <View style={TiendaStyles.countContainer}>
              <Text style={TiendaStyles.countText}>
                {productos.length}{' '}
                {productos.length === 1
                  ? 'producto disponible'
                  : 'productos disponibles'}
              </Text>
            </View>

            {productos.map((producto) => {
              const esFavorito = favoritosIds.has(producto.idProducto);
              const procesando = procesandoFavorito === producto.idProducto;

              return (
                <View
                  key={producto.idProducto}
                  style={TiendaStyles.productCard}
                >
                  <ImagenProducto
                    uri={producto.imageUrl}
                    estilo={TiendaStyles.productImage}
                  />

                  <View style={TiendaStyles.cardBody}>
                    <View style={TiendaStyles.categoryBadge}>
                      <Text style={TiendaStyles.categoryText}>
                        {producto.nombreCategoria}
                      </Text>
                    </View>

                    <Text style={TiendaStyles.productName}>
                      {producto.nombre}
                    </Text>

                    {producto.descripcion ? (
                      <Text style={TiendaStyles.productDescription}>
                        {producto.descripcion}
                      </Text>
                    ) : null}

                    <Text style={TiendaStyles.productPrice}>
                      {formatearPrecio(producto.precioVenta)}
                    </Text>

                    <Pressable
                      style={({ pressed }) => [
                        TiendaStyles.favoriteButton,
                        esFavorito && TiendaStyles.favoriteButtonActive,
                        (pressed || procesandoFavorito !== null) &&
                          TiendaStyles.favoriteButtonDisabled,
                      ]}
                      onPress={() => alternarFavorito(producto)}
                      disabled={procesandoFavorito !== null}
                    >
                      {procesando ? (
                        <ActivityIndicator
                          size="small"
                          color={Colors.danger}
                        />
                      ) : (
                        <Text style={TiendaStyles.favoriteButtonText}>
                          {esFavorito
                            ? '♥ Quitar de favoritos'
                            : '♡ Agregar a favoritos'}
                        </Text>
                      )}
                    </Pressable>

                    {producto.disponible ? (
                      <Pressable
                        style={({ pressed }) => [
                          TiendaStyles.addButton,
                          pressed && TiendaStyles.addButtonPressed,
                        ]}
                        onPress={() => abrirModal(producto)}
                      >
                        <Text style={TiendaStyles.addButtonText}>
                          Agregar al carrito
                        </Text>
                      </Pressable>
                    ) : (
                      <>
                        <Text style={TiendaStyles.unavailableText}>
                          Sin stock
                        </Text>

                        <View
                          style={[
                            TiendaStyles.addButton,
                            TiendaStyles.addButtonDisabled,
                          ]}
                        >
                          <Text style={TiendaStyles.addButtonTextDisabled}>
                            No disponible
                          </Text>
                        </View>
                      </>
                    )}
                  </View>
                </View>
              );
            })}
          </>
        )}
      </ScrollView>

      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={cerrarModal}
      >
        <View style={TiendaStyles.modalOverlay}>
          <View style={TiendaStyles.modalCard}>
            <View style={TiendaStyles.modalHeader}>
              <Text style={TiendaStyles.modalTitle}>
                Agregar al carrito
              </Text>

              <Pressable
                onPress={cerrarModal}
                disabled={agregando}
                accessibilityRole="button"
                accessibilityLabel="Cerrar"
              >
                <Text style={TiendaStyles.modalClose}>×</Text>
              </Pressable>
            </View>

            <View style={TiendaStyles.modalBody}>
              <Text style={TiendaStyles.modalProductName}>
                {productoSeleccionado?.nombre}
              </Text>

              <Text style={TiendaStyles.modalPrice}>
                Precio unitario:{' '}
                {formatearPrecio(productoSeleccionado?.precioVenta ?? 0)}
              </Text>

              <Text style={TiendaStyles.modalLabel}>Cantidad</Text>

              <CantidadStepper
                cantidad={cantidad}
                onCambiar={setCantidad}
                deshabilitado={agregando}
              />
            </View>

            <View style={TiendaStyles.modalFooter}>
              <Pressable
                style={({ pressed }) => [
                  TiendaStyles.modalCancelButton,
                  pressed && TiendaStyles.quickButtonPressed,
                ]}
                onPress={cerrarModal}
                disabled={agregando}
              >
                <Text style={TiendaStyles.modalCancelText}>Cancelar</Text>
              </Pressable>

              <Pressable
                style={({ pressed }) => [
                  TiendaStyles.modalConfirmButton,
                  (pressed || agregando) &&
                    TiendaStyles.modalConfirmButtonDisabled,
                ]}
                onPress={confirmarAgregar}
                disabled={agregando}
              >
                <Text style={TiendaStyles.modalConfirmText}>
                  {agregando ? 'Agregando...' : 'Agregar'}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
