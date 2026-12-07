import { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useFocusEffect, useRouter } from 'expo-router';

import SelectorOpciones from '../../components/SelectorOpciones';
import { obtenerMisConsultas } from '../../services/consultaService';
import { obtenerMisMascotas } from '../../services/mascotaService';
import {
  actualizarMiResena,
  crearMiResena,
  eliminarMiResena,
  obtenerMisResenas,
} from '../../services/resenaService';
import { obtenerMisServicios } from '../../services/servicioMascotaService';
import type { Consulta } from '../../models/consulta';
import type { Mascota } from '../../models/mascota';
import type { Resena } from '../../models/resena';
import { estrellasResena, referenciaResena } from '../../models/resena';
import type { ServicioMascota } from '../../models/servicioMascota';
import { Colors, ResenasStyles } from '../../styles';
import { formatearFecha } from '../../utils/adminFormat';

const MAX_COMENTARIO = 1000;

interface OpcionReferencia {
  id: string;
  etiqueta: string;
  descripcion?: string | null;
}

export default function MisResenas() {
  const router = useRouter();

  const [resenas, setResenas] = useState<Resena[]>([]);
  const [consultas, setConsultas] = useState<Consulta[]>([]);
  const [servicios, setServicios] = useState<ServicioMascota[]>([]);
  const [mascotas, setMascotas] = useState<Mascota[]>([]);

  const [cargando, setCargando] = useState(true);
  const [actualizando, setActualizando] = useState(false);
  const [error, setError] = useState('');

  const [formularioAbierto, setFormularioAbierto] = useState(false);
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [referencia, setReferencia] = useState<string | null>(null);
  const [calificacion, setCalificacion] = useState(5);
  const [comentario, setComentario] = useState('');
  const [errorFormulario, setErrorFormulario] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [eliminandoId, setEliminandoId] = useState<number | null>(null);

  const cargar = useCallback(async (refrescar = false) => {
    try {
      if (refrescar) {
        setActualizando(true);
      } else {
        setCargando(true);
      }

      setError('');

      const [
        resenasResultado,
        consultasResultado,
        serviciosResultado,
        mascotasResultado,
      ] = await Promise.all([
        obtenerMisResenas(),
        obtenerMisConsultas(),
        obtenerMisServicios(),
        obtenerMisMascotas(),
      ]);

      setResenas(resenasResultado);
      setConsultas(consultasResultado);
      setServicios(serviciosResultado);
      setMascotas(mascotasResultado);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'No pudimos cargar tus reseñas.'
      );
    } finally {
      setCargando(false);
      setActualizando(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar])
  );

  const mascotaPorId = useMemo(() => {
    const mapa = new Map<number, Mascota>();

    mascotas.forEach((mascota) => {
      mapa.set(mascota.idMascota, mascota);
    });

    return mapa;
  }, [mascotas]);

  const opcionesReferencia = useMemo(() => {
    const lista: OpcionReferencia[] = [];

    [...consultas]
      .sort((a, b) => b.fecha.localeCompare(a.fecha))
      .forEach((consulta) => {
        const yaResenada = resenas.some(
          (resena) =>
            resena.idConsulta === consulta.idConsulta &&
            resena.idResena !== editandoId
        );

        if (yaResenada) {
          return;
        }

        const mascota = mascotaPorId.get(consulta.idMascota);

        lista.push({
          id: `C:${consulta.idConsulta}`,
          etiqueta: `Consulta · ${formatearFecha(consulta.fecha)}`,
          descripcion:
            [mascota?.nombre, consulta.motivo]
              .filter(Boolean)
              .join(' · ') || 'Consulta veterinaria',
        });
      });

    [...servicios]
      .sort((a, b) => b.fecha.localeCompare(a.fecha))
      .forEach((servicio) => {
        const yaResenado = resenas.some(
          (resena) =>
            resena.idServicioMascota === servicio.idServicioMascota &&
            resena.idResena !== editandoId
        );

        if (yaResenado) {
          return;
        }

        lista.push({
          id: `S:${servicio.idServicioMascota}`,
          etiqueta: `${servicio.nombreServicio} · ${formatearFecha(
            servicio.fecha
          )}`,
          descripcion: servicio.nombreMascota,
        });
      });

    return lista;
  }, [consultas, servicios, resenas, editandoId, mascotaPorId]);

  const resenasOrdenadas = useMemo(
    () => [...resenas].sort((a, b) => b.fecha.localeCompare(a.fecha)),
    [resenas]
  );

  const promedio = useMemo(() => {
    if (resenas.length === 0) {
      return 0;
    }

    return (
      resenas.reduce((total, resena) => total + resena.calificacion, 0) /
      resenas.length
    );
  }, [resenas]);

  const limpiarFormulario = () => {
    setFormularioAbierto(false);
    setEditandoId(null);
    setReferencia(null);
    setCalificacion(5);
    setComentario('');
    setErrorFormulario('');
  };

  const abrirNueva = () => {
    setEditandoId(null);
    setReferencia(opcionesReferencia[0]?.id ?? null);
    setCalificacion(5);
    setComentario('');
    setErrorFormulario('');
    setFormularioAbierto(true);
  };

  const abrirEdicion = (resena: Resena) => {
    setEditandoId(resena.idResena);
    setReferencia(
      resena.idServicioMascota != null
        ? `S:${resena.idServicioMascota}`
        : resena.idConsulta != null
          ? `C:${resena.idConsulta}`
          : null
    );
    setCalificacion(resena.calificacion);
    setComentario(resena.comentario ?? '');
    setErrorFormulario('');
    setFormularioAbierto(true);
  };

  const cerrarFormulario = () => {
    if (guardando) {
      return;
    }

    limpiarFormulario();
  };

  const guardar = async () => {
    if (guardando) {
      return;
    }

    if (!referencia) {
      setErrorFormulario('Seleccioná una consulta o un servicio.');
      return;
    }

    if (calificacion < 1 || calificacion > 5) {
      setErrorFormulario('La calificación debe estar entre 1 y 5.');
      return;
    }

    if (comentario.length > MAX_COMENTARIO) {
      setErrorFormulario(
        `El comentario no puede superar los ${MAX_COMENTARIO} caracteres.`
      );
      return;
    }

    const [tipo, idTexto] = referencia.split(':');
    const idReferencia = Number(idTexto);

    if (!Number.isInteger(idReferencia) || idReferencia <= 0) {
      setErrorFormulario('Seleccioná una consulta o un servicio.');
      return;
    }

    const esServicio = tipo === 'S';
    const datos = {
      idServicioMascota: esServicio ? idReferencia : null,
      idConsulta: esServicio ? null : idReferencia,
      calificacion,
      comentario: comentario.trim() ? comentario.trim() : null,
    };

    try {
      setGuardando(true);
      setErrorFormulario('');

      if (editandoId != null) {
        await actualizarMiResena(editandoId, datos);
      } else {
        await crearMiResena(datos);
      }

      limpiarFormulario();
      await cargar(true);
    } catch (err) {
      setErrorFormulario(
        err instanceof Error
          ? err.message
          : 'No se pudo guardar la reseña.'
      );
    } finally {
      setGuardando(false);
    }
  };

  const eliminar = async (resena: Resena) => {
    try {
      setEliminandoId(resena.idResena);

      await eliminarMiResena(resena.idResena);

      if (editandoId === resena.idResena) {
        limpiarFormulario();
      }

      await cargar(true);
    } catch (err) {
      Alert.alert(
        'No se pudo eliminar',
        err instanceof Error ? err.message : 'Intentá nuevamente.'
      );
    } finally {
      setEliminandoId(null);
    }
  };

  const confirmarEliminacion = (resena: Resena) => {
    Alert.alert(
      'Eliminar reseña',
      '¿Querés eliminar esta reseña? Esta acción no se puede deshacer.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: () => eliminar(resena),
        },
      ]
    );
  };

  return (
    <View style={ResenasStyles.container}>
      <StatusBar style="dark" />

      <ScrollView
        contentContainerStyle={ResenasStyles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={actualizando}
            onRefresh={() => cargar(true)}
            tintColor={Colors.primary}
          />
        }
      >
        <View style={ResenasStyles.header}>
          <Pressable
            style={ResenasStyles.backButton}
            onPress={() => router.back()}
          >
            <Text style={ResenasStyles.backText}>← Volver</Text>
          </Pressable>

          <Text style={ResenasStyles.title}>Mis reseñas</Text>

          <Text style={ResenasStyles.subtitle}>
            Contanos cómo fue tu experiencia con nuestras consultas y
            servicios.
          </Text>

          {!formularioAbierto ? (
            <Pressable
              style={({ pressed }) => [
                ResenasStyles.addButton,
                pressed && ResenasStyles.addButtonPressed,
              ]}
              onPress={abrirNueva}
            >
              <Text style={ResenasStyles.addButtonText}>
                + Nueva reseña
              </Text>
            </Pressable>
          ) : null}
        </View>

        {resenas.length > 0 ? (
          <View style={ResenasStyles.summaryCard}>
            <View>
              <Text style={ResenasStyles.summaryValue}>
                {promedio.toFixed(1)}
              </Text>
              <Text style={ResenasStyles.summaryLabel}>Promedio</Text>
            </View>

            <View style={{ alignItems: 'flex-end' }}>
              <Text style={ResenasStyles.summaryStars}>
                {estrellasResena(promedio)}
              </Text>
              <Text style={ResenasStyles.summaryCount}>
                {resenas.length === 1
                  ? '1 reseña escrita'
                  : `${resenas.length} reseñas escritas`}
              </Text>
            </View>
          </View>
        ) : null}

        {formularioAbierto ? (
          <View style={ResenasStyles.formCard}>
            <Text style={ResenasStyles.formTitle}>
              {editandoId != null ? 'Editar reseña' : 'Nueva reseña'}
            </Text>

            <Text style={ResenasStyles.formHint}>
              Elegí una consulta o un servicio que ya realizaste con tu
              mascota.
            </Text>

            <Text style={ResenasStyles.fieldLabel}>
              Consulta o servicio
            </Text>

            <SelectorOpciones
              opciones={opcionesReferencia}
              seleccionada={referencia}
              onSeleccionar={setReferencia}
              mensajeVacio="No tenés consultas ni servicios pendientes de reseñar."
            />

            <Text style={ResenasStyles.fieldLabel}>Calificación</Text>

            <View style={ResenasStyles.starsRow}>
              {[1, 2, 3, 4, 5].map((valor) => (
                <Pressable
                  key={valor}
                  style={ResenasStyles.starButton}
                  onPress={() => setCalificacion(valor)}
                  accessibilityRole="button"
                  accessibilityLabel={`${valor} de 5 estrellas`}
                  accessibilityState={{ selected: valor === calificacion }}
                >
                  <Text
                    style={[
                      ResenasStyles.starText,
                      valor <= calificacion &&
                        ResenasStyles.starTextActive,
                    ]}
                  >
                    ★
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={ResenasStyles.fieldLabel}>Comentario</Text>

            <TextInput
              style={[ResenasStyles.input, ResenasStyles.textArea]}
              value={comentario}
              onChangeText={setComentario}
              placeholder="Contanos tu experiencia..."
              placeholderTextColor={Colors.placeholder}
              multiline
              maxLength={MAX_COMENTARIO}
              editable={!guardando}
            />

            <Text style={ResenasStyles.charCount}>
              {comentario.length}/{MAX_COMENTARIO}
            </Text>

            {errorFormulario ? (
              <Text style={ResenasStyles.errorText}>{errorFormulario}</Text>
            ) : null}

            <View style={ResenasStyles.formActions}>
              <Pressable
                style={ResenasStyles.secondaryButton}
                onPress={cerrarFormulario}
                disabled={guardando}
              >
                <Text style={ResenasStyles.secondaryText}>Cancelar</Text>
              </Pressable>

              <Pressable
                style={[
                  ResenasStyles.primaryButton,
                  guardando && ResenasStyles.primaryButtonDisabled,
                ]}
                onPress={guardar}
                disabled={guardando}
              >
                <Text style={ResenasStyles.primaryText}>
                  {guardando ? 'Guardando...' : 'Guardar reseña'}
                </Text>
              </Pressable>
            </View>
          </View>
        ) : null}

        <Text style={ResenasStyles.sectionTitle}>Tus reseñas</Text>

        {cargando && resenas.length === 0 ? (
          <View style={ResenasStyles.centerContent}>
            <ActivityIndicator size="large" color={Colors.primary} />
            <Text style={ResenasStyles.loadingText}>
              Cargando tus reseñas...
            </Text>
          </View>
        ) : error && resenas.length === 0 ? (
          <View style={ResenasStyles.emptyCard}>
            <Text style={ResenasStyles.emptyIcon}>⚠️</Text>
            <Text style={ResenasStyles.emptyTitle}>
              No pudimos cargar tus reseñas
            </Text>
            <Text style={ResenasStyles.emptyDescription}>{error}</Text>
            <Text
              style={ResenasStyles.retryText}
              onPress={() => cargar()}
            >
              Volver a intentar
            </Text>
          </View>
        ) : resenasOrdenadas.length === 0 ? (
          <View style={ResenasStyles.emptyCard}>
            <Text style={ResenasStyles.emptyIcon}>★</Text>
            <Text style={ResenasStyles.emptyTitle}>
              Todavía no escribiste reseñas
            </Text>
            <Text style={ResenasStyles.emptyDescription}>
              Cuando realices una consulta o un servicio vas a poder
              calificarlo acá.
            </Text>
          </View>
        ) : (
          resenasOrdenadas.map((resena) => (
            <View key={resena.idResena} style={ResenasStyles.reviewCard}>
              <Text style={ResenasStyles.reviewStars}>
                {estrellasResena(resena.calificacion)}
              </Text>

              <Text style={ResenasStyles.reviewTitle}>
                {referenciaResena(resena)}
              </Text>

              <Text style={ResenasStyles.reviewDate}>
                {formatearFecha(resena.fecha, {
                  day: '2-digit',
                  month: '2-digit',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </Text>

              {resena.comentario ? (
                <Text style={ResenasStyles.reviewComment}>
                  {resena.comentario}
                </Text>
              ) : null}

              <View style={ResenasStyles.reviewActions}>
                <Pressable
                  style={ResenasStyles.actionButton}
                  onPress={() => abrirEdicion(resena)}
                  disabled={guardando || eliminandoId != null}
                >
                  <Text style={ResenasStyles.actionText}>Editar</Text>
                </Pressable>

                <Pressable
                  style={ResenasStyles.deleteButton}
                  onPress={() => confirmarEliminacion(resena)}
                  disabled={eliminandoId != null}
                >
                  {eliminandoId === resena.idResena ? (
                    <ActivityIndicator size="small" color={Colors.danger} />
                  ) : (
                    <Text style={ResenasStyles.deleteText}>Eliminar</Text>
                  )}
                </Pressable>
              </View>
            </View>
          ))
        )}

        <View style={ResenasStyles.infoNote}>
          <Text style={ResenasStyles.infoNoteText}>
            Solo podés reseñar consultas y servicios que ya realizaste. Cada
            atención admite una sola reseña.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}
