import { Text, View } from 'react-native';
import { PantallaInicioStyles } from '../styles';

interface Props {
  titulo: string;
  descripcion: string;
}

export default function PantallaInicio({ titulo, descripcion }: Props) {
  return (
    <View style={PantallaInicioStyles.container}>
      <View style={PantallaInicioStyles.logo}>
        <Text style={PantallaInicioStyles.logoText}>♡</Text>
      </View>

      <Text style={PantallaInicioStyles.brand}>Tramana</Text>
      <Text style={PantallaInicioStyles.titulo}>{titulo}</Text>
      <Text style={PantallaInicioStyles.descripcion}>{descripcion}</Text>
    </View>
  );
}
