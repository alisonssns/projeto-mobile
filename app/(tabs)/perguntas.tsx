import { View, Text, Image, StyleSheet, Pressable } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import QuestionTab from '../components/QuestionTab';
import { useState } from 'react';

export default function App() {
  const [selected, setSelected] = useState(1)

  const QuestionTabs=[
    {questions:["1", "1", "1", "1", "1", "1", "1", "1", "1", "1", "1", "1"], title:'MATCHING', subTitle:'DRAW 3, PICK 1', color:"#253141", page_image:require("@/assets/icons/pins.png")},
    {questions:["1", "1", "1", "1", "1", "1", "1", "1", "1", "1", "1", "1"], title:'MEASURING', subTitle:'DRAW 3, PICK 1', color:"#ffb22f", page_image:require("@/assets/icons/thermometer.png")},
    {questions:["1", "1", "1", "1", "1", "1", "1", "1", "1", "1", "1", "1"], title:'THERMOMETER', subTitle:'DRAW 2, PICK 1', color:"#6ed784", page_image:require("@/assets/icons/four-arrows.png")},
    {questions:["1", "1", "1", "1", "1", "1", "1", "1", "1", "1", "1", "1"], title:'RADAR', subTitle:'DRAW 2, PICK 1', color:"#ff926b", page_image:require("@/assets/icons/radar.png")},
    {questions:["1", "1", "1", "1", "1", "1", "1", "1", "1", "1", "1", "1"], title:'TENTACLES', subTitle:'DRAW 4, PICK 2', color:"#c290da", page_image:require("@/assets/icons/tentacle.png")},
    {questions:["1", "1", "1", "1", "1", "1", "1", "1", "1", "1", "1", "1"], title:'PHOTOS', subTitle:'DRAW 1', color:"#81c7e3", page_image:require("@/assets/icons/dslr-camera.png")},
  ]

  return (
    <View style={{ alignItems: 'center' }}>

      <QuestionTab questions={QuestionTabs[selected].questions} title={QuestionTabs[selected].title} subTitle={QuestionTabs[selected].subTitle} color={QuestionTabs[selected].color} page_image={QuestionTabs[selected].page_image} />

      <View style={{ flexDirection: "row", gap: 10, marginTop: 40 }}>
        <Pressable onPress={() => setSelected(0)}>
          <View style={[{ padding: 5, borderRadius: 2, backgroundColor: "#253141" }, selected == 0 ? { opacity: 1 } : { opacity: 0.5 }]}>
            <Image style={{ width: 20, height: 20 }} source={require("@/assets/icons/pins.png")}></Image>
          </View>
        </Pressable>
        <Pressable onPress={() => setSelected(1)}>
          <View style={[{ padding: 5, borderRadius: 2, backgroundColor: "#ffb22f" }, selected == 1 ? { opacity: 1 } : { opacity: 0.5 }]}>
            <Image style={{ width: 20, height: 20 }} source={require("@/assets/icons/thermometer.png")}></Image>
          </View>
        </Pressable>
        <Pressable onPress={() => setSelected(2)}>
          <View style={[{ padding: 5, borderRadius: 2, backgroundColor: "#6ed784" }, selected == 2 ? { opacity: 1 } : { opacity: 0.5 }]}>
            <Image style={{ width: 20, height: 20 }} source={require("@/assets/icons/four-arrows.png")}></Image>
          </View>
        </Pressable>
        <Pressable onPress={() => setSelected(3)}>
          <View style={[{ padding: 5, borderRadius: 2, backgroundColor: "#ff926b" }, selected == 3 ? { opacity: 1 } : { opacity: 0.5 }]}>
            <Image style={{ width: 20, height: 20 }} source={require("@/assets/icons/radar.png")}></Image>
          </View>
        </Pressable>
        <Pressable onPress={() => setSelected(4)}>
          <View style={[{ padding: 5, borderRadius: 2, backgroundColor: "#c290da" }, selected == 4 ? { opacity: 1 } : { opacity: 0.5 }]}>
            <Image style={{ width: 20, height: 20 }} source={require("@/assets/icons/tentacle.png")}></Image>
          </View>
        </Pressable>
        <Pressable onPress={() => setSelected(5)}>
          <View style={[{ padding: 5, borderRadius: 2, backgroundColor: "#81c7e3" }, selected == 5 ? { opacity: 1 } : { opacity: 0.5 }]}>
            <Image style={{ width: 20, height: 20 }} source={require("@/assets/icons/dslr-camera.png")}></Image>
          </View>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({

  titulo: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 5
  }


})