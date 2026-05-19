import { View, Text, Image, StyleSheet} from 'react-native';
import { StatusBar } from 'expo-status-bar';

export default function App(){
  return(
    <View style={{alignItems: 'center', flex: 0}}>

      <Image
        source={require('../../assets/images/simone.png')}
        resizeMode='contain'
        style={{width: 300, height: 300}}
      />

      <Text>TO DO.......</Text>

      <StatusBar style='auto'/>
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