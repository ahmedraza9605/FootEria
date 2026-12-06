import { useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";

import { Button } from "@/components/Button";
import { FormField } from "@/components/FormField";
import { PRODUCT_CATEGORIES } from "@/services/productService";
import { Product, ProductWriteInput } from "@/types/product";
import { radius, useAppTheme } from "@/hooks/useAppTheme";

type ProductFormState = {
  title: string;
  description: string;
  price: string;
  category: string;
  imageUrl: string;
  sizes: string;
  stock: string;
  featured: boolean;
};

type ProductFormProps = {
  product: Product | null;
  saving: boolean;
  onCancel: () => void;
  onSave: (input: ProductWriteInput) => Promise<void>;
};

type ProductFormErrors = Partial<Record<keyof ProductFormState, string>>;

function getInitialForm(product: Product | null): ProductFormState {
  return {
    title: product?.title ?? "",
    description: product?.description ?? "",
    price: product ? String(product.price) : "",
    category: product?.category ?? "",
    imageUrl: product?.image.uri ?? "",
    sizes: product?.sizes.join(", ") ?? "",
    stock: product ? String(product.stock) : "0",
    featured: product?.featured ?? false,
  };
}

function isImageUrl(value: string): boolean {
  try {
    const url = new URL(value.trim());
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export function ProductForm({
  product,
  saving,
  onCancel,
  onSave,
}: ProductFormProps) {
  const { colors } = useAppTheme();
  const [form, setForm] = useState(() => getInitialForm(product));
  const [errors, setErrors] = useState<ProductFormErrors>({});
  const [saveError, setSaveError] = useState<string | null>(null);

  const updateForm = <K extends keyof ProductFormState>(
    key: K,
    value: ProductFormState[K],
  ) => {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const handleSave = async () => {
    const nextErrors: ProductFormErrors = {};
    const price = Number(form.price);
    const stock = Number(form.stock);
    const sizes = Array.from(
      new Set(form.sizes.split(",").map((size) => size.trim()).filter(Boolean)),
    );

    if (!form.title.trim()) nextErrors.title = "Product name is required.";
    if (!form.description.trim()) {
      nextErrors.description = "Product description is required.";
    }
    if (!Number.isFinite(price) || price <= 0) {
      nextErrors.price = "Enter a price greater than zero.";
    }
    if (!PRODUCT_CATEGORIES.some((category) => category === form.category)) {
      nextErrors.category = "Choose one of the listed categories.";
    }
    if (!isImageUrl(form.imageUrl)) {
      nextErrors.imageUrl = "Enter a valid HTTP or HTTPS image URL.";
    }
    if (sizes.length === 0) {
      nextErrors.sizes = "Enter at least one size, separated by commas.";
    }
    if (!/^\d+$/.test(form.stock) || !Number.isSafeInteger(stock)) {
      nextErrors.stock = "Stock must be a non-negative whole number.";
    }

    setErrors(nextErrors);
    setSaveError(null);
    if (Object.keys(nextErrors).length > 0) return;

    const input: ProductWriteInput = {
      title: form.title.trim(),
      description: form.description.trim(),
      price,
      category: form.category,
      image: { uri: form.imageUrl.trim() },
      sizes,
      stock,
      featured: form.featured,
    };

    try {
      await onSave(input);
    } catch (error: unknown) {
      setSaveError(
        error instanceof Error ? error.message : "Unable to save product.",
      );
    }
  };

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={[styles.heading, { color: colors.textPrimary }]}>
        {product ? "Edit Product" : "Add Product"}
      </Text>

      <FormField
        label="Product Name"
        placeholder="Product name"
        value={form.title}
        error={errors.title}
        onChangeText={(value) => updateForm("title", value)}
      />
      <FormField
        label="Product Description"
        placeholder="Describe the product"
        value={form.description}
        error={errors.description}
        multiline
        onChangeText={(value) => updateForm("description", value)}
      />
      <FormField
        label="Product Price (PKR)"
        placeholder="0.00"
        value={form.price}
        error={errors.price}
        keyboardType="decimal-pad"
        onChangeText={(value) => updateForm("price", value)}
      />

      <Text style={[styles.label, { color: colors.textSecondary }]}>
        Category
      </Text>
      <View style={styles.categoryList}>
        {PRODUCT_CATEGORIES.map((category) => {
          const selected = form.category === category;
          return (
            <Pressable
              key={category}
              onPress={() => updateForm("category", category)}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              style={[
                styles.categoryOption,
                {
                  backgroundColor: selected
                    ? colors.primaryMuted
                    : colors.surface,
                  borderColor: selected ? colors.primary : colors.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.categoryText,
                  { color: selected ? colors.primary : colors.textPrimary },
                ]}
              >
                {category}
              </Text>
            </Pressable>
          );
        })}
      </View>
      {errors.category ? (
        <Text style={[styles.error, { color: colors.error }]}>
          {errors.category}
        </Text>
      ) : null}

      <FormField
        label="Product Image URL"
        placeholder="https://example.com/image.jpg"
        value={form.imageUrl}
        error={errors.imageUrl}
        keyboardType="url"
        onChangeText={(value) => updateForm("imageUrl", value)}
      />
      <FormField
        label="Available Sizes"
        placeholder="e.g. 39, 40, 41"
        value={form.sizes}
        error={errors.sizes}
        onChangeText={(value) => updateForm("sizes", value)}
      />
      <FormField
        label="Available Stock"
        placeholder="0"
        value={form.stock}
        error={errors.stock}
        keyboardType="number-pad"
        onChangeText={(value) => updateForm("stock", value)}
      />

      <View
        style={[
          styles.featuredRow,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <Text style={[styles.featuredLabel, { color: colors.textPrimary }]}>
          Featured Product
        </Text>
        <Switch
          value={form.featured}
          onValueChange={(value) => updateForm("featured", value)}
          accessibilityLabel="Featured Product"
          trackColor={{ true: colors.primary }}
        />
      </View>

      {saveError ? (
        <Text style={[styles.error, styles.saveError, { color: colors.error }]}>
          {saveError}
        </Text>
      ) : null}

      <View style={styles.actions}>
        <Button
          label="Cancel"
          variant="outline"
          onPress={onCancel}
          disabled={saving}
          style={styles.actionButton}
        />
        <Button
          label={product ? "Save Changes" : "Add Product"}
          onPress={handleSave}
          loading={saving}
          style={styles.actionButton}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    maxHeight: "100%",
  },
  content: {
    padding: 20,
  },
  heading: {
    fontSize: 20,
    fontWeight: "800",
    marginBottom: 18,
  },
  label: {
    fontSize: 13,
    fontWeight: "700",
    marginBottom: 8,
  },
  categoryList: {
    gap: 8,
    marginBottom: 8,
  },
  categoryOption: {
    minHeight: 44,
    justifyContent: "center",
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  categoryText: {
    fontSize: 13,
    fontWeight: "700",
  },
  error: {
    fontSize: 12,
    marginTop: 4,
    marginBottom: 10,
  },
  featuredRow: {
    minHeight: 56,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    marginBottom: 14,
  },
  featuredLabel: {
    fontSize: 14,
    fontWeight: "700",
  },
  saveError: {
    marginTop: 0,
    fontSize: 13,
    lineHeight: 18,
  },
  actions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 8,
  },
  actionButton: {
    flex: 1,
  },
});
