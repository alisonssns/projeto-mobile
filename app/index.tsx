import { Link } from "expo-router";
import { Image, Pressable, Text, View } from "react-native";

export default function Index() {
  return (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
      }}
    >

      <Image
        source={require('../assets/images/hideseek.png')}
        resizeMode='contain'
        style={{ width: 300, height: 300 }}
      />

      <Pressable style={{ backgroundColor: '#466cbc', padding: 10, borderRadius: 10 }}>
        <Link href={"/(tabs)/mapa"}>
          <Text style={{ color: '#fff' }}>Iniciar</Text>
        </Link>
      </Pressable>
    </View>
  );
}
