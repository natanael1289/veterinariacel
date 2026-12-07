import { StyleSheet } from 'react-native';

export const PantallaInicioStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F2EA',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 25,
  },
  logo: {
    width: 76,
    height: 76,
    borderRadius: 24,
    backgroundColor: '#E9E0F4',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoText: {
    fontSize: 52,
    color: '#70589F',
  },
  brand: {
    fontSize: 30,
    fontWeight: '700',
    color: '#70589F',
    marginTop: 12,
  },
  titulo: {
    fontSize: 23,
    fontWeight: '700',
    color: '#352D3D',
    marginTop: 35,
  },
  descripcion: {
    fontSize: 14,
    color: '#89818F',
    textAlign: 'center',
    marginTop: 10,
  },
});
