import { StyleSheet } from 'react-native';
import { Colors } from './colors';

export const MiSaludStyles = StyleSheet.create({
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

  statRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 18,
  },

  statCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },

  statValue: {
    fontSize: 22,
    fontWeight: '700',
    color: Colors.primaryDark,
  },

  statLabel: {
    fontSize: 11,
    color: Colors.textMuted,
    marginTop: 4,
  },

  tabsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 6,
  },

  tab: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 12,
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },

  tabActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },

  tabText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.textSecondary,
  },

  tabTextActive: {
    color: Colors.surface,
  },

  filterScroll: {
    marginTop: 14,
    marginBottom: 6,
  },

  filterRow: {
    gap: 8,
    paddingRight: 8,
  },

  chip: {
    borderRadius: 999,
    paddingVertical: 7,
    paddingHorizontal: 13,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },

  chipActive: {
    backgroundColor: Colors.primaryLight,
    borderColor: Colors.primary,
  },

  chipText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textSecondary,
  },

  chipTextActive: {
    color: Colors.primaryDark,
  },

  sectionLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text,
    marginTop: 18,
    marginBottom: 12,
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
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 10,
  },

  cardTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text,
  },

  cardSubtitle: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 4,
  },

  badge: {
    borderRadius: 999,
    paddingVertical: 5,
    paddingHorizontal: 10,
    backgroundColor: Colors.primaryLight,
  },

  badgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.primaryDark,
  },

  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
    paddingVertical: 5,
  },

  rowLabel: {
    fontSize: 12,
    color: Colors.textMuted,
  },

  rowValue: {
    flexShrink: 1,
    textAlign: 'right',
    fontSize: 12,
    fontWeight: '600',
    color: Colors.label,
  },

  nextDose: {
    marginTop: 10,
    borderRadius: 12,
    backgroundColor: Colors.successLight,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },

  nextDoseLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.success,
  },

  nextDoseValue: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.label,
    marginTop: 3,
  },

  observations: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },

  observationsLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.textMuted,
    marginBottom: 4,
  },

  observationsText: {
    fontSize: 13,
    color: Colors.textSecondary,
    lineHeight: 19,
  },

  expandButton: {
    marginTop: 12,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
  },

  expandButtonText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.primaryDark,
  },

  detailsBox: {
    marginTop: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.inputBackground,
    padding: 12,
  },

  detailRow: {
    paddingVertical: 7,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },

  detailRowLast: {
    borderBottomWidth: 0,
  },

  detailName: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.text,
  },

  detailMeta: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 3,
    lineHeight: 18,
  },

  detailMessage: {
    fontSize: 12,
    color: Colors.textMuted,
    lineHeight: 18,
  },

  detailError: {
    fontSize: 12,
    color: Colors.danger,
    lineHeight: 18,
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
