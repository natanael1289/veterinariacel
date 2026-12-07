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
import { obtenerServicios } from '../../../services/catalogoService';
import { obtenerEmpleados } from '../../../services/empleadoService';
import {
  actualizarServicioMascota,
  crearServicioMascota,
  eliminarServicioMascota,
  obtenerServicioMascotaPorId,
} from '../../../services/servicioMascotaService';
import type { Empleado } from '../../../models/empleado';
import type { ServicioMascotaCreate } from '../../../models/servicioMascota';
import { AdminStyles } from '../../../styles';
import {
  fechaISO,
  fechaParaInput,
  formatearMoneda,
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

export default function ServicioRealizadoForm({ id }: Props) {
  const router = useRouter();
  const { rol, usuario } = useAdminSesion();
  const editando = id != null;
  const esVeterinario = rol === 'Veterinario';
  const puedeEditarRegistro = puedeEditar(rol, 'serviciosRealizados');
  const soloLectura = editando && !puedeEditarRegistro;
  const autorizado = editando
    ? puedeVer(rol, 'serviciosRealizados')
    : puedeCrear(rol, 'serviciosRealizados');

  const cargar = useCallback(async () => {
    const [registro, mascotas, servicios, empleados] = await Promise.all([
      editando && id != null
        ? obtenerServicioMascotaPorId(id)
        : Promise.resolve(null),
      obtenerMascotas(),
      obtenerServicios(),
      esVeterinario
        ? Promise.resolve<Empleado[]>([])
        : obtenerEmpleados(),
    ]);

    return { registro, mascotas, servicios, empleados };
  }, [editando, id, esVeterinario]);

  const { datos, cargando, error, recargar } = useAdminData(cargar);

  const [idMascota, setIdMascota] = useState<number | null>(null);
  const [idServicio, setIdServicio] = useState<number | null>(null);
  const [idEmpleado, setIdEmpleado] = useState<number | null>(null);
  const [fecha, setFecha] = useState('');
  const [precio, setPrecio] = useState('');
  const [observaciones, setObservaciones] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [errores, setErrores] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!datos) {
      return;
    }

    const registro = datos.registro;

    if (registro) {
      setIdMascota(registro.idMascota);
      setIdServicio(registro.idServicio);
      setIdEmpleado(
        esVeterinario ? usuario?.idEmpleado ?? null : registro.idEmpleado
      );
      setFecha(fechaParaInput(registro.fecha));
      setPrecio(String(registro.precio));
      setObservaciones(registro.observaciones ?? '');
      return;
    }

    setIdMascota((actual) => actual ?? datos.mascotas[0]?.idMascota ?? null);
    setIdServicio((actual) => actual ?? datos.servicios[0]?.idServicio ?? null);
    setIdEmpleado((actual) => {
      if (actual) {
        return actual;
      }

      if (esVeterinario) {
        return usuario?.idEmpleado ?? null;
      }

      return datos.empleados[0]?.idEmpleado ?? null;
    });
    setFecha((actual) => actual || fechaISO(new Date()));
    setPrecio((actual) => {
      if (actual) {
        return actual;
      }

      const servicio = datos.servicios[0];

      return servicio ? String(servicio.precio) : '';
    });
  }, [datos, esVeterinario, usuario]);

  const opcionesMascota = (datos?.mascotas ?? []).map((mascota) => ({
    id: mascota.idMascota,
    etiqueta: mascota.nombre,
    descripcion:
      [mascota.especie, mascota.nombreCliente].filter(Boolean).join(' · ') ||
      null,
  }));

  const opcionesServicio = (datos?.servicios ?? []).map((servicio) => ({
    id: servicio.idServicio,
    etiqueta: servicio.nombre,
    descripcion: formatearMoneda(servicio.precio),
  }));

  const nombreEmpleadoPropio =
    datos?.registro?.nombreEmpleado || usuario?.nombreUsuario || 'Vos';

  const opcionesEmpleado = esVeterinario
    ? idEmpleado != null
      ? [
          {
            id: idEmpleado,
            etiqueta: nombreEmpleadoPropio,
            descripcion: 'Responsable asignado',
          },
        ]
      : []
    : (datos?.empleados ?? []).map((empleado) => ({
        id: empleado.idEmpleado,
        etiqueta: `${empleado.nombre} ${empleado.apellido}`.trim(),
        descripcion: empleado.cargo,
      }));

  const seleccionarServicio = (valor: number) => {
    setIdServicio(valor);

    const servicio = datos?.servicios.find(
      (item) => item.idServicio === valor
    );

    if (servicio) {
      setPrecio(String(servicio.precio));
    }
  };

  const guardar = async () => {
    const nuevos: Record<string, string> = {};
    const precioNumero = parseNumero(precio);

    if (!idMascota) {
      nuevos.idMascota = 'Seleccioná la mascota.';
    }

    if (!idServicio) {
      nuevos.idServicio = 'Seleccioná el servicio.';
    }

    if (!idEmpleado) {
      nuevos.idEmpleado = 'Seleccioná el responsable.';
    }

    if (!fecha) {
      nuevos.fecha = 'Seleccioná la fecha del servicio.';
    }

    if (precioNumero == null || precioNumero <= 0) {
      nuevos.precio = 'Ingresá un precio mayor a cero.';
    }

    setErrores(nuevos);

    if (
      Object.keys(nuevos).length > 0 ||
      !idMascota ||
      !idServicio ||
      !idEmpleado ||
      precioNumero == null
    ) {
      return;
    }

    const payload: ServicioMascotaCreate = {
      fecha,
      precio: precioNumero,
      observaciones: observaciones.trim() || null,
      idMascota,
      idServicio,
      idEmpleado,
    };

    try {
      setGuardando(true);

      if (editando && id != null) {
        await actualizarServicioMascota(id, payload);
      } else {
        await crearServicioMascota(payload);
      }

      Alert.alert(
        editando ? 'Servicio actualizado' : 'Servicio registrado',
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
      'Eliminar servicio realizado',
      'Si tiene reseñas asociadas, la API podría impedir la eliminación. ¿Continuar?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await eliminarServicioMascota(id);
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
          title="Servicios realizados"
          eyebrow="Servicios"
          onBack={() => router.back()}
        />
        <AdminErrorState mensaje="Tu rol no tiene permisos para registrar servicios realizados." />
      </AdminScreen>
    );
  }

  if (cargando) {
    return (
      <AdminScreen>
        <AdminHeader
          title={editando ? 'Editar servicio' : 'Nuevo servicio'}
          eyebrow="Servicios"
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
          title={editando ? 'Editar servicio' : 'Nuevo servicio'}
          eyebrow="Servicios"
          onBack={() => router.back()}
        />
        <AdminErrorState mensaje={error} onRetry={recargar} />
      </AdminScreen>
    );
  }

  if (esVeterinario && usuario?.idEmpleado == null) {
    return (
      <AdminScreen>
        <AdminHeader
          title="Servicios realizados"
          eyebrow="Servicios"
          onBack={() => router.back()}
        />
        <AdminErrorState mensaje="Tu usuario no tiene un empleado asociado. Pedile a un administrador que vincule tu perfil para registrar servicios." />
      </AdminScreen>
    );
  }

  const hoy = new Date();
  hoy.setHours(23, 59, 59, 999);

  return (
    <AdminScreen>
      <AdminHeader
        title={editando ? 'Editar servicio' : 'Nuevo servicio'}
        subtitle={
          soloLectura
            ? 'Consultá los datos del servicio realizado.'
            : 'Registrá el servicio aplicado a la mascota.'
        }
        eyebrow="Servicios"
        onBack={() => router.back()}
      />

      {soloLectura ? (
        <View style={AdminStyles.infoNote}>
          <Text style={AdminStyles.infoNoteText}>
            Tu rol puede consultar este registro, pero no modificarlo.
          </Text>
        </View>
      ) : esVeterinario ? (
        <View style={AdminStyles.infoNote}>
          <Text style={AdminStyles.infoNoteText}>
            El responsable se asigna automáticamente a tu usuario.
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
          label="Servicio *"
          placeholder="Seleccioná el servicio"
          value={idServicio}
          options={opcionesServicio}
          onChange={seleccionarServicio}
          searchable
          disabled={soloLectura || guardando}
          error={errores.idServicio}
          emptyMessage="No hay servicios cargados."
        />

        <AdminSelect
          label="Responsable *"
          placeholder="Seleccioná el responsable"
          value={idEmpleado}
          options={opcionesEmpleado}
          onChange={setIdEmpleado}
          searchable={!esVeterinario}
          disabled={soloLectura || guardando || esVeterinario}
          error={errores.idEmpleado}
          emptyMessage="No hay empleados cargados."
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
          label="Precio *"
          value={precio}
          onChangeText={setPrecio}
          placeholder="Ej. 900"
          keyboardType="decimal-pad"
          error={errores.precio}
          editable={!soloLectura && !guardando}
        />

        <AdminField
          label="Observaciones"
          value={observaciones}
          onChangeText={setObservaciones}
          placeholder="Notas del servicio"
          multiline
          editable={!soloLectura && !guardando}
        />

        {soloLectura ? null : (
          <>
            <AdminButton
              label={editando ? 'Guardar cambios' : 'Registrar servicio'}
              onPress={guardar}
              loading={guardando}
            />

            {editando && puedeEliminar(rol, 'serviciosRealizados') ? (
              <AdminButton
                label="Eliminar servicio"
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
