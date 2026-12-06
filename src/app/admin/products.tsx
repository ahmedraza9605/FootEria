import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppHeader } from "@/components/AppHeader";
import { Button } from "@/components/Button";
import { EmptyState } from "@/components/EmptyState";
import { ProductForm } from "@/components/admin/ProductForm";
import { radius, useAppTheme } from "@/hooks/useAppTheme";
import { useProductStore } from "@/store/productStore";
import { signOutAdmin } from "@/services/adminAuthService";
import { formatPkr } from "@/constants/currency";
import { Product, ProductWriteInput } from "@/types/product";

export default function AdminProductsScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const {
    products,
    loading,
    error,
    fetchProducts,
    createProduct,
    updateProduct,
    deleteProduct,
  } = useProductStore();
  const [formOpen, setFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deletingProduct, setDeletingProduct] = useState<Product | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const openNewProductForm = () => {
    setActionError(null);
    setEditingProduct(null);
    setFormOpen(true);
  };

  const openEditProductForm = (product: Product) => {
    setActionError(null);
    setEditingProduct(product);
    setFormOpen(true);
  };

  const handleSave = async (input: ProductWriteInput) => {
    setSaving(true);
    setActionError(null);
    setSuccessMessage(null);
    try {
      if (editingProduct) {
        await updateProduct({ ...editingProduct, ...input });
        setSuccessMessage(`Updated "${input.title}".`);
      } else {
        await createProduct(input);
        setSuccessMessage(`Added "${input.title}". The Home catalog is refreshed.`);
      }
      setFormOpen(false);
      setEditingProduct(null);
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Unable to save product.";
      setActionError(message);
      throw error;
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingProduct) return;

    setDeleting(true);
    setActionError(null);
    setSuccessMessage(null);
    try {
      const title = deletingProduct.title;
      await deleteProduct(deletingProduct.id);
      setDeletingProduct(null);
      setSuccessMessage(`Deleted "${title}".`);
    } catch (error: unknown) {
      setActionError(
        error instanceof Error ? error.message : "Unable to delete product.",
      );
    } finally {
      setDeleting(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOutAdmin();
      router.replace("/admin/login");
    } catch (error: unknown) {
      setActionError(
        error instanceof Error ? error.message : "Unable to sign out.",
      );
    }
  };

  const renderProduct = ({ item }: { item: Product }) => (
    <View
      style={[
        styles.productCard,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      <Image
        source={item.image}
        style={[styles.productImage, { backgroundColor: colors.chip }]}
        resizeMode="cover"
      />
      <View style={styles.productDetails}>
        <Text
          style={[styles.productTitle, { color: colors.textPrimary }]}
          numberOfLines={2}
        >
          {item.title}
        </Text>
        <Text style={[styles.meta, { color: colors.textSecondary }]}>
          {item.category}
        </Text>
        <Text style={[styles.price, { color: colors.primary }]}>
          {formatPkr(item.price)}
        </Text>
        <Text style={[styles.meta, { color: colors.textSecondary }]}>
          Sizes: {item.sizes.join(", ")} · Stock: {item.stock}
          {item.featured ? " · Featured" : ""}
        </Text>
      </View>
      <View style={styles.productActions}>
        <Pressable
          onPress={() => openEditProductForm(item)}
          accessibilityRole="button"
          accessibilityLabel={`Edit ${item.title}`}
          style={[styles.iconButton, { backgroundColor: colors.chip }]}
        >
          <Ionicons name="create-outline" size={20} color={colors.primary} />
        </Pressable>
        <Pressable
          onPress={() => {
            setActionError(null);
            setDeletingProduct(item);
          }}
          accessibilityRole="button"
          accessibilityLabel={`Delete ${item.title}`}
          style={[styles.iconButton, { backgroundColor: colors.errorMuted }]}
        >
          <Ionicons name="trash-outline" size={20} color={colors.error} />
        </Pressable>
      </View>
    </View>
  );

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
    >
      <AppHeader
        title="Admin Products"
        showBackButton
        onBackPress={() => router.back()}
        actions={[
          {
            icon: "log-out-outline",
            onPress: handleSignOut,
            accessibilityLabel: "Sign out",
          },
        ]}
      />

      <FlatList
        data={products}
        keyExtractor={(item) => item.id}
        renderItem={renderProduct}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={styles.listHeader}>
            <Text style={[styles.heading, { color: colors.textPrimary }]}>
              Store inventory
            </Text>
            <Button
              label="Add Product"
              onPress={openNewProductForm}
              fullWidth
            />
            {successMessage ? (
              <Text style={[styles.successMessage, { color: colors.success }]}>
                {successMessage}
              </Text>
            ) : null}
            {actionError ? (
              <Text style={[styles.errorMessage, { color: colors.error }]}>
                {actionError}
              </Text>
            ) : null}
            {error ? (
              <View style={styles.fetchError}>
                <Text style={[styles.errorMessage, { color: colors.error }]}>
                  {error}
                </Text>
                <Button label="Retry" onPress={fetchProducts} variant="outline" />
              </View>
            ) : null}
          </View>
        }
        ListEmptyComponent={
          loading ? (
            <View style={styles.emptyState}>
              <ActivityIndicator size="large" color={colors.primary} />
            </View>
          ) : error ? null : (
            <EmptyState
              icon="pricetag-outline"
              title="No products yet"
              message="Add your first real product to the Firestore catalog."
            />
          )
        }
      />

      <Modal
        visible={formOpen}
        animationType="slide"
        onRequestClose={() => {
          if (!saving) setFormOpen(false);
        }}
      >
        <SafeAreaView
          style={[styles.modalSafeArea, { backgroundColor: colors.background }]}
        >
          {formOpen ? (
            <ProductForm
              key={editingProduct?.id ?? "new-product"}
              product={editingProduct}
              saving={saving}
              onCancel={() => {
                if (!saving) setFormOpen(false);
              }}
              onSave={handleSave}
            />
          ) : null}
        </SafeAreaView>
      </Modal>

      <Modal
        visible={deletingProduct !== null}
        transparent
        animationType="fade"
        onRequestClose={() => {
          if (!deleting) setDeletingProduct(null);
        }}
      >
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.confirmCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.confirmTitle, { color: colors.textPrimary }]}>
              Delete product?
            </Text>
            <Text style={[styles.confirmText, { color: colors.textSecondary }]}>
              {deletingProduct
                ? `This will permanently delete "${deletingProduct.title}" from the catalog.`
                : ""}
            </Text>
            {actionError ? (
              <Text style={[styles.errorMessage, { color: colors.error }]}>
                {actionError}
              </Text>
            ) : null}
            <View style={styles.confirmActions}>
              <Button
                label="Cancel"
                variant="outline"
                disabled={deleting}
                onPress={() => setDeletingProduct(null)}
                style={styles.confirmButton}
              />
              <Button
                label="Delete"
                variant="danger"
                loading={deleting}
                onPress={handleDelete}
                style={styles.confirmButton}
              />
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  listContent: {
    padding: 16,
    paddingBottom: 32,
    flexGrow: 1,
  },
  listHeader: {
    marginBottom: 16,
    gap: 12,
  },
  heading: {
    fontSize: 22,
    fontWeight: "800",
  },
  productCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderWidth: 1,
    borderRadius: radius.lg,
    marginBottom: 12,
    gap: 12,
  },
  productImage: {
    width: 72,
    height: 80,
    borderRadius: radius.md,
  },
  productDetails: {
    flex: 1,
    gap: 4,
  },
  productTitle: {
    fontSize: 14,
    fontWeight: "800",
  },
  meta: {
    fontSize: 12,
    lineHeight: 17,
  },
  price: {
    fontSize: 14,
    fontWeight: "800",
  },
  productActions: {
    gap: 8,
  },
  iconButton: {
    width: 38,
    height: 38,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  successMessage: {
    fontSize: 13,
    fontWeight: "700",
  },
  errorMessage: {
    fontSize: 13,
    lineHeight: 18,
  },
  fetchError: {
    gap: 8,
  },
  emptyState: {
    paddingVertical: 32,
    alignItems: "center",
  },
  modalSafeArea: {
    flex: 1,
  },
  modalOverlay: {
    flex: 1,
    padding: 20,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.45)",
  },
  confirmCard: {
    width: "100%",
    maxWidth: 440,
    padding: 20,
    borderWidth: 1,
    borderRadius: radius.lg,
    gap: 12,
  },
  confirmTitle: {
    fontSize: 18,
    fontWeight: "800",
  },
  confirmText: {
    fontSize: 14,
    lineHeight: 20,
  },
  confirmActions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 4,
  },
  confirmButton: {
    flex: 1,
  },
});
