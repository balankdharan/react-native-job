import { useCallback, useRef, useState } from "react";
import { FlatList, Image, RefreshControl, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect } from "expo-router";

import { images } from "../../constants";
import { getAllVideos, getLatestVideos } from "../../lib/api";
import useFetch from "../../lib/useFetch";
import { useGlobalContext } from "../../context/GlobalProvider";
import SearchInput from "../../components/SearchInput";
import Trending from "../../components/Trending";
import EmptyState from "../../components/EmptyState";
import VideoCard from "../../components/VideoCard";

const Home = () => {
  const { user } = useGlobalContext();
  const { data: posts, error, refetch } = useFetch(getAllVideos);
  const { data: latestPosts, refetch: refetchLatest } = useFetch(getLatestVideos);
  const [refreshing, setRefreshing] = useState(false);

  // Reload when coming back to this tab (new uploads, changed bookmarks),
  // but not on the first visit, which already loaded above.
  const firstFocus = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (firstFocus.current) {
        firstFocus.current = false;
        return;
      }
      refetch();
      refetchLatest();
    }, [refetch, refetchLatest])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([refetch(), refetchLatest()]);
    setRefreshing(false);
  };

  return (
    <SafeAreaView className="bg-primary h-full">
      <FlatList
        data={posts}
        keyExtractor={(item) => item._id}
        renderItem={({ item }) => <VideoCard video={item} />}
        ListHeaderComponent={() => (
          <View className="flex my-6 px-4 space-y-6">
            <View className="flex justify-between items-start flex-row mb-6">
              <View>
                <Text className="font-pmedium text-sm text-gray-100">Welcome back</Text>
                <Text className="text-2xl font-psemibold text-white">{user?.username}</Text>
              </View>
              <Image source={images.logoSmall} className="w-9 h-10" resizeMode="contain" />
            </View>

            <SearchInput />

            {error ? <Text className="text-red-400 font-pmedium mt-4">{error}</Text> : null}

            {latestPosts.length > 0 && (
              <View className="w-full flex-1 pt-5 pb-8">
                <Text className="text-lg font-pregular text-gray-100 mb-3">Latest Videos</Text>
                <Trending posts={latestPosts} />
              </View>
            )}
          </View>
        )}
        ListEmptyComponent={() => (
          <EmptyState title="No videos found" subtitle="No videos have been uploaded yet" />
        )}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#FF9C01" />}
      />
    </SafeAreaView>
  );
};

export default Home;
