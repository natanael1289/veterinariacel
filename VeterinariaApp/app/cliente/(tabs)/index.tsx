import { useCallback, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useFocusEffect, useRouter } from 'expo-router';

import { cerrarSesion } from '../../../services/authService';
import { obtenerResenasPublicas } from '../../../services/resenaService';
import type { Resena } from '../../../models/resena';
import {
  estrellasResena,
  referenciaResena,
} from '../../../models/resena';
import { ClientStyles } from '../../../styles';

export default function ClienteInicio() {
  const router = useRouter();
  const [resenasPublicas, setResenasPublicas] = useState<Resena[]>([]);

  const cargarResenas = useCallback(async () => {
    try {
      const resultado = await obtenerResenasPublicas(6);
      setResenasPublicas(resultado);
    } catch {
      setResenasPublicas([]);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      cargarResenas();
    }, [cargarResenas])
  );

  const promedioPublico =
    resenasPublicas.length > 0
      ? resenasPublicas.reduce(
          (total, resena) => total + resena.calificacion,
          0
        ) / resenasPublicas.length
      : 0;

  const confirmarCierreSesion = () => {
    Alert.alert(
      'Cerrar sesión',
      '¿Seguro que querés cerrar sesión?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Cerrar sesión',
          style: 'destructive',
          onPress: async () => {
            await cerrarSesion();
            router.replace('/login');
          },
        },
      ]
    );
  };

  return (
    <View style={ClientStyles.container}>
      <StatusBar style="dark" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={ClientStyles.scrollContent}
      >
        {/* Encabezado */}
        <View style={ClientStyles.header}>
          <View>
            <Text style={ClientStyles.greeting}>¡Hola!</Text>
            <Text style={ClientStyles.subtitle}>
              Bienvenido a tu espacio en Tramana
            </Text>
          </View>

          <View style={ClientStyles.logo}>
            <Text style={ClientStyles.logoText}>♡</Text>
          </View>
        </View>

        {/* Presentación */}
        <View style={ClientStyles.welcomeCard}>
          <View style={ClientStyles.welcomeContent}>
            <Text style={ClientStyles.welcomeTitle}>
              Cuidamos de quienes más querés
            </Text>

            <Text style={ClientStyles.welcomeDescription}>
              Gestioná la salud y el bienestar de tus mascotas desde un solo lugar.
            </Text>
          </View>

          <Text style={ClientStyles.paw}>🐾</Text>
        </View>

        {/* Accesos rápidos */}
        <Text style={ClientStyles.sectionTitle}>¿Qué necesitás hacer?</Text>

        <View style={ClientStyles.grid}>
          <Pressable
            style={ClientStyles.actionCard}
            onPress={() => router.push('/cliente/mascotas')}
          >
            <View style={ClientStyles.actionIcon}>
              <Text style={ClientStyles.iconText}>♡</Text>
            </View>
            <Text style={ClientStyles.actionTitle}>Mis mascotas</Text>
            <Text style={ClientStyles.actionDescription}>
              Gestioná sus perfiles
            </Text>
          </Pressable>

          <Pressable
            style={ClientStyles.actionCard}
            onPress={() => router.push('/cliente/turnos')}
          >
            <View style={ClientStyles.actionIcon}>
              <Text style={ClientStyles.iconText}>▦</Text>
            </View>
            <Text style={ClientStyles.actionTitle}>Mis turnos</Text>
            <Text style={ClientStyles.actionDescription}>
              Consultá y reservá turnos
            </Text>
          </Pressable>

          <Pressable
            style={ClientStyles.actionCard}
            onPress={() => router.push('/cliente/mi-salud')}
          >
            <View style={ClientStyles.actionIcon}>
              <Text style={ClientStyles.iconText}>✚</Text>
            </View>
            <Text style={ClientStyles.actionTitle}>Mi salud</Text>
            <Text style={ClientStyles.actionDescription}>
              Vacunas y recetas
            </Text>
          </Pressable>

          <Pressable
            style={ClientStyles.actionCard}
            onPress={() => router.push('/cliente/productos')}
          >
            <View style={ClientStyles.actionIcon}>
              <Text style={ClientStyles.iconText}>▤</Text>
            </View>
            <Text style={ClientStyles.actionTitle}>Tienda</Text>
            <Text style={ClientStyles.actionDescription}>
              Explorá el catálogo
            </Text>
          </Pressable>

          <Pressable
            style={ClientStyles.actionCard}
            onPress={() => router.push('/cliente/carrito')}
          >
            <View style={ClientStyles.actionIcon}>
              <Text style={ClientStyles.iconText}>🛒</Text>
            </View>
            <Text style={ClientStyles.actionTitle}>Mi carrito</Text>
            <Text style={ClientStyles.actionDescription}>
              Revisá tu compra
            </Text>
          </Pressable>

          <Pressable
            style={ClientStyles.actionCard}
            onPress={() => router.push('/cliente/favoritos')}
          >
            <View style={ClientStyles.actionIcon}>
              <Text style={ClientStyles.iconText}>♥</Text>
            </View>
            <Text style={ClientStyles.actionTitle}>Favoritos</Text>
            <Text style={ClientStyles.actionDescription}>
              Tus productos guardados
            </Text>
          </Pressable>

          <Pressable
            style={ClientStyles.actionCard}
            onPress={() => router.push('/cliente/resenas')}
          >
            <View style={ClientStyles.actionIcon}>
              <Text style={ClientStyles.iconText}>★</Text>
            </View>
            <Text style={ClientStyles.actionTitle}>Mis reseñas</Text>
            <Text style={ClientStyles.actionDescription}>
              Contá tu experiencia
            </Text>
          </Pressable>

          <Pressable
            style={ClientStyles.actionCard}
            onPress={() => router.push('/cliente/perfil')}
          >
            <View style={ClientStyles.actionIcon}>
              <Text style={ClientStyles.iconText}>♙</Text>
            </View>
            <Text style={ClientStyles.actionTitle}>Mi perfil</Text>
            <Text style={ClientStyles.actionDescription}>
              Consultá tus datos
            </Text>
          </Pressable>
        </View>

        {resenasPublicas.length > 0 ? (
          <View style={ClientStyles.reviewsSection}>
            <View style={ClientStyles.reviewsHeader}>
              <Text style={ClientStyles.reviewsTitle}>
                Opiniones de la comunidad
              </Text>

              <View style={ClientStyles.reviewsRating}>
                <Text style={ClientStyles.reviewsStars}>
                  {estrellasResena(promedioPublico)}
                </Text>
                <Text style={ClientStyles.reviewsAverage}>
                  {promedioPublico.toFixed(1)} / 5
                </Text>
              </View>
            </View>

            {resenasPublicas.map((resena) => (
              <View key={resena.idResena} style={ClientStyles.reviewCard}>
                <Text style={ClientStyles.reviewStars}>
                  {estrellasResena(resena.calificacion)}
                </Text>

                {resena.comentario ? (
                  <Text style={ClientStyles.reviewComment}>
                    “{resena.comentario}”
                  </Text>
                ) : null}

                <Text style={ClientStyles.reviewAuthor}>
                  {resena.nombreCliente} · {referenciaResena(resena)}
                </Text>
              </View>
            ))}
          </View>
        ) : null}

        {/* Información */}
        <View style={ClientStyles.infoCard}>
          <Text style={ClientStyles.infoTitle}>Un cuidado especial</Text>
          <Text style={ClientStyles.infoDescription}>
            En Tramana estamos para acompañarte en cada etapa de la vida de tu mascota.
          </Text>
        </View>

        <Pressable
          style={ClientStyles.logoutButton}
          onPress={confirmarCierreSesion}
        >
          <Text style={ClientStyles.logoutButtonText}>Cerrar sesión</Text>
        </Pressable>

        <Text style={ClientStyles.footer}>
          Tramana · Un espacio dedicado al cuidado animal
        </Text>
      </ScrollView>
    </View>
  );
}
