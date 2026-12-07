import { Pressable, Text, View } from 'react-native';

import { AdminStyles } from '../../styles';

interface Props {
  mensaje: string;
  onRetry?: () => void;
}

export default function AdminErrorState({ mensaje, onRetry }: Props) {
  return (
    <View style={AdminStyles.errorCard}>
      <Text style={AdminStyles.errorIcon}>⚠️</Text>
      <Text style={AdminStyles.errorTitle}>No pudimos cargar la información</Text>
      <Text style={AdminStyles.errorDescription}>{mensaje}</Text>

      {onRetry ? (
        <Pressable style={AdminStyles.retryButton} onPress={onRetry}>
          <Text style={AdminStyles.retryButtonText}>Volver a intentar</Text>
        </Pressable>
      ) : null}
    </View>
  );
}
