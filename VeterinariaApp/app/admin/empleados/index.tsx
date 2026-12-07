import { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import AdminBadge from '../../../components/admin/AdminBadge';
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
import { obtenerEmpleados } from '../../../services/empleadoService';
import { obtenerUsuarios } from '../../../services/usuarioService';
import type { Empleado } from '../../../models/empleado';
import type { UsuarioAdmin } from '../../../models/usuario';
import { AdminStyles } from '../../../styles';
import { normalizarTexto } from '../../../utils/adminFormat';
import {
  puedeCrear,
  puedeEditar,
  puedeVer,
} from '../../../utils/adminPermissions';

interface DatosListado {
  empleados: Empleado[];
  usuarios: UsuarioAdmin[];
}

export default function EmpleadosAdmin() {
  const router = useRouter();
  const { rol } = useAdminSesion();
  const puedeGestionarUsuarios = puedeVer(rol, 'usuarios');
  const puedeGestionarContrataciones = puedeVer(rol, 'contrataciones');

  const cargar = useMemo(
    () => async (): Promise<DatosListado> => {
      const [empleados, usuarios] = await Promise.all([
        obtenerEmpleados(),
        puedeGestionarUsuarios
          ? obtenerUsuarios()
          : Promise.resolve<UsuarioAdmin[]>([]),
      ]);

      return { empleados, usuarios };
    },
    [puedeGestionarUsuarios]
  );

  const { datos, cargando, refrescando, error, recargar } =
    useAdminData(cargar);

  const [busqueda, setBusqueda] = useState('');
  const [filtroCargo, setFiltroCargo] = useState('todos');

  const cargos = useMemo(
    () =>
      Array.from(
        new Set((datos?.empleados ?? []).map((empleado) => empleado.cargo))
      ).sort((a, b) => a.localeCompare(b)),
    [datos]
  );

  const empleadosConCuenta = useMemo(
    () =>
      new Set(
        (datos?.usuarios ?? [])
          .filter((usuario) => usuario.idEmpleado != null)
          .map((usuario) => usuario.idEmpleado as number)
      ),
    [datos]
  );

  const empleados = useMemo(() => {
    const termino = normalizarTexto(busqueda);

    return (datos?.empleados ?? [])
      .filter((empleado) => {
        if (filtroCargo !== 'todos' && empleado.cargo !== filtroCargo) {
          return false;
        }

        if (!termino) {
          return true;
        }

        return [
          empleado.nombre,
          empleado.apellido,
          empleado.documento,
          empleado.telefono,
          empleado.mail,
          empleado.cargo,
        ].some((valor) => normalizarTexto(valor).includes(termino));
      })
      .sort((a, b) =>
        `${a.apellido} ${a.nombre}`.localeCompare(`${b.apellido} ${b.nombre}`)
      );
  }, [datos, busqueda, filtroCargo]);

  const total = datos?.empleados.length ?? 0;
  const totalVeterinarios = (datos?.empleados ?? []).filter(
    (empleado) => empleado.cargo === 'Veterinario'
  ).length;
  const totalRecepcion = (datos?.empleados ?? []).filter(
    (empleado) => empleado.cargo === 'Recepcionista'
  ).length;
  const totalOtros = total - totalVeterinarios - totalRecepcion;

  return (
    <AdminModuleGuard modulo="empleados">
      <AdminScreen refreshing={refrescando} onRefresh={recargar}>
        <AdminHeader
          title="Empleados"
          subtitle="Legajos del personal, cargos y accesos al sistema."
          eyebrow="Personal"
          onBack={() => router.back()}
          action={
            puedeCrear(rol, 'empleados') ? (
              <AdminButton
                label="+ Nuevo"
                compact
                onPress={() => router.push('/admin/empleados/nuevo' as never)}
              />
            ) : undefined
          }
        />

        <View style={AdminStyles.statGrid}>
          <AdminStatCard
            icon="👥"
            label="Total"
            value={String(total)}
            hint="Empleados registrados"
          />
          <AdminStatCard
            icon="🩺"
            label="Veterinarios"
            value={String(totalVeterinarios)}
            hint="Con perfil profesional"
          />
          <AdminStatCard
            icon="🖥️"
            label="Recepción"
            value={String(totalRecepcion)}
            hint="Atención al público"
          />
          <AdminStatCard
            icon="🗂️"
            label={puedeGestionarUsuarios ? 'Otros cargos' : 'Otros'}
            value={String(totalOtros)}
            hint={
              puedeGestionarUsuarios
                ? `${empleadosConCuenta.size} con cuenta de acceso`
                : 'Personal restante'
            }
          />
        </View>

        <AdminSearchBar
          value={busqueda}
          onChangeText={setBusqueda}
          placeholder="Buscar por nombre, documento o contacto"
        />

        {cargos.length > 0 ? (
          <View style={[AdminStyles.filterRow, { marginBottom: 14 }]}>
            <Pressable
              style={[
                AdminStyles.filterChip,
                filtroCargo === 'todos' && AdminStyles.filterChipActive,
              ]}
              onPress={() => setFiltroCargo('todos')}
            >
              <Text
                style={[
                  AdminStyles.filterChipText,
                  filtroCargo === 'todos' && AdminStyles.filterChipTextActive,
                ]}
              >
                Todos
              </Text>
            </Pressable>

            {cargos.map((cargo) => (
              <Pressable
                key={cargo}
                style={[
                  AdminStyles.filterChip,
                  filtroCargo === cargo && AdminStyles.filterChipActive,
                ]}
                onPress={() => setFiltroCargo(cargo)}
              >
                <Text
                  style={[
                    AdminStyles.filterChipText,
                    filtroCargo === cargo && AdminStyles.filterChipTextActive,
                  ]}
                >
                  {cargo}
                </Text>
              </Pressable>
            ))}
          </View>
        ) : null}

        {cargando && !datos ? (
          <AdminLoading mensaje="Cargando empleados..." />
        ) : error && !datos ? (
          <AdminErrorState mensaje={error} onRetry={recargar} />
        ) : empleados.length === 0 ? (
          <AdminEmptyState
            icon="👥"
            title="No encontramos empleados"
            description={
              busqueda || filtroCargo !== 'todos'
                ? 'Probá con otro término o cambiá el filtro.'
                : 'Todavía no hay empleados registrados.'
            }
            actionLabel={
              puedeCrear(rol, 'empleados') ? 'Registrar empleado' : undefined
            }
            onAction={() => router.push('/admin/empleados/nuevo' as never)}
          />
        ) : (
          empleados.map((empleado) => {
            const tieneCuenta = empleadosConCuenta.has(empleado.idEmpleado);

            return (
              <View key={empleado.idEmpleado} style={AdminStyles.listCard}>
                <View style={AdminStyles.listHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={AdminStyles.listTitle}>
                      {empleado.nombre} {empleado.apellido}
                    </Text>
                    <Text style={AdminStyles.listSubtitle}>
                      {empleado.telefono || 'Sin teléfono'} ·{' '}
                      {empleado.mail || 'Sin correo'}
                    </Text>
                  </View>

                  <AdminBadge
                    label={empleado.cargo}
                    tone={
                      empleado.cargo === 'Veterinario' ? 'purple' : 'info'
                    }
                  />
                </View>

                <View style={AdminStyles.listRow}>
                  <Text style={AdminStyles.listLabel}>Documento</Text>
                  <Text style={AdminStyles.listValue}>
                    {empleado.documento || '—'}
                  </Text>
                </View>

                {puedeGestionarUsuarios ? (
                  <View style={AdminStyles.listRow}>
                    <Text style={AdminStyles.listLabel}>Acceso</Text>
                    <AdminBadge
                      label={tieneCuenta ? 'Cuenta vinculada' : 'Sin cuenta'}
                      tone={tieneCuenta ? 'success' : 'warning'}
                    />
                  </View>
                ) : null}

                <View style={AdminStyles.listActions}>
                  <Pressable
                    style={AdminStyles.listAction}
                    onPress={() =>
                      router.push(
                        `/admin/empleados/${empleado.idEmpleado}` as never
                      )
                    }
                  >
                    <Text style={AdminStyles.listActionText}>
                      {puedeEditar(rol, 'empleados') ? 'Editar y crear cuenta' : 'Ver detalle'}
                    </Text>
                  </Pressable>

                  {puedeGestionarContrataciones ? (
                    <Pressable
                      style={AdminStyles.listAction}
                      onPress={() =>
                        router.push(
                          `/admin/empleados/${empleado.idEmpleado}/contrataciones` as never
                        )
                      }
                    >
                      <Text style={AdminStyles.listActionText}>
                        Contrataciones
                      </Text>
                    </Pressable>
                  ) : null}
                </View>
              </View>
            );
          })
        )}
      </AdminScreen>
    </AdminModuleGuard>
  );
}
