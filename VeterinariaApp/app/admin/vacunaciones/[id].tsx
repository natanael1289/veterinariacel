import { useLocalSearchParams } from 'expo-router';

import VacunacionForm from '../../../components/admin/forms/VacunacionForm';

export default function EditarVacunacionAdmin() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const idVacunacion = Number(id);

  return (
    <VacunacionForm
      id={
        Number.isInteger(idVacunacion) && idVacunacion > 0
          ? idVacunacion
          : undefined
      }
    />
  );
}
