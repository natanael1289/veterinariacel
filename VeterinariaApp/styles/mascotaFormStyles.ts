import { StyleSheet } from 'react-native';

export const MascotaFormStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F2EA',
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 22,
    paddingTop: 48,
    paddingBottom: 35,
  },
  backButton: {
    marginBottom: 20,
  },
  backText: {
    color: '#70589F',
    fontSize: 16,
    fontWeight: '600',
  },
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 27,
    fontWeight: '700',
    color: '#352D3D',
  },
  subtitle: {
    fontSize: 14,
    color: '#89818F',
    marginTop: 7,
    lineHeight: 21,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 22,
    elevation: 3,
    shadowColor: '#57476D',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.07,
    shadowRadius: 12,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#51475C',
    marginBottom: 22,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#51475C',
    marginBottom: 8,
    marginTop: 15,
  },
  input: {
    minHeight: 50,
    borderWidth: 1,
    borderColor: '#E8E1ED',
    borderRadius: 11,
    paddingHorizontal: 14,
    fontSize: 14,
    color: '#352D3D',
    backgroundColor: '#FCFAFD',
  },
  textArea: {
    minHeight: 100,
    paddingTop: 13,
  },
  requiredNote: {
    fontSize: 12,
    color: '#89818F',
    marginTop: 18,
  },
  saveButton: {
    minHeight: 52,
    backgroundColor: '#70589F',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
  },
  disabledButton: {
    opacity: 0.6,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  cancelButton: {
    minHeight: 45,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
  },
  cancelButtonText: {
    color: '#70589F',
    fontSize: 14,
    fontWeight: '600',
  },
  selectInput: {
    minHeight: 50,
    borderWidth: 1,
    borderColor: '#E8E1ED',
    borderRadius: 11,
    paddingHorizontal: 14,
    backgroundColor: '#FCFAFD',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectText: {
    fontSize: 14,
    color: '#352D3D',
  },
  selectPlaceholder: {
    color: '#A69EAD',
  },
  selectArrow: {
    fontSize: 22,
    color: '#70589F',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(35, 27, 45, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 25,
  },
  modalContent: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 22,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#352D3D',
    marginBottom: 15,
  },
  optionButton: {
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#F0EAF5',
  },
  optionText: {
    fontSize: 15,
    color: '#51475C',
  },
  modalCancel: {
    alignItems: 'center',
    paddingTop: 18,
  },
  modalCancelText: {
    color: '#70589F',
    fontWeight: '700',
    fontSize: 14,
  },
});
