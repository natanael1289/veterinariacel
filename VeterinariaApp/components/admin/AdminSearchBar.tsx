import { Pressable, Text, TextInput, View } from 'react-native';

import { AdminStyles, Colors } from '../../styles';

interface Props {
  value: string;
  onChangeText: (valor: string) => void;
  placeholder?: string;
}

export default function AdminSearchBar({
  value,
  onChangeText,
  placeholder = 'Buscar...',
}: Props) {
  return (
    <View style={AdminStyles.searchBar}>
      <Text style={AdminStyles.searchIcon}>⌕</Text>

      <TextInput
        style={AdminStyles.searchInput}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={Colors.placeholder}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
      />

      {value ? (
        <Pressable
          style={AdminStyles.searchClear}
          onPress={() => onChangeText('')}
          accessibilityRole="button"
          accessibilityLabel="Borrar búsqueda"
        >
          <Text style={AdminStyles.searchClearText}>×</Text>
        </Pressable>
      ) : null}
    </View>
  );
}
