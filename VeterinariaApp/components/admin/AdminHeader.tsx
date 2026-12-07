import type { ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';

import { AdminStyles } from '../../styles';

interface Props {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  onBack?: () => void;
  action?: ReactNode;
}

export default function AdminHeader({
  title,
  subtitle,
  eyebrow,
  onBack,
  action,
}: Props) {
  return (
    <View style={AdminStyles.header}>
      {onBack ? (
        <Pressable style={AdminStyles.backButton} onPress={onBack}>
          <Text style={AdminStyles.backText}>‹ Volver</Text>
        </Pressable>
      ) : null}

      <View style={AdminStyles.headerRow}>
        <View style={AdminStyles.headerText}>
          {eyebrow ? <Text style={AdminStyles.eyebrow}>{eyebrow}</Text> : null}
          <Text style={AdminStyles.title}>{title}</Text>
          {subtitle ? (
            <Text style={AdminStyles.subtitle}>{subtitle}</Text>
          ) : null}
        </View>

        {action ? <View>{action}</View> : null}
      </View>
    </View>
  );
}
