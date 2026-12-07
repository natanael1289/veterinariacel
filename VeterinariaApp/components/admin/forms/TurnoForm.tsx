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
import SelectorHora from '../../SelectorHora';
import { useAdminSesion } from '../AdminSesion';
import { useAdminData } from '../../../hooks/useAdminData';
import { obtenerMascotas } from '../../../services/mascotaService';
import {
  obtenerServicios,
  obtenerVeterinarios,
} from '../../../services/catalogoService';
import {
  actualizarTurnoAdmin,
  confirmarTurno,
  crearTurno,
  eliminarTurno,
  obtenerTurnoPorId,
} from '../../../services/turnoService';
import type {
  TurnoAdminCreate,
  TurnoAdminUpdate,
} from '../../../models/turno';
import { ESTADOS_TURNO, TIPOS_TURNO } from '../../../models/turno';
import { AdminStyles } from '../../../styles';
import {
  puedeCrear,
  puedeEditar,
  puedeEliminar,
  puedeVer,
} from '../../../utils/adminPermissions';
import { fechaParaInput } from '../../../utils/adminFormat';

interface Props {
  id?: number;
}

type TipoTurno = 'Consulta' | 'Servicio';

export default function TurnoForm({ id }: Props) {
  const router = useRouter();
  const { rol } = useAdminSesion();
  const editando = id != null;
  const puedeEditarTurno = puedeEditar(rol, 'turnos');
  const soloLectura = editando && !puedeEditarTurno;
  const autorizado = editando
    ? puedeVer(rol, 'turnos')
    : puedeCrear(rol, 'turnos');

  const cargar = useCallback(async () => {
    const [turno, mascotas, veterinarios, servicios] = await Promise.all([
      editando && id != null
        ? obtenerTurnoPorId(id)
        : Promise.resolve(null),
      obtenerMascotas(),
      obtenerVeterinarios(),
      obtenerServicios(),
    ]);

    return { turno, mascotas, veterinarios, servicios };
  }, [editando, id]);

  const { datos, cargando, error, recargar } = useAdminData(cargar);

  const [idMascota, setIdMascota] = useState<number | null>(null);
  const [tipo, setTipo] = useState<TipoTurno>('Consulta');
  const [idVeterinario, setIdVeterinario] = useState<number | null>(null);
  const [idServicio, setIdServicio] = useState<number | null>(null);
  const [fecha, setFecha] = useState('');
  const [hora, setHora] = useState('');
  const [motivo, setMotivo] = useState('');
  const [estado, setEstado] = useState<string>('Pendiente');
  const [guardando, setGuardando] = useState(false);
  const [confirmando, setConfirmando] = useState(false);
  const [errores, setErrores] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!datos) {
      return;
    }

    const turno = datos.turno;

    if (turno) {
      setIdMascota(turno.idMascota ?? null);
      setTipo(turno.tipoTurno === 'Servicio' ? 'Servicio' : 'Consulta');
      setIdVeterinario(turno.idVeterinario ?? null);
      setIdServicio(turno.idServicio ?? null);
      setFecha(fechaParaInput(turno.fecha));
      setHora(turno.hora?.slice(0, 5) ?? '');
      setMotivo(turno.motivo ?? '');
      setEstado(turno.estado || 'Pendiente');
      return;
    }

    setIdMascota((actual) => actual ?? datos.mascotas[0]?.idMascota ?? null);
    setIdVeterinario(
      (actual) => actual ?? datos.veterinarios[0]?.idEmpleado ?? null
    );
    setIdServicio(
      (actual) => actual ?? datos.servicios[0]?.idServicio ?? null
    );
  }, [datos]);

  const opcionesMascota = (datos?.mascotas ?? []).map((mascota) => ({
    id: mascota.idMascota,
    etiqueta: mascota.nombre,
    descripcion:
      [mascota.especie, mascota.nombreCliente].filter(Boolean).join(' · ') ||
      null,
  }));

  const opcionesVeterinario = (datos?.veterinarios ?? []).map(
    (veterinario) => ({
      id: veterinario.idEmpleado,
      etiqueta:
        [veterinario.nombreEmpleado, veterinario.apellidoEmpleado]
          .filter(Boolean)
          .join(' ') || 'Veterinario',
      descripcion: veterinario.especialidad || null,
    })
  );

  const opcionesServicio = (datos?.servicios ?? []).map((servicio) => ({
    id: servicio.idServicio,
    etiqueta: servicio.nombre,
    descripcion: `$ ${servicio.precio.toFixed(2)}`,
  }));

  const opcionesEstado = ESTADOS_TURNO.map((opcion) => ({
    id: opcion,
    etiqueta: opcion,
  }));

  const cambiarTipo = (nuevoTipo: TipoTurno) => {
    if (soloLectura) {
      return;
    }

    setTipo(nuevoTipo);

    if (nuevoTipo === 'Consulta') {
      setIdServicio(null);
      setIdVeterinario(
        (actual) => actual ?? datos?.veterinarios[0]?.idEmpleado ?? null
      );
    } else {
      setIdVeterinario(null);
      setIdServicio(
        (actual) => actual ?? datos?.servicios[0]?.idServicio ?? null
      );
    }
  };

  const guardar = async () => {
    const nuevos: Record<string, string> = {};

    if (!idMascota) {
      nuevos.idMascota = 'Seleccioná una mascota.';
    }

    if (!fecha) {
      nuevos.fecha = 'Seleccioná la fecha.';
    }

    if (!hora) {
      nuevos.hora = 'Seleccioná la hora.';
    }

    if (tipo === 'Consulta' && !idVeterinario) {
      nuevos.idVeterinario = 'Seleccioná un veterinario.';
    }

    if (tipo === 'Servicio' && !idServicio) {
      nuevos.idServicio = 'Seleccioná un servicio.';
    }

    if (!editando && fecha && hora) {
      const seleccion = new Date(`${fecha}T${hora}:00`);

      if (seleccion.getTime() <= Date.now()) {
        nuevos.hora = 'Elegí una fecha y hora futuras.';
      }
    }

    setErrores(nuevos);

    if (
      Object.keys(nuevos).length > 0 ||
      !idMascota ||
      !fecha ||
      !hora
    ) {
      return;
    }

    const payload: TurnoAdminCreate = {
      fecha,
      hora: `${hora}:00`,
      estado,
      tipoTurno: tipo,
      motivo: motivo.trim() || null,
      idMascota,
      idServicio: tipo === 'Servicio' ? idServicio : null,
      idVeterinario: tipo === 'Consulta' ? idVeterinario : null,
    };

    try {
      setGuardando(true);

      if (editando && id != null) {
        await actualizarTurnoAdmin(id, payload as TurnoAdminUpdate);
      } else {
        await crearTurno(payload);
      }

      Alert.alert(
        editando ? 'Turno actualizado' : 'Turno creado',
        'Los datos se guardaron correctamente.',
        [{ text: 'Aceptar', onPress: () => router.back() }]
      );
    } catch (err) {
      Alert.alert(
        'No se pudo guardar',
        err instanceof Error ? err.message : 'Intentá nuevamente.'
      );
    } finally {
      setGuardando(false);
    }
  };

  const confirmar = async () => {
    if (!editando || id == null) {
      return;
    }

    try {
      setConfirmando(true);
      await confirmarTurno(id);
      setEstado('Confirmado');
      Alert.alert('Turno confirmado', 'El turno ahora figura como confirmado.');
    } catch (err) {
      Alert.alert(
        'No se pudo confirmar',
        err instanceof Error ? err.message : 'Intentá nuevamente.'
      );
    } finally {
      setConfirmando(false);
    }
  };

  const eliminar = () => {
    if (!editando || id == null) {
      return;
    }

    Alert.alert(
      'Eliminar turno',
      'Esta acción no se puede deshacer. ¿Querés continuar?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await eliminarTurno(id);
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

  if (!autorizado) {
    return (
      <AdminScreen>
        <AdminHeader
          title="Turnos"
          eyebrow="Operación diaria"
          onBack={() => router.back()}
        />
        <AdminErrorState mensaje="Tu rol no tiene permisos para gestionar turnos." />
      </AdminScreen>
    );
  }

  if (cargando) {
    return (
      <AdminScreen>
        <AdminHeader
          title={editando ? 'Detalle del turno' : 'Nuevo turno'}
          eyebrow="Operación diaria"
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
          title={editando ? 'Detalle del turno' : 'Nuevo turno'}
          eyebrow="Operación diaria"
          onBack={() => router.back()}
        />
        <AdminErrorState mensaje={error} onRetry={recargar} />
      </AdminScreen>
    );
  }

  const ahora = new Date();
  const fechaMaxima = new Date();
  fechaMaxima.setDate(fechaMaxima.getDate() + 90);
  fechaMaxima.setHours(23, 59, 59, 999);

  return (
    <AdminScreen>
      <AdminHeader
        title={editando ? 'Detalle del turno' : 'Nuevo turno'}
        subtitle={
          soloLectura
            ? 'Consultá la información del turno.'
            : 'Agendá la atención y definí el estado.'
        }
        eyebrow="Operación diaria"
        onBack={() => router.back()}
      />

      {soloLectura ? (
        <View style={AdminStyles.infoNote}>
          <Text style={AdminStyles.infoNoteText}>
            Tu rol puede consultar los turnos, pero no modificarlos.
          </Text>
        </View>
      ) : null}

      <View style={AdminStyles.formCard}>
        <AdminSelect
          label="Mascota *"
          placeholder="Seleccioná la mascota"
          value={idMascota}
          options={opcionesMascota}
          onChange={setIdMascota}
          searchable
          disabled={soloLectura || guardando}
          error={errores.idMascota}
          emptyMessage="No hay mascotas registradas."
        />

        <View style={AdminStyles.fieldGroup}>
          <Text style={AdminStyles.label}>Tipo de turno *</Text>
          <View style={AdminStyles.segmented}>
            {TIPOS_TURNO.map((opcion) => {
              const activa = tipo === opcion;

              return (
                <View
                  key={opcion}
                  style={[
                    AdminStyles.segment,
                    activa && AdminStyles.segmentActive,
                    (soloLectura || guardando) && { opacity: 0.7 },
                  ]}
                >
                  <Text
                    style={[
                      AdminStyles.segmentText,
                      activa && AdminStyles.segmentTextActive,
                    ]}
                    onPress={() => cambiarTipo(opcion)}
                  >
                    {opcion}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>

        {tipo === 'Consulta' ? (
          <AdminSelect
            label="Veterinario *"
            placeholder="Seleccioná un veterinario"
            value={idVeterinario}
            options={opcionesVeterinario}
            onChange={setIdVeterinario}
            searchable
            disabled={soloLectura || guardando}
            error={errores.idVeterinario}
            emptyMessage="No hay veterinarios cargados."
          />
        ) : (
          <AdminSelect
            label="Servicio *"
            placeholder="Seleccioná un servicio"
            value={idServicio}
            options={opcionesServicio}
            onChange={setIdServicio}
            searchable
            disabled={soloLectura || guardando}
            error={errores.idServicio}
            emptyMessage="No hay servicios cargados."
          />
        )}

        <View style={AdminStyles.fieldGroup}>
          <Text style={AdminStyles.label}>Fecha *</Text>
          <View pointerEvents={soloLectura || guardando ? 'none' : 'auto'}>
            <SelectorFecha
              value={fecha}
              onChange={setFecha}
              maximumDate={fechaMaxima}
              placeholder="Seleccioná la fecha"
            />
          </View>
          {errores.fecha ? (
            <Text style={AdminStyles.fieldError}>{errores.fecha}</Text>
          ) : null}
        </View>

        <View style={AdminStyles.fieldGroup}>
          <Text style={AdminStyles.label}>Hora *</Text>
          <View pointerEvents={soloLectura || guardando ? 'none' : 'auto'}>
            <SelectorHora
              value={hora}
              onChange={setHora}
              placeholder="Seleccioná la hora"
            />
          </View>
          {errores.hora ? (
            <Text style={AdminStyles.fieldError}>{errores.hora}</Text>
          ) : null}
        </View>

        <AdminSelect
          label="Estado *"
          placeholder="Seleccioná un estado"
          value={estado}
          options={opcionesEstado}
          onChange={setEstado}
          disabled={soloLectura || guardando}
        />

        <AdminField
          label="Motivo"
          value={motivo}
          onChangeText={setMotivo}
          placeholder="Motivo de la consulta o servicio"
          multiline
          editable={!soloLectura && !guardando}
        />

        {soloLectura ? null : (
          <>
            <AdminButton
              label={editando ? 'Guardar cambios' : 'Crear turno'}
              onPress={guardar}
              loading={guardando}
            />

            {editando ? (
              <AdminButton
                label="Confirmar turno"
                variant="secondary"
                onPress={confirmar}
                loading={confirmando}
                disabled={
                  guardando ||
                  estado.trim().toLowerCase() === 'confirmado' ||
                  estado.trim().toLowerCase() === 'cancelado'
                }
                style={{ marginTop: 10 }}
              />
            ) : null}

            {editando && puedeEliminar(rol, 'turnos') ? (
              <AdminButton
                label="Eliminar turno"
                variant="danger"
                onPress={eliminar}
                disabled={guardando || confirmando}
                style={{ marginTop: 10 }}
              />
            ) : null}
          </>
        )}
      </View>

      <Text style={AdminStyles.helpText}>
        Fecha actual: {ahora.toLocaleDateString('es-UY')}
      </Text>
    </AdminScreen>
  );
}
