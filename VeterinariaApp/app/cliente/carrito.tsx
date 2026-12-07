import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useFocusEffect, useRouter } from 'expo-router';

import CantidadStepper from '../../components/CantidadStepper';
import ImagenProducto from '../../components/ImagenProducto';
import {
  actualizarCantidadCarrito,
  eliminarProductoDelCarrito,
  obtenerMiCarrito,
} from '../../services/carritoService';
import type { Carrito, DetalleCarrito } from '../../models/carrito';
import { CarritoStyles, Colors } from '../../styles';
import { formatearPrecio } from '../../utils/format';

export default function CarritoCliente() {
  const router = useRouter();

  const [carrito, setCarrito] = useState<Carrito | null>(null);
  const [cargando, setCargando] = useState(true);
  const [actualizando, setActualizando] = useState(false);
  const [error, setError] = useState('');
  const [procesandoId, setProcesandoId] = useState<number | null>(null);
  const [eliminandoId, setEliminandoId] = useState<number | null>(null);

  const cargarCarrito = useCallback(async (refrescar = false) => {
    try {
      if (refrescar) {
        setActualizando(true);
      } else {
        setCargando(true);
      }

      setError('');

      const resultado = await obtenerMiCarrito();

      setCarrito(resultado);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'No se pudo cargar tu carrito.'
      );
    } finally {
      setCargando(false);
      setActualizando(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      cargarCarrito();
    }, [cargarCarrito])
  );

  const aplicarCantidadLocal = (idProducto: number, cantidad: number) => {
    setCarrito((anterior) => {
      if (!anterior) {
        return anterior;
      }

      const detalles = anterior.detalles.map((detalle) =>
        detalle.idProducto === idProducto
          ? {
              ...detalle,
              cantidad,
              subtotal: detalle.precioVenta * cantidad,
            }
          : detalle
      );

      const total = detalles.reduce(
        (suma, detalle) => suma + detalle.subtotal,
        0
      );

      return { ...anterior, detalles, total };
    });
  };

  const cambiarCantidad = async (
    detalle: DetalleCarrito,
    nuevaCantidad: number
  ) => {
    if (nuevaCantidad < 1 || procesandoId !== null) {
      return;
    }

    const cantidadAnterior = detalle.cantidad;

    try {
      setProcesandoId(detalle.idProducto);
      setError('');
      aplicarCantidadLocal(detalle.idProducto, nuevaCantidad);

      await actualizarCantidadCarrito(detalle.idProducto, nuevaCantidad);
    } catch (err) {
      aplicarCantidadLocal(detalle.idProducto, cantidadAnterior);

      Alert.alert(
        'No se pudo actualizar',
        err instanceof Error
          ? err.message
          : 'Verificá el stock disponible e intentá nuevamente.'
      );
    } finally {
      setProcesandoId(null);
    }
  };

  const confirmarEliminar = (detalle: DetalleCarrito) => {
    Alert.alert(
      'Eliminar producto',
      `¿Querés quitar ${detalle.nombreProducto} del carrito?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              setEliminandoId(detalle.idProducto);
              setError('');

              await eliminarProductoDelCarrito(detalle.idProducto);
              await cargarCarrito(true);
            } catch (err) {
              Alert.alert(
                'No se pudo eliminar',
                err instanceof Error
                  ? err.message
                  : 'Intentá nuevamente en unos instantes.'
              );
            } finally {
              setEliminandoId(null);
            }
          },
        },
      ]
    );
  };

  const unidades =
    carrito?.detalles.reduce(
      (total, detalle) => total + detalle.cantidad,
      0
    ) ?? 0;

  const procesando = procesandoId !== null || eliminandoId !== null;

  return (
    <View style={CarritoStyles.container}>
      <StatusBar style="dark" />

      <ScrollView
        contentContainerStyle={CarritoStyles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={actualizando}
            onRefresh={() => cargarCarrito(true)}
            tintColor={Colors.primary}
          />
        }
      >
        <View style={CarritoStyles.header}>
          <Pressable
            style={CarritoStyles.backButton}
            onPress={() => router.back()}
          >
            <Text style={CarritoStyles.backText}>← Volver</Text>
          </Pressable>

          <Text style={CarritoStyles.title}>Mi carrito</Text>

          <Text style={CarritoStyles.subtitle}>
            Revisá los productos que elegiste antes de continuar.
          </Text>
        </View>

        {cargando ? (
          <View style={CarritoStyles.centerContent}>
            <ActivityIndicator size="large" color={Colors.primary} />

            <Text style={CarritoStyles.loadingText}>
              Cargando tu carrito...
            </Text>
          </View>
        ) : error && !carrito ? (
          <View style={CarritoStyles.emptyCard}>
            <Text style={CarritoStyles.emptyIcon}>⚠️</Text>

            <Text style={CarritoStyles.emptyTitle}>
              No pudimos cargar tu carrito
            </Text>

            <Text style={CarritoStyles.emptyDescription}>{error}</Text>

            <Text
              style={CarritoStyles.retryText}
              onPress={() => cargarCarrito()}
            >
              Volver a intentar
            </Text>
          </View>
        ) : !carrito || carrito.detalles.length === 0 ? (
          <View style={CarritoStyles.emptyCard}>
            <Text style={CarritoStyles.emptyIcon}>🛒</Text>

            <Text style={CarritoStyles.emptyTitle}>
              Tu carrito está vacío
            </Text>

            <Text style={CarritoStyles.emptyDescription}>
              Descubrí nuestra selección de productos pensados para el
              bienestar de tu mascota.
            </Text>

            <Pressable
              style={({ pressed }) => [
                CarritoStyles.primaryButton,
                pressed && CarritoStyles.primaryButtonPressed,
              ]}
              onPress={() => router.navigate('/cliente/productos')}
            >
              <Text style={CarritoStyles.primaryButtonText}>
                Explorar productos →
              </Text>
            </Pressable>
          </View>
        ) : (
          <>
            {error ? (
              <View style={CarritoStyles.errorCard}>
                <Text style={CarritoStyles.errorText}>{error}</Text>
              </View>
            ) : null}

            {carrito.detalles.map((detalle) => {
              const eliminando = eliminandoId === detalle.idProducto;

              return (
                <View
                  key={detalle.idProducto}
                  style={CarritoStyles.itemCard}
                >
                  <View style={CarritoStyles.itemRow}>
                    <ImagenProducto
                      uri={detalle.imageUrl}
                      estilo={CarritoStyles.itemImage}
                    />

                    <View style={CarritoStyles.itemInfo}>
                      <Text style={CarritoStyles.itemName}>
                        {detalle.nombreProducto}
                      </Text>

                      <Text style={CarritoStyles.itemPrice}>
                        Precio unitario:{' '}
                        {formatearPrecio(detalle.precioVenta)}
                      </Text>

                      <Text style={CarritoStyles.itemSubtotal}>
                        Subtotal: {formatearPrecio(detalle.subtotal)}
                      </Text>
                    </View>
                  </View>

                  <View style={CarritoStyles.itemActions}>
                    <CantidadStepper
                      cantidad={detalle.cantidad}
                      onCambiar={(nuevaCantidad) =>
                        cambiarCantidad(detalle, nuevaCantidad)
                      }
                      deshabilitado={procesando}
                      estilo={CarritoStyles.stepper}
                    />

                    <Pressable
                      style={({ pressed }) => [
                        CarritoStyles.removeButton,
                        (pressed || procesando) &&
                          CarritoStyles.removeButtonDisabled,
                      ]}
                      onPress={() => confirmarEliminar(detalle)}
                      disabled={procesando}
                    >
                      {eliminando ? (
                        <ActivityIndicator
                          size="small"
                          color={Colors.danger}
                        />
                      ) : (
                        <Text style={CarritoStyles.removeButtonText}>
                          Eliminar
                        </Text>
                      )}
                    </Pressable>
                  </View>
                </View>
              );
            })}

            <View style={CarritoStyles.summaryCard}>
              <Text style={CarritoStyles.summaryTitle}>
                Resumen de compra
              </Text>

              <View style={CarritoStyles.summaryRow}>
                <Text style={CarritoStyles.summaryLabel}>Productos</Text>
                <Text style={CarritoStyles.summaryValue}>{unidades}</Text>
              </View>

              <View
                style={[
                  CarritoStyles.summaryRow,
                  CarritoStyles.summaryTotal,
                ]}
              >
                <Text style={CarritoStyles.summaryTotalLabel}>Total</Text>

                <Text style={CarritoStyles.summaryTotalValue}>
                  {formatearPrecio(carrito.total)}
                </Text>
              </View>

              <Pressable
                style={({ pressed }) => [
                  CarritoStyles.primaryButton,
                  pressed && CarritoStyles.primaryButtonPressed,
                  procesando && CarritoStyles.primaryButtonDisabled,
                ]}
                onPress={() => router.push('/cliente/checkout')}
                disabled={procesando}
              >
                <Text style={CarritoStyles.primaryButtonText}>
                  Finalizar compra →
                </Text>
              </Pressable>

              <Pressable
                style={({ pressed }) => [
                  CarritoStyles.secondaryButton,
                  pressed && CarritoStyles.secondaryButtonPressed,
                ]}
                onPress={() => router.navigate('/cliente/productos')}
              >
                <Text style={CarritoStyles.secondaryButtonText}>
                  Seguir comprando
                </Text>
              </Pressable>
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}
