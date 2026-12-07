import {
  StyleProp,
  Text,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from 'react-native';

import { AdminStyles } from '../../styles';

interface Props
  extends Omit<
    TextInputProps,
    'style' | 'value' | 'onChangeText' | 'placeholderTextColor'
  > {
  label?: string;
  value: string;
  onChangeText: (valor: string) => void;
  error?: string;
  helpText?: string;
  containerStyle?: StyleProp<ViewStyle>;
}

export default function AdminField({
  label,
  value,
  onChangeText,
  error,
  helpText,
  containerStyle,
  multiline,
  editable = true,
  ...rest
}: Props) {
  return (
    <View style={[AdminStyles.fieldGroup, containerStyle]}>
      {label ? <Text style={AdminStyles.label}>{label}</Text> : null}

      <TextInput
        {...rest}
        style={[
          AdminStyles.input,
          multiline && AdminStyles.inputMultiline,
          !editable && AdminStyles.inputDisabled,
          error ? AdminStyles.inputError : null,
        ]}
        value={value}
        onChangeText={onChangeText}
        placeholderTextColor="#A69EAD"
        editable={editable}
        multiline={multiline}
      />

      {error ? <Text style={AdminStyles.fieldError}>{error}</Text> : null}
      {!error && helpText ? (
        <Text style={AdminStyles.helpText}>{helpText}</Text>
      ) : null}
    </View>
  );
}
