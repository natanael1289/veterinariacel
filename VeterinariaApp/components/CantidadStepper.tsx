import { Pressable, StyleProp, Text, View, ViewStyle } from 'react-native';
import { CantidadStepperStyles } from '../styles';

interface Props {
  cantidad: number;
  onCambiar: (cantidad: number) => void;
  minimo?: number;
  maximo?: number;
  deshabilitado?: boolean;
  estilo?: StyleProp<ViewStyle>;
}

export default function CantidadStepper({
  cantidad,
  onCambiar,
  minimo = 1,
  maximo,
  deshabilitado = false,
  estilo,
}: Props) {
  const puedeRestar = !deshabilitado && cantidad > minimo;
  const puedeSumar =
    !deshabilitado && (maximo === undefined || cantidad < maximo);

  return (
    <View style={[CantidadStepperStyles.container, estilo]}>
      <Pressable
        style={({ pressed }) => [
          CantidadStepperStyles.button,
          pressed && puedeRestar && CantidadStepperStyles.buttonPressed,
          !puedeRestar && CantidadStepperStyles.buttonDisabled,
        ]}
        onPress={() => {
          if (puedeRestar) {
            onCambiar(cantidad - 1);
          }
        }}
        disabled={!puedeRestar}
        accessibilityRole="button"
        accessibilityLabel="Disminuir cantidad"
      >
        <Text style={CantidadStepperStyles.buttonText}>−</Text>
      </Pressable>

      <Text style={CantidadStepperStyles.value}>{cantidad}</Text>

      <Pressable
        style={({ pressed }) => [
          CantidadStepperStyles.button,
          pressed && puedeSumar && CantidadStepperStyles.buttonPressed,
          !puedeSumar && CantidadStepperStyles.buttonDisabled,
        ]}
        onPress={() => {
          if (puedeSumar) {
            onCambiar(cantidad + 1);
          }
        }}
        disabled={!puedeSumar}
        accessibilityRole="button"
        accessibilityLabel="Aumentar cantidad"
      >
        <Text style={CantidadStepperStyles.buttonText}>+</Text>
      </Pressable>
    </View>
  );
}
