import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Palette } from '../theme';

type Props = {
  visible: boolean;
  palette: Palette;
  onCancel: () => void;
  onAdd: (name: string, url: string) => void;
};

function normalizeUrl(raw: string): string | null {
  let url = raw.trim();
  if (!url) return null;
  if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
  // Basic sanity check that there's a host with a dot.
  if (!/^https?:\/\/[^\s/.]+\.[^\s/]+/i.test(url)) return null;
  return url;
}

/** Modal to add a custom service by name + URL. */
export default function AddServiceModal({ visible, palette, onCancel, onAdd }: Props) {
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');

  const reset = () => {
    setName('');
    setUrl('');
    setError('');
  };

  const handleAdd = () => {
    const trimmed = name.trim();
    const normalized = normalizeUrl(url);
    if (!trimmed) return setError('Please enter a name.');
    if (!normalized) return setError('Please enter a valid URL.');
    onAdd(trimmed, normalized);
    reset();
  };

  const handleCancel = () => {
    reset();
    onCancel();
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={handleCancel}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={[styles.backdrop, { backgroundColor: palette.overlay }]}
      >
        <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          <Text style={[styles.title, { color: palette.text }]}>Add a service</Text>

          <Text style={[styles.label, { color: palette.textDim }]}>Name</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="e.g. Mastodon"
            placeholderTextColor={palette.textDim}
            style={[styles.input, { color: palette.text, backgroundColor: palette.bg, borderColor: palette.border }]}
            autoCapitalize="words"
          />

          <Text style={[styles.label, { color: palette.textDim }]}>URL</Text>
          <TextInput
            value={url}
            onChangeText={setUrl}
            placeholder="https://mastodon.social"
            placeholderTextColor={palette.textDim}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
            onSubmitEditing={handleAdd}
            style={[styles.input, { color: palette.text, backgroundColor: palette.bg, borderColor: palette.border }]}
          />

          {error ? <Text style={[styles.error, { color: palette.danger }]}>{error}</Text> : null}

          <View style={styles.actions}>
            <TouchableOpacity onPress={handleCancel} style={styles.btn}>
              <Text style={[styles.btnText, { color: palette.textDim }]}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={handleAdd} style={[styles.btn, styles.btnPrimary, { backgroundColor: palette.accent }]}>
              <Text style={[styles.btnText, { color: '#fff' }]}>Add</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    maxWidth: 360,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 20,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 16,
  },
  label: {
    fontSize: 13,
    marginBottom: 6,
  },
  input: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    marginBottom: 14,
  },
  error: {
    fontSize: 13,
    marginBottom: 10,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
  },
  btn: {
    paddingVertical: 9,
    paddingHorizontal: 18,
    borderRadius: 8,
  },
  btnPrimary: {},
  btnText: {
    fontSize: 15,
    fontWeight: '600',
  },
});
