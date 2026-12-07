import { useLocalSearchParams } from 'expo-router';

import CargoForm from '../../../components/admin/forms/CargoForm';

export default function EditarCargoAdmin() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const idCargo = Number(id);

  return (
    <CargoForm
      id={
        Number.isInteger(idCargo) && idCargo > 0 ? idCargo : undefined
      }
    />
  );
}
