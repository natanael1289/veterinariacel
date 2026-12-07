import { useLocalSearchParams } from 'expo-router';

import DetalleRecetaForm from '../../../../../components/admin/forms/DetalleRecetaForm';

export default function EditarDetalleRecetaAdmin() {
  const { id, idDetalle } = useLocalSearchParams<{
    id?: string;
    idDetalle?: string;
  }>();
  const idReceta = Number(id);
  const idDetalleReceta = Number(idDetalle);

  if (
    !Number.isInteger(idReceta) ||
    idReceta <= 0 ||
    !Number.isInteger(idDetalleReceta) ||
    idDetalleReceta <= 0
  ) {
    return null;
  }

  return (
    <DetalleRecetaForm
      idReceta={idReceta}
      idDetalle={idDetalleReceta}
    />
  );
}
