import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CompositeScreenProps, useFocusEffect } from '@react-navigation/native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Search, SlidersHorizontal, ShieldCheck } from 'lucide-react-native';
import { RootStackParamList, TraineeTabParamList } from '../navigation/types';
import { colors, fonts, fontSize, radius, spacing } from '../theme/tokens';
import { Card } from '../components/Card';
import { Avatar } from '../components/Avatar';
import { Stars } from '../components/Stars';
import { Tag } from '../components/Tag';
import { Chip } from '../components/Chip';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { captainsRepo } from '../data/repository';
import { Captain } from '../data/types';

type Props = CompositeScreenProps<
  BottomTabScreenProps<TraineeTabParamList, 'Explore'>,
  NativeStackScreenProps<RootStackParamList>
>;

export const ExploreScreen: React.FC<Props> = ({ navigation }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('الكل');
  const [captains, setCaptains] = useState<Captain[]>([]);

  const categories = ['الكل', 'كمال أجسام', 'فتنس', 'تخسيس', 'كاليستنكس', 'تغذية'];

  useFocusEffect(
    useCallback(() => {
      let active = true;
      captainsRepo
        .list({ query: searchQuery, category: selectedCategory })
        .then((list) => {
          if (active) setCaptains(list);
        })
        .catch(() => {
          if (active) setCaptains([]);
        });
      return () => {
        active = false;
      };
    }, [searchQuery, selectedCategory])
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Header Search & Filter */}
        <View style={styles.headerGroup}>
          <Text style={styles.pageTitle}>استكشف أفضل الكباتن</Text>
          <View style={styles.searchRow}>
            <View style={styles.inputWrapper}>
              <Input
                placeholder="ابحث باسم الكابتن أو التخصص..."
                value={searchQuery}
                onChangeText={setSearchQuery}
                rightIcon={<Search size={20} color={colors.mutedIcon} />}
                containerStyle={{ marginBottom: 0 }}
              />
            </View>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => navigation.navigate('Filters')}
              style={styles.filterBtn}
            >
              <SlidersHorizontal size={22} color={colors.navy} />
            </TouchableOpacity>
          </View>

          {/* Categories Horizontal Scroll */}
          <FlatList
            horizontal
            showsHorizontalScrollIndicator={false}
            data={categories}
            keyExtractor={(item) => item}
            contentContainerStyle={styles.categoriesRow}
            renderItem={({ item }) => (
              <Chip
                label={item}
                selected={selectedCategory === item}
                onPress={() => setSelectedCategory(item)}
              />
            )}
          />
        </View>

        {/* Captain List */}
        <FlatList
          data={captains}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <Card variant="white" style={styles.emptyCard}>
              <Text style={styles.emptyTitle}>لا يوجد كباتن متاحين حالياً</Text>
              <Text style={styles.emptySub}>
                سيتم عرض الكباتن فور ربط التطبيق بالخادم.
              </Text>
            </Card>
          }
          renderItem={({ item }) => (
            <TouchableOpacity
              activeOpacity={0.9}
              onPress={() => navigation.navigate('CaptainProfile', { captainId: item.id })}
            >
              <Card variant="white" style={styles.captainCard}>
                <View style={styles.captainHeader}>
                  <Avatar name={item.name} size={56} isVerified={item.verified} />

                  <View style={styles.captainInfo}>
                    <View style={styles.nameRow}>
                      <Text style={styles.captainName}>{item.name}</Text>
                      {item.verified && (
                        <ShieldCheck size={18} color={colors.green} />
                      )}
                    </View>

                    <Text style={styles.captainTitleText}>{item.title}</Text>

                    <View style={styles.ratingRow}>
                      <Stars rating={item.rating} count={item.reviewsCount} size={14} />
                    </View>
                  </View>
                </View>

                <View style={styles.tagsRow}>
                  {item.tags.map((tag) => (
                    <Tag key={tag} label={tag} variant="orange" />
                  ))}
                </View>

                <View style={styles.cardFooter}>
                  <Text style={styles.priceText}>{item.price}</Text>
                  <Button
                    title="عرض البروفايل"
                    onPress={() => navigation.navigate('CaptainProfile', { captainId: item.id })}
                    variant="primary"
                    size="sm"
                  />
                </View>
              </Card>
            </TouchableOpacity>
          )}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  container: {
    flex: 1,
  },
  headerGroup: {
    paddingHorizontal: spacing.screenX,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
    gap: spacing.sm,
    backgroundColor: colors.bg,
  },
  pageTitle: {
    fontFamily: fonts.heading,
    fontSize: fontSize.h1,
    color: colors.navy,
    textAlign: 'right',
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  inputWrapper: {
    flex: 1,
  },
  filterBtn: {
    width: 52,
    height: 52,
    borderRadius: radius.input,
    backgroundColor: colors.card,
    borderWidth: 1.5,
    borderColor: colors.line,
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoriesRow: {
    gap: 8,
    paddingVertical: 4,
  },
  listContent: {
    paddingHorizontal: spacing.screenX,
    paddingTop: spacing.xs,
    paddingBottom: spacing.navHeight + 20,
    gap: spacing.md,
  },
  captainCard: {
    gap: spacing.md,
  },
  captainHeader: {
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'center',
  },
  captainInfo: {
    flex: 1,
    gap: 2,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  captainName: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.lg,
    color: colors.navy,
  },
  captainTitleText: {
    fontFamily: fonts.body,
    fontSize: fontSize.xs,
    color: colors.muted,
  },
  ratingRow: {
    marginTop: 2,
  },
  tagsRow: {
    flexDirection: 'row',
    gap: 6,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: colors.line,
    paddingTop: spacing.sm,
  },
  priceText: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.md,
    color: colors.navy,
  },
  emptyCard: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
    gap: spacing.xs,
    marginTop: spacing.md,
  },
  emptyTitle: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.lg,
    color: colors.navy,
    textAlign: 'center',
  },
  emptySub: {
    fontFamily: fonts.body,
    fontSize: fontSize.sm,
    color: colors.muted,
    textAlign: 'center',
  },
});
