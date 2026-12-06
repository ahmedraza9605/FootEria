import { memo } from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity } from "react-native";

import { radius, useAppTheme } from "@/hooks/useAppTheme";

type CategoryChipsProps = {
  categories: string[];
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
};

export const CategoryChips = memo(function CategoryChips({
  categories,
  selectedCategory,
  onSelectCategory,
}: CategoryChipsProps) {
  const { colors } = useAppTheme("customer");

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.scrollContent}
    >
      {categories.map((category) => {
        const isSelected = category === selectedCategory;
        return (
          <TouchableOpacity
            key={category}
            style={[
              styles.chip,
              { backgroundColor: colors.chip, borderColor: colors.border },
              isSelected && {
                backgroundColor: colors.primary,
                borderColor: colors.primary,
              },
            ]}
            onPress={() => onSelectCategory(category)}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityState={{ selected: isSelected }}
            accessibilityLabel={`Filter by ${category}`}
          >
            <Text
              style={[
                styles.chipText,
                { color: isSelected ? colors.white : colors.chipText },
              ]}
            >
              {category}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
});

const styles = StyleSheet.create({
  scrollContent: {
    paddingVertical: 10,
    paddingHorizontal: 4,
    gap: 10,
  },
  chip: {
    borderRadius: radius.pill,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 13,
    fontWeight: "700",
  },
});
