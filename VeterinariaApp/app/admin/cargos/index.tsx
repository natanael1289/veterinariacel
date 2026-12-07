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
import { obtenerCargos } from '../../../services/cargoService';
import { AdminStyles } from '../../../styles';
import { normalizarTexto } from '../../../utils/adminFormat';
import {
  puedeCrear,
  puedeEditar,
} from '../../../utils/adminPermissions';
import { esCargoBase } from '../../../models/cargo';

type FiltroEstado = 'todos' | 'activos' | 'inactivos';

const FILTROS: { id: FiltroEstado; etiqueta: string }[] = [
  { id: 'todos', etiqueta: 'Todos' },
  { id: 'activos', etiqueta: 'Activos' },
  { id: 'inactivos', etiqueta: 'Inactivos' },
];

export default function CargosAdmin() {
  const router = useRouter();
  const { rol } = useAdminSesion();
  const { datos, cargando, refrescando, error, recargar } =
    useAdminData(obtenerCargos);

  const [busqueda, setBusqueda] = useState('');
  const [filtro, setFiltro] = useState<FiltroEstado>('todos');

  const cargos = useMemo(() => {
    const termino = normalizarTexto(busqueda);

    return (datos ?? [])
      .filter((cargo) => {
        if (filtro === 'activos' && !cargo.activo) {
          return false;
        }

        if (filtro === 'inactivos' && cargo.activo) {
          return false;
        }

        if (!termino) {
          return true;
        }

        return [cargo.nombre, cargo.descripcion].some((valor) =>
          normalizarTexto(valor).includes(termino)
        );
      })
      .sort((a, b) => {
        if (a.activo !== b.activo) {
          return a.activo ? -1 : 1;
        }

        return a.nombre.localeCompare(b.nombre);
      });
  }, [datos, busqueda, filtro]);

  const totalCargos = datos?.length ?? 0;
  const totalActivos = (datos ?? []).filter((cargo) => cargo.activo).length;
  const totalInactivos = totalCargos - totalActivos;
  const totalEmpleados = (datos ?? []).reduce(
    (total, cargo) => total + cargo.cantidadEmpleados,
    0
  );

  return (
    <AdminModuleGuard modulo="cargos">
      <AdminScreen refreshing={refrescando} onRefresh={recargar}>
        <AdminHeader
          title="Cargos laborales"
          subtitle="Puestos y funciones del equipo, sin modificar sus permisos de acceso."
          eyebrow="Personal"
          onBack={() => router.back()}
          action={
            puedeCrear(rol, 'cargos') ? (
              <AdminButton
                label="+ Nuevo"
                compact
                onPress={() => router.push('/admin/cargos/nuevo' as never)}
              />
            ) : undefined
          }
        />

        <View style={AdminStyles.statGrid}>
          <AdminStatCard
            icon="🗂️"
            label="Total"
            value={String(totalCargos)}
            hint="Cargos registrados"
          />
          <AdminStatCard
            icon="✓"
            label="Activos"
            value={String(totalActivos)}
            hint="Disponibles para altas"
          />
          <AdminStatCard
            icon="○"
            label="Inactivos"
            value={String(totalInactivos)}
            hint="Fuera de circulación"
          />
          <AdminStatCard
            icon="👥"
            label="Asociados"
            value={String(totalEmpleados)}
            hint="Empleados con cargo"
          />
        </View>

        <AdminSearchBar
          value={busqueda}
          onChangeText={setBusqueda}
          placeholder="Buscar por nombre o descripción"
        />

        <View style={[AdminStyles.filterRow, { marginBottom: 14 }]}>
          {FILTROS.map((item) => (
            <Pressable
              key={item.id}
              style={[
                AdminStyles.filterChip,
                filtro === item.id && AdminStyles.filterChipActive,
              ]}
              onPress={() => setFiltro(item.id)}
            >
              <Text
                style={[
                  AdminStyles.filterChipText,
                  filtro === item.id && AdminStyles.filterChipTextActive,
                ]}
              >
                {item.etiqueta}
              </Text>
            </Pressable>
          ))}
        </View>

        {cargando && !datos ? (
          <AdminLoading mensaje="Cargando cargos..." />
        ) : error && !datos ? (
          <AdminErrorState mensaje={error} onRetry={recargar} />
        ) : cargos.length === 0 ? (
          <AdminEmptyState
            icon="🗂️"
            title="No encontramos cargos"
            description={
              busqueda || filtro !== 'todos'
                ? 'Probá con otro término o cambiá el filtro.'
                : 'Todavía no hay cargos registrados.'
            }
            actionLabel={
              puedeCrear(rol, 'cargos') ? 'Crear cargo' : undefined
            }
            onAction={() => router.push('/admin/cargos/nuevo' as never)}
          />
        ) : (
          cargos.map((cargo) => (
            <View key={cargo.idCargo} style={AdminStyles.listCard}>
              <View style={AdminStyles.listHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={AdminStyles.listTitle}>{cargo.nombre}</Text>
                  <Text style={AdminStyles.listSubtitle}>
                    {cargo.descripcion || 'Sin descripción'}
                  </Text>
                </View>

                <AdminBadge
                  label={cargo.activo ? 'Activo' : 'Inactivo'}
                  tone={cargo.activo ? 'success' : 'neutral'}
                />
              </View>

              <View style={AdminStyles.listRow}>
                <Text style={AdminStyles.listLabel}>Empleados asociados</Text>
                <Text style={AdminStyles.listValue}>
                  {cargo.cantidadEmpleados}
                </Text>
              </View>

              <View style={AdminStyles.listRow}>
                <Text style={AdminStyles.listLabel}>Tipo</Text>
                <Text style={AdminStyles.listValue}>
                  {esCargoBase(cargo.nombre) ? 'Cargo base' : 'Personalizado'}
                </Text>
              </View>

              {puedeEditar(rol, 'cargos') ? (
                <View style={AdminStyles.listActions}>
                  <Pressable
                    style={AdminStyles.listAction}
                    onPress={() =>
                      router.push(`/admin/cargos/${cargo.idCargo}` as never)
                    }
                  >
                    <Text style={AdminStyles.listActionText}>Editar</Text>
                  </Pressable>
                </View>
              ) : null}
            </View>
          ))
        )}
      </AdminScreen>
    </AdminModuleGuard>
  );
}
