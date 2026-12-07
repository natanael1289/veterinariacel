import type { ReactNode } from 'react';
import {
  RefreshControl,
  ScrollView,
  StyleProp,
  View,
  ViewStyle,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';

import { AdminStyles, Colors } from '../../styles';

interface Props {
  children: ReactNode;
  scroll?: boolean;
  refreshing?: boolean;
  onRefresh?: () => void;
  contentContainerStyle?: StyleProp<ViewStyle>;
}

export default function AdminScreen({
  children,
  scroll = true,
  refreshing = false,
  onRefresh,
  contentContainerStyle,
}: Props) {
  if (!scroll) {
    return (
      <View style={AdminStyles.container}>
        <StatusBar style="dark" />
        <View style={[AdminStyles.staticContent, contentContainerStyle]}>
          {children}
        </View>
      </View>
    );
  }

  return (
    <View style={AdminStyles.container}>
      <StatusBar style="dark" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[AdminStyles.scrollContent, contentContainerStyle]}
        refreshControl={
          onRefresh ? (
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={Colors.primary}
            />
          ) : undefined
        }
      >
        {children}
      </ScrollView>
    </View>
  );
}
