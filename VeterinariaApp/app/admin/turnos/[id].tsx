import { useLocalSearchParams } from 'expo-router';

import TurnoForm from '../../../components/admin/forms/TurnoForm';

export default function EditarTurnoAdmin() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const idTurno = Number(id);

  return (
    <TurnoForm
      id={Number.isInteger(idTurno) && idTurno > 0 ? idTurno : undefined}
    />
  );
}
