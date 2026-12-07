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
import AdminSelect from '../AdminSelect';
import { useAdminSesion } from '../AdminSesion';
import { useAdminData } from '../../../hooks/useAdminData';
import { obtenerProductosAdmin } from '../../../services/productoService';
import {
  actualizarDetalleReceta,
  crearDetalleReceta,
  eliminarDetalleReceta,
  obtenerDetalleRecetaPorId,
} from '../../../services/detalleRecetaService';
import { AdminStyles } from '../../../styles';
import {
  formatearMoneda,
  parseNumero,
} from '../../../utils/adminFormat';
import {
  puedeCrear,
  puedeEditar,
  puedeEliminar,
} from '../../../utils/adminPermissions';

interface Props {
  idReceta: number;
  idDetalle?: number;
}

export default function DetalleRecetaForm({ idReceta, idDetalle }: Props) {
  const router = useRouter();
  const { rol } = useAdminSesion();
  const editando = idDetalle != null;
  const autorizado = editando
    ? puedeEditar(rol, 'recetas')
    : puedeCrear(rol, 'recetas');

  const cargar = useCallback(async () => {
    const [detalle, productos] = await Promise.all([
      editando && idDetalle != null
        ? obtenerDetalleRecetaPorId(idDetalle)
        : Promise.resolve(null),
      obtenerProductosAdmin(),
    ]);

    return { detalle, productos };
  }, [editando, idDetalle]);

  const { datos, cargando, error, recargar } = useAdminData(cargar);

  const [idProducto, setIdProducto] = useState<number | null>(null);
  const [cantidad, setCantidad] = useState('1');
  const [dosis, setDosis] = useState('');
  const [frecuencia, setFrecuencia] = useState('');
  const [duracion, setDuracion] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [errores, setErrores] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!datos) {
      return;
    }

    if (datos.detalle) {
      setIdProducto(datos.detalle.idProducto);
      setCantidad(String(datos.detalle.cantidad));
      setDosis(datos.detalle.dosis ?? '');
      setFrecuencia(datos.detalle.frecuencia ?? '');
      setDuracion(datos.detalle.duracion ?? '');
      return;
    }

    setIdProducto(
      (actual) => actual ?? datos.productos[0]?.idProducto ?? null
    );
  }, [datos]);

  const opcionesProducto = (datos?.productos ?? []).map((producto) => ({
    id: producto.idProducto,
    etiqueta: producto.nombre,
    descripcion: `Stock: ${producto.stock} · ${formatearMoneda(
      producto.precioVenta
    )}`,
  }));

  const guardar = async () => {
    const nuevos: Record<string, string> = {};
    const cantidadNumero = parseNumero(cantidad);

    if (!idProducto) {
      nuevos.idProducto = 'Seleccioná el producto.';
    }

    if (
      cantidadNumero == null ||
      !Number.isInteger(cantidadNumero) ||
      cantidadNumero < 1
    ) {
      nuevos.cantidad = 'La cantidad debe ser un número entero mayor a cero.';
    }

    setErrores(nuevos);

    if (
      Object.keys(nuevos).length > 0 ||
      !idProducto ||
      cantidadNumero == null
    ) {
      return;
    }

    const datosComunes = {
      idProducto,
      cantidad: cantidadNumero,
      dosis: dosis.trim() || null,
      frecuencia: frecuencia.trim() || null,
      duracion: duracion.trim() || null,
    };

    try {
      setGuardando(true);

      if (editando && idDetalle != null) {
        await actualizarDetalleReceta(idDetalle, datosComunes);
      } else {
        await crearDetalleReceta({ ...datosComunes, idReceta });
      }

      Alert.alert(
        editando ? 'Medicamento actualizado' : 'Medicamento agregado',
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
    if (!editando || idDetalle == null) {
      return;
    }

    Alert.alert(
      'Eliminar medicamento',
      'Esta acción no se puede deshacer. ¿Querés continuar?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await eliminarDetalleReceta(idDetalle);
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
          title="Medicamento"
          eyebrow="Recetas"
          onBack={() => router.back()}
        />
        <AdminErrorState mensaje="Tu rol no tiene permisos para modificar los medicamentos de la receta." />
      </AdminScreen>
    );
  }

  if (cargando) {
    return (
      <AdminScreen>
        <AdminHeader
          title={editando ? 'Editar medicamento' : 'Nuevo medicamento'}
          eyebrow="Recetas"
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
          title={editando ? 'Editar medicamento' : 'Nuevo medicamento'}
          eyebrow="Recetas"
          onBack={() => router.back()}
        />
        <AdminErrorState mensaje={error} onRetry={recargar} />
      </AdminScreen>
    );
  }

  return (
    <AdminScreen>
      <AdminHeader
        title={editando ? 'Editar medicamento' : 'Nuevo medicamento'}
        subtitle={`Receta #${idReceta} · Producto, cantidad y forma de uso.`}
        eyebrow="Recetas"
        onBack={() => router.back()}
      />

      <View style={AdminStyles.formCard}>
        <AdminSelect
          label="Producto *"
          placeholder="Seleccioná el producto"
          value={idProducto}
          options={opcionesProducto}
          onChange={setIdProducto}
          searchable
          disabled={guardando}
          error={errores.idProducto}
          emptyMessage="No hay productos cargados."
        />

        <AdminField
          label="Cantidad *"
          value={cantidad}
          onChangeText={setCantidad}
          placeholder="Ej. 1"
          keyboardType="number-pad"
          error={errores.cantidad}
          editable={!guardando}
        />

        <AdminField
          label="Dosis"
          value={dosis}
          onChangeText={setDosis}
          placeholder="Ej. 1 comprimido"
          maxLength={100}
          editable={!guardando}
        />

        <AdminField
          label="Frecuencia"
          value={frecuencia}
          onChangeText={setFrecuencia}
          placeholder="Ej. Cada 12 horas"
          maxLength={100}
          editable={!guardando}
        />

        <AdminField
          label="Duración"
          value={duracion}
          onChangeText={setDuracion}
          placeholder="Ej. 7 días"
          maxLength={100}
          editable={!guardando}
        />

        <AdminButton
          label={editando ? 'Guardar cambios' : 'Agregar medicamento'}
          onPress={guardar}
          loading={guardando}
        />

        {editando && puedeEliminar(rol, 'recetas') ? (
          <AdminButton
            label="Eliminar medicamento"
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
