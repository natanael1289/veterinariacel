import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useLocalSearchParams, useRouter } from 'expo-router';
import MascotaForm from '../../components/MascotaForm';
import { EditarMascotaStyles } from '../../styles';
import {
  actualizarMascota,
  obtenerMascotaPorId,
} from '../../services/mascotaService';
import type {
  Mascota,
  MascotaCreate,
} from '../../models/mascota';

export default function EditarMascota() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const idMascota = Number(id);

  const [mascota, setMascota] = useState<Mascota | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    let activo = true;

    const cargarMascota = async () => {
      if (!Number.isInteger(idMascota) || idMascota <= 0) {
        setError('La mascota solicitada no es válida.');
        setCargando(false);
        return;
      }

      try {
        setCargando(true);
        setError('');

        const resultado = await obtenerMascotaPorId(idMascota);

        if (activo) {
          setMascota(resultado);
        }
      } catch (err) {
        if (activo) {
          setError(
            err instanceof Error
              ? err.message
              : 'Ocurrió un error al cargar la mascota.'
          );
        }
      } finally {
        if (activo) {
          setCargando(false);
        }
      }
    };

    cargarMascota();

    return () => {
      activo = false;
    };
  }, [idMascota, intento]);

  const guardarCambios = async (datos: MascotaCreate) => {
    if (!mascota) {
      return;
    }

    await actualizarMascota(mascota.idMascota, {
      ...datos,
      idCliente: mascota.idCliente,
    });

    Alert.alert(
      '¡Cambios guardados!',
      'La información de la mascota se actualizó correctamente.',
      [
        {
          text: 'Aceptar',
          onPress: () => router.replace('/cliente/mascotas'),
        },
      ]
    );
  };

  if (cargando) {
    return (
      <View style={EditarMascotaStyles.container}>
        <StatusBar style="dark" />

        <View style={EditarMascotaStyles.content}>
          <Pressable
            style={EditarMascotaStyles.backButton}
            onPress={() => router.back()}
          >
            <Text style={EditarMascotaStyles.backText}>‹ Volver</Text>
          </Pressable>

          <View style={EditarMascotaStyles.centerContent}>
            <ActivityIndicator size="large" color="#70589F" />
            <Text style={EditarMascotaStyles.loadingText}>
              Cargando mascota...
            </Text>
          </View>
        </View>
      </View>
    );
  }

  if (error || !mascota) {
    return (
      <View style={EditarMascotaStyles.container}>
        <StatusBar style="dark" />

        <View style={EditarMascotaStyles.content}>
          <Pressable
            style={EditarMascotaStyles.backButton}
            onPress={() => router.back()}
          >
            <Text style={EditarMascotaStyles.backText}>‹ Volver</Text>
          </Pressable>

          <View style={EditarMascotaStyles.errorCard}>
            <Text style={EditarMascotaStyles.errorIcon}>⚠️</Text>

            <Text style={EditarMascotaStyles.errorTitle}>
              No pudimos cargar la mascota
            </Text>

            <Text style={EditarMascotaStyles.errorDescription}>
              {error || 'La mascota no existe o no está disponible.'}
            </Text>

            <Text
              style={EditarMascotaStyles.retryText}
              onPress={() => setIntento((valor) => valor + 1)}
            >
              Volver a intentar
            </Text>
          </View>
        </View>
      </View>
    );
  }

  return (
    <MascotaForm
      titulo="Editar mascota"
      subtitulo="Actualizá los datos de tu compañero."
      textoBoton="Guardar cambios"
      valoresIniciales={{
        nombre: mascota.nombre,
        especie: mascota.especie,
        raza: mascota.raza,
        sexo: mascota.sexo,
        fechaNacimiento: mascota.fechaNacimiento,
        peso: mascota.peso,
        observaciones: mascota.observaciones,
      }}
      onGuardar={guardarCambios}
      onVolver={() => router.back()}
    />
  );
}
