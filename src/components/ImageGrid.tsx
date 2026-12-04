import { Image } from 'expo-image';
import { Pressable, StyleSheet, View } from 'react-native';

import { colors, radii } from '@/theme';
import { Text } from './ui/Text';

export function ImageGrid({
  uris,
  onRemove,
  onOpen,
}: {
  uris: string[];
  onRemove?: (uri: string) => void;
  onOpen?: (uri: string) => void;
}) {
  if (!uris.length) return null;
  return (
    <View style={styles.row}>
      {uris.map((uri) => (
        <View key={uri} style={styles.item}>
          <Pressable onPress={() => onOpen?.(uri)}>
            <Image source={{ uri }} style={styles.img} contentFit="cover" />
          </Pressable>
          {onRemove ? (
            <Pressable style={styles.x} onPress={() => onRemove(uri)}>
              <Text variant="caption" color={colors.bg}>Remove</Text>
            </Pressable>
          ) : null}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  item: {
    width: 96,
    gap: 6,
  },
  img: {
    width: 96,
    height: 96,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.goldBorder,
    backgroundColor: colors.bgElevated,
  },
  x: {
    alignSelf: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.pill,
    backgroundColor: colors.gold,
  },
});
