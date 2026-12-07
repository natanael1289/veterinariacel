import { useLocalSearchParams } from 'expo-router';

import ProductoForm from '../../../components/admin/forms/ProductoForm';

export default function EditarProductoAdmin() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const idProducto = Number(id);

  return (
    <ProductoForm
      id={Number.isInteger(idProducto) && idProducto > 0 ? idProducto : undefined}
    />
  );
}
