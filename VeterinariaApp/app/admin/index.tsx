import { useCallback } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import AdminButton from '../../components/admin/AdminButton';
import AdminLoading from '../../components/admin/AdminLoading';
import AdminModuleCard from '../../components/admin/AdminModuleCard';
import AdminScreen from '../../components/admin/AdminScreen';
import AdminStatCard from '../../components/admin/AdminStatCard';
import { useAdminSesion } from '../../components/admin/AdminSesion';
import { useAdminData } from '../../hooks/useAdminData';
import { obtenerResumenDashboard } from '../../services/dashboardService';
import { AdminDashboardStyles, AdminStyles } from '../../styles';
import { MODULOS_ADMIN, GRUPOS_ADMIN } from '../../utils/adminModules';
import {
  formatearFecha,
  formatearFechaLarga,
  formatearHora,
  formatearHoraActual,
  formatearMesCorto,
  formatearMoneda,
  formatearNumero,
} from '../../utils/adminFormat';
import { puedeVer } from '../../utils/adminPermissions';

function saludoSegunHora(): string {
  const hora = new Date().getHours();

  if (hora < 12) {
    return 'Buen día';
  }

  if (hora < 20) {
    return 'Buenas tardes';
  }

  return 'Buenas noches';
}

function anchoPorcentaje(valor: number): `${number}%` {
  const limitado = Math.max(0, Math.min(100, valor));
  return `${limitado}%` as `${number}%`;
}

export default function AdminPanel() {
  const router = useRouter();
  const { usuario, rol, cerrarSesion } = useAdminSesion();

  const cargar = useCallback(() => obtenerResumenDashboard(rol), [rol]);
  const { datos, cargando, refrescando, error, recargar } =
    useAdminData(cargar);

  const confirmarSalida = () => {
    Alert.alert('Cerrar sesión', '¿Querés salir del panel?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Salir',
        style: 'destructive',
        onPress: () => {
          cerrarSesion();
        },
      },
    ]);
  };

  const modulosVisibles = MODULOS_ADMIN.filter((modulo) =>
    puedeVer(rol, modulo.id)
  );

  const verTurnos = puedeVer(rol, 'turnos');
  const verMascotas = puedeVer(rol, 'mascotas');
  const verClientes = puedeVer(rol, 'clientes');
  const verVacunaciones = puedeVer(rol, 'vacunaciones');
  const verProductos = puedeVer(rol, 'productos');
  const verFinanzas = rol === 'Administrador' || rol === 'Recepcionista';

  const maxMes = Math.max(
    1,
    ...(datos?.meses.map((mes) => mes.total) ?? [0])
  );

  const maxServicio = Math.max(
    1,
    ...(datos?.distribucion.map((grupo) => grupo.cantidad) ?? [0])
  );

  const alertas: {
    icono: string;
    titulo: string;
    detalle: string;
    ruta?: string;
  }[] = [];

  if (datos) {
    if (datos.stockBajo.length > 0) {
      alertas.push({
        icono: '▤',
        titulo: `${datos.stockBajo.length} producto(s) con stock bajo`,
        detalle: datos.stockBajo
          .slice(0, 3)
          .map((producto) => `${producto.nombre} (${producto.stock})`)
          .join(' · '),
        ruta: '/admin/productos',
      });
    }

    if (datos.proximasVacunas.length > 0) {
      alertas.push({
        icono: '💉',
        titulo: `${datos.proximasVacunas.length} vacuna(s) próximas`,
        detalle: datos.proximasVacunas
          .slice(0, 3)
          .map(
            (vacunacion) =>
              `${vacunacion.nombreMascota} · ${formatearFecha(
                vacunacion.proximaFecha
              )}`
          )
          .join(' · '),
        ruta: '/admin/vacunaciones',
      });
    }

    if ((datos.pendientesTotales ?? 0) > 0) {
      alertas.push({
        icono: '▦',
        titulo: `${datos.pendientesTotales} turno(s) pendientes`,
        detalle: 'Revisá la agenda para confirmar o reprogramar.',
        ruta: '/admin/turnos',
      });
    }
  }

  return (
    <AdminScreen refreshing={refrescando} onRefresh={recargar}>
      <View style={AdminDashboardStyles.hero}>
        <Text style={AdminDashboardStyles.heroPaw}>🐾</Text>
        <Text style={AdminDashboardStyles.heroEyebrow}>Tramana · Panel</Text>
        <Text style={AdminDashboardStyles.heroTitle}>
          {saludoSegunHora()}, {usuario?.nombreUsuario ?? 'equipo'}
        </Text>
        <Text style={AdminDashboardStyles.heroSubtitle}>
          {formatearFechaLarga(new Date().toISOString())}
        </Text>
        <Text style={AdminDashboardStyles.heroDate}>
          Rol: {rol} · Gestión veterinaria desde tu móvil
        </Text>
      </View>

      <View style={AdminDashboardStyles.updatedRow}>
        <Text style={AdminDashboardStyles.updatedText}>
          {datos
            ? `Actualizado ${formatearHoraActual(datos.actualizado)}`
            : 'Cargando información del panel...'}
        </Text>

        <View style={AdminStyles.rowCenter}>
          <Pressable
            style={AdminDashboardStyles.refreshButton}
            onPress={recargar}
          >
            <Text style={AdminDashboardStyles.refreshButtonText}>
              Actualizar
            </Text>
          </Pressable>

          <AdminButton
            label="Salir"
            variant="ghost"
            compact
            onPress={confirmarSalida}
          />
        </View>
      </View>

      {error ? (
        <View style={AdminDashboardStyles.errorNotice}>
          <Text style={AdminDashboardStyles.errorNoticeTitle}>
            No pudimos actualizar el panel
          </Text>
          <Text style={AdminDashboardStyles.errorNoticeText}>{error}</Text>
        </View>
      ) : null}

      {datos && datos.errores.length > 0 ? (
        <View style={AdminDashboardStyles.errorNotice}>
          <Text style={AdminDashboardStyles.errorNoticeTitle}>
            Información parcial
          </Text>
          <Text style={AdminDashboardStyles.errorNoticeText}>
            Algunos módulos no respondieron. El resto del panel sigue
            disponible.
          </Text>
          <View style={AdminDashboardStyles.errorNoticeList}>
            {datos.errores.map((detalle) => (
              <Text
                key={detalle}
                style={AdminDashboardStyles.errorNoticeItem}
              >
                • {detalle}
              </Text>
            ))}
          </View>
        </View>
      ) : null}

      {cargando && !datos ? (
        <AdminLoading mensaje="Cargando indicadores..." />
      ) : (
        <>
          <View style={AdminDashboardStyles.sectionHeader}>
            <Text style={AdminStyles.sectionTitle}>Resumen de hoy</Text>
          </View>

          <View style={AdminStyles.statGrid}>
            {verClientes ? (
              <AdminStatCard
                icon="♙"
                label="Clientes"
                value={formatearNumero(datos?.totalClientes, cargando)}
                hint="Personas registradas"
                onPress={() => router.push('/admin/clientes')}
              />
            ) : null}

            {verMascotas ? (
              <AdminStatCard
                icon="🐾"
                label="Mascotas"
                value={formatearNumero(datos?.totalMascotas, cargando)}
                hint="Pacientes en el sistema"
                onPress={() => router.push('/admin/mascotas')}
              />
            ) : null}

            {verTurnos ? (
              <AdminStatCard
                icon="▦"
                label="Turnos de hoy"
                value={formatearNumero(datos?.turnosHoy.length, cargando)}
                hint="Agenda del día"
                onPress={() => router.push('/admin/turnos')}
              />
            ) : null}

            {verTurnos ? (
              <AdminStatCard
                icon="◷"
                label="Pendientes"
                value={formatearNumero(datos?.pendientesTotales, cargando)}
                hint="Turnos sin confirmar"
                onPress={() => router.push('/admin/turnos')}
              />
            ) : null}

            {verVacunaciones ? (
              <AdminStatCard
                icon="💉"
                label="Vacunas próximas"
                value={formatearNumero(
                  datos?.proximasVacunas.length,
                  cargando
                )}
                hint="Próximos 7 días"
                onPress={() => router.push('/admin/vacunaciones')}
              />
            ) : null}

            {verProductos ? (
              <AdminStatCard
                icon="▤"
                label="Stock bajo"
                value={formatearNumero(datos?.stockBajo.length, cargando)}
                hint="Productos con 5 o menos"
                onPress={() => router.push('/admin/productos')}
              />
            ) : null}
          </View>

          {verTurnos ? (
            <View style={AdminStyles.card}>
              <View style={AdminDashboardStyles.sectionHeader}>
                <Text style={AdminStyles.sectionTitle}>Turnos del día</Text>
                <Pressable onPress={() => router.push('/admin/turnos')}>
                  <Text style={AdminDashboardStyles.sectionLink}>
                    Ver agenda
                  </Text>
                </Pressable>
              </View>

              {datos && datos.turnosHoy.length > 0 ? (
                datos.turnosHoy.slice(0, 6).map((turno) => (
                  <View
                    key={turno.idTurno}
                    style={AdminDashboardStyles.appointmentCard}
                  >
                    <Text style={AdminDashboardStyles.appointmentTime}>
                      {formatearHora(turno.hora)}
                    </Text>
                    <View style={AdminDashboardStyles.appointmentInfo}>
                      <Text style={AdminDashboardStyles.appointmentTitle}>
                        {turno.nombreMascota ?? 'Mascota'}
                        {turno.nombreCliente
                          ? ` · ${turno.nombreCliente}`
                          : ''}
                      </Text>
                      <Text style={AdminDashboardStyles.appointmentMeta}>
                        {turno.tipoTurno}
                        {turno.nombreVeterinario
                          ? ` · ${turno.nombreVeterinario}`
                          : ''}
                        {turno.nombreServicio
                          ? ` · ${turno.nombreServicio}`
                          : ''}
                      </Text>
                      <Text style={AdminDashboardStyles.appointmentStatus}>
                        {turno.estado}
                      </Text>
                    </View>
                  </View>
                ))
              ) : (
                <Text style={AdminDashboardStyles.emptyText}>
                  No hay turnos registrados para hoy.
                </Text>
              )}
            </View>
          ) : null}

          {verTurnos && (datos?.meses.length ?? 0) > 0 ? (
            <View style={AdminDashboardStyles.chartCard}>
              <View style={AdminDashboardStyles.chartHeader}>
                <Text style={AdminDashboardStyles.chartTitle}>
                  Servicios · últimos 12 meses
                </Text>
                <View style={AdminDashboardStyles.chartBadge}>
                  <Text style={AdminDashboardStyles.chartBadgeText}>
                    Ingresos
                  </Text>
                </View>
              </View>

              <View style={AdminDashboardStyles.barsRow}>
                {datos?.meses.map((mes) => {
                  const altura = Math.max(2, (mes.total / maxMes) * 108);

                  return (
                    <View
                      key={mes.inicio}
                      style={AdminDashboardStyles.barColumn}
                    >
                      <View style={AdminDashboardStyles.barTrack}>
                        <View
                          style={[
                            AdminDashboardStyles.barFill,
                            { height: altura },
                          ]}
                        />
                      </View>
                      <Text style={AdminDashboardStyles.barLabel}>
                        {formatearMesCorto(mes.inicio)}
                      </Text>
                    </View>
                  );
                })}
              </View>

              <Text style={AdminDashboardStyles.chartNote}>
                Total del mes actual:{' '}
                {formatearMoneda(datos?.serviciosMesImporte, cargando)}
              </Text>
            </View>
          ) : null}

          {verTurnos && (datos?.distribucion.length ?? 0) > 0 ? (
            <View style={AdminDashboardStyles.chartCard}>
              <View style={AdminDashboardStyles.chartHeader}>
                <Text style={AdminDashboardStyles.chartTitle}>
                  Servicios más solicitados
                </Text>
                <View style={AdminDashboardStyles.chartBadge}>
                  <Text style={AdminDashboardStyles.chartBadgeText}>
                    Este mes
                  </Text>
                </View>
              </View>

              {datos?.distribucion.map((grupo) => (
                <View
                  key={grupo.nombre}
                  style={AdminDashboardStyles.topServiceRow}
                >
                  <View style={AdminDashboardStyles.topServiceLabelRow}>
                    <Text style={AdminDashboardStyles.topServiceName}>
                      {grupo.nombre}
                    </Text>
                    <Text style={AdminDashboardStyles.topServiceValue}>
                      {grupo.cantidad} · {grupo.porcentaje.toFixed(0)}%
                    </Text>
                  </View>
                  <View style={AdminDashboardStyles.topServiceTrack}>
                    <View
                      style={[
                        AdminDashboardStyles.topServiceFill,
                        {
                          width: anchoPorcentaje(
                            (grupo.cantidad / maxServicio) * 100
                          ),
                          backgroundColor: grupo.color,
                        },
                      ]}
                    />
                  </View>
                </View>
              ))}
            </View>
          ) : null}

          {verTurnos ? (
            <View style={AdminStyles.card}>
              <Text style={AdminStyles.sectionTitle}>Resumen del mes</Text>

              <View style={AdminDashboardStyles.summaryRow}>
                <Text style={AdminDashboardStyles.summaryLabel}>
                  Consultas registradas
                </Text>
                <Text style={AdminDashboardStyles.summaryValue}>
                  {formatearNumero(datos?.consultasMes, cargando)}
                </Text>
              </View>

              <View style={AdminDashboardStyles.summaryRow}>
                <Text style={AdminDashboardStyles.summaryLabel}>
                  Importe de consultas
                </Text>
                <Text style={AdminDashboardStyles.summaryValue}>
                  {formatearMoneda(datos?.consultasMesImporte, cargando)}
                </Text>
              </View>

              <View style={AdminDashboardStyles.summaryRow}>
                <Text style={AdminDashboardStyles.summaryLabel}>
                  Importe de servicios
                </Text>
                <Text style={AdminDashboardStyles.summaryValue}>
                  {formatearMoneda(datos?.serviciosMesImporte, cargando)}
                </Text>
              </View>

              {verFinanzas ? (
                <>
                  <View style={AdminDashboardStyles.summaryRow}>
                    <Text style={AdminDashboardStyles.summaryLabel}>
                      Ventas del mes
                    </Text>
                    <Text style={AdminDashboardStyles.summaryValue}>
                      {formatearMoneda(datos?.ventasMes, cargando)}
                    </Text>
                  </View>

                  <View style={AdminDashboardStyles.summaryRow}>
                    <Text style={AdminDashboardStyles.summaryLabel}>
                      Gastos del mes
                    </Text>
                    <Text style={AdminDashboardStyles.summaryValue}>
                      {formatearMoneda(datos?.gastosMes, cargando)}
                    </Text>
                  </View>

                  <View style={AdminDashboardStyles.summaryRow}>
                    <Text style={AdminDashboardStyles.summaryLabel}>
                      Compras registradas
                    </Text>
                    <Text style={AdminDashboardStyles.summaryValue}>
                      {formatearMoneda(datos?.comprasMes, cargando)}
                    </Text>
                  </View>

                  <View
                    style={[
                      AdminDashboardStyles.summaryRow,
                      AdminDashboardStyles.summaryBalance,
                    ]}
                  >
                    <Text
                      style={[
                        AdminDashboardStyles.summaryLabel,
                        AdminDashboardStyles.summaryBalanceLabel,
                      ]}
                    >
                      Resultado estimado
                    </Text>
                    <Text
                      style={[
                        AdminDashboardStyles.summaryValue,
                        AdminDashboardStyles.summaryBalanceValue,
                      ]}
                    >
                      {formatearMoneda(
                        datos?.resultadoEstimadoMes,
                        cargando
                      )}
                    </Text>
                  </View>

                  <Text style={AdminDashboardStyles.trendNote}>
                    Resultado estimado = ventas − gastos − compras del mes. Es
                    una referencia operativa, no un cierre contable.
                  </Text>
                </>
              ) : (
                <Text style={AdminDashboardStyles.trendNote}>
                  Ventas, gastos y resultado estimado están disponibles para
                  Administración y Recepción.
                </Text>
              )}
            </View>
          ) : null}

          {alertas.length > 0 ? (
            <View style={AdminStyles.card}>
              <Text style={AdminStyles.sectionTitle}>Alertas</Text>

              {alertas.map((alerta) => (
                <Pressable
                  key={alerta.titulo}
                  style={AdminDashboardStyles.alertRow}
                  onPress={() => {
                    if (alerta.ruta) {
                      router.push(alerta.ruta as never);
                    }
                  }}
                  disabled={!alerta.ruta}
                >
                  <View style={AdminDashboardStyles.alertIcon}>
                    <Text style={AdminDashboardStyles.alertIconText}>
                      {alerta.icono}
                    </Text>
                  </View>
                  <View style={AdminDashboardStyles.alertContent}>
                    <Text style={AdminDashboardStyles.alertTitle}>
                      {alerta.titulo}
                    </Text>
                    <Text style={AdminDashboardStyles.alertText}>
                      {alerta.detalle}
                    </Text>
                  </View>
                  {alerta.ruta ? (
                    <Text style={AdminDashboardStyles.alertLink}>Ver</Text>
                  ) : null}
                </Pressable>
              ))}
            </View>
          ) : null}

          <View style={AdminDashboardStyles.sectionHeader}>
            <Text style={AdminStyles.sectionTitle}>Módulos</Text>
          </View>

          {GRUPOS_ADMIN.map((grupo) => {
            const modulos = modulosVisibles.filter(
              (modulo) => modulo.grupo === grupo
            );

            if (modulos.length === 0) {
              return null;
            }

            return (
              <View key={grupo} style={{ marginBottom: 6 }}>
                <Text style={AdminStyles.eyebrow}>{grupo}</Text>
                <View style={[AdminStyles.grid, { marginTop: 10 }]}>
                  {modulos.map((modulo) => (
                    <AdminModuleCard
                      key={modulo.id}
                      icon={modulo.icono}
                      title={modulo.titulo}
                      description={modulo.descripcion}
                      onPress={() => router.push(modulo.ruta as never)}
                    />
                  ))}
                </View>
              </View>
            );
          })}

          <Text
            style={[
              AdminDashboardStyles.trendNote,
              { textAlign: 'center', marginTop: 22 },
            ]}
          >
            Tramana · {formatearFecha(new Date().toISOString())}
          </Text>
        </>
      )}
    </AdminScreen>
  );
}
