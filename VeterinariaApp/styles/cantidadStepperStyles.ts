import { StyleSheet } from 'react-native';
import { Colors } from './colors';

export const CantidadStepperStyles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    backgroundColor: Colors.inputBackground,
    overflow: 'hidden',
  },

  button: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },

  buttonPressed: {
    backgroundColor: Colors.primaryLight,
  },

  buttonDisabled: {
    opacity: 0.35,
  },

  buttonText: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.primaryDark,
    lineHeight: 24,
  },

  value: {
    minWidth: 44,
    textAlign: 'center',
    fontSize: 15,
    fontWeight: '700',
    color: Colors.text,
  },
});
