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
import { obtenerMascotas } from '../../../services/mascotaService';
import { obtenerVeterinarios } from '../../../services/catalogoService';
import { obtenerTiposConsulta } from '../../../services/tipoConsultaService';
import { obtenerTurnos } from '../../../services/turnoService';
import {
  actualizarConsulta,
  crearConsulta,
  eliminarConsulta,
  obtenerConsultaPorId,
} from '../../../services/consultaService';
import type { ConsultaCreate } from '../../../models/consulta';
import { AdminStyles } from '../../../styles';
import {
  fechaISO,
  fechaParaInput,
  formatearFecha,
  formatearHora,
  parseNumero,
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

export default function ConsultaForm({ id }: Props) {
  const router = useRouter();
  const { rol, usuario } = useAdminSesion();
  const editando = id != null;
  const puedeEditarConsulta = puedeEditar(rol, 'consultas');
  const soloLectura = editando && !puedeEditarConsulta;
  const autorizado = editando
    ? puedeVer(rol, 'consultas')
    : puedeCrear(rol, 'consultas');

  const cargar = useCallback(async () => {
    const [consulta, mascotas, veterinarios, tipos, turnos] = await Promise.all([
      editando && id != null
        ? obtenerConsultaPorId(id)
        : Promise.resolve(null),
      obtenerMascotas(),
      obtenerVeterinarios(),
      obtenerTiposConsulta(),
      obtenerTurnos(),
    ]);

    return { consulta, mascotas, veterinarios, tipos, turnos };
  }, [editando, id]);

  const { datos, cargando, error, recargar } = useAdminData(cargar);

  const [idMascota, setIdMascota] = useState<number | null>(null);
  const [idVeterinario, setIdVeterinario] = useState<number | null>(null);
  const [idTipoConsulta, setIdTipoConsulta] = useState<number | null>(null);
  const [idTurno, setIdTurno] = useState(0);
  const [fecha, setFecha] = useState('');
  const [precio, setPrecio] = useState('');
  const [motivo, setMotivo] = useState('');
  const [diagnostico, setDiagnostico] = useState('');
  const [tratamiento, setTratamiento] = useState('');
  const [observaciones, setObservaciones] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [errores, setErrores] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!datos) {
      return;
    }

    const consulta = datos.consulta;

    if (consulta) {
      setIdMascota(consulta.idMascota);
      setIdVeterinario(consulta.idVeterinario);
      setIdTipoConsulta(consulta.idTipoConsulta);
      setIdTurno(consulta.idTurno ?? 0);
      setFecha(fechaParaInput(consulta.fecha));
      setPrecio(String(consulta.precio));
      setMotivo(consulta.motivo ?? '');
      setDiagnostico(consulta.diagnostico ?? '');
      setTratamiento(consulta.tratamiento ?? '');
      setObservaciones(consulta.observaciones ?? '');
      return;
    }

    setIdMascota((actual) => actual ?? datos.mascotas[0]?.idMascota ?? null);

    const propioVeterinario =
      rol === 'Veterinario' ? usuario?.idEmpleado ?? null : null;

    setIdVeterinario(
      (actual) =>
        actual ??
        (rol === 'Veterinario'
          ? propioVeterinario
          : datos.veterinarios[0]?.idEmpleado ?? null)
    );
    setIdTipoConsulta(
      (actual) => actual ?? datos.tipos[0]?.idTipoConsulta ?? null
    );
    setFecha((actual) => actual || fechaISO(new Date()));
    setPrecio((actual) => {
      if (actual) {
        return actual;
      }

      const tipo = datos.tipos[0];

      return tipo ? String(tipo.precio) : '';
    });
  }, [datos, rol, usuario]);

  const opcionesMascota = (datos?.mascotas ?? []).map((mascota) => ({
    id: mascota.idMascota,
    etiqueta: mascota.nombre,
    descripcion:
      [mascota.especie, mascota.nombreCliente].filter(Boolean).join(' · ') ||
      null,
  }));

  const opcionesVeterinario = (datos?.veterinarios ?? []).map((veterinario) => ({
    id: veterinario.idEmpleado,
    etiqueta:
      [veterinario.nombreEmpleado, veterinario.apellidoEmpleado]
        .filter(Boolean)
        .join(' ') || `Veterinario #${veterinario.idEmpleado}`,
    descripcion: veterinario.especialidad,
  }));

  const opcionesTipo = (datos?.tipos ?? []).map((tipo) => ({
    id: tipo.idTipoConsulta,
    etiqueta: tipo.nombre,
    descripcion: `$ ${tipo.precio.toLocaleString('es-UY')}`,
  }));

  const turnosDeMascota = (datos?.turnos ?? []).filter(
    (turno) => idMascota == null || turno.idMascota === idMascota
  );

  const opcionesTurno = [
    {
      id: 0,
      etiqueta: 'Sin turno asociado',
      descripcion: 'La consulta queda registrada sin vincularse a la agenda.',
    },
    ...turnosDeMascota.map((turno) => ({
      id: turno.idTurno,
      etiqueta: `${formatearFecha(turno.fecha)} · ${formatearHora(turno.hora)}`,
      descripcion:
        [turno.nombreMascota, turno.tipoTurno, turno.estado]
          .filter(Boolean)
          .join(' · ') || null,
    })),
  ];

  const seleccionarMascota = (valor: number) => {
    setIdMascota(valor);

    if (idTurno !== 0) {
      const turno = datos?.turnos.find((item) => item.idTurno === idTurno);

      if (turno && turno.idMascota !== valor) {
        setIdTurno(0);
      }
    }
  };

  const seleccionarTipo = (valor: number) => {
    setIdTipoConsulta(valor);

    const tipo = datos?.tipos.find((item) => item.idTipoConsulta === valor);

    if (tipo) {
      setPrecio(String(tipo.precio));
    }
  };

  const guardar = async () => {
    const nuevos: Record<string, string> = {};
    const precioNumero = parseNumero(precio);

    if (!idMascota) {
      nuevos.idMascota = 'Seleccioná la mascota.';
    }

    if (!idVeterinario) {
      nuevos.idVeterinario = 'Seleccioná el veterinario.';
    }

    if (!idTipoConsulta) {
      nuevos.idTipoConsulta = 'Seleccioná el tipo de consulta.';
    }

    if (!fecha) {
      nuevos.fecha = 'Seleccioná la fecha de la consulta.';
    }

    if (precioNumero == null || precioNumero <= 0) {
      nuevos.precio = 'Ingresá un precio mayor a cero.';
    }

    setErrores(nuevos);

    if (
      Object.keys(nuevos).length > 0 ||
      !idMascota ||
      !idVeterinario ||
      !idTipoConsulta ||
      precioNumero == null
    ) {
      return;
    }

    const payload: ConsultaCreate = {
      fecha,
      motivo: motivo.trim() || null,
      diagnostico: diagnostico.trim() || null,
      tratamiento: tratamiento.trim() || null,
      observaciones: observaciones.trim() || null,
      precio: precioNumero,
      idMascota,
      idVeterinario,
      idTipoConsulta,
      idTurno: idTurno > 0 ? idTurno : null,
    };

    try {
      setGuardando(true);

      if (editando && id != null) {
        await actualizarConsulta(id, payload);
      } else {
        await crearConsulta(payload);
      }

      Alert.alert(
        editando ? 'Consulta actualizada' : 'Consulta registrada',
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

  const eliminar = () => {
    if (!editando || id == null) {
      return;
    }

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
              await eliminarConsulta(id);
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
          title="Consultas"
          eyebrow="Atención veterinaria"
          onBack={() => router.back()}
        />
        <AdminErrorState mensaje="Tu rol no tiene permisos para registrar consultas." />
      </AdminScreen>
    );
  }

  if (cargando) {
    return (
      <AdminScreen>
        <AdminHeader
          title={editando ? 'Editar consulta' : 'Nueva consulta'}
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
          title={editando ? 'Editar consulta' : 'Nueva consulta'}
          eyebrow="Atención veterinaria"
          onBack={() => router.back()}
        />
        <AdminErrorState mensaje={error} onRetry={recargar} />
      </AdminScreen>
    );
  }

  if (!editando && rol === 'Veterinario' && usuario?.idEmpleado == null) {
    return (
      <AdminScreen>
        <AdminHeader
          title="Nueva consulta"
          eyebrow="Atención veterinaria"
          onBack={() => router.back()}
        />
        <AdminErrorState mensaje="Tu usuario no tiene un empleado asociado. Pedile a un administrador que vincule tu perfil para registrar consultas." />
      </AdminScreen>
    );
  }

  const hoy = new Date();
  hoy.setHours(23, 59, 59, 999);

  return (
    <AdminScreen>
      <AdminHeader
        title={editando ? 'Editar consulta' : 'Nueva consulta'}
        subtitle={
          soloLectura
            ? 'Consultá los datos registrados.'
            : 'Registrá el motivo, el diagnóstico y el tratamiento.'
        }
        eyebrow="Atención veterinaria"
        onBack={() => router.back()}
      />

      {soloLectura ? (
        <View style={AdminStyles.infoNote}>
          <Text style={AdminStyles.infoNoteText}>
            Tu rol puede consultar este registro, pero no modificarlo.
          </Text>
        </View>
      ) : null}

      <View style={AdminStyles.formCard}>
        <AdminSelect
          label="Mascota *"
          placeholder="Seleccioná la mascota"
          value={idMascota}
          options={opcionesMascota}
          onChange={seleccionarMascota}
          searchable
          disabled={soloLectura || guardando}
          error={errores.idMascota}
          emptyMessage="No hay mascotas registradas."
        />

        <AdminSelect
          label="Veterinario *"
          placeholder="Seleccioná el veterinario"
          value={idVeterinario}
          options={opcionesVeterinario}
          onChange={setIdVeterinario}
          searchable
          disabled={soloLectura || guardando || rol === 'Veterinario'}
          error={errores.idVeterinario}
          emptyMessage="No hay veterinarios registrados."
        />

        <AdminSelect
          label="Tipo de consulta *"
          placeholder="Seleccioná el tipo"
          value={idTipoConsulta}
          options={opcionesTipo}
          onChange={seleccionarTipo}
          searchable
          disabled={soloLectura || guardando}
          error={errores.idTipoConsulta}
          emptyMessage="No hay tipos de consulta cargados."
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

        <AdminSelect
          label="Turno asociado"
          placeholder="Sin turno asociado"
          value={idTurno}
          options={opcionesTurno}
          onChange={setIdTurno}
          searchable
          disabled={soloLectura || guardando}
          emptyMessage="No hay turnos para esta mascota."
        />

        <AdminField
          label="Precio *"
          value={precio}
          onChangeText={setPrecio}
          placeholder="Ej. 1200"
          keyboardType="decimal-pad"
          error={errores.precio}
          editable={!soloLectura && !guardando}
        />

        <AdminField
          label="Motivo"
          value={motivo}
          onChangeText={setMotivo}
          placeholder="Motivo de la consulta"
          multiline
          editable={!soloLectura && !guardando}
        />

        <AdminField
          label="Diagnóstico"
          value={diagnostico}
          onChangeText={setDiagnostico}
          placeholder="Diagnóstico del veterinario"
          multiline
          editable={!soloLectura && !guardando}
        />

        <AdminField
          label="Tratamiento"
          value={tratamiento}
          onChangeText={setTratamiento}
          placeholder="Indicaciones del tratamiento"
          multiline
          editable={!soloLectura && !guardando}
        />

        <AdminField
          label="Observaciones"
          value={observaciones}
          onChangeText={setObservaciones}
          placeholder="Notas adicionales"
          multiline
          editable={!soloLectura && !guardando}
        />

        {soloLectura ? null : (
          <>
            <AdminButton
              label={editando ? 'Guardar cambios' : 'Registrar consulta'}
              onPress={guardar}
              loading={guardando}
            />

            {editando && puedeEliminar(rol, 'consultas') ? (
              <AdminButton
                label="Eliminar consulta"
                variant="danger"
                onPress={eliminar}
                disabled={guardando}
                style={{ marginTop: 10 }}
              />
            ) : null}
          </>
        )}
      </View>
    </AdminScreen>
  );
}
