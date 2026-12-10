import { StyleSheet } from 'react-native';
import { Colors } from './colors';

export const PagoResultadoStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },

  scrollContent: {
    paddingHorizontal: 22,
    paddingTop: 55,
    paddingBottom: 40,
    flexGrow: 1,
    justifyContent: 'center',
  },

  card: {
    backgroundColor: Colors.surface,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 26,
    alignItems: 'center',
  },

  icon: {
    width: 74,
    height: 74,
    borderRadius: 37,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },

  iconSuccess: {
    backgroundColor: Colors.successLight,
  },

  iconPending: {
    backgroundColor: Colors.warningLight,
  },

  iconError: {
    backgroundColor: Colors.dangerLight,
  },

  iconText: {
    fontSize: 40,
    fontWeight: '700',
    lineHeight: 46,
  },

  iconTextSuccess: {
    color: Colors.success,
  },

  iconTextPending: {
    color: Colors.warning,
  },

  iconTextError: {
    color: Colors.danger,
  },

  title: {
    fontSize: 21,
    fontWeight: '700',
    color: Colors.text,
    textAlign: 'center',
    marginBottom: 10,
  },

  message: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 21,
    marginBottom: 16,
  },

  tag: {
    borderRadius: 30,
    paddingHorizontal: 15,
    paddingVertical: 6,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.4,
    overflow: 'hidden',
    marginBottom: 18,
  },

  tagSuccess: {
    backgroundColor: Colors.successLight,
    color: Colors.success,
  },

  tagPending: {
    backgroundColor: Colors.warningLight,
    color: Colors.warning,
  },

  tagError: {
    backgroundColor: Colors.dangerLight,
    color: Colors.danger,
  },

  detail: {
    width: '100%',
    backgroundColor: Colors.inputBackground,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 16,
    marginBottom: 18,
  },

  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 13,
  },

  rowDivider: {
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },

  rowLabel: {
    fontSize: 13,
    color: Colors.textSecondary,
    flexShrink: 1,
  },

  rowValue: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.text,
    textAlign: 'right',
  },

  primaryButton: {
    width: '100%',
    backgroundColor: Colors.primary,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 4,
  },

  primaryButtonPressed: {
    backgroundColor: Colors.primaryDark,
  },

  primaryButtonDisabled: {
    opacity: 0.6,
  },

  primaryButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.surface,
  },

  secondaryButton: {
    width: '100%',
    borderWidth: 1,
    borderColor: Colors.primary,
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: 'center',
    marginTop: 10,
  },

  secondaryButtonPressed: {
    backgroundColor: Colors.primaryLight,
  },

  secondaryButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.primary,
  },

  security: {
    fontSize: 12,
    color: Colors.textMuted,
    textAlign: 'center',
    marginTop: 20,
  },

  technical: {
    width: '100%',
    fontSize: 11,
    color: Colors.textMuted,
    textAlign: 'center',
    marginTop: 10,
  },

  link: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.primaryDark,
    paddingVertical: 10,
    marginTop: 4,
  },

  centerContent: {
    minHeight: 240,
    alignItems: 'center',
    justifyContent: 'center',
  },

  loadingText: {
    color: Colors.textSecondary,
    fontSize: 13,
    marginTop: 14,
  },
});
