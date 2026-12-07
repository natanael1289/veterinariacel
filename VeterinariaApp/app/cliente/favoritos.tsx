import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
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
import { agregarProductoAlCarrito } from '../../services/carritoService';
import {
  obtenerMisFavoritos,
  quitarFavorito,
} from '../../services/favoritoService';
import type { Favorito } from '../../models/favorito';
import { Colors, FavoritosStyles } from '../../styles';
import { formatearPrecio } from '../../utils/format';

export default function FavoritosCliente() {
  const router = useRouter();

  const [favoritos, setFavoritos] = useState<Favorito[]>([]);
  const [cantidades, setCantidades] = useState<Record<number, number>>({});
  const [cargando, setCargando] = useState(true);
  const [actualizando, setActualizando] = useState(false);
  const [error, setError] = useState('');
  const [mensajeExito, setMensajeExito] = useState('');
  const [errorAccion, setErrorAccion] = useState('');
  const [procesandoId, setProcesandoId] = useState<number | null>(null);
  const [quitandoId, setQuitandoId] = useState<number | null>(null);

  const cargarFavoritos = useCallback(async (refrescar = false) => {
    try {
      if (refrescar) {
        setActualizando(true);
      } else {
        setCargando(true);
      }

      setError('');

      const resultado = await obtenerMisFavoritos();

      setFavoritos(resultado);

      setCantidades((anteriores) => {
        const siguientes: Record<number, number> = {};

        resultado.forEach((favorito) => {
          siguientes[favorito.idProducto] =
            anteriores[favorito.idProducto] ?? 1;
        });

        return siguientes;
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'No se pudieron cargar tus favoritos.'
      );
    } finally {
      setCargando(false);
      setActualizando(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      cargarFavoritos();
    }, [cargarFavoritos])
  );

  const cambiarCantidad = (idProducto: number, cantidad: number) => {
    if (cantidad < 1) {
      return;
    }

    setCantidades((anteriores) => ({
      ...anteriores,
      [idProducto]: cantidad,
    }));
  };

  const agregarAlCarrito = async (favorito: Favorito) => {
    if (procesandoId !== null || quitandoId !== null) {
      return;
    }

    const cantidad = cantidades[favorito.idProducto] ?? 1;

    try {
      setProcesandoId(favorito.idProducto);
      setErrorAccion('');
      setMensajeExito('');

      await agregarProductoAlCarrito(favorito.idProducto, cantidad);

      setMensajeExito(
        `Se agregaron ${cantidad} unidad(es) de ${favorito.nombreProducto} al carrito.`
      );

      setCantidades((anteriores) => ({
        ...anteriores,
        [favorito.idProducto]: 1,
      }));
    } catch (err) {
      setErrorAccion(
        err instanceof Error
          ? err.message
          : 'No se pudo agregar el producto al carrito.'
      );
    } finally {
      setProcesandoId(null);
    }
  };

  const quitar = async (favorito: Favorito) => {
    if (procesandoId !== null || quitandoId !== null) {
      return;
    }

    try {
      setQuitandoId(favorito.idProducto);
      setErrorAccion('');
      setMensajeExito('');

      await quitarFavorito(favorito.idProducto);

      setFavoritos((anteriores) =>
        anteriores.filter(
          (item) => item.idProducto !== favorito.idProducto
        )
      );

      setMensajeExito(
        `${favorito.nombreProducto} se quitó de tus favoritos.`
      );
    } catch (err) {
      setErrorAccion(
        err instanceof Error
          ? err.message
          : 'No se pudo quitar el producto de favoritos.'
      );
    } finally {
      setQuitandoId(null);
    }
  };

  const procesando = procesandoId !== null || quitandoId !== null;

  return (
    <View style={FavoritosStyles.container}>
      <StatusBar style="dark" />

      <ScrollView
        contentContainerStyle={FavoritosStyles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={actualizando}
            onRefresh={() => cargarFavoritos(true)}
            tintColor={Colors.primary}
          />
        }
      >
        <View style={FavoritosStyles.header}>
          <Pressable
            style={FavoritosStyles.backButton}
            onPress={() => router.back()}
          >
            <Text style={FavoritosStyles.backText}>← Volver</Text>
          </Pressable>

          <Text style={FavoritosStyles.title}>Mis favoritos</Text>

          <Text style={FavoritosStyles.subtitle}>
            Guardá los productos que te interesan para encontrarlos más
            rápido.
          </Text>
        </View>

        {cargando ? (
          <View style={FavoritosStyles.centerContent}>
            <ActivityIndicator size="large" color={Colors.primary} />

            <Text style={FavoritosStyles.loadingText}>
              Cargando tus favoritos...
            </Text>
          </View>
        ) : error ? (
          <View style={FavoritosStyles.emptyCard}>
            <Text style={FavoritosStyles.emptyIcon}>⚠️</Text>

            <Text style={FavoritosStyles.emptyTitle}>
              No pudimos cargar tus favoritos
            </Text>

            <Text style={FavoritosStyles.emptyDescription}>{error}</Text>

            <Text
              style={FavoritosStyles.retryText}
              onPress={() => cargarFavoritos()}
            >
              Volver a intentar
            </Text>
          </View>
        ) : favoritos.length === 0 ? (
          <View style={FavoritosStyles.emptyCard}>
            <Text style={FavoritosStyles.emptyIcon}>♡</Text>

            <Text style={FavoritosStyles.emptyTitle}>
              Todavía no tenés favoritos
            </Text>

            <Text style={FavoritosStyles.emptyDescription}>
              Cuando guardes un producto desde la tienda, aparecerá acá.
            </Text>

            <Pressable
              style={({ pressed }) => [
                FavoritosStyles.primaryButton,
                pressed && FavoritosStyles.primaryButtonPressed,
              ]}
              onPress={() => router.navigate('/cliente/productos')}
            >
              <Text style={FavoritosStyles.primaryButtonText}>
                Explorar productos
              </Text>
            </Pressable>
          </View>
        ) : (
          <>
            {mensajeExito ? (
              <View style={FavoritosStyles.mensajeExito}>
                <Text style={FavoritosStyles.mensajeExitoText}>
                  {mensajeExito}
                </Text>
              </View>
            ) : null}

            {errorAccion ? (
              <View style={FavoritosStyles.mensajeError}>
                <Text style={FavoritosStyles.mensajeErrorText}>
                  {errorAccion}
                </Text>
              </View>
            ) : null}

            <View style={FavoritosStyles.countContainer}>
              <Text style={FavoritosStyles.countText}>
                {favoritos.length}{' '}
                {favoritos.length === 1
                  ? 'producto guardado'
                  : 'productos guardados'}
              </Text>
            </View>

            {favoritos.map((favorito) => {
              const agregando = procesandoId === favorito.idProducto;
              const quitando = quitandoId === favorito.idProducto;

              return (
                <View
                  key={favorito.idProducto}
                  style={FavoritosStyles.card}
                >
                  <ImagenProducto
                    uri={favorito.imageUrl}
                    estilo={FavoritosStyles.cardImage}
                  />

                  <View style={FavoritosStyles.cardBody}>
                    <Text style={FavoritosStyles.productName}>
                      {favorito.nombreProducto}
                    </Text>

                    <Text style={FavoritosStyles.price}>
                      {formatearPrecio(favorito.precioVenta)}
                    </Text>

                    <Text style={FavoritosStyles.label}>Cantidad</Text>

                    <CantidadStepper
                      cantidad={cantidades[favorito.idProducto] ?? 1}
                      onCambiar={(cantidad) =>
                        cambiarCantidad(favorito.idProducto, cantidad)
                      }
                      deshabilitado={procesando}
                    />

                    <Pressable
                      style={({ pressed }) => [
                        FavoritosStyles.primaryButton,
                        pressed &&
                          FavoritosStyles.primaryButtonPressed,
                        procesando &&
                          FavoritosStyles.primaryButtonDisabled,
                      ]}
                      onPress={() => agregarAlCarrito(favorito)}
                      disabled={procesando}
                    >
                      {agregando ? (
                        <ActivityIndicator
                          size="small"
                          color={Colors.surface}
                        />
                      ) : (
                        <Text style={FavoritosStyles.primaryButtonText}>
                          Agregar al carrito
                        </Text>
                      )}
                    </Pressable>

                    <Pressable
                      style={({ pressed }) => [
                        FavoritosStyles.secondaryButton,
                        pressed &&
                          FavoritosStyles.secondaryButtonPressed,
                        procesando &&
                          FavoritosStyles.secondaryButtonDisabled,
                      ]}
                      onPress={() => quitar(favorito)}
                      disabled={procesando}
                    >
                      {quitando ? (
                        <ActivityIndicator
                          size="small"
                          color={Colors.danger}
                        />
                      ) : (
                        <Text
                          style={FavoritosStyles.secondaryButtonText}
                        >
                          Quitar de favoritos
                        </Text>
                      )}
                    </Pressable>
                  </View>
                </View>
              );
            })}

            <Pressable
              style={({ pressed }) => [
                FavoritosStyles.primaryButton,
                pressed && FavoritosStyles.primaryButtonPressed,
              ]}
              onPress={() => router.push('/cliente/carrito')}
            >
              <Text style={FavoritosStyles.primaryButtonText}>
                Ver mi carrito →
              </Text>
            </Pressable>
          </>
        )}
      </ScrollView>
    </View>
  );
}
