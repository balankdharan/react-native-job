import { View, Text } from "react-native";

const COLORS = ["#FF9C01", "#6C63FF", "#00B894", "#E84393", "#0984E3"];

// A coloured circle with the user's first letter.
const Avatar = ({ name = "?", size = 46, rounded = 8 }) => {
  const color = COLORS[[...name].reduce((sum, c) => sum + c.charCodeAt(0), 0) % COLORS.length];
  return (
    <View
      style={{ width: size, height: size, borderRadius: rounded, backgroundColor: color }}
      className="items-center justify-center border border-secondary"
    >
      <Text style={{ fontSize: size * 0.42 }} className="text-white font-psemibold">
        {name.charAt(0).toUpperCase()}
      </Text>
    </View>
  );
};

export default Avatar;
