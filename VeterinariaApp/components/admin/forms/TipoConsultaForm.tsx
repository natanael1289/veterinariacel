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
  actualizarTipoConsulta,
  crearTipoConsulta,
  eliminarTipoConsulta,
  obtenerTipoConsultaPorId,
} from '../../../services/tipoConsultaService';
import type { TipoConsultaCreate } from '../../../models/tipoConsulta';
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

export default function TipoConsultaForm({ id }: Props) {
  const router = useRouter();
  const { rol } = useAdminSesion();
  const editando = id != null;
  const puedeEditarTipo = puedeEditar(rol, 'tiposConsulta');
  const soloLectura = editando && !puedeEditarTipo;
  const autorizado = editando
    ? puedeVer(rol, 'tiposConsulta')
    : puedeCrear(rol, 'tiposConsulta');

  const cargar = useCallback(
    () =>
      editando && id != null
        ? obtenerTipoConsultaPorId(id)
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

    const payload: TipoConsultaCreate = {
      nombre: nombre.trim(),
      descripcion: descripcion.trim() || null,
      precio: precioNumero,
    };

    try {
      setGuardando(true);

      if (editando && id != null) {
        await actualizarTipoConsulta(id, payload);
      } else {
        await crearTipoConsulta(payload);
      }

      Alert.alert(
        editando ? 'Tipo de consulta actualizado' : 'Tipo de consulta creado',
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
      'Eliminar tipo de consulta',
      'Las consultas asociadas podrían verse afectadas. ¿Continuar?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await eliminarTipoConsulta(id);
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
          title="Tipos de consulta"
          eyebrow="Gestión"
          onBack={() => router.back()}
        />
        <AdminErrorState mensaje="Tu rol no tiene permisos para modificar los tipos de consulta." />
      </AdminScreen>
    );
  }

  if (cargando) {
    return (
      <AdminScreen>
        <AdminHeader
          title={editando ? 'Editar tipo de consulta' : 'Nuevo tipo de consulta'}
          eyebrow="Gestión"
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
          title={editando ? 'Editar tipo de consulta' : 'Nuevo tipo de consulta'}
          eyebrow="Gestión"
          onBack={() => router.back()}
        />
        <AdminErrorState mensaje={error} onRetry={recargar} />
      </AdminScreen>
    );
  }

  return (
    <AdminScreen>
      <AdminHeader
        title={editando ? 'Editar tipo de consulta' : 'Nuevo tipo de consulta'}
        subtitle={
          soloLectura
            ? 'Consultá los datos del tipo de consulta.'
            : 'Categorías y precios que se usan al registrar una consulta.'
        }
        eyebrow="Gestión"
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
          placeholder="Ej. Consulta general"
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
          placeholder="Ej. 1200"
          keyboardType="decimal-pad"
          error={errores.precio}
          editable={!soloLectura && !guardando}
        />

        {soloLectura ? null : (
          <>
            <AdminButton
              label={editando ? 'Guardar cambios' : 'Crear tipo de consulta'}
              onPress={guardar}
              loading={guardando}
            />

            {editando && puedeEliminar(rol, 'tiposConsulta') ? (
              <AdminButton
                label="Eliminar tipo de consulta"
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
