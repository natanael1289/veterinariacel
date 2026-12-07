import { StyleSheet } from 'react-native';
import { Colors } from './colors';

export const TurnosStyles = StyleSheet.create({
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
    marginBottom: 22,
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

  addButton: {
    marginTop: 18,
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

  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 12,
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text,
  },

  countText: {
    fontSize: 12,
    color: Colors.textMuted,
  },

  card: {
    backgroundColor: Colors.surface,
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 12,
  },

  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },

  dateBlock: {
    flex: 1,
    paddingRight: 10,
  },

  dateText: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.text,
  },

  timeText: {
    fontSize: 13,
    color: Colors.primaryDark,
    fontWeight: '600',
    marginTop: 3,
  },

  badge: {
    borderRadius: 999,
    paddingVertical: 5,
    paddingHorizontal: 11,
  },

  badgeText: {
    fontSize: 11,
    fontWeight: '700',
  },

  badgePendiente: {
    backgroundColor: Colors.warningLight,
  },

  badgePendienteText: {
    color: Colors.warning,
  },

  badgeConfirmado: {
    backgroundColor: Colors.successLight,
  },

  badgeConfirmadoText: {
    color: Colors.success,
  },

  badgeCancelado: {
    backgroundColor: Colors.dangerLight,
  },

  badgeCanceladoText: {
    color: Colors.danger,
  },

  badgeAtendido: {
    backgroundColor: Colors.inputBackground,
  },

  badgeAtendidoText: {
    color: Colors.textSecondary,
  },

  petName: {
    fontSize: 17,
    fontWeight: '700',
    color: Colors.text,
  },

  detail: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 4,
  },

  motivo: {
    fontSize: 13,
    color: Colors.label,
    marginTop: 10,
    lineHeight: 19,
  },

  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: 13,
  },

  cancelButton: {
    borderWidth: 1,
    borderColor: Colors.danger,
    backgroundColor: Colors.dangerLight,
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
  },

  cancelButtonDisabled: {
    opacity: 0.6,
  },

  cancelButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.danger,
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
});
