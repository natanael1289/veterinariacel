import { useState } from 'react';
import { Modal, Platform, Pressable, Text, View } from 'react-native';
import DateTimePicker, {
  DateTimePickerAndroid,
} from '@react-native-community/datetimepicker';

import { SelectorHoraStyles } from '../styles';

type Props = {
  value: string;
  onChange: (hora: string) => void;
  placeholder?: string;
  accessibilityLabel?: string;
};

const dosDigitos = (numero: number) => String(numero).padStart(2, '0');

const aHora = (fecha: Date) =>
  `${dosDigitos(fecha.getHours())}:${dosDigitos(fecha.getMinutes())}`;

const aFechaLocal = (valor: string) => {
  const coincidencia = /^(\d{2}):(\d{2})$/.exec(valor);

  if (!coincidencia) {
    return new Date();
  }

  const [, horas, minutos] = coincidencia;
  const fecha = new Date();

  fecha.setHours(Number(horas), Number(minutos), 0, 0);

  return fecha;
};

export default function SelectorHora({
  value,
  onChange,
  placeholder = 'Seleccioná la hora',
  accessibilityLabel = 'Seleccionar hora',
}: Props) {
  const [modalAbierto, setModalAbierto] = useState(false);
  const [horaTemporal, setHoraTemporal] = useState<Date>(() => new Date());

  const abrirSelector = () => {
    const horaInicial = aFechaLocal(value);

    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({
        value: horaInicial,
        mode: 'time',
        is24Hour: true,
        display: 'clock',
        positiveButton: { label: 'Aceptar' },
        negativeButton: { label: 'Cancelar' },
        onValueChange: (_evento, fecha) => onChange(aHora(fecha)),
      });
      return;
    }

    setHoraTemporal(horaInicial);
    setModalAbierto(true);
  };

  const confirmarHora = () => {
    onChange(aHora(horaTemporal));
    setModalAbierto(false);
  };

  return (
    <>
      <Pressable
        style={SelectorHoraStyles.field}
        onPress={abrirSelector}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
      >
        <Text
          style={[
            SelectorHoraStyles.value,
            !value && SelectorHoraStyles.placeholder,
          ]}
        >
          {value || placeholder}
        </Text>

        <View style={SelectorHoraStyles.fieldActions}>
          {value ? (
            <Pressable
              onPress={(evento) => {
                evento.stopPropagation();
                onChange('');
              }}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="Borrar hora"
            >
              <Text style={SelectorHoraStyles.clearText}>×</Text>
            </Pressable>
          ) : null}

          <Text style={SelectorHoraStyles.clockIcon}>🕒</Text>
        </View>
      </Pressable>

      <Modal
        visible={modalAbierto}
        transparent
        animationType="fade"
        onRequestClose={() => setModalAbierto(false)}
      >
        <Pressable
          style={SelectorHoraStyles.modalOverlay}
          onPress={() => setModalAbierto(false)}
        >
          <Pressable
            style={SelectorHoraStyles.modalContent}
            onPress={() => {}}
          >
            <Text style={SelectorHoraStyles.modalTitle}>
              Seleccioná la hora
            </Text>

            <DateTimePicker
              value={horaTemporal}
              mode="time"
              display="spinner"
              locale="es-UY"
              themeVariant="light"
              accentColor="#70589F"
              is24Hour
              onValueChange={(_evento, fecha) => setHoraTemporal(fecha)}
              style={SelectorHoraStyles.picker}
            />

            <View style={SelectorHoraStyles.modalActions}>
              <Pressable
                style={SelectorHoraStyles.cancelButton}
                onPress={() => setModalAbierto(false)}
              >
                <Text style={SelectorHoraStyles.cancelButtonText}>
                  Cancelar
                </Text>
              </Pressable>

              <Pressable
                style={SelectorHoraStyles.confirmButton}
                onPress={confirmarHora}
              >
                <Text style={SelectorHoraStyles.confirmButtonText}>
                  Listo
                </Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}
