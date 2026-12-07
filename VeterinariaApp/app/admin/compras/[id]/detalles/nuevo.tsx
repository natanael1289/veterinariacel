import { useLocalSearchParams } from 'expo-router';

import DetalleCompraForm from '../../../../../components/admin/forms/DetalleCompraForm';

export default function NuevoDetalleCompraAdmin() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const idCompra = Number(id);

  if (!Number.isInteger(idCompra) || idCompra <= 0) {
    return null;
  }

  return <DetalleCompraForm idCompra={idCompra} />;
}
