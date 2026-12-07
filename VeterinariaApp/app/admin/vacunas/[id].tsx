import { useLocalSearchParams } from 'expo-router';

import VacunaForm from '../../../components/admin/forms/VacunaForm';

export default function EditarVacunaAdmin() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const idVacuna = Number(id);

  return (
    <VacunaForm
      id={Number.isInteger(idVacuna) && idVacuna > 0 ? idVacuna : undefined}
    />
  );
}
