import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';

function describirError(error: unknown): string {
  if (error instanceof Error && error.message.trim()) {
    return error.message;
  }

  return 'Ocurrió un error inesperado.';
}

export interface EstadoAdminData<T> {
  datos: T | null;
  cargando: boolean;
  refrescando: boolean;
  error: string;
  recargar: () => void;
}

/**
 * Carga datos cada vez que la pantalla recibe el foco.
 * El llamador debe memoizar `cargar` con useCallback.
 */
export function useAdminData<T>(cargar: () => Promise<T>): EstadoAdminData<T> {
  const [datos, setDatos] = useState<T | null>(null);
  const [cargando, setCargando] = useState(true);
  const [refrescando, setRefrescando] = useState(false);
  const [error, setError] = useState('');

  const ejecutar = useCallback(
    async (modo: 'inicial' | 'refresco') => {
      if (modo === 'inicial') {
        setCargando(true);
      } else {
        setRefrescando(true);
      }

      setError('');

      try {
        const resultado = await cargar();
        setDatos(resultado);
      } catch (err) {
        setError(describirError(err));
      } finally {
        setCargando(false);
        setRefrescando(false);
      }
    },
    [cargar]
  );

  useFocusEffect(
    useCallback(() => {
      let activo = true;

      const ejecutarConControl = async () => {
        setCargando(true);
        setError('');

        try {
          const resultado = await cargar();

          if (activo) {
            setDatos(resultado);
          }
        } catch (err) {
          if (activo) {
            setError(describirError(err));
          }
        } finally {
          if (activo) {
            setCargando(false);
          }
        }
      };

      ejecutarConControl();

      return () => {
        activo = false;
      };
    }, [cargar])
  );

  return {
    datos,
    cargando,
    refrescando,
    error,
    recargar: () => {
      ejecutar('refresco');
    },
  };
}
