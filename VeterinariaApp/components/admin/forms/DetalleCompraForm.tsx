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
import { useAdminSesion } from '../AdminSesion';
import { useAdminData } from '../../../hooks/useAdminData';
import { obtenerProductosAdmin } from '../../../services/productoService';
import {
  actualizarDetalleCompra,
  crearDetalleCompra,
  eliminarDetalleCompra,
  obtenerDetalleCompraPorId,
} from '../../../services/detalleCompraService';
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
  idCompra: number;
  idDetalle?: number;
}

export default function DetalleCompraForm({ idCompra, idDetalle }: Props) {
  const router = useRouter();
  const { rol } = useAdminSesion();
  const editando = idDetalle != null;
  const autorizado = editando
    ? puedeEditar(rol, 'compras')
    : puedeCrear(rol, 'compras');

  const cargar = useCallback(async () => {
    const [detalle, productos] = await Promise.all([
      editando && idDetalle != null
        ? obtenerDetalleCompraPorId(idDetalle)
        : Promise.resolve(null),
      obtenerProductosAdmin(),
    ]);

    return { detalle, productos };
  }, [editando, idDetalle]);

  const { datos, cargando, error, recargar } = useAdminData(cargar);

  const [idProducto, setIdProducto] = useState<number | null>(null);
  const [cantidad, setCantidad] = useState('1');
  const [precioCompra, setPrecioCompra] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [errores, setErrores] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!datos) {
      return;
    }

    if (datos.detalle) {
      setIdProducto(datos.detalle.idProducto);
      setCantidad(String(datos.detalle.cantidad));
      setPrecioCompra(String(datos.detalle.precioCompra));
      return;
    }

    const producto = datos.productos[0];

    setIdProducto((actual) => actual ?? producto?.idProducto ?? null);
    setPrecioCompra((actual) =>
      actual || (producto ? String(producto.costoCompra) : '')
    );
  }, [datos]);

  const opcionesProducto = (datos?.productos ?? []).map((producto) => ({
    id: producto.idProducto,
    etiqueta: producto.nombre,
    descripcion: `Stock: ${producto.stock} · Costo: ${formatearMoneda(
      producto.costoCompra
    )}`,
  }));

  const seleccionarProducto = (valor: number) => {
    setIdProducto(valor);

    const producto = datos?.productos.find(
      (item) => item.idProducto === valor
    );

    if (producto) {
      setPrecioCompra(String(producto.costoCompra));
    }
  };

  const guardar = async () => {
    const nuevos: Record<string, string> = {};
    const cantidadNumero = parseNumero(cantidad);
    const precioNumero = parseNumero(precioCompra);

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

    if (precioNumero == null || precioNumero <= 0) {
      nuevos.precioCompra = 'Ingresá un precio de compra mayor a cero.';
    }

    setErrores(nuevos);

    if (
      Object.keys(nuevos).length > 0 ||
      !idProducto ||
      cantidadNumero == null ||
      precioNumero == null
    ) {
      return;
    }

    const datosComunes = {
      idCompra,
      idProducto,
      cantidad: cantidadNumero,
      precioCompra: precioNumero,
    };

    try {
      setGuardando(true);

      if (editando && idDetalle != null) {
        await actualizarDetalleCompra(idDetalle, datosComunes);
      } else {
        await crearDetalleCompra(datosComunes);
      }

      Alert.alert(
        editando ? 'Producto actualizado' : 'Producto agregado',
        'El total de la compra y el stock se actualizaron correctamente.',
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
      'Eliminar producto',
      'Se descontará del stock la cantidad recibida. ¿Querés continuar?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await eliminarDetalleCompra(idDetalle);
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
          title="Producto de compra"
          eyebrow="Compras"
          onBack={() => router.back()}
        />
        <AdminErrorState mensaje="Tu rol no tiene permisos para modificar los productos de la compra." />
      </AdminScreen>
    );
  }

  if (cargando) {
    return (
      <AdminScreen>
        <AdminHeader
          title={editando ? 'Editar producto' : 'Nuevo producto'}
          eyebrow="Compras"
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
          title={editando ? 'Editar producto' : 'Nuevo producto'}
          eyebrow="Compras"
          onBack={() => router.back()}
        />
        <AdminErrorState mensaje={error} onRetry={recargar} />
      </AdminScreen>
    );
  }

  return (
    <AdminScreen>
      <AdminHeader
        title={editando ? 'Editar producto' : 'Nuevo producto'}
        subtitle={`Compra #${idCompra} · Producto, cantidad y precio recibido.`}
        eyebrow="Compras"
        onBack={() => router.back()}
      />

      {!editando && (datos?.productos.length ?? 0) === 0 ? (
        <View style={AdminStyles.infoNote}>
          <Text style={AdminStyles.infoNoteText}>
            No hay productos cargados. Creá un producto antes de registrar la
            compra.
          </Text>
        </View>
      ) : null}

      <View style={AdminStyles.formCard}>
        <AdminSelect
          label="Producto *"
          placeholder="Seleccioná el producto"
          value={idProducto}
          options={opcionesProducto}
          onChange={seleccionarProducto}
          searchable
          disabled={guardando}
          error={errores.idProducto}
          emptyMessage="No hay productos cargados."
        />

        <AdminField
          label="Cantidad *"
          value={cantidad}
          onChangeText={setCantidad}
          placeholder="Ej. 10"
          keyboardType="number-pad"
          error={errores.cantidad}
          editable={!guardando}
        />

        <AdminField
          label="Precio de compra unitario *"
          value={precioCompra}
          onChangeText={setPrecioCompra}
          placeholder="Ej. 250"
          keyboardType="decimal-pad"
          error={errores.precioCompra}
          editable={!guardando}
        />

        <AdminButton
          label={editando ? 'Guardar cambios' : 'Agregar producto'}
          onPress={guardar}
          loading={guardando}
          disabled={(datos?.productos.length ?? 0) === 0}
        />

        {editando && puedeEliminar(rol, 'compras') ? (
          <AdminButton
            label="Eliminar producto"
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
