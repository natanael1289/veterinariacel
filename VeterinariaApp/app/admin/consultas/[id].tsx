import { useLocalSearchParams } from 'expo-router';

import ConsultaForm from '../../../components/admin/forms/ConsultaForm';

export default function EditarConsultaAdmin() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const idConsulta = Number(id);

  return (
    <ConsultaForm
      id={
        Number.isInteger(idConsulta) && idConsulta > 0
          ? idConsulta
          : undefined
      }
    />
  );
}
