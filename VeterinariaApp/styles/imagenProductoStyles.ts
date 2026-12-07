import { StyleSheet } from 'react-native';
import { Colors } from './colors';

export const ImagenProductoStyles = StyleSheet.create({
  container: {
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },

  image: {
    width: '100%',
    height: '100%',
  },

  placeholder: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 10,
  },

  placeholderIcon: {
    fontSize: 30,
    marginBottom: 6,
  },

  placeholderText: {
    fontSize: 11,
    color: Colors.primaryDark,
    fontWeight: '600',
  },
});
