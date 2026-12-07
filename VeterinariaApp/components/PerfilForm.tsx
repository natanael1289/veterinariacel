import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native';

import { AuthStyles, Colors, GlobalStyles, Typography } from '../styles';
import type { ClienteCreate } from '../models/cliente';

export interface PerfilValoresIniciales {
  nombre?: string;
  segundoNombre?: string | null;
  apellido?: string;
  segundoApellido?: string | null;
  documento?: string | null;
  telefono?: string;
  mail?: string | null;
  direccion?: string | null;
}

interface Props {
  titulo: string;
  descripcion: string;
  textoBoton: string;
  valoresIniciales?: PerfilValoresIniciales;
  onGuardar: (datos: ClienteCreate) => Promise<void>;
}

export default function PerfilForm({
  titulo,
  descripcion,
  textoBoton,
  valoresIniciales,
  onGuardar,
}: Props) {
  const [nombre, setNombre] = useState(valoresIniciales?.nombre ?? '');
  const [segundoNombre, setSegundoNombre] = useState(
    valoresIniciales?.segundoNombre ?? ''
  );
  const [apellido, setApellido] = useState(valoresIniciales?.apellido ?? '');
  const [segundoApellido, setSegundoApellido] = useState(
    valoresIniciales?.segundoApellido ?? ''
  );
  const [documento, setDocumento] = useState(
    valoresIniciales?.documento ?? ''
  );
  const [telefono, setTelefono] = useState(valoresIniciales?.telefono ?? '');
  const [mail, setMail] = useState(valoresIniciales?.mail ?? '');
  const [direccion, setDireccion] = useState(
    valoresIniciales?.direccion ?? ''
  );
  const [guardando, setGuardando] = useState(false);

  const guardarPerfil = async () => {
    if (!nombre.trim() || !apellido.trim() || !telefono.trim()) {
      Alert.alert(
        'Datos incompletos',
        'El nombre, apellido y teléfono son obligatorios.'
      );
      return;
    }

    const datos: ClienteCreate = {
      nombre: nombre.trim(),
      segundoNombre: segundoNombre.trim() || null,
      apellido: apellido.trim(),
      segundoApellido: segundoApellido.trim() || null,
      documento: documento.trim() || null,
      telefono: telefono.trim(),
      mail: mail.trim() || null,
      direccion: direccion.trim() || null,
    };

    try {
      setGuardando(true);

      await onGuardar(datos);
    } catch (error) {
      Alert.alert(
        'Error',
        error instanceof Error
          ? error.message
          : 'Ocurrió un error inesperado.'
      );
    } finally {
      setGuardando(false);
    }
  };

  const campo = (
    tituloCampo: string,
    valor: string,
    cambiar: (texto: string) => void,
    placeholder: string,
    obligatorio = false,
    tipo: 'default' | 'numeric' | 'email-address' | 'phone-pad' = 'default'
  ) => (
    <View style={GlobalStyles.inputGroup}>
      <Text style={GlobalStyles.label}>
        {tituloCampo}
        {obligatorio ? ' *' : ''}
      </Text>

      <TextInput
        style={GlobalStyles.input}
        value={valor}
        onChangeText={cambiar}
        placeholder={placeholder}
        placeholderTextColor={Colors.placeholder}
        keyboardType={tipo}
        autoCapitalize={tipo === 'email-address' ? 'none' : 'sentences'}
        editable={!guardando}
      />
    </View>
  );

  return (
    <View style={GlobalStyles.card}>
      <Text style={[Typography.title, AuthStyles.cardTitle]}>{titulo}</Text>

      <Text style={AuthStyles.description}>{descripcion}</Text>

      {campo('Nombre', nombre, setNombre, 'Tu nombre', true)}
      {campo(
        'Segundo nombre',
        segundoNombre,
        setSegundoNombre,
        'Segundo nombre'
      )}
      {campo('Apellido', apellido, setApellido, 'Tu apellido', true)}
      {campo(
        'Segundo apellido',
        segundoApellido,
        setSegundoApellido,
        'Segundo apellido'
      )}
      {campo(
        'Documento',
        documento,
        setDocumento,
        'Número de documento',
        false,
        'numeric'
      )}
      {campo(
        'Teléfono',
        telefono,
        setTelefono,
        'Tu teléfono',
        true,
        'phone-pad'
      )}
      {campo(
        'Correo electrónico',
        mail,
        setMail,
        'correo@ejemplo.com',
        false,
        'email-address'
      )}
      {campo('Dirección', direccion, setDireccion, 'Tu dirección')}

      <Text style={AuthStyles.requiredNote}>* Campos obligatorios</Text>

      <Pressable
        style={({ pressed }) => [
          AuthStyles.primaryButton,
          pressed && !guardando && AuthStyles.primaryButtonPressed,
          guardando && AuthStyles.disabledButton,
        ]}
        onPress={guardarPerfil}
        disabled={guardando}
      >
        {guardando ? (
          <ActivityIndicator color={Colors.surface} />
        ) : (
          <Text style={AuthStyles.primaryButtonText}>{textoBoton}</Text>
        )}
      </Pressable>
    </View>
  );
}
