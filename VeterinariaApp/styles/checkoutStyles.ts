import { StyleSheet } from 'react-native';
import { Colors } from './colors';

export const CheckoutStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },

  scrollContent: {
    paddingHorizontal: 22,
    paddingTop: 55,
    paddingBottom: 30,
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
  },

  centerContent: {
    flex: 1,
    minHeight: 240,
    justifyContent: 'center',
    alignItems: 'center',
  },

  loadingText: {
    color: Colors.textSecondary,
    fontSize: 13,
    marginTop: 14,
  },

  productsCard: {
    backgroundColor: Colors.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 16,
    marginBottom: 14,
  },

  productsTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 12,
  },

  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },

  itemImage: {
    width: 62,
    height: 62,
    borderRadius: 10,
  },

  itemInfo: {
    flex: 1,
    marginLeft: 12,
  },

  itemName: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.text,
  },

  itemQuantity: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 4,
  },

  itemSubtotal: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.primaryDark,
    marginLeft: 10,
  },

  divider: {
    height: 1,
    backgroundColor: Colors.border,
  },

  summaryCard: {
    backgroundColor: Colors.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 18,
  },

  summaryTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 14,
  },

  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },

  summaryLabel: {
    fontSize: 13,
    color: Colors.textSecondary,
  },

  summaryValue: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.label,
  },

  summaryTotal: {
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: 13,
    marginTop: 3,
  },

  summaryTotalLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text,
  },

  summaryTotalValue: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.primaryDark,
  },

  noteText: {
    fontSize: 11,
    color: Colors.textMuted,
    lineHeight: 17,
    marginTop: 12,
  },

  errorCard: {
    backgroundColor: Colors.dangerLight,
    borderRadius: 12,
    padding: 12,
    marginTop: 12,
  },

  errorText: {
    fontSize: 12,
    color: Colors.danger,
    fontWeight: '600',
    lineHeight: 18,
  },

  primaryButton: {
    backgroundColor: Colors.primary,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 16,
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

  emptyCard: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    padding: 27,
    alignItems: 'center',
    marginTop: 10,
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

  successCard: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 25,
    alignItems: 'center',
    marginTop: 10,
  },

  successIcon: {
    fontSize: 48,
    color: Colors.success,
    marginBottom: 12,
  },

  successTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.success,
    textAlign: 'center',
  },

  successText: {
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginTop: 8,
    marginBottom: 18,
  },

  successRow: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 9,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },

  successLabel: {
    fontSize: 13,
    color: Colors.textSecondary,
  },

  successValue: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.primaryDark,
  },
});
