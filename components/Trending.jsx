import { useState } from "react";
import { FlatList, Image, ImageBackground, TouchableOpacity, View } from "react-native";
import { icons } from "../constants";
import { mediaUrl } from "../lib/api";
import VideoPlayer from "./VideoPlayer";

const TrendingItem = ({ item, active, onPlay, onEnd }) => (
  <View className="mr-5" style={{ transform: [{ scale: active ? 1 : 0.9 }] }}>
    {active ? (
      <VideoPlayer
        uri={mediaUrl(item.video)}
        style={{ width: 208, height: 288, borderRadius: 33, marginTop: 12, backgroundColor: "#000" }}
        onEnd={onEnd}
      />
    ) : (
      <TouchableOpacity
        className="relative flex justify-center items-center"
        activeOpacity={0.7}
        onPress={onPlay}
        accessibilityLabel={`Play ${item.title}`}
      >
        <ImageBackground
          source={{ uri: mediaUrl(item.thumbnail) }}
          className="w-52 h-72 rounded-[33px] my-5 overflow-hidden shadow-lg shadow-black/40"
          resizeMode="cover"
        />
        <Image source={icons.play} className="w-12 h-12 absolute" resizeMode="contain" />
      </TouchableOpacity>
    )}
  </View>
);

// The horizontal "Latest Videos" row on the home screen.
const Trending = ({ posts }) => {
  const [activeId, setActiveId] = useState(null);

  return (
    <FlatList
      data={posts}
      horizontal
      showsHorizontalScrollIndicator={false}
      keyExtractor={(item) => item._id}
      renderItem={({ item }) => (
        <TrendingItem
          item={item}
          active={activeId === item._id}
          onPlay={() => setActiveId(item._id)}
          onEnd={() => setActiveId(null)}
        />
      )}
    />
  );
};

export default Trending;
