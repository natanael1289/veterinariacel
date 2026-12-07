import { useCallback, useMemo, useState } from 'react';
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
  eliminarConsulta,
  obtenerConsultas,
} from '../../../services/consultaService';
import { obtenerMascotas } from '../../../services/mascotaService';
import { obtenerTiposConsulta } from '../../../services/tipoConsultaService';
import { obtenerVeterinarios } from '../../../services/catalogoService';
import { AdminStyles } from '../../../styles';
import {
  formatearFecha,
  formatearMoneda,
  normalizarTexto,
  parseFecha,
} from '../../../utils/adminFormat';
import {
  puedeCrear,
  puedeEditar,
  puedeEliminar,
} from '../../../utils/adminPermissions';

type FiltroFecha = 'Todas' | 'Hoy' | 'Este mes';

export default function ConsultasAdmin() {
  const router = useRouter();
  const { rol } = useAdminSesion();

  const cargar = useCallback(async () => {
    const [consultas, mascotas, veterinarios, tipos] = await Promise.all([
      obtenerConsultas(),
      obtenerMascotas(),
      obtenerVeterinarios(),
      obtenerTiposConsulta(),
    ]);

    return { consultas, mascotas, veterinarios, tipos };
  }, []);

  const { datos, cargando, refrescando, error, recargar } =
    useAdminData(cargar);

  const [busqueda, setBusqueda] = useState('');
  const [filtroTipo, setFiltroTipo] = useState<number | null>(null);
  const [filtroFecha, setFiltroFecha] = useState<FiltroFecha>('Todas');

  const mascotasPorId = useMemo(
    () =>
      new Map(
        (datos?.mascotas ?? []).map((mascota) => [
          mascota.idMascota,
          mascota,
        ])
      ),
    [datos]
  );

  const veterinariosPorId = useMemo(
    () =>
      new Map(
        (datos?.veterinarios ?? []).map((veterinario) => [
          veterinario.idEmpleado,
          veterinario,
        ])
      ),
    [datos]
  );

  const tiposPorId = useMemo(
    () =>
      new Map(
        (datos?.tipos ?? []).map((tipo) => [tipo.idTipoConsulta, tipo])
      ),
    [datos]
  );

  const consultas = useMemo(() => {
    const termino = normalizarTexto(busqueda);
    const hoy = new Date();

    return (datos?.consultas ?? [])
      .filter((consulta) => {
        if (filtroTipo != null && consulta.idTipoConsulta !== filtroTipo) {
          return false;
        }

        if (filtroFecha !== 'Todas') {
          const fecha = parseFecha(consulta.fecha);

          if (!fecha) {
            return false;
          }

          if (
            fecha.getFullYear() !== hoy.getFullYear() ||
            fecha.getMonth() !== hoy.getMonth()
          ) {
            return false;
          }

          if (filtroFecha === 'Hoy' && fecha.getDate() !== hoy.getDate()) {
            return false;
          }
        }

        if (!termino) {
          return true;
        }

        const mascota = mascotasPorId.get(consulta.idMascota);
        const veterinario = veterinariosPorId.get(consulta.idVeterinario);
        const tipo = tiposPorId.get(consulta.idTipoConsulta);
        const nombreVeterinario = [
          veterinario?.nombreEmpleado,
          veterinario?.apellidoEmpleado,
        ]
          .filter(Boolean)
          .join(' ');

        return [
          consulta.motivo,
          consulta.diagnostico,
          consulta.tratamiento,
          consulta.observaciones,
          mascota?.nombre,
          mascota?.nombreCliente,
          nombreVeterinario,
          tipo?.nombre,
        ].some((valor) => normalizarTexto(valor).includes(termino));
      })
      .sort((a, b) => {
        const fechaA = parseFecha(a.fecha)?.getTime() ?? 0;
        const fechaB = parseFecha(b.fecha)?.getTime() ?? 0;

        return fechaB - fechaA || b.idConsulta - a.idConsulta;
      });
  }, [
    datos,
    busqueda,
    filtroTipo,
    filtroFecha,
    mascotasPorId,
    veterinariosPorId,
    tiposPorId,
  ]);

  const eliminar = (idConsulta: number) => {
    Alert.alert(
      'Eliminar consulta',
      'Las recetas asociadas podrían impedir la eliminación. ¿Continuar?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await eliminarConsulta(idConsulta);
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
    <AdminModuleGuard modulo="consultas">
      <AdminScreen refreshing={refrescando} onRefresh={recargar}>
        <AdminHeader
          title="Consultas"
          subtitle="Diagnósticos, tratamientos y precios."
          eyebrow="Atención veterinaria"
          onBack={() => router.back()}
          action={
            puedeCrear(rol, 'consultas') ? (
              <AdminButton
                label="+ Nueva"
                compact
                onPress={() => router.push('/admin/consultas/nuevo')}
              />
            ) : undefined
          }
        />

        <AdminSearchBar
          value={busqueda}
          onChangeText={setBusqueda}
          placeholder="Buscar por mascota, veterinario o diagnóstico"
        />

        <View style={AdminStyles.filterRow}>
          <Pressable
            style={[
              AdminStyles.filterChip,
              filtroTipo == null && AdminStyles.filterChipActive,
            ]}
            onPress={() => setFiltroTipo(null)}
          >
            <Text
              style={[
                AdminStyles.filterChipText,
                filtroTipo == null && AdminStyles.filterChipTextActive,
              ]}
            >
              Todos
            </Text>
          </Pressable>

          {(datos?.tipos ?? []).map((tipo) => {
            const activa = filtroTipo === tipo.idTipoConsulta;

            return (
              <Pressable
                key={tipo.idTipoConsulta}
                style={[
                  AdminStyles.filterChip,
                  activa && AdminStyles.filterChipActive,
                ]}
                onPress={() => setFiltroTipo(tipo.idTipoConsulta)}
              >
                <Text
                  style={[
                    AdminStyles.filterChipText,
                    activa && AdminStyles.filterChipTextActive,
                  ]}
                >
                  {tipo.nombre}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={AdminStyles.filterRow}>
          {(['Todas', 'Hoy', 'Este mes'] as const).map((opcion) => {
            const activa = filtroFecha === opcion;

            return (
              <Pressable
                key={opcion}
                style={[
                  AdminStyles.filterChip,
                  activa && AdminStyles.filterChipActive,
                ]}
                onPress={() => setFiltroFecha(opcion)}
              >
                <Text
                  style={[
                    AdminStyles.filterChipText,
                    activa && AdminStyles.filterChipTextActive,
                  ]}
                >
                  {opcion}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {cargando && !datos ? (
          <AdminLoading mensaje="Cargando consultas..." />
        ) : error && !datos ? (
          <AdminErrorState mensaje={error} onRetry={recargar} />
        ) : consultas.length === 0 ? (
          <AdminEmptyState
            icon="🩺"
            title="No encontramos consultas"
            description={
              busqueda || filtroTipo != null || filtroFecha !== 'Todas'
                ? 'Probá con otros filtros o términos de búsqueda.'
                : 'Todavía no hay consultas registradas.'
            }
            actionLabel={
              puedeCrear(rol, 'consultas') ? 'Registrar consulta' : undefined
            }
            onAction={() => router.push('/admin/consultas/nuevo')}
          />
        ) : (
          consultas.map((consulta) => {
            const mascota = mascotasPorId.get(consulta.idMascota);
            const veterinario = veterinariosPorId.get(consulta.idVeterinario);
            const tipo = tiposPorId.get(consulta.idTipoConsulta);
            const nombreVeterinario = [
              veterinario?.nombreEmpleado,
              veterinario?.apellidoEmpleado,
            ]
              .filter(Boolean)
              .join(' ');

            return (
              <View key={consulta.idConsulta} style={AdminStyles.listCard}>
                <View style={AdminStyles.listHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={AdminStyles.listTitle}>
                      {mascota?.nombre ?? `Consulta #${consulta.idConsulta}`}
                    </Text>
                    <Text style={AdminStyles.listSubtitle}>
                      {tipo?.nombre ?? 'Consulta'} ·{' '}
                      {formatearFecha(consulta.fecha)}
                    </Text>
                  </View>
                </View>

                <View style={AdminStyles.listRow}>
                  <Text style={AdminStyles.listLabel}>Motivo</Text>
                  <Text style={AdminStyles.listValue}>
                    {consulta.motivo || '—'}
                  </Text>
                </View>

                <View style={AdminStyles.listRow}>
                  <Text style={AdminStyles.listLabel}>Veterinario</Text>
                  <Text style={AdminStyles.listValue}>
                    {nombreVeterinario || '—'}
                  </Text>
                </View>

                <View style={AdminStyles.listRow}>
                  <Text style={AdminStyles.listLabel}>Diagnóstico</Text>
                  <Text style={AdminStyles.listValue}>
                    {consulta.diagnostico || '—'}
                  </Text>
                </View>

                <View style={AdminStyles.listRow}>
                  <Text style={AdminStyles.listLabel}>Precio</Text>
                  <Text style={AdminStyles.listValue}>
                    {formatearMoneda(consulta.precio)}
                  </Text>
                </View>

                <View style={AdminStyles.listActions}>
                  <Pressable
                    style={AdminStyles.listAction}
                    onPress={() =>
                      router.push(`/admin/consultas/${consulta.idConsulta}`)
                    }
                  >
                    <Text style={AdminStyles.listActionText}>
                      {puedeEditar(rol, 'consultas') ? 'Editar' : 'Ver detalle'}
                    </Text>
                  </Pressable>

                  {puedeEliminar(rol, 'consultas') ? (
                    <Pressable
                      style={[
                        AdminStyles.listAction,
                        AdminStyles.listActionDanger,
                      ]}
                      onPress={() => eliminar(consulta.idConsulta)}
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
            );
          })
        )}
      </AdminScreen>
    </AdminModuleGuard>
  );
}
