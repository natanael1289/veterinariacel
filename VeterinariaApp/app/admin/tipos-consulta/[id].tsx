import { useLocalSearchParams } from 'expo-router';

import TipoConsultaForm from '../../../components/admin/forms/TipoConsultaForm';

export default function EditarTipoConsultaAdmin() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const idTipoConsulta = Number(id);

  return (
    <TipoConsultaForm
      id={
        Number.isInteger(idTipoConsulta) && idTipoConsulta > 0
          ? idTipoConsulta
          : undefined
      }
    />
  );
}
