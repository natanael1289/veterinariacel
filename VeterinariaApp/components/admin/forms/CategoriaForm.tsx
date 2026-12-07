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
  actualizarCategoria,
  crearCategoria,
  eliminarCategoria,
  obtenerCategoriaPorId,
} from '../../../services/categoriaService';
import type { CategoriaCreate } from '../../../models/categoria';
import { AdminStyles } from '../../../styles';
import {
  puedeCrear,
  puedeEditar,
  puedeEliminar,
} from '../../../utils/adminPermissions';

interface Props {
  id?: number;
}

export default function CategoriaForm({ id }: Props) {
  const router = useRouter();
  const { rol } = useAdminSesion();
  const editando = id != null;
  const autorizado = editando
    ? puedeEditar(rol, 'categorias')
    : puedeCrear(rol, 'categorias');

  const cargar = useCallback(
    () => (editando && id != null ? obtenerCategoriaPorId(id) : Promise.resolve(null)),
    [editando, id]
  );

  const { datos, cargando, error, recargar } = useAdminData(cargar);

  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [errorNombre, setErrorNombre] = useState('');

  useEffect(() => {
    if (!datos) {
      return;
    }

    setNombre(datos.nombre ?? '');
    setDescripcion(datos.descripcion ?? '');
  }, [datos]);

  const guardar = async () => {
    if (!nombre.trim()) {
      setErrorNombre('El nombre es obligatorio.');
      return;
    }

    setErrorNombre('');

    const payload: CategoriaCreate = {
      nombre: nombre.trim(),
      descripcion: descripcion.trim() || null,
    };

    try {
      setGuardando(true);

      if (editando && id != null) {
        await actualizarCategoria(id, payload);
      } else {
        await crearCategoria(payload);
      }

      Alert.alert(
        editando ? 'Categoría actualizada' : 'Categoría creada',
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
      'Eliminar categoría',
      'Los productos asociados podrían quedar sin categoría. ¿Continuar?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await eliminarCategoria(id);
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
          title="Categorías"
          eyebrow="Tienda"
          onBack={() => router.back()}
        />
        <AdminErrorState mensaje="Tu rol no tiene permisos para modificar categorías." />
      </AdminScreen>
    );
  }

  if (cargando) {
    return (
      <AdminScreen>
        <AdminHeader
          title={editando ? 'Editar categoría' : 'Nueva categoría'}
          eyebrow="Tienda"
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
          title={editando ? 'Editar categoría' : 'Nueva categoría'}
          eyebrow="Tienda"
          onBack={() => router.back()}
        />
        <AdminErrorState mensaje={error} onRetry={recargar} />
      </AdminScreen>
    );
  }

  return (
    <AdminScreen>
      <AdminHeader
        title={editando ? 'Editar categoría' : 'Nueva categoría'}
        subtitle="Organizá los productos del catálogo."
        eyebrow="Tienda"
        onBack={() => router.back()}
      />

      <View style={AdminStyles.formCard}>
        <AdminField
          label="Nombre *"
          value={nombre}
          onChangeText={setNombre}
          placeholder="Ej. Alimentos"
          error={errorNombre}
          editable={!guardando}
        />

        <AdminField
          label="Descripción"
          value={descripcion}
          onChangeText={setDescripcion}
          placeholder="Detalle opcional de la categoría"
          multiline
          editable={!guardando}
        />

        <AdminButton
          label={editando ? 'Guardar cambios' : 'Crear categoría'}
          onPress={guardar}
          loading={guardando}
        />

        {editando && puedeEliminar(rol, 'categorias') ? (
          <AdminButton
            label="Eliminar categoría"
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
