import { useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const FILTERS = ['All', 'Pending', 'Completed', 'Work', 'Personal', 'Health'];
const CATEGORIES = ['Work', 'Personal', 'Health'];
const PRIORITIES = ['Low', 'Medium', 'High'];

const PRIORITY_STYLE = {
  High: { bg: '#FEE2E2', text: '#DC2626' },
  Medium: { bg: '#FEF3C7', text: '#D97706' },
  Low: { bg: '#DCFCE7', text: '#16A34A' },
};

const INITIAL_TASKS = [
  { id: '1', title: 'Review project requirements', category: 'Work', priority: 'High', completed: true },
  { id: '2', title: 'Build REST API endpoints in Express', category: 'Work', priority: 'High', completed: false },
  { id: '3', title: '30-minute evening walk', category: 'Health', priority: 'Medium', completed: false },
  { id: '4', title: 'Read 15 pages before sleep', category: 'Personal', priority: 'Low', completed: false },
];

const App = () => {
  const [tasks, setTasks] = useState(INITIAL_TASKS);
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState('All');

  // Modal state (handles both Create & Edit)
  const [modalVisible, setModalVisible] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [titleInput, setTitleInput] = useState('');
  const [categoryInput, setCategoryInput] = useState('Work');
  const [priorityInput, setPriorityInput] = useState('Medium');

  const todayLabel = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  const completedCount = tasks.filter((t) => t.completed).length;
  const progressPercent = tasks.length ? Math.round((completedCount / tasks.length) * 100) : 0;

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      if (activeFilter === 'Pending' && task.completed) return false;
      if (activeFilter === 'Completed' && !task.completed) return false;
      if (['Work', 'Personal', 'Health'].includes(activeFilter) && task.category !== activeFilter) {
        return false;
      }
      if (search.trim() && !task.title.toLowerCase().includes(search.toLowerCase())) {
        return false;
      }
      return true;
    });
  }, [tasks, activeFilter, search]);

  const openCreateModal = () => {
    setEditingId(null);
    setTitleInput('');
    setCategoryInput('Work');
    setPriorityInput('Medium');
    setModalVisible(true);
  };

  const openEditModal = (task) => {
    setEditingId(task.id);
    setTitleInput(task.title);
    setCategoryInput(task.category);
    setPriorityInput(task.priority);
    setModalVisible(true);
  };

  const handleSaveTask = () => {
    if (!titleInput.trim()) {
      Alert.alert('Missing Title', 'Please enter a task title.');
      return;
    }

    if (editingId) {
      setTasks((prev) =>
        prev.map((t) =>
          t.id === editingId
            ? { ...t, title: titleInput.trim(), category: categoryInput, priority: priorityInput }
            : t
        )
      );
    } else {
      const newTask = {
        id: Date.now().toString(),
        title: titleInput.trim(),
        category: categoryInput,
        priority: priorityInput,
        completed: false,
      };
      setTasks((prev) => [newTask, ...prev]);
    }

    setModalVisible(false);
  };

  const toggleTask = (id) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  const confirmDelete = (id, title) => {
    Alert.alert('Delete Task', `Are you sure you want to delete "${title}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => setTasks((prev) => prev.filter((t) => t.id !== id)),
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8FAFC" />

      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.dateText}>{todayLabel}</Text>
          <Text style={styles.appTitle}>My Tasks</Text>
        </View>
        <Pressable onPress={openCreateModal} style={styles.headerAddBtn}>
          <Text style={styles.headerAddText}>+ New</Text>
        </Pressable>
      </View>

      {/* Progress Summary Card */}
      <View style={styles.summaryCard}>
        <View style={styles.summaryTop}>
          <View>
            <Text style={styles.summaryLabel}>Daily Progress</Text>
            <Text style={styles.summarySub}>
              {completedCount} of {tasks.length} tasks completed
            </Text>
          </View>
          <Text style={styles.summaryPercent}>{progressPercent}%</Text>
        </View>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${progressPercent}%` }]} />
        </View>
      </View>

      {/* Search Bar */}
      <View style={styles.searchBox}>
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search tasks..."
          placeholderTextColor="#94A3B8"
          style={styles.searchInput}
        />
        {search ? (
          <Pressable onPress={() => setSearch('')} style={styles.clearBtn}>
            <Text style={styles.clearText}>Clear</Text>
          </Pressable>
        ) : null}
      </View>

      {/* Filter Chips */}
      <View style={styles.filterContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterScroll}
        >
          {FILTERS.map((filter) => {
            const isActive = activeFilter === filter;
            return (
              <Pressable
                key={filter}
                onPress={() => setActiveFilter(filter)}
                style={[styles.filterChip, isActive && styles.filterChipActive]}
              >
                <Text style={[styles.filterText, isActive && styles.filterTextActive]}>
                  {filter}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {/* Task List */}
      <FlatList
        data={filteredTasks}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Text style={styles.emptyTitle}>No tasks found</Text>
            <Text style={styles.emptySub}>
              {search ? 'Try a different search keyword.' : 'Tap "+ New" to create your first task.'}
            </Text>
          </View>
        }
        renderItem={({ item }) => {
          const pStyle = PRIORITY_STYLE[item.priority];
          return (
            <View style={[styles.taskCard, item.completed && styles.taskCardDone]}>
              <Pressable onPress={() => toggleTask(item.id)} style={styles.checkboxHit}>
                <View style={[styles.checkbox, item.completed && styles.checkboxChecked]}>
                  {item.completed && <Text style={styles.checkmark}>✓</Text>}
                </View>
              </Pressable>

              <Pressable onPress={() => openEditModal(item)} style={styles.taskBody}>
                <Text style={[styles.taskTitle, item.completed && styles.taskTitleDone]}>
                  {item.title}
                </Text>
                <View style={styles.metaRow}>
                  <View style={[styles.badge, { backgroundColor: pStyle.bg }]}>
                    <Text style={[styles.badgeText, { color: pStyle.text }]}>{item.priority}</Text>
                  </View>
                  <Text style={styles.categoryText}>{item.category}</Text>
                </View>
              </Pressable>

              <Pressable
                onPress={() => confirmDelete(item.id, item.title)}
                style={styles.deleteBtn}
              >
                <Text style={styles.deleteText}>Delete</Text>
              </Pressable>
            </View>
          );
        }}
      />

      {/* Create / Edit Task Modal */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <View style={styles.modalSheet}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>{editingId ? 'Edit Task' : 'New Task'}</Text>

            <Text style={styles.fieldLabel}>Title</Text>
            <TextInput
              value={titleInput}
              onChangeText={setTitleInput}
              placeholder="What needs to be done?"
              placeholderTextColor="#94A3B8"
              style={styles.modalInput}
            />

            <Text style={styles.fieldLabel}>Category</Text>
            <View style={styles.chipRow}>
              {CATEGORIES.map((cat) => {
                const selected = categoryInput === cat;
                return (
                  <Pressable
                    key={cat}
                    onPress={() => setCategoryInput(cat)}
                    style={[styles.selectChip, selected && styles.selectChipActive]}
                  >
                    <Text style={[styles.selectChipText, selected && styles.selectChipTextActive]}>
                      {cat}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <Text style={styles.fieldLabel}>Priority</Text>
            <View style={styles.chipRow}>
              {PRIORITIES.map((pri) => {
                const selected = priorityInput === pri;
                return (
                  <Pressable
                    key={pri}
                    onPress={() => setPriorityInput(pri)}
                    style={[styles.selectChip, selected && styles.selectChipActive]}
                  >
                    <Text style={[styles.selectChipText, selected && styles.selectChipTextActive]}>
                      {pri}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <View style={styles.modalActions}>
              <Pressable onPress={() => setModalVisible(false)} style={styles.cancelBtn}>
                <Text style={styles.cancelText}>Cancel</Text>
              </Pressable>
              <Pressable onPress={handleSaveTask} style={styles.saveBtn}>
                <Text style={styles.saveText}>{editingId ? 'Save Changes' : 'Create Task'}</Text>
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 14,
  },
  dateText: { fontSize: 12, fontWeight: '600', color: '#64748B', textTransform: 'uppercase' },
  appTitle: { fontSize: 26, fontWeight: '800', color: '#0F172A', marginTop: 2 },
  headerAddBtn: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 10,
  },
  headerAddText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
  summaryCard: {
    marginHorizontal: 20,
    marginBottom: 14,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  summaryTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  summaryLabel: { fontSize: 15, fontWeight: '700', color: '#0F172A' },
  summarySub: { fontSize: 13, color: '#64748B', marginTop: 2 },
  summaryPercent: { fontSize: 24, fontWeight: '800', color: '#2563EB' },
  progressTrack: {
    height: 8,
    backgroundColor: '#E2E8F0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#2563EB',
    borderRadius: 4,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginBottom: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 14,
  },
  searchInput: { flex: 1, paddingVertical: 11, fontSize: 14, color: '#0F172A' },
  clearBtn: { paddingLeft: 8 },
  clearText: { fontSize: 12, fontWeight: '600', color: '#64748B' },
  filterContainer: { marginBottom: 12 },
  filterScroll: { paddingHorizontal: 20, gap: 8 },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  filterChipActive: { backgroundColor: '#0F172A', borderColor: '#0F172A' },
  filterText: { fontSize: 13, fontWeight: '600', color: '#475569' },
  filterTextActive: { color: '#FFFFFF' },
  listContent: { paddingHorizontal: 20, paddingBottom: 30, gap: 10 },
  emptyBox: { alignItems: 'center', paddingVertical: 48 },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: '#0F172A', marginBottom: 4 },
  emptySub: { fontSize: 13, color: '#64748B', textAlign: 'center' },
  taskCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  taskCardDone: { opacity: 0.65 },
  checkboxHit: { paddingRight: 12 },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#CBD5E1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: { backgroundColor: '#10B981', borderColor: '#10B981' },
  checkmark: { color: '#FFFFFF', fontSize: 13, fontWeight: '800' },
  taskBody: { flex: 1, paddingRight: 8 },
  taskTitle: { fontSize: 15, fontWeight: '600', color: '#0F172A' },
  taskTitleDone: { textDecorationLine: 'line-through', color: '#64748B' },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6 },
  badge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  badgeText: { fontSize: 11, fontWeight: '700' },
  categoryText: { fontSize: 12, color: '#64748B', fontWeight: '500' },
  deleteBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#FEF2F2',
  },
  deleteText: { fontSize: 12, fontWeight: '600', color: '#DC2626' },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
  },
  modalSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 32,
  },
  modalHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#CBD5E1',
    alignSelf: 'center',
    marginBottom: 16,
  },
  modalTitle: { fontSize: 20, fontWeight: '800', color: '#0F172A', marginBottom: 16 },
  fieldLabel: { fontSize: 12, fontWeight: '700', color: '#475569', marginBottom: 6, marginTop: 8 },
  modalInput: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 12,
    padding: 12,
    fontSize: 15,
    color: '#0F172A',
    marginBottom: 8,
  },
  chipRow: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  selectChip: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
  },
  selectChipActive: { backgroundColor: '#2563EB', borderColor: '#2563EB' },
  selectChipText: { fontSize: 13, fontWeight: '600', color: '#475569' },
  selectChipTextActive: { color: '#FFFFFF' },
  modalActions: { flexDirection: 'row', gap: 10, marginTop: 20 },
  cancelBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
  },
  cancelText: { fontSize: 15, fontWeight: '700', color: '#475569' },
  saveBtn: {
    flex: 2,
    paddingVertical: 13,
    borderRadius: 12,
    backgroundColor: '#2563EB',
    alignItems: 'center',
  },
  saveText: { fontSize: 15, fontWeight: '700', color: '#FFFFFF' },
});

export default App;
