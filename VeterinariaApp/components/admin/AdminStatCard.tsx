import { Pressable, Text, View } from 'react-native';

import { AdminStyles } from '../../styles';

interface Props {
  icon: string;
  label: string;
  value: string;
  hint?: string;
  onPress?: () => void;
}

export default function AdminStatCard({
  icon,
  label,
  value,
  hint,
  onPress,
}: Props) {
  const contenido = (
    <>
      <View style={AdminStyles.statIcon}>
        <Text style={AdminStyles.statIconText}>{icon}</Text>
      </View>
      <Text style={AdminStyles.statLabel}>{label}</Text>
      <Text style={AdminStyles.statValue}>{value}</Text>
      {hint ? <Text style={AdminStyles.statHint}>{hint}</Text> : null}
    </>
  );

  if (onPress) {
    return (
      <Pressable
        style={({ pressed }) => [
          AdminStyles.statCard,
          pressed && AdminStyles.statCardPressed,
        ]}
        onPress={onPress}
      >
        {contenido}
      </Pressable>
    );
  }

  return <View style={AdminStyles.statCard}>{contenido}</View>;
}
