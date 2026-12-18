
import { useState } from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  Text,
  View,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { theme } from '../constants/theme';
import { useTasks } from '../context/TasksContext';

import ScreenHeader from '../components/ScreenHeader';
import AppInput from '../components/AppInput';
import TaskCard from '../components/TaskCard';
import SyncBanner from '../services/SyncBanner';
import LoadingView from '../components/LoadingView';
import ErrorView from '../components/ErrorView';
import EmptyState from '../components/EmptyState';

const filters = ['All', 'Pending', 'Submitted', 'Done'];

export default function TasksScreen({ navigation }: any) {
  const {
    tasks,
    loading,
    refreshing,
    error,
    lastUpdated,
    refresh,
  } = useTasks();

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All');

  if (loading) {
    return <LoadingView />;
  }

  if (error && tasks.length === 0) {
    return <ErrorView message={error} onRetry={refresh} />;
  }

  const visible = tasks.filter(
    (t) =>
      (filter === 'All' || t.status === filter) &&
      t.title.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <SafeAreaView style={styles.container}>
      <View
        style={{
          padding: theme.spacing.md,
          paddingBottom: 0,
        }}
      >
        <ScreenHeader
          title="My Tasks"
          subtitle={
            lastUpdated
              ? `Last synced ${lastUpdated.toLocaleTimeString()}`
              : undefined
          }
        />

        <SyncBanner />

        <AppInput
          label="Search"
          value={query}
          onChangeText={setQuery}
          placeholder="Search by title"
        />

        <View style={styles.chips}>
          {filters.map((f) => (
            <Pressable
              key={f}
              onPress={() => setFilter(f)}
              style={[
                styles.chip,
                filter === f && styles.chipActive,
              ]}
            >
              <Text
                style={[
                  styles.chipText,
                  filter === f && { color: '#fff' },
                ]}
              >
                {f}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      <FlatList
        data={visible}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{
          padding: theme.spacing.md,
        }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={refresh}
          />
        }
        ListEmptyComponent={
          <EmptyState message="No tasks found" />
        }
        renderItem={({ item }) => (
          <Pressable
            onPress={() =>
              navigation.navigate('TaskDetails', {
                id: item.id,
              })
            }
          >
            <TaskCard task={item} />
          </Pressable>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },

  chips: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: theme.spacing.sm,
  },

  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.primary,
  },

  chipActive: {
    backgroundColor: theme.colors.primary,
  },

  chipText: {
    color: theme.colors.primary,
    fontSize: theme.font.small,
    fontWeight: '600',
  },
});
