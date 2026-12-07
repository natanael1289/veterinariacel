import { useLocalSearchParams } from 'expo-router';

import UsuarioForm from '../../../components/admin/forms/UsuarioForm';

export default function NuevoUsuarioAdmin() {
  const { idEmpleado, rol } = useLocalSearchParams<{
    idEmpleado?: string;
    rol?: string;
  }>();

  const idEmpleadoNumero = Number(idEmpleado);
  const idEmpleadoInicial =
    Number.isInteger(idEmpleadoNumero) && idEmpleadoNumero > 0
      ? idEmpleadoNumero
      : undefined;

  return (
    <UsuarioForm idEmpleadoInicial={idEmpleadoInicial} rolInicial={rol} />
  );
}
