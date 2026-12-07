import { StyleSheet } from 'react-native';
import { Colors } from './colors';

export const FavoritosStyles = StyleSheet.create({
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

  mensajeExito: {
    backgroundColor: Colors.successLight,
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },

  mensajeExitoText: {
    fontSize: 12,
    color: Colors.success,
    fontWeight: '600',
    lineHeight: 18,
  },

  mensajeError: {
    backgroundColor: Colors.dangerLight,
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },

  mensajeErrorText: {
    fontSize: 12,
    color: Colors.danger,
    fontWeight: '600',
    lineHeight: 18,
  },

  countContainer: {
    marginBottom: 12,
  },

  countText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.primaryDark,
  },

  card: {
    backgroundColor: Colors.surface,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 15,
    overflow: 'hidden',
  },

  cardImage: {
    width: '100%',
    height: 160,
  },

  cardBody: {
    padding: 16,
  },

  productName: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text,
  },

  price: {
    fontSize: 17,
    fontWeight: '700',
    color: Colors.primaryDark,
    marginTop: 8,
    marginBottom: 12,
  },

  label: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.label,
    marginBottom: 8,
  },

  primaryButton: {
    backgroundColor: Colors.primary,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 12,
  },

  primaryButtonPressed: {
    backgroundColor: Colors.primaryDark,
  },

  primaryButtonDisabled: {
    opacity: 0.6,
  },

  primaryButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.surface,
  },

  secondaryButton: {
    borderWidth: 1,
    borderColor: Colors.danger,
    backgroundColor: Colors.dangerLight,
    borderRadius: 10,
    paddingVertical: 11,
    alignItems: 'center',
    marginTop: 8,
  },

  secondaryButtonPressed: {
    opacity: 0.7,
  },

  secondaryButtonDisabled: {
    opacity: 0.6,
  },

  secondaryButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.danger,
  },
});
