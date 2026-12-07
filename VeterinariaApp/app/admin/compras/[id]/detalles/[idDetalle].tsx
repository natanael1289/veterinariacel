import { useLocalSearchParams } from 'expo-router';

import DetalleCompraForm from '../../../../../components/admin/forms/DetalleCompraForm';

export default function EditarDetalleCompraAdmin() {
  const { id, idDetalle } = useLocalSearchParams<{
    id?: string;
    idDetalle?: string;
  }>();
  const idCompra = Number(id);
  const idDetalleCompra = Number(idDetalle);

  if (!Number.isInteger(idCompra) || idCompra <= 0) {
    return null;
  }

  return (
    <DetalleCompraForm
      idCompra={idCompra}
      idDetalle={
        Number.isInteger(idDetalleCompra) && idDetalleCompra > 0
          ? idDetalleCompra
          : undefined
      }
    />
  );
}
