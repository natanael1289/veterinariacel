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
  actualizarProveedor,
  crearProveedor,
  eliminarProveedor,
  obtenerProveedorPorId,
} from '../../../services/proveedorService';
import type { ProveedorCreate } from '../../../models/proveedor';
import { AdminStyles } from '../../../styles';
import {
  puedeCrear,
  puedeEditar,
  puedeEliminar,
} from '../../../utils/adminPermissions';

interface Props {
  id?: number;
}

export default function ProveedorForm({ id }: Props) {
  const router = useRouter();
  const { rol } = useAdminSesion();
  const editando = id != null;
  const autorizado = editando
    ? puedeEditar(rol, 'proveedores')
    : puedeCrear(rol, 'proveedores');

  const cargar = useCallback(
    () =>
      editando && id != null
        ? obtenerProveedorPorId(id)
        : Promise.resolve(null),
    [editando, id]
  );

  const { datos, cargando, error, recargar } = useAdminData(cargar);

  const [nombre, setNombre] = useState('');
  const [telefono, setTelefono] = useState('');
  const [mail, setMail] = useState('');
  const [direccion, setDireccion] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [errores, setErrores] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!datos) {
      return;
    }

    setNombre(datos.nombre ?? '');
    setTelefono(datos.telefono ?? '');
    setMail(datos.mail ?? '');
    setDireccion(datos.direccion ?? '');
  }, [datos]);

  const guardar = async () => {
    const nuevos: Record<string, string> = {};

    if (!nombre.trim()) {
      nuevos.nombre = 'El nombre es obligatorio.';
    }

    if (mail.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail.trim())) {
      nuevos.mail = 'Ingresá un correo válido.';
    }

    setErrores(nuevos);

    if (Object.keys(nuevos).length > 0) {
      return;
    }

    const payload: ProveedorCreate = {
      nombre: nombre.trim(),
      telefono: telefono.trim() || null,
      mail: mail.trim() || null,
      direccion: direccion.trim() || null,
    };

    try {
      setGuardando(true);

      if (editando && id != null) {
        await actualizarProveedor(id, payload);
      } else {
        await crearProveedor(payload);
      }

      Alert.alert(
        editando ? 'Proveedor actualizado' : 'Proveedor creado',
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
      'Eliminar proveedor',
      'Si tiene compras asociadas, la API podría impedir la eliminación. ¿Continuar?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await eliminarProveedor(id);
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
          title="Proveedores"
          eyebrow="Tienda"
          onBack={() => router.back()}
        />
        <AdminErrorState mensaje="Tu rol no tiene permisos para modificar proveedores." />
      </AdminScreen>
    );
  }

  if (cargando) {
    return (
      <AdminScreen>
        <AdminHeader
          title={editando ? 'Editar proveedor' : 'Nuevo proveedor'}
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
          title={editando ? 'Editar proveedor' : 'Nuevo proveedor'}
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
        title={editando ? 'Editar proveedor' : 'Nuevo proveedor'}
        subtitle="Datos de contacto y comerciales del proveedor."
        eyebrow="Tienda"
        onBack={() => router.back()}
      />

      <View style={AdminStyles.formCard}>
        <AdminField
          label="Nombre *"
          value={nombre}
          onChangeText={setNombre}
          placeholder="Ej. Distribuidora del Sur"
          error={errores.nombre}
          editable={!guardando}
        />

        <AdminField
          label="Teléfono"
          value={telefono}
          onChangeText={setTelefono}
          placeholder="Ej. 099 123 456"
          keyboardType="phone-pad"
          editable={!guardando}
        />

        <AdminField
          label="Correo"
          value={mail}
          onChangeText={setMail}
          placeholder="Ej. ventas@proveedor.com"
          keyboardType="email-address"
          autoCapitalize="none"
          error={errores.mail}
          editable={!guardando}
        />

        <AdminField
          label="Dirección"
          value={direccion}
          onChangeText={setDireccion}
          placeholder="Dirección comercial"
          multiline
          editable={!guardando}
        />

        <AdminButton
          label={editando ? 'Guardar cambios' : 'Crear proveedor'}
          onPress={guardar}
          loading={guardando}
        />

        {editando && puedeEliminar(rol, 'proveedores') ? (
          <AdminButton
            label="Eliminar proveedor"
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
