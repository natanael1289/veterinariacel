import { StyleSheet } from 'react-native';
import { Colors } from './colors';

export const GlobalStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },

  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },

  content: {
    width: '100%',
    maxWidth: 460,
    alignSelf: 'center',
    paddingHorizontal: 26,
    paddingVertical: 35,
  },

  card: {
    backgroundColor: Colors.surface,
    borderRadius: 25,
    padding: 25,
    shadowColor: '#57476D',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 18,
    elevation: 4,
  },

  inputGroup: {
    marginBottom: 20,
  },

  input: {
    height: 53,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    paddingHorizontal: 15,
    fontSize: 14,
    color: Colors.text,
    backgroundColor: Colors.inputBackground,
  },

  label: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.label,
    marginBottom: 9,
  },

  footer: {
    textAlign: 'center',
    fontSize: 11,
    color: Colors.textMuted,
    marginTop: 30,
    lineHeight: 18,
  },
});