import { StyleSheet } from 'react-native';
import { Colors } from './colors';

export const AdminStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },

  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 52,
    paddingBottom: 44,
  },

  staticContent: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 52,
    paddingBottom: 30,
  },

  centerContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 30,
  },

  header: {
    marginBottom: 18,
  },

  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },

  headerText: {
    flex: 1,
    minWidth: 0,
  },

  eyebrow: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.4,
    color: Colors.primary,
    textTransform: 'uppercase',
  },

  title: {
    fontSize: 26,
    fontWeight: '800',
    color: Colors.text,
    marginTop: 5,
  },

  subtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    lineHeight: 20,
    marginTop: 6,
  },

  backButton: {
    alignSelf: 'flex-start',
    marginBottom: 14,
    paddingVertical: 4,
  },

  backText: {
    color: Colors.primaryDark,
    fontSize: 15,
    fontWeight: '700',
  },

  card: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 14,
    shadowColor: '#57476D',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 2,
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: Colors.text,
    marginBottom: 12,
  },

  sectionSubtitle: {
    fontSize: 12,
    color: Colors.textMuted,
    lineHeight: 17,
    marginTop: -6,
    marginBottom: 12,
  },

  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: 12,
  },

  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 12,
  },

  moduleCard: {
    width: '48.5%',
    minHeight: 132,
    backgroundColor: Colors.surface,
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.border,
  },

  moduleCardPressed: {
    opacity: 0.86,
    transform: [{ scale: 0.99 }],
  },

  moduleIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },

  moduleIconText: {
    fontSize: 20,
    color: Colors.primaryDark,
  },

  moduleTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.text,
  },

  moduleDescription: {
    fontSize: 11,
    color: Colors.textMuted,
    lineHeight: 16,
    marginTop: 4,
  },

  statGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 10,
  },

  statCard: {
    width: '48.5%',
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 13,
    borderWidth: 1,
    borderColor: Colors.border,
    minHeight: 98,
  },

  statCardPressed: {
    opacity: 0.85,
  },

  statIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },

  statIconText: {
    fontSize: 17,
    color: Colors.primaryDark,
  },

  statLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.textSecondary,
  },

  statValue: {
    fontSize: 22,
    fontWeight: '800',
    color: Colors.text,
    marginTop: 4,
  },

  statHint: {
    fontSize: 10,
    color: Colors.textMuted,
    marginTop: 3,
    lineHeight: 14,
  },

  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 14,
    paddingHorizontal: 13,
    minHeight: 48,
    marginBottom: 12,
  },

  searchIcon: {
    fontSize: 16,
    color: Colors.textMuted,
    marginRight: 8,
  },

  searchInput: {
    flex: 1,
    fontSize: 14,
    color: Colors.text,
    paddingVertical: 10,
  },

  searchClear: {
    paddingHorizontal: 4,
    paddingVertical: 4,
  },

  searchClearText: {
    fontSize: 18,
    color: Colors.textMuted,
  },

  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
    marginBottom: 12,
  },

  filterChip: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },

  filterChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },

  filterChipText: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.textSecondary,
  },

  filterChipTextActive: {
    color: Colors.surface,
  },

  listCard: {
    backgroundColor: Colors.surface,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 11,
  },

  listCardPressed: {
    opacity: 0.86,
  },

  listHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
  },

  listTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: Colors.text,
    flexShrink: 1,
  },

  listSubtitle: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 4,
    lineHeight: 17,
  },

  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginTop: 6,
  },

  listLabel: {
    fontSize: 11,
    color: Colors.textMuted,
  },

  listValue: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.text,
    flexShrink: 1,
    textAlign: 'right',
  },

  listActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },

  listAction: {
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: Colors.primaryLight,
  },

  listActionText: {
    fontSize: 11,
    fontWeight: '800',
    color: Colors.primaryDark,
  },

  listActionDanger: {
    backgroundColor: Colors.dangerLight,
  },

  listActionDangerText: {
    color: Colors.danger,
  },

  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },

  badgeText: {
    fontSize: 10,
    fontWeight: '800',
  },

  badgeNeutral: {
    backgroundColor: '#EEE8F4',
  },

  badgeNeutralText: {
    color: '#655175',
  },

  badgeSuccess: {
    backgroundColor: Colors.successLight,
  },

  badgeSuccessText: {
    color: Colors.success,
  },

  badgeWarning: {
    backgroundColor: Colors.warningLight,
  },

  badgeWarningText: {
    color: Colors.warning,
  },

  badgeDanger: {
    backgroundColor: Colors.dangerLight,
  },

  badgeDangerText: {
    color: Colors.danger,
  },

  badgeInfo: {
    backgroundColor: '#E8EFFA',
  },

  badgeInfoText: {
    color: '#3E6BA8',
  },

  badgePurple: {
    backgroundColor: Colors.primaryLight,
  },

  badgePurpleText: {
    color: Colors.primaryDark,
  },

  emptyCard: {
    backgroundColor: Colors.surface,
    borderRadius: 18,
    padding: 26,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    marginBottom: 14,
  },

  emptyIcon: {
    fontSize: 34,
    marginBottom: 10,
  },

  emptyTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.text,
    textAlign: 'center',
  },

  emptyDescription: {
    fontSize: 12,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
    marginTop: 7,
  },

  loadingContent: {
    paddingVertical: 45,
    alignItems: 'center',
  },

  loadingText: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 12,
  },

  errorCard: {
    backgroundColor: Colors.surface,
    borderRadius: 18,
    padding: 24,
    borderWidth: 1,
    borderColor: '#F0CFCF',
    alignItems: 'center',
    marginBottom: 14,
  },

  errorIcon: {
    fontSize: 30,
    marginBottom: 8,
  },

  errorTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.danger,
    textAlign: 'center',
  },

  errorDescription: {
    fontSize: 12,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
    marginTop: 6,
  },

  retryButton: {
    marginTop: 13,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 10,
    backgroundColor: Colors.dangerLight,
  },

  retryButtonText: {
    fontSize: 12,
    fontWeight: '800',
    color: Colors.danger,
  },

  formCard: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 14,
  },

  fieldGroup: {
    marginBottom: 15,
  },

  label: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.label,
    marginBottom: 7,
  },

  input: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    paddingHorizontal: 13,
    paddingVertical: 10,
    fontSize: 14,
    color: Colors.text,
    backgroundColor: Colors.inputBackground,
  },

  inputMultiline: {
    minHeight: 96,
    textAlignVertical: 'top',
  },

  inputDisabled: {
    opacity: 0.6,
  },

  inputError: {
    borderColor: Colors.danger,
  },

  helpText: {
    fontSize: 11,
    color: Colors.textMuted,
    marginTop: 5,
    lineHeight: 16,
  },

  fieldError: {
    fontSize: 11,
    color: Colors.danger,
    marginTop: 5,
  },

  selectField: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    paddingHorizontal: 13,
    paddingVertical: 10,
    backgroundColor: Colors.inputBackground,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },

  selectFieldDisabled: {
    opacity: 0.6,
  },

  selectValue: {
    flex: 1,
    fontSize: 14,
    color: Colors.text,
  },

  selectPlaceholder: {
    color: Colors.placeholder,
  },

  selectIcon: {
    fontSize: 16,
    color: Colors.textMuted,
  },

  button: {
    minHeight: 48,
    borderRadius: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 7,
  },

  buttonPrimary: {
    backgroundColor: Colors.primary,
  },

  buttonSecondary: {
    backgroundColor: Colors.primaryLight,
  },

  buttonDanger: {
    backgroundColor: Colors.dangerLight,
  },

  buttonGhost: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: Colors.border,
  },

  buttonDisabled: {
    opacity: 0.55,
  },

  buttonText: {
    fontSize: 14,
    fontWeight: '800',
  },

  buttonTextPrimary: {
    color: Colors.surface,
  },

  buttonTextSecondary: {
    color: Colors.primaryDark,
  },

  buttonTextDanger: {
    color: Colors.danger,
  },

  buttonTextGhost: {
    color: Colors.textSecondary,
  },

  buttonIcon: {
    fontSize: 15,
  },

  actionRow: {
    flexDirection: 'row',
    gap: 9,
    marginTop: 12,
  },

  actionButton: {
    flex: 1,
    minHeight: 44,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
  },

  actionButtonText: {
    fontSize: 12,
    fontWeight: '800',
  },

  segmented: {
    flexDirection: 'row',
    backgroundColor: Colors.primaryLight,
    borderRadius: 12,
    padding: 3,
    marginBottom: 13,
  },

  segment: {
    flex: 1,
    minHeight: 38,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },

  segmentActive: {
    backgroundColor: Colors.surface,
    shadowColor: '#57476D',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 2,
  },

  segmentText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.primaryDark,
  },

  segmentTextActive: {
    color: Colors.primaryDark,
    fontWeight: '800',
  },

  fab: {
    position: 'absolute',
    right: 20,
    bottom: 22,
    minHeight: 52,
    paddingHorizontal: 20,
    borderRadius: 26,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 7,
    shadowColor: '#4A3568',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.24,
    shadowRadius: 10,
    elevation: 6,
  },

  fabPressed: {
    opacity: 0.9,
  },

  fabText: {
    color: Colors.surface,
    fontSize: 14,
    fontWeight: '800',
  },

  fabIcon: {
    color: Colors.surface,
    fontSize: 18,
    fontWeight: '800',
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(35, 26, 44, 0.45)',
    justifyContent: 'flex-end',
  },

  modalContent: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 30,
    maxHeight: '78%',
  },

  modalTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.text,
    marginBottom: 12,
  },

  modalList: {
    maxHeight: 380,
  },

  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },

  optionButtonActive: {
    backgroundColor: '#F8F4FC',
  },

  optionText: {
    flex: 1,
    fontSize: 14,
    color: Colors.text,
  },

  optionTextActive: {
    color: Colors.primaryDark,
    fontWeight: '800',
  },

  optionDescription: {
    fontSize: 11,
    color: Colors.textMuted,
    marginTop: 3,
  },

  optionCheck: {
    fontSize: 15,
    color: Colors.primary,
    fontWeight: '800',
  },

  modalCancel: {
    marginTop: 14,
    minHeight: 46,
    borderRadius: 12,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },

  modalCancelText: {
    fontSize: 13,
    fontWeight: '800',
    color: Colors.primaryDark,
  },

  imageRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
  },

  imagePreview: {
    width: 82,
    height: 82,
    borderRadius: 14,
    backgroundColor: Colors.primaryLight,
  },

  imagePlaceholder: {
    width: 82,
    height: 82,
    borderRadius: 14,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },

  imagePlaceholderText: {
    fontSize: 24,
    color: Colors.primaryDark,
  },

  imageActions: {
    flex: 1,
    gap: 8,
  },

  infoNote: {
    backgroundColor: Colors.primaryLight,
    borderRadius: 13,
    padding: 12,
    marginTop: 4,
    marginBottom: 14,
  },

  infoNoteText: {
    fontSize: 11,
    color: Colors.primaryDark,
    lineHeight: 17,
  },

  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },

  rowCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },

  ghostText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.primaryDark,
  },

  countBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 7,
    backgroundColor: Colors.primaryLight,
  },

  countBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: Colors.primaryDark,
  },

  loadingOverlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.background,
  },
});
