import { useLocalSearchParams } from 'expo-router';

import TipoServicioForm from '../../../components/admin/forms/TipoServicioForm';

export default function EditarTipoServicioAdmin() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const idServicio = Number(id);

  return (
    <TipoServicioForm
      id={
        Number.isInteger(idServicio) && idServicio > 0 ? idServicio : undefined
      }
    />
  );
}
