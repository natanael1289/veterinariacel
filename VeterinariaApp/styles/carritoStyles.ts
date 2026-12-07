import { StyleSheet } from 'react-native';
import { Colors } from './colors';

export const CarritoStyles = StyleSheet.create({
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

  retryText: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.primary,
    marginTop: 20,
    padding: 8,
  },

  errorCard: {
    backgroundColor: Colors.dangerLight,
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },

  errorText: {
    fontSize: 12,
    color: Colors.danger,
    fontWeight: '600',
    lineHeight: 18,
  },

  itemCard: {
    backgroundColor: Colors.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 14,
    marginBottom: 12,
  },

  itemRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },

  itemImage: {
    width: 84,
    height: 84,
    borderRadius: 12,
  },

  itemInfo: {
    flex: 1,
    marginLeft: 13,
  },

  itemName: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.text,
  },

  itemPrice: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 4,
  },

  itemSubtotal: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.primaryDark,
    marginTop: 6,
  },

  itemActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
  },

  stepper: {
    alignSelf: 'center',
  },

  removeButton: {
    borderWidth: 1,
    borderColor: Colors.danger,
    backgroundColor: Colors.dangerLight,
    borderRadius: 10,
    paddingVertical: 9,
    paddingHorizontal: 13,
  },

  removeButtonDisabled: {
    opacity: 0.6,
  },

  removeButtonText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.danger,
  },

  summaryCard: {
    backgroundColor: Colors.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 18,
    marginTop: 6,
  },

  summaryTitle: {
    fontSize: 17,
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
});
