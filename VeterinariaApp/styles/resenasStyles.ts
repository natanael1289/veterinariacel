import { StyleSheet } from 'react-native';
import { Colors } from './colors';

export const ResenasStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },

  scrollContent: {
    paddingHorizontal: 22,
    paddingTop: 55,
    paddingBottom: 32,
    flexGrow: 1,
  },

  header: {
    marginBottom: 18,
  },

  backButton: {
    alignSelf: 'flex-start',
    paddingVertical: 4,
    marginBottom: 12,
  },

  backText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.primaryDark,
  },

  title: {
    fontSize: 27,
    fontWeight: '700',
    color: Colors.text,
  },

  subtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 6,
    lineHeight: 19,
  },

  addButton: {
    marginTop: 16,
    backgroundColor: Colors.primary,
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: 'center',
  },

  addButtonPressed: {
    backgroundColor: Colors.primaryDark,
  },

  addButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.surface,
  },

  summaryCard: {
    marginTop: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 14,
    padding: 16,
    borderRadius: 16,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },

  summaryValue: {
    fontSize: 26,
    fontWeight: '700',
    color: Colors.primaryDark,
  },

  summaryLabel: {
    fontSize: 11,
    color: Colors.textMuted,
    marginTop: 2,
  },

  summaryStars: {
    fontSize: 18,
    color: Colors.warning,
    letterSpacing: 1,
  },

  summaryCount: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginTop: 3,
  },

  formCard: {
    marginTop: 16,
    backgroundColor: Colors.surface,
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: Colors.border,
  },

  formTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: Colors.text,
  },

  formHint: {
    fontSize: 12,
    color: Colors.textSecondary,
    lineHeight: 18,
    marginTop: 5,
    marginBottom: 14,
  },

  fieldLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.label,
    marginBottom: 7,
    marginTop: 14,
  },

  input: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    backgroundColor: Colors.inputBackground,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: Colors.text,
  },

  textArea: {
    minHeight: 96,
    textAlignVertical: 'top',
  },

  charCount: {
    alignSelf: 'flex-end',
    fontSize: 11,
    color: Colors.textMuted,
    marginTop: 5,
  },

  starsRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 4,
  },

  starButton: {
    paddingVertical: 4,
    paddingHorizontal: 2,
  },

  starText: {
    fontSize: 30,
    color: Colors.border,
  },

  starTextActive: {
    color: Colors.warning,
  },

  errorText: {
    marginTop: 12,
    fontSize: 12,
    color: Colors.danger,
    lineHeight: 18,
  },

  formActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 18,
  },

  secondaryButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
  },

  secondaryText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.textSecondary,
  },

  primaryButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: Colors.primary,
    alignItems: 'center',
  },

  primaryButtonDisabled: {
    opacity: 0.6,
  },

  primaryText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.surface,
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text,
    marginTop: 22,
    marginBottom: 12,
  },

  reviewCard: {
    backgroundColor: Colors.surface,
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 12,
  },

  reviewStars: {
    fontSize: 17,
    color: Colors.warning,
    letterSpacing: 1,
  },

  reviewTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.text,
    marginTop: 8,
  },

  reviewDate: {
    fontSize: 11,
    color: Colors.textMuted,
    marginTop: 4,
  },

  reviewComment: {
    fontSize: 13,
    color: Colors.textSecondary,
    lineHeight: 20,
    marginTop: 10,
  },

  reviewActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },

  actionButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.primary,
    alignItems: 'center',
  },

  actionText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.primaryDark,
  },

  deleteButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.danger,
    backgroundColor: Colors.dangerLight,
    alignItems: 'center',
  },

  deleteText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.danger,
  },

  centerContent: {
    flex: 1,
    minHeight: 220,
    justifyContent: 'center',
    alignItems: 'center',
  },

  loadingText: {
    color: Colors.textSecondary,
    fontSize: 13,
    marginTop: 14,
  },

  emptyCard: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    padding: 27,
    alignItems: 'center',
    marginTop: 10,
  },

  emptyIcon: {
    fontSize: 40,
    marginBottom: 14,
  },

  emptyTitle: {
    fontSize: 16,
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

  retryText: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.primary,
    marginTop: 18,
    padding: 8,
  },

  infoNote: {
    marginTop: 12,
    padding: 15,
    borderRadius: 14,
    backgroundColor: Colors.primaryLight,
  },

  infoNoteText: {
    fontSize: 12,
    color: Colors.primaryDark,
    lineHeight: 18,
  },
});
