import { useCallback, useState } from 'react';
import {
  Alert,
  ImageBackground,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import type { ImageSourcePropType } from 'react-native';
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

type ModuloClienteProps = {
  titulo: string;
  descripcion: string;
  imagen: ImageSourcePropType;
  onPress: () => void;
};

function ModuloCliente({
  titulo,
  descripcion,
  imagen,
  onPress,
}: ModuloClienteProps) {
  return (
    <Pressable style={ClientStyles.actionCard} onPress={onPress}>
      <ImageBackground
        source={imagen}
        style={ClientStyles.actionBackground}
        imageStyle={ClientStyles.actionBackgroundImage}
        resizeMode="cover"
      >
        <View style={ClientStyles.actionContent}>
          <Text style={ClientStyles.actionTitle}>{titulo}</Text>
          <Text style={ClientStyles.actionDescription}>{descripcion}</Text>
        </View>
      </ImageBackground>
    </Pressable>
  );
}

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
          <ModuloCliente
            titulo="Mis mascotas"
            descripcion="Gestioná sus perfiles"
            imagen={require('../../../assets/modules/mascotas.jpg')}
            onPress={() => router.push('/cliente/mascotas')}
          />

          <ModuloCliente
            titulo="Mis turnos"
            descripcion="Consultá y reservá turnos"
            imagen={require('../../../assets/modules/turnos.jpg')}
            onPress={() => router.push('/cliente/turnos')}
          />

          <ModuloCliente
            titulo="Mi salud"
            descripcion="Vacunas y recetas"
            imagen={require('../../../assets/modules/salud.jpg')}
            onPress={() => router.push('/cliente/mi-salud')}
          />

          <ModuloCliente
            titulo="Tienda"
            descripcion="Explorá el catálogo"
            imagen={require('../../../assets/modules/petmarket.webp')}
            onPress={() => router.push('/cliente/productos')}
          />

          <ModuloCliente
            titulo="Mi carrito"
            descripcion="Revisá tu compra"
            imagen={require('../../../assets/modules/perroencarrito.jpg')}
            onPress={() => router.push('/cliente/carrito')}
          />

          <ModuloCliente
            titulo="Favoritos"
            descripcion="Tus productos guardados"
            imagen={require('../../../assets/modules/favoritos.jpg')}
            onPress={() => router.push('/cliente/favoritos')}
          />

          <ModuloCliente
            titulo="Mis reseñas"
            descripcion="Contá tu experiencia"
            imagen={require('../../../assets/modules/resenas.jpg')}
            onPress={() => router.push('/cliente/resenas')}
          />

          <ModuloCliente
            titulo="Mi perfil"
            descripcion="Consultá tus datos"
            imagen={require('../../../assets/modules/user.png')}
            onPress={() => router.push('/cliente/perfil')}
          />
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
