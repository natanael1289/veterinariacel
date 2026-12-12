
import { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';

import { API_URL } from '../constants/api';
import {
  obtenerApiUrl,
  guardarApiUrl,
} from '../services/apiConfigService';

export default function ConfiguracionConexion() {
  const [apiUrl, setApiUrl] = useState('');
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    cargarConfiguracion();
  }, []);

  async function cargarConfiguracion() {
    try {
      const url = await obtenerApiUrl();
      setApiUrl(url);
    } catch {
      Alert.alert('Error', 'No se pudo cargar la configuración.');
    } finally {
      setCargando(false);
    }
  }

  async function guardarConfiguracion() {
    try {
      setGuardando(true);

      await guardarApiUrl(apiUrl);

      Alert.alert(
        'Configuración guardada',
        'La dirección de la API se actualizó correctamente.',
        [
          {
            text: 'Aceptar',
            onPress: () => router.back(),
          },
        ]
      );
    } catch (error) {
      Alert.alert(
        'Error',
        error instanceof Error
          ? error.message
          : 'No se pudo guardar la configuración.'
      );
    } finally {
      setGuardando(false);
    }
  }

  async function restaurarPredeterminada() {
    try {
      await guardarApiUrl(API_URL);
      setApiUrl(API_URL);

      Alert.alert(
        'Configuración restaurada',
        'Se recuperó la dirección predeterminada.'
      );
    } catch {
      Alert.alert('Error', 'No se pudo restaurar la dirección.');
    }
  }

  if (cargando) {
    return (
      <View style={styles.contenedorCargando}>
        <ActivityIndicator size="large" color="#70589F" />
      </View>
    );
  }

  return (
    <View style={styles.contenedor}>
      <TouchableOpacity
        style={styles.botonVolver}
        onPress={() => router.back()}
      >
        <Text style={styles.textoVolver}>← Volver</Text>
      </TouchableOpacity>

      <Text style={styles.titulo}>
        Configuración de conexión
      </Text>

      <Text style={styles.descripcion}>
        Configurá la dirección de la API para conectar Tramana con el servidor.
      </Text>

      <Text style={styles.etiqueta}>
        Dirección de la API
      </Text>

      <TextInput
        style={styles.input}
        value={apiUrl}
        onChangeText={setApiUrl}
        placeholder="http://192.168.1.62:5080"
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="url"
      />

      <Text style={styles.ayuda}>
        Ejemplo: http://192.168.1.62:5080
      </Text>

      <TouchableOpacity
        style={styles.botonGuardar}
        onPress={guardarConfiguracion}
        disabled={guardando}
      >
        {guardando ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.textoBotonGuardar}>
            Guardar cambios
          </Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.botonRestaurar}
        onPress={restaurarPredeterminada}
      >
        <Text style={styles.textoBotonRestaurar}>
          Restaurar dirección predeterminada
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    flex: 1,
    backgroundColor: '#F8F5FA',
    padding: 24,
    paddingTop: 60,
  },
  contenedorCargando: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8F5FA',
  },
  botonVolver: {
    marginBottom: 30,
  },
  textoVolver: {
    color: '#70589F',
    fontSize: 16,
    fontWeight: '600',
  },
  titulo: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#352D3D',
    marginBottom: 12,
  },
  descripcion: {
    fontSize: 15,
    color: '#716978',
    lineHeight: 23,
    marginBottom: 30,
  },
  etiqueta: {
    fontSize: 15,
    fontWeight: '600',
    color: '#352D3D',
    marginBottom: 9,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D9D0E5',
    borderRadius: 12,
    padding: 15,
    fontSize: 15,
    color: '#352D3D',
  },
  ayuda: {
    color: '#89808F',
    fontSize: 12,
    marginTop: 8,
    marginBottom: 25,
  },
  botonGuardar: {
    backgroundColor: '#70589F',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  textoBotonGuardar: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  botonRestaurar: {
    padding: 16,
    alignItems: 'center',
    marginTop: 10,
  },
  textoBotonRestaurar: {
    color: '#70589F',
    fontSize: 14,
    fontWeight: '600',
  },
});
