import { useCallback, useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import AdminBadge, {
  type TonoBadge,
} from '../../../components/admin/AdminBadge';
import AdminButton from '../../../components/admin/AdminButton';
import AdminEmptyState from '../../../components/admin/AdminEmptyState';
import AdminErrorState from '../../../components/admin/AdminErrorState';
import AdminHeader from '../../../components/admin/AdminHeader';
import AdminLoading from '../../../components/admin/AdminLoading';
import AdminModuleGuard from '../../../components/admin/AdminModuleGuard';
import AdminScreen from '../../../components/admin/AdminScreen';
import AdminSearchBar from '../../../components/admin/AdminSearchBar';
import AdminStatCard from '../../../components/admin/AdminStatCard';
import { useAdminSesion } from '../../../components/admin/AdminSesion';
import { useAdminData } from '../../../hooks/useAdminData';
import { obtenerClientes } from '../../../services/clienteService';
import { obtenerEmpleados } from '../../../services/empleadoService';
import { obtenerUsuarios } from '../../../services/usuarioService';
import type { Cliente } from '../../../models/cliente';
import type { Empleado } from '../../../models/empleado';
import type { UsuarioAdmin } from '../../../models/usuario';
import { AdminStyles } from '../../../styles';
import { normalizarTexto } from '../../../utils/adminFormat';
import { puedeCrear } from '../../../utils/adminPermissions';

interface DatosUsuarios {
  usuarios: UsuarioAdmin[];
  empleados: Empleado[];
  clientes: Cliente[];
}

const TONO_ROL: Record<string, TonoBadge> = {
  Administrador: 'danger',
  Recepcionista: 'info',
  Veterinario: 'purple',
  Empleado: 'neutral',
  Cliente: 'success',
};

export default function UsuariosAdmin() {
  const router = useRouter();
  const { rol, usuario: usuarioActual } = useAdminSesion();

  const cargar = useCallback(async (): Promise<DatosUsuarios> => {
    const [usuarios, empleados, clientes] = await Promise.all([
      obtenerUsuarios(),
      obtenerEmpleados(),
      obtenerClientes(),
    ]);

    return { usuarios, empleados, clientes };
  }, []);

  const { datos, cargando, refrescando, error, recargar } =
    useAdminData(cargar);

  const [busqueda, setBusqueda] = useState('');
  const [filtroRol, setFiltroRol] = useState('todos');

  const roles = useMemo(
    () =>
      Array.from(
        new Set((datos?.usuarios ?? []).map((usuario) => usuario.rol))
      ).sort((a, b) => a.localeCompare(b)),
    [datos]
  );

  const mapaEmpleados = useMemo(() => {
    const mapa = new Map<number, Empleado>();

    (datos?.empleados ?? []).forEach((empleado) => {
      mapa.set(empleado.idEmpleado, empleado);
    });

    return mapa;
  }, [datos]);

  const mapaClientes = useMemo(() => {
    const mapa = new Map<number, Cliente>();

    (datos?.clientes ?? []).forEach((cliente) => {
      mapa.set(cliente.idCliente, cliente);
    });

    return mapa;
  }, [datos]);

  const usuarios = useMemo(() => {
    const termino = normalizarTexto(busqueda);

    return (datos?.usuarios ?? [])
      .filter((usuario) => {
        if (filtroRol !== 'todos' && usuario.rol !== filtroRol) {
          return false;
        }

        if (!termino) {
          return true;
        }

        const empleado =
          usuario.idEmpleado != null
            ? mapaEmpleados.get(usuario.idEmpleado)
            : null;
        const cliente =
          usuario.idCliente != null
            ? mapaClientes.get(usuario.idCliente)
            : null;

        return [
          usuario.nombreUsuario,
          usuario.rol,
          empleado ? `${empleado.nombre} ${empleado.apellido}` : null,
          cliente ? `${cliente.nombre} ${cliente.apellido}` : null,
        ].some((valor) => normalizarTexto(valor).includes(termino));
      })
      .sort((a, b) => {
        if (a.activo !== b.activo) {
          return a.activo ? -1 : 1;
        }

        return a.nombreUsuario.localeCompare(b.nombreUsuario);
      });
  }, [datos, busqueda, filtroRol, mapaEmpleados, mapaClientes]);

  const total = datos?.usuarios.length ?? 0;
  const totalActivos = (datos?.usuarios ?? []).filter(
    (usuario) => usuario.activo
  ).length;
  const totalInactivos = total - totalActivos;
  const totalVinculados = (datos?.usuarios ?? []).filter(
    (usuario) => usuario.idEmpleado != null || usuario.idCliente != null
  ).length;

  const describirVinculo = (usuario: UsuarioAdmin): string => {
    if (usuario.idEmpleado != null) {
      const empleado = mapaEmpleados.get(usuario.idEmpleado);

      return empleado
        ? `Empleado: ${empleado.nombre} ${empleado.apellido} · ${empleado.cargo}`
        : `Empleado ID ${usuario.idEmpleado}`;
    }

    if (usuario.idCliente != null) {
      const cliente = mapaClientes.get(usuario.idCliente);

      return cliente
        ? `Cliente: ${cliente.nombre} ${cliente.apellido}`
        : `Cliente ID ${usuario.idCliente}`;
    }

    return 'Sin vínculo';
  };

  return (
    <AdminModuleGuard modulo="usuarios">
      <AdminScreen refreshing={refrescando} onRefresh={recargar}>
        <AdminHeader
          title="Usuarios"
          subtitle="Cuentas de acceso, roles y vínculos con el personal o clientes."
          eyebrow="Personal"
          onBack={() => router.back()}
          action={
            puedeCrear(rol, 'usuarios') ? (
              <AdminButton
                label="+ Nuevo"
                compact
                onPress={() => router.push('/admin/usuarios/nuevo' as never)}
              />
            ) : undefined
          }
        />

        <View style={AdminStyles.statGrid}>
          <AdminStatCard
            icon="🔐"
            label="Total"
            value={String(total)}
            hint="Cuentas registradas"
          />
          <AdminStatCard
            icon="✓"
            label="Activas"
            value={String(totalActivos)}
            hint="Pueden iniciar sesión"
          />
          <AdminStatCard
            icon="○"
            label="Inactivas"
            value={String(totalInactivos)}
            hint="Acceso bloqueado"
          />
          <AdminStatCard
            icon="🔗"
            label="Vinculadas"
            value={String(totalVinculados)}
            hint="Con empleado o cliente"
          />
        </View>

        <AdminSearchBar
          value={busqueda}
          onChangeText={setBusqueda}
          placeholder="Buscar por usuario, rol o vínculo"
        />

        {roles.length > 0 ? (
          <View style={[AdminStyles.filterRow, { marginBottom: 14 }]}>
            <Pressable
              style={[
                AdminStyles.filterChip,
                filtroRol === 'todos' && AdminStyles.filterChipActive,
              ]}
              onPress={() => setFiltroRol('todos')}
            >
              <Text
                style={[
                  AdminStyles.filterChipText,
                  filtroRol === 'todos' && AdminStyles.filterChipTextActive,
                ]}
              >
                Todos
              </Text>
            </Pressable>

            {roles.map((rolItem) => (
              <Pressable
                key={rolItem}
                style={[
                  AdminStyles.filterChip,
                  filtroRol === rolItem && AdminStyles.filterChipActive,
                ]}
                onPress={() => setFiltroRol(rolItem)}
              >
                <Text
                  style={[
                    AdminStyles.filterChipText,
                    filtroRol === rolItem && AdminStyles.filterChipTextActive,
                  ]}
                >
                  {rolItem}
                </Text>
              </Pressable>
            ))}
          </View>
        ) : null}

        {cargando && !datos ? (
          <AdminLoading mensaje="Cargando usuarios..." />
        ) : error && !datos ? (
          <AdminErrorState mensaje={error} onRetry={recargar} />
        ) : usuarios.length === 0 ? (
          <AdminEmptyState
            icon="🔐"
            title="No encontramos usuarios"
            description={
              busqueda || filtroRol !== 'todos'
                ? 'Probá con otro término o cambiá el filtro.'
                : 'Todavía no hay cuentas de acceso registradas.'
            }
            actionLabel={
              puedeCrear(rol, 'usuarios') ? 'Crear usuario' : undefined
            }
            onAction={() => router.push('/admin/usuarios/nuevo' as never)}
          />
        ) : (
          usuarios.map((usuario) => {
            const esCuentaActual =
              usuarioActual?.idUsuario === usuario.idUsuario;

            return (
              <View key={usuario.idUsuario} style={AdminStyles.listCard}>
                <View style={AdminStyles.listHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={AdminStyles.listTitle}>
                      {usuario.nombreUsuario}
                      {esCuentaActual ? ' · Vos' : ''}
                    </Text>
                    <Text style={AdminStyles.listSubtitle}>
                      {describirVinculo(usuario)}
                    </Text>
                  </View>

                  <AdminBadge
                    label={usuario.rol}
                    tone={TONO_ROL[usuario.rol] ?? 'neutral'}
                  />
                </View>

                <View style={AdminStyles.listRow}>
                  <Text style={AdminStyles.listLabel}>Estado</Text>
                  <AdminBadge
                    label={usuario.activo ? 'Activa' : 'Inactiva'}
                    tone={usuario.activo ? 'success' : 'danger'}
                  />
                </View>

                <View style={AdminStyles.listActions}>
                  <Pressable
                    style={AdminStyles.listAction}
                    onPress={() =>
                      router.push(
                        `/admin/usuarios/${usuario.idUsuario}` as never
                      )
                    }
                  >
                    <Text style={AdminStyles.listActionText}>Editar</Text>
                  </Pressable>
                </View>
              </View>
            );
          })
        )}

        <View style={AdminStyles.infoNote}>
          <Text style={AdminStyles.infoNoteText}>
            Las cuentas no se eliminan desde el móvil. Desactivá el acceso para
            conservar el historial de la persona vinculada.
          </Text>
        </View>
      </AdminScreen>
    </AdminModuleGuard>
  );
}
