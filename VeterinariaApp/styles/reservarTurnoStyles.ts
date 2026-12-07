import { StyleSheet } from 'react-native';
import { Colors } from './colors';

export const ReservarTurnoStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },

  scrollContent: {
    flexGrow: 1,
    paddingVertical: 35,
  },

  content: {
    flex: 1,
    width: '100%',
    maxWidth: 460,
    alignSelf: 'center',
    paddingHorizontal: 26,
  },

  backButton: {
    alignSelf: 'flex-start',
    marginBottom: 20,
  },

  backText: {
    color: Colors.primary,
    fontSize: 16,
    fontWeight: '600',
  },

  header: {
    marginBottom: 22,
  },

  title: {
    fontSize: 25,
    fontWeight: '700',
    color: Colors.text,
  },

  subtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 6,
  },

  card: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: Colors.border,
  },

  section: {
    marginBottom: 20,
  },

  required: {
    color: Colors.danger,
  },

  helperText: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 8,
  },

  multilineInput: {
    height: 100,
    paddingTop: 14,
    textAlignVertical: 'top',
  },

  requiredNote: {
    fontSize: 12,
    color: Colors.textMuted,
    marginBottom: 16,
  },

  noticeCard: {
    backgroundColor: Colors.warningLight,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.warning,
    padding: 14,
    marginBottom: 16,
  },

  noticeTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.warning,
    marginBottom: 4,
  },

  noticeText: {
    fontSize: 12,
    color: Colors.textSecondary,
    lineHeight: 18,
  },

  submitButton: {
    backgroundColor: Colors.primary,
    borderRadius: 12,
    paddingVertical: 15,
    alignItems: 'center',
  },

  submitButtonPressed: {
    backgroundColor: Colors.primaryDark,
  },

  submitButtonDisabled: {
    opacity: 0.6,
  },

  submitButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.surface,
  },

  centerContent: {
    flex: 1,
    minHeight: 300,
    justifyContent: 'center',
    alignItems: 'center',
  },

  loadingText: {
    color: Colors.textSecondary,
    fontSize: 13,
    marginTop: 14,
  },

  errorCard: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    padding: 27,
    alignItems: 'center',
    marginTop: 10,
  },

  errorIcon: {
    fontSize: 43,
    marginBottom: 15,
  },

  errorTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: Colors.text,
    textAlign: 'center',
  },

  errorDescription: {
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginTop: 10,
  },

  retryText: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.primary,
    marginTop: 20,
    padding: 8,
  },

  emptyCard: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    padding: 27,
    alignItems: 'center',
  },

  emptyIcon: {
    fontSize: 43,
    marginBottom: 15,
  },

  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: Colors.text,
    textAlign: 'center',
  },

  emptyDescription: {
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginTop: 10,
  },

  emptyButton: {
    marginTop: 20,
    backgroundColor: Colors.primary,
    borderRadius: 10,
    paddingVertical: 11,
    paddingHorizontal: 18,
  },

  emptyButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.surface,
  },
});
