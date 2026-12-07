import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { Redirect, useRouter } from 'expo-router';

import type { UsuarioAutenticado } from '../../models/auth';
import {
  cerrarSesion as cerrarSesionAlmacenada,
  obtenerUsuario,
} from '../../services/authService';
import { esRolAdmin, type RolAdmin } from '../../utils/adminPermissions';
import { AdminStyles, Colors } from '../../styles';

interface ValorSesionAdmin {
  usuario: UsuarioAutenticado | null;
  rol: RolAdmin;
  cargando: boolean;
  cerrarSesion: () => Promise<void>;
}

const SesionAdminContext = createContext<ValorSesionAdmin | null>(null);

export function AdminSesionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [usuario, setUsuario] = useState<UsuarioAutenticado | null>(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    let activo = true;

    const cargarSesion = async () => {
      try {
        const guardado = await obtenerUsuario();

        if (!guardado) {
          if (activo) {
            setUsuario(null);
          }
          return;
        }

        const expirado = new Date(guardado.expira).getTime() <= Date.now();

        if (expirado) {
          await cerrarSesionAlmacenada();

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
      } finally {
        if (activo) {
          setCargando(false);
        }
      }
    };

    cargarSesion();

    return () => {
      activo = false;
    };
  }, []);

  const cerrarSesion = useCallback(async () => {
    await cerrarSesionAlmacenada();
    setUsuario(null);
    router.replace('/login');
  }, [router]);

  const valor = useMemo<ValorSesionAdmin>(
    () => ({
      usuario,
      rol: esRolAdmin(usuario?.rol) ? usuario.rol : 'Empleado',
      cargando,
      cerrarSesion,
    }),
    [usuario, cargando, cerrarSesion]
  );

  return (
    <SesionAdminContext.Provider value={valor}>
      {children}
    </SesionAdminContext.Provider>
  );
}

export function useAdminSesion(): ValorSesionAdmin {
  const valor = useContext(SesionAdminContext);

  if (!valor) {
    throw new Error(
      'useAdminSesion debe usarse dentro de AdminSesionProvider.'
    );
  }

  return valor;
}

export function AdminGuard({ children }: { children: ReactNode }) {
  const { usuario, cargando } = useAdminSesion();

  if (cargando) {
    return (
      <View style={AdminStyles.loadingOverlay}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={AdminStyles.loadingText}>Verificando sesión...</Text>
      </View>
    );
  }

  if (!usuario) {
    return <Redirect href="/login" />;
  }

  if (!esRolAdmin(usuario.rol)) {
    return <Redirect href="/" />;
  }

  return <>{children}</>;
}
