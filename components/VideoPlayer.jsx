import { useEffect } from "react";
import { useVideoPlayer, VideoView } from "expo-video";

// Plays a video as soon as it's shown; calls onEnd when it finishes.
const VideoPlayer = ({ uri, style, onEnd }) => {
  const player = useVideoPlayer(uri);

  // Start playing once the view is mounted (on web the <video> element has to exist first).
  useEffect(() => {
    player.play();
  }, [player]);

  useEffect(() => {
    const sub = player.addListener("playToEnd", () => onEnd?.());
    return () => sub.remove();
  }, [player, onEnd]);

  return <VideoView player={player} style={style} nativeControls contentFit="contain" />;
};

export default VideoPlayer;
