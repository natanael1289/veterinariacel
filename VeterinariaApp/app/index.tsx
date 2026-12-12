
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  View,
  Text,
  Pressable,
  Image,
  ScrollView,
} from 'react-native';
import { Redirect, router } from 'expo-router';

import {
  cerrarSesion,
  obtenerUsuario,
} from '../services/authService';

import type { UsuarioAutenticado } from '../models/auth';
import { Colors } from '../styles';

export default function Index() {
  const [usuario, setUsuario] = useState<
    UsuarioAutenticado | null | undefined
  >(undefined);

  useEffect(() => {
    let activo = true;

    const restaurarSesion = async () => {
      try {
        const guardado = await obtenerUsuario();

        if (!guardado) {
          if (activo) setUsuario(null);
          return;
        }

        const expirado =
          new Date(guardado.expira).getTime() <= Date.now();

        if (expirado) {
          await cerrarSesion();
          if (activo) setUsuario(null);
          return;
        }

        if (activo) setUsuario(guardado);
      } catch {
        if (activo) setUsuario(null);
      }
    };

    restaurarSesion();

    return () => {
      activo = false;
    };
  }, []);

  if (usuario === undefined) {
    return (
      <View style={{
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#F8F4EF',
      }}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (usuario) {
    switch (usuario.rol) {
      case 'Cliente':
        return (
          <Redirect
            href={
              usuario.idCliente == null
                ? '/cliente/completar-perfil'
                : '/cliente'
            }
          />
        );

      case 'Administrador':
      case 'Recepcionista':
      case 'Veterinario':
      case 'Empleado':
        return <Redirect href="/admin" />;

      default:
        return <Redirect href="/login" />;
    }
  }


  return (
    <View style={{ flex: 1, backgroundColor: '#F8F4EF' }}>

      {/* Botón de configuración */}
      <Pressable
        onPress={() => router.push('/configuracion-conexion')}
        style={{
          position: 'absolute',
          top: 50,
          right: 24,
          zIndex: 10,
          width: 42,
          height: 42,
          borderRadius: 21,
          backgroundColor: '#F0EAF8',
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <Text style={{ fontSize: 22, color: '#70589F' }}>
          ⚙
        </Text>
      </Pressable>

      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          backgroundColor: '#F8F4EF',
          alignItems: 'center',
          justifyContent: 'center',
          paddingHorizontal: 28,
          paddingVertical: 40,
        }}
      >
        <View style={{ alignItems: 'center', width: '100%' }}>

          <Text style={{
            fontSize: 34,
            fontWeight: '800',
            color: '#70589F',
            letterSpacing: 3,
          }}>
            TRAMANA
          </Text>

          <Text style={{
            fontSize: 12,
            letterSpacing: 3,
            color: '#8772B5',
            marginTop: 5,
          }}>
            CLÍNICA VETERINARIA
          </Text>

          <View style={{
            width: '100%',
            height: 260,
            marginTop: 35,
            borderRadius: 28,
            overflow: 'hidden',
            backgroundColor: '#F0EAF8',
          }}>
            <Image
              source={require('../assets/imagen-ini.jpg')}
              style={{
                width: '100%',
                height: '100%',
                borderRadius: 28,
              }}
              resizeMode="cover"
            />
          </View>

          <Text style={{
            fontSize: 27,
            fontWeight: '700',
            color: '#352D3D',
            textAlign: 'center',
            marginTop: 32,
          }}>
            El cuidado que tus mascotas merecen
          </Text>

          <Text style={{
            fontSize: 15,
            color: '#756D7D',
            textAlign: 'center',
            lineHeight: 23,
            marginTop: 12,
          }}>
            Estamos acá para acompañarte en cada etapa
            de la vida de tus compañeros.
          </Text>

          <Pressable
            onPress={() => router.push('/login')}
            style={{
              width: '100%',
              backgroundColor: '#70589F',
              padding: 17,
              borderRadius: 14,
              alignItems: 'center',
              marginTop: 32,
            }}
          >
            <Text style={{
              color: '#FFFFFF',
              fontSize: 16,
              fontWeight: '700',
            }}>
              Iniciar sesión
            </Text>
          </Pressable>

          <Pressable
            onPress={() => router.push('/registro')}
            style={{
              width: '100%',
              borderWidth: 1.5,
              borderColor: '#70589F',
              padding: 16,
              borderRadius: 14,
              alignItems: 'center',
              marginTop: 13,
            }}
          >
            <Text style={{
              color: '#70589F',
              fontSize: 16,
              fontWeight: '700',
            }}>
              Crear una cuenta
            </Text>
          </Pressable>

          <Text style={{
            color: '#A69EAD',
            fontSize: 12,
            marginTop: 30,
          }}>
            TRAMANA · Cuidamos de quienes más querés
          </Text>

        </View>
      </ScrollView>
    </View>
  );
}
