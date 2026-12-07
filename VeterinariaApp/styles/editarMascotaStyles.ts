import { StyleSheet } from 'react-native';

export const EditarMascotaStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F2EA',
  },
  content: {
    flex: 1,
    paddingHorizontal: 22,
    paddingTop: 48,
    paddingBottom: 35,
  },
  backButton: {
    alignSelf: 'flex-start',
    marginBottom: 20,
  },
  backText: {
    color: '#70589F',
    fontSize: 16,
    fontWeight: '600',
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#89818F',
    fontSize: 13,
    marginTop: 14,
  },
  errorCard: {
    backgroundColor: '#FFFFFF',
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
    color: '#352D3D',
    textAlign: 'center',
  },
  errorDescription: {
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
});
