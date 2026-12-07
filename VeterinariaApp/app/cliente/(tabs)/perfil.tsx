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

import { obtenerMiPerfil } from '../../../services/clienteService';
import type { Cliente } from '../../../models/cliente';
import { Colors, PerfilStyles } from '../../../styles';

export default function Perfil() {
  const router = useRouter();

  const [cliente, setCliente] = useState<Cliente | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const cargarPerfil = useCallback(async () => {
    try {
      setCargando(true);
      setError('');

      const resultado = await obtenerMiPerfil();

      setCliente(resultado);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'No se pudieron cargar tus datos personales.'
      );
    } finally {
      setCargando(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      cargarPerfil();
    }, [cargarPerfil])
  );

  const inicial = cliente
    ? cliente.nombre.charAt(0).toUpperCase()
    : '?';

  const nombreCompleto = cliente
    ? [
        cliente.nombre,
        cliente.segundoNombre,
        cliente.apellido,
        cliente.segundoApellido,
      ]
        .filter(Boolean)
        .join(' ')
    : '';

  const filas = cliente
    ? [
        { etiqueta: 'Documento', valor: cliente.documento },
        { etiqueta: 'Teléfono', valor: cliente.telefono },
        { etiqueta: 'Correo', valor: cliente.mail },
        { etiqueta: 'Dirección', valor: cliente.direccion },
      ]
    : [];

  return (
    <View style={PerfilStyles.container}>
      <StatusBar style="dark" />

      <ScrollView
        contentContainerStyle={PerfilStyles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={PerfilStyles.header}>
          <Text style={PerfilStyles.title}>Mi perfil</Text>
          <Text style={PerfilStyles.subtitle}>
            Consultá y actualizá tus datos personales.
          </Text>
        </View>

        {cargando ? (
          <View style={PerfilStyles.centerContent}>
            <ActivityIndicator size="large" color={Colors.primary} />
            <Text style={PerfilStyles.loadingText}>
              Cargando tus datos...
            </Text>
          </View>
        ) : error || !cliente ? (
          <>
            <View style={PerfilStyles.errorCard}>
              <Text style={PerfilStyles.errorIcon}>⚠️</Text>

              <Text style={PerfilStyles.errorTitle}>
                No pudimos cargar tu perfil
              </Text>

              <Text style={PerfilStyles.errorDescription}>
                {error || 'Tus datos no están disponibles.'}
              </Text>

              <Text
                style={PerfilStyles.retryText}
                onPress={() => cargarPerfil()}
              >
                Volver a intentar
              </Text>
            </View>
          </>
        ) : (
          <>
            <View style={PerfilStyles.profileCard}>
              <View style={PerfilStyles.avatar}>
                <Text style={PerfilStyles.avatarText}>{inicial}</Text>
              </View>

              <Text style={PerfilStyles.name}>{nombreCompleto}</Text>
              <Text style={PerfilStyles.role}>Cliente de Tramana</Text>              
            </View>

            <Text style={PerfilStyles.sectionTitle}>
              Datos personales
            </Text>

            <View style={PerfilStyles.infoCard}>
              {filas.map((fila, indice) => (
                <View
                  key={fila.etiqueta}
                  style={[
                    PerfilStyles.infoRow,
                    indice < filas.length - 1 &&
                      PerfilStyles.infoRowBorder,
                  ]}
                >
                  <Text style={PerfilStyles.infoLabel}>
                    {fila.etiqueta}
                  </Text>

                  <Text
                    style={[
                      PerfilStyles.infoValue,
                      !fila.valor && PerfilStyles.infoValueMuted,
                    ]}
                  >
                    {fila.valor || 'No especificado'}
                  </Text>
                </View>
              ))}
            </View>

            <Pressable
              style={PerfilStyles.editButton}
              onPress={() => router.push('/cliente/editar-perfil')}
            >
              <Text style={PerfilStyles.editButtonText}>
                ✎ Editar datos
              </Text>
            </Pressable>
          </>
        )}
      </ScrollView>
    </View>
  );
}
