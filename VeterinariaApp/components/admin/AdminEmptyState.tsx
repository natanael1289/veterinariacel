import { Pressable, Text, View } from 'react-native';

import { AdminStyles, Colors } from '../../styles';

interface Props {
  icon?: string;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export default function AdminEmptyState({
  icon = '🐾',
  title,
  description,
  actionLabel,
  onAction,
}: Props) {
  return (
    <View style={AdminStyles.emptyCard}>
      <Text style={AdminStyles.emptyIcon}>{icon}</Text>
      <Text style={AdminStyles.emptyTitle}>{title}</Text>
      {description ? (
        <Text style={AdminStyles.emptyDescription}>{description}</Text>
      ) : null}

      {actionLabel && onAction ? (
        <Pressable
          style={{
            marginTop: 13,
            paddingHorizontal: 16,
            paddingVertical: 10,
            borderRadius: 10,
            backgroundColor: Colors.primaryLight,
          }}
          onPress={onAction}
        >
          <Text style={AdminStyles.retryButtonText}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}
