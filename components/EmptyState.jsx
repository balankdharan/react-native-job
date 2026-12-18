import { View, Text, Image } from "react-native";
import { router } from "expo-router";
import { images } from "../constants";
import CustomButton from "./CustomButton";

const EmptyState = ({ title, subtitle, buttonTitle = "Upload a video" }) => (
  <View className="flex justify-center items-center px-4">
    <Image source={images.empty} resizeMode="contain" className="w-[270px] h-[216px]" />
    <Text className="text-sm font-pmedium text-gray-100">{subtitle}</Text>
    <Text className="text-xl text-center font-psemibold text-white mt-2">{title}</Text>
    <CustomButton
      title={buttonTitle}
      handlePress={() => router.push("/create")}
      containerStyles="w-full my-5"
    />
  </View>
);

export default EmptyState;
