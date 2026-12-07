import { StyleSheet } from 'react-native';
import { Colors } from './colors';

export const AuthStyles = StyleSheet.create({
  header: {
    alignItems: 'center',
    marginBottom: 30,
  },

  logo: {
    width: 76,
    height: 76,
    borderRadius: 24,
    backgroundColor: Colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },

  logoIcon: {
    fontSize: 52,
    color: '#70589F',
    lineHeight: 62,
  },

  brandSubtitle: {
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 3,
    color: '#9485A7',
    marginTop: 5,
  },

  description: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 28,
  },

  passwordContainer: {
    height: 53,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    paddingLeft: 15,
    paddingRight: 13,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.inputBackground,
  },

  passwordInput: {
    flex: 1,
    fontSize: 14,
    color: Colors.text,
  },

  showPassword: {
    color: '#8069AA',
    fontSize: 12,
    fontWeight: '600',
    padding: 5,
  },

  primaryButton: {
    height: 54,
    backgroundColor: Colors.primary,
    borderRadius: 13,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 7,
    elevation: 3,
  },

  primaryButtonPressed: {
    backgroundColor: Colors.primaryDark,
    transform: [{ scale: 0.98 }],
  },

  disabledButton: {
    opacity: 0.7,
  },

  primaryButtonText: {
    color: Colors.surface,
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.5,
  },

  helpText: {
    textAlign: 'center',
    color: '#968D9D',
    fontSize: 12,
    lineHeight: 19,
    marginTop: 22,
  },

  registerContainer: {
  flexDirection: 'row',
  justifyContent: 'center',
  alignItems: 'center',
  marginTop: 22,
},

registerText: {
  color: Colors.textSecondary,
  fontSize: 13,
},

registerLink: {
  color: Colors.primary,
  fontSize: 13,
  fontWeight: '700',
  marginLeft: 5,
},

cardTitle: {
  color: Colors.text,
  marginBottom: 7,
},

requiredNote: {
  color: Colors.textMuted,
  fontSize: 11,
  marginBottom: 18,
},
});