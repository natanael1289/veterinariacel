import { StyleSheet } from 'react-native';

export const SelectorFechaStyles = StyleSheet.create({
  field: {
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
  value: {
    flex: 1,
    fontSize: 14,
    color: '#352D3D',
  },
  placeholder: {
    color: '#A69EAD',
  },
  fieldActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginLeft: 10,
  },
  clearText: {
    fontSize: 22,
    lineHeight: 24,
    color: '#A69EAD',
  },
  calendarIcon: {
    fontSize: 17,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(35, 27, 45, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalContent: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingTop: 20,
    paddingBottom: 12,
    paddingHorizontal: 8,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#352D3D',
    marginBottom: 8,
    paddingHorizontal: 14,
  },
  picker: {
    alignSelf: 'center',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
    paddingHorizontal: 14,
    paddingTop: 4,
  },
  cancelButton: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
  },
  cancelButtonText: {
    color: '#70589F',
    fontWeight: '600',
    fontSize: 14,
  },
  confirmButton: {
    backgroundColor: '#70589F',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 10,
  },
  confirmButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
});
