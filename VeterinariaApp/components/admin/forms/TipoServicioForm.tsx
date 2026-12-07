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
import { useAdminSesion } from '../AdminSesion';
import { useAdminData } from '../../../hooks/useAdminData';
import {
  actualizarServicio,
  crearServicio,
  eliminarServicio,
  obtenerServicioPorId,
} from '../../../services/catalogoService';
import type { ServicioCreate } from '../../../models/catalogo';
import { AdminStyles } from '../../../styles';
import { parseNumero } from '../../../utils/adminFormat';
import {
  puedeCrear,
  puedeEditar,
  puedeEliminar,
  puedeVer,
} from '../../../utils/adminPermissions';

interface Props {
  id?: number;
}

export default function TipoServicioForm({ id }: Props) {
  const router = useRouter();
  const { rol } = useAdminSesion();
  const editando = id != null;
  const puedeEditarTipo = puedeEditar(rol, 'tiposServicio');
  const soloLectura = editando && !puedeEditarTipo;
  const autorizado = editando
    ? puedeVer(rol, 'tiposServicio')
    : puedeCrear(rol, 'tiposServicio');

  const cargar = useCallback(
    () =>
      editando && id != null
        ? obtenerServicioPorId(id)
        : Promise.resolve(null),
    [editando, id]
  );

  const { datos, cargando, error, recargar } = useAdminData(cargar);

  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [precio, setPrecio] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [errores, setErrores] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!datos) {
      return;
    }

    setNombre(datos.nombre ?? '');
    setDescripcion(datos.descripcion ?? '');
    setPrecio(datos.precio != null ? String(datos.precio) : '');
  }, [datos]);

  const guardar = async () => {
    const nuevos: Record<string, string> = {};
    const precioNumero = parseNumero(precio);

    if (!nombre.trim()) {
      nuevos.nombre = 'El nombre es obligatorio.';
    }

    if (precioNumero == null || precioNumero <= 0) {
      nuevos.precio = 'Ingresá un precio mayor a cero.';
    }

    setErrores(nuevos);

    if (Object.keys(nuevos).length > 0 || precioNumero == null) {
      return;
    }

    const payload: ServicioCreate = {
      nombre: nombre.trim(),
      descripcion: descripcion.trim() || null,
      precio: precioNumero,
    };

    try {
      setGuardando(true);

      if (editando && id != null) {
        await actualizarServicio(id, payload);
      } else {
        await crearServicio(payload);
      }

      Alert.alert(
        editando ? 'Tipo de servicio actualizado' : 'Tipo de servicio creado',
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
      'Eliminar tipo de servicio',
      'Los servicios realizados asociados podrían verse afectados. ¿Continuar?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await eliminarServicio(id);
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
          title="Tipos de servicio"
          eyebrow="Servicios"
          onBack={() => router.back()}
        />
        <AdminErrorState mensaje="Tu rol no tiene permisos para modificar los tipos de servicio." />
      </AdminScreen>
    );
  }

  if (cargando) {
    return (
      <AdminScreen>
        <AdminHeader
          title={editando ? 'Editar tipo de servicio' : 'Nuevo tipo de servicio'}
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
          title={editando ? 'Editar tipo de servicio' : 'Nuevo tipo de servicio'}
          eyebrow="Servicios"
          onBack={() => router.back()}
        />
        <AdminErrorState mensaje={error} onRetry={recargar} />
      </AdminScreen>
    );
  }

  return (
    <AdminScreen>
      <AdminHeader
        title={editando ? 'Editar tipo de servicio' : 'Nuevo tipo de servicio'}
        subtitle={
          soloLectura
            ? 'Consultá los datos del tipo de servicio.'
            : 'Catálogo de servicios que se pueden aplicar a una mascota.'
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
      ) : null}

      <View style={AdminStyles.formCard}>
        <AdminField
          label="Nombre *"
          value={nombre}
          onChangeText={setNombre}
          placeholder="Ej. Baño medicado"
          error={errores.nombre}
          editable={!soloLectura && !guardando}
        />

        <AdminField
          label="Descripción"
          value={descripcion}
          onChangeText={setDescripcion}
          placeholder="Detalle opcional"
          multiline
          editable={!soloLectura && !guardando}
        />

        <AdminField
          label="Precio *"
          value={precio}
          onChangeText={setPrecio}
          placeholder="Ej. 900"
          keyboardType="decimal-pad"
          error={errores.precio}
          editable={!soloLectura && !guardando}
        />

        {soloLectura ? null : (
          <>
            <AdminButton
              label={editando ? 'Guardar cambios' : 'Crear tipo de servicio'}
              onPress={guardar}
              loading={guardando}
            />

            {editando && puedeEliminar(rol, 'tiposServicio') ? (
              <AdminButton
                label="Eliminar tipo de servicio"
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
