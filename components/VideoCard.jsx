import { useEffect, useState } from "react";
import { View, Text, Image, TouchableOpacity } from "react-native";
import { icons } from "../constants";
import { mediaUrl, toggleBookmark } from "../lib/api";
import Avatar from "./Avatar";
import VideoPlayer from "./VideoPlayer";

// One post in a feed: creator, title, a bookmark button and the video.
const VideoCard = ({ video, onBookmarkChange }) => {
  const [play, setPlay] = useState(false);
  const [bookmarked, setBookmarked] = useState(video.bookmarked);
  const [saving, setSaving] = useState(false);

  // Keep in step when the list is reloaded (e.g. after unsaving on another tab).
  useEffect(() => setBookmarked(video.bookmarked), [video.bookmarked]);

  const onBookmark = async () => {
    setSaving(true);
    try {
      const result = await toggleBookmark(video._id);
      setBookmarked(result.bookmarked);
      onBookmarkChange?.(video._id, result.bookmarked);
    } catch {
      // Leave the icon as it was if the request failed.
    } finally {
      setSaving(false);
    }
  };

  return (
    <View className="flex flex-col items-center px-4 mb-14">
      <View className="flex flex-row gap-3 items-start w-full">
        <View className="flex justify-center items-center flex-row flex-1">
          <Avatar name={video.creator?.username} />
          <View className="flex justify-center flex-1 ml-3 gap-y-1">
            <Text className="font-psemibold text-sm text-white" numberOfLines={1}>
              {video.title}
            </Text>
            <Text className="text-xs text-gray-100 font-pregular" numberOfLines={1}>
              {video.creator?.username}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          onPress={onBookmark}
          disabled={saving}
          className="pt-2"
          accessibilityLabel={bookmarked ? "Remove bookmark" : "Bookmark"}
        >
          <Image
            source={icons.bookmark}
            className="w-5 h-5"
            resizeMode="contain"
            tintColor={bookmarked ? "#FF9C01" : "#CDCDE0"}
          />
        </TouchableOpacity>
      </View>

      {play ? (
        <VideoPlayer
          uri={mediaUrl(video.video)}
          style={{ width: "100%", height: 240, borderRadius: 12, marginTop: 12, backgroundColor: "#000" }}
          onEnd={() => setPlay(false)}
        />
      ) : (
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => setPlay(true)}
          className="w-full h-60 rounded-xl mt-3 relative flex justify-center items-center"
          accessibilityLabel={`Play ${video.title}`}
        >
          <Image
            source={{ uri: mediaUrl(video.thumbnail) }}
            className="w-full h-full rounded-xl mt-3"
            resizeMode="cover"
          />
          <Image source={icons.play} className="w-12 h-12 absolute" resizeMode="contain" />
        </TouchableOpacity>
      )}
    </View>
  );
};

export default VideoCard;
