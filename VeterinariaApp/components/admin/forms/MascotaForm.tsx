/* eslint-disable react-hooks/set-state-in-effect -- el formulario se hidrata con los datos del servidor */
import { useCallback, useEffect, useState } from 'react';
import { Alert, Image, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';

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
import { obtenerClientes } from '../../../services/clienteService';
import {
  actualizarMascotaAdmin,
  crearMascotaAdmin,
  eliminarMascota,
  obtenerMascotaPorId,
  subirImagenMascota,
} from '../../../services/mascotaService';
import type { MascotaAdminCreate } from '../../../models/mascota';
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

const ESPECIES = [
  'Perro',
  'Gato',
  'Ave',
  'Conejo',
  'Roedor',
  'Reptil',
  'Otro',
];

const SEXOS = ['Macho', 'Hembra', 'No especificado'];

export default function MascotaForm({ id }: Props) {
  const router = useRouter();
  const { rol } = useAdminSesion();
  const editando = id != null;
  const autorizado = editando
    ? puedeEditar(rol, 'mascotas')
    : puedeCrear(rol, 'mascotas');
  const puedeElegirCliente = puedeVer(rol, 'clientes');

  const cargar = useCallback(async () => {
    const [mascota, clientes] = await Promise.all([
      editando && id != null
        ? obtenerMascotaPorId(id)
        : Promise.resolve(null),
      puedeElegirCliente ? obtenerClientes() : Promise.resolve([]),
    ]);

    return { mascota, clientes };
  }, [editando, id, puedeElegirCliente]);

  const { datos, cargando, error, recargar } = useAdminData(cargar);

  const [idCliente, setIdCliente] = useState<number | null>(null);
  const [nombreCliente, setNombreCliente] = useState('');
  const [nombre, setNombre] = useState('');
  const [especie, setEspecie] = useState('');
  const [raza, setRaza] = useState('');
  const [sexo, setSexo] = useState('');
  const [fechaNacimiento, setFechaNacimiento] = useState('');
  const [peso, setPeso] = useState('');
  const [observaciones, setObservaciones] = useState('');
  const [imagen, setImagen] = useState<ImagePicker.ImagePickerAsset | null>(
    null
  );
  const [imagenActual, setImagenActual] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [subiendoImagen, setSubiendoImagen] = useState(false);
  const [errores, setErrores] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!datos) {
      return;
    }

    const mascota = datos.mascota;

    if (mascota) {
      setIdCliente(mascota.idCliente ?? null);
      setNombreCliente(mascota.nombreCliente ?? '');
      setNombre(mascota.nombre ?? '');
      setEspecie(mascota.especie ?? '');
      setRaza(mascota.raza ?? '');
      setSexo(mascota.sexo ?? '');
      setFechaNacimiento(fechaParaInput(mascota.fechaNacimiento));
      setPeso(mascota.peso != null ? String(mascota.peso) : '');
      setObservaciones(mascota.observaciones ?? '');
      setImagenActual(mascota.imageUrl || null);
    } else if (datos.clientes.length > 0) {
      setIdCliente((actual) => actual ?? datos.clientes[0].idCliente);
    }
  }, [datos]);

  const opcionesCliente = (datos?.clientes ?? []).map((cliente) => ({
    id: cliente.idCliente,
    etiqueta: `${cliente.nombre} ${cliente.apellido}`.trim(),
    descripcion: [cliente.documento, cliente.telefono]
      .filter(Boolean)
      .join(' · '),
  }));

  const opcionesEspecie = ESPECIES.map((opcion) => ({
    id: opcion,
    etiqueta: opcion,
  }));

  const opcionesSexo = SEXOS.map((opcion) => ({
    id: opcion,
    etiqueta: opcion,
  }));

  const elegirImagen = async () => {
    try {
      const permiso = await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permiso.granted) {
        Alert.alert(
          'Permiso necesario',
          'Habilitá el acceso a las fotos para elegir una imagen.'
        );
        return;
      }

      const resultado = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (resultado.canceled || !resultado.assets?.length) {
        return;
      }

      const seleccionada = resultado.assets[0];

      if (editando && id != null) {
        try {
          setSubiendoImagen(true);
          await subirImagenMascota(id, seleccionada);
          setImagenActual(seleccionada.uri);
          Alert.alert('Fotografía actualizada', 'La imagen se guardó.');
        } finally {
          setSubiendoImagen(false);
        }
        return;
      }

      setImagen(seleccionada);
      setImagenActual(seleccionada.uri);
    } catch (err) {
      Alert.alert(
        'No se pudo subir la imagen',
        err instanceof Error ? err.message : 'Intentá nuevamente.'
      );
    }
  };

  const validar = (): boolean => {
    const nuevos: Record<string, string> = {};
    const pesoNumero = parseNumero(peso);

    if (!idCliente) {
      nuevos.idCliente = 'Seleccioná el cliente dueño de la mascota.';
    }

    if (!nombre.trim()) {
      nuevos.nombre = 'El nombre es obligatorio.';
    }

    if (!especie.trim()) {
      nuevos.especie = 'La especie es obligatoria.';
    }

    if (peso.trim() && (pesoNumero == null || pesoNumero <= 0)) {
      nuevos.peso = 'Ingresá un peso mayor a cero.';
    }

    setErrores(nuevos);
    return Object.keys(nuevos).length === 0;
  };

  const guardar = async () => {
    if (!validar() || !idCliente) {
      return;
    }

    const payload: MascotaAdminCreate = {
      idCliente,
      nombre: nombre.trim(),
      especie: especie.trim(),
      raza: raza.trim() || null,
      sexo: sexo.trim() || null,
      fechaNacimiento: fechaNacimiento.trim() || null,
      peso: parseNumero(peso),
      observaciones: observaciones.trim() || null,
    };

    try {
      setGuardando(true);

      if (editando && id != null) {
        await actualizarMascotaAdmin(id, payload);
      } else {
        const creada = await crearMascotaAdmin(payload);

        if (imagen) {
          try {
            await subirImagenMascota(creada.idMascota, imagen);
          } catch (err) {
            Alert.alert(
              'Mascota registrada',
              err instanceof Error
                ? `La mascota se guardó, pero no se pudo subir la foto: ${err.message}`
                : 'La mascota se guardó, pero no se pudo subir la foto.'
            );
            router.back();
            return;
          }
        }
      }

      Alert.alert(
        editando ? 'Mascota actualizada' : 'Mascota registrada',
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
      'Eliminar mascota',
      'Esta acción no se puede deshacer. ¿Querés continuar?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await eliminarMascota(id);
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
          title="Mascotas"
          eyebrow="Operación diaria"
          onBack={() => router.back()}
        />
        <AdminErrorState mensaje="Tu rol no tiene permisos para modificar mascotas." />
      </AdminScreen>
    );
  }

  if (cargando) {
    return (
      <AdminScreen>
        <AdminHeader
          title={editando ? 'Editar mascota' : 'Nueva mascota'}
          eyebrow="Operación diaria"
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
          title={editando ? 'Editar mascota' : 'Nueva mascota'}
          eyebrow="Operación diaria"
          onBack={() => router.back()}
        />
        <AdminErrorState mensaje={error} onRetry={recargar} />
      </AdminScreen>
    );
  }

  const hoy = new Date();
  hoy.setHours(23, 59, 59, 999);

  return (
    <AdminScreen>
      <AdminHeader
        title={editando ? 'Editar mascota' : 'Nueva mascota'}
        subtitle="Datos del paciente y su dueño."
        eyebrow="Operación diaria"
        onBack={() => router.back()}
      />

      <View style={AdminStyles.formCard}>
        {puedeElegirCliente ? (
          <AdminSelect
            label="Cliente *"
            placeholder="Seleccioná el dueño"
            value={idCliente}
            options={opcionesCliente}
            onChange={setIdCliente}
            searchable
            disabled={guardando}
            error={errores.idCliente}
            emptyMessage="No hay clientes registrados. Creá uno primero."
          />
        ) : (
          <View style={AdminStyles.fieldGroup}>
            <Text style={AdminStyles.label}>Cliente</Text>
            <View style={AdminStyles.selectField}>
              <Text style={AdminStyles.selectValue}>
                {nombreCliente || 'Cliente asignado'}
              </Text>
            </View>
          </View>
        )}

        <AdminField
          label="Nombre *"
          value={nombre}
          onChangeText={setNombre}
          placeholder="Nombre de la mascota"
          error={errores.nombre}
          editable={!guardando}
        />

        <AdminSelect
          label="Especie *"
          placeholder="Seleccioná una especie"
          value={especie || null}
          options={opcionesEspecie}
          onChange={setEspecie}
          disabled={guardando}
          error={errores.especie}
        />

        <AdminField
          label="Raza"
          value={raza}
          onChangeText={setRaza}
          placeholder="Ej. Mestizo"
          editable={!guardando}
        />

        <AdminSelect
          label="Sexo"
          placeholder="Seleccioná el sexo"
          value={sexo || null}
          options={opcionesSexo}
          onChange={(valor) =>
            setSexo(valor === 'No especificado' ? '' : valor)
          }
          disabled={guardando}
        />

        <View style={AdminStyles.fieldGroup}>
          <Text style={AdminStyles.label}>Fecha de nacimiento</Text>
          <View pointerEvents={guardando ? 'none' : 'auto'}>
            <SelectorFecha
              value={fechaNacimiento}
              onChange={setFechaNacimiento}
              maximumDate={hoy}
              placeholder="Seleccioná la fecha"
            />
          </View>
        </View>

        <AdminField
          label="Peso (kg)"
          value={peso}
          onChangeText={setPeso}
          placeholder="Ej. 8.5"
          keyboardType="decimal-pad"
          error={errores.peso}
          editable={!guardando}
        />

        <AdminField
          label="Observaciones"
          value={observaciones}
          onChangeText={setObservaciones}
          placeholder="Información clínica adicional"
          multiline
          editable={!guardando}
        />

        <View style={AdminStyles.fieldGroup}>
          <Text style={AdminStyles.label}>Fotografía</Text>
          <View style={AdminStyles.imageRow}>
            {imagenActual ? (
              <Image
                source={{ uri: imagenActual }}
                style={AdminStyles.imagePreview}
              />
            ) : (
              <View style={AdminStyles.imagePlaceholder}>
                <Text style={AdminStyles.imagePlaceholderText}>🐾</Text>
              </View>
            )}

            <View style={AdminStyles.imageActions}>
              <AdminButton
                label={subiendoImagen ? 'Subiendo...' : 'Elegir foto'}
                variant="secondary"
                onPress={elegirImagen}
                loading={subiendoImagen}
                disabled={guardando}
              />
              {imagenActual ? (
                <Text style={AdminStyles.helpText}>
                  La imagen se actualiza al instante.
                </Text>
              ) : null}
            </View>
          </View>
        </View>

        <AdminButton
          label={editando ? 'Guardar cambios' : 'Registrar mascota'}
          onPress={guardar}
          loading={guardando}
          disabled={subiendoImagen}
        />

        {editando && puedeEliminar(rol, 'mascotas') ? (
          <AdminButton
            label="Eliminar mascota"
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
