import React, { useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  TextInput, Modal, KeyboardAvoidingView, Platform, ScrollView, Alert,
} from 'react-native';
import Toast from 'react-native-toast-message';
import { Colors, TextStyles, Spacing, BorderRadius, Shadow, Layout } from '../../theme';
import { AppHeader } from '../../components/common/AppHeader';
import { Button } from '../../components/common/Button';
import { LocationPickerModal } from '../../components/location/LocationPickerModal';
import { useLocationStore } from '../../store/locationStore';
import { Address } from '../../types';

const INITIAL_FORM = {
  label: 'Home', line1: '', line2: '', city: '', state: 'Tamil Nadu', pincode: '', landmark: '',
};

export default function AddressManagerScreen() {
  const {
    addresses, selectedAddress,
    addAddress, updateAddress, deleteAddress,
    setSelectedAddress, setDefaultAddress,
  } = useLocationStore();

  const [formModal,     setFormModal]     = useState(false);
  const [mapModal,      setMapModal]      = useState(false);
  const [form,          setForm]          = useState(INITIAL_FORM);
  const [editingId,     setEditingId]     = useState<string | null>(null);

  /* ── open form for new address ── */
  const openAdd = () => {
    setForm(INITIAL_FORM);
    setEditingId(null);
    setFormModal(true);
  };

  /* ── open form for edit ── */
  const openEdit = (addr: Address) => {
    setForm({
      label: addr.label, line1: addr.line1, line2: addr.line2 ?? '',
      city: addr.city, state: addr.state, pincode: addr.pincode,
      landmark: addr.landmark ?? '',
    });
    setEditingId(addr.id);
    setFormModal(true);
  };

  /* ── save address from form ── */
  const handleSave = () => {
    if (!form.line1 || !form.city || !form.pincode) {
      Toast.show({ type: 'error', text1: 'Fill in required fields', text2: 'Street, city and pincode are mandatory' });
      return;
    }
    if (editingId) {
      updateAddress(editingId, { ...form });
      Toast.show({ type: 'success', text1: 'Address updated ✅' });
    } else {
      addAddress({ ...form, id: `addr-${Date.now()}`, isDefault: addresses.length === 0 });
      Toast.show({ type: 'success', text1: 'Address added ✅' });
    }
    setFormModal(false);
  };

  const handleDelete = (id: string) => {
    Alert.alert('Delete Address', 'Remove this address?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteAddress(id) },
    ]);
  };

  const LABEL_OPTIONS = ['Home', 'Work', 'Other'];

  return (
    <View style={styles.root}>
      <AppHeader showBack title="Saved Addresses" showSearch={false} showCart={false} />

      <FlatList
        data={addresses}
        keyExtractor={(a) => a.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={styles.addBtns}>
            {/* Pick on map */}
            <TouchableOpacity onPress={() => setMapModal(true)} style={styles.mapPickBtn}>
              <Text style={styles.mapPickIcon}>🗺️</Text>
              <View>
                <Text style={styles.mapPickLabel}>Pick on Map</Text>
                <Text style={styles.mapPickSub}>Use GPS or search</Text>
              </View>
            </TouchableOpacity>
            {/* Enter manually */}
            <TouchableOpacity onPress={openAdd} style={styles.manualAddBtn}>
              <Text style={styles.manualAddText}>+ Enter Manually</Text>
            </TouchableOpacity>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyCard}>
            <Text style={styles.emptyEmoji}>📍</Text>
            <Text style={styles.emptyTitle}>No saved addresses</Text>
            <Text style={styles.emptySub}>Pick your location on the map or enter manually above</Text>
          </View>
        }
        renderItem={({ item: addr }) => (
          <View style={[styles.addrCard, addr.isDefault && styles.addrCardDefault]}>
            {/* Top row */}
            <View style={styles.addrTop}>
              <View style={styles.labelRow}>
                <View style={styles.labelTag}>
                  <Text style={styles.labelText}>{addr.label}</Text>
                </View>
                {addr.isDefault && (
                  <View style={styles.defaultTag}>
                    <Text style={styles.defaultText}>Default</Text>
                  </View>
                )}
              </View>
              <View style={styles.addrActions}>
                <TouchableOpacity onPress={() => openEdit(addr)} style={styles.actionBtn}>
                  <Text style={styles.actionBtnText}>Edit</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => handleDelete(addr.id)}
                  style={[styles.actionBtn, styles.deleteBtn]}
                >
                  <Text style={styles.deleteBtnText}>Delete</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Address lines */}
            <Text style={styles.addrLine}>{addr.line1}</Text>
            {addr.line2 ? <Text style={styles.addrLine}>{addr.line2}</Text> : null}
            <Text style={styles.addrLine}>
              {addr.city}{addr.pincode ? ` — ${addr.pincode}` : ''}, {addr.state}
            </Text>

            {/* Select / Set default */}
            <View style={styles.addrFooter}>
              <TouchableOpacity
                onPress={() => setSelectedAddress(addr)}
                style={[
                  styles.selectBtn,
                  selectedAddress?.id === addr.id && styles.selectBtnActive,
                ]}
              >
                <Text style={[
                  styles.selectBtnText,
                  selectedAddress?.id === addr.id && styles.selectBtnTextActive,
                ]}>
                  {selectedAddress?.id === addr.id ? '✓ Selected' : 'Deliver Here'}
                </Text>
              </TouchableOpacity>

              {!addr.isDefault && (
                <TouchableOpacity onPress={() => setDefaultAddress(addr.id)} style={styles.setDefaultBtn}>
                  <Text style={styles.setDefaultText}>Set Default</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        )}
      />

      {/* ── Map picker ── */}
      <LocationPickerModal
        visible={mapModal}
        onClose={() => setMapModal(false)}
      />

      {/* ── Manual form modal ── */}
      <Modal
        visible={formModal}
        animationType="slide"
        transparent
        onRequestClose={() => setFormModal(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.modal}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingId ? 'Edit Address' : 'Add New Address'}
              </Text>
              <TouchableOpacity onPress={() => setFormModal(false)}>
                <Text style={styles.modalClose}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              <Text style={styles.fieldLabel}>Address Type</Text>
              <View style={styles.labelOptions}>
                {LABEL_OPTIONS.map((l) => (
                  <TouchableOpacity
                    key={l}
                    onPress={() => setForm((f) => ({ ...f, label: l }))}
                    style={[styles.labelOption, form.label === l && styles.labelOptionActive]}
                  >
                    <Text style={[styles.labelOptionText, form.label === l && styles.labelOptionTextActive]}>
                      {l}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {[
                { key: 'line1',    label: 'House / Flat No., Street *', placeholder: 'e.g. 42, Green Park Layout' },
                { key: 'line2',    label: 'Area / Colony',              placeholder: 'e.g. Near Metro Station' },
                { key: 'landmark', label: 'Landmark',                   placeholder: 'e.g. Opp. Big Bazaar' },
                { key: 'city',     label: 'City *',                     placeholder: 'e.g. Chennai' },
                { key: 'state',    label: 'State',                      placeholder: 'e.g. Tamil Nadu' },
                { key: 'pincode',  label: 'Pincode *',                  placeholder: '6-digit pincode' },
              ].map(({ key, label, placeholder }) => (
                <View key={key} style={styles.formField}>
                  <Text style={styles.fieldLabel}>{label}</Text>
                  <TextInput
                    style={styles.fieldInput}
                    placeholder={placeholder}
                    placeholderTextColor={Colors.gray300}
                    value={(form as any)[key]}
                    onChangeText={(v) => setForm((f) => ({ ...f, [key]: v }))}
                    keyboardType={key === 'pincode' ? 'number-pad' : 'default'}
                    maxLength={key === 'pincode' ? 6 : undefined}
                  />
                </View>
              ))}

              <Button
                label={editingId ? 'Save Changes' : 'Add Address'}
                onPress={handleSave}
                fullWidth
                size="lg"
                style={{ marginTop: Spacing[4], marginBottom: Spacing[6] }}
              />
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.offWhite },
  list: { padding: Layout.screenPaddingH, paddingBottom: Spacing[12], gap: Spacing[4] },

  /* Add buttons */
  addBtns: { gap: Spacing[3] },
  mapPickBtn: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing[4],
    backgroundColor: Colors.primary, borderRadius: BorderRadius.xl,
    padding: Spacing[4], ...Shadow.md,
  },
  mapPickIcon: { fontSize: 28 },
  mapPickLabel: { fontFamily: 'CormorantGaramond_700Bold', fontSize: 14, color: Colors.white },
  mapPickSub: { fontFamily: 'Nunito_400Regular', fontSize: 11, color: 'rgba(255,255,255,0.75)', marginTop: 1 },
  manualAddBtn: {
    borderWidth: 1.5, borderColor: Colors.primary, borderStyle: 'dashed',
    borderRadius: BorderRadius.xl, padding: Spacing[3], alignItems: 'center',
    backgroundColor: Colors.primarySurface,
  },
  manualAddText: { ...TextStyles.label, color: Colors.primary },

  /* Empty state */
  emptyCard: { alignItems: 'center', paddingTop: Spacing[10], gap: Spacing[2] },
  emptyEmoji: { fontSize: 52 },
  emptyTitle: { ...TextStyles.h4, color: Colors.gray700 },
  emptySub: { ...TextStyles.body, color: Colors.gray400, textAlign: 'center', lineHeight: 20 },

  /* Address card */
  addrCard: {
    backgroundColor: Colors.white, borderRadius: BorderRadius.xl,
    padding: Spacing[4], gap: Spacing[2], ...Shadow.sm,
    borderWidth: 1, borderColor: Colors.border,
  },
  addrCardDefault: { borderWidth: 1.5, borderColor: Colors.primary },
  addrTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  labelRow: { flexDirection: 'row', gap: Spacing[2], alignItems: 'center' },
  labelTag: {
    backgroundColor: Colors.primarySurface, borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing[3], paddingVertical: Spacing[1],
  },
  labelText: { ...TextStyles.captionMedium, color: Colors.primary },
  defaultTag: {
    backgroundColor: Colors.accentLight, borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing[3], paddingVertical: Spacing[1],
  },
  defaultText: { ...TextStyles.caption, color: Colors.accent, fontFamily: 'Nunito_600SemiBold' },
  addrActions: { flexDirection: 'row', gap: Spacing[2] },
  actionBtn: {
    backgroundColor: Colors.gray100, borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing[3], paddingVertical: Spacing[1],
  },
  actionBtnText: { ...TextStyles.caption, color: Colors.gray700 },
  deleteBtn: { backgroundColor: Colors.errorLight },
  deleteBtnText: { ...TextStyles.caption, color: Colors.error },
  addrLine: { ...TextStyles.body, color: Colors.gray600 },
  addrFooter: { flexDirection: 'row', alignItems: 'center', gap: Spacing[3], marginTop: Spacing[1] },
  selectBtn: {
    backgroundColor: Colors.gray100, borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing[4], paddingVertical: Spacing[2],
  },
  selectBtnActive: { backgroundColor: Colors.primarySurface },
  selectBtnText: { ...TextStyles.label, color: Colors.gray600 },
  selectBtnTextActive: { color: Colors.primary },
  setDefaultBtn: {},
  setDefaultText: { ...TextStyles.label, color: Colors.gray400, textDecorationLine: 'underline' },

  /* Modal */
  modalOverlay: { flex: 1, backgroundColor: Colors.overlay, justifyContent: 'flex-end' },
  modal: {
    backgroundColor: Colors.white, borderTopLeftRadius: 24, borderTopRightRadius: 24,
    padding: Spacing[6], maxHeight: '90%',
  },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing[5] },
  modalTitle: { ...TextStyles.h3, color: Colors.gray800 },
  modalClose: { ...TextStyles.h3, color: Colors.gray400 },
  labelOptions: { flexDirection: 'row', gap: Spacing[3], marginBottom: Spacing[4] },
  labelOption: {
    borderWidth: 1.5, borderColor: Colors.gray200, borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing[4], paddingVertical: Spacing[2],
  },
  labelOptionActive: { borderColor: Colors.primary, backgroundColor: Colors.primarySurface },
  labelOptionText: { ...TextStyles.label, color: Colors.gray600 },
  labelOptionTextActive: { color: Colors.primary },
  formField: { marginBottom: Spacing[4] },
  fieldLabel: { ...TextStyles.label, color: Colors.gray700, marginBottom: Spacing[2] },
  fieldInput: {
    borderWidth: 1.5, borderColor: Colors.gray200, borderRadius: BorderRadius.lg,
    paddingHorizontal: Spacing[4], paddingVertical: Spacing[3],
    ...TextStyles.body, color: Colors.gray900, backgroundColor: Colors.gray50,
  },
});
