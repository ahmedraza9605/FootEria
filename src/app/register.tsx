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
import { auth } from "@/services/firebase";
import {
  CustomerProfileSaveError,
  customerAuthErrorMessage,
  isValidMobileNumber,
  registerCustomer,
  saveCustomerProfile,
  validateCustomerPassword,
} from "@/services/customerAuthService";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type FormErrors = {
  fullName?: string;
  email?: string;
  mobileNumber?: string;
  password?: string;
  confirmPassword?: string;
  terms?: string;
};

type FormMessage = {
  text: string;
  success: boolean;
};

export default function RegisterScreen() {
  const router = useRouter();
  const { colors } = useAppTheme("customer");
  const fullNameRef = useRef<TextInput>(null);
  const emailRef = useRef<TextInput>(null);
  const mobileRef = useRef<TextInput>(null);
  const passwordRef = useRef<TextInput>(null);
  const confirmPasswordRef = useRef<TextInput>(null);
  const submissionInProgress = useRef(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [message, setMessage] = useState<FormMessage | null>(null);
  const [profilePending, setProfilePending] = useState(false);
  const [loading, setLoading] = useState(false);
  const [redirecting, setRedirecting] = useState(false);

  const validateFields = (): boolean => {
    const nextErrors: FormErrors = {};
    if (!fullName.trim()) {
      nextErrors.fullName = "Full name is required.";
    } else if (fullName.trim().length < 2) {
      nextErrors.fullName = "Enter your full name.";
    }
    if (!email.trim()) {
      nextErrors.email = "Email address is required.";
    } else if (!EMAIL_PATTERN.test(email.trim())) {
      nextErrors.email = "Enter a valid email address.";
    }
    if (!mobileNumber.trim()) {
      nextErrors.mobileNumber = "Mobile number is required.";
    } else if (!isValidMobileNumber(mobileNumber)) {
      nextErrors.mobileNumber =
        "Enter a valid mobile number with 7 to 15 digits.";
    }
    if (!profilePending) {
      if (!password) {
        nextErrors.password = "Password is required.";
      }
      if (!confirmPassword) {
        nextErrors.confirmPassword = "Please confirm your password.";
      } else if (password !== confirmPassword) {
        nextErrors.confirmPassword = "Passwords do not match.";
      }
      if (!acceptedTerms) {
        nextErrors.terms = "Please accept the Terms & Conditions to continue.";
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleCreateAccount = async () => {
    if (submissionInProgress.current || redirecting) {
      return;
    }
    setMessage(null);
    if (!validateFields()) {
      return;
    }

    submissionInProgress.current = true;
    setLoading(true);
    try {
      if (profilePending) {
        const user = auth.currentUser;
        if (!user) {
          setProfilePending(false);
          throw new Error(
            "Your account session ended. Sign in to continue or create the account again.",
          );
        }
        await saveCustomerProfile(user, { fullName, email, mobileNumber });
      } else {
        await validateCustomerPassword(password);
        await registerCustomer({
          fullName,
          email,
          mobileNumber,
          password,
        });
      }
      setMessage({
        text: "Your FootEria account is ready. Taking you to your account...",
        success: true,
      });
      setRedirecting(true);
      setTimeout(() => router.replace("/(tabs)/account"), 900);
    } catch (error: unknown) {
      if (error instanceof CustomerProfileSaveError) {
        setProfilePending(true);
      }
      setMessage({ text: customerAuthErrorMessage(error), success: false });
    } finally {
      submissionInProgress.current = false;
      setLoading(false);
    }
  };

  const updateField = (field: keyof FormErrors, value: string) => {
    setMessage(null);
    setErrors((current) => ({ ...current, [field]: undefined }));
    switch (field) {
      case "fullName":
        setFullName(value);
        break;
      case "email":
        setEmail(value);
        break;
      case "mobileNumber":
        setMobileNumber(value);
        break;
      case "password":
        setPassword(value);
        break;
      case "confirmPassword":
        setConfirmPassword(value);
        break;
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
            Create Your Account
          </Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Join FootEria and discover your style.
          </Text>

          {profilePending ? (
            <Text style={[styles.notice, { color: colors.textSecondary }]}>
              Your sign-in account was created, but the profile save did not
              complete. Retry the profile save below; your password is not
              stored.
            </Text>
          ) : null}

          <FormField
            appearance="customer"
            label="Full Name"
            value={fullName}
            placeholder="Your full name"
            leadingIcon={<Feather name="user" size={18} color={colors.textSecondary} />}
            inputRef={fullNameRef}
            returnKeyType="next"
            onSubmitEditing={() => emailRef.current?.focus()}
            autoComplete="name"
            textContentType="name"
            error={errors.fullName}
            onChangeText={(value) => updateField("fullName", value)}
          />
          <FormField
            appearance="customer"
            label="Email Address"
            value={email}
            placeholder="you@example.com"
            leadingIcon={<Feather name="mail" size={18} color={colors.textSecondary} />}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            textContentType="emailAddress"
            inputRef={emailRef}
            returnKeyType="next"
            onSubmitEditing={() => mobileRef.current?.focus()}
            error={errors.email}
            onChangeText={(value) => updateField("email", value)}
          />
          <FormField
            appearance="customer"
            label="WhatsApp / Mobile Number"
            value={mobileNumber}
            placeholder="+92 300 1234567"
            leadingIcon={<Feather name="phone" size={18} color={colors.textSecondary} />}
            inputRef={mobileRef}
            returnKeyType="next"
            onSubmitEditing={() => passwordRef.current?.focus()}
            keyboardType="phone-pad"
            autoComplete="tel"
            textContentType="telephoneNumber"
            error={errors.mobileNumber}
            onChangeText={(value) => updateField("mobileNumber", value)}
          />
          {!profilePending ? (
            <>
              <FormField
                appearance="customer"
                label="Password"
                value={password}
                placeholder="Create a password"
                leadingIcon={<Feather name="lock" size={18} color={colors.textSecondary} />}
                inputRef={passwordRef}
                returnKeyType="next"
                onSubmitEditing={() => confirmPasswordRef.current?.focus()}
                autoCapitalize="none"
                autoComplete="new-password"
                textContentType="newPassword"
                secureTextEntry
                error={errors.password}
                onChangeText={(value) => updateField("password", value)}
              />
              <FormField
                appearance="customer"
                label="Confirm Password"
                value={confirmPassword}
                placeholder="Re-enter your password"
                leadingIcon={<Feather name="shield" size={18} color={colors.textSecondary} />}
                inputRef={confirmPasswordRef}
                returnKeyType="done"
                onSubmitEditing={handleCreateAccount}
                autoCapitalize="none"
                autoComplete="new-password"
                textContentType="newPassword"
                secureTextEntry
                error={errors.confirmPassword}
                onChangeText={(value) =>
                  updateField("confirmPassword", value)
                }
              />
            </>
          ) : null}

          {!profilePending ? (
            <View style={styles.termsSection}>
              <Pressable
                onPress={() => {
                  setAcceptedTerms((accepted) => !accepted);
                  setErrors((current) => ({ ...current, terms: undefined }));
                  setMessage(null);
                }}
                style={styles.termsRow}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: acceptedTerms }}
                accessibilityLabel="Accept Terms and Conditions"
              >
                <View
                  style={[
                    styles.checkbox,
                    {
                      backgroundColor: acceptedTerms
                        ? colors.primary
                        : colors.surface,
                      borderColor: errors.terms ? colors.error : colors.border,
                    },
                  ]}
                >
                  {acceptedTerms ? (
                    <Feather name="check" size={14} color={colors.white} />
                  ) : null}
                </View>
                <Text style={[styles.termsText, { color: colors.textSecondary }]}>
                  I agree to the{" "}
                  <Text style={{ color: colors.textPrimary, fontWeight: "700" }}>
                    Terms &amp; Conditions
                  </Text>
                </Text>
              </Pressable>
              {errors.terms ? (
                <Text style={[styles.fieldError, { color: colors.error }]}>
                  {errors.terms}
                </Text>
              ) : null}
            </View>
          ) : null}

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
            label={
              redirecting
                ? "Account Created"
                : profilePending
                  ? "Retry Profile Save"
                  : "Create Account"
            }
            onPress={handleCreateAccount}
            fullWidth
            loading={loading}
            disabled={redirecting}
            appearance="customer"
          />

          {!profilePending ? (
            <View style={styles.footer}>
              <Text style={[styles.footerText, { color: colors.textSecondary }]}>
                Already have an account?
              </Text>
              <Pressable
                onPress={() => router.push("/sign-in")}
                accessibilityRole="link"
              >
                <Text style={[styles.link, { color: colors.primary }]}>
                  Sign In
                </Text>
              </Pressable>
            </View>
          ) : null}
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
    maxWidth: 520,
    alignSelf: "center",
    paddingHorizontal: 30,
    paddingVertical: 32,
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
    fontSize: 29,
    lineHeight: 36,
    fontFamily: "serif",
    fontWeight: "600",
    textAlign: "center",
    marginBottom: 7,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: "center",
    marginBottom: 26,
  },
  notice: {
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 16,
  },
  message: {
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 18,
  },
  termsSection: {
    marginTop: 1,
    marginBottom: 18,
  },
  termsRow: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 30,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderWidth: 1,
    borderRadius: 6,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  termsText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 19,
  },
  fieldError: {
    fontSize: 12,
    marginTop: 6,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
    marginTop: 22,
  },
  footerText: {
    fontSize: 13,
  },
  link: {
    fontSize: 13,
    fontWeight: "800",
  },
});
