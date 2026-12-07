import { useLocalSearchParams } from 'expo-router';

import CategoriaForm from '../../../components/admin/forms/CategoriaForm';

export default function EditarCategoriaAdmin() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const idCategoria = Number(id);

  return (
    <CategoriaForm
      id={
        Number.isInteger(idCategoria) && idCategoria > 0 ? idCategoria : undefined
      }
    />
  );
}
