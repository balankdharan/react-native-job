import { Platform } from "react-native";
import Constants from "expo-constants";
import AsyncStorage from "@react-native-async-storage/async-storage";

const TOKEN_KEY = "aora-token";

// Where the backend runs. Set EXPO_PUBLIC_API_URL to override it; otherwise the
// app uses the same machine that serves the app (on a phone with Expo Go that's
// your computer's Wi-Fi address) on port 5000.
const guessApiUrl = () => {
  if (Platform.OS === "web") {
    return `${window.location.protocol}//${window.location.hostname}:5000`;
  }
  const host = Constants.expoConfig?.hostUri?.split(":")[0];
  return host ? `http://${host}:5000` : "http://localhost:5000";
};

export const API_URL = (process.env.EXPO_PUBLIC_API_URL || guessApiUrl()).replace(/\/$/, "");

// Uploaded files come back as "/uploads/..." paths.
export const mediaUrl = (path) => (path?.startsWith("/") ? `${API_URL}${path}` : path);

export const getToken = () => AsyncStorage.getItem(TOKEN_KEY);
export const setToken = (token) =>
  token ? AsyncStorage.setItem(TOKEN_KEY, token) : AsyncStorage.removeItem(TOKEN_KEY);

async function request(path, { body, form, method = "GET" } = {}) {
  const token = await getToken();
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body) headers["Content-Type"] = "application/json";

  let res;
  try {
    res = await fetch(`${API_URL}/api${path}`, {
      method,
      headers,
      body: form || (body ? JSON.stringify(body) : undefined),
    });
  } catch {
    throw new Error(`Can't reach the server at ${API_URL}. Is the backend running?`);
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const error = new Error(data.error || "Something went wrong");
    error.status = res.status;
    throw error;
  }
  return data;
}

export const signIn = (email, password) =>
  request("/auth/sign-in", { method: "POST", body: { email, password } });
export const signUp = (username, email, password) =>
  request("/auth/sign-up", { method: "POST", body: { username, email, password } });
export const getCurrentUser = () => request("/auth/me").then((d) => d.user);

const query = (q) => (q ? `?q=${encodeURIComponent(q)}` : "");
export const getAllVideos = () => request("/videos");
export const getLatestVideos = () => request("/videos/latest");
export const searchVideos = (q) => request(`/videos${query(q)}`);
export const getUserVideos = (userId) => request(`/videos/user/${userId}`);
export const getBookmarks = (q) => request(`/videos/bookmarks${query(q)}`);
export const toggleBookmark = (videoId) =>
  request(`/videos/${videoId}/bookmark`, { method: "POST" });

// A picked file from expo-image-picker, in the shape FormData needs on each platform.
const fileFor = (asset, fallbackName) => {
  if (Platform.OS === "web" && asset.file) return asset.file;
  const name = asset.fileName || asset.uri.split("/").pop() || fallbackName;
  return { uri: asset.uri, name, type: asset.mimeType || "application/octet-stream" };
};

export const uploadVideo = ({ title, prompt, video, thumbnail }) => {
  const form = new FormData();
  form.append("title", title);
  form.append("prompt", prompt);
  form.append("video", fileFor(video, "video.mp4"));
  form.append("thumbnail", fileFor(thumbnail, "thumbnail.jpg"));
  return request("/videos", { method: "POST", form });
};
