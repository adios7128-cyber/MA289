import React from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  ScrollView,
  StyleSheet,
  Alert,
} from 'react-native';
import { Palette } from '../theme';
import { Service } from '../types';
import { DEFAULT_SERVICES } from '../services';

type Props = {
  visible: boolean;
  palette: Palette;
  services: Service[];
  activeId: string | null;
  onClose: () => void;
  onSelect: (id: string) => void;
  onRemove: (id: string) => void;
  onAdd: () => void;
};

/** Slide-in list of services. */
export default function Drawer({
  visible,
  palette,
  services,
  activeId,
  onClose,
  onSelect,
  onRemove,
  onAdd,
}: Props) {
  const confirmRemove = (svc: Service) => {
    const isDefault = DEFAULT_SERVICES.some((d) => d.id === svc.id);
    Alert.alert(
      `${isDefault ? 'Hide' : 'Remove'} ${svc.name}?`,
      `This removes "${svc.name}" from your sidebar.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: isDefault ? 'Hide' : 'Remove', style: 'destructive', onPress: () => onRemove(svc.id) },
      ]
    );
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={[styles.backdrop, { backgroundColor: palette.overlay }]} />
      </TouchableWithoutFeedback>

      <View style={[styles.panel, { backgroundColor: palette.surface, borderRightColor: palette.border }]}>
        <View style={styles.brand}>
          <View style={[styles.brandLogo, { backgroundColor: palette.accent }]}>
            <Text style={styles.brandLogoText}>S</Text>
          </View>
          <Text style={[styles.brandName, { color: palette.text }]}>Socialite</Text>
        </View>

        <ScrollView style={styles.list}>
          {services.map((svc) => {
            const active = svc.id === activeId;
            return (
              <TouchableOpacity
                key={svc.id}
                style={[styles.row, active && { backgroundColor: palette.surface2 }]}
                onPress={() => onSelect(svc.id)}
                onLongPress={() => confirmRemove(svc)}
              >
                <View style={[styles.avatar, { backgroundColor: svc.color }]}>
                  <Text style={styles.avatarText}>{svc.name.charAt(0).toUpperCase()}</Text>
                </View>
                <Text style={[styles.rowLabel, { color: palette.text }]} numberOfLines={1}>
                  {svc.name}
                </Text>
                {active ? <View style={[styles.dot, { backgroundColor: palette.accent }]} /> : null}
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <TouchableOpacity
          style={[styles.addBtn, { borderColor: palette.border }]}
          onPress={onAdd}
        >
          <Text style={[styles.addText, { color: palette.accent }]}>＋  Add a service</Text>
        </TouchableOpacity>
        <Text style={[styles.hint, { color: palette.textDim }]}>Long-press a service to remove it.</Text>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  panel: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    width: 280,
    paddingTop: 56,
    paddingHorizontal: 12,
    borderRightWidth: StyleSheet.hairlineWidth,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    paddingHorizontal: 4,
  },
  brandLogo: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  brandLogoText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '700',
  },
  brandName: {
    fontSize: 18,
    fontWeight: '700',
  },
  list: {
    flex: 1,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderRadius: 10,
    marginBottom: 2,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  avatarText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },
  rowLabel: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  addBtn: {
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    marginBottom: 8,
  },
  addText: {
    fontSize: 15,
    fontWeight: '600',
  },
  hint: {
    fontSize: 12,
    textAlign: 'center',
    marginBottom: 16,
  },
});
