import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';

import PerfilForm from '../../components/PerfilForm';
import {
  actualizarPerfil,
  obtenerMiPerfil,
} from '../../services/clienteService';
import type {
  Cliente,
  ClienteCreate,
} from '../../models/cliente';
import {
  AuthStyles,
  Colors,
  EditarPerfilStyles,
  GlobalStyles,
  Typography,
} from '../../styles';

export default function EditarPerfil() {
  const router = useRouter();

  const [cliente, setCliente] = useState<Cliente | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    let activo = true;

    const cargarPerfil = async () => {
      try {
        setCargando(true);
        setError('');

        const resultado = await obtenerMiPerfil();

        if (activo) {
          setCliente(resultado);
        }
      } catch (err) {
        if (activo) {
          setError(
            err instanceof Error
              ? err.message
              : 'No se pudieron cargar tus datos personales.'
          );
        }
      } finally {
        if (activo) {
          setCargando(false);
        }
      }
    };

    cargarPerfil();

    return () => {
      activo = false;
    };
  }, [intento]);

  const guardarCambios = async (datos: ClienteCreate) => {
    await actualizarPerfil(datos);

    Alert.alert(
      '¡Datos actualizados!',
      'Tu información personal se guardó correctamente.',
      [
        {
          text: 'Aceptar',
          onPress: () => router.back(),
        },
      ]
    );
  };

  if (cargando) {
    return (
      <View style={EditarPerfilStyles.container}>
        <StatusBar style="dark" />

        <View style={EditarPerfilStyles.content}>
          <Pressable
            style={EditarPerfilStyles.backButton}
            onPress={() => router.back()}
          >
            <Text style={EditarPerfilStyles.backText}>‹ Volver</Text>
          </Pressable>

          <View style={EditarPerfilStyles.centerContent}>
            <ActivityIndicator size="large" color={Colors.primary} />
            <Text style={EditarPerfilStyles.loadingText}>
              Cargando tus datos...
            </Text>
          </View>
        </View>
      </View>
    );
  }

  if (error || !cliente) {
    return (
      <View style={EditarPerfilStyles.container}>
        <StatusBar style="dark" />

        <View style={EditarPerfilStyles.content}>
          <Pressable
            style={EditarPerfilStyles.backButton}
            onPress={() => router.back()}
          >
            <Text style={EditarPerfilStyles.backText}>‹ Volver</Text>
          </Pressable>

          <View style={EditarPerfilStyles.errorCard}>
            <Text style={EditarPerfilStyles.errorIcon}>⚠️</Text>

            <Text style={EditarPerfilStyles.errorTitle}>
              No pudimos cargar tus datos
            </Text>

            <Text style={EditarPerfilStyles.errorDescription}>
              {error || 'Tus datos no están disponibles.'}
            </Text>

            <Text
              style={EditarPerfilStyles.retryText}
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
    <KeyboardAvoidingView
      style={GlobalStyles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar style="dark" />

      <ScrollView
        contentContainerStyle={EditarPerfilStyles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={EditarPerfilStyles.content}>
          <Pressable
            style={EditarPerfilStyles.backButton}
            onPress={() => router.back()}
          >
            <Text style={EditarPerfilStyles.backText}>‹ Volver</Text>
          </Pressable>

          <View style={AuthStyles.header}>
            <Text style={Typography.brand}>Tramana</Text>
            <Text style={AuthStyles.brandSubtitle}>
              CLÍNICA VETERINARIA
            </Text>
          </View>

          <PerfilForm
            titulo="Editar mis datos"
            descripcion="Actualizá tu información personal."
            textoBoton="Guardar cambios"
            valoresIniciales={{
              nombre: cliente.nombre,
              segundoNombre: cliente.segundoNombre,
              apellido: cliente.apellido,
              segundoApellido: cliente.segundoApellido,
              documento: cliente.documento,
              telefono: cliente.telefono,
              mail: cliente.mail,
              direccion: cliente.direccion,
            }}
            onGuardar={guardarCambios}
          />

          <Text style={GlobalStyles.footer}>
            Tramana · Un espacio dedicado al cuidado animal
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
