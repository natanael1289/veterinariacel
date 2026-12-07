import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Redirect } from 'expo-router';

import {
  cerrarSesion,
  obtenerUsuario,
} from '../services/authService';
import type { UsuarioAutenticado } from '../models/auth';
import { Colors, PantallaInicioStyles } from '../styles';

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
          if (activo) {
            setUsuario(null);
          }
          return;
        }

        const expirado =
          new Date(guardado.expira).getTime() <= Date.now();

        if (expirado) {
          await cerrarSesion();

          if (activo) {
            setUsuario(null);
          }
          return;
        }

        if (activo) {
          setUsuario(guardado);
        }
      } catch {
        if (activo) {
          setUsuario(null);
        }
      }
    };

    restaurarSesion();

    return () => {
      activo = false;
    };
  }, []);

  if (usuario === undefined) {
    return (
      <View style={PantallaInicioStyles.container}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (!usuario) {
    return <Redirect href="/login" />;
  }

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
