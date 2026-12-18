import { useState } from "react";
import { Image, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import * as ImagePicker from "expo-image-picker";

import { icons } from "../../constants";
import { uploadVideo } from "../../lib/api";
import FormField from "../../components/FormField";
import CustomButton from "../../components/CustomButton";
import VideoPlayer from "../../components/VideoPlayer";

const EMPTY_FORM = { title: "", video: null, thumbnail: null, prompt: "" };

const Create = () => {
  const [form, setForm] = useState(EMPTY_FORM);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const pick = async (type) => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: type === "video" ? ["videos"] : ["images"],
      quality: 0.8,
    });
    if (!result.canceled) {
      setForm((f) => ({ ...f, [type]: result.assets[0] }));
    }
  };

  const submit = async () => {
    if (!form.title.trim() || !form.prompt.trim() || !form.video || !form.thumbnail) {
      setError("Please add a title, a video, a thumbnail and a prompt");
      return;
    }
    setUploading(true);
    setError("");
    try {
      await uploadVideo(form);
      setForm(EMPTY_FORM);
      router.push("/profile");
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <SafeAreaView className="bg-primary h-full">
      <ScrollView className="px-4 my-6">
        <Text className="text-2xl text-white font-psemibold">Upload Video</Text>

        <FormField
          title="Video Title"
          value={form.title}
          placeholder="Give your video a catchy title..."
          handleChangeText={(e) => setForm({ ...form, title: e })}
          otherStyles="mt-10"
          autoCapitalize="sentences"
        />

        <View className="mt-7 space-y-2">
          <Text className="text-base text-gray-100 font-pmedium">Upload Video</Text>
          {form.video ? (
            <View>
              <VideoPlayer
                uri={form.video.uri}
                style={{ width: "100%", height: 256, borderRadius: 16, backgroundColor: "#000" }}
              />
              <TouchableOpacity onPress={() => pick("video")} className="mt-2">
                <Text className="text-secondary font-pmedium">Choose a different video</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity onPress={() => pick("video")} accessibilityLabel="Choose a video">
              <View className="w-full h-40 px-4 bg-black-100 rounded-2xl border border-black-200 flex justify-center items-center">
                <View className="w-14 h-14 border border-dashed border-secondary-100 flex justify-center items-center">
                  <Image source={icons.upload} resizeMode="contain" className="w-1/2 h-1/2" />
                </View>
              </View>
            </TouchableOpacity>
          )}
        </View>

        <View className="mt-7 space-y-2">
          <Text className="text-base text-gray-100 font-pmedium">Thumbnail Image</Text>
          <TouchableOpacity onPress={() => pick("thumbnail")} accessibilityLabel="Choose a thumbnail">
            {form.thumbnail ? (
              <Image
                source={{ uri: form.thumbnail.uri }}
                resizeMode="cover"
                className="w-full h-64 rounded-2xl"
              />
            ) : (
              <View className="w-full h-16 px-4 bg-black-100 rounded-2xl border-2 border-black-200 flex justify-center items-center flex-row space-x-2">
                <Image source={icons.upload} resizeMode="contain" className="w-5 h-5" />
                <Text className="text-sm text-gray-100 font-pmedium ml-2">Choose a file</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        <FormField
          title="Prompt"
          value={form.prompt}
          placeholder="The prompt or idea behind your video..."
          handleChangeText={(e) => setForm({ ...form, prompt: e })}
          otherStyles="mt-7"
          autoCapitalize="sentences"
        />

        {error ? <Text className="text-red-400 font-pmedium mt-5">{error}</Text> : null}

        <CustomButton
          title={uploading ? "Uploading..." : "Submit & Publish"}
          handlePress={submit}
          containerStyles="mt-7 mb-10"
          isLoading={uploading}
        />
      </ScrollView>
    </SafeAreaView>
  );
};

export default Create;
