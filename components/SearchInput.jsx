import { useState } from "react";
import { View, TextInput, TouchableOpacity, Image } from "react-native";
import { router, usePathname } from "expo-router";
import { icons } from "../constants";

// Search box. Without `onSearch` it opens the search screen; with it, the
// parent screen handles the search itself (used on the Bookmark tab).
const SearchInput = ({ initialQuery = "", placeholder = "Search for a video topic", onSearch }) => {
  const pathname = usePathname();
  const [query, setQuery] = useState(initialQuery);

  const submit = () => {
    if (onSearch) return onSearch(query.trim());
    if (!query.trim()) return;
    if (pathname.startsWith("/search")) router.setParams({ query: query.trim() });
    else router.push(`/search/${encodeURIComponent(query.trim())}`);
  };

  return (
    <View className="flex flex-row items-center space-x-4 w-full h-16 px-4 bg-black-100 rounded-2xl border-2 border-black-200 focus:border-secondary">
      <TextInput
        className="text-base mt-0.5 text-white flex-1 font-pregular"
        value={query}
        placeholder={placeholder}
        placeholderTextColor="#CDCDE0"
        onChangeText={setQuery}
        onSubmitEditing={submit}
        returnKeyType="search"
      />
      <TouchableOpacity onPress={submit} accessibilityLabel="Search">
        <Image source={icons.search} className="w-5 h-5" resizeMode="contain" />
      </TouchableOpacity>
    </View>
  );
};

export default SearchInput;
