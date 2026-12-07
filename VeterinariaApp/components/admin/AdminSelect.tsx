import { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';

import { AdminStyles, Colors } from '../../styles';

export interface OpcionAdmin<T extends string | number = number> {
  id: T;
  etiqueta: string;
  descripcion?: string | null;
}

interface Props<T extends string | number> {
  label?: string;
  placeholder?: string;
  value: T | null;
  options: OpcionAdmin<T>[];
  onChange: (id: T) => void;
  disabled?: boolean;
  error?: string;
  searchable?: boolean;
  emptyMessage?: string;
}

export default function AdminSelect<T extends string | number>({
  label,
  placeholder = 'Seleccioná una opción',
  value,
  options,
  onChange,
  disabled = false,
  error,
  searchable = false,
  emptyMessage = 'No hay opciones disponibles.',
}: Props<T>) {
  const [abierto, setAbierto] = useState(false);
  const [busqueda, setBusqueda] = useState('');

  const seleccionada = options.find((opcion) => opcion.id === value) ?? null;

  const filtradas = useMemo(() => {
    if (!searchable || !busqueda.trim()) {
      return options;
    }

    const termino = busqueda.trim().toLowerCase();

    return options.filter(
      (opcion) =>
        opcion.etiqueta.toLowerCase().includes(termino) ||
        (opcion.descripcion ?? '').toLowerCase().includes(termino)
    );
  }, [busqueda, options, searchable]);

  const abrir = () => {
    if (disabled) {
      return;
    }

    setBusqueda('');
    setAbierto(true);
  };

  const seleccionar = (id: T) => {
    onChange(id);
    setAbierto(false);
  };

  return (
    <View style={AdminStyles.fieldGroup}>
      {label ? <Text style={AdminStyles.label}>{label}</Text> : null}

      <Pressable
        style={[
          AdminStyles.selectField,
          disabled && AdminStyles.selectFieldDisabled,
          error ? AdminStyles.inputError : null,
        ]}
        onPress={abrir}
        accessibilityRole="button"
        accessibilityState={{ disabled }}
      >
        <Text
          style={[
            AdminStyles.selectValue,
            !seleccionada && AdminStyles.selectPlaceholder,
          ]}
          numberOfLines={1}
        >
          {seleccionada?.etiqueta ?? placeholder}
        </Text>
        <Text style={AdminStyles.selectIcon}>⌄</Text>
      </Pressable>

      {error ? <Text style={AdminStyles.fieldError}>{error}</Text> : null}

      <Modal
        visible={abierto}
        transparent
        animationType="fade"
        onRequestClose={() => setAbierto(false)}
      >
        <Pressable
          style={AdminStyles.modalOverlay}
          onPress={() => setAbierto(false)}
        >
          <Pressable
            style={AdminStyles.modalContent}
            onPress={(evento) => evento.stopPropagation()}
          >
            <Text style={AdminStyles.modalTitle}>{label ?? placeholder}</Text>

            {searchable ? (
              <View style={AdminStyles.searchBar}>
                <Text style={AdminStyles.searchIcon}>⌕</Text>
                <TextInput
                  style={AdminStyles.searchInput}
                  value={busqueda}
                  onChangeText={setBusqueda}
                  placeholder="Buscar..."
                  placeholderTextColor={Colors.placeholder}
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>
            ) : null}

            <ScrollView
              style={AdminStyles.modalList}
              keyboardShouldPersistTaps="handled"
            >
              {filtradas.length === 0 ? (
                <Text style={AdminStyles.emptyDescription}>{emptyMessage}</Text>
              ) : (
                filtradas.map((opcion) => {
                  const activa = opcion.id === value;

                  return (
                    <Pressable
                      key={String(opcion.id)}
                      style={[
                        AdminStyles.optionButton,
                        activa && AdminStyles.optionButtonActive,
                      ]}
                      onPress={() => seleccionar(opcion.id)}
                    >
                      <View style={{ flex: 1 }}>
                        <Text
                          style={[
                            AdminStyles.optionText,
                            activa && AdminStyles.optionTextActive,
                          ]}
                        >
                          {opcion.etiqueta}
                        </Text>

                        {opcion.descripcion ? (
                          <Text style={AdminStyles.optionDescription}>
                            {opcion.descripcion}
                          </Text>
                        ) : null}
                      </View>

                      {activa ? (
                        <Text style={AdminStyles.optionCheck}>✓</Text>
                      ) : null}
                    </Pressable>
                  );
                })
              )}
            </ScrollView>

            <Pressable
              style={AdminStyles.modalCancel}
              onPress={() => setAbierto(false)}
            >
              <Text style={AdminStyles.modalCancelText}>Cancelar</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}
