import { ActivityIndicator, Text, View } from 'react-native';

import { AdminStyles, Colors } from '../../styles';

export default function AdminLoading({
  mensaje = 'Cargando información...',
}: {
  mensaje?: string;
}) {
  return (
    <View style={AdminStyles.loadingContent}>
      <ActivityIndicator size="large" color={Colors.primary} />
      <Text style={AdminStyles.loadingText}>{mensaje}</Text>
    </View>
  );
}
