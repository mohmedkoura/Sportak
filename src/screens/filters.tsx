import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SlidersHorizontal, X, Check, ChevronDown, ChevronUp, DollarSign, Star, MapPin, Shield } from 'lucide-react-native';
import { RootStackParamList } from '../navigation/types';
import { colors, fonts, fontSize, radius, spacing, shadow } from '../theme/tokens';
import { Card } from '../components/Card';
import { Chip } from '../components/Chip';
import { Button } from '../components/Button';
import { filtersRepo } from '../data/repository';
import { FilterOptions, FilterState, PriceRangeOption } from '../data/types';

export const FiltersScreen: React.FC<NativeStackScreenProps<RootStackParamList, 'Filters'>> = ({ navigation }) => {
  const [options, setOptions] = useState<FilterOptions>({
    categories: [],
    priceRanges: [],
    ratingOptions: [],
  });
  const [sliderWidth, setSliderWidth] = useState(1);
  const [filters, setFilters] = useState<FilterState>({
    selectedCategories: [],
    priceRange: null,
    minRating: 0,
    verifiedOnly: false,
    distance: 20,
  });

  useEffect(() => {
    let active = true;
    filtersRepo.getOptions().then((res) => {
      if (active) setOptions(res);
    });
    return () => {
      active = false;
    };
  }, []);

  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    categories: true,
    price: true,
    rating: true,
    verified: true,
    distance: true,
  });

  const CATEGORIES = options.categories;
  const PRICE_RANGES = options.priceRanges;
  const RATING_OPTIONS = options.ratingOptions;
  const resultsCount = filtersRepo.calculatePreviewCount(filters);
  const hasActiveFilters =
    filters.selectedCategories.length > 0 ||
    filters.priceRange !== null ||
    filters.minRating > 0 ||
    filters.verifiedOnly ||
    filters.distance !== 20;

  const toggleCategory = (category: string) => {
    setFilters((prev) => ({
      ...prev,
      selectedCategories: prev.selectedCategories.includes(category)
        ? prev.selectedCategories.filter((c) => c !== category)
        : [...prev.selectedCategories, category],
    }));
  };

  const selectPriceRange = (range: PriceRangeOption | null) => {
    setFilters((prev) => ({ ...prev, priceRange: range }));
  };

  const selectRating = (rating: number) => {
    setFilters((prev) => ({ ...prev, minRating: rating }));
  };

  const toggleVerified = () => {
    setFilters((prev) => ({ ...prev, verifiedOnly: !prev.verifiedOnly }));
  };

  const setDistance = (distance: number) => {
    setFilters((prev) => ({ ...prev, distance }));
  };

  const clearAllFilters = () => {
    setFilters({
      selectedCategories: [],
      priceRange: null,
      minRating: 0,
      verifiedOnly: false,
      distance: 20,
    });
  };

  const applyFilters = () => {
    navigation.goBack();
  };

  const renderSectionHeader = (title: string, key: string) => (
    <TouchableOpacity
      onPress={() => setExpandedSections((prev) => ({ ...prev, [key]: !prev[key] }))}
      style={styles.sectionHeader}
    >
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.chevronContainer}>
        {expandedSections[key] ? (
          <ChevronUp size={20} color={colors.mutedIcon} />
        ) : (
          <ChevronDown size={20} color={colors.mutedIcon} />
        )}
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.topBar}>
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => navigation.goBack()}
          style={styles.backBtn}
        >
          <X size={22} color={colors.navy} />
        </TouchableOpacity>

        <Text style={styles.pageTitle}>الفلاتر</Text>

        <TouchableOpacity
          activeOpacity={0.7}
          onPress={hasActiveFilters ? clearAllFilters : () => {}}
          style={styles.clearBtn}
          disabled={!hasActiveFilters}
        >
          <Text style={[
            styles.clearText,
            !hasActiveFilters && styles.clearTextDisabled,
          ]}>
            مسح الكل
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Card variant="white" style={styles.sectionCard}>
          {renderSectionHeader('التخصص', 'categories')}

          {expandedSections.categories && (
            <View style={styles.sectionContent}>
              <FlatList
                data={CATEGORIES}
                keyExtractor={(item) => item}
                contentContainerStyle={styles.chipRow}
                horizontal
                showsHorizontalScrollIndicator={false}
                renderItem={({ item }) => (
                  <Chip
                    label={item}
                    selected={filters.selectedCategories.includes(item)}
                    onPress={() => toggleCategory(item)}
                  />
                )}
              />
            </View>
          )}
        </Card>

        <Card variant="white" style={styles.sectionCard}>
          {renderSectionHeader('نطاق السعر (شهري)', 'price')}

          {expandedSections.price && (
            <View style={styles.sectionContent}>
              <View style={styles.priceChips}>
                <Chip
                  label="الكل"
                  selected={filters.priceRange === null}
                  onPress={() => selectPriceRange(null)}
                />
                {PRICE_RANGES.map((range) => (
                  <Chip
                    key={range.label}
                    label={range.label}
                    selected={
                      filters.priceRange?.min === range.min &&
                      filters.priceRange?.max === range.max
                    }
                    onPress={() => selectPriceRange(range)}
                  />
                ))}
              </View>
            </View>
          )}
        </Card>

        <Card variant="white" style={styles.sectionCard}>
          {renderSectionHeader('التقييم الأدنى', 'rating')}

          {expandedSections.rating && (
            <View style={styles.sectionContent}>
              <View style={styles.ratingOptions}>
                {RATING_OPTIONS.map((option) => (
                  <TouchableOpacity
                    key={option.value}
                    style={[
                      styles.ratingOption,
                      filters.minRating === option.value && styles.ratingOptionSelected,
                    ]}
                    onPress={() => selectRating(option.value)}
                    activeOpacity={0.8}
                  >
                    <View style={styles.ratingOptionLeft}>
                      <Star
                        size={18}
                        color={filters.minRating === option.value ? colors.orange : colors.gold}
                        fill={filters.minRating === option.value ? 'currentColor' : 'none'}
                      />
                      <Text style={[
                        styles.ratingOptionText,
                        filters.minRating === option.value && styles.ratingOptionTextSelected,
                      ]}>
                        {option.label}
                      </Text>
                    </View>
                    {filters.minRating === option.value && (
                      <Check size={20} color={colors.orange} />
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}
        </Card>

        <Card variant="white" style={styles.sectionCard}>
          {renderSectionHeader('كباتن موثقين فقط', 'verified')}

          {expandedSections.verified && (
            <View style={styles.sectionContent}>
              <TouchableOpacity
                style={[
                  styles.verifiedToggle,
                  filters.verifiedOnly && styles.verifiedToggleActive,
                ]}
                onPress={toggleVerified}
                activeOpacity={0.8}
              >
                <View style={styles.verifiedToggleIcon}>
                  <Shield size={20} color={filters.verifiedOnly ? colors.white : colors.mutedIcon} />
                </View>
                <View style={styles.verifiedToggleText}>
                  <Text style={styles.verifiedToggleTitle}>عرض الكباتن الموثقين فقط</Text>
                  <Text style={styles.verifiedToggleDesc}>
                    كباتن تم التحقق من هويتهم وشهاداتهم
                  </Text>
                </View>
                <View
                  style={[
                    styles.toggleSwitch,
                    filters.verifiedOnly && styles.toggleSwitchActive,
                  ]}
                >
                  <View style={[
                    styles.toggleThumb,
                    filters.verifiedOnly && styles.toggleThumbActive,
                  ]} />
                </View>
              </TouchableOpacity>
            </View>
          )}
        </Card>

        <Card variant="white" style={styles.sectionCard}>
          {renderSectionHeader('المسافة', 'distance')}

          {expandedSections.distance && (
            <View style={styles.sectionContent}>
              <View style={styles.distanceRow}>
                <MapPin size={22} color={colors.orange} />
                <Text style={styles.distanceLabel}>
                  {filters.distance} كم
                </Text>
              </View>
              <View style={styles.sliderContainer}>
                <View style={styles.sliderTrack}>
                  <View
                    style={[
                      styles.sliderProgress,
                      { width: `${(filters.distance / 50) * 100}%` },
                    ]}
                  />
                </View>
                <View style={styles.sliderMarks}>
                  <Text style={styles.sliderMarkText}>0 كم</Text>
                  <Text style={styles.sliderMarkText}>25 كم</Text>
                  <Text style={styles.sliderMarkText}>50 كم</Text>
                </View>
              </View>
              <TouchableOpacity
                style={styles.sliderTouchArea}
                onLayout={(e) => {
                  const width = e.nativeEvent.layout.width;
                  if (width > 0) setSliderWidth(width);
                }}
                onPressIn={(e) => {
                  const x = e.nativeEvent.locationX;
                  const newDistance = Math.round((x / sliderWidth) * 50);
                  setDistance(Math.max(0, Math.min(50, newDistance)));
                }}
                activeOpacity={1}
              >
                <View
                  style={[
                    styles.sliderThumb,
                    { left: `${(filters.distance / 50) * 100}%` },
                  ]}
                />
              </TouchableOpacity>
            </View>
          )}
        </Card>

        <View style={styles.applyButtonContainer}>
          <Button
            title={`اعرض ${resultsCount} كابتن`}
            onPress={applyFilters}
            variant="primary"
            size="lg"
            icon={<SlidersHorizontal size={20} color={colors.white} />}
            iconPosition="left"
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.screenX,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
    backgroundColor: colors.bg,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: radius.iconBtn,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pageTitle: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.h2,
    color: colors.navy,
    flex: 1,
    textAlign: 'center',
  },
  clearBtn: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  clearText: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSize.sm,
    color: colors.orange,
  },
  clearTextDisabled: {
    color: colors.mutedIcon,
  },
  scrollContent: {
    paddingHorizontal: spacing.screenX,
    paddingTop: spacing.md,
    paddingBottom: spacing.navHeight + 20,
    gap: spacing.md,
  },
  sectionCard: {
    borderRadius: radius.card,
    overflow: 'hidden',
    ...shadow.card,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.card,
  },
  sectionTitle: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.lg,
    color: colors.navy,
  },
  chevronContainer: {
    padding: 4,
  },
  sectionContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
    paddingTop: spacing.xs,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  priceChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  ratingOptions: {
    gap: 8,
  },
  ratingOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.input,
    borderWidth: 1.5,
    borderColor: colors.line,
    backgroundColor: colors.card,
  },
  ratingOptionSelected: {
    borderColor: colors.orange,
    backgroundColor: colors.orangeSoft,
  },
  ratingOptionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  ratingOptionText: {
    fontFamily: fonts.bodySemi,
    fontSize: fontSize.md,
    color: colors.navy,
  },
  ratingOptionTextSelected: {
    color: colors.orange,
    fontFamily: fonts.bodyBold,
  },
  verifiedToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.input,
    borderWidth: 1.5,
    borderColor: colors.line,
    backgroundColor: colors.card,
  },
  verifiedToggleActive: {
    borderColor: colors.orange,
    backgroundColor: colors.orangeSoft,
  },
  verifiedToggleIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.bg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  verifiedToggleText: {
    flex: 1,
    gap: 2,
  },
  verifiedToggleTitle: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSize.md,
    color: colors.navy,
  },
  verifiedToggleDesc: {
    fontFamily: fonts.body,
    fontSize: fontSize.xs,
    color: colors.muted,
  },
  toggleSwitch: {
    width: 52,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.line,
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  toggleSwitchActive: {
    backgroundColor: colors.orange,
  },
  toggleThumb: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.white,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  toggleThumbActive: {
    marginLeft: 24,
  },
  distanceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  distanceLabel: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.h2,
    color: colors.navy,
  },
  sliderContainer: {
    gap: spacing.xs,
  },
  sliderTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.line,
    overflow: 'hidden',
  },
  sliderProgress: {
    height: '100%',
    backgroundColor: colors.orange,
    borderRadius: 3,
  },
  sliderMarks: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 2,
  },
  sliderMarkText: {
    fontFamily: fonts.body,
    fontSize: fontSize.xs,
    color: colors.mutedIcon,
  },
  sliderTouchArea: {
    position: 'absolute',
    top: -10,
    left: 0,
    right: 0,
    height: 40,
    zIndex: 10,
  },
  sliderThumb: {
    position: 'absolute',
    top: 8,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.orange,
    borderWidth: 3,
    borderColor: colors.white,
    shadowColor: colors.orange,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
    transform: [{ translateX: -10 }],
  },
  applyButtonContainer: {
    paddingTop: spacing.xs,
    paddingBottom: spacing.xl,
  },
});