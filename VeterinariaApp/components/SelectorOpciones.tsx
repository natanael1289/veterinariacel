import { Pressable, Text, View } from 'react-native';
import { SelectorOpcionesStyles } from '../styles';

export interface OpcionSeleccion<T extends number | string> {
  id: T;
  etiqueta: string;
  descripcion?: string | null;
}

interface Props<T extends number | string> {
  opciones: OpcionSeleccion<T>[];
  seleccionada: T | null;
  onSeleccionar: (id: T) => void;
  mensajeVacio?: string;
}

export default function SelectorOpciones<T extends number | string>({
  opciones,
  seleccionada,
  onSeleccionar,
  mensajeVacio = 'No hay opciones disponibles.',
}: Props<T>) {
  if (opciones.length === 0) {
    return (
      <Text style={SelectorOpcionesStyles.emptyText}>{mensajeVacio}</Text>
    );
  }

  return (
    <View style={SelectorOpcionesStyles.list}>
      {opciones.map((opcion) => {
        const activa = opcion.id === seleccionada;

        return (
          <Pressable
            key={String(opcion.id)}
            style={({ pressed }) => [
              SelectorOpcionesStyles.option,
              activa && SelectorOpcionesStyles.optionSelected,
              pressed && SelectorOpcionesStyles.optionPressed,
            ]}
            onPress={() => onSeleccionar(opcion.id)}
            accessibilityRole="button"
            accessibilityState={{ selected: activa }}
          >
            <View style={SelectorOpcionesStyles.optionContent}>
              <Text
                style={[
                  SelectorOpcionesStyles.optionLabel,
                  activa && SelectorOpcionesStyles.optionLabelSelected,
                ]}
              >
                {opcion.etiqueta}
              </Text>

              {opcion.descripcion ? (
                <Text style={SelectorOpcionesStyles.optionDescription}>
                  {opcion.descripcion}
                </Text>
              ) : null}
            </View>

            <View
              style={[
                SelectorOpcionesStyles.check,
                activa && SelectorOpcionesStyles.checkSelected,
              ]}
            >
              {activa ? (
                <Text style={SelectorOpcionesStyles.checkText}>✓</Text>
              ) : null}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}
