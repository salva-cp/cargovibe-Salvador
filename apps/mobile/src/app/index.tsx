import { FlatList, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { RequestCard } from '@/components/RequestCard';
import { screenStyles } from '@/components/Screen';
import { ScreenMessage } from '@/components/ScreenMessage';
import { useParkingRequests } from '@/hooks/useParkingRequests';
import { colors, fontSize, spacing } from '@/theme';

export default function ParkingRequestListScreen() {
  const { data, error, isPending, isSuccess, isError, isFetching, refetch } = useParkingRequests();

  // Nothing to show yet: the first load, or a new attempt after a failure.
  const isLoading = isPending || (isError && isFetching);
  // New data is on its way while the current list stays on screen.
  const isRefreshing = isSuccess && isFetching;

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
    return <ScreenMessage title="No parking requests" message="New requests will appear here." />;
  }

  return (
    // A FlatList only renders the rows that are on screen. The loading, error
    // and empty messages are its "empty" content, so pulling down to refresh
    // works in every state.
    <FlatList
      contentInsetAdjustmentBehavior="automatic"
      style={screenStyles.screen}
      contentContainerStyle={screenStyles.content}
      // After a failed refresh the old list is hidden: better an error than
      // statuses that may be out of date.
      data={isSuccess ? data : []}
      keyExtractor={(request) => request.id}
      renderItem={({ item }) => (
        <RequestCard
          request={item}
          href={{ pathname: '/requests/[id]', params: { id: item.id } }}
        />
      )}
      refreshing={isRefreshing}
      onRefresh={() => refetch()}
      ListHeaderComponent={
        isSuccess ? (
          <View style={styles.header}>
            <Text style={styles.count}>
              {data.length} {data.length === 1 ? 'request' : 'requests'}
            </Text>
            {/* Pull-to-refresh does not exist in a desktop browser. */}
            <Button
              label="Refresh"
              variant="secondary"
              onPress={() => refetch()}
              loading={isRefreshing}
            />
          </View>
        ) : undefined
      }
      ListEmptyComponent={renderEmptyState()}
    />
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  count: {
    fontSize: fontSize.md,
    color: colors.textMuted,
  },
});
