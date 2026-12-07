import { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Modal,
    Platform,
    Pressable,
    ScrollView,
    Text,
    TextInput,
    View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import SelectorFecha from './SelectorFecha';
import { MascotaFormStyles } from '../styles';
import type { MascotaCreate } from '../models/mascota';

export interface MascotaFormValoresIniciales {
    nombre?: string;
    especie?: string;
    raza?: string | null;
    sexo?: string | null;
    fechaNacimiento?: string | null;
    peso?: number | null;
    observaciones?: string | null;
}

interface Props {
    titulo: string;
    subtitulo: string;
    textoBoton: string;
    valoresIniciales?: MascotaFormValoresIniciales;
    onGuardar: (datos: MascotaCreate) => Promise<void>;
    onVolver: () => void;
}

const opcionesEspecie = [
    'Perro',
    'Gato',
    'Ave',
    'Conejo',
    'Roedor',
    'Reptil',
    'Otro',
];

const opcionesSexo = ['Macho', 'Hembra', 'No especificado'];

export default function MascotaForm({
    titulo,
    subtitulo,
    textoBoton,
    valoresIniciales,
    onGuardar,
    onVolver,
}: Props) {
    const [nombre, setNombre] = useState(valoresIniciales?.nombre ?? '');
    const [especie, setEspecie] = useState(valoresIniciales?.especie ?? '');
    const [raza, setRaza] = useState(valoresIniciales?.raza ?? '');
    const [sexo, setSexo] = useState(valoresIniciales?.sexo ?? '');
    const [fechaNacimiento, setFechaNacimiento] = useState(
        valoresIniciales?.fechaNacimiento?.slice(0, 10) ?? ''
    );
    const [peso, setPeso] = useState(
        valoresIniciales?.peso != null ? String(valoresIniciales.peso) : ''
    );
    const [observaciones, setObservaciones] = useState(
        valoresIniciales?.observaciones ?? ''
    );
    const [guardando, setGuardando] = useState(false);

    const [selectorAbierto, setSelectorAbierto] = useState<
        'especie' | 'sexo' | null
    >(null);

    const seleccionarOpcion = (opcion: string) => {
        if (selectorAbierto === 'especie') {
            setEspecie(opcion);
        } else if (selectorAbierto === 'sexo') {
            setSexo(opcion === 'No especificado' ? '' : opcion);
        }

        setSelectorAbierto(null);
    };

    const guardarMascota = async () => {
        if (!nombre.trim() || !especie.trim()) {
            Alert.alert(
                'Datos incompletos',
                'El nombre y la especie son obligatorios.'
            );
            return;
        }

        let pesoNumerico: number | null = null;

        if (peso.trim()) {
            pesoNumerico = Number(peso.replace(',', '.'));

            if (!Number.isFinite(pesoNumerico) || pesoNumerico <= 0) {
                Alert.alert('Peso inválido', 'Ingresá un peso mayor a cero.');
                return;
            }
        }

        if (
            fechaNacimiento.trim() &&
            !/^\d{4}-\d{2}-\d{2}$/.test(fechaNacimiento.trim())
        ) {
            Alert.alert(
                'Fecha inválida',
                'Seleccioná la fecha de nacimiento desde el calendario.'
            );
            return;
        }

        try {
            setGuardando(true);

            await onGuardar({
                nombre: nombre.trim(),
                especie: especie.trim(),
                raza: raza.trim() || null,
                sexo: sexo.trim() || null,
                fechaNacimiento: fechaNacimiento.trim() || null,
                peso: pesoNumerico,
                observaciones: observaciones.trim() || null,
            });
        } catch (error) {
            Alert.alert(
                'No se pudo guardar',
                error instanceof Error
                    ? error.message
                    : 'Ocurrió un error al guardar la mascota.'
            );
        } finally {
            setGuardando(false);
        }
    };

    return (
        <KeyboardAvoidingView
            style={MascotaFormStyles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            <StatusBar style="dark" />

            <ScrollView
                contentContainerStyle={MascotaFormStyles.scrollContent}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
            >
                <Pressable
                    style={MascotaFormStyles.backButton}
                    onPress={onVolver}
                >
                    <Text style={MascotaFormStyles.backText}>‹ Volver</Text>
                </Pressable>

                <View style={MascotaFormStyles.header}>
                    <Text style={MascotaFormStyles.title}>{titulo}</Text>
                    <Text style={MascotaFormStyles.subtitle}>{subtitulo}</Text>
                </View>

                <View style={MascotaFormStyles.card}>
                    <Text style={MascotaFormStyles.sectionTitle}>
                        Información general
                    </Text>

                    <Text style={MascotaFormStyles.label}>Nombre *</Text>
                    <TextInput
                        style={MascotaFormStyles.input}
                        value={nombre}
                        onChangeText={setNombre}
                        placeholder="Nombre de tu mascota"
                        placeholderTextColor="#A69EAD"
                    />

                    <Text style={MascotaFormStyles.label}>Especie *</Text>

                    <Pressable
                        style={MascotaFormStyles.selectInput}
                        onPress={() => setSelectorAbierto('especie')}
                    >
                        <Text
                            style={[
                                MascotaFormStyles.selectText,
                                !especie && MascotaFormStyles.selectPlaceholder,
                            ]}
                        >
                            {especie || 'Seleccioná una especie'}
                        </Text>

                        <Text style={MascotaFormStyles.selectArrow}>⌄</Text>
                    </Pressable>

                    <Text style={MascotaFormStyles.label}>Raza</Text>
                    <TextInput
                        style={MascotaFormStyles.input}
                        value={raza}
                        onChangeText={setRaza}
                        placeholder="Raza de tu mascota"
                        placeholderTextColor="#A69EAD"
                    />

                    <Text style={MascotaFormStyles.label}>Sexo</Text>

                    <Pressable
                        style={MascotaFormStyles.selectInput}
                        onPress={() => setSelectorAbierto('sexo')}
                    >
                        <Text
                            style={[
                                MascotaFormStyles.selectText,
                                !sexo && MascotaFormStyles.selectPlaceholder,
                            ]}
                        >
                            {sexo || 'Seleccioná el sexo'}
                        </Text>

                        <Text style={MascotaFormStyles.selectArrow}>⌄</Text>
                    </Pressable>

                    <Text style={MascotaFormStyles.label}>
                        Fecha de nacimiento
                    </Text>
                    <SelectorFecha
                        value={fechaNacimiento}
                        onChange={setFechaNacimiento}
                    />

                    <Text style={MascotaFormStyles.label}>Peso (kg)</Text>
                    <TextInput
                        style={MascotaFormStyles.input}
                        value={peso}
                        onChangeText={setPeso}
                        placeholder="Ej. 8.5"
                        placeholderTextColor="#A69EAD"
                        keyboardType="decimal-pad"
                    />

                    <Text style={MascotaFormStyles.label}>Observaciones</Text>
                    <TextInput
                        style={[
                            MascotaFormStyles.input,
                            MascotaFormStyles.textArea,
                        ]}
                        value={observaciones}
                        onChangeText={setObservaciones}
                        placeholder="Información adicional sobre tu mascota..."
                        placeholderTextColor="#A69EAD"
                        multiline
                        textAlignVertical="top"
                    />

                    <Text style={MascotaFormStyles.requiredNote}>
                        * Campos obligatorios
                    </Text>

                    <Pressable
                        style={[
                            MascotaFormStyles.saveButton,
                            guardando && MascotaFormStyles.disabledButton,
                        ]}
                        onPress={guardarMascota}
                        disabled={guardando}
                    >
                        {guardando ? (
                            <ActivityIndicator color="#FFFFFF" />
                        ) : (
                            <Text style={MascotaFormStyles.saveButtonText}>
                                {textoBoton}
                            </Text>
                        )}
                    </Pressable>

                    <Pressable
                        style={MascotaFormStyles.cancelButton}
                        onPress={onVolver}
                        disabled={guardando}
                    >
                        <Text style={MascotaFormStyles.cancelButtonText}>
                            Cancelar
                        </Text>
                    </Pressable>
                </View>
            </ScrollView>

            <Modal
                visible={selectorAbierto !== null}
                transparent
                animationType="fade"
                onRequestClose={() => setSelectorAbierto(null)}
            >
                <Pressable
                    style={MascotaFormStyles.modalOverlay}
                    onPress={() => setSelectorAbierto(null)}
                >
                    <Pressable
                        style={MascotaFormStyles.modalContent}
                        onPress={() => {}}
                    >
                        <Text style={MascotaFormStyles.modalTitle}>
                            {selectorAbierto === 'especie'
                                ? 'Seleccioná la especie'
                                : 'Seleccioná el sexo'}
                        </Text>

                        {(selectorAbierto === 'especie'
                            ? opcionesEspecie
                            : opcionesSexo
                        ).map((opcion) => (
                            <Pressable
                                key={opcion}
                                style={MascotaFormStyles.optionButton}
                                onPress={() => seleccionarOpcion(opcion)}
                            >
                                <Text style={MascotaFormStyles.optionText}>
                                    {opcion}
                                </Text>
                            </Pressable>
                        ))}

                        <Pressable
                            style={MascotaFormStyles.modalCancel}
                            onPress={() => setSelectorAbierto(null)}
                        >
                            <Text style={MascotaFormStyles.modalCancelText}>
                                Cancelar
                            </Text>
                        </Pressable>
                    </Pressable>
                </Pressable>
            </Modal>
        </KeyboardAvoidingView>
    );
}
