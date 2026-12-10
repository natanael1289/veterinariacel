import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useFocusEffect, useRouter } from 'expo-router';
import * as Linking from 'expo-linking';

import ImagenProducto from '../../components/ImagenProducto';
import { obtenerMiCarrito } from '../../services/carritoService';
import { crearPagoCarrito } from '../../services/pagoService';
import type { Carrito } from '../../models/carrito';
import { CheckoutStyles, Colors } from '../../styles';
import { formatearPrecio } from '../../utils/format';

export default function CheckoutCliente() {
  const router = useRouter();

  const [carrito, setCarrito] = useState<Carrito | null>(null);
  const [cargando, setCargando] = useState(true);
  const [procesando, setProcesando] = useState(false);
  const [error, setError] = useState('');

  const cargarCarrito = useCallback(async () => {
    try {
      setCargando(true);
      setError('');

      const resultado = await obtenerMiCarrito();

      setCarrito(resultado);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'No se pudo cargar el resumen de compra.'
      );
    } finally {
      setCargando(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      cargarCarrito();
    }, [cargarCarrito])
  );

  const pagarConMercadoPago = async () => {
    if (procesando || !carrito || carrito.detalles.length === 0) {
      return;
    }

    try {
      setProcesando(true);
      setError('');

      const pago = await crearPagoCarrito();

      if (!pago || !pago.url) {
        throw new Error(
          'No se pudo obtener la URL de pago de Mercado Pago.'
        );
      }

      const disponible = await Linking.canOpenURL(pago.url);

      if (!disponible) {
        throw new Error(
          'No se pudo abrir Mercado Pago en este dispositivo.'
        );
      }

      await Linking.openURL(pago.url);

      router.replace({
        pathname: '/cliente/pago-resultado',
        params: { pagoId: String(pago.pagoId) },
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'No se pudo iniciar el pago con Mercado Pago.'
      );
    } finally {
      setProcesando(false);
    }
  };

  const unidades =
    carrito?.detalles.reduce(
      (total, detalle) => total + detalle.cantidad,
      0
    ) ?? 0;

  return (
    <View style={CheckoutStyles.container}>
      <StatusBar style="dark" />

      <ScrollView
        contentContainerStyle={CheckoutStyles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={CheckoutStyles.header}>
          <Pressable
            style={CheckoutStyles.backButton}
            onPress={() => router.back()}
          >
            <Text style={CheckoutStyles.backText}>
              ← Volver al carrito
            </Text>
          </Pressable>

          <Text style={CheckoutStyles.title}>Finalizar compra</Text>

          <Text style={CheckoutStyles.subtitle}>
            Revisá los productos antes de confirmar tu compra.
          </Text>
        </View>

        {cargando ? (
          <View style={CheckoutStyles.centerContent}>
            <ActivityIndicator size="large" color={Colors.primary} />

            <Text style={CheckoutStyles.loadingText}>
              Cargando resumen de compra...
            </Text>
          </View>
        ) : error && !carrito ? (
          <View style={CheckoutStyles.emptyCard}>
            <Text style={CheckoutStyles.emptyIcon}>⚠️</Text>

            <Text style={CheckoutStyles.emptyTitle}>
              No pudimos cargar el resumen
            </Text>

            <Text style={CheckoutStyles.emptyDescription}>{error}</Text>

            <Pressable
              style={({ pressed }) => [
                CheckoutStyles.primaryButton,
                pressed && CheckoutStyles.primaryButtonPressed,
              ]}
              onPress={() => cargarCarrito()}
            >
              <Text style={CheckoutStyles.primaryButtonText}>
                Volver a intentar
              </Text>
            </Pressable>
          </View>
        ) : !carrito || carrito.detalles.length === 0 ? (
          <View style={CheckoutStyles.emptyCard}>
            <Text style={CheckoutStyles.emptyIcon}>🛒</Text>

            <Text style={CheckoutStyles.emptyTitle}>
              Tu carrito está vacío
            </Text>

            <Text style={CheckoutStyles.emptyDescription}>
              Agregá productos antes de realizar una compra.
            </Text>

            <Pressable
              style={({ pressed }) => [
                CheckoutStyles.primaryButton,
                pressed && CheckoutStyles.primaryButtonPressed,
              ]}
              onPress={() => router.navigate('/cliente/productos')}
            >
              <Text style={CheckoutStyles.primaryButtonText}>
                Ir al catálogo
              </Text>
            </Pressable>
          </View>
        ) : (
          <>
            <View style={CheckoutStyles.productsCard}>
              <Text style={CheckoutStyles.productsTitle}>
                Productos seleccionados
              </Text>

              {carrito.detalles.map((detalle, indice) => (
                <View key={detalle.idProducto}>
                  {indice > 0 ? (
                    <View style={CheckoutStyles.divider} />
                  ) : null}

                  <View style={CheckoutStyles.itemRow}>
                    <ImagenProducto
                      uri={detalle.imageUrl}
                      estilo={CheckoutStyles.itemImage}
                    />

                    <View style={CheckoutStyles.itemInfo}>
                      <Text style={CheckoutStyles.itemName}>
                        {detalle.nombreProducto}
                      </Text>

                      <Text style={CheckoutStyles.itemQuantity}>
                        Cantidad: {detalle.cantidad}
                      </Text>
                    </View>

                    <Text style={CheckoutStyles.itemSubtotal}>
                      {formatearPrecio(detalle.subtotal)}
                    </Text>
                  </View>
                </View>
              ))}
            </View>

            <View style={CheckoutStyles.summaryCard}>
              <Text style={CheckoutStyles.summaryTitle}>
                Resumen de compra
              </Text>

              <View style={CheckoutStyles.summaryRow}>
                <Text style={CheckoutStyles.summaryLabel}>Productos</Text>
                <Text style={CheckoutStyles.summaryValue}>{unidades}</Text>
              </View>

              <View
                style={[
                  CheckoutStyles.summaryRow,
                  CheckoutStyles.summaryTotal,
                ]}
              >
                <Text style={CheckoutStyles.summaryTotalLabel}>
                  Total
                </Text>

                <Text style={CheckoutStyles.summaryTotalValue}>
                  {formatearPrecio(carrito.total)}
                </Text>
              </View>

              {error ? (
                <View style={CheckoutStyles.errorCard}>
                  <Text style={CheckoutStyles.errorText}>{error}</Text>
                </View>
              ) : null}

              <Pressable
                style={({ pressed }) => [
                  CheckoutStyles.primaryButton,
                  pressed && CheckoutStyles.primaryButtonPressed,
                  procesando && CheckoutStyles.primaryButtonDisabled,
                ]}
                onPress={pagarConMercadoPago}
                disabled={procesando}
              >
                <Text style={CheckoutStyles.primaryButtonText}>
                  {procesando
                    ? 'Redirigiendo a Mercado Pago...'
                    : 'Pagar con Mercado Pago'}
                </Text>
              </Pressable>

              <Text style={CheckoutStyles.noteText}>
                Serás redirigido a Mercado Pago para completar el pago de
                forma segura. Al aprobarse, se registrará la venta y se
                actualizará el stock.
              </Text>
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}
