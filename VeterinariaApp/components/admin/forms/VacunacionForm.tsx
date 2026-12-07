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
import { obtenerVacunas } from '../../../services/vacunaService';
import {
  actualizarVacunacion,
  crearVacunacion,
  eliminarVacunacion,
  obtenerVacunacionPorId,
} from '../../../services/vacunacionService';
import type { VacunacionCreate } from '../../../models/vacunacion';
import { AdminStyles } from '../../../styles';
import { fechaParaInput, parseNumero } from '../../../utils/adminFormat';
import {
  puedeCrear,
  puedeEditar,
  puedeEliminar,
  puedeVer,
} from '../../../utils/adminPermissions';

interface Props {
  id?: number;
}

export default function VacunacionForm({ id }: Props) {
  const router = useRouter();
  const { rol } = useAdminSesion();
  const editando = id != null;
  const puedeEditarVacunacion = puedeEditar(rol, 'vacunaciones');
  const soloLectura = editando && !puedeEditarVacunacion;
  const autorizado = editando
    ? puedeVer(rol, 'vacunaciones')
    : puedeCrear(rol, 'vacunaciones');

  const cargar = useCallback(async () => {
    const [vacunacion, mascotas, vacunas] = await Promise.all([
      editando && id != null
        ? obtenerVacunacionPorId(id)
        : Promise.resolve(null),
      obtenerMascotas(),
      obtenerVacunas(),
    ]);

    return { vacunacion, mascotas, vacunas };
  }, [editando, id]);

  const { datos, cargando, error, recargar } = useAdminData(cargar);

  const [idMascota, setIdMascota] = useState<number | null>(null);
  const [idVacuna, setIdVacuna] = useState<number | null>(null);
  const [fecha, setFecha] = useState('');
  const [proximaFecha, setProximaFecha] = useState('');
  const [precio, setPrecio] = useState('');
  const [observaciones, setObservaciones] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [errores, setErrores] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!datos) {
      return;
    }

    const vacunacion = datos.vacunacion;

    if (vacunacion) {
      setIdMascota(vacunacion.idMascota ?? null);
      setIdVacuna(vacunacion.idVacuna ?? null);
      setFecha(fechaParaInput(vacunacion.fecha));
      setProximaFecha(fechaParaInput(vacunacion.proximaFecha));
      setPrecio(vacunacion.precio != null ? String(vacunacion.precio) : '');
      setObservaciones(vacunacion.observaciones ?? '');
      return;
    }

    setIdMascota((actual) => actual ?? datos.mascotas[0]?.idMascota ?? null);
    setIdVacuna((actual) => actual ?? datos.vacunas[0]?.idVacuna ?? null);

    if (datos.vacunas[0]?.precio != null) {
      setPrecio((actual) =>
        actual ? actual : String(datos.vacunas[0].precio)
      );
    }
  }, [datos]);

  const opcionesMascota = (datos?.mascotas ?? []).map((mascota) => ({
    id: mascota.idMascota,
    etiqueta: mascota.nombre,
    descripcion:
      [mascota.especie, mascota.nombreCliente].filter(Boolean).join(' · ') ||
      null,
  }));

  const opcionesVacuna = (datos?.vacunas ?? []).map((vacuna) => ({
    id: vacuna.idVacuna,
    etiqueta: vacuna.nombre,
    descripcion: vacuna.duracionMeses
      ? `Dura ${vacuna.duracionMeses} meses`
      : vacuna.descripcion,
  }));

  const seleccionarVacuna = (valor: number) => {
    setIdVacuna(valor);

    const vacuna = datos?.vacunas.find((item) => item.idVacuna === valor);

    if (vacuna && vacuna.precio != null && !precio.trim()) {
      setPrecio(String(vacuna.precio));
    }
  };

  const guardar = async () => {
    const nuevos: Record<string, string> = {};
    const precioNumero = parseNumero(precio);

    if (!idMascota) {
      nuevos.idMascota = 'Seleccioná la mascota.';
    }

    if (!idVacuna) {
      nuevos.idVacuna = 'Seleccioná la vacuna.';
    }

    if (!fecha) {
      nuevos.fecha = 'Seleccioná la fecha de aplicación.';
    }

    if (precioNumero == null || precioNumero <= 0) {
      nuevos.precio = 'Ingresá un precio mayor a cero.';
    }

    setErrores(nuevos);

    if (
      Object.keys(nuevos).length > 0 ||
      !idMascota ||
      !idVacuna ||
      precioNumero == null
    ) {
      return;
    }

    const payload: VacunacionCreate = {
      fecha,
      proximaFecha: proximaFecha.trim() || null,
      precio: precioNumero,
      observaciones: observaciones.trim() || null,
      idMascota,
      idVacuna,
    };

    try {
      setGuardando(true);

      if (editando && id != null) {
        await actualizarVacunacion(id, payload);
      } else {
        await crearVacunacion(payload);
      }

      Alert.alert(
        editando ? 'Vacunación actualizada' : 'Vacunación registrada',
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
      'Eliminar vacunación',
      'Esta acción no se puede deshacer. ¿Querés continuar?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await eliminarVacunacion(id);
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
          title="Vacunaciones"
          eyebrow="Prevención"
          onBack={() => router.back()}
        />
        <AdminErrorState mensaje="Tu rol no tiene permisos para registrar vacunaciones." />
      </AdminScreen>
    );
  }

  if (cargando) {
    return (
      <AdminScreen>
        <AdminHeader
          title={editando ? 'Editar vacunación' : 'Nueva vacunación'}
          eyebrow="Prevención"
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
          title={editando ? 'Editar vacunación' : 'Nueva vacunación'}
          eyebrow="Prevención"
          onBack={() => router.back()}
        />
        <AdminErrorState mensaje={error} onRetry={recargar} />
      </AdminScreen>
    );
  }

  const hoy = new Date();
  hoy.setHours(23, 59, 59, 999);

  const fechaMaximaProxima = new Date();
  fechaMaximaProxima.setFullYear(fechaMaximaProxima.getFullYear() + 5);

  return (
    <AdminScreen>
      <AdminHeader
        title={editando ? 'Editar vacunación' : 'Nueva vacunación'}
        subtitle={
          soloLectura
            ? 'Consultá los datos de la vacunación.'
            : 'Registrá la dosis aplicada y la próxima fecha.'
        }
        eyebrow="Prevención"
        onBack={() => router.back()}
      />

      {soloLectura ? (
        <View style={AdminStyles.infoNote}>
          <Text style={AdminStyles.infoNoteText}>
            Tu rol puede consultar vacunaciones, pero no registrarlas.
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

        <AdminSelect
          label="Vacuna *"
          placeholder="Seleccioná la vacuna"
          value={idVacuna}
          options={opcionesVacuna}
          onChange={seleccionarVacuna}
          searchable
          disabled={soloLectura || guardando}
          error={errores.idVacuna}
          emptyMessage="No hay vacunas cargadas."
        />

        <View style={AdminStyles.fieldGroup}>
          <Text style={AdminStyles.label}>Fecha de aplicación *</Text>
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

        <View style={AdminStyles.fieldGroup}>
          <Text style={AdminStyles.label}>Próxima dosis</Text>
          <View pointerEvents={soloLectura || guardando ? 'none' : 'auto'}>
            <SelectorFecha
              value={proximaFecha}
              onChange={setProximaFecha}
              minimumDate={new Date()}
              maximumDate={fechaMaximaProxima}
              placeholder="Opcional"
            />
          </View>
          <Text style={AdminStyles.helpText}>
            Podés dejarla vacía si la vacuna no requiere refuerzo.
          </Text>
        </View>

        <AdminField
          label="Precio *"
          value={precio}
          onChangeText={setPrecio}
          placeholder="Ej. 850"
          keyboardType="decimal-pad"
          error={errores.precio}
          editable={!soloLectura && !guardando}
        />

        <AdminField
          label="Observaciones"
          value={observaciones}
          onChangeText={setObservaciones}
          placeholder="Lote, reacción u otra nota"
          multiline
          editable={!soloLectura && !guardando}
        />

        {soloLectura ? null : (
          <>
            <AdminButton
              label={editando ? 'Guardar cambios' : 'Registrar vacunación'}
              onPress={guardar}
              loading={guardando}
            />

            {editando && puedeEliminar(rol, 'vacunaciones') ? (
              <AdminButton
                label="Eliminar vacunación"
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
