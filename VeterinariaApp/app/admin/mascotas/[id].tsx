import { useLocalSearchParams } from 'expo-router';

import MascotaForm from '../../../components/admin/forms/MascotaForm';

export default function EditarMascotaAdmin() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const idMascota = Number(id);

  return (
    <MascotaForm
      id={Number.isInteger(idMascota) && idMascota > 0 ? idMascota : undefined}
    />
  );
}
