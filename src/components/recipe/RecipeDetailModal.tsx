import { useThemedStyles } from '../../context/ThemeContext';
import { ThemeColors } from '../../types/theme';
import React from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { Recipe } from '../../types/recipe';
import { RecipeMatchResult } from '../../utils/recipeMatching';

interface Props {
  visible: boolean;
  recipe: Recipe | null;
  match: RecipeMatchResult | null;
  onAddMissingToShopping: (recipe: Recipe) => void;
  onClose: () => void;
}

export default function RecipeDetailModal({
  visible,
  recipe,
  match,
  onAddMissingToShopping,
  onClose,
}: Props) {
  const styles = useThemedStyles(createStyles);
  if (!recipe || !match) return null;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
      testID="recipe-detail-modal"
    >
      <View style={styles.overlay}>
        <View style={styles.sheetWrap}>
          <ScrollView
            testID="recipe-detail-sheet"
            style={styles.sheet}
            contentContainerStyle={styles.sheetContent}
          >
            <Text style={styles.title}>{recipe.name}</Text>

            <Text style={styles.fieldLabel}>材料と在庫状況</Text>
            {match.statuses.map((status, index) => (
              <View style={styles.ingredientRow} key={index} testID={`ingredient-status-${index}`}>
                <Text style={[styles.statusIcon, status.inStock ? styles.inStock : styles.missing]}>
                  {status.inStock ? '✓' : '✕'}
                </Text>
                <Text style={styles.ingredientName}>{status.name}</Text>
                {status.quantity ? (
                  <Text style={styles.ingredientQty}>{status.quantity}</Text>
                ) : null}
                <Text style={[styles.statusLabel, status.inStock ? styles.inStock : styles.missing]}>
                  {status.inStock ? '在庫あり' : '在庫なし'}
                </Text>
              </View>
            ))}

            {recipe.memo ? (
              <>
                <Text style={styles.fieldLabel}>メモ</Text>
                <Text style={styles.memo} testID="recipe-detail-memo">{recipe.memo}</Text>
              </>
            ) : null}

            <TouchableOpacity
              testID="btn-add-missing-to-shopping"
              style={[styles.btnAddMissing, match.missingCount === 0 && styles.btnDisabled]}
              onPress={() => onAddMissingToShopping(recipe)}
              disabled={match.missingCount === 0}
            >
              <Text style={[styles.btnAddMissingText, match.missingCount === 0 && styles.disabledText]}>
                {match.missingCount === 0
                  ? '不足している材料はありません'
                  : `不足${match.missingCount}品を買い物リストに追加`}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity testID="recipe-detail-close" style={styles.btnClose} onPress={onClose}>
              <Text style={styles.btnCloseText}>閉じる</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const createStyles = (colors: ThemeColors) => StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: colors.scrim,
    justifyContent: 'flex-end',
  },
  sheetWrap: {
    maxHeight: '85%',
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  sheetContent: {
    padding: 24,
    paddingBottom: 40,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 8,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textMuted,
    marginBottom: 8,
    marginTop: 16,
  },
  ingredientRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSubtle,
  },
  statusIcon: {
    fontSize: 14,
    fontWeight: '700',
    width: 20,
    textAlign: 'center',
  },
  ingredientName: {
    fontSize: 15,
    color: colors.textPrimary,
    fontWeight: '600',
    flex: 1,
  },
  ingredientQty: {
    fontSize: 13,
    color: colors.textMuted,
  },
  statusLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  inStock: {
    color: colors.accentText,
  },
  missing: {
    color: colors.dangerText,
  },
  memo: {
    fontSize: 14,
    color: colors.textPrimary,
    lineHeight: 20,
    backgroundColor: colors.background,
    borderRadius: 10,
    padding: 12,
  },
  btnAddMissing: {
    marginTop: 24,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: colors.accent,
    alignItems: 'center',
  },
  btnDisabled: {
    backgroundColor: colors.disabledSurface,
  },
  disabledText: {
    color: colors.textOnDisabled,
  },
  btnAddMissingText: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textOnAccent,
  },
  btnClose: {
    marginTop: 12,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.borderInput,
    alignItems: 'center',
  },
  btnCloseText: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.textMuted,
  },
});
