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
import SelectorFecha from '../../SelectorFecha';
import { useAdminSesion } from '../AdminSesion';
import { useAdminData } from '../../../hooks/useAdminData';
import {
  actualizarGasto,
  crearGasto,
  eliminarGasto,
  obtenerGastoPorId,
} from '../../../services/gastoService';
import { TIPOS_GASTO, type GastoCreate } from '../../../models/gasto';
import { AdminStyles } from '../../../styles';
import {
  fechaISO,
  fechaParaInput,
  parseNumero,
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

export default function GastoForm({ id }: Props) {
  const router = useRouter();
  const { rol } = useAdminSesion();
  const editando = id != null;
  const puedeEditarGasto = puedeEditar(rol, 'gastos');
  const soloLectura = editando && !puedeEditarGasto;
  const autorizado = editando
    ? puedeVer(rol, 'gastos')
    : puedeCrear(rol, 'gastos');

  const cargar = useCallback(
    () =>
      editando && id != null
        ? obtenerGastoPorId(id)
        : Promise.resolve(null),
    [editando, id]
  );

  const { datos, cargando, error, recargar } = useAdminData(cargar);

  const [fecha, setFecha] = useState('');
  const [concepto, setConcepto] = useState('');
  const [importe, setImporte] = useState('');
  const [tipoGasto, setTipoGasto] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [errores, setErrores] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!datos) {
      return;
    }

    setFecha(fechaParaInput(datos.fecha));
    setConcepto(datos.concepto ?? '');
    setImporte(String(datos.importe));
    setTipoGasto(datos.tipoGasto);
  }, [datos]);

  useEffect(() => {
    if (datos) {
      return;
    }

    setFecha((actual) => actual || fechaISO(new Date()));
    setTipoGasto((actual) => actual ?? TIPOS_GASTO[0]);
  }, [datos]);

  const tipos = TIPOS_GASTO.includes(
    (tipoGasto ?? '') as (typeof TIPOS_GASTO)[number]
  )
    ? [...TIPOS_GASTO]
    : tipoGasto
      ? [tipoGasto, ...TIPOS_GASTO]
      : [...TIPOS_GASTO];

  const opcionesTipo = tipos.map((tipo) => ({
    id: tipo,
    etiqueta: tipo,
  }));

  const guardar = async () => {
    const nuevos: Record<string, string> = {};
    const importeNumero = parseNumero(importe);

    if (!fecha) {
      nuevos.fecha = 'Seleccioná la fecha del gasto.';
    }

    if (!concepto.trim()) {
      nuevos.concepto = 'El concepto es obligatorio.';
    }

    if (importeNumero == null || importeNumero <= 0) {
      nuevos.importe = 'Ingresá un importe mayor a cero.';
    }

    if (!tipoGasto) {
      nuevos.tipoGasto = 'Seleccioná el tipo de gasto.';
    }

    setErrores(nuevos);

    if (
      Object.keys(nuevos).length > 0 ||
      importeNumero == null ||
      !tipoGasto
    ) {
      return;
    }

    const payload: GastoCreate = {
      fecha,
      concepto: concepto.trim(),
      importe: importeNumero,
      tipoGasto,
    };

    try {
      setGuardando(true);

      if (editando && id != null) {
        await actualizarGasto(id, payload);
      } else {
        await crearGasto(payload);
      }

      Alert.alert(
        editando ? 'Gasto actualizado' : 'Gasto registrado',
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
      'Eliminar gasto',
      'Esta acción no se puede deshacer. ¿Querés continuar?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await eliminarGasto(id);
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
          title="Gastos"
          eyebrow="Finanzas"
          onBack={() => router.back()}
        />
        <AdminErrorState mensaje="Tu rol no tiene permisos para acceder a los gastos." />
      </AdminScreen>
    );
  }

  if (cargando) {
    return (
      <AdminScreen>
        <AdminHeader
          title={editando ? 'Editar gasto' : 'Nuevo gasto'}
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
          title={editando ? 'Editar gasto' : 'Nuevo gasto'}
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
        title={editando ? 'Editar gasto' : 'Nuevo gasto'}
        subtitle={
          soloLectura
            ? 'Consultá los datos del gasto registrado.'
            : 'Registrá un egreso operativo de la clínica.'
        }
        eyebrow="Finanzas"
        onBack={() => router.back()}
      />

      {soloLectura ? (
        <View style={AdminStyles.infoNote}>
          <Text style={AdminStyles.infoNoteText}>
            Tu rol puede consultar este gasto, pero no modificarlo.
          </Text>
        </View>
      ) : null}

      <View style={AdminStyles.formCard}>
        <View style={AdminStyles.fieldGroup}>
          <Text style={AdminStyles.label}>Fecha *</Text>
          <View pointerEvents={soloLectura || guardando ? 'none' : 'auto'}>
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

        <AdminSelect
          label="Tipo de gasto *"
          placeholder="Seleccioná el tipo"
          value={tipoGasto}
          options={opcionesTipo}
          onChange={setTipoGasto}
          disabled={soloLectura || guardando}
          error={errores.tipoGasto}
          emptyMessage="No hay tipos de gasto disponibles."
        />

        <AdminField
          label="Concepto *"
          value={concepto}
          onChangeText={setConcepto}
          placeholder="Ej. Compra de insumos de limpieza"
          maxLength={200}
          error={errores.concepto}
          editable={!soloLectura && !guardando}
        />

        <AdminField
          label="Importe *"
          value={importe}
          onChangeText={setImporte}
          placeholder="Ej. 1500"
          keyboardType="decimal-pad"
          error={errores.importe}
          editable={!soloLectura && !guardando}
        />

        {soloLectura ? null : (
          <>
            <AdminButton
              label={editando ? 'Guardar cambios' : 'Registrar gasto'}
              onPress={guardar}
              loading={guardando}
            />

            {editando && puedeEliminar(rol, 'gastos') ? (
              <AdminButton
                label="Eliminar gasto"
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
