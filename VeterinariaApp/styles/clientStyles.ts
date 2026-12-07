import { StyleSheet } from 'react-native';
import { Colors } from './colors';

export const ClientStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },

  scrollContent: {
    paddingHorizontal: 22,
    paddingTop: 55,
    paddingBottom: 25,
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 25,
  },

  greeting: {
    fontSize: 27,
    fontWeight: '700',
    color: Colors.text,
  },

  subtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 5,
  },

  logo: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },

  logoText: {
    fontSize: 32,
    color: Colors.primaryDark,
  },

  welcomeCard: {
    backgroundColor: Colors.primary,
    borderRadius: 22,
    padding: 22,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 30,
  },

  welcomeContent: {
    flex: 1,
  },

  welcomeTitle: {
    color: Colors.surface,
    fontSize: 21,
    fontWeight: '700',
    lineHeight: 28,
  },

  welcomeDescription: {
    color: Colors.primaryLight,
    fontSize: 13,
    lineHeight: 20,
    marginTop: 10,
  },

  paw: {
    fontSize: 43,
    marginLeft: 8,
  },

  sectionTitle: {
    fontSize: 19,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 16,
  },

  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 14,
  },

  actionCard: {
    width: '48%',
    minHeight: 155,
    backgroundColor: Colors.surface,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },

  actionIcon: {
    width: 43,
    height: 43,
    borderRadius: 13,
    backgroundColor: Colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 13,
  },

  iconText: {
    fontSize: 25,
    color: Colors.primaryDark,
  },

  actionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.text,
  },

  actionDescription: {
    fontSize: 11,
    color: Colors.textMuted,
    marginTop: 5,
  },

  infoCard: {
    backgroundColor: Colors.primaryLight,
    borderRadius: 18,
    padding: 19,
    marginTop: 25,
  },

  infoTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.primaryDark,
  },

  infoDescription: {
    fontSize: 12,
    color: Colors.textSecondary,
    lineHeight: 19,
    marginTop: 7,
  },

  reviewsSection: {
    marginTop: 28,
  },

  reviewsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    gap: 12,
    marginBottom: 14,
  },

  reviewsTitle: {
    flex: 1,
    fontSize: 19,
    fontWeight: '700',
    color: Colors.text,
  },

  reviewsRating: {
    alignItems: 'flex-end',
  },

  reviewsStars: {
    fontSize: 15,
    color: Colors.warning,
    letterSpacing: 1,
  },

  reviewsAverage: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.textSecondary,
    marginTop: 3,
  },

  reviewCard: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 10,
  },

  reviewStars: {
    fontSize: 14,
    color: Colors.warning,
    letterSpacing: 1,
  },

  reviewComment: {
    fontSize: 13,
    color: Colors.label,
    lineHeight: 20,
    marginTop: 9,
  },

  reviewAuthor: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.textMuted,
    marginTop: 9,
  },

  logoutButton: {
    marginTop: 22,
    paddingVertical: 13,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.danger,
    backgroundColor: Colors.dangerLight,
    alignItems: 'center',
  },

  logoutButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.danger,
  },

  footer: {
    textAlign: 'center',
    color: Colors.textMuted,
    fontSize: 10,
    marginTop: 25,
  },

  tabBar: {
    height: 68,
    paddingTop: 8,
    paddingBottom: 8,
    backgroundColor: Colors.surface,
    borderTopColor: Colors.border,
    elevation: 10,
  },

  tabBarLabel: {
    fontSize: 11,
    fontWeight: '600',
  },

  tabBarIcon: {
    fontSize: 21,
  },
});