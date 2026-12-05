import { Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Index() {
  return (
    <SafeAreaView className="flex-1 bg-slate-100 justify-center px-6">
      <View className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
        <Text className="text-3xl font-bold text-center text-red-500 mb-6">
          Hello Its Me
        </Text>

        <TextInput
          placeholder="Enter your name"
          placeholderTextColor="#94a3b8"
          className="bg-slate-50 border border-slate-300 rounded-xl px-4 py-3 text-base text-slate-900 mb-4"
        />

        <TouchableOpacity
          onPress={() => alert("Button Pressed!!")}
          activeOpacity={0.8}
          className="bg-blue-600 rounded-xl py-3.5 items-center"
        >
          <Text className="text-white text-base font-semibold">This is a button
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
