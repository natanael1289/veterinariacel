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
  actualizarClienteAdmin,
  crearCliente,
  eliminarCliente,
  obtenerClientePorId,
} from '../../../services/clienteService';
import type { ClienteCreate } from '../../../models/cliente';
import { AdminStyles } from '../../../styles';
import {
  puedeCrear,
  puedeEditar,
  puedeEliminar,
  puedeVer,
} from '../../../utils/adminPermissions';

interface Props {
  id?: number;
}

export default function ClienteForm({ id }: Props) {
  const router = useRouter();
  const { rol } = useAdminSesion();
  const editando = id != null;
  const puedeEditarCliente = puedeEditar(rol, 'clientes');
  const soloLectura = editando && !puedeEditarCliente;
  const autorizado = editando
    ? puedeVer(rol, 'clientes')
    : puedeCrear(rol, 'clientes');

  const cargar = useCallback(
    () =>
      editando && id != null
        ? obtenerClientePorId(id)
        : Promise.resolve(null),
    [editando, id]
  );

  const { datos, cargando, error, recargar } = useAdminData(cargar);

  const [nombre, setNombre] = useState('');
  const [segundoNombre, setSegundoNombre] = useState('');
  const [apellido, setApellido] = useState('');
  const [segundoApellido, setSegundoApellido] = useState('');
  const [documento, setDocumento] = useState('');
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
    setSegundoNombre(datos.segundoNombre ?? '');
    setApellido(datos.apellido ?? '');
    setSegundoApellido(datos.segundoApellido ?? '');
    setDocumento(datos.documento ?? '');
    setTelefono(datos.telefono ?? '');
    setMail(datos.mail ?? '');
    setDireccion(datos.direccion ?? '');
  }, [datos]);

  const validar = (): boolean => {
    const nuevos: Record<string, string> = {};

    if (!nombre.trim()) {
      nuevos.nombre = 'El nombre es obligatorio.';
    }

    if (!apellido.trim()) {
      nuevos.apellido = 'El apellido es obligatorio.';
    }

    if (!telefono.trim()) {
      nuevos.telefono = 'El teléfono es obligatorio.';
    }

    if (mail.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail.trim())) {
      nuevos.mail = 'Ingresá un correo válido.';
    }

    setErrores(nuevos);
    return Object.keys(nuevos).length === 0;
  };

  const guardar = async () => {
    if (!validar()) {
      return;
    }

    const payload: ClienteCreate = {
      nombre: nombre.trim(),
      segundoNombre: segundoNombre.trim() || null,
      apellido: apellido.trim(),
      segundoApellido: segundoApellido.trim() || null,
      documento: documento.trim() || null,
      telefono: telefono.trim(),
      mail: mail.trim() || null,
      direccion: direccion.trim() || null,
    };

    try {
      setGuardando(true);

      if (editando && id != null) {
        await actualizarClienteAdmin(id, payload);
      } else {
        await crearCliente(payload);
      }

      Alert.alert(
        editando ? 'Cliente actualizado' : 'Cliente registrado',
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
      'Eliminar cliente',
      'Esta acción no se puede deshacer. ¿Querés continuar?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await eliminarCliente(id);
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
          title="Clientes"
          eyebrow="Gestión"
          onBack={() => router.back()}
        />
        <AdminErrorState mensaje="Tu rol no tiene permisos para modificar clientes." />
      </AdminScreen>
    );
  }

  if (cargando) {
    return (
      <AdminScreen>
        <AdminHeader
          title={editando ? 'Editar cliente' : 'Nuevo cliente'}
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
          title={editando ? 'Editar cliente' : 'Nuevo cliente'}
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
        title={editando ? 'Editar cliente' : 'Nuevo cliente'}
        subtitle={
          soloLectura
            ? 'Consultá los datos del cliente.'
            : 'Completá los datos personales y de contacto.'
        }
        eyebrow="Gestión"
        onBack={() => router.back()}
      />

      {soloLectura ? (
        <View style={AdminStyles.infoNote}>
          <Text style={AdminStyles.infoNoteText}>
            Tu rol puede consultar clientes, pero no editarlos.
          </Text>
        </View>
      ) : null}

      <View style={AdminStyles.formCard}>
        <AdminField
          label="Nombre *"
          value={nombre}
          onChangeText={setNombre}
          placeholder="Ej. Ana"
          error={errores.nombre}
          editable={!soloLectura && !guardando}
        />

        <AdminField
          label="Segundo nombre"
          value={segundoNombre}
          onChangeText={setSegundoNombre}
          placeholder="Opcional"
          editable={!soloLectura && !guardando}
        />

        <AdminField
          label="Apellido *"
          value={apellido}
          onChangeText={setApellido}
          placeholder="Ej. Rodríguez"
          error={errores.apellido}
          editable={!soloLectura && !guardando}
        />

        <AdminField
          label="Segundo apellido"
          value={segundoApellido}
          onChangeText={setSegundoApellido}
          placeholder="Opcional"
          editable={!soloLectura && !guardando}
        />

        <AdminField
          label="Documento"
          value={documento}
          onChangeText={setDocumento}
          placeholder="Cédula o pasaporte"
          editable={!soloLectura && !guardando}
        />

        <AdminField
          label="Teléfono *"
          value={telefono}
          onChangeText={setTelefono}
          placeholder="Ej. 099 123 456"
          keyboardType="phone-pad"
          error={errores.telefono}
          editable={!soloLectura && !guardando}
        />

        <AdminField
          label="Correo electrónico"
          value={mail}
          onChangeText={setMail}
          placeholder="cliente@correo.com"
          keyboardType="email-address"
          autoCapitalize="none"
          error={errores.mail}
          editable={!soloLectura && !guardando}
        />

        <AdminField
          label="Dirección"
          value={direccion}
          onChangeText={setDireccion}
          placeholder="Calle, número y ciudad"
          editable={!soloLectura && !guardando}
        />

        {soloLectura ? null : (
          <>
            <AdminButton
              label={editando ? 'Guardar cambios' : 'Registrar cliente'}
              onPress={guardar}
              loading={guardando}
              style={{ marginTop: 4 }}
            />

            {editando && puedeEliminar(rol, 'clientes') ? (
              <AdminButton
                label="Eliminar cliente"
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
