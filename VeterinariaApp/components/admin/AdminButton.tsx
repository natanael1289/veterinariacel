import {
  ActivityIndicator,
  Pressable,
  StyleProp,
  Text,
  View,
  ViewStyle,
} from 'react-native';

import { AdminStyles, Colors } from '../../styles';

type Variante = 'primary' | 'secondary' | 'danger' | 'ghost';

interface Props {
  label: string;
  onPress: () => void;
  variant?: Variante;
  loading?: boolean;
  disabled?: boolean;
  icon?: string;
  compact?: boolean;
  style?: StyleProp<ViewStyle>;
}

const ESTILOS_BOTON: Record<Variante, object> = {
  primary: AdminStyles.buttonPrimary,
  secondary: AdminStyles.buttonSecondary,
  danger: AdminStyles.buttonDanger,
  ghost: AdminStyles.buttonGhost,
};

const ESTILOS_TEXTO: Record<Variante, object> = {
  primary: AdminStyles.buttonTextPrimary,
  secondary: AdminStyles.buttonTextSecondary,
  danger: AdminStyles.buttonTextDanger,
  ghost: AdminStyles.buttonTextGhost,
};

const COLOR_INDICADOR: Record<Variante, string> = {
  primary: Colors.surface,
  secondary: Colors.primaryDark,
  danger: Colors.danger,
  ghost: Colors.textSecondary,
};

export default function AdminButton({
  label,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
  icon,
  compact = false,
  style,
}: Props) {
  const bloqueado = disabled || loading;

  return (
    <Pressable
      style={({ pressed }) => [
        AdminStyles.button,
        ESTILOS_BOTON[variant],
        compact && {
          minHeight: 38,
          paddingHorizontal: 12,
          borderRadius: 10,
        },
        bloqueado && AdminStyles.buttonDisabled,
        pressed && !bloqueado && { opacity: 0.88 },
        style,
      ]}
      onPress={onPress}
      disabled={bloqueado}
      accessibilityRole="button"
      accessibilityState={{ disabled: bloqueado }}
    >
      {loading ? (
        <ActivityIndicator size="small" color={COLOR_INDICADOR[variant]} />
      ) : (
        <>
          {icon ? (
            <Text style={[AdminStyles.buttonIcon, ESTILOS_TEXTO[variant]]}>
              {icon}
            </Text>
          ) : null}

          <View>
            <Text
              style={[
                AdminStyles.buttonText,
                ESTILOS_TEXTO[variant],
                compact && { fontSize: 12 },
              ]}
            >
              {label}
            </Text>
          </View>
        </>
      )}
    </Pressable>
  );
}
