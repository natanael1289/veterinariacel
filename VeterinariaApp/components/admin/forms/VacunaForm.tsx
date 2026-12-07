/* eslint-disable react-hooks/set-state-in-effect -- el formulario se hidrata con los datos del servidor */
import { useCallback, useEffect, useState } from 'react';
import { Alert, View } from 'react-native';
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
  actualizarVacuna,
  crearVacuna,
  eliminarVacuna,
  obtenerVacunaPorId,
} from '../../../services/vacunaService';
import type { VacunaCreate } from '../../../models/vacuna';
import { AdminStyles } from '../../../styles';
import { parseNumero } from '../../../utils/adminFormat';
import {
  puedeCrear,
  puedeEditar,
  puedeEliminar,
} from '../../../utils/adminPermissions';

interface Props {
  id?: number;
}

export default function VacunaForm({ id }: Props) {
  const router = useRouter();
  const { rol } = useAdminSesion();
  const editando = id != null;
  const autorizado = editando
    ? puedeEditar(rol, 'vacunas')
    : puedeCrear(rol, 'vacunas');

  const cargar = useCallback(
    () => (editando && id != null ? obtenerVacunaPorId(id) : Promise.resolve(null)),
    [editando, id]
  );

  const { datos, cargando, error, recargar } = useAdminData(cargar);

  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [duracionMeses, setDuracionMeses] = useState('');
  const [precio, setPrecio] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [errores, setErrores] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!datos) {
      return;
    }

    setNombre(datos.nombre ?? '');
    setDescripcion(datos.descripcion ?? '');
    setDuracionMeses(
      datos.duracionMeses != null ? String(datos.duracionMeses) : ''
    );
    setPrecio(datos.precio != null ? String(datos.precio) : '');
  }, [datos]);

  const guardar = async () => {
    const nuevos: Record<string, string> = {};
    const precioNumero = parseNumero(precio);
    const duracionNumero = parseNumero(duracionMeses);

    if (!nombre.trim()) {
      nuevos.nombre = 'El nombre es obligatorio.';
    }

    if (precioNumero == null || precioNumero <= 0) {
      nuevos.precio = 'Ingresá un precio mayor a cero.';
    }

    if (
      duracionMeses.trim() &&
      (duracionNumero == null ||
        !Number.isInteger(duracionNumero) ||
        duracionNumero < 1 ||
        duracionNumero > 120)
    ) {
      nuevos.duracionMeses = 'La duración debe ser un número entre 1 y 120.';
    }

    setErrores(nuevos);

    if (Object.keys(nuevos).length > 0 || precioNumero == null) {
      return;
    }

    const payload: VacunaCreate = {
      nombre: nombre.trim(),
      descripcion: descripcion.trim() || null,
      duracionMeses: duracionNumero ?? null,
      precio: precioNumero,
    };

    try {
      setGuardando(true);

      if (editando && id != null) {
        await actualizarVacuna(id, payload);
      } else {
        await crearVacuna(payload);
      }

      Alert.alert(
        editando ? 'Vacuna actualizada' : 'Vacuna creada',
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
      'Eliminar vacuna',
      'Las vacunaciones asociadas podrían verse afectadas. ¿Continuar?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await eliminarVacuna(id);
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
          title="Vacunas"
          eyebrow="Prevención"
          onBack={() => router.back()}
        />
        <AdminErrorState mensaje="Tu rol no tiene permisos para modificar vacunas." />
      </AdminScreen>
    );
  }

  if (cargando) {
    return (
      <AdminScreen>
        <AdminHeader
          title={editando ? 'Editar vacuna' : 'Nueva vacuna'}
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
          title={editando ? 'Editar vacuna' : 'Nueva vacuna'}
          eyebrow="Prevención"
          onBack={() => router.back()}
        />
        <AdminErrorState mensaje={error} onRetry={recargar} />
      </AdminScreen>
    );
  }

  return (
    <AdminScreen>
      <AdminHeader
        title={editando ? 'Editar vacuna' : 'Nueva vacuna'}
        subtitle="Catálogo de vacunas disponibles en la clínica."
        eyebrow="Prevención"
        onBack={() => router.back()}
      />

      <View style={AdminStyles.formCard}>
        <AdminField
          label="Nombre *"
          value={nombre}
          onChangeText={setNombre}
          placeholder="Ej. Antirrábica"
          error={errores.nombre}
          editable={!guardando}
        />

        <AdminField
          label="Descripción"
          value={descripcion}
          onChangeText={setDescripcion}
          placeholder="Información adicional"
          multiline
          editable={!guardando}
        />

        <AdminField
          label="Duración (meses)"
          value={duracionMeses}
          onChangeText={setDuracionMeses}
          placeholder="Ej. 12"
          keyboardType="number-pad"
          helpText="Opcional. Entre 1 y 120 meses."
          error={errores.duracionMeses}
          editable={!guardando}
        />

        <AdminField
          label="Precio *"
          value={precio}
          onChangeText={setPrecio}
          placeholder="Ej. 850"
          keyboardType="decimal-pad"
          error={errores.precio}
          editable={!guardando}
        />

        <AdminButton
          label={editando ? 'Guardar cambios' : 'Crear vacuna'}
          onPress={guardar}
          loading={guardando}
        />

        {editando && puedeEliminar(rol, 'vacunas') ? (
          <AdminButton
            label="Eliminar vacuna"
            variant="danger"
            onPress={eliminar}
            disabled={guardando}
            style={{ marginTop: 10 }}
          />
        ) : null}
      </View>
    </AdminScreen>
  );
}
