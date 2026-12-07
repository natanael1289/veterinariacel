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
import { useAdminSesion } from '../AdminSesion';
import { useAdminData } from '../../../hooks/useAdminData';
import { obtenerCategorias } from '../../../services/categoriaService';
import {
  actualizarProducto,
  crearProducto,
  eliminarProducto,
  obtenerProductoPorId,
  subirImagenProducto,
} from '../../../services/productoService';
import type { ProductoCreate } from '../../../models/producto';
import { AdminStyles } from '../../../styles';
import { formatearMoneda, parseNumero } from '../../../utils/adminFormat';
import {
  puedeCrear,
  puedeEditar,
  puedeEliminar,
  puedeVer,
} from '../../../utils/adminPermissions';

interface Props {
  id?: number;
}

export default function ProductoForm({ id }: Props) {
  const router = useRouter();
  const { rol } = useAdminSesion();
  const editando = id != null;
  const puedeEditarProducto = puedeEditar(rol, 'productos');
  const soloLectura = editando && !puedeEditarProducto;
  const autorizado = editando
    ? puedeVer(rol, 'productos')
    : puedeCrear(rol, 'productos');

  const cargar = useCallback(async () => {
    const [producto, categorias] = await Promise.all([
      editando && id != null
        ? obtenerProductoPorId(id)
        : Promise.resolve(null),
      obtenerCategorias(),
    ]);

    return { producto, categorias };
  }, [editando, id]);

  const { datos, cargando, error, recargar } = useAdminData(cargar);

  const [idCategoria, setIdCategoria] = useState<number | null>(null);
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [costoCompra, setCostoCompra] = useState('');
  const [precioVenta, setPrecioVenta] = useState('');
  const [stock, setStock] = useState('');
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

    const producto = datos.producto;

    if (producto) {
      setIdCategoria(producto.idCategoria ?? null);
      setNombre(producto.nombre ?? '');
      setDescripcion(producto.descripcion ?? '');
      setCostoCompra(String(producto.costoCompra ?? ''));
      setPrecioVenta(String(producto.precioVenta ?? ''));
      setStock(String(producto.stock ?? ''));
      setImagenActual(producto.imageUrl || null);
    } else if (datos.categorias.length > 0) {
      setIdCategoria((actual) => actual ?? datos.categorias[0].idCategoria);
    }
  }, [datos]);

  const opcionesCategoria = (datos?.categorias ?? []).map((categoria) => ({
    id: categoria.idCategoria,
    etiqueta: categoria.nombre,
    descripcion: categoria.descripcion,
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
          await subirImagenProducto(id, seleccionada);
          setImagenActual(seleccionada.uri);
          Alert.alert('Imagen actualizada', 'La imagen se guardó.');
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

  const guardar = async () => {
    const nuevos: Record<string, string> = {};
    const costoNumero = parseNumero(costoCompra);
    const precioNumero = parseNumero(precioVenta);
    const stockNumero = parseNumero(stock);

    if (!nombre.trim()) {
      nuevos.nombre = 'El nombre es obligatorio.';
    }

    if (!idCategoria) {
      nuevos.idCategoria = 'Seleccioná una categoría.';
    }

    if (costoNumero == null || costoNumero <= 0) {
      nuevos.costoCompra = 'Ingresá un costo mayor a cero.';
    }

    if (precioNumero == null || precioNumero <= 0) {
      nuevos.precioVenta = 'Ingresá un precio mayor a cero.';
    }

    if (
      stockNumero == null ||
      !Number.isInteger(stockNumero) ||
      stockNumero < 0
    ) {
      nuevos.stock = 'Ingresá un stock válido (0 o más).';
    }

    setErrores(nuevos);

    if (
      Object.keys(nuevos).length > 0 ||
      !idCategoria ||
      costoNumero == null ||
      precioNumero == null ||
      stockNumero == null
    ) {
      return;
    }

    const payload: ProductoCreate = {
      nombre: nombre.trim(),
      descripcion: descripcion.trim() || null,
      costoCompra: costoNumero,
      precioVenta: precioNumero,
      stock: stockNumero,
      idCategoria,
    };

    try {
      setGuardando(true);

      if (editando && id != null) {
        await actualizarProducto(id, payload);
      } else {
        const creado = await crearProducto(payload);

        if (imagen) {
          try {
            await subirImagenProducto(creado.idProducto, imagen);
          } catch (err) {
            Alert.alert(
              'Producto creado',
              err instanceof Error
                ? `El producto se guardó, pero no se pudo subir la imagen: ${err.message}`
                : 'El producto se guardó, pero no se pudo subir la imagen.'
            );
            router.back();
            return;
          }
        }
      }

      Alert.alert(
        editando ? 'Producto actualizado' : 'Producto creado',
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
      'Eliminar producto',
      'Esta acción no se puede deshacer. ¿Querés continuar?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await eliminarProducto(id);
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
          title="Productos"
          eyebrow="Tienda"
          onBack={() => router.back()}
        />
        <AdminErrorState mensaje="Tu rol no tiene permisos para modificar productos." />
      </AdminScreen>
    );
  }

  if (cargando) {
    return (
      <AdminScreen>
        <AdminHeader
          title={editando ? 'Editar producto' : 'Nuevo producto'}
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
          title={editando ? 'Editar producto' : 'Nuevo producto'}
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
        title={editando ? 'Editar producto' : 'Nuevo producto'}
        subtitle={
          soloLectura
            ? 'Consultá los datos del producto.'
            : 'Precios, stock y categoría del catálogo.'
        }
        eyebrow="Tienda"
        onBack={() => router.back()}
      />

      {soloLectura ? (
        <View style={AdminStyles.infoNote}>
          <Text style={AdminStyles.infoNoteText}>
            Tu rol puede consultar productos, pero no modificarlos.
          </Text>
        </View>
      ) : null}

      <View style={AdminStyles.formCard}>
        <AdminField
          label="Nombre *"
          value={nombre}
          onChangeText={setNombre}
          placeholder="Ej. Alimento balanceado 3 kg"
          error={errores.nombre}
          editable={!soloLectura && !guardando}
        />

        <AdminField
          label="Descripción"
          value={descripcion}
          onChangeText={setDescripcion}
          placeholder="Detalle del producto"
          multiline
          editable={!soloLectura && !guardando}
        />

        <AdminSelect
          label="Categoría *"
          placeholder="Seleccioná una categoría"
          value={idCategoria}
          options={opcionesCategoria}
          onChange={setIdCategoria}
          disabled={soloLectura || guardando}
          error={errores.idCategoria}
          emptyMessage="No hay categorías. Creá una primero."
        />

        <AdminField
          label="Costo de compra *"
          value={costoCompra}
          onChangeText={setCostoCompra}
          placeholder="Ej. 450"
          keyboardType="decimal-pad"
          error={errores.costoCompra}
          editable={!soloLectura && !guardando}
        />

        <AdminField
          label="Precio de venta *"
          value={precioVenta}
          onChangeText={setPrecioVenta}
          placeholder="Ej. 690"
          keyboardType="decimal-pad"
          error={errores.precioVenta}
          editable={!soloLectura && !guardando}
        />

        <AdminField
          label="Stock *"
          value={stock}
          onChangeText={setStock}
          placeholder="Ej. 12"
          keyboardType="number-pad"
          error={errores.stock}
          editable={!soloLectura && !guardando}
        />

        {costoCompra && precioVenta ? (
          <Text style={AdminStyles.helpText}>
            Margen estimado:{' '}
            {formatearMoneda(
              (parseNumero(precioVenta) ?? 0) -
                (parseNumero(costoCompra) ?? 0)
            )}
          </Text>
        ) : null}

        <View style={[AdminStyles.fieldGroup, { marginTop: 12 }]}>
          <Text style={AdminStyles.label}>Imagen</Text>
          <View style={AdminStyles.imageRow}>
            {imagenActual ? (
              <Image
                source={{ uri: imagenActual }}
                style={AdminStyles.imagePreview}
              />
            ) : (
              <View style={AdminStyles.imagePlaceholder}>
                <Text style={AdminStyles.imagePlaceholderText}>▤</Text>
              </View>
            )}

            <View style={AdminStyles.imageActions}>
              <AdminButton
                label={subiendoImagen ? 'Subiendo...' : 'Elegir imagen'}
                variant="secondary"
                onPress={elegirImagen}
                loading={subiendoImagen}
                disabled={soloLectura || guardando}
              />
              {imagenActual ? (
                <Text style={AdminStyles.helpText}>
                  La imagen se actualiza al instante.
                </Text>
              ) : null}
            </View>
          </View>
        </View>

        {soloLectura ? null : (
          <>
            <AdminButton
              label={editando ? 'Guardar cambios' : 'Crear producto'}
              onPress={guardar}
              loading={guardando}
              disabled={subiendoImagen}
            />

            {editando && puedeEliminar(rol, 'productos') ? (
              <AdminButton
                label="Eliminar producto"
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
