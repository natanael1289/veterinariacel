import { useLocalSearchParams } from 'expo-router';

import RecetaForm from '../../../../components/admin/forms/RecetaForm';

export default function EditarRecetaAdmin() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const idReceta = Number(id);

  return (
    <RecetaForm
      id={Number.isInteger(idReceta) && idReceta > 0 ? idReceta : undefined}
    />
  );
}
