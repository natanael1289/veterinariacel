const MESES_CORTOS = [
  'ene',
  'feb',
  'mar',
  'abr',
  'may',
  'jun',
  'jul',
  'ago',
  'sep',
  'oct',
  'nov',
  'dic',
];

export function parseFecha(valor: string | null | undefined): Date | null {
  if (!valor) {
    return null;
  }

  // Las fechas sin hora llegan como "YYYY-MM-DD". Interpretarlas como UTC
  // puede mostrar el día anterior en zonas horarias negativas.
  const soloFecha = /^(\d{4})-(\d{2})-(\d{2})$/.exec(valor.trim());

  if (soloFecha) {
    const [, anio, mes, dia] = soloFecha;
    const local = new Date(Number(anio), Number(mes) - 1, Number(dia), 12);

    return Number.isNaN(local.getTime()) ? null : local;
  }

  const fecha = new Date(valor);

  if (Number.isNaN(fecha.getTime())) {
    return null;
  }

  return fecha;
}

export function formatearNumero(
  valor: number | null | undefined,
  cargando = false
): string {
  if (valor == null) {
    return cargando ? '…' : '—';
  }

  return valor.toLocaleString('es-UY');
}

export function formatearMoneda(
  valor: number | null | undefined,
  cargando = false
): string {
  if (valor == null) {
    return cargando ? '…' : '—';
  }

  return `$ ${valor.toLocaleString('es-UY', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatearFecha(
  valor: string | null | undefined,
  opciones: Intl.DateTimeFormatOptions = {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }
): string {
  const fecha = parseFecha(valor);

  if (!fecha) {
    return '—';
  }

  return fecha.toLocaleDateString('es-UY', opciones);
}

export function formatearFechaLarga(valor: string | null | undefined): string {
  const texto = formatearFecha(valor, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  return texto === '—' ? texto : texto.charAt(0).toUpperCase() + texto.slice(1);
}

export function formatearHora(valor: string | null | undefined): string {
  if (!valor) {
    return '—';
  }

  return valor.substring(0, 5);
}

export function formatearMesCorto(valor: string): string {
  const fecha = parseFecha(valor);

  if (!fecha) {
    return '—';
  }

  return MESES_CORTOS[fecha.getMonth()] ?? '—';
}

export function formatearMesLargo(valor: string): string {
  const fecha = parseFecha(valor);

  if (!fecha) {
    return '—';
  }

  return `${MESES_CORTOS[fecha.getMonth()]} ${fecha.getFullYear()}`;
}

export function fechaHoy(): Date {
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  return hoy;
}

export function fechaISO(fecha: Date): string {
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');

  return `${anio}-${mes}-${dia}`;
}

export function fechaParaInput(valor: string | null | undefined): string {
  const fecha = parseFecha(valor);

  return fecha ? fechaISO(fecha) : '';
}

export function mismoDia(
  valor: string | null | undefined,
  referencia: Date
): boolean {
  const fecha = parseFecha(valor);

  if (!fecha) {
    return false;
  }

  return (
    fecha.getFullYear() === referencia.getFullYear() &&
    fecha.getMonth() === referencia.getMonth() &&
    fecha.getDate() === referencia.getDate()
  );
}

export function combinarFechaHora(
  fecha: string | null | undefined,
  hora: string | null | undefined
): Date | null {
  const fechaBase = parseFecha(fecha);

  if (!fechaBase) {
    return null;
  }

  const [horas, minutos] = (hora ?? '00:00').split(':');

  const resultado = new Date(
    fechaBase.getFullYear(),
    fechaBase.getMonth(),
    fechaBase.getDate(),
    Number(horas) || 0,
    Number(minutos) || 0,
    0,
    0
  );

  return resultado;
}

export function fechaHoraActual(): string {
  return new Date().toISOString();
}

export function formatearHoraActual(valor: string | null | undefined): string {
  const fecha = parseFecha(valor);

  if (!fecha) {
    return '—';
  }

  return fecha.toLocaleTimeString('es-UY', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function parseNumero(valor: string): number | null {
  const limpio = valor.trim().replace(',', '.');

  if (!limpio) {
    return null;
  }

  const numero = Number(limpio);

  return Number.isFinite(numero) ? numero : null;
}

export function normalizarEstado(estado: string | null | undefined): string {
  return (estado ?? '').trim().toLowerCase();
}

export function normalizarTexto(valor: string | null | undefined): string {
  return (valor ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase();
}
