import { StyleSheet } from 'react-native';
import { Colors } from './colors';

export const PerfilStyles = StyleSheet.create({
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

  centerContent: {
    flex: 1,
    minHeight: 250,
    justifyContent: 'center',
    alignItems: 'center',
  },

  loadingText: {
    color: Colors.textSecondary,
    fontSize: 13,
    marginTop: 14,
  },

  profileCard: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    padding: 22,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
  },

  avatar: {
    width: 84,
    height: 84,
    borderRadius: 28,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },

  avatarText: {
    fontSize: 34,
    fontWeight: '700',
    color: Colors.primaryDark,
  },

  name: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.text,
    textAlign: 'center',
  },

  role: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 5,
  },

  pointsBadge: {
    marginTop: 14,
    backgroundColor: Colors.primaryLight,
    borderRadius: 999,
    paddingVertical: 7,
    paddingHorizontal: 15,
  },

  pointsText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.primaryDark,
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text,
    marginTop: 24,
    marginBottom: 12,
  },

  infoCard: {
    backgroundColor: Colors.surface,
    borderRadius: 18,
    paddingHorizontal: 18,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: Colors.border,
  },

  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingVertical: 12,
  },

  infoRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },

  infoLabel: {
    fontSize: 12,
    color: Colors.textMuted,
    width: 105,
  },

  infoValue: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: Colors.label,
    textAlign: 'right',
  },

  infoValueMuted: {
    color: Colors.textMuted,
    fontWeight: '400',
  },

  editButton: {
    marginTop: 22,
    paddingVertical: 13,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.primary,
    alignItems: 'center',
  },

  editButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.primary,
  },

  errorCard: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    padding: 27,
    alignItems: 'center',
    marginTop: 20,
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
});
