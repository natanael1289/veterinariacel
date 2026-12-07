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
import { iniciarSesion as autenticarUsuario } from '../services/authService';
import { useRouter } from 'expo-router';
import { GlobalStyles, Colors, Typography, AuthStyles } from '../styles';

export default function LoginScreen() {
  const [usuario, setUsuario] = useState('');
  const [password, setPassword] = useState('');
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [cargando, setCargando] = useState(false);
  const router = useRouter();

  const iniciarSesion = async () => {
    if (!usuario.trim() || !password.trim()) {
      Alert.alert(
        'Datos incompletos',
        'Ingresá tu usuario y contraseña para continuar.'
      );
      return;
    }

    try {
      setCargando(true);

      const usuarioAutenticado = await autenticarUsuario(
        usuario.trim(),
        password
      );
      
      switch (usuarioAutenticado.rol) {
        case 'Cliente':
          if (usuarioAutenticado.idCliente == null) {
            router.replace('/cliente/completar-perfil');
          } else {
            router.replace('/cliente');
          }
          break;

        case 'Administrador':
        case 'Recepcionista':
        case 'Veterinario':
        case 'Empleado':
          router.replace('/admin');
          break;

        default:
          Alert.alert('Acceso no reconocido', 'El rol del usuario no es válido.');
      }

    } catch (error) {
      Alert.alert(
        'Error al iniciar sesión',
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

          {/* Encabezado */}
          <View style={AuthStyles.header}>

            <Text style={Typography.brand}>Tramana</Text>
            <Text style={AuthStyles.brandSubtitle}>
              CLÍNICA VETERINARIA
            </Text>
          </View>

          {/* Formulario */}
          <View style={GlobalStyles.card}>
            <Text
              style={[Typography.title, AuthStyles.cardTitle]}
            >
              ¡Bienvenido!
            </Text>

            <Text style={AuthStyles.description}>
              Ingresa a tu cuenta para continuar.
            </Text>

            {/* Usuario */}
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

            {/* Contraseña */}
            <View style={GlobalStyles.inputGroup}>
              <Text style={GlobalStyles.label}>Contraseña</Text>

              <View style={AuthStyles.passwordContainer}>
                <TextInput
                  style={AuthStyles.passwordInput}
                  placeholder="Ingresa tu contraseña"
                  placeholderTextColor={Colors.placeholder}
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!mostrarPassword}
                  autoCapitalize="none"
                  editable={!cargando}
                />

                <Pressable
                  onPress={() => setMostrarPassword(!mostrarPassword)}
                  disabled={cargando}
                >
                  <Text style={AuthStyles.showPassword}>
                    {mostrarPassword ? 'Ocultar' : 'Mostrar'}
                  </Text>
                </Pressable>
              </View>
            </View>

            {/* Botón */}
            <Pressable
              style={({ pressed }) => [
                AuthStyles.primaryButton,
                pressed && !cargando && AuthStyles.primaryButtonPressed,
                cargando && AuthStyles.disabledButton,
              ]}
              onPress={iniciarSesion}
              disabled={cargando}
            >
              {cargando ? (
                <ActivityIndicator color={Colors.surface} />
              ) : (
                <Text style={AuthStyles.primaryButtonText}>
                  Ingresar
                </Text>
              )}
            </Pressable>

            <View style={AuthStyles.registerContainer}>
              <Text style={AuthStyles.registerText}>
                ¿No tienes cuenta?
              </Text>

              <Pressable
                onPress={() => router.push('/registro')}
                disabled={cargando}
              >
                <Text style={AuthStyles.registerLink}>
                  Registrate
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