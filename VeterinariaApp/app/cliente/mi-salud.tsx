import { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import {
  useFocusEffect,
  useLocalSearchParams,
  useRouter,
} from 'expo-router';

import { obtenerMisMascotas } from '../../services/mascotaService';
import {
  obtenerMisDetallesReceta,
  obtenerMisRecetas,
} from '../../services/recetaService';
import { obtenerMisVacunaciones } from '../../services/vacunacionService';
import type { DetalleReceta } from '../../models/detalleReceta';
import type { Mascota } from '../../models/mascota';
import type { Receta } from '../../models/receta';
import type { Vacunacion } from '../../models/vacunacion';
import { Colors, MiSaludStyles } from '../../styles';
import {
  formatearFecha,
  formatearMoneda,
  parseFecha,
} from '../../utils/adminFormat';

type Seccion = 'vacunas' | 'recetas';

function descripcionMedicamento(detalle: DetalleReceta): string {
  return [
    `Cantidad: ${detalle.cantidad}`,
    detalle.dosis ? `Dosis: ${detalle.dosis}` : null,
    detalle.frecuencia ? `Frecuencia: ${detalle.frecuencia}` : null,
    detalle.duracion ? `Duración: ${detalle.duracion}` : null,
  ]
    .filter(Boolean)
    .join(' · ');
}

export default function MiSalud() {
  const router = useRouter();
  const { idMascota } = useLocalSearchParams<{ idMascota?: string }>();
  const idMascotaParam = Number(idMascota);

  const [filtroMascota, setFiltroMascota] = useState<number | null>(
    Number.isInteger(idMascotaParam) && idMascotaParam > 0
      ? idMascotaParam
      : null
  );
  const [seccion, setSeccion] = useState<Seccion>('vacunas');

  const [vacunaciones, setVacunaciones] = useState<Vacunacion[]>([]);
  const [recetas, setRecetas] = useState<Receta[]>([]);
  const [mascotas, setMascotas] = useState<Mascota[]>([]);

  const [cargando, setCargando] = useState(true);
  const [actualizando, setActualizando] = useState(false);
  const [error, setError] = useState('');

  const [recetaAbierta, setRecetaAbierta] = useState<number | null>(null);
  const [detalles, setDetalles] = useState<Record<number, DetalleReceta[]>>(
    {}
  );
  const [detallesCargando, setDetallesCargando] = useState<
    Record<number, boolean>
  >({});
  const [detalleErrores, setDetalleErrores] = useState<
    Record<number, string>
  >({});

  const cargar = useCallback(async (refrescar = false) => {
    try {
      if (refrescar) {
        setActualizando(true);
      } else {
        setCargando(true);
      }

      setError('');

      const [vacunacionesResultado, recetasResultado, mascotasResultado] =
        await Promise.all([
          obtenerMisVacunaciones(),
          obtenerMisRecetas(),
          obtenerMisMascotas(),
        ]);

      setVacunaciones(vacunacionesResultado);
      setRecetas(recetasResultado);
      setMascotas(mascotasResultado);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'No pudimos cargar tu historial de salud.'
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

  const mascotasPorNombre = useMemo(() => {
    const mapa = new Map<string, Mascota>();

    mascotas.forEach((mascota) => {
      mapa.set(mascota.nombre.trim().toLowerCase(), mascota);
    });

    return mapa;
  }, [mascotas]);

  const vacunasFiltradas = useMemo(() => {
    const lista =
      filtroMascota == null
        ? vacunaciones
        : vacunaciones.filter(
            (vacunacion) => vacunacion.idMascota === filtroMascota
          );

    return [...lista].sort((a, b) => b.fecha.localeCompare(a.fecha));
  }, [vacunaciones, filtroMascota]);

  const recetasFiltradas = useMemo(() => {
    const lista =
      filtroMascota == null
        ? recetas
        : recetas.filter(
            (receta) =>
              mascotasPorNombre.get(
                receta.nombreMascota.trim().toLowerCase()
              )?.idMascota === filtroMascota
          );

    return [...lista].sort((a, b) => b.fecha.localeCompare(a.fecha));
  }, [recetas, filtroMascota, mascotasPorNombre]);

  const proximasDosis = useMemo(() => {
    const inicioHoy = new Date();
    inicioHoy.setHours(0, 0, 0, 0);

    return vacunaciones.filter((vacunacion) => {
      const proxima = parseFecha(vacunacion.proximaFecha);

      return proxima != null && proxima.getTime() >= inicioHoy.getTime();
    }).length;
  }, [vacunaciones]);

  const alternarReceta = async (idReceta: number) => {
    if (recetaAbierta === idReceta) {
      setRecetaAbierta(null);
      return;
    }

    setRecetaAbierta(idReceta);

    if (detalles[idReceta] != null || detallesCargando[idReceta]) {
      return;
    }

    try {
      setDetallesCargando((anteriores) => ({
        ...anteriores,
        [idReceta]: true,
      }));
      setDetalleErrores((anteriores) => {
        const copia = { ...anteriores };
        delete copia[idReceta];
        return copia;
      });

      const resultado = await obtenerMisDetallesReceta(idReceta);

      setDetalles((anteriores) => ({
        ...anteriores,
        [idReceta]: resultado,
      }));
    } catch (err) {
      setDetalleErrores((anteriores) => ({
        ...anteriores,
        [idReceta]:
          err instanceof Error
            ? err.message
            : 'No se pudo consultar la medicación de esta receta.',
      }));
    } finally {
      setDetallesCargando((anteriores) => {
        const copia = { ...anteriores };
        delete copia[idReceta];
        return copia;
      });
    }
  };

  const nombreFiltro =
    filtroMascota == null
      ? null
      : mascotas.find((mascota) => mascota.idMascota === filtroMascota)?.nombre ??
        null;

  return (
    <View style={MiSaludStyles.container}>
      <StatusBar style="dark" />

      <ScrollView
        contentContainerStyle={MiSaludStyles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={actualizando}
            onRefresh={() => cargar(true)}
            tintColor={Colors.primary}
          />
        }
      >
        <View style={MiSaludStyles.header}>
          <Pressable
            style={MiSaludStyles.backButton}
            onPress={() => router.back()}
          >
            <Text style={MiSaludStyles.backText}>← Volver</Text>
          </Pressable>

          <Text style={MiSaludStyles.title}>Mi salud</Text>

          <Text style={MiSaludStyles.subtitle}>
            Vacunas y recetas de tus mascotas, registradas por el equipo
            veterinario.
          </Text>
        </View>

        <View style={MiSaludStyles.statRow}>
          <View style={MiSaludStyles.statCard}>
            <Text style={MiSaludStyles.statValue}>
              {vacunaciones.length}
            </Text>
            <Text style={MiSaludStyles.statLabel}>Vacunas</Text>
          </View>

          <View style={MiSaludStyles.statCard}>
            <Text style={MiSaludStyles.statValue}>{recetas.length}</Text>
            <Text style={MiSaludStyles.statLabel}>Recetas</Text>
          </View>

          <View style={MiSaludStyles.statCard}>
            <Text style={MiSaludStyles.statValue}>{proximasDosis}</Text>
            <Text style={MiSaludStyles.statLabel}>Próximas dosis</Text>
          </View>
        </View>

        <View style={MiSaludStyles.tabsRow}>
          {(
            [
              { id: 'vacunas', etiqueta: 'Vacunas' },
              { id: 'recetas', etiqueta: 'Recetas' },
            ] as const
          ).map((opcion) => (
            <Pressable
              key={opcion.id}
              style={[
                MiSaludStyles.tab,
                seccion === opcion.id && MiSaludStyles.tabActive,
              ]}
              onPress={() => setSeccion(opcion.id)}
            >
              <Text
                style={[
                  MiSaludStyles.tabText,
                  seccion === opcion.id && MiSaludStyles.tabTextActive,
                ]}
              >
                {opcion.etiqueta}
              </Text>
            </Pressable>
          ))}
        </View>

        {mascotas.length > 1 ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={MiSaludStyles.filterScroll}
            contentContainerStyle={MiSaludStyles.filterRow}
          >
            <Pressable
              style={[
                MiSaludStyles.chip,
                filtroMascota == null && MiSaludStyles.chipActive,
              ]}
              onPress={() => setFiltroMascota(null)}
            >
              <Text
                style={[
                  MiSaludStyles.chipText,
                  filtroMascota == null && MiSaludStyles.chipTextActive,
                ]}
              >
                Todas
              </Text>
            </Pressable>

            {mascotas.map((mascota) => (
              <Pressable
                key={mascota.idMascota}
                style={[
                  MiSaludStyles.chip,
                  filtroMascota === mascota.idMascota &&
                    MiSaludStyles.chipActive,
                ]}
                onPress={() => setFiltroMascota(mascota.idMascota)}
              >
                <Text
                  style={[
                    MiSaludStyles.chipText,
                    filtroMascota === mascota.idMascota &&
                      MiSaludStyles.chipTextActive,
                  ]}
                >
                  {mascota.nombre}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        ) : null}

        {cargando && vacunaciones.length === 0 && recetas.length === 0 ? (
          <View style={MiSaludStyles.centerContent}>
            <ActivityIndicator size="large" color={Colors.primary} />
            <Text style={MiSaludStyles.loadingText}>
              Cargando tu historial...
            </Text>
          </View>
        ) : error && vacunaciones.length === 0 && recetas.length === 0 ? (
          <View style={MiSaludStyles.emptyCard}>
            <Text style={MiSaludStyles.emptyIcon}>⚠️</Text>
            <Text style={MiSaludStyles.emptyTitle}>
              No pudimos cargar tu salud
            </Text>
            <Text style={MiSaludStyles.emptyDescription}>{error}</Text>
            <Text
              style={MiSaludStyles.retryText}
              onPress={() => cargar()}
            >
              Volver a intentar
            </Text>
          </View>
        ) : seccion === 'vacunas' ? (
          <>
            <Text style={MiSaludStyles.sectionLabel}>
              Vacunas aplicadas
              {nombreFiltro ? ` · ${nombreFiltro}` : ''}
            </Text>

            {vacunasFiltradas.length === 0 ? (
              <View style={MiSaludStyles.emptyCard}>
                <Text style={MiSaludStyles.emptyIcon}>💉</Text>
                <Text style={MiSaludStyles.emptyTitle}>
                  Sin vacunas registradas
                </Text>
                <Text style={MiSaludStyles.emptyDescription}>
                  {nombreFiltro
                    ? `Todavía no hay vacunas registradas para ${nombreFiltro}.`
                    : 'Cuando el equipo veterinario aplique una vacuna, aparecerá aquí con su próxima dosis.'}
                </Text>
              </View>
            ) : (
              vacunasFiltradas.map((vacunacion) => (
                <View
                  key={vacunacion.idVacunacion}
                  style={MiSaludStyles.card}
                >
                  <View style={MiSaludStyles.cardHeader}>
                    <View style={{ flex: 1 }}>
                      <Text style={MiSaludStyles.cardTitle}>
                        {vacunacion.nombreVacuna}
                      </Text>
                      <Text style={MiSaludStyles.cardSubtitle}>
                        {vacunacion.nombreMascota}
                        {vacunacion.especieMascota
                          ? ` · ${vacunacion.especieMascota}`
                          : ''}
                      </Text>
                    </View>

                    <View style={MiSaludStyles.badge}>
                      <Text style={MiSaludStyles.badgeText}>Aplicada</Text>
                    </View>
                  </View>

                  <View style={MiSaludStyles.row}>
                    <Text style={MiSaludStyles.rowLabel}>Fecha</Text>
                    <Text style={MiSaludStyles.rowValue}>
                      {formatearFecha(vacunacion.fecha)}
                    </Text>
                  </View>

                  <View style={MiSaludStyles.row}>
                    <Text style={MiSaludStyles.rowLabel}>Precio</Text>
                    <Text style={MiSaludStyles.rowValue}>
                      {formatearMoneda(vacunacion.precio)}
                    </Text>
                  </View>

                  {vacunacion.proximaFecha ? (
                    <View style={MiSaludStyles.nextDose}>
                      <Text style={MiSaludStyles.nextDoseLabel}>
                        Próxima dosis
                      </Text>
                      <Text style={MiSaludStyles.nextDoseValue}>
                        {formatearFecha(vacunacion.proximaFecha)}
                      </Text>
                    </View>
                  ) : null}

                  {vacunacion.observaciones ? (
                    <View style={MiSaludStyles.observations}>
                      <Text style={MiSaludStyles.observationsLabel}>
                        Observaciones
                      </Text>
                      <Text style={MiSaludStyles.observationsText}>
                        {vacunacion.observaciones}
                      </Text>
                    </View>
                  ) : null}
                </View>
              ))
            )}
          </>
        ) : (
          <>
            <Text style={MiSaludStyles.sectionLabel}>
              Recetas emitidas
              {nombreFiltro ? ` · ${nombreFiltro}` : ''}
            </Text>

            {recetasFiltradas.length === 0 ? (
              <View style={MiSaludStyles.emptyCard}>
                <Text style={MiSaludStyles.emptyIcon}>℞</Text>
                <Text style={MiSaludStyles.emptyTitle}>
                  Sin recetas registradas
                </Text>
                <Text style={MiSaludStyles.emptyDescription}>
                  {nombreFiltro
                    ? `Todavía no hay recetas registradas para ${nombreFiltro}.`
                    : 'Cuando una consulta genere una receta, vas a poder ver aquí la medicación indicada.'}
                </Text>
              </View>
            ) : (
              recetasFiltradas.map((receta) => {
                const abierta = recetaAbierta === receta.idReceta;
                const cargandoDetalle =
                  detallesCargando[receta.idReceta] === true;
                const detalleError = detalleErrores[receta.idReceta];
                const listaDetalles = detalles[receta.idReceta];

                return (
                  <View key={receta.idReceta} style={MiSaludStyles.card}>
                    <View style={MiSaludStyles.cardHeader}>
                      <View style={{ flex: 1 }}>
                        <Text style={MiSaludStyles.cardTitle}>
                          Receta del {formatearFecha(receta.fecha)}
                        </Text>
                        <Text style={MiSaludStyles.cardSubtitle}>
                          {receta.nombreMascota}
                        </Text>
                      </View>

                      <View style={MiSaludStyles.badge}>
                        <Text style={MiSaludStyles.badgeText}>Receta</Text>
                      </View>
                    </View>

                    {receta.indicaciones ? (
                      <View style={MiSaludStyles.row}>
                        <Text style={MiSaludStyles.rowLabel}>
                          Indicaciones
                        </Text>
                        <Text style={MiSaludStyles.rowValue}>
                          {receta.indicaciones}
                        </Text>
                      </View>
                    ) : null}

                    <Pressable
                      style={MiSaludStyles.expandButton}
                      onPress={() => alternarReceta(receta.idReceta)}
                    >
                      <Text style={MiSaludStyles.expandButtonText}>
                        {abierta
                          ? 'Ocultar medicamentos'
                          : 'Ver medicamentos'}
                      </Text>
                    </Pressable>

                    {abierta ? (
                      <View style={MiSaludStyles.detailsBox}>
                        {cargandoDetalle ? (
                          <Text style={MiSaludStyles.detailMessage}>
                            Cargando medicación...
                          </Text>
                        ) : detalleError ? (
                          <Text style={MiSaludStyles.detailError}>
                            {detalleError}
                          </Text>
                        ) : !listaDetalles || listaDetalles.length === 0 ? (
                          <Text style={MiSaludStyles.detailMessage}>
                            Esta receta no tiene medicamentos detallados.
                          </Text>
                        ) : (
                          listaDetalles.map((detalle, indice) => (
                            <View
                              key={detalle.idDetalleReceta}
                              style={[
                                MiSaludStyles.detailRow,
                                indice === listaDetalles.length - 1 &&
                                  MiSaludStyles.detailRowLast,
                              ]}
                            >
                              <Text style={MiSaludStyles.detailName}>
                                {detalle.nombreProducto}
                              </Text>
                              <Text style={MiSaludStyles.detailMeta}>
                                {descripcionMedicamento(detalle)}
                              </Text>
                            </View>
                          ))
                        )}
                      </View>
                    ) : null}
                  </View>
                );
              })
            )}
          </>
        )}

        <View style={MiSaludStyles.infoNote}>
          <Text style={MiSaludStyles.infoNoteText}>
            Este historial es de lectura. Si necesitás una nueva vacuna o
            receta, reservá un turno con el equipo veterinario.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}
