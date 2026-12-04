import * as ImagePicker from 'expo-image-picker';

export async function pickImages(existing: string[] = []) {
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) {
    throw new Error('Photo access is needed to attach pictures to a reading.');
  }
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsMultipleSelection: true,
    quality: 0.82,
    selectionLimit: 8,
  });
  if (result.canceled) return existing;
  const uris = result.assets.map((a) => a.uri);
  return [...existing, ...uris];
}

export async function takePhoto(existing: string[] = []) {
  const permission = await ImagePicker.requestCameraPermissionsAsync();
  if (!permission.granted) {
    throw new Error('Camera access is needed to attach a picture.');
  }
  const result = await ImagePicker.launchCameraAsync({
    quality: 0.82,
  });
  if (result.canceled || !result.assets[0]) return existing;
  return [...existing, result.assets[0].uri];
}
