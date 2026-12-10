import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  AppState,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { sincronizarPago } from '../../services/pagoService';
import type { Pago } from '../../models/pago';
import { Colors, PagoResultadoStyles } from '../../styles';
import { formatearPrecio } from '../../utils/format';

function describirError(error: unknown): string {
  if (error instanceof Error && error.message.trim()) {
    return error.message;
  }

  return 'No se pudo consultar el estado del pago.';
}

export default function PagoResultado() {
  const router = useRouter();
  const { pagoId } = useLocalSearchParams<{ pagoId?: string }>();

  const idPago = Number(pagoId);
  const idValido = Number.isInteger(idPago) && idPago > 0;

  const [pago, setPago] = useState<Pago | null>(null);
  const [cargando, setCargando] = useState(idValido);
  const [procesando, setProcesando] = useState(false);
  const [error, setError] = useState('');
  const enCurso = useRef(false);

  const sincronizar = useCallback(
    async (silencioso = false) => {
      if (!idValido || enCurso.current) {
        return;
      }

      enCurso.current = true;

      if (!silencioso) {
        setProcesando(true);
        setError('');
      }

      try {
        const resultado = await sincronizarPago(idPago);

        setPago(resultado);
        setError('');
      } catch (err) {
        if (!silencioso) {
          setError(describirError(err));
        }
      } finally {
        enCurso.current = false;
        setCargando(false);

        if (!silencioso) {
          setProcesando(false);
        }
      }
    },
    [idPago, idValido]
  );

  useEffect(() => {
    // Diferimos la consulta para no actualizar estado dentro del efecto.
    const temporizador = setTimeout(() => {
      void sincronizar();
    }, 0);

    return () => clearTimeout(temporizador);
  }, [sincronizar]);

  // Mientras el pago siga pendiente, consultamos el estado cada 6 segundos.
  useEffect(() => {
    if (!pago || pago.estado !== 'PENDIENTE') {
      return;
    }

    const intervalo = setInterval(() => {
      void sincronizar(true);
    }, 6000);

    return () => clearInterval(intervalo);
  }, [pago, sincronizar]);

  // Al volver desde el navegador de Mercado Pago, refrescamos el estado.
  useEffect(() => {
    const suscripcion = AppState.addEventListener('change', (estado) => {
      if (estado === 'active') {
        void sincronizar(true);
      }
    });

    return () => suscripcion.remove();
  }, [sincronizar]);

  const estado = pago?.estado ?? '';
  const aprobado = estado === 'PAGADO';
  const pendiente = estado === 'PENDIENTE';
  const rechazado =
    estado === 'RECHAZADO' ||
    estado === 'CANCELADO' ||
    estado === 'REEMBOLSADO';

  const tituloRechazo =
    estado === 'RECHAZADO'
      ? 'Pago rechazado'
      : estado === 'CANCELADO'
        ? 'Pago cancelado'
        : 'Pago reembolsado';

  const mensajeRechazo =
    estado === 'REEMBOLSADO'
      ? 'Mercado Pago informa que el pago fue reembolsado.'
      : 'El pago no se completó. Podés volver al catálogo y seleccionar tu compra nuevamente.';

  const irAlCatalogo = () => router.navigate('/cliente/productos');
  const irAlCarrito = () => router.navigate('/cliente/carrito');

  return (
    <View style={PagoResultadoStyles.container}>
      <StatusBar style="dark" />

      <ScrollView
        contentContainerStyle={PagoResultadoStyles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={PagoResultadoStyles.card}>
          {cargando ? (
            <View style={PagoResultadoStyles.centerContent}>
              <ActivityIndicator
                size="large"
                color={Colors.primary}
              />

              <Text style={PagoResultadoStyles.loadingText}>
                Consultando el estado del pago...
              </Text>
            </View>
          ) : error ? (
            <>
              <View
                style={[
                  PagoResultadoStyles.icon,
                  PagoResultadoStyles.iconError,
                ]}
              >
                <Text
                  style={[
                    PagoResultadoStyles.iconText,
                    PagoResultadoStyles.iconTextError,
                  ]}
                >
                  !
                </Text>
              </View>

              <Text style={PagoResultadoStyles.title}>
                No pudimos verificar el pago
              </Text>

              <Text style={PagoResultadoStyles.message}>{error}</Text>

              {idValido ? (
                <Pressable
                  style={({ pressed }) => [
                    PagoResultadoStyles.primaryButton,
                    pressed &&
                      PagoResultadoStyles.primaryButtonPressed,
                    procesando &&
                      PagoResultadoStyles.primaryButtonDisabled,
                  ]}
                  onPress={() => sincronizar()}
                  disabled={procesando}
                >
                  <Text
                    style={PagoResultadoStyles.primaryButtonText}
                  >
                    {procesando
                      ? 'Consultando...'
                      : 'Reintentar consulta'}
                  </Text>
                </Pressable>
              ) : null}
            </>
          ) : !pago ? (
            <>
              <View
                style={[
                  PagoResultadoStyles.icon,
                  PagoResultadoStyles.iconPending,
                ]}
              >
                <Text
                  style={[
                    PagoResultadoStyles.iconText,
                    PagoResultadoStyles.iconTextPending,
                  ]}
                >
                  !
                </Text>
              </View>

              <Text style={PagoResultadoStyles.title}>
                No encontramos el pago
              </Text>

              <Text style={PagoResultadoStyles.message}>
                El enlace no contiene un pago válido.
              </Text>
            </>
          ) : aprobado && pago.idVenta != null ? (
            <>
              <View
                style={[
                  PagoResultadoStyles.icon,
                  PagoResultadoStyles.iconSuccess,
                ]}
              >
                <Text
                  style={[
                    PagoResultadoStyles.iconText,
                    PagoResultadoStyles.iconTextSuccess,
                  ]}
                >
                  ✓
                </Text>
              </View>

              <Text style={PagoResultadoStyles.title}>
                ¡Gracias por tu compra!
              </Text>

              <Text style={PagoResultadoStyles.message}>
                Tu pago se aprobó correctamente y tu compra ya fue
                registrada en Tramana.
              </Text>

              <Text
                style={[
                  PagoResultadoStyles.tag,
                  PagoResultadoStyles.tagSuccess,
                ]}
              >
                PAGO APROBADO
              </Text>

              <View style={PagoResultadoStyles.detail}>
                <View style={PagoResultadoStyles.row}>
                  <Text style={PagoResultadoStyles.rowLabel}>
                    Número de venta
                  </Text>

                  <Text style={PagoResultadoStyles.rowValue}>
                    #{pago.idVenta}
                  </Text>
                </View>

                <View
                  style={[
                    PagoResultadoStyles.row,
                    PagoResultadoStyles.rowDivider,
                  ]}
                >
                  <Text style={PagoResultadoStyles.rowLabel}>
                    Total abonado
                  </Text>

                  <Text style={PagoResultadoStyles.rowValue}>
                    {formatearPrecio(pago.monto)} {pago.moneda}
                  </Text>
                </View>
              </View>
            </>
          ) : aprobado ? (
            <>
              <View
                style={[
                  PagoResultadoStyles.icon,
                  PagoResultadoStyles.iconPending,
                ]}
              >
                <Text
                  style={[
                    PagoResultadoStyles.iconText,
                    PagoResultadoStyles.iconTextPending,
                  ]}
                >
                  !
                </Text>
              </View>

              <Text style={PagoResultadoStyles.title}>
                Pago aprobado
              </Text>

              <Text
                style={[
                  PagoResultadoStyles.tag,
                  PagoResultadoStyles.tagPending,
                ]}
              >
                VENTA POR CONFIRMAR
              </Text>

              <Text style={PagoResultadoStyles.message}>
                Mercado Pago aprobó el pago, pero la venta no pudo
                registrarse automáticamente. Guardá el número de pago y
                contactanos. No vuelvas a pagar.
              </Text>

              <View style={PagoResultadoStyles.detail}>
                <View style={PagoResultadoStyles.row}>
                  <Text style={PagoResultadoStyles.rowLabel}>
                    Número de pago
                  </Text>

                  <Text style={PagoResultadoStyles.rowValue}>
                    {pago.idPago}
                  </Text>
                </View>
              </View>

              <Pressable
                style={({ pressed }) => [
                  PagoResultadoStyles.primaryButton,
                  pressed &&
                    PagoResultadoStyles.primaryButtonPressed,
                  procesando &&
                    PagoResultadoStyles.primaryButtonDisabled,
                ]}
                onPress={() => sincronizar()}
                disabled={procesando}
              >
                <Text style={PagoResultadoStyles.primaryButtonText}>
                  {procesando
                    ? 'Consultando...'
                    : 'Actualizar estado'}
                </Text>
              </Pressable>
            </>
          ) : pendiente ? (
            <>
              <View
                style={[
                  PagoResultadoStyles.icon,
                  PagoResultadoStyles.iconPending,
                ]}
              >
                <Text
                  style={[
                    PagoResultadoStyles.iconText,
                    PagoResultadoStyles.iconTextPending,
                  ]}
                >
                  …
                </Text>
              </View>

              <Text style={PagoResultadoStyles.title}>
                Pago pendiente
              </Text>

              <Text
                style={[
                  PagoResultadoStyles.tag,
                  PagoResultadoStyles.tagPending,
                ]}
              >
                EN PROCESO
              </Text>

              <Text style={PagoResultadoStyles.message}>
                Estamos esperando la confirmación de Mercado Pago. Si ya
                pagaste, consultá nuevamente el estado.
              </Text>

              <View style={PagoResultadoStyles.detail}>
                <View style={PagoResultadoStyles.row}>
                  <Text style={PagoResultadoStyles.rowLabel}>
                    Número de pago
                  </Text>

                  <Text style={PagoResultadoStyles.rowValue}>
                    {pago.idPago}
                  </Text>
                </View>
              </View>

              <Pressable
                style={({ pressed }) => [
                  PagoResultadoStyles.primaryButton,
                  pressed &&
                    PagoResultadoStyles.primaryButtonPressed,
                  procesando &&
                    PagoResultadoStyles.primaryButtonDisabled,
                ]}
                onPress={() => sincronizar()}
                disabled={procesando}
              >
                <Text style={PagoResultadoStyles.primaryButtonText}>
                  {procesando
                    ? 'Actualizando...'
                    : 'Actualizar estado'}
                </Text>
              </Pressable>
            </>
          ) : rechazado ? (
            <>
              <View
                style={[
                  PagoResultadoStyles.icon,
                  PagoResultadoStyles.iconError,
                ]}
              >
                <Text
                  style={[
                    PagoResultadoStyles.iconText,
                    PagoResultadoStyles.iconTextError,
                  ]}
                >
                  ×
                </Text>
              </View>

              <Text style={PagoResultadoStyles.title}>
                {tituloRechazo}
              </Text>

              <Text style={PagoResultadoStyles.message}>
                {mensajeRechazo}
              </Text>

              <View style={PagoResultadoStyles.detail}>
                <View style={PagoResultadoStyles.row}>
                  <Text style={PagoResultadoStyles.rowLabel}>
                    Número de pago
                  </Text>

                  <Text style={PagoResultadoStyles.rowValue}>
                    {pago.idPago}
                  </Text>
                </View>
              </View>

              <Pressable
                style={({ pressed }) => [
                  PagoResultadoStyles.primaryButton,
                  pressed &&
                    PagoResultadoStyles.primaryButtonPressed,
                ]}
                onPress={irAlCarrito}
              >
                <Text style={PagoResultadoStyles.primaryButtonText}>
                  Ir a mi carrito
                </Text>
              </Pressable>
            </>
          ) : (
            <>
              <View
                style={[
                  PagoResultadoStyles.icon,
                  PagoResultadoStyles.iconPending,
                ]}
              >
                <Text
                  style={[
                    PagoResultadoStyles.iconText,
                    PagoResultadoStyles.iconTextPending,
                  ]}
                >
                  !
                </Text>
              </View>

              <Text style={PagoResultadoStyles.title}>
                Estado del pago: {pago.estado}
              </Text>

              <Text style={PagoResultadoStyles.message}>
                Todavía no tenemos una confirmación definitiva. Podés
                consultar nuevamente el estado.
              </Text>

              <Pressable
                style={({ pressed }) => [
                  PagoResultadoStyles.primaryButton,
                  pressed &&
                    PagoResultadoStyles.primaryButtonPressed,
                  procesando &&
                    PagoResultadoStyles.primaryButtonDisabled,
                ]}
                onPress={() => sincronizar()}
                disabled={procesando}
              >
                <Text style={PagoResultadoStyles.primaryButtonText}>
                  {procesando
                    ? 'Actualizando...'
                    : 'Actualizar estado'}
                </Text>
              </Pressable>
            </>
          )}

          {!cargando ? (
            <Pressable
              style={({ pressed }) => [
                PagoResultadoStyles.secondaryButton,
                pressed &&
                  PagoResultadoStyles.secondaryButtonPressed,
              ]}
              onPress={irAlCatalogo}
            >
              <Text style={PagoResultadoStyles.secondaryButtonText}>
                Volver al catálogo
              </Text>
            </Pressable>
          ) : null}

          <Text style={PagoResultadoStyles.security}>
            🔒 Pago gestionado por Mercado Pago
          </Text>

          {pago &&
          (pago.estadoMercadoPago || pago.estadoDetalle) ? (
            <Text style={PagoResultadoStyles.technical}>
              {pago.estadoMercadoPago ?? ''}
              {pago.estadoDetalle ? ` · ${pago.estadoDetalle}` : ''}
            </Text>
          ) : null}
        </View>
      </ScrollView>
    </View>
  );
}
