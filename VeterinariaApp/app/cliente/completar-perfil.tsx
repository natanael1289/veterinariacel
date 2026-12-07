import { Alert, KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';

import PerfilForm from '../../components/PerfilForm';
import { actualizarUsuarioGuardado } from '../../services/authService';
import { registrarPerfil } from '../../services/clienteService';
import type { ClienteCreate } from '../../models/cliente';
import { AuthStyles, GlobalStyles, Typography } from '../../styles';

export default function CompletarPerfil() {
  const router = useRouter();

  const guardarPerfil = async (datos: ClienteCreate) => {
    const cliente = await registrarPerfil(datos);

    try {
      await actualizarUsuarioGuardado({ idCliente: cliente.idCliente });
    } catch {
      // Si falla el guardado local, el perfil ya quedó creado en el servidor.
    }

    Alert.alert(
      '¡Registro completado!',
      'Tus datos personales se guardaron correctamente.',
      [
        {
          text: 'Continuar',
          onPress: () => router.replace('/cliente'),
        },
      ]
    );
  };

  return (
    <KeyboardAvoidingView
      style={GlobalStyles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar style="dark" />

      <ScrollView
        contentContainerStyle={GlobalStyles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={GlobalStyles.content}>
          <View style={AuthStyles.header}>
            <Text style={Typography.brand}>Tramana</Text>
            <Text style={AuthStyles.brandSubtitle}>
              CLÍNICA VETERINARIA
            </Text>
          </View>

          <PerfilForm
            titulo="Completá tu perfil"
            descripcion="Necesitamos algunos datos personales para configurar tu cuenta."
            textoBoton="Guardar y continuar"
            onGuardar={guardarPerfil}
          />

          <Text style={GlobalStyles.footer}>
            Tramana · Un espacio dedicado al cuidado animal
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
