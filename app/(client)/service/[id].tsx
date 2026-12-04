import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';

import { ImageGrid } from '@/components/ImageGrid';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { getService } from '@/constants/catalog';
import { pickImages, takePhoto } from '@/lib/images';
import { money } from '@/lib/format';
import { goBackOr } from '@/lib/nav';
import { useCheckoutStore } from '@/stores/checkoutStore';
import { colors } from '@/theme';

export default function ServiceDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const service = getService(id);
  const setDraft = useCheckoutStore((s) => s.setDraft);
  const [question, setQuestion] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  if (!service) {
    return (
      <Screen>
        <Text variant="title">Reading not found</Text>
        <Button title="Back" onPress={() => goBackOr('/(client)/(tabs)/services')} style={{ marginTop: 16 }} />
      </Screen>
    );
  }

  async function addPhotos() {
    try {
      setImages(await pickImages(images));
    } catch (e) {
      Alert.alert('Photos', e instanceof Error ? e.message : 'Could not open your library.');
    }
  }

  async function addCamera() {
    try {
      setImages(await takePhoto(images));
    } catch (e) {
      Alert.alert('Camera', e instanceof Error ? e.message : 'Could not open the camera.');
    }
  }

  function continueToPay() {
    if (!question.trim()) {
      setError('Share the question you want held in this reading.');
      return;
    }
    void Haptics.selectionAsync();
    setDraft({
      kind: 'reading',
      serviceId: service!.id,
      question: question.trim(),
      localImageUris: images,
    });
    router.push('/(client)/checkout');
  }

  return (
    <Screen scroll>
      <Text variant="label" style={styles.kicker}>{money(service.priceCents)} · {service.slaHours} hour delivery</Text>
      <Text variant="title">{service.name}</Text>
      <Text variant="subtitle" style={styles.sub}>{service.tagline}</Text>
      <Text variant="muted">{service.description}</Text>
      <View style={styles.details}>
        {service.details.map((line) => (
          <Text key={line} variant="caption">—  {line}</Text>
        ))}
      </View>

      <Text variant="section" style={styles.heading}>Your question</Text>
      <Input
        label="What would you like read?"
        value={question}
        onChangeText={(t) => {
          setQuestion(t);
          setError(null);
        }}
        multiline
        style={styles.area}
        placeholder="Write as much as you need. Names, dates, and context help."
      />
      {error ? <Text variant="caption" color={colors.danger}>{error}</Text> : null}

      <Text variant="section" style={styles.heading}>Pictures</Text>
      <Text variant="caption" style={styles.hint}>
        Attach photos of yourself, objects, places, or people. They are stored privately and visible only to you and the advisor.
      </Text>
      <ImageGrid uris={images} onRemove={(uri) => setImages(images.filter((i) => i !== uri))} />
      <View style={styles.row}>
        <Button title="Add photos" variant="outline" onPress={() => void addPhotos()} style={styles.half} />
        <Button title="Camera" variant="outline" onPress={() => void addCamera()} style={styles.half} />
      </View>

      <Button title={`Continue to checkout · ${money(service.priceCents)}`} onPress={continueToPay} style={styles.cta} />
      <Button title="Back" variant="ghost" onPress={() => goBackOr('/(client)/(tabs)/services')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  kicker: { marginTop: 8, marginBottom: 8 },
  sub: { marginVertical: 10 },
  details: { gap: 8, marginTop: 18 },
  heading: { marginTop: 28, marginBottom: 10 },
  area: { minHeight: 140, textAlignVertical: 'top' },
  hint: { marginBottom: 12 },
  row: { flexDirection: 'row', gap: 10, marginTop: 12 },
  half: { flex: 1 },
  cta: { marginTop: 28 },
});
