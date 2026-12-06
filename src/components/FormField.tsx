import { memo, useState } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import type { ReactNode, Ref } from "react";

import {
  AppAppearance,
  customerRadius,
  radius,
  useAppTheme,
} from "@/hooks/useAppTheme";

type FormFieldProps = {
  label: string;
  value: string;
  placeholder: string;
  error?: string;
  multiline?: boolean;
  keyboardType?: TextInputProps["keyboardType"];
  autoCapitalize?: TextInputProps["autoCapitalize"];
  autoComplete?: TextInputProps["autoComplete"];
  textContentType?: TextInputProps["textContentType"];
  secureTextEntry?: boolean;
  leadingIcon?: ReactNode;
  inputRef?: Ref<TextInput>;
  returnKeyType?: TextInputProps["returnKeyType"];
  onSubmitEditing?: TextInputProps["onSubmitEditing"];
  onChangeText: (text: string) => void;
  appearance?: AppAppearance;
};

export const FormField = memo(function FormField({
  label,
  value,
  placeholder,
  error,
  multiline = false,
  keyboardType,
  autoCapitalize,
  autoComplete,
  textContentType,
  secureTextEntry = false,
  leadingIcon,
  inputRef,
  returnKeyType,
  onSubmitEditing,
  onChangeText,
  appearance = "standard",
}: FormFieldProps) {
  const { colors } = useAppTheme(appearance);
  const [showSecureText, setShowSecureText] = useState(false);
  const decorated = Boolean(leadingIcon || secureTextEntry);

  const input = (
    <TextInput
      ref={inputRef}
      value={value}
      placeholder={placeholder}
      placeholderTextColor={colors.textSecondary}
      onChangeText={onChangeText}
      multiline={multiline}
      keyboardType={keyboardType}
      autoCapitalize={autoCapitalize}
      autoComplete={autoComplete}
      textContentType={textContentType}
      secureTextEntry={secureTextEntry && !showSecureText}
      returnKeyType={returnKeyType}
      onSubmitEditing={onSubmitEditing}
      numberOfLines={multiline ? 4 : 1}
      style={[
        styles.input,
        {
          backgroundColor: decorated ? "transparent" : colors.surface,
          borderColor: error ? colors.error : colors.border,
          color: colors.textPrimary,
          borderWidth: decorated ? 0 : appearance === "customer" ? 1 : 1.5,
          borderRadius: appearance === "customer" ? customerRadius.sm : radius.md,
        },
        decorated && styles.decoratedInput,
        multiline && styles.textArea,
        secureTextEntry && !decorated && styles.secureInput,
      ]}
      accessibilityLabel={label}
    />
  );

  return (
    <View style={styles.container}>
      <Text style={[styles.label, { color: colors.textSecondary }]}>{label}</Text>
      {decorated ? (
        <View
          style={[
            styles.decoratedContainer,
            {
              backgroundColor: colors.surface,
              borderColor: error ? colors.error : colors.border,
            },
            multiline && styles.decoratedMultiline,
          ]}
        >
          {leadingIcon ? (
            <View style={styles.leadingIcon}>{leadingIcon}</View>
          ) : null}
          {input}
          {secureTextEntry ? (
            <Pressable
              onPress={() => setShowSecureText((visible) => !visible)}
              style={styles.visibilityButton}
              accessibilityRole="button"
              accessibilityLabel={showSecureText ? "Hide password" : "Show password"}
              hitSlop={8}
            >
              <Feather
                name={showSecureText ? "eye-off" : "eye"}
                size={18}
                color={colors.textSecondary}
              />
            </Pressable>
          ) : null}
        </View>
      ) : (
        input
      )}
      {error ? (
        <Text style={[styles.errorText, { color: colors.error }]}>{error}</Text>
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    marginBottom: 14,
  },
  label: {
    fontSize: 13,
    fontWeight: "700",
    marginBottom: 8,
  },
  input: {
    borderWidth: 1.5,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
  },
  decoratedContainer: {
    minHeight: 54,
    borderWidth: 1,
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 15,
  },
  decoratedMultiline: {
    alignItems: "flex-start",
  },
  decoratedInput: {
    flex: 1,
    minHeight: 52,
    paddingHorizontal: 0,
    paddingVertical: 13,
  },
  leadingIcon: {
    marginRight: 12,
  },
  visibilityButton: {
    marginLeft: 10,
    justifyContent: "center",
    alignItems: "center",
    minWidth: 26,
    minHeight: 40,
  },
  secureInput: {
    paddingRight: 58,
  },
  textArea: {
    minHeight: 96,
    textAlignVertical: "top",
  },
  errorText: {
    fontSize: 12,
    marginTop: 6,
  },
});
