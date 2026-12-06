import { useRouter } from "expo-router";
import { useRef, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import type { TextInput } from "react-native";

import { Button } from "@/components/Button";
import { BrandWordmark } from "@/components/BrandWordmark";
import { FormField } from "@/components/FormField";
import { useAppTheme } from "@/hooks/useAppTheme";
import {
  customerAuthErrorMessage,
  requestPasswordReset,
  signInCustomer,
} from "@/services/customerAuthService";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type FormMessage = {
  text: string;
  success: boolean;
};

export default function SignInScreen() {
  const router = useRouter();
  const { colors } = useAppTheme("customer");
  const emailRef = useRef<TextInput>(null);
  const passwordRef = useRef<TextInput>(null);
  const submissionInProgress = useRef(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailError, setEmailError] = useState<string | undefined>();
  const [passwordError, setPasswordError] = useState<string | undefined>();
  const [message, setMessage] = useState<FormMessage | null>(null);
  const [loading, setLoading] = useState(false);
  const [redirecting, setRedirecting] = useState(false);

  const handleSignIn = async () => {
    if (submissionInProgress.current || redirecting) {
      return;
    }
    const trimmedEmail = email.trim();
    const nextEmailError = !trimmedEmail
      ? "Email address is required."
      : !EMAIL_PATTERN.test(trimmedEmail)
        ? "Enter a valid email address."
        : undefined;
    const nextPasswordError = password ? undefined : "Password is required.";
    setEmailError(nextEmailError);
    setPasswordError(nextPasswordError);
    setMessage(null);

    if (nextEmailError || nextPasswordError) {
      return;
    }

    submissionInProgress.current = true;
    setLoading(true);
    try {
      await signInCustomer(trimmedEmail, password);
      setMessage({
        text: "You’re signed in. Taking you to your account...",
        success: true,
      });
      setRedirecting(true);
      setTimeout(() => router.replace("/(tabs)/account"), 900);
    } catch (error: unknown) {
      setMessage({ text: customerAuthErrorMessage(error), success: false });
    } finally {
      submissionInProgress.current = false;
      setLoading(false);
    }
  };

  const handlePasswordReset = async () => {
    if (submissionInProgress.current || redirecting) {
      return;
    }
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !EMAIL_PATTERN.test(trimmedEmail)) {
      setEmailError("Enter a valid email address to reset your password.");
      return;
    }

    setEmailError(undefined);
    setMessage(null);
    submissionInProgress.current = true;
    setLoading(true);
    try {
      await requestPasswordReset(trimmedEmail);
      setMessage({
        text: "If an account exists for this email, a password reset link has been sent.",
        success: true,
      });
    } catch (error: unknown) {
      setMessage({ text: customerAuthErrorMessage(error), success: false });
    } finally {
      submissionInProgress.current = false;
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              shadowColor: colors.shadow,
            },
          ]}
        >
          <View style={styles.brand}>
            <BrandWordmark size="large" />
            <View style={[styles.brandRule, { backgroundColor: colors.secondary }]} />
          </View>
          <Text style={[styles.title, { color: colors.textPrimary }]}>
            Welcome Back
          </Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Sign in to continue shopping.
          </Text>

          <FormField
            appearance="customer"
            label="Email Address"
            value={email}
            placeholder="you@example.com"
            leadingIcon={<Feather name="mail" size={18} color={colors.textSecondary} />}
            inputRef={emailRef}
            returnKeyType="next"
            onSubmitEditing={() => passwordRef.current?.focus()}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            textContentType="emailAddress"
            error={emailError}
            onChangeText={(value) => {
              setEmail(value);
              setEmailError(undefined);
              setMessage(null);
            }}
          />
          <FormField
            appearance="customer"
            label="Password"
            value={password}
            placeholder="Enter your password"
            leadingIcon={<Feather name="lock" size={18} color={colors.textSecondary} />}
            inputRef={passwordRef}
            returnKeyType="done"
            onSubmitEditing={handleSignIn}
            autoCapitalize="none"
            autoComplete="current-password"
            textContentType="password"
            secureTextEntry
            error={passwordError}
            onChangeText={(value) => {
              setPassword(value);
              setPasswordError(undefined);
              setMessage(null);
            }}
          />

          <Pressable
            onPress={handlePasswordReset}
            disabled={loading || redirecting}
            accessibilityRole="button"
          >
            <Text style={[styles.forgotPassword, { color: colors.primary }]}>
              Forgot Password?
            </Text>
          </Pressable>

          {message ? (
            <Text
              style={[
                styles.message,
                { color: message.success ? colors.success : colors.error },
              ]}
              accessibilityRole={message.success ? "text" : "alert"}
            >
              {message.text}
            </Text>
          ) : null}

          <Button
            label={redirecting ? "Signed In" : "Sign In"}
            onPress={handleSignIn}
            fullWidth
            loading={loading}
            disabled={redirecting}
            appearance="customer"
          />

          <View style={styles.footer}>
            <Text style={[styles.footerText, { color: colors.textSecondary }]}>
              New to FootEria?
            </Text>
            <Pressable
              onPress={() => router.push("/register")}
              accessibilityRole="link"
            >
              <Text style={[styles.link, { color: colors.primary }]}>
                Create Account
              </Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 22,
    paddingVertical: 28,
  },
  card: {
    width: "100%",
    maxWidth: 480,
    alignSelf: "center",
    paddingHorizontal: 30,
    paddingVertical: 36,
    borderWidth: 1,
    borderRadius: 24,
    shadowOpacity: 0.8,
    shadowRadius: 28,
    shadowOffset: { width: 0, height: 12 },
    elevation: 3,
  },
  brand: {
    alignItems: "center",
    marginBottom: 24,
  },
  brandRule: {
    width: 38,
    height: 2,
    marginTop: 12,
    borderRadius: 2,
  },
  title: {
    fontSize: 31,
    lineHeight: 38,
    fontFamily: "serif",
    fontWeight: "600",
    textAlign: "center",
    marginBottom: 7,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: "center",
    marginBottom: 28,
  },
  forgotPassword: {
    alignSelf: "flex-end",
    fontSize: 13,
    fontWeight: "700",
    marginTop: -2,
    marginBottom: 20,
  },
  message: {
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 16,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
    marginTop: 24,
  },
  footerText: {
    fontSize: 13,
  },
  link: {
    fontSize: 13,
    fontWeight: "800",
  },
});
