import { useLocalSearchParams } from 'expo-router';

import ContratacionForm from '../../../../../components/admin/forms/ContratacionForm';

export default function EditarContratacionAdmin() {
  const { id, idContratacion } = useLocalSearchParams<{
    id?: string;
    idContratacion?: string;
  }>();

  const idEmpleado = Number(id);
  const idContratacionNumero = Number(idContratacion);

  if (
    !Number.isInteger(idEmpleado) ||
    idEmpleado <= 0 ||
    !Number.isInteger(idContratacionNumero) ||
    idContratacionNumero <= 0
  ) {
    return null;
  }

  return (
    <ContratacionForm
      idEmpleado={idEmpleado}
      idContratacion={idContratacionNumero}
    />
  );
}
