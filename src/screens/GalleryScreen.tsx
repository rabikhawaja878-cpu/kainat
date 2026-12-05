import React, { useCallback, useMemo, useRef, useState } from 'react';
import { FlatList, Image, ImageSourcePropType, Modal, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import GradientBackground from '../components/GradientBackground';
import PolaroidCard from '../components/PolaroidCard';
import PrimaryButton from '../components/PrimaryButton';
import { config } from '../config';
import { galleryPhotos } from '../generated/media';
import { colors, fonts } from '../theme';
import type { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Gallery'>;

type Item = { id: string; source?: ImageSourcePropType; caption: string; placeholder: boolean };

const GAP = 16;

function shuffled<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function GalleryScreen({ navigation }: Props) {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const columns = Math.max(1, config.gallery.columns);
  const cardW = (width - 48 - GAP * (columns - 1)) / columns;
  const mountedAt = useRef(Date.now());
  const [viewer, setViewer] = useState<Item | null>(null);

  const items = useMemo<Item[]>(() => {
    let list = [...galleryPhotos];
    if (config.gallery.shuffle) list = shuffled(list);
    list = list.slice(0, config.gallery.maxPhotos);
    if (list.length > 0) {
      return list.map((p) => ({ id: p.id, source: p.source, caption: p.caption, placeholder: false }));
    }
    if (config.gallery.usePlaceholdersWhenEmpty) {
      return config.gallery.placeholderCaptions.slice(0, 8).map((caption, i) => ({
        id: 'placeholder-' + i,
        caption,
        placeholder: true,
      }));
    }
    return [];
  }, []);

  const renderItem = useCallback(
    ({ item, index }: { item: Item; index: number }) => {
      // photos that scroll into view later appear immediately (no long delay)
      const intro = Date.now() - mountedAt.current < 3500;
      const delay = intro ? Math.min(index * 190, 2500) : 0;
      return (
        <PolaroidCard
          source={item.source}
          caption={item.caption}
          width={cardW}
          index={index}
          delay={delay}
          showCaption={config.gallery.showCaptions}
          onPress={item.placeholder ? undefined : () => setViewer(item)}
        />
      );
    },
    [cardW]
  );

  return (
    <GradientBackground>
      <FlatList
        key={columns}
        data={items}
        numColumns={columns}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        initialNumToRender={8}
        windowSize={5}
        maxToRenderPerBatch={8}
        columnWrapperStyle={columns > 1 ? { gap: GAP } : undefined}
        ItemSeparatorComponent={() => <View style={{ height: GAP + 6 }} />}
        ListHeaderComponent={<Text style={styles.title}>{config.gallery.title}</Text>}
        contentContainerStyle={[styles.list, { paddingBottom: 120 }]}
        showsVerticalScrollIndicator={false}
      />

      <View pointerEvents="box-none" style={[styles.floating, { bottom: insets.bottom + 16 }]}>
        <PrimaryButton label={config.gallery.letterButton} onPress={() => navigation.navigate('Letter')} />
      </View>

      <Modal
        visible={viewer !== null}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setViewer(null)}
      >
        <Pressable style={styles.modal} onPress={() => setViewer(null)}>
          {viewer && viewer.source ? (
            <Image source={viewer.source} style={styles.fullImage} resizeMode="contain" />
          ) : null}
          {viewer && config.gallery.showCaptions && viewer.caption ? (
            <Text style={styles.modalCaption}>{viewer.caption}</Text>
          ) : null}
        </Pressable>
      </Modal>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: 24, paddingTop: 12 },
  title: {
    fontFamily: fonts.title,
    fontSize: 44,
    color: colors.text,
    textAlign: 'center',
    marginBottom: 22,
  },
  floating: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  modal: {
    flex: 1,
    backgroundColor: 'rgba(20,6,10,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
  },
  fullImage: { width: '100%', height: '78%' },
  modalCaption: { fontFamily: fonts.body, fontSize: 28, color: '#FFFFFF', marginTop: 14, textAlign: 'center' },
});
