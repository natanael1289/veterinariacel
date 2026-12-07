import { useLocalSearchParams } from 'expo-router';

import ServicioRealizadoForm from '../../../components/admin/forms/ServicioRealizadoForm';

export default function EditarServicioRealizadoAdmin() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const idServicioMascota = Number(id);

  return (
    <ServicioRealizadoForm
      id={
        Number.isInteger(idServicioMascota) && idServicioMascota > 0
          ? idServicioMascota
          : undefined
      }
    />
  );
}
