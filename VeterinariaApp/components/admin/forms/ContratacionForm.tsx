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
import SelectorFecha from '../../SelectorFecha';
import { useAdminSesion } from '../AdminSesion';
import { useAdminData } from '../../../hooks/useAdminData';
import { obtenerEmpleadoPorId } from '../../../services/empleadoService';
import {
  actualizarContratacion,
  crearContratacion,
  obtenerContratacionPorId,
} from '../../../services/contratacionService';
import type { Empleado } from '../../../models/empleado';
import type { Contratacion } from '../../../models/contratacion';
import { AdminStyles } from '../../../styles';
import {
  fechaISO,
  fechaParaInput,
  parseNumero,
} from '../../../utils/adminFormat';
import {
  puedeCrear,
  puedeEditar,
} from '../../../utils/adminPermissions';

interface Props {
  idEmpleado: number;
  idContratacion?: number;
}

interface DatosFormulario {
  empleado: Empleado | null;
  contratacion: Contratacion | null;
}

export default function ContratacionForm({
  idEmpleado,
  idContratacion,
}: Props) {
  const router = useRouter();
  const { rol } = useAdminSesion();
  const editando = idContratacion != null;
  const autorizado = editando
    ? puedeEditar(rol, 'contrataciones')
    : puedeCrear(rol, 'contrataciones');

  const cargar = useCallback(async (): Promise<DatosFormulario> => {
    if (!autorizado) {
      return { empleado: null, contratacion: null };
    }

    const [empleado, contratacion] = await Promise.all([
      obtenerEmpleadoPorId(idEmpleado),
      editando && idContratacion != null
        ? obtenerContratacionPorId(idContratacion)
        : Promise.resolve<Contratacion | null>(null),
    ]);

    if (contratacion && contratacion.idEmpleado !== idEmpleado) {
      throw new Error('La contratación no corresponde al empleado indicado.');
    }

    return { empleado, contratacion };
  }, [autorizado, editando, idContratacion, idEmpleado]);

  const { datos, cargando, error, recargar } = useAdminData(cargar);

  const [fechaInicio, setFechaInicio] = useState('');
  const [fechaFin, setFechaFin] = useState('');
  const [sueldo, setSueldo] = useState('');
  const [tipoContrato, setTipoContrato] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [errores, setErrores] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!datos) {
      return;
    }

    if (datos.contratacion) {
      setFechaInicio(fechaParaInput(datos.contratacion.fechaInicio));
      setFechaFin(fechaParaInput(datos.contratacion.fechaFin));
      setSueldo(String(datos.contratacion.sueldo));
      setTipoContrato(datos.contratacion.tipoContrato);
      return;
    }

    setFechaInicio((actual) => actual || fechaISO(new Date()));
  }, [datos]);

  const guardar = async () => {
    const nuevos: Record<string, string> = {};
    const sueldoNumero = parseNumero(sueldo);

    if (!fechaInicio) {
      nuevos.fechaInicio = 'Seleccioná la fecha de inicio.';
    }

    if (fechaFin && fechaInicio && fechaFin < fechaInicio) {
      nuevos.fechaFin =
        'La fecha de finalización no puede ser anterior al inicio.';
    }

    if (sueldoNumero == null || sueldoNumero <= 0) {
      nuevos.sueldo = 'Ingresá un sueldo mayor a cero.';
    }

    if (!tipoContrato.trim()) {
      nuevos.tipoContrato = 'El tipo de contrato es obligatorio.';
    }

    if (tipoContrato.trim().length > 50) {
      nuevos.tipoContrato =
        'El tipo de contrato no puede superar los 50 caracteres.';
    }

    setErrores(nuevos);

    if (Object.keys(nuevos).length > 0 || sueldoNumero == null) {
      return;
    }

    try {
      setGuardando(true);

      if (editando && idContratacion != null) {
        await actualizarContratacion(idContratacion, {
          fechaInicio,
          fechaFin: fechaFin || null,
          sueldo: sueldoNumero,
          tipoContrato: tipoContrato.trim(),
        });
      } else {
        await crearContratacion({
          idEmpleado,
          fechaInicio,
          fechaFin: null,
          sueldo: sueldoNumero,
          tipoContrato: tipoContrato.trim(),
        });
      }

      Alert.alert(
        editando ? 'Contratación actualizada' : 'Contratación registrada',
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

  if (!autorizado) {
    return (
      <AdminScreen>
        <AdminHeader
          title="Contrataciones"
          eyebrow="Personal"
          onBack={() => router.back()}
        />
        <AdminErrorState mensaje="Tu rol no tiene permisos para gestionar contrataciones." />
      </AdminScreen>
    );
  }

  if (cargando) {
    return (
      <AdminScreen>
        <AdminHeader
          title={editando ? 'Editar contratación' : 'Nueva contratación'}
          eyebrow="Personal"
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
          title={editando ? 'Editar contratación' : 'Nueva contratación'}
          eyebrow="Personal"
          onBack={() => router.back()}
        />
        <AdminErrorState mensaje={error} onRetry={recargar} />
      </AdminScreen>
    );
  }

  return (
    <AdminScreen>
      <AdminHeader
        title={editando ? 'Editar contratación' : 'Nueva contratación'}
        subtitle={
          datos?.empleado
            ? `${datos.empleado.nombre} ${datos.empleado.apellido} · ${datos.empleado.cargo}`
            : undefined
        }
        eyebrow="Personal"
        onBack={() => router.back()}
      />

      <View style={AdminStyles.formCard}>
        <View style={AdminStyles.fieldGroup}>
          <Text style={AdminStyles.label}>Fecha de inicio *</Text>
          <View pointerEvents={guardando ? 'none' : 'auto'}>
            <SelectorFecha
              value={fechaInicio}
              onChange={setFechaInicio}
              placeholder="Seleccioná la fecha"
            />
          </View>
          {errores.fechaInicio ? (
            <Text style={AdminStyles.fieldError}>{errores.fechaInicio}</Text>
          ) : null}
        </View>

        {editando ? (
          <View style={AdminStyles.fieldGroup}>
            <Text style={AdminStyles.label}>Fecha de finalización</Text>
            <View pointerEvents={guardando ? 'none' : 'auto'}>
              <SelectorFecha
                value={fechaFin}
                onChange={setFechaFin}
                placeholder="Sin fecha de fin"
                minimumDate={
                  fechaInicio
                    ? new Date(`${fechaInicio}T12:00:00`)
                    : undefined
                }
              />
            </View>
            {errores.fechaFin ? (
              <Text style={AdminStyles.fieldError}>{errores.fechaFin}</Text>
            ) : null}

            {fechaFin ? (
              <AdminButton
                label="Quitar fecha de fin"
                variant="ghost"
                compact
                onPress={() => setFechaFin('')}
                disabled={guardando}
                style={{ alignSelf: 'flex-start', marginTop: 4 }}
              />
            ) : null}
          </View>
        ) : (
          <View style={AdminStyles.infoNote}>
            <Text style={AdminStyles.infoNoteText}>
              La contratación se registra vigente y sin fecha de fin. Podés
              finalizarla más adelante desde su edición.
            </Text>
          </View>
        )}

        <AdminField
          label="Sueldo mensual *"
          value={sueldo}
          onChangeText={setSueldo}
          placeholder="Ej. 35000"
          keyboardType="decimal-pad"
          error={errores.sueldo}
          editable={!guardando}
        />

        <AdminField
          label="Tipo de contrato *"
          value={tipoContrato}
          onChangeText={setTipoContrato}
          placeholder="Ej. Tiempo completo"
          error={errores.tipoContrato}
          editable={!guardando}
        />

        <AdminButton
          label={editando ? 'Guardar cambios' : 'Registrar contratación'}
          onPress={guardar}
          loading={guardando}
        />
      </View>

      <View style={AdminStyles.infoNote}>
        <Text style={AdminStyles.infoNoteText}>
          La API no permite solapar contrataciones ni registrar una nueva
          mientras exista otra vigente sin fecha de fin.
        </Text>
      </View>
    </AdminScreen>
  );
}
