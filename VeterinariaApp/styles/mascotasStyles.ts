import { StyleSheet } from 'react-native';

export const MascotasStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F2EA',
  },
  scrollContent: {
    paddingHorizontal: 22,
    paddingTop: 55,
    paddingBottom: 30,
    flexGrow: 1,
  },
  header: {
    marginBottom: 27,
  },
  title: {
    fontSize: 27,
    fontWeight: '700',
    color: '#352D3D',
  },
  subtitle: {
    fontSize: 13,
    color: '#89818F',
    marginTop: 6,
  },
  centerContent: {
    flex: 1,
    minHeight: 250,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#89818F',
    fontSize: 13,
    marginTop: 14,
  },
  countContainer: {
    marginBottom: 15,
  },
  countText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#8069AA',
  },
  petCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 19,
    padding: 18,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#EEE8F2',
  },
  petHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  petAvatar: {
    width: 65,
    height: 65,
    borderRadius: 18,
    backgroundColor: '#E9E0F4',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  petImage: {
    width: '100%',
    height: '100%',
  },
  petInitial: {
    fontSize: 24,
    fontWeight: '700',
    color: '#70589F',
  },
  petMainInfo: {
    flex: 1,
    marginLeft: 13,
  },
  petName: {
    fontSize: 17,
    fontWeight: '700',
    color: '#352D3D',
  },
  petSpecies: {
    fontSize: 12,
    color: '#89818F',
    marginTop: 5,
  },
  petPaw: {
    fontSize: 25,
  },
  divider: {
    height: 1,
    backgroundColor: '#EEE8F2',
    marginVertical: 17,
  },
  detailsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: 16,
  },
  detailItem: {
    width: '50%',
  },
  detailLabel: {
    fontSize: 11,
    color: '#A39AA8',
    marginBottom: 5,
  },
  detailValue: {
    fontSize: 13,
    fontWeight: '600',
    color: '#51475C',
  },
  observations: {
    marginTop: 16,
    paddingTop: 13,
    borderTopWidth: 1,
    borderTopColor: '#EEE8F2',
  },
  observationText: {
    fontSize: 12,
    color: '#51475C',
    lineHeight: 19,
    marginTop: 4,
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 27,
    alignItems: 'center',
    marginTop: 20,
  },
  emptyIcon: {
    fontSize: 43,
    marginBottom: 15,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#352D3D',
    textAlign: 'center',
  },
  emptyDescription: {
    fontSize: 13,
    color: '#89818F',
    textAlign: 'center',
    lineHeight: 20,
    marginTop: 10,
  },
  retryText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#70589F',
    marginTop: 20,
    padding: 8,
  },
  photoButton: {
    marginTop: 15,
    paddingVertical: 11,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: '#F0EAF8',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  photoButtonDisabled: {
    opacity: 0.6,
  },
  photoButtonText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#70589F',
  },
  editButton: {
    marginTop: 10,
    paddingVertical: 11,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#70589F',
    alignItems: 'center',
    justifyContent: 'center',
  },
  editButtonText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#70589F',
  },
  healthButton: {
    marginTop: 10,
    paddingVertical: 11,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: '#F0EAF8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  healthButtonText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#70589F',
  },
  addPetButton: {
    backgroundColor: '#70589F',
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 18,
  },
  addPetButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
});
