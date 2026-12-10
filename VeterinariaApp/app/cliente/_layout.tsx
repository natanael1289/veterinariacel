import { Stack } from 'expo-router';

export default function ClienteLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="agregar-mascota" />
      <Stack.Screen name="editar-mascota" />
      <Stack.Screen name="editar-perfil" />
      <Stack.Screen name="reservar-turno" />
      <Stack.Screen name="completar-perfil" />
      <Stack.Screen name="carrito" />
      <Stack.Screen name="favoritos" />
      <Stack.Screen name="checkout" />
      <Stack.Screen name="pago-resultado" />
      <Stack.Screen name="mi-salud" />
      <Stack.Screen name="resenas" />
    </Stack>
  );
}
