/* eslint-disable react-hooks/set-state-in-effect -- el formulario se hidrata con los datos del servidor */
import { useCallback, useEffect, useState } from 'react';
import { Alert, Switch, Text, View } from 'react-native';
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
  actualizarCargo,
  crearCargo,
  obtenerCargoPorId,
} from '../../../services/cargoService';
import { esCargoBase } from '../../../models/cargo';
import { AdminStyles, Colors } from '../../../styles';
import { puedeCrear, puedeEditar } from '../../../utils/adminPermissions';

interface Props {
  id?: number;
}

export default function CargoForm({ id }: Props) {
  const router = useRouter();
  const { rol } = useAdminSesion();
  const editando = id != null;
  const autorizado = editando
    ? puedeEditar(rol, 'cargos')
    : puedeCrear(rol, 'cargos');

  const cargar = useCallback(
    () =>
      !autorizado
        ? Promise.resolve(null)
        : editando && id != null
          ? obtenerCargoPorId(id)
          : Promise.resolve(null),
    [autorizado, editando, id]
  );

  const { datos, cargando, error, recargar } = useAdminData(cargar);

  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [activo, setActivo] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [errores, setErrores] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!datos) {
      return;
    }

    setNombre(datos.nombre ?? '');
    setDescripcion(datos.descripcion ?? '');
    setActivo(datos.activo);
  }, [datos]);

  const cargoBase = editando && esCargoBase(nombre);

  const guardar = async () => {
    const nuevos: Record<string, string> = {};

    if (!editando && !nombre.trim()) {
      nuevos.nombre = 'El nombre del cargo es obligatorio.';
    }

    if (!editando && nombre.trim().length > 50) {
      nuevos.nombre = 'El nombre no puede superar los 50 caracteres.';
    }

    if (descripcion.trim().length > 250) {
      nuevos.descripcion = 'La descripción no puede superar los 250 caracteres.';
    }

    setErrores(nuevos);

    if (Object.keys(nuevos).length > 0) {
      return;
    }

    try {
      setGuardando(true);

      if (editando && id != null) {
        await actualizarCargo(id, {
          descripcion: descripcion.trim() || null,
          activo: cargoBase ? true : activo,
        });
      } else {
        await crearCargo({
          nombre: nombre.trim(),
          descripcion: descripcion.trim() || null,
        });
      }

      Alert.alert(
        editando ? 'Cargo actualizado' : 'Cargo creado',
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

  if (!autorizado) {
    return (
      <AdminScreen>
        <AdminHeader
          title="Cargos"
          eyebrow="Personal"
          onBack={() => router.back()}
        />
        <AdminErrorState mensaje="Tu rol no tiene permisos para modificar cargos." />
      </AdminScreen>
    );
  }

  if (cargando) {
    return (
      <AdminScreen>
        <AdminHeader
          title={editando ? 'Editar cargo' : 'Nuevo cargo'}
          eyebrow="Personal"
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
          title={editando ? 'Editar cargo' : 'Nuevo cargo'}
          eyebrow="Personal"
          onBack={() => router.back()}
        />
        <AdminErrorState mensaje={error} onRetry={recargar} />
      </AdminScreen>
    );
  }

  return (
    <AdminScreen>
      <AdminHeader
        title={editando ? 'Editar cargo' : 'Nuevo cargo'}
        subtitle={
          editando
            ? 'Modificá la descripción o el estado del cargo.'
            : 'Agregá un puesto al catálogo laboral.'
        }
        eyebrow="Personal"
        onBack={() => router.back()}
      />

      <View style={AdminStyles.formCard}>
        <AdminField
          label="Nombre *"
          value={nombre}
          onChangeText={setNombre}
          placeholder="Ej. Auxiliar de clínica"
          error={errores.nombre}
          helpText={
            editando
              ? 'El nombre del cargo no se puede modificar una vez creado.'
              : 'Debe coincidir con el cargo que se asignará a los empleados.'
          }
          editable={!editando && !guardando}
        />

        <AdminField
          label="Descripción"
          value={descripcion}
          onChangeText={setDescripcion}
          placeholder="Funciones o responsabilidades del cargo"
          multiline
          error={errores.descripcion}
          editable={!guardando}
        />

        {editando ? (
          <View style={AdminStyles.fieldGroup}>
            <View style={AdminStyles.rowBetween}>
              <View style={{ flex: 1 }}>
                <Text style={AdminStyles.label}>Cargo activo</Text>
                <Text style={AdminStyles.helpText}>
                  {cargoBase
                    ? 'Los cargos base Veterinario y Recepcionista no se pueden desactivar.'
                    : 'Los cargos inactivos no se ofrecen al registrar empleados.'}
                </Text>
              </View>

              <Switch
                value={cargoBase ? true : activo}
                onValueChange={setActivo}
                disabled={cargoBase || guardando}
                trackColor={{
                  false: Colors.border,
                  true: Colors.primaryLight,
                }}
                thumbColor={activo ? Colors.primary : Colors.surface}
              />
            </View>
          </View>
        ) : null}

        <AdminButton
          label={editando ? 'Guardar cambios' : 'Crear cargo'}
          onPress={guardar}
          loading={guardando}
        />
      </View>

      {editando ? (
        <View style={AdminStyles.infoNote}>
          <Text style={AdminStyles.infoNoteText}>
            Los cargos no se eliminan. Si un puesto deja de usarse, desactivalo
            para que no aparezca en nuevas altas de personal.
          </Text>
        </View>
      ) : null}
    </AdminScreen>
  );
}
