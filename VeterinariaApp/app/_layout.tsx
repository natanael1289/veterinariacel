import { Stack } from 'expo-router';

export default function RootLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="login" />
      <Stack.Screen name="registro" />
      <Stack.Screen name="cliente" />
      <Stack.Screen name="admin" />
      <Stack.Screen
  name="configuracion-conexion"
  options={{
    headerShown: false,
  }}
/>
    </Stack>
  );
}
