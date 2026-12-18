import { useCallback } from "react";
import { FlatList, Image, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useFocusEffect } from "expo-router";

import { icons } from "../../constants";
import { getUserVideos } from "../../lib/api";
import useFetch from "../../lib/useFetch";
import { useGlobalContext } from "../../context/GlobalProvider";
import Avatar from "../../components/Avatar";
import InfoBox from "../../components/InfoBox";
import EmptyState from "../../components/EmptyState";
import VideoCard from "../../components/VideoCard";

const Profile = () => {
  const { user, logout } = useGlobalContext();
  const { data: posts, loading, refetch } = useFetch(() => getUserVideos(user.id), [user?.id]);

  // Show a video right after it's uploaded on the Create tab.
  useFocusEffect(
    useCallback(() => {
      refetch();
    }, [refetch])
  );

  const onLogout = async () => {
    await logout();
    router.replace("/sign-in");
  };

  return (
    <SafeAreaView className="bg-primary h-full">
      <FlatList
        data={posts}
        keyExtractor={(item) => item._id}
        renderItem={({ item }) => <VideoCard video={item} />}
        ListHeaderComponent={() => (
          <View className="w-full flex justify-center items-center mt-6 mb-12 px-4">
            <TouchableOpacity
              onPress={onLogout}
              className="flex w-full items-end mb-10"
              accessibilityLabel="Log out"
            >
              <Image source={icons.logout} resizeMode="contain" className="w-6 h-6" />
            </TouchableOpacity>

            <Avatar name={user?.username} size={64} rounded={12} />

            <InfoBox title={user?.username} containerStyles="mt-5" titleStyles="text-lg" />

            <View className="mt-5 flex flex-row">
              <InfoBox
                title={String(posts.length)}
                subtitle={posts.length === 1 ? "Post" : "Posts"}
                titleStyles="text-xl"
                containerStyles="mr-10"
              />
              <InfoBox title={user?.email} subtitle="Email" titleStyles="text-base" />
            </View>
          </View>
        )}
        ListEmptyComponent={() =>
          loading ? null : (
            <EmptyState title="No videos yet" subtitle="You haven't uploaded anything" />
          )
        }
      />
    </SafeAreaView>
  );
};

export default Profile;
