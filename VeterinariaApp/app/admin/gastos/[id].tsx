import { useLocalSearchParams } from 'expo-router';

import GastoForm from '../../../components/admin/forms/GastoForm';

export default function EditarGastoAdmin() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const idGasto = Number(id);

  return (
    <GastoForm
      id={Number.isInteger(idGasto) && idGasto > 0 ? idGasto : undefined}
    />
  );
}
