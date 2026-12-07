import { useMemo, useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import AdminButton from '../../../components/admin/AdminButton';
import AdminEmptyState from '../../../components/admin/AdminEmptyState';
import AdminErrorState from '../../../components/admin/AdminErrorState';
import AdminHeader from '../../../components/admin/AdminHeader';
import AdminLoading from '../../../components/admin/AdminLoading';
import AdminModuleGuard from '../../../components/admin/AdminModuleGuard';
import AdminScreen from '../../../components/admin/AdminScreen';
import AdminSearchBar from '../../../components/admin/AdminSearchBar';
import { useAdminSesion } from '../../../components/admin/AdminSesion';
import { useAdminData } from '../../../hooks/useAdminData';
import {
  eliminarCliente,
  obtenerClientes,
} from '../../../services/clienteService';
import { AdminStyles } from '../../../styles';
import { normalizarTexto } from '../../../utils/adminFormat';
import {
  puedeCrear,
  puedeEditar,
  puedeEliminar,
} from '../../../utils/adminPermissions';

export default function ClientesAdmin() {
  const router = useRouter();
  const { rol } = useAdminSesion();
  const { datos, cargando, refrescando, error, recargar } =
    useAdminData(obtenerClientes);

  const [busqueda, setBusqueda] = useState('');

  const clientes = useMemo(() => {
    const termino = normalizarTexto(busqueda);

    return (datos ?? [])
      .filter((cliente) => {
        if (!termino) {
          return true;
        }

        return [
          cliente.nombre,
          cliente.segundoNombre,
          cliente.apellido,
          cliente.segundoApellido,
          cliente.documento,
          cliente.telefono,
          cliente.mail,
          cliente.direccion,
        ].some((valor) => normalizarTexto(valor).includes(termino));
      })
      .sort((a, b) =>
        `${a.apellido} ${a.nombre}`.localeCompare(
          `${b.apellido} ${b.nombre}`,
          'es'
        )
      );
  }, [datos, busqueda]);

  const eliminar = (idCliente: number) => {
    Alert.alert(
      'Eliminar cliente',
      'Esta acción no se puede deshacer. ¿Querés continuar?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await eliminarCliente(idCliente);
              recargar();
            } catch (err) {
              Alert.alert(
                'No se pudo eliminar',
                err instanceof Error ? err.message : 'Intentá nuevamente.'
              );
            }
          },
        },
      ]
    );
  };

  return (
    <AdminModuleGuard modulo="clientes">
      <AdminScreen refreshing={refrescando} onRefresh={recargar}>
        <AdminHeader
          title="Clientes"
          subtitle="Personas registradas y sus datos de contacto."
          eyebrow="Gestión"
          onBack={() => router.back()}
          action={
            puedeCrear(rol, 'clientes') ? (
              <AdminButton
                label="+ Nuevo"
                compact
                onPress={() => router.push('/admin/clientes/nuevo')}
              />
            ) : undefined
          }
        />

        <AdminSearchBar
          value={busqueda}
          onChangeText={setBusqueda}
          placeholder="Buscar por nombre, documento o teléfono"
        />

        {cargando && !datos ? (
          <AdminLoading mensaje="Cargando clientes..." />
        ) : error && !datos ? (
          <AdminErrorState mensaje={error} onRetry={recargar} />
        ) : clientes.length === 0 ? (
          <AdminEmptyState
            icon="♙"
            title="No encontramos clientes"
            description={
              busqueda
                ? 'Probá con otro nombre, documento o teléfono.'
                : 'Todavía no hay clientes registrados.'
            }
            actionLabel={puedeCrear(rol, 'clientes') ? 'Crear cliente' : undefined}
            onAction={() => router.push('/admin/clientes/nuevo')}
          />
        ) : (
          clientes.map((cliente) => (
            <View key={cliente.idCliente} style={AdminStyles.listCard}>
              <View style={AdminStyles.listHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={AdminStyles.listTitle}>
                    {[cliente.nombre, cliente.segundoNombre, cliente.apellido, cliente.segundoApellido]
                      .filter(Boolean)
                      .join(' ')}
                  </Text>
                  <Text style={AdminStyles.listSubtitle}>
                    {cliente.documento
                      ? `Documento ${cliente.documento}`
                      : 'Sin documento registrado'}
                  </Text>
                </View>

                <View style={AdminStyles.countBadge}>
                  <Text style={AdminStyles.countBadgeText}>
                    {cliente.puntos} pts
                  </Text>
                </View>
              </View>

              <View style={AdminStyles.listRow}>
                <Text style={AdminStyles.listLabel}>Teléfono</Text>
                <Text style={AdminStyles.listValue}>{cliente.telefono}</Text>
              </View>

              {cliente.mail ? (
                <View style={AdminStyles.listRow}>
                  <Text style={AdminStyles.listLabel}>Correo</Text>
                  <Text style={AdminStyles.listValue}>{cliente.mail}</Text>
                </View>
              ) : null}

              {cliente.direccion ? (
                <View style={AdminStyles.listRow}>
                  <Text style={AdminStyles.listLabel}>Dirección</Text>
                  <Text style={AdminStyles.listValue}>{cliente.direccion}</Text>
                </View>
              ) : null}

              <View style={AdminStyles.listActions}>
                <Pressable
                  style={AdminStyles.listAction}
                  onPress={() => router.push(`/admin/clientes/${cliente.idCliente}`)}
                >
                  <Text style={AdminStyles.listActionText}>
                    {puedeEditar(rol, 'clientes') ? 'Editar' : 'Ver detalle'}
                  </Text>
                </Pressable>

                {puedeEliminar(rol, 'clientes') ? (
                  <Pressable
                    style={[
                      AdminStyles.listAction,
                      AdminStyles.listActionDanger,
                    ]}
                    onPress={() => eliminar(cliente.idCliente)}
                  >
                    <Text
                      style={[
                        AdminStyles.listActionText,
                        AdminStyles.listActionDangerText,
                      ]}
                    >
                      Eliminar
                    </Text>
                  </Pressable>
                ) : null}
              </View>
            </View>
          ))
        )}
      </AdminScreen>
    </AdminModuleGuard>
  );
}
