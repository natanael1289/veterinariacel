import { StyleSheet } from 'react-native';
import { Colors } from './colors';

export const TiendaStyles = StyleSheet.create({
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

  quickActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 18,
  },

  quickButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    paddingVertical: 11,
    paddingHorizontal: 10,
  },

  quickButtonPressed: {
    backgroundColor: Colors.primaryLight,
  },

  quickButtonText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.primaryDark,
  },

  badge: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 6,
    paddingHorizontal: 5,
  },

  badgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.surface,
  },

  countContainer: {
    marginTop: 20,
    marginBottom: 10,
  },

  countText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.primaryDark,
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

  productCard: {
    backgroundColor: Colors.surface,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 15,
    overflow: 'hidden',
  },

  productImage: {
    width: '100%',
    height: 180,
  },

  cardBody: {
    padding: 16,
  },

  categoryBadge: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.primaryLight,
    borderRadius: 999,
    paddingVertical: 4,
    paddingHorizontal: 10,
    marginBottom: 9,
  },

  categoryText: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.primaryDark,
  },

  productName: {
    fontSize: 17,
    fontWeight: '700',
    color: Colors.text,
  },

  productDescription: {
    fontSize: 12,
    color: Colors.textSecondary,
    lineHeight: 18,
    marginTop: 6,
  },

  productPrice: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.primaryDark,
    marginTop: 10,
    marginBottom: 12,
  },

  favoriteButton: {
    borderWidth: 1,
    borderColor: Colors.danger,
    backgroundColor: Colors.surface,
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
    marginBottom: 8,
  },

  favoriteButtonActive: {
    backgroundColor: Colors.dangerLight,
  },

  favoriteButtonDisabled: {
    opacity: 0.6,
  },

  favoriteButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.danger,
  },

  addButton: {
    backgroundColor: Colors.primary,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },

  addButtonPressed: {
    backgroundColor: Colors.primaryDark,
  },

  addButtonDisabled: {
    backgroundColor: Colors.inputBackground,
  },

  addButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.surface,
  },

  addButtonTextDisabled: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textMuted,
  },

  unavailableText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.danger,
    marginBottom: 8,
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(30, 25, 38, 0.55)',
    justifyContent: 'center',
    padding: 22,
  },

  modalCard: {
    width: '100%',
    maxWidth: 460,
    alignSelf: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 18,
    overflow: 'hidden',
  },

  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },

  modalTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: Colors.text,
  },

  modalClose: {
    fontSize: 26,
    color: Colors.textSecondary,
    lineHeight: 26,
    paddingHorizontal: 4,
  },

  modalBody: {
    padding: 20,
  },

  modalProductName: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text,
  },

  modalPrice: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 4,
  },

  modalLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.label,
    marginTop: 18,
    marginBottom: 8,
  },

  modalFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },

  modalCancelButton: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 10,
    paddingVertical: 11,
    paddingHorizontal: 18,
  },

  modalCancelText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.label,
  },

  modalConfirmButton: {
    backgroundColor: Colors.primary,
    borderRadius: 10,
    paddingVertical: 11,
    paddingHorizontal: 18,
  },

  modalConfirmButtonDisabled: {
    opacity: 0.6,
  },

  modalConfirmText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.surface,
  },
});
