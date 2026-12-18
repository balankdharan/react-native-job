import { FlatList, Image, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";

import { icons } from "../../constants";
import { searchVideos } from "../../lib/api";
import useFetch from "../../lib/useFetch";
import SearchInput from "../../components/SearchInput";
import EmptyState from "../../components/EmptyState";
import VideoCard from "../../components/VideoCard";

const Search = () => {
  const { query = "" } = useLocalSearchParams();
  const { data: posts, loading } = useFetch(() => searchVideos(query), [query]);

  return (
    <SafeAreaView className="bg-primary h-full">
      <FlatList
        data={posts}
        keyExtractor={(item) => item._id}
        renderItem={({ item }) => <VideoCard video={item} />}
        ListHeaderComponent={() => (
          <View className="flex my-6 px-4">
            <TouchableOpacity
              onPress={() => (router.canGoBack() ? router.back() : router.replace("/home"))}
              className="mb-4 flex-row items-center"
              accessibilityLabel="Back"
            >
              <Image source={icons.leftArrow} className="w-5 h-5" resizeMode="contain" />
              <Text className="text-gray-100 font-pmedium ml-2">Back</Text>
            </TouchableOpacity>
            <Text className="font-pmedium text-gray-100 text-sm">Search results</Text>
            <Text className="text-2xl font-psemibold text-white mt-1">{query}</Text>
            <View className="mt-6 mb-8">
              <SearchInput initialQuery={query} />
            </View>
          </View>
        )}
        ListEmptyComponent={() =>
          loading ? null : (
            <EmptyState title="No videos found" subtitle="No videos match this search" />
          )
        }
      />
    </SafeAreaView>
  );
};

export default Search;
