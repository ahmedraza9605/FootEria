import {
  Tabs,
  TabList,
  TabTrigger,
  TabSlot,
  TabTriggerSlotProps,
  TabListProps,
} from 'expo-router/ui';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, View, StyleSheet, Text } from 'react-native';

import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useAppTheme } from '@/hooks/useAppTheme';

export default function AppTabs() {
  return (
    <Tabs>
      <TabSlot style={{ height: '100%' }} />
      <TabList asChild>
        <CustomTabList>
          <TabTrigger name="home" href="/" asChild>
            <TabButton icon="home-outline">Home</TabButton>
          </TabTrigger>
          <TabTrigger name="categories" href="/categories" asChild>
            <TabButton icon="grid-outline">Categories</TabButton>
          </TabTrigger>
          <TabTrigger name="wishlist" href="/favorites" asChild>
            <TabButton icon="heart-outline">Wishlist</TabButton>
          </TabTrigger>
          <TabTrigger name="cart" href="/cart" asChild>
            <TabButton icon="cart-outline">Cart</TabButton>
          </TabTrigger>
          <TabTrigger name="account" href="/account" asChild>
            <TabButton icon="person-outline">Account</TabButton>
          </TabTrigger>
        </CustomTabList>
      </TabList>
    </Tabs>
  );
}

export function TabButton({
  children,
  icon,
  isFocused,
  ...props
}: TabTriggerSlotProps & {
  icon: React.ComponentProps<typeof Ionicons>['name'];
}) {
  const { colors } = useAppTheme("customer");

  return (
    <Pressable
      {...props}
      style={({ pressed }) => [styles.tabButton, pressed && styles.pressed]}
    >
      <Ionicons
        name={icon}
        size={19}
        color={isFocused ? colors.primary : colors.textSecondary}
      />
      <Text
        numberOfLines={1}
        style={[
          styles.tabLabel,
          { color: isFocused ? colors.primary : colors.textSecondary },
        ]}
      >
        {children}
      </Text>
    </Pressable>
  );
}

export function CustomTabList(props: TabListProps) {
  const { colors } = useAppTheme("customer");

  return (
    <View
      {...props}
      style={[
        styles.tabListContainer,
        { backgroundColor: colors.surface, borderTopColor: colors.border },
      ]}
    >
      <View
        style={[
          styles.innerContainer,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
          },
        ]}
      >
        {props.children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  tabListContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    pointerEvents: 'box-none',
    paddingHorizontal: Spacing.two,
    paddingTop: 6,
    paddingBottom: 6,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    backgroundColor: '#FFFEFC',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#E8E0D6',
  },
  innerContainer: {
    width: '100%',
    paddingVertical: 0,
    paddingHorizontal: 0,
    borderRadius: 0,
    flexDirection: 'row',
    alignItems: 'center',
    maxWidth: MaxContentWidth,
    borderWidth: 0,
  },
  pressed: {
    opacity: 0.7,
  },
  tabButton: {
    flex: 1,
    minWidth: 0,
    minHeight: 52,
    paddingHorizontal: 2,
    paddingVertical: 5,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 0.1,
  },
});
