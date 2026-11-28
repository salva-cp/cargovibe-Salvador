import type { ParkingRequest } from '@cargovibe/shared';
import { useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { RequestCard } from '@/components/RequestCard';
import { ScreenFrame, screenStyles } from '@/components/Screen';
import { ScreenMessage } from '@/components/ScreenMessage';
import { StatusFilter, type StatusFilterValue } from '@/components/StatusFilter';
import { STATUS_LABELS } from '@/format';
import { useIsWideScreen } from '@/hooks/useIsWideScreen';
import { useParkingRequests } from '@/hooks/useParkingRequests';
import { colors, fontSize, spacing } from '@/theme';

export default function ParkingRequestListScreen() {
  const { data, error, isPending, isSuccess, isError, isFetching, refetch } = useParkingRequests();
  // The filter is a choice made on this screen, not data from the server, so
  // it is plain component state. The API always returns every request.
  const [statusFilter, setStatusFilter] = useState<StatusFilterValue>('all');
  // True only while a refresh started by pulling the list down is running.
  // The pull-down spinner is not tied to every refresh: the app also refreshes
  // the list by itself after a status change, while the list is hidden behind
  // the detail screen, and on iOS a spinner started there stays stuck.
  const [isPullRefreshing, setIsPullRefreshing] = useState(false);
  const columns = useIsWideScreen() ? 2 : 1;

  // Nothing to show yet: the first load, or a new attempt after a failure.
  const isLoading = isPending || (isError && isFetching);
  // New data is on its way while the current list stays on screen.
  const isRefreshing = isSuccess && isFetching;

  // After a failed refresh the old list is hidden: better an error than
  // statuses that may be out of date.
  const requests = isSuccess ? data : [];
  const visibleRequests =
    statusFilter === 'all'
      ? requests
      : requests.filter((request) => request.status === statusFilter);

  // In two columns, an odd number of cards leaves the last one alone in its
  // row. An empty cell next to it keeps that card as wide as the others.
  const cells: (ParkingRequest | null)[] =
    columns === 2 && visibleRequests.length % 2 === 1
      ? [...visibleRequests, null]
      : visibleRequests;

  async function handlePullToRefresh() {
    setIsPullRefreshing(true);
    try {
      await refetch();
    } finally {
      setIsPullRefreshing(false);
    }
  }

  function renderEmptyState() {
    if (isLoading) {
      return <ScreenMessage loading title="Loading requests…" />;
    }
    if (isError) {
      return (
        <ScreenMessage
          title="Could not load the requests"
          message={error.message}
          action={{ label: 'Retry', onPress: () => refetch() }}
        />
      );
    }
    if (statusFilter !== 'all' && requests.length > 0) {
      return (
        <ScreenMessage
          title={`No requests are ${STATUS_LABELS[statusFilter].toLowerCase()}`}
          action={{ label: 'Show all', onPress: () => setStatusFilter('all') }}
        />
      );
    }
    return <ScreenMessage title="No parking requests" message="New requests will appear here." />;
  }

  return (
    <ScreenFrame>
      {/*
        A FlatList only renders the rows that are on screen. The loading, error
        and empty messages are its "empty" content, so pulling down to refresh
        works in every state.
      */}
      <FlatList
        // A FlatList cannot change its number of columns once it exists. A
        // different key makes React build a new one when the window crosses
        // the two-column width.
        key={columns}
        numColumns={columns}
        columnWrapperStyle={columns > 1 ? styles.row : undefined}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={screenStyles.content}
        data={cells}
        keyExtractor={(request) => request?.id ?? 'empty-cell'}
        renderItem={({ item }) => (
          <View style={columns > 1 ? styles.cell : undefined}>
            {item && (
              <RequestCard
                request={item}
                href={{ pathname: '/requests/[id]', params: { id: item.id } }}
              />
            )}
          </View>
        )}
        refreshing={isPullRefreshing}
        onRefresh={handlePullToRefresh}
        ListHeaderComponent={
          isSuccess ? (
            <View style={styles.header}>
              <View style={styles.summary}>
                <Text style={styles.count}>
                  {statusFilter === 'all'
                    ? `${requests.length} ${requests.length === 1 ? 'request' : 'requests'}`
                    : `${visibleRequests.length} of ${requests.length} requests`}
                </Text>
                {/* Pull-to-refresh does not exist in a desktop browser. */}
                <Button
                  label="Refresh"
                  variant="secondary"
                  onPress={() => refetch()}
                  loading={isRefreshing}
                />
              </View>
              <StatusFilter value={statusFilter} onChange={setStatusFilter} />
            </View>
          ) : undefined
        }
        ListEmptyComponent={renderEmptyState()}
      />
    </ScreenFrame>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: spacing.md,
  },
  summary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  count: {
    fontSize: fontSize.md,
    color: colors.textMuted,
  },
  row: {
    gap: spacing.md,
  },
  cell: {
    // Cells of a row share its width equally.
    flex: 1,
  },
});
