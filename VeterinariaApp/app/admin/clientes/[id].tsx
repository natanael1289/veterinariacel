import { useLocalSearchParams } from 'expo-router';

import ClienteForm from '../../../components/admin/forms/ClienteForm';

export default function EditarClienteAdmin() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const idCliente = Number(id);

  return (
    <ClienteForm
      id={Number.isInteger(idCliente) && idCliente > 0 ? idCliente : undefined}
    />
  );
}
