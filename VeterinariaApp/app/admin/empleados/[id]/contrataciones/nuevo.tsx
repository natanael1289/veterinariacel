import { useLocalSearchParams } from 'expo-router';

import ContratacionForm from '../../../../../components/admin/forms/ContratacionForm';

export default function NuevaContratacionAdmin() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const idEmpleado = Number(id);

  if (!Number.isInteger(idEmpleado) || idEmpleado <= 0) {
    return null;
  }

  return <ContratacionForm idEmpleado={idEmpleado} />;
}
