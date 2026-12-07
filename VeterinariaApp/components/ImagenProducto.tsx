import { useState } from 'react';
import {
  Image,
  StyleProp,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import { ImagenProductoStyles } from '../styles';

interface Props {
  uri: string | null;
  estilo?: StyleProp<ViewStyle>;
  resizeMode?: 'cover' | 'contain';
}

export default function ImagenProducto({
  uri,
  estilo,
  resizeMode = 'contain',
}: Props) {
  const [uriFallida, setUriFallida] = useState<string | null>(null);

  const tieneImagen =
    Boolean(uri && uri.trim() !== '') && uri !== uriFallida;

  return (
    <View style={[ImagenProductoStyles.container, estilo]}>
      {tieneImagen && uri ? (
        <Image
          source={{ uri }}
          style={ImagenProductoStyles.image}
          resizeMode={resizeMode}
          onError={() => setUriFallida(uri)}
        />
      ) : (
        <View style={ImagenProductoStyles.placeholder}>
          <Text style={ImagenProductoStyles.placeholderIcon}>🐾</Text>
          <Text style={ImagenProductoStyles.placeholderText}>Sin imagen</Text>
        </View>
      )}
    </View>
  );
}
