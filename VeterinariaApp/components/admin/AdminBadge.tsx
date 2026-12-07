import { StyleProp, Text, View, ViewStyle } from 'react-native';

import { AdminStyles } from '../../styles';

export type TonoBadge =
  | 'neutral'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info'
  | 'purple';

interface Props {
  label: string;
  tone?: TonoBadge;
  style?: StyleProp<ViewStyle>;
}

const ESTILOS_FONDO: Record<TonoBadge, object> = {
  neutral: AdminStyles.badgeNeutral,
  success: AdminStyles.badgeSuccess,
  warning: AdminStyles.badgeWarning,
  danger: AdminStyles.badgeDanger,
  info: AdminStyles.badgeInfo,
  purple: AdminStyles.badgePurple,
};

const ESTILOS_TEXTO: Record<TonoBadge, object> = {
  neutral: AdminStyles.badgeNeutralText,
  success: AdminStyles.badgeSuccessText,
  warning: AdminStyles.badgeWarningText,
  danger: AdminStyles.badgeDangerText,
  info: AdminStyles.badgeInfoText,
  purple: AdminStyles.badgePurpleText,
};

export function tonoEstadoTurno(estado: string | null | undefined): TonoBadge {
  switch ((estado ?? '').trim().toLowerCase()) {
    case 'confirmado':
    case 'atendido':
    case 'realizado':
      return 'success';
    case 'pendiente':
      return 'warning';
    case 'cancelado':
      return 'danger';
    default:
      return 'neutral';
  }
}

export default function AdminBadge({ label, tone = 'neutral', style }: Props) {
  return (
    <View style={[AdminStyles.badge, ESTILOS_FONDO[tone], style]}>
      <Text style={[AdminStyles.badgeText, ESTILOS_TEXTO[tone]]}>{label}</Text>
    </View>
  );
}
