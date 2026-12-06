import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  SectionList,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const CATEGORIES = ['All', 'Work', 'Personal', 'Ideas'];

const INITIAL_NOTES = [
  { id: '1', title: 'Learn React Native basics', category: 'Work' },
  { id: '2', title: 'Connect Expo app to Express API', category: 'Work' },
  { id: '3', title: 'Buy groceries after work', category: 'Personal' },
  { id: '4', title: 'Build a MERN + Mobile portfolio app', category: 'Ideas' },
];

const App = () => {
  const [loading, setLoading] = useState(true);
  const [notes, setNotes] = useState(INITIAL_NOTES);
  const [newNote, setNewNote] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [viewMode, setViewMode] = useState('flat'); // 'flat' | 'section'

  // Modal & Edit state
  const [editingNote, setEditingNote] = useState(null);
  const [editText, setEditText] = useState('');

  // Simulate initial API fetch
  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
    }, 1200);
    return () => clearTimeout(timer);
  }, []);

  const handleAddNote = () => {
    if (!newNote.trim()) {
      Alert.alert('Empty Note', 'Please type something before adding.');
      return;
    }

    const item = {
      id: Date.now().toString(),
      title: newNote.trim(),
      category: selectedCategory === 'All' ? 'Personal' : selectedCategory,
    };

    setNotes((prev) => [item, ...prev]);
    setNewNote('');
  };

  const handleDeleteNote = (id, title) => {
    Alert.alert('Delete Note', `Remove "${title}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => setNotes((prev) => prev.filter((n) => n.id !== id)),
      },
    ]);
  };

  const openEditModal = (note) => {
    setEditingNote(note);
    setEditText(note.title);
  };

  const handleSaveEdit = () => {
    if (!editText.trim() || !editingNote) return;
    setNotes((prev) =>
      prev.map((n) => (n.id === editingNote.id ? { ...n, title: editText.trim() } : n))
    );
    setEditingNote(null);
    setEditText('');
  };

  const filteredNotes =
    selectedCategory === 'All'
      ? notes
      : notes.filter((n) => n.category === selectedCategory);

  const groupedSections = ['Work', 'Personal', 'Ideas']
    .map((cat) => ({
      title: cat,
      data: notes.filter((n) => n.category === cat),
    }))
    .filter((section) => section.data.length > 0);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#f8fafc" />

      {/* Header with Image + View */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>My Notes</Text>
          <Text style={styles.headerSub}>All 13 Core Components Demo</Text>
        </View>
        <Image
          source={{ uri: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQhiJKMksPDVHkBTk5lSyUGhnzQeIR65FyMW3Z1j5EtJQ&s=10' }}
          style={styles.avatar}
        />
      </View>

      {/* Add Note Input + Pressable */}
      <View style={styles.inputRow}>
        <TextInput
          value={newNote}
          onChangeText={setNewNote}
          placeholder="Write a new note..."
          placeholderTextColor="#94a3b8"
          style={styles.input}
        />
        <Pressable onPress={handleAddNote} style={styles.addBtn}>
          <Text style={styles.addBtnText}>Add</Text>
        </Pressable>
      </View>

      {/* Horizontal ScrollView for Category Chips */}
      <View style={styles.chipsWrapper}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipsRow}>
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <Pressable
                key={cat}
                onPress={() => {
                  setSelectedCategory(cat);
                  setViewMode('flat');
                }}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>{cat}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {/* Toggle between FlatList & SectionList */}
      <View style={styles.modeRow}>
        <Pressable
          onPress={() => setViewMode('flat')}
          style={[styles.modeBtn, viewMode === 'flat' && styles.modeBtnActive]}
        >
          <Text style={[styles.modeText, viewMode === 'flat' && styles.modeTextActive]}>
            FlatList View
          </Text>
        </Pressable>
        <Pressable
          onPress={() => setViewMode('section')}
          style={[styles.modeBtn, viewMode === 'section' && styles.modeBtnActive]}
        >
          <Text style={[styles.modeText, viewMode === 'section' && styles.modeTextActive]}>
            SectionList View
          </Text>
        </Pressable>
      </View>

      {/* ActivityIndicator or Lists */}
      {loading ? (
        <View style={styles.loaderBox}>
          <ActivityIndicator size="large" color="#2563eb" />
          <Text style={styles.loaderText}>Loading notes...</Text>
        </View>
      ) : viewMode === 'flat' ? (
        <FlatList
          data={filteredNotes}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={<Text style={styles.emptyText}>No notes in this category.</Text>}
          renderItem={({ item }) => (
            <View style={styles.noteCard}>
              <Pressable onPress={() => openEditModal(item)} style={styles.noteMain}>
                <Text style={styles.noteTitle}>{item.title}</Text>
                <Text style={styles.noteCategory}>{item.category} • Tap to edit</Text>
              </Pressable>
              <Pressable onPress={() => handleDeleteNote(item.id, item.title)} style={styles.deleteBtn}>
                <Text style={styles.deleteText}>Delete</Text>
              </Pressable>
            </View>
          )}
        />
      ) : (
        <SectionList
          sections={groupedSections}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={<Text style={styles.emptyText}>No notes available.</Text>}
          renderSectionHeader={({ section }) => (
            <Text style={styles.sectionHeader}>{section.title}</Text>
          )}
          renderItem={({ item }) => (
            <Pressable onPress={() => openEditModal(item)} style={styles.noteCard}>
              <Text style={styles.noteTitle}>{item.title}</Text>
            </Pressable>
          )}
        />
      )}

      {/* Modal + KeyboardAvoidingView for Editing */}
      <Modal
        visible={!!editingNote}
        transparent
        animationType="slide"
        onRequestClose={() => setEditingNote(null)}
      >
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Edit Note</Text>
            <TextInput
              value={editText}
              onChangeText={setEditText}
              placeholder="Update note..."
              style={styles.modalInput}
            />
            <View style={styles.modalActions}>
              <Pressable onPress={() => setEditingNote(null)} style={styles.cancelBtn}>
                <Text style={styles.cancelText}>Cancel</Text>
              </Pressable>
              <Pressable onPress={handleSaveEdit} style={styles.saveBtn}>
                <Text style={styles.saveText}>Save</Text>
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12 },
  headerTitle: { fontSize: 24, fontWeight: 'bold', color: '#0f172a' },
  headerSub: { fontSize: 12, color: '#64748b', marginTop: 2 },
  avatar: { width: 42, height: 42, borderRadius: 21, borderWidth: 1, borderColor: '#cbd5e1' },
  inputRow: { flexDirection: 'row', paddingHorizontal: 16, gap: 8, marginBottom: 12 },
  input: { flex: 1, backgroundColor: '#ffffff', borderWidth: 1, borderColor: '#cbd5e1', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 15, color: '#0f172a' },
  addBtn: { backgroundColor: '#2563eb', paddingHorizontal: 18, borderRadius: 10, justifyContent: 'center' },
  addBtnText: { color: '#ffffff', fontWeight: '700', fontSize: 15 },
  chipsWrapper: { marginBottom: 12 },
  chipsRow: { paddingHorizontal: 16, gap: 8 },
  chip: { backgroundColor: '#e2e8f0', paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20 },
  chipActive: { backgroundColor: '#0f172a' },
  chipText: { color: '#334155', fontWeight: '600', fontSize: 13 },
  chipTextActive: { color: '#ffffff' },
  modeRow: { flexDirection: 'row', paddingHorizontal: 16, gap: 8, marginBottom: 12 },
  modeBtn: { flex: 1, paddingVertical: 8, borderRadius: 8, backgroundColor: '#e2e8f0', alignItems: 'center' },
  modeBtnActive: { backgroundColor: '#2563eb' },
  modeText: { fontSize: 13, fontWeight: '600', color: '#334155' },
  modeTextActive: { color: '#ffffff' },
  loaderBox: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 10 },
  loaderText: { color: '#64748b', fontSize: 14 },
  listContent: { paddingHorizontal: 16, paddingBottom: 24, gap: 10 },
  emptyText: { textAlign: 'center', color: '#64748b', marginTop: 30, fontSize: 14 },
  noteCard: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#ffffff', padding: 14, borderRadius: 12, borderWidth: 1, borderColor: '#e2e8f0', marginBottom: 8 },
  noteMain: { flex: 1, paddingRight: 10 },
  noteTitle: { fontSize: 15, fontWeight: '600', color: '#0f172a' },
  noteCategory: { fontSize: 12, color: '#64748b', marginTop: 3 },
  deleteBtn: { backgroundColor: '#fee2e2', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 6 },
  deleteText: { color: '#dc2626', fontSize: 12, fontWeight: '700' },
  sectionHeader: { fontSize: 14, fontWeight: '700', color: '#1e293b', backgroundColor: '#e2e8f0', padding: 8, borderRadius: 8, marginTop: 6, marginBottom: 6 },
  modalOverlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.5)' },
  modalCard: { backgroundColor: '#ffffff', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20 },
  modalTitle: { fontSize: 18, fontWeight: '700', color: '#0f172a', marginBottom: 12 },
  modalInput: { borderWidth: 1, borderColor: '#cbd5e1', borderRadius: 10, padding: 12, fontSize: 15, color: '#0f172a', marginBottom: 16 },
  modalActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10 },
  cancelBtn: { paddingVertical: 10, paddingHorizontal: 16, borderRadius: 8, backgroundColor: '#e2e8f0' },
  cancelText: { color: '#334155', fontWeight: '600' },
  saveBtn: { paddingVertical: 10, paddingHorizontal: 20, borderRadius: 8, backgroundColor: '#2563eb' },
  saveText: { color: '#ffffff', fontWeight: '600' },
});

export default App;
