import { useState } from 'react';
import {
    Modal,
    Platform,
    Pressable,
    Text,
    View,
} from 'react-native';
import DateTimePicker, {
    DateTimePickerAndroid,
} from '@react-native-community/datetimepicker';
import { SelectorFechaStyles } from '../styles';

type Props = {
    value: string;
    onChange: (fecha: string) => void;
    placeholder?: string;
    minimumDate?: Date;
    maximumDate?: Date;
    accessibilityLabel?: string;
};

const FECHA_MINIMA = new Date(1900, 0, 1);

const dosDigitos = (numero: number) => String(numero).padStart(2, '0');

const aISO = (fecha: Date) =>
    `${fecha.getFullYear()}-${dosDigitos(fecha.getMonth() + 1)}-${dosDigitos(
        fecha.getDate()
    )}`;

const aFechaLocal = (valor: string) => {
    const coincidencia = /^(\d{4})-(\d{2})-(\d{2})$/.exec(valor);

    if (!coincidencia) {
        return new Date();
    }

    const [, anio, mes, dia] = coincidencia;

    return new Date(Number(anio), Number(mes) - 1, Number(dia), 12);
};

const aTextoVisible = (valor: string) => {
    const fecha = aFechaLocal(valor);

    return `${dosDigitos(fecha.getDate())}/${dosDigitos(
        fecha.getMonth() + 1
    )}/${fecha.getFullYear()}`;
};

export default function SelectorFecha({
    value,
    onChange,
    placeholder = 'Seleccioná una fecha',
    minimumDate = FECHA_MINIMA,
    maximumDate = new Date(),
    accessibilityLabel = 'Seleccionar fecha',
}: Props) {
    const [modalAbierto, setModalAbierto] = useState(false);
    const [fechaTemporal, setFechaTemporal] = useState<Date>(() => new Date());

    const abrirSelector = () => {
        const fechaInicial = value ? aFechaLocal(value) : new Date();

        if (Platform.OS === 'android') {
            DateTimePickerAndroid.open({
                value: fechaInicial,
                mode: 'date',
                display: 'calendar',
                minimumDate,
                maximumDate,
                positiveButton: { label: 'Aceptar' },
                negativeButton: { label: 'Cancelar' },
                onValueChange: (_evento, fecha) => onChange(aISO(fecha)),
            });
            return;
        }

        setFechaTemporal(fechaInicial);
        setModalAbierto(true);
    };

    const confirmarFecha = () => {
        onChange(aISO(fechaTemporal));
        setModalAbierto(false);
    };

    return (
        <>
            <Pressable
                style={SelectorFechaStyles.field}
                onPress={abrirSelector}
                accessibilityRole="button"
                accessibilityLabel={accessibilityLabel}
            >
                <Text
                    style={[
                        SelectorFechaStyles.value,
                        !value && SelectorFechaStyles.placeholder,
                    ]}
                >
                    {value ? aTextoVisible(value) : placeholder}
                </Text>

                <View style={SelectorFechaStyles.fieldActions}>
                    {value ? (
                        <Pressable
                            onPress={(evento) => {
                                evento.stopPropagation();
                                onChange('');
                            }}
                            hitSlop={10}
                            accessibilityRole="button"
                            accessibilityLabel="Borrar fecha"
                        >
                            <Text style={SelectorFechaStyles.clearText}>×</Text>
                        </Pressable>
                    ) : null}

                    <Text style={SelectorFechaStyles.calendarIcon}>📅</Text>
                </View>
            </Pressable>

            <Modal
                visible={modalAbierto}
                transparent
                animationType="fade"
                onRequestClose={() => setModalAbierto(false)}
            >
                <Pressable
                    style={SelectorFechaStyles.modalOverlay}
                    onPress={() => setModalAbierto(false)}
                >
                    <Pressable
                        style={SelectorFechaStyles.modalContent}
                        onPress={() => {}}
                    >
                        <Text style={SelectorFechaStyles.modalTitle}>
                            Seleccioná la fecha
                        </Text>

                        <DateTimePicker
                            value={fechaTemporal}
                            mode="date"
                            display="inline"
                            locale="es-UY"
                            themeVariant="light"
                            accentColor="#70589F"
                            minimumDate={minimumDate}
                            maximumDate={maximumDate}
                            onValueChange={(_evento, fecha) =>
                                setFechaTemporal(fecha)
                            }
                            style={SelectorFechaStyles.picker}
                        />

                        <View style={SelectorFechaStyles.modalActions}>
                            <Pressable
                                style={SelectorFechaStyles.cancelButton}
                                onPress={() => setModalAbierto(false)}
                            >
                                <Text style={SelectorFechaStyles.cancelButtonText}>
                                    Cancelar
                                </Text>
                            </Pressable>

                            <Pressable
                                style={SelectorFechaStyles.confirmButton}
                                onPress={confirmarFecha}
                            >
                                <Text style={SelectorFechaStyles.confirmButtonText}>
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
