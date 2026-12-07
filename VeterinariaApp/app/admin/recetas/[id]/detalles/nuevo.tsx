import { useLocalSearchParams } from 'expo-router';

import DetalleRecetaForm from '../../../../../components/admin/forms/DetalleRecetaForm';

export default function NuevoDetalleRecetaAdmin() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const idReceta = Number(id);

  if (!Number.isInteger(idReceta) || idReceta <= 0) {
    return null;
  }

  return <DetalleRecetaForm idReceta={idReceta} />;
}
