import { useCallback, useEffect, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { theme } from '../constants/theme';
import { getAnnouncements } from '../services/api';
import { Announcement } from '../types';
import ScreenHeader from '../components/ScreenHeader';
import AnnouncementCard from '../components/AnnouncementCard';
import LoadingView from '../components/LoadingView';
import ErrorView from '../components/ErrorView';
import EmptyState from '../components/EmptyState';

export default function UpdatesScreen() {
  const [items, setItems] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setItems(await getAnnouncements());
      setError(null);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) return <LoadingView />;
  if (error && items.length === 0) {
    return <ErrorView message={error} onRetry={() => { setLoading(true); load(); }} />;
  }

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: theme.spacing.md }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} />
        }
        ListHeaderComponent={<ScreenHeader title="Announcements" />}
        ListEmptyComponent={<EmptyState message="No announcements" />}
        renderItem={({ item }) => <AnnouncementCard item={item} />}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
});