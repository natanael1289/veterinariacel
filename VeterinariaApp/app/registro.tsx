
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';

import { registrarUsuario } from '../services/authService';
import {
  GlobalStyles,
  AuthStyles,
  Typography,
  Colors,
} from '../styles';

export default function RegistroScreen() {
  const [usuario, setUsuario] = useState('');
  const [password, setPassword] = useState('');
  const [confirmarPassword, setConfirmarPassword] = useState('');
  const [cargando, setCargando] = useState(false);

  const router = useRouter();

  const registrar = async () => {
    if (!usuario.trim() || !password || !confirmarPassword) {
      Alert.alert(
        'Datos incompletos',
        'Completa todos los campos para continuar.'
      );
      return;
    }

    if (password.length < 8) {
      Alert.alert(
        'Contraseña inválida',
        'La contraseña debe tener al menos 8 caracteres.'
      );
      return;
    }

    if (password !== confirmarPassword) {
      Alert.alert(
        'Contraseñas diferentes',
        'Las contraseñas ingresadas no coinciden.'
      );
      return;
    }

    try {
      setCargando(true);

      await registrarUsuario(usuario.trim(), password);

      Alert.alert(
        '¡Cuenta creada!',
        'Tu cuenta fue registrada correctamente. Ya puedes iniciar sesión.',
        [
          {
            text: 'Ir al login',
            onPress: () => router.replace('/login'),
          },
        ]
      );

    } catch (error) {
      Alert.alert(
        'Error al registrarse',
        error instanceof Error
          ? error.message
          : 'Ocurrió un error inesperado.'
      );
    } finally {
      setCargando(false);
    }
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

          <View style={GlobalStyles.card}>
            <Text
              style={[Typography.title, AuthStyles.cardTitle]}
            >
              Crear una cuenta
            </Text>            

            <View style={GlobalStyles.inputGroup}>
              <Text style={GlobalStyles.label}>Usuario</Text>

              <TextInput
                style={GlobalStyles.input}
                placeholder="Ingresa tu usuario"
                placeholderTextColor={Colors.placeholder}
                value={usuario}
                onChangeText={setUsuario}
                autoCapitalize="none"
                autoCorrect={false}
                editable={!cargando}
              />
            </View>

            <View style={GlobalStyles.inputGroup}>
              <Text style={GlobalStyles.label}>Contraseña</Text>

              <View style={AuthStyles.passwordContainer}>
                <TextInput
                  style={AuthStyles.passwordInput}
                  placeholder="Mínimo 8 caracteres"
                  placeholderTextColor={Colors.placeholder}
                  value={password}
                  onChangeText={setPassword}      
                  secureTextEntry={true}            
                  autoCapitalize="none"
                  editable={!cargando}
                />                
              </View>
            </View>

            <View style={GlobalStyles.inputGroup}>
              <Text style={GlobalStyles.label}>
                Confirmar contraseña
              </Text>

              <View style={AuthStyles.passwordContainer}>
                <TextInput
                  style={AuthStyles.passwordInput}
                  placeholder="Repite tu contraseña"
                  placeholderTextColor={Colors.placeholder}
                  value={confirmarPassword}
                  onChangeText={setConfirmarPassword}      
                  secureTextEntry={true}            
                  autoCapitalize="none"
                  editable={!cargando}
                />                
              </View>
            </View>

            {/* Botón */}
            <Pressable
              style={({ pressed }) => [
                AuthStyles.primaryButton,
                pressed && !cargando && AuthStyles.primaryButtonPressed,
                cargando && AuthStyles.disabledButton,
              ]}
              onPress={registrar}
              disabled={cargando}
            >
              {cargando ? (
                <ActivityIndicator color={Colors.surface} />
              ) : (
                <Text style={AuthStyles.primaryButtonText}>
                  Registrarse
                </Text>
              )}
            </Pressable>

            <View style={AuthStyles.registerContainer}>
              <Text style={AuthStyles.registerText}>
                ¿Ya tienes una cuenta?
              </Text>

              <Pressable
                onPress={() => router.replace('/login')}
                disabled={cargando}
              >
                <Text style={AuthStyles.registerLink}>
                  Ingresa
                </Text>
              </Pressable>
            </View>
          </View>

          {/* Pie */}
          <Text style={GlobalStyles.footer}>
            Tramana · Un espacio dedicado al cuidado animal
          </Text>

        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
