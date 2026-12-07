import { StyleSheet } from 'react-native';
import { Colors } from './colors';

export const SelectorOpcionesStyles = StyleSheet.create({
  list: {
    gap: 10,
  },

  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 14,
    paddingVertical: 13,
    paddingHorizontal: 15,
  },

  optionSelected: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryLight,
  },

  optionPressed: {
    opacity: 0.85,
  },

  optionContent: {
    flex: 1,
    paddingRight: 10,
  },

  optionLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
  },

  optionLabelSelected: {
    color: Colors.primaryDark,
  },

  optionDescription: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 3,
  },

  check: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surface,
  },

  checkSelected: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },

  checkText: {
    color: Colors.surface,
    fontSize: 13,
    fontWeight: '700',
  },

  emptyText: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontStyle: 'italic',
  },
});
