
import { useCallback, useState } from 'react';
import {
    ActivityIndicator,
    Linking,
    Alert,
    Image,
    Pressable,
    RefreshControl,
    ScrollView,
    Text,
    View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { StatusBar } from 'expo-status-bar';
import type { Mascota } from '../../../models/mascota';
import {
    obtenerMisMascotas,
    subirImagenMascota,
} from '../../../services/mascotaService';
import { useFocusEffect, useRouter } from 'expo-router';
import { MascotasStyles } from '../../../styles';

export default function Mascotas() {
    const [mascotas, setMascotas] = useState<Mascota[]>([]);
    const [cargando, setCargando] = useState(true);
    const [actualizando, setActualizando] = useState(false);
    const [error, setError] = useState('');
    const router = useRouter();
    const [imagenesFallidas, setImagenesFallidas] = useState<Set<number>>(
        new Set()
    );
    const [subiendoId, setSubiendoId] = useState<number | null>(null);

    const cargarMascotas = useCallback(async (actualizar = false) => {
        try {
            if (actualizar) {
                setActualizando(true);
            } else {
                setCargando(true);
            }

            setError('');

            const resultado = await obtenerMisMascotas();

            setMascotas(resultado);
            setImagenesFallidas(new Set());
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : 'Ocurrió un error al cargar las mascotas.'
            );
        } finally {
            setCargando(false);
            setActualizando(false);
        }
    }, []);

    useFocusEffect(
    useCallback(() => {
        cargarMascotas();
    }, [cargarMascotas])
);

    const formatearFecha = (fecha: string | null) => {
        if (!fecha) return 'No especificada';

        const fechaLocal = new Date(`${fecha.substring(0, 10)}T00:00:00`);

        return fechaLocal.toLocaleDateString('es-UY');
    };

    const obtenerInicial = (nombre: string) => {
        return nombre.charAt(0).toUpperCase();
    };

    const marcarImagenFallida = (idMascota: number) => {
        setImagenesFallidas((anteriores) => {
            const nuevas = new Set(anteriores);
            nuevas.add(idMascota);
            return nuevas;
        });
    };

    
const seleccionarImagen = async (
  idMascota: number,
  origen: 'camara' | 'galeria'
) => {
  try {
    // 1. Consultar el permiso actual
    const permisoActual =
      origen === 'camara'
        ? await ImagePicker.getCameraPermissionsAsync()
        : await ImagePicker.getMediaLibraryPermissionsAsync();

    // 2. Si no tiene permiso, verificar si podemos solicitarlo
    if (!permisoActual.granted) {

      // El usuario ya no puede recibir otra solicitud del sistema
      if (!permisoActual.canAskAgain) {
        Alert.alert(
          'Permiso necesario',
          'Para utilizar esta función, tenés que habilitar el permiso desde los ajustes de Android.',
          [
            { text: 'Cancelar', style: 'cancel' },
            {
              text: 'Abrir ajustes',
              onPress: () => Linking.openSettings(),
            },
          ]
        );

        return;
      }

      // 3. Mostrar nuestra explicación antes del permiso de Android
      const aceptoExplicacion = await new Promise<boolean>((resolve) => {
        Alert.alert(
          origen === 'camara'
            ? 'Permiso para utilizar la cámara'
            : 'Permiso para acceder a tus fotografías',
          origen === 'camara'
            ? 'Tramana necesita acceder a la cámara para que puedas fotografiar a tu mascota.'
            : 'Tramana necesita acceder a tus fotografías para que puedas elegir una imagen de tu mascota.',
          [
            {
              text: 'Cancelar',
              style: 'cancel',
              onPress: () => resolve(false),
            },
            {
              text: 'Continuar',
              onPress: () => resolve(true),
            },
          ],
          { cancelable: false }
        );
      });

      if (!aceptoExplicacion) return;

      // 4. Solicitar el permiso al sistema
      const resultadoPermiso =
        origen === 'camara'
          ? await ImagePicker.requestCameraPermissionsAsync()
          : await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!resultadoPermiso.granted) {
        Alert.alert(
          'Permiso no concedido',
          resultadoPermiso.canAskAgain
            ? 'No se concedió el permiso. Podés intentarlo nuevamente cuando quieras.'
            : 'Para utilizar esta función, habilitá el permiso desde los ajustes de Android.',
          resultadoPermiso.canAskAgain
            ? [{ text: 'Aceptar' }]
            : [
                { text: 'Cancelar', style: 'cancel' },
                {
                  text: 'Abrir ajustes',
                  onPress: () => Linking.openSettings(),
                },
              ]
        );

        return;
      }
    }

    // 5. Abrir cámara o galería
    const resultado =
      origen === 'camara'
        ? await ImagePicker.launchCameraAsync({
            mediaTypes: ['images'],
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.8,
          })
        : await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.8,
          });

    if (resultado.canceled || !resultado.assets?.length) return;

    // 6. Subir la imagen
    setSubiendoId(idMascota);

    await subirImagenMascota(idMascota, resultado.assets[0]);

    await cargarMascotas(true);

    Alert.alert(
      '¡Fotografía actualizada!',
      'La imagen de tu mascota se guardó correctamente.'
    );

  } catch (err) {
    Alert.alert(
      'Error',
      err instanceof Error
        ? err.message
        : 'No se pudo subir la fotografía.'
    );
  } finally {
    setSubiendoId(null);
  }
};


    const mostrarOpcionesImagen = (mascota: Mascota) => {
        Alert.alert(
            'Fotografía de ' + mascota.nombre,
            '¿Cómo querés agregar la fotografía?',
            [
                {
                    text: 'Cancelar',
                    style: 'cancel',
                },
                {
                    text: 'Sacar fotografía',
                    onPress: () =>
                        seleccionarImagen(mascota.idMascota, 'camara'),
                },
                {
                    text: 'Elegir de la galería',
                    onPress: () =>
                        seleccionarImagen(mascota.idMascota, 'galeria'),
                },
            ]
        );
    };

    return (
        <View style={MascotasStyles.container}>
            <StatusBar style="dark" />

            <ScrollView
                contentContainerStyle={MascotasStyles.scrollContent}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={actualizando}
                        onRefresh={() => cargarMascotas(true)}
                        tintColor="#70589F"
                    />
                }
            >
                {/* Encabezado */}
                <View style={MascotasStyles.header}>
                    <Text style={MascotasStyles.title}>Mis mascotas</Text>

                    <Text style={MascotasStyles.subtitle}>
                        Todos tus compañeros en un solo lugar.
                    </Text>

                    <Pressable
    style={MascotasStyles.addPetButton}
    onPress={() => router.push('/cliente/agregar-mascota')}
>
    <Text style={MascotasStyles.addPetButtonText}>
        + Registrar mascota
    </Text>
</Pressable>
                </View>

                {/* Contenido */}
                {cargando ? (
                    <View style={MascotasStyles.centerContent}>
                        <ActivityIndicator size="large" color="#70589F" />
                        <Text style={MascotasStyles.loadingText}>
                            Cargando tus mascotas...
                        </Text>
                    </View>
                ) : error ? (
                    <View style={MascotasStyles.emptyCard}>
                        <Text style={MascotasStyles.emptyIcon}>⚠️</Text>

                        <Text style={MascotasStyles.emptyTitle}>
                            No pudimos cargar tus mascotas
                        </Text>

                        <Text style={MascotasStyles.emptyDescription}>
                            {error}
                        </Text>

                        <Text
                            style={MascotasStyles.retryText}
                            onPress={() => cargarMascotas()}
                        >
                            Volver a intentar
                        </Text>
                    </View>
                ) : mascotas.length === 0 ? (
                    <View style={MascotasStyles.emptyCard}>
                        <Text style={MascotasStyles.emptyIcon}>🐾</Text>

                        <Text style={MascotasStyles.emptyTitle}>
                            Todavía no tenés mascotas registradas
                        </Text>

                        <Text style={MascotasStyles.emptyDescription}>
                            Cuando registres a tu primera mascota, aparecerá aquí toda su información.
                        </Text>
                    </View>
                ) : (
                    <>
                        <View style={MascotasStyles.countContainer}>
                            <Text style={MascotasStyles.countText}>
                                {mascotas.length}{' '}
                                {mascotas.length === 1
                                    ? 'mascota registrada'
                                    : 'mascotas registradas'}
                            </Text>
                        </View>

                        {mascotas.map((mascota) => (
                            <View
                                key={mascota.idMascota}
                                style={MascotasStyles.petCard}
                            >
                                <View style={MascotasStyles.petHeader}>
                                    <View style={MascotasStyles.petAvatar}>
                                        {mascota.imageUrl &&
                                            mascota.imageUrl.trim() !== '' &&
                                            !imagenesFallidas.has(mascota.idMascota) ? (
                                            <Image
                                                source={{ uri: mascota.imageUrl }}
                                                style={MascotasStyles.petImage}
                                                resizeMode="cover"
                                                onError={() =>
                                                    marcarImagenFallida(mascota.idMascota)
                                                }
                                            />
                                        ) : (
                                            <Text style={MascotasStyles.petInitial}>
                                                {obtenerInicial(mascota.nombre)}
                                            </Text>
                                        )}
                                    </View>

                                    <View style={MascotasStyles.petMainInfo}>
                                        <Text style={MascotasStyles.petName}>
                                            {mascota.nombre}
                                        </Text>

                                        <Text style={MascotasStyles.petSpecies}>
                                            {mascota.especie}
                                            {mascota.raza ? ` · ${mascota.raza}` : ''}
                                        </Text>
                                    </View>

                                    <Text style={MascotasStyles.petPaw}>🐾</Text>
                                </View>
                                <Pressable
                                    style={[
                                        MascotasStyles.photoButton,
                                        subiendoId === mascota.idMascota &&
                                        MascotasStyles.photoButtonDisabled,
                                    ]}
                                    onPress={() => mostrarOpcionesImagen(mascota)}
                                    disabled={subiendoId === mascota.idMascota}
                                >
                                    {subiendoId === mascota.idMascota ? (
                                        <>
                                            <ActivityIndicator size="small" color="#70589F" />
                                            <Text style={MascotasStyles.photoButtonText}>
                                                Subiendo fotografía...
                                            </Text>
                                        </>
                                    ) : (
                                        <Text style={MascotasStyles.photoButtonText}>
                                            📷 {mascota.imageUrl
                                                ? 'Cambiar fotografía'
                                                : 'Agregar fotografía'}
                                        </Text>
                                    )}
                                </Pressable>
                                <Pressable
                                    style={MascotasStyles.editButton}
                                    onPress={() =>
                                        router.push({
                                            pathname:
                                                '/cliente/editar-mascota',
                                            params: {
                                                id: String(
                                                    mascota.idMascota
                                                ),
                                            },
                                        })
                                    }
                                >
                                    <Text style={MascotasStyles.editButtonText}>
                                        ✎ Editar datos
                                    </Text>
                                </Pressable>
                                <Pressable
                                    style={MascotasStyles.healthButton}
                                    onPress={() =>
                                        router.push({
                                            pathname: '/cliente/mi-salud',
                                            params: {
                                                idMascota: String(
                                                    mascota.idMascota
                                                ),
                                            },
                                        })
                                    }
                                >
                                    <Text
                                        style={MascotasStyles.healthButtonText}
                                    >
                                        ✚ Ver salud
                                    </Text>
                                </Pressable>
                                <View style={MascotasStyles.divider} />

                                <View style={MascotasStyles.detailsGrid}>
                                    <View style={MascotasStyles.detailItem}>
                                        <Text style={MascotasStyles.detailLabel}>Sexo</Text>
                                        <Text style={MascotasStyles.detailValue}>
                                            {mascota.sexo || 'No especificado'}
                                        </Text>
                                    </View>

                                    <View style={MascotasStyles.detailItem}>
                                        <Text style={MascotasStyles.detailLabel}>Nacimiento</Text>
                                        <Text style={MascotasStyles.detailValue}>
                                            {formatearFecha(mascota.fechaNacimiento)}
                                        </Text>
                                    </View>

                                    <View style={MascotasStyles.detailItem}>
                                        <Text style={MascotasStyles.detailLabel}>Peso</Text>
                                        <Text style={MascotasStyles.detailValue}>
                                            {mascota.peso != null
                                                ? `${mascota.peso} kg`
                                                : 'No especificado'}
                                        </Text>
                                    </View>
                                </View>

                                {mascota.observaciones ? (
                                    <View style={MascotasStyles.observations}>
                                        <Text style={MascotasStyles.detailLabel}>
                                            Observaciones
                                        </Text>

                                        <Text style={MascotasStyles.observationText}>
                                            {mascota.observaciones}
                                        </Text>
                                    </View>
                                ) : null}
                            </View>
                        ))}
                    </>
                )}
            </ScrollView>
        </View>
    );
}
