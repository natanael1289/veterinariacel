export interface UsuarioAutenticado {
  token: string;
  expira: string;
  idUsuario: number;
  nombreUsuario: string;
  rol: string;
  idCliente: number | null;
  idEmpleado: number | null;
}
