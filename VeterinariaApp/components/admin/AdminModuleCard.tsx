import { Pressable, Text, View } from 'react-native';

import { AdminStyles } from '../../styles';

interface Props {
  icon: string;
  title: string;
  description: string;
  onPress: () => void;
}

export default function AdminModuleCard({
  icon,
  title,
  description,
  onPress,
}: Props) {
  return (
    <Pressable
      style={({ pressed }) => [
        AdminStyles.moduleCard,
        pressed && AdminStyles.moduleCardPressed,
      ]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Abrir ${title}`}
    >
      <View style={AdminStyles.moduleIcon}>
        <Text style={AdminStyles.moduleIconText}>{icon}</Text>
      </View>
      <Text style={AdminStyles.moduleTitle}>{title}</Text>
      <Text style={AdminStyles.moduleDescription}>{description}</Text>
    </Pressable>
  );
}
