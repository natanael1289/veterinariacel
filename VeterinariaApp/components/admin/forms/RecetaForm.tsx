/* eslint-disable react-hooks/set-state-in-effect -- el formulario se hidrata con los datos del servidor */
import { useCallback, useEffect, useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import AdminButton from '../AdminButton';
import AdminErrorState from '../AdminErrorState';
import AdminField from '../AdminField';
import AdminHeader from '../AdminHeader';
import AdminLoading from '../AdminLoading';
import AdminScreen from '../AdminScreen';
import AdminSelect from '../AdminSelect';
import SelectorFecha from '../../SelectorFecha';
import { useAdminSesion } from '../AdminSesion';
import { useAdminData } from '../../../hooks/useAdminData';
import { obtenerConsultas } from '../../../services/consultaService';
import { obtenerMascotas } from '../../../services/mascotaService';
import {
  actualizarReceta,
  crearReceta,
  eliminarReceta,
  obtenerRecetaPorId,
  obtenerRecetas,
} from '../../../services/recetaService';
import {
  eliminarDetalleReceta,
  obtenerDetallesReceta,
} from '../../../services/detalleRecetaService';
import type { DetalleReceta } from '../../../models/detalleReceta';
import type { RecetaCreate } from '../../../models/receta';
import { AdminStyles } from '../../../styles';
import {
  fechaISO,
  fechaParaInput,
  formatearFecha,
} from '../../../utils/adminFormat';
import {
  puedeCrear,
  puedeEditar,
  puedeEliminar,
  puedeVer,
} from '../../../utils/adminPermissions';

interface Props {
  id?: number;
}

export default function RecetaForm({ id }: Props) {
  const router = useRouter();
  const { rol } = useAdminSesion();
  const editando = id != null;
  const puedeEditarReceta = puedeEditar(rol, 'recetas');
  const soloLectura = editando && !puedeEditarReceta;
  const autorizado = editando
    ? puedeVer(rol, 'recetas')
    : puedeCrear(rol, 'recetas');

  const cargar = useCallback(async () => {
    const [receta, consultas, recetas, mascotas, detalles] = await Promise.all([
      editando && id != null
        ? obtenerRecetaPorId(id)
        : Promise.resolve(null),
      obtenerConsultas(),
      obtenerRecetas(),
      obtenerMascotas(),
      editando && id != null
        ? obtenerDetallesReceta()
        : Promise.resolve<DetalleReceta[]>([]),
    ]);

    return {
      receta,
      consultas,
      recetas,
      mascotas,
      detalles:
        id != null
          ? detalles.filter((detalle) => detalle.idReceta === id)
          : [],
    };
  }, [editando, id]);

  const { datos, cargando, error, recargar } = useAdminData(cargar);

  const [idConsulta, setIdConsulta] = useState<number | null>(null);
  const [fecha, setFecha] = useState('');
  const [indicaciones, setIndicaciones] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [errores, setErrores] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!datos) {
      return;
    }

    if (datos.receta) {
      setIdConsulta(datos.receta.idConsulta);
      setFecha(fechaParaInput(datos.receta.fecha));
      setIndicaciones(datos.receta.indicaciones ?? '');
      return;
    }

    const idsConReceta = new Set(
      datos.recetas
        .filter((receta) => receta.idReceta !== id)
        .map((receta) => receta.idConsulta)
    );
    const disponibles = datos.consultas.filter(
      (consulta) => !idsConReceta.has(consulta.idConsulta)
    );

    setIdConsulta((actual) => actual ?? disponibles[0]?.idConsulta ?? null);
    setFecha((actual) => actual || fechaISO(new Date()));
  }, [datos, id]);

  const idsConReceta = new Set(
    (datos?.recetas ?? [])
      .filter((receta) => receta.idReceta !== id)
      .map((receta) => receta.idConsulta)
  );

  const consultasDisponibles = (datos?.consultas ?? []).filter(
    (consulta) => !idsConReceta.has(consulta.idConsulta)
  );

  const mascotasPorId = new Map(
    (datos?.mascotas ?? []).map((mascota) => [mascota.idMascota, mascota])
  );

  const opcionesConsulta = consultasDisponibles.map((consulta) => {
    const mascota = mascotasPorId.get(consulta.idMascota);

    return {
      id: consulta.idConsulta,
      etiqueta: `${mascota?.nombre ?? 'Mascota'} · ${formatearFecha(
        consulta.fecha
      )}`,
      descripcion: consulta.motivo || `Consulta #${consulta.idConsulta}`,
    };
  });

  const seleccionarConsulta = (valor: number) => {
    setIdConsulta(valor);

    const consulta = datos?.consultas.find(
      (item) => item.idConsulta === valor
    );

    if (consulta) {
      setFecha(fechaParaInput(consulta.fecha));
    }
  };

  const guardar = async () => {
    const nuevos: Record<string, string> = {};

    if (!idConsulta) {
      nuevos.idConsulta = 'Seleccioná la consulta.';
    }

    if (!fecha) {
      nuevos.fecha = 'Seleccioná la fecha de la receta.';
    }

    setErrores(nuevos);

    if (Object.keys(nuevos).length > 0 || !idConsulta) {
      return;
    }

    const payload: RecetaCreate = {
      fecha,
      indicaciones: indicaciones.trim() || null,
      idConsulta,
    };

    try {
      setGuardando(true);

      if (editando && id != null) {
        await actualizarReceta(id, payload);

        Alert.alert(
          'Receta actualizada',
          'Los datos se guardaron correctamente.',
          [{ text: 'Aceptar', onPress: () => router.back() }]
        );
        return;
      }

      const creada = await crearReceta(payload);

      Alert.alert('Receta creada', 'Podés agregar los medicamentos ahora.', [
        {
          text: 'Agregar medicamentos',
          onPress: () => router.replace(`/admin/recetas/${creada.idReceta}`),
        },
        {
          text: 'Volver',
          style: 'cancel',
          onPress: () => router.back(),
        },
      ]);
    } catch (err) {
      Alert.alert(
        'No se pudo guardar',
        err instanceof Error ? err.message : 'Intentá nuevamente.'
      );
    } finally {
      setGuardando(false);
    }
  };

  const eliminar = () => {
    if (!editando || id == null) {
      return;
    }

    Alert.alert(
      'Eliminar receta',
      'Si tiene medicamentos asociados, primero deberás eliminarlos. ¿Continuar?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await eliminarReceta(id);
              router.back();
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

  const eliminarMedicamento = (detalle: DetalleReceta) => {
    Alert.alert(
      'Eliminar medicamento',
      `¿Querés quitar ${detalle.nombreProducto} de la receta?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await eliminarDetalleReceta(detalle.idDetalleReceta);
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

  if (!autorizado) {
    return (
      <AdminScreen>
        <AdminHeader
          title="Recetas"
          eyebrow="Atención veterinaria"
          onBack={() => router.back()}
        />
        <AdminErrorState mensaje="Tu rol no tiene permisos para registrar recetas." />
      </AdminScreen>
    );
  }

  if (cargando) {
    return (
      <AdminScreen>
        <AdminHeader
          title={editando ? 'Editar receta' : 'Nueva receta'}
          eyebrow="Atención veterinaria"
          onBack={() => router.back()}
        />
        <AdminLoading />
      </AdminScreen>
    );
  }

  if (error) {
    return (
      <AdminScreen>
        <AdminHeader
          title={editando ? 'Editar receta' : 'Nueva receta'}
          eyebrow="Atención veterinaria"
          onBack={() => router.back()}
        />
        <AdminErrorState mensaje={error} onRetry={recargar} />
      </AdminScreen>
    );
  }

  const hoy = new Date();
  hoy.setHours(23, 59, 59, 999);

  return (
    <AdminScreen>
      <AdminHeader
        title={editando ? 'Editar receta' : 'Nueva receta'}
        subtitle={
          soloLectura
            ? 'Consultá la receta y sus medicamentos.'
            : 'Asociá la receta a una consulta y agregá los medicamentos.'
        }
        eyebrow="Atención veterinaria"
        onBack={() => router.back()}
      />

      {soloLectura ? (
        <View style={AdminStyles.infoNote}>
          <Text style={AdminStyles.infoNoteText}>
            Tu rol puede consultar recetas, pero no modificarlas ni agregar
            medicamentos.
          </Text>
        </View>
      ) : null}

      {!editando && consultasDisponibles.length === 0 ? (
        <View style={AdminStyles.infoNote}>
          <Text style={AdminStyles.infoNoteText}>
            No hay consultas disponibles para recetar. Todas las consultas ya
            tienen una receta o todavía no hay consultas registradas.
          </Text>
        </View>
      ) : null}

      <View style={AdminStyles.formCard}>
        <AdminSelect
          label="Consulta *"
          placeholder="Seleccioná la consulta"
          value={idConsulta}
          options={opcionesConsulta}
          onChange={seleccionarConsulta}
          searchable
          disabled={soloLectura || guardando || consultasDisponibles.length === 0}
          error={errores.idConsulta}
          emptyMessage="No hay consultas disponibles."
        />

        <View style={AdminStyles.fieldGroup}>
          <Text style={AdminStyles.label}>Fecha *</Text>
          <View pointerEvents={soloLectura || guardando ? 'none' : 'auto'}>
            <SelectorFecha
              value={fecha}
              onChange={setFecha}
              maximumDate={hoy}
              placeholder="Seleccioná la fecha"
            />
          </View>
          {errores.fecha ? (
            <Text style={AdminStyles.fieldError}>{errores.fecha}</Text>
          ) : null}
        </View>

        <AdminField
          label="Indicaciones"
          value={indicaciones}
          onChangeText={setIndicaciones}
          placeholder="Indicaciones generales de la receta"
          multiline
          editable={!soloLectura && !guardando}
        />

        {soloLectura ? null : (
          <>
            <AdminButton
              label={editando ? 'Guardar cambios' : 'Crear receta'}
              onPress={guardar}
              loading={guardando}
            />

            {editando && puedeEliminar(rol, 'recetas') ? (
              <AdminButton
                label="Eliminar receta"
                variant="danger"
                onPress={eliminar}
                disabled={guardando}
                style={{ marginTop: 10 }}
              />
            ) : null}
          </>
        )}
      </View>

      {editando && id != null ? (
        <View style={AdminStyles.card}>
          <View style={AdminStyles.rowBetween}>
            <Text style={AdminStyles.sectionTitle}>Medicamentos</Text>

            {puedeEditarReceta ? (
              <AdminButton
                label="+ Agregar"
                compact
                onPress={() =>
                  router.push(`/admin/recetas/${id}/detalles/nuevo`)
                }
              />
            ) : null}
          </View>

          {(datos?.detalles ?? []).length === 0 ? (
            <Text style={AdminStyles.emptyDescription}>
              Esta receta todavía no tiene medicamentos.
            </Text>
          ) : (
            (datos?.detalles ?? []).map((detalle) => (
              <View key={detalle.idDetalleReceta} style={AdminStyles.listCard}>
                <View style={AdminStyles.listHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={AdminStyles.listTitle}>
                      {detalle.nombreProducto}
                    </Text>
                    <Text style={AdminStyles.listSubtitle}>
                      Cantidad: {detalle.cantidad}
                    </Text>
                  </View>
                </View>

                <View style={AdminStyles.listRow}>
                  <Text style={AdminStyles.listLabel}>Dosis</Text>
                  <Text style={AdminStyles.listValue}>
                    {detalle.dosis || '—'}
                  </Text>
                </View>

                <View style={AdminStyles.listRow}>
                  <Text style={AdminStyles.listLabel}>Frecuencia</Text>
                  <Text style={AdminStyles.listValue}>
                    {detalle.frecuencia || '—'}
                  </Text>
                </View>

                <View style={AdminStyles.listRow}>
                  <Text style={AdminStyles.listLabel}>Duración</Text>
                  <Text style={AdminStyles.listValue}>
                    {detalle.duracion || '—'}
                  </Text>
                </View>

                {puedeEditarReceta ? (
                  <View style={AdminStyles.listActions}>
                    <AdminButton
                      label="Editar"
                      variant="secondary"
                      compact
                      onPress={() =>
                        router.push(
                          `/admin/recetas/${id}/detalles/${detalle.idDetalleReceta}`
                        )
                      }
                    />

                    {puedeEliminar(rol, 'recetas') ? (
                      <AdminButton
                        label="Eliminar"
                        variant="danger"
                        compact
                        onPress={() => eliminarMedicamento(detalle)}
                      />
                    ) : null}
                  </View>
                ) : null}
              </View>
            ))
          )}
        </View>
      ) : null}
    </AdminScreen>
  );
}
