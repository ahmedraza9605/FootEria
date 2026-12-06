import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import {
  Image,
  ImageResizeMode,
  ImageSourcePropType,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from "react-native";

import { useAppTheme } from "@/hooks/useAppTheme";
import { getCustomerPhotoFallback } from "@/constants/customerPhotography";

type FashionImageProps = {
  source: { uri: string };
  style: StyleProp<ViewStyle>;
  fallbackSource?: ImageSourcePropType;
  resizeMode?: ImageResizeMode;
  fallbackIcon?: React.ComponentProps<typeof Ionicons>["name"];
  fallbackLabel?: string;
  children?: React.ReactNode;
};

export function FashionImage({
  source,
  style,
  fallbackSource,
  resizeMode = "cover",
  fallbackIcon = "image-outline",
  fallbackLabel = "FootEria",
  children,
}: FashionImageProps) {
  const { colors } = useAppTheme("customer");
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const localFallback = getCustomerPhotoFallback(source) ?? fallbackSource;

  useEffect(() => {
    setImageLoaded(false);
    setImageFailed(false);
  }, [source]);

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.primaryMuted },
        style,
      ]}
    >
      {!imageLoaded || imageFailed ? (
        localFallback ? (
          <Image
            source={localFallback}
            style={StyleSheet.absoluteFill}
            resizeMode={resizeMode}
          />
        ) : (
          <View
            style={[
              styles.fallback,
              { backgroundColor: colors.primaryMuted },
            ]}
          >
            <Ionicons name={fallbackIcon} size={36} color={colors.primaryMutedText} />
            <Text style={[styles.fallbackLabel, { color: colors.primaryMutedText }]}>
              {fallbackLabel}
            </Text>
          </View>
        )
      ) : null}
      {!imageFailed ? (
        <Image
          source={source}
          style={[
            StyleSheet.absoluteFill,
            { opacity: imageLoaded ? 1 : 0 },
          ]}
          resizeMode={resizeMode}
          onLoad={() => setImageLoaded(true)}
          onError={() => setImageFailed(true)}
        />
      ) : null}
      {children ? (
        <View style={StyleSheet.absoluteFill}>
          {children}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "relative",
    overflow: "hidden",
  },
  fallback: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  fallbackLabel: {
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1.6,
  },
});
