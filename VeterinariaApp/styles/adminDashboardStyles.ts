import { StyleSheet } from 'react-native';
import { Colors } from './colors';

export const AdminDashboardStyles = StyleSheet.create({
  hero: {
    backgroundColor: Colors.primary,
    borderRadius: 22,
    padding: 20,
    marginBottom: 16,
    overflow: 'hidden',
  },

  heroEyebrow: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.5,
    color: Colors.primaryLight,
    textTransform: 'uppercase',
  },

  heroTitle: {
    fontSize: 23,
    fontWeight: '800',
    color: Colors.surface,
    marginTop: 7,
    lineHeight: 29,
  },

  heroSubtitle: {
    fontSize: 12,
    color: Colors.primaryLight,
    lineHeight: 18,
    marginTop: 6,
  },

  heroDate: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.surface,
    marginTop: 12,
    opacity: 0.9,
  },

  heroPaw: {
    position: 'absolute',
    right: -6,
    bottom: -12,
    fontSize: 86,
    opacity: 0.14,
  },

  updatedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 12,
  },

  updatedText: {
    flex: 1,
    fontSize: 11,
    color: Colors.textMuted,
  },

  refreshButton: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 9,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },

  refreshButtonText: {
    fontSize: 11,
    fontWeight: '800',
    color: Colors.primaryDark,
  },

  errorNotice: {
    backgroundColor: Colors.dangerLight,
    borderRadius: 14,
    padding: 13,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#F0CFCF',
  },

  errorNoticeTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: Colors.danger,
    marginBottom: 5,
  },

  errorNoticeText: {
    fontSize: 11,
    color: Colors.textSecondary,
    lineHeight: 16,
  },

  errorNoticeList: {
    marginTop: 6,
    gap: 3,
  },

  errorNoticeItem: {
    fontSize: 10,
    color: Colors.textSecondary,
  },

  chartCard: {
    backgroundColor: Colors.surface,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 14,
  },

  chartHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 14,
  },

  chartTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: Colors.text,
  },

  chartBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: Colors.primaryLight,
  },

  chartBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: Colors.primaryDark,
  },

  barsRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 5,
    minHeight: 148,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    paddingTop: 10,
  },

  barColumn: {
    flex: 1,
    alignItems: 'center',
    gap: 5,
  },

  barTrack: {
    width: '100%',
    height: 112,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },

  barFill: {
    width: '72%',
    maxWidth: 26,
    minHeight: 2,
    borderRadius: 5,
    backgroundColor: Colors.primary,
  },

  barLabel: {
    fontSize: 8,
    color: Colors.textMuted,
  },

  chartNote: {
    fontSize: 10,
    color: Colors.textMuted,
    lineHeight: 15,
    marginTop: 10,
  },

  topServiceRow: {
    marginBottom: 11,
  },

  topServiceLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 5,
  },

  topServiceName: {
    flex: 1,
    fontSize: 12,
    fontWeight: '700',
    color: Colors.text,
  },

  topServiceValue: {
    fontSize: 11,
    fontWeight: '800',
    color: Colors.textSecondary,
  },

  topServiceTrack: {
    height: 9,
    borderRadius: 999,
    backgroundColor: '#F1EBF7',
    overflow: 'hidden',
  },

  topServiceFill: {
    height: '100%',
    borderRadius: 999,
  },

  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
  },

  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },

  legendText: {
    fontSize: 10,
    color: Colors.textMuted,
  },

  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: '#F0EAF5',
  },

  summaryLabel: {
    flex: 1,
    fontSize: 12,
    color: Colors.textSecondary,
  },

  summaryValue: {
    fontSize: 13,
    fontWeight: '800',
    color: Colors.text,
  },

  summaryBalance: {
    borderBottomWidth: 0,
  },

  summaryBalanceLabel: {
    color: Colors.primaryDark,
    fontWeight: '700',
  },

  summaryBalanceValue: {
    color: Colors.primaryDark,
  },

  appointmentCard: {
    flexDirection: 'row',
    gap: 11,
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: '#F0EAF5',
  },

  appointmentTime: {
    width: 48,
    fontSize: 13,
    fontWeight: '800',
    color: Colors.primaryDark,
    paddingTop: 2,
  },

  appointmentInfo: {
    flex: 1,
    minWidth: 0,
  },

  appointmentTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: Colors.text,
  },

  appointmentMeta: {
    fontSize: 11,
    color: Colors.textSecondary,
    lineHeight: 16,
    marginTop: 2,
  },

  appointmentStatus: {
    alignSelf: 'flex-start',
    marginTop: 6,
  },

  alertRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 13,
    padding: 11,
    marginBottom: 8,
  },

  alertIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },

  alertIconText: {
    fontSize: 16,
    color: Colors.primaryDark,
  },

  alertContent: {
    flex: 1,
    minWidth: 0,
  },

  alertTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: Colors.text,
  },

  alertText: {
    fontSize: 10,
    color: Colors.textMuted,
    lineHeight: 15,
    marginTop: 2,
  },

  alertLink: {
    fontSize: 10,
    fontWeight: '800',
    color: Colors.primaryDark,
  },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 12,
  },

  sectionLink: {
    fontSize: 11,
    fontWeight: '800',
    color: Colors.primaryDark,
  },

  emptyText: {
    fontSize: 12,
    color: Colors.textMuted,
    lineHeight: 18,
    paddingVertical: 10,
  },

  trendNote: {
    fontSize: 10,
    color: Colors.textMuted,
    lineHeight: 15,
    marginTop: 8,
  },

  kpiNote: {
    fontSize: 10,
    color: Colors.textMuted,
    lineHeight: 14,
    marginTop: 4,
  },
});
