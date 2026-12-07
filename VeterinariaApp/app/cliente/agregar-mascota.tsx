import { Alert } from 'react-native';
import { useRouter } from 'expo-router';
import MascotaForm from '../../components/MascotaForm';
import type { MascotaCreate } from '../../models/mascota';
import { registrarMiMascota } from '../../services/mascotaService';

export default function AgregarMascota() {
    const router = useRouter();

    const guardarMascota = async (datos: MascotaCreate) => {
        await registrarMiMascota(datos);

        Alert.alert(
            '¡Mascota registrada!',
            'La mascota se guardó correctamente.',
            [
                {
                    text: 'Aceptar',
                    onPress: () => router.replace('/cliente/mascotas'),
                },
            ]
        );
    };

    return (
        <MascotaForm
            titulo="Nueva mascota"
            subtitulo="Completá los datos para agregar a tu compañero."
            textoBoton="Registrar mascota"
            onGuardar={guardarMascota}
            onVolver={() => router.back()}
        />
    );
}
