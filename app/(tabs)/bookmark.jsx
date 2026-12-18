import { useCallback, useState } from "react";
import { FlatList, RefreshControl, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect } from "expo-router";

import { getBookmarks } from "../../lib/api";
import useFetch from "../../lib/useFetch";
import SearchInput from "../../components/SearchInput";
import EmptyState from "../../components/EmptyState";
import VideoCard from "../../components/VideoCard";

const Bookmark = () => {
  const [query, setQuery] = useState("");
  const { data: posts, setData, loading, refetch } = useFetch(() => getBookmarks(query), [query]);
  const [refreshing, setRefreshing] = useState(false);

  // Videos saved on other tabs should show up when this tab is opened.
  useFocusEffect(
    useCallback(() => {
      refetch();
    }, [refetch])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  return (
    <SafeAreaView className="bg-primary h-full">
      <FlatList
        data={posts}
        keyExtractor={(item) => item._id}
        renderItem={({ item }) => (
          <VideoCard
            video={item}
            onBookmarkChange={(id, saved) => {
              if (!saved) setData((list) => list.filter((v) => v._id !== id));
            }}
          />
        )}
        ListHeaderComponent={() => (
          <View className="flex my-6 px-4">
            <Text className="text-2xl font-psemibold text-white">Saved Videos</Text>
            <View className="mt-6 mb-8">
              <SearchInput
                initialQuery={query}
                placeholder="Search your saved videos"
                onSearch={setQuery}
              />
            </View>
          </View>
        )}
        ListEmptyComponent={() =>
          loading ? null : (
            <EmptyState
              title={query ? "No saved videos match" : "No saved videos yet"}
              subtitle="Tap the bookmark icon on a video to save it here"
              buttonTitle="Upload a video"
            />
          )
        }
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#FF9C01" />}
      />
    </SafeAreaView>
  );
};

export default Bookmark;
