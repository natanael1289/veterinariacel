import { useLocalSearchParams } from 'expo-router';

import UsuarioForm from '../../../components/admin/forms/UsuarioForm';

export default function EditarUsuarioAdmin() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const idUsuario = Number(id);

  return (
    <UsuarioForm
      id={
        Number.isInteger(idUsuario) && idUsuario > 0
          ? idUsuario
          : undefined
      }
    />
  );
}
