import { useLocalSearchParams } from 'expo-router';

import EmpleadoForm from '../../../../components/admin/forms/EmpleadoForm';

export default function DetalleEmpleadoAdmin() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const idEmpleado = Number(id);

  return (
    <EmpleadoForm
      id={
        Number.isInteger(idEmpleado) && idEmpleado > 0
          ? idEmpleado
          : undefined
      }
    />
  );
}
