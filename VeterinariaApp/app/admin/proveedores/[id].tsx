import { useLocalSearchParams } from 'expo-router';

import ProveedorForm from '../../../components/admin/forms/ProveedorForm';

export default function EditarProveedorAdmin() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const idProveedor = Number(id);

  return (
    <ProveedorForm
      id={
        Number.isInteger(idProveedor) && idProveedor > 0
          ? idProveedor
          : undefined
      }
    />
  );
}
