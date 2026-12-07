import { useLocalSearchParams } from 'expo-router';

import CompraForm from '../../../../components/admin/forms/CompraForm';

export default function DetalleCompraAdmin() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const idCompra = Number(id);

  return (
    <CompraForm
      id={Number.isInteger(idCompra) && idCompra > 0 ? idCompra : undefined}
    />
  );
}
