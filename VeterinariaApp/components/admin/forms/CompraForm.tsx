/* eslint-disable react-hooks/set-state-in-effect -- el formulario se hidrata con los datos del servidor */
import { useCallback, useEffect, useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import AdminButton from '../AdminButton';
import AdminErrorState from '../AdminErrorState';
import AdminHeader from '../AdminHeader';
import AdminLoading from '../AdminLoading';
import AdminScreen from '../AdminScreen';
import AdminSelect from '../AdminSelect';
import SelectorFecha from '../../SelectorFecha';
import { useAdminSesion } from '../AdminSesion';
import { useAdminData } from '../../../hooks/useAdminData';
import { obtenerProveedores } from '../../../services/proveedorService';
import {
  actualizarCompra,
  crearCompra,
  eliminarCompra,
  obtenerCompraPorId,
} from '../../../services/compraService';
import {
  eliminarDetalleCompra,
  obtenerDetallesCompra,
} from '../../../services/detalleCompraService';
import type { DetalleCompra } from '../../../models/detalleCompra';
import { AdminStyles } from '../../../styles';
import {
  fechaISO,
  fechaParaInput,
  formatearFecha,
  formatearMoneda,
} from '../../../utils/adminFormat';
import {
  puedeCrear,
  puedeEditar,
  puedeEliminar,
  puedeVer,
} from '../../../utils/adminPermissions';

interface Props {
  id?: number;
}

export default function CompraForm({ id }: Props) {
  const router = useRouter();
  const { rol } = useAdminSesion();
  const editando = id != null;
  const puedeEditarCompra = puedeEditar(rol, 'compras');
  const autorizado = editando
    ? puedeVer(rol, 'compras')
    : puedeCrear(rol, 'compras');

  const cargar = useCallback(async () => {
    const [compra, proveedores, detalles] = await Promise.all([
      editando && id != null
        ? obtenerCompraPorId(id)
        : Promise.resolve(null),
      obtenerProveedores(),
      editando && id != null
        ? obtenerDetallesCompra()
        : Promise.resolve<DetalleCompra[]>([]),
    ]);

    return {
      compra,
      proveedores,
      detalles:
        id != null
          ? detalles.filter((detalle) => detalle.idCompra === id)
          : [],
    };
  }, [editando, id]);

  const { datos, cargando, error, recargar } = useAdminData(cargar);

  const [idProveedor, setIdProveedor] = useState<number | null>(null);
  const [fecha, setFecha] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [errores, setErrores] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!datos) {
      return;
    }

    if (datos.compra) {
      setIdProveedor(datos.compra.idProveedor);
      setFecha(fechaParaInput(datos.compra.fecha));
      return;
    }

    setIdProveedor(
      (actual) => actual ?? datos.proveedores[0]?.idProveedor ?? null
    );
    setFecha((actual) => actual || fechaISO(new Date()));
  }, [datos]);

  const opcionesProveedor = (datos?.proveedores ?? []).map((proveedor) => ({
    id: proveedor.idProveedor,
    etiqueta: proveedor.nombre,
    descripcion: proveedor.telefono || proveedor.mail || null,
  }));

  const tieneDetalles = (datos?.detalles ?? []).length > 0;

  const guardar = async () => {
    const nuevos: Record<string, string> = {};

    if (!idProveedor) {
      nuevos.idProveedor = 'Seleccioná el proveedor.';
    }

    if (!fecha) {
      nuevos.fecha = 'Seleccioná la fecha de la compra.';
    }

    setErrores(nuevos);

    if (Object.keys(nuevos).length > 0 || !idProveedor) {
      return;
    }

    try {
      setGuardando(true);

      if (editando && id != null) {
        await actualizarCompra(id, {
          fecha,
          total: datos?.compra?.total ?? 0,
          idProveedor,
        });

        Alert.alert(
          'Compra actualizada',
          'Los datos de la cabecera se guardaron correctamente.',
          [{ text: 'Aceptar', onPress: () => router.back() }]
        );
        return;
      }

      const creada = await crearCompra({
        fecha,
        total: 0,
        idProveedor,
      });

      Alert.alert(
        'Compra creada',
        'El total se calcula automáticamente al agregar los productos.',
        [
          {
            text: 'Agregar productos',
            onPress: () => router.replace(`/admin/compras/${creada.idCompra}`),
          },
          {
            text: 'Volver',
            style: 'cancel',
            onPress: () => router.back(),
          },
        ]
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
      'Eliminar compra',
      'Se eliminará la compra y sus productos asociados podrían impedir la operación. ¿Continuar?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await eliminarCompra(id);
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

  const eliminarProducto = (detalle: DetalleCompra) => {
    Alert.alert(
      'Eliminar producto',
      `¿Querés quitar ${detalle.nombreProducto} de la compra? El stock se ajustará.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await eliminarDetalleCompra(detalle.idDetalleCompra);
              recargar();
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
          title="Compras"
          eyebrow="Finanzas"
          onBack={() => router.back()}
        />
        <AdminErrorState mensaje="Tu rol no tiene permisos para acceder a las compras." />
      </AdminScreen>
    );
  }

  if (cargando) {
    return (
      <AdminScreen>
        <AdminHeader
          title={editando ? 'Editar compra' : 'Nueva compra'}
          eyebrow="Finanzas"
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
          title={editando ? 'Editar compra' : 'Nueva compra'}
          eyebrow="Finanzas"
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
        title={editando ? 'Compra' : 'Nueva compra'}
        subtitle={
          editando
            ? 'Cabecera y productos recibidos del proveedor.'
            : 'Elegí el proveedor y la fecha para empezar.'
        }
        eyebrow="Finanzas"
        onBack={() => router.back()}
      />

      {!editando && (datos?.proveedores.length ?? 0) === 0 ? (
        <View style={AdminStyles.infoNote}>
          <Text style={AdminStyles.infoNoteText}>
            No hay proveedores registrados. Creá uno antes de registrar una
            compra.
          </Text>
        </View>
      ) : null}

      <View style={AdminStyles.formCard}>
        <AdminSelect
          label="Proveedor *"
          placeholder="Seleccioná el proveedor"
          value={idProveedor}
          options={opcionesProveedor}
          onChange={setIdProveedor}
          searchable
          disabled={
            guardando || (datos?.proveedores.length ?? 0) === 0
          }
          error={errores.idProveedor}
          emptyMessage="No hay proveedores registrados."
        />

        <View style={AdminStyles.fieldGroup}>
          <Text style={AdminStyles.label}>Fecha *</Text>
          <View pointerEvents={guardando ? 'none' : 'auto'}>
            <SelectorFecha
              value={fecha}
              onChange={setFecha}
              maximumDate={hoy}
              placeholder="Seleccioná la fecha"
            />
          </View>
          {errores.fecha ? (
            <Text style={AdminStyles.fieldError}>{errores.fecha}</Text>
          ) : null}
        </View>

        <View style={AdminStyles.fieldGroup}>
          <Text style={AdminStyles.label}>Total</Text>
          <View style={AdminStyles.input}>
            <Text style={AdminStyles.listValue}>
              {formatearMoneda(datos?.compra?.total ?? 0)}
            </Text>
          </View>
          <Text style={AdminStyles.helpText}>
            El total se calcula automáticamente a partir de los productos de
            la compra.
          </Text>
        </View>

        <AdminButton
          label={editando ? 'Guardar cambios' : 'Crear compra'}
          onPress={guardar}
          loading={guardando}
          disabled={(datos?.proveedores.length ?? 0) === 0}
        />

        {editando && puedeEliminar(rol, 'compras') ? (
          <AdminButton
            label="Eliminar compra"
            variant="danger"
            onPress={eliminar}
            disabled={guardando}
            style={{ marginTop: 10 }}
          />
        ) : null}
      </View>

      {editando && id != null ? (
        <View style={AdminStyles.card}>
          <View style={AdminStyles.rowBetween}>
            <Text style={AdminStyles.sectionTitle}>Productos</Text>

            {puedeEditarCompra ? (
              <AdminButton
                label="+ Agregar"
                compact
                onPress={() =>
                  router.push(`/admin/compras/${id}/detalles/nuevo`)
                }
              />
            ) : null}
          </View>

          {!tieneDetalles ? (
            <Text style={AdminStyles.emptyDescription}>
              Esta compra todavía no tiene productos.
            </Text>
          ) : (
            (datos?.detalles ?? []).map((detalle) => (
              <View key={detalle.idDetalleCompra} style={AdminStyles.listCard}>
                <View style={AdminStyles.listHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={AdminStyles.listTitle}>
                      {detalle.nombreProducto}
                    </Text>
                    <Text style={AdminStyles.listSubtitle}>
                      {detalle.cantidad} ×{' '}
                      {formatearMoneda(detalle.precioCompra)}
                    </Text>
                  </View>
                </View>

                <View style={AdminStyles.listRow}>
                  <Text style={AdminStyles.listLabel}>Subtotal</Text>
                  <Text style={AdminStyles.listValue}>
                    {formatearMoneda(detalle.subtotal)}
                  </Text>
                </View>

                {puedeEditarCompra ? (
                  <View style={AdminStyles.listActions}>
                    <AdminButton
                      label="Editar"
                      variant="secondary"
                      compact
                      onPress={() =>
                        router.push(
                          `/admin/compras/${id}/detalles/${detalle.idDetalleCompra}`
                        )
                      }
                    />

                    {puedeEliminar(rol, 'compras') ? (
                      <AdminButton
                        label="Eliminar"
                        variant="danger"
                        compact
                        onPress={() => eliminarProducto(detalle)}
                      />
                    ) : null}
                  </View>
                ) : null}
              </View>
            ))
          )}

          {editando && datos?.compra ? (
            <View style={AdminStyles.rowBetween}>
              <Text style={AdminStyles.listLabel}>Total actualizado</Text>
              <Text style={AdminStyles.listValue}>
                {formatearMoneda(datos.compra.total)}
              </Text>
            </View>
          ) : null}

          {editando && datos?.compra ? (
            <Text style={AdminStyles.helpText}>
              Compra #{datos.compra.idCompra} · {datos.compra.nombreProveedor}{' '}
              · {formatearFecha(datos.compra.fecha)}
            </Text>
          ) : null}
        </View>
      ) : null}
    </AdminScreen>
  );
}
