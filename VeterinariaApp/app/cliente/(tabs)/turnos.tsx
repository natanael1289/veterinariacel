import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useFocusEffect, useRouter } from 'expo-router';

import {
  cancelarTurno,
  obtenerMisTurnos,
} from '../../../services/turnoService';
import type { Turno } from '../../../models/turno';
import { Colors, TurnosStyles } from '../../../styles';

const obtenerFechaHora = (turno: Turno) => {
  const fecha = turno.fecha.substring(0, 10);
  const hora = turno.hora.substring(0, 5);

  return new Date(`${fecha}T${hora}:00`);
};

const esFuturo = (turno: Turno) =>
  obtenerFechaHora(turno).getTime() > Date.now();

const formatearFecha = (fecha: string) => {
  const valor = new Date(`${fecha.substring(0, 10)}T00:00:00`);

  const texto = valor.toLocaleDateString('es-UY', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  return texto.charAt(0).toUpperCase() + texto.slice(1);
};

const formatearHora = (hora: string) => hora.substring(0, 5);

const obtenerEstiloEstado = (estado: string) => {
  switch (estado) {
    case 'Confirmado':
      return {
        badge: TurnosStyles.badgeConfirmado,
        text: TurnosStyles.badgeConfirmadoText,
      };

    case 'Cancelado':
      return {
        badge: TurnosStyles.badgeCancelado,
        text: TurnosStyles.badgeCanceladoText,
      };

    case 'Atendido':
    case 'Realizado':
      return {
        badge: TurnosStyles.badgeAtendido,
        text: TurnosStyles.badgeAtendidoText,
      };

    case 'Pendiente':
    default:
      return {
        badge: TurnosStyles.badgePendiente,
        text: TurnosStyles.badgePendienteText,
      };
  }
};

export default function Turnos() {
  const router = useRouter();

  const [turnos, setTurnos] = useState<Turno[]>([]);
  const [cargando, setCargando] = useState(true);
  const [actualizando, setActualizando] = useState(false);
  const [error, setError] = useState('');
  const [cancelandoId, setCancelandoId] = useState<number | null>(null);

  const cargarTurnos = useCallback(async (actualizar = false) => {
    try {
      if (actualizar) {
        setActualizando(true);
      } else {
        setCargando(true);
      }

      setError('');

      const resultado = await obtenerMisTurnos();

      setTurnos(resultado);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Ocurrió un error al cargar tus turnos.'
      );
    } finally {
      setCargando(false);
      setActualizando(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      cargarTurnos();
    }, [cargarTurnos])
  );

  const confirmarCancelacion = (turno: Turno) => {
    Alert.alert(
      'Cancelar turno',
      `¿Querés cancelar el turno de ${
        turno.nombreMascota ?? 'tu mascota'
      }?`,
      [
        { text: 'Volver', style: 'cancel' },
        {
          text: 'Cancelar turno',
          style: 'destructive',
          onPress: async () => {
            try {
              setCancelandoId(turno.idTurno);

              await cancelarTurno(turno.idTurno);
              await cargarTurnos(true);
            } catch (err) {
              Alert.alert(
                'Error',
                err instanceof Error
                  ? err.message
                  : 'No se pudo cancelar el turno.'
              );
            } finally {
              setCancelandoId(null);
            }
          },
        },
      ]
    );
  };

  const proximos = turnos
    .filter((turno) => turno.estado !== 'Cancelado' && esFuturo(turno))
    .sort(
      (a, b) => obtenerFechaHora(a).getTime() - obtenerFechaHora(b).getTime()
    );

  const historial = turnos
    .filter((turno) => turno.estado === 'Cancelado' || !esFuturo(turno))
    .sort(
      (a, b) => obtenerFechaHora(b).getTime() - obtenerFechaHora(a).getTime()
    );

  const renderTurno = (turno: Turno) => {
    const estiloEstado = obtenerEstiloEstado(turno.estado);
    const cancelando = cancelandoId === turno.idTurno;

    return (
      <View key={turno.idTurno} style={TurnosStyles.card}>
        <View style={TurnosStyles.cardHeader}>
          <View style={TurnosStyles.dateBlock}>
            <Text style={TurnosStyles.dateText}>
              {formatearFecha(turno.fecha)}
            </Text>

            <Text style={TurnosStyles.timeText}>
              {formatearHora(turno.hora)} hs
            </Text>
          </View>

          <View style={[TurnosStyles.badge, estiloEstado.badge]}>
            <Text style={[TurnosStyles.badgeText, estiloEstado.text]}>
              {turno.estado}
            </Text>
          </View>
        </View>

        <Text style={TurnosStyles.petName}>
          {turno.nombreMascota ?? 'Mascota'}
        </Text>

        <Text style={TurnosStyles.detail}>
          {turno.tipoTurno}
          {turno.nombreServicio ? ` · ${turno.nombreServicio}` : ''}
        </Text>

        {turno.nombreVeterinario ? (
          <Text style={TurnosStyles.detail}>
            Dr/a. {turno.nombreVeterinario}
          </Text>
        ) : null}

        {turno.motivo ? (
          <Text style={TurnosStyles.motivo}>{turno.motivo}</Text>
        ) : null}

        {turno.estado !== 'Cancelado' && esFuturo(turno) ? (
          <>
            <View style={TurnosStyles.divider} />

            <Pressable
              style={({ pressed }) => [
                TurnosStyles.cancelButton,
                (pressed || cancelando) && TurnosStyles.cancelButtonDisabled,
              ]}
              onPress={() => confirmarCancelacion(turno)}
              disabled={cancelando}
            >
              {cancelando ? (
                <ActivityIndicator size="small" color={Colors.danger} />
              ) : (
                <Text style={TurnosStyles.cancelButtonText}>
                  Cancelar turno
                </Text>
              )}
            </Pressable>
          </>
        ) : null}
      </View>
    );
  };

  return (
    <View style={TurnosStyles.container}>
      <StatusBar style="dark" />

      <ScrollView
        contentContainerStyle={TurnosStyles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={actualizando}
            onRefresh={() => cargarTurnos(true)}
            tintColor={Colors.primary}
          />
        }
      >
        <View style={TurnosStyles.header}>
          <Text style={TurnosStyles.title}>Mis turnos</Text>

          <Text style={TurnosStyles.subtitle}>
            Reservá y seguí el estado de tus visitas.
          </Text>

          <Pressable
            style={({ pressed }) => [
              TurnosStyles.addButton,
              pressed && TurnosStyles.addButtonPressed,
            ]}
            onPress={() => router.push('/cliente/reservar-turno')}
          >
            <Text style={TurnosStyles.addButtonText}>+ Reservar turno</Text>
          </Pressable>
        </View>

        {cargando ? (
          <View style={TurnosStyles.centerContent}>
            <ActivityIndicator size="large" color={Colors.primary} />

            <Text style={TurnosStyles.loadingText}>
              Cargando tus turnos...
            </Text>
          </View>
        ) : error ? (
          <View style={TurnosStyles.emptyCard}>
            <Text style={TurnosStyles.emptyIcon}>⚠️</Text>

            <Text style={TurnosStyles.emptyTitle}>
              No pudimos cargar tus turnos
            </Text>

            <Text style={TurnosStyles.emptyDescription}>{error}</Text>

            <Text
              style={TurnosStyles.retryText}
              onPress={() => cargarTurnos()}
            >
              Volver a intentar
            </Text>
          </View>
        ) : turnos.length === 0 ? (
          <View style={TurnosStyles.emptyCard}>
            <Text style={TurnosStyles.emptyIcon}>▦</Text>

            <Text style={TurnosStyles.emptyTitle}>
              Todavía no tenés turnos
            </Text>

            <Text style={TurnosStyles.emptyDescription}>
              Cuando reserves tu primera visita, aparecerá aquí con su estado.
            </Text>
          </View>
        ) : (
          <>
            {proximos.length > 0 ? (
              <>
                <View style={TurnosStyles.sectionHeader}>
                  <Text style={TurnosStyles.sectionTitle}>
                    Próximos turnos
                  </Text>

                  <Text style={TurnosStyles.countText}>
                    {proximos.length}
                  </Text>
                </View>

                {proximos.map(renderTurno)}
              </>
            ) : null}

            {historial.length > 0 ? (
              <>
                <View style={TurnosStyles.sectionHeader}>
                  <Text style={TurnosStyles.sectionTitle}>Historial</Text>

                  <Text style={TurnosStyles.countText}>
                    {historial.length}
                  </Text>
                </View>

                {historial.map(renderTurno)}
              </>
            ) : null}
          </>
        )}
      </ScrollView>
    </View>
  );
}
