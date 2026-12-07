import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useFocusEffect, useRouter } from 'expo-router';

import SelectorFecha from '../../components/SelectorFecha';
import SelectorHora from '../../components/SelectorHora';
import SelectorOpciones from '../../components/SelectorOpciones';
import {
  obtenerServicios,
  obtenerVeterinarios,
} from '../../services/catalogoService';
import { obtenerMisMascotas } from '../../services/mascotaService';
import { reservarTurno } from '../../services/turnoService';
import type { Servicio, Veterinario } from '../../models/catalogo';
import type { Mascota } from '../../models/mascota';
import {
  Colors,
  GlobalStyles,
  ReservarTurnoStyles,
} from '../../styles';

type TipoTurno = 'Consulta' | 'Servicio';

export default function ReservarTurno() {
  const router = useRouter();

  const [mascotas, setMascotas] = useState<Mascota[]>([]);
  const [veterinarios, setVeterinarios] = useState<Veterinario[]>([]);
  const [servicios, setServicios] = useState<Servicio[]>([]);

  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);

  const [idMascota, setIdMascota] = useState<number | null>(null);
  const [tipo, setTipo] = useState<TipoTurno>('Consulta');
  const [idVeterinario, setIdVeterinario] = useState<number | null>(null);
  const [idServicio, setIdServicio] = useState<number | null>(null);
  const [fecha, setFecha] = useState('');
  const [hora, setHora] = useState('');
  const [motivo, setMotivo] = useState('');

  const cargarDatos = useCallback(async () => {
    try {
      setCargando(true);
      setError('');

      const [mascotasResultado, veterinariosResultado, serviciosResultado] =
        await Promise.all([
          obtenerMisMascotas(),
          obtenerVeterinarios(),
          obtenerServicios(),
        ]);

      setMascotas(mascotasResultado);
      setVeterinarios(veterinariosResultado);
      setServicios(serviciosResultado);

      setIdMascota(
        (actual) => actual ?? mascotasResultado[0]?.idMascota ?? null
      );

      setIdVeterinario(
        (actual) => actual ?? veterinariosResultado[0]?.idEmpleado ?? null
      );

      setIdServicio(
        (actual) => actual ?? serviciosResultado[0]?.idServicio ?? null
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'No se pudieron cargar los datos para reservar.'
      );
    } finally {
      setCargando(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      cargarDatos();
    }, [cargarDatos])
  );

  const seleccionarTipo = (nuevoTipo: TipoTurno) => {
    setTipo(nuevoTipo);
    setHora('');

    if (nuevoTipo === 'Consulta') {
      setIdServicio(null);
      setIdVeterinario(
        (actual) => actual ?? veterinarios[0]?.idEmpleado ?? null
      );
    } else {
      setIdVeterinario(null);
      setIdServicio(
        (actual) => actual ?? servicios[0]?.idServicio ?? null
      );
    }
  };

  const seleccionarFecha = (nuevaFecha: string) => {
    setFecha(nuevaFecha);
    setHora('');
  };

  const seleccionarVeterinario = (id: number) => {
    setIdVeterinario(id);
    setHora('');
  };

  const guardarTurno = async () => {
    if (!idMascota) {
      Alert.alert(
        'Falta la mascota',
        'Seleccioná una mascota para el turno.'
      );
      return;
    }

    if (!fecha) {
      Alert.alert('Falta la fecha', 'Seleccioná la fecha del turno.');
      return;
    }

    if (!hora) {
      Alert.alert('Falta la hora', 'Seleccioná la hora del turno.');
      return;
    }

    const fechaHoraSeleccionada = new Date(`${fecha}T${hora}:00`);

    if (fechaHoraSeleccionada.getTime() <= Date.now()) {
      Alert.alert(
        'Horario inválido',
        'Seleccioná una fecha y una hora futuras.'
      );
      return;
    }

    if (tipo === 'Consulta' && veterinarios.length === 0) {
      Alert.alert(
        'Sin veterinarios',
        'No hay veterinarios cargados. Pedile a recepción que registre uno para poder reservar una consulta.'
      );
      return;
    }

    if (tipo === 'Servicio' && servicios.length === 0) {
      Alert.alert(
        'Sin servicios',
        'No hay servicios cargados. Pedile a recepción que registre uno para poder reservar un servicio.'
      );
      return;
    }

    if (tipo === 'Consulta' && !idVeterinario) {
      Alert.alert('Falta el veterinario', 'Seleccioná un veterinario.');
      return;
    }

    if (tipo === 'Servicio' && !idServicio) {
      Alert.alert('Falta el servicio', 'Seleccioná un servicio.');
      return;
    }

    try {
      setGuardando(true);

      await reservarTurno({
        fecha,
        hora: `${hora}:00`,
        tipoTurno: tipo,
        motivo: motivo.trim() || null,
        idMascota,
        idServicio: tipo === 'Servicio' ? idServicio : null,
        idVeterinario: tipo === 'Consulta' ? idVeterinario : null,
      });

      Alert.alert(
        '¡Turno reservado!',
        '',
        [
          {
            text: 'Ver mis turnos',
            onPress: () => router.replace('/cliente/turnos'),
          },
        ]
      );
    } catch (err) {
      Alert.alert(
        'Error',
        err instanceof Error
          ? err.message
          : 'No se pudo reservar el turno.'
      );
    } finally {
      setGuardando(false);
    }
  };

  const renderVolver = () => (
    <Pressable
      style={ReservarTurnoStyles.backButton}
      onPress={() => router.back()}
    >
      <Text style={ReservarTurnoStyles.backText}>‹ Volver</Text>
    </Pressable>
  );

  if (cargando) {
    return (
      <View style={ReservarTurnoStyles.container}>
        <StatusBar style="dark" />

        <View style={ReservarTurnoStyles.content}>
          {renderVolver()}

          <View style={ReservarTurnoStyles.centerContent}>
            <ActivityIndicator size="large" color={Colors.primary} />

            <Text style={ReservarTurnoStyles.loadingText}>
              Cargando datos...
            </Text>
          </View>
        </View>
      </View>
    );
  }

  if (error) {
    return (
      <View style={ReservarTurnoStyles.container}>
        <StatusBar style="dark" />

        <View style={ReservarTurnoStyles.content}>
          {renderVolver()}

          <View style={ReservarTurnoStyles.errorCard}>
            <Text style={ReservarTurnoStyles.errorIcon}>⚠️</Text>

            <Text style={ReservarTurnoStyles.errorTitle}>
              No pudimos cargar los datos
            </Text>

            <Text style={ReservarTurnoStyles.errorDescription}>{error}</Text>

            <Text
              style={ReservarTurnoStyles.retryText}
              onPress={() => cargarDatos()}
            >
              Volver a intentar
            </Text>
          </View>
        </View>
      </View>
    );
  }

  if (mascotas.length === 0) {
    return (
      <View style={ReservarTurnoStyles.container}>
        <StatusBar style="dark" />

        <View style={ReservarTurnoStyles.content}>
          {renderVolver()}

          <View style={ReservarTurnoStyles.emptyCard}>
            <Text style={ReservarTurnoStyles.emptyIcon}>🐾</Text>

            <Text style={ReservarTurnoStyles.emptyTitle}>
              Primero registrá una mascota
            </Text>

            <Text style={ReservarTurnoStyles.emptyDescription}>
              Para reservar un turno necesitás tener al menos una mascota
              registrada.
            </Text>

            <Pressable
              style={ReservarTurnoStyles.emptyButton}
              onPress={() => router.push('/cliente/agregar-mascota')}
            >
              <Text style={ReservarTurnoStyles.emptyButtonText}>
                + Registrar mascota
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    );
  }

  const fechaMinima = new Date();
  fechaMinima.setHours(0, 0, 0, 0);

  const fechaMaxima = new Date();
  fechaMaxima.setDate(fechaMaxima.getDate() + 90);
  fechaMaxima.setHours(23, 59, 59, 999);

  const opcionesMascota = mascotas.map((mascota) => ({
    id: mascota.idMascota,
    etiqueta: mascota.nombre,
    descripcion:
      [mascota.especie, mascota.raza].filter(Boolean).join(' · ') || null,
  }));

  const opcionesTipo = [
    {
      id: 'Consulta' as TipoTurno,
      etiqueta: 'Consulta',
      descripcion: 'Atención con un veterinario',
    },
    {
      id: 'Servicio' as TipoTurno,
      etiqueta: 'Servicio',
      descripcion: 'Baño, peluquería u otros servicios',
    },
  ];

  const opcionesVeterinario = veterinarios.map((veterinario) => ({
    id: veterinario.idEmpleado,
    etiqueta:
      [veterinario.nombreEmpleado, veterinario.apellidoEmpleado]
        .filter(Boolean)
        .join(' ') || 'Veterinario',
    descripcion: veterinario.especialidad || null,
  }));

  const opcionesServicio = servicios.map((servicio) => ({
    id: servicio.idServicio,
    etiqueta: servicio.nombre,
    descripcion: `$ ${servicio.precio.toFixed(2)}`,
  }));

  const sinOpciones =
    tipo === 'Consulta' ? veterinarios.length === 0 : servicios.length === 0;

  const bloqueado = guardando || sinOpciones;

  return (
    <KeyboardAvoidingView
      style={ReservarTurnoStyles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar style="dark" />

      <ScrollView
        contentContainerStyle={ReservarTurnoStyles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={ReservarTurnoStyles.content}>
          {renderVolver()}

          <View style={ReservarTurnoStyles.header}>
            <Text style={ReservarTurnoStyles.title}>Reservar turno</Text>

            <Text style={ReservarTurnoStyles.subtitle}>
              Elegí la mascota, el tipo de atención y el horario.
            </Text>
          </View>

          <View style={ReservarTurnoStyles.card}>
            <View style={ReservarTurnoStyles.section}>
              <Text style={GlobalStyles.label}>
                Mascota{' '}
                <Text style={ReservarTurnoStyles.required}>*</Text>
              </Text>

              <SelectorOpciones
                opciones={opcionesMascota}
                seleccionada={idMascota}
                onSeleccionar={setIdMascota}
              />
            </View>

            <View style={ReservarTurnoStyles.section}>
              <Text style={GlobalStyles.label}>
                Tipo de turno{' '}
                <Text style={ReservarTurnoStyles.required}>*</Text>
              </Text>

              <SelectorOpciones
                opciones={opcionesTipo}
                seleccionada={tipo}
                onSeleccionar={seleccionarTipo}
              />
            </View>

            {tipo === 'Consulta' ? (
              <View style={ReservarTurnoStyles.section}>
                <Text style={GlobalStyles.label}>
                  Veterinario{' '}
                  <Text style={ReservarTurnoStyles.required}>*</Text>
                </Text>

                <SelectorOpciones
                  opciones={opcionesVeterinario}
                  seleccionada={idVeterinario}
                  onSeleccionar={seleccionarVeterinario}
                  mensajeVacio="No hay veterinarios disponibles."
                />
              </View>
            ) : (
              <View style={ReservarTurnoStyles.section}>
                <Text style={GlobalStyles.label}>
                  Servicio{' '}
                  <Text style={ReservarTurnoStyles.required}>*</Text>
                </Text>

                <SelectorOpciones
                  opciones={opcionesServicio}
                  seleccionada={idServicio}
                  onSeleccionar={setIdServicio}
                  mensajeVacio="No hay servicios disponibles."
                />
              </View>
            )}

            <View style={ReservarTurnoStyles.section}>
              <Text style={GlobalStyles.label}>
                Fecha{' '}
                <Text style={ReservarTurnoStyles.required}>*</Text>
              </Text>

              <SelectorFecha
                value={fecha}
                onChange={seleccionarFecha}
                placeholder="Seleccioná la fecha"
                minimumDate={fechaMinima}
                maximumDate={fechaMaxima}
                accessibilityLabel="Seleccionar fecha del turno"
              />
            </View>

            <View style={ReservarTurnoStyles.section}>
              <Text style={GlobalStyles.label}>
                Hora{' '}
                <Text style={ReservarTurnoStyles.required}>*</Text>
              </Text>

              <SelectorHora
                value={hora}
                onChange={setHora}
                placeholder="Seleccioná la hora"
                accessibilityLabel="Seleccionar hora del turno"
              />

              <Text style={ReservarTurnoStyles.helperText}>
                Elegí la hora que prefieras. La disponibilidad se confirma al
                reservar.
              </Text>
            </View>

            <View style={ReservarTurnoStyles.section}>
              <Text style={GlobalStyles.label}>Motivo</Text>

              <TextInput
                style={[
                  GlobalStyles.input,
                  ReservarTurnoStyles.multilineInput,
                ]}
                value={motivo}
                onChangeText={setMotivo}
                placeholder="Contanos brevemente el motivo (opcional)"
                placeholderTextColor={Colors.placeholder}
                multiline
                maxLength={300}
                editable={!guardando}
              />
            </View>

            <Text style={ReservarTurnoStyles.requiredNote}>
              * Campos obligatorios
            </Text>

            {sinOpciones ? (
              <View style={ReservarTurnoStyles.noticeCard}>
                <Text style={ReservarTurnoStyles.noticeTitle}>
                  {tipo === 'Consulta'
                    ? 'No hay veterinarios cargados'
                    : 'No hay servicios cargados'}
                </Text>

                <Text style={ReservarTurnoStyles.noticeText}>
                  {tipo === 'Consulta'
                    ? 'Para reservar una consulta necesitás que recepción registre al menos un veterinario.'
                    : 'Para reservar un servicio necesitás que recepción registre al menos un servicio.'}
                </Text>
              </View>
            ) : null}

            <Pressable
              style={({ pressed }) => [
                ReservarTurnoStyles.submitButton,
                pressed && !bloqueado && ReservarTurnoStyles.submitButtonPressed,
                bloqueado && ReservarTurnoStyles.submitButtonDisabled,
              ]}
              onPress={guardarTurno}
              disabled={bloqueado}
            >
              {guardando ? (
                <ActivityIndicator color={Colors.surface} />
              ) : (
                <Text style={ReservarTurnoStyles.submitButtonText}>
                  Confirmar reserva
                </Text>
              )}
            </Pressable>
          </View>

          <Text style={GlobalStyles.footer}>
            Tramana · Un espacio dedicado al cuidado animal
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
