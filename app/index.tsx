import { router } from "expo-router";
import { Image, Pressable, Text, View, Alert, TextInput } from "react-native";
import { database } from '../firebaseConfig';
import { ref, set, get, update, child, onValue } from 'firebase/database';
import React, { useState } from 'react';



export default function Index() {
	const [codigoSala, setCodigoSala] = useState('');
	
	//Função para criar a sala
	async function criarSala(){
		try {
			//Referencia o arquivo do banco de dados, firebaseConfig.js
			const bancoDados = ref(database);
			let salaCriada = false;
			//Caracteres possiveis na geração do ID
			const valores = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
			let ID = '';
			//Loop para garantir q ids não se repitam
			while(!salaCriada){
				ID = '';
				//Gerador
				for(let i = 0; i < 6; i++){
					ID += valores.charAt(Math.floor(Math.random() * valores.length));
				}
				//Ve se o id gerado já esta em uso
				const IDexistente = await get(child(bancoDados, `sessoes/${ID}`));
				//Se não estiver ele vai criar a "sessão"
				if(!IDexistente.exists()){
					await set(ref(database, `sessoes/${ID}`), {
						//id do dispositivo do host, da pra trocar pro login dele
						host: "auth.currentUser.uid",
						//Status da sala
						status: "PREPARAÇÃO",
						//Id da sala
						id: ID,
						//Data da criação da sala, pode ser usado para fechar automaticamente sala a muito tempo abertas
						data: Date.now()
					});
					salaCriada = true;
				}
			}
			router.push('/(tabs)/mapa');
			return ID;
		}
		catch(error){
			Alert.alert("Erro.", "Erro ao criar a sala, tente novamente.");
		}
	}
	
	//Função para entrar na sala
	async function entrarSala(){
		//joga tudo pra maiusculo
		const ID = codigoSala.trim().toUpperCase();
		//pra avisar para o usuario q tem q ter 6 caracteres
		if(ID.length !== 6){
			Alert.alert("Atenção", "Codigo deve ter 6 caracteres.");
			return;
		}
		try{
			//referencia o banco
			const bancoDados = ref(database);
			//ve se existe uma sala com o id inserido
			const salaCriada = await get(child(bancoDados, `sessoes/${ID}`));
			if(!salaCriada.exists()){
				Alert.alert("Erro", "Sala inexistente");
				return;
			}
			
			//Se insere na sessão
			await update(ref(database), { 
				[`sessoes/${ID}/jogadores/${"nomeUsuario"}`]: {
					id: ID,
				}
			});
			router.push("/(tabs)/mapa");
		}
		catch(error){
			Alert.alert("Erro", "Tente novamente.");
		}
	}
	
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
      
      <Pressable onPress={criarSala} style={{ backgroundColor: '#466cbc', padding: 10, borderRadius: 10 }}>
      	<Text style={{ color: 'white', fontWeight: 'bold', fontSize: 16 }}>Criar uma Sala</Text>
      </Pressable>
      
      <Pressable onPress={entrarSala} style={{ backgroundColor: '#466cbc', padding: 10, borderRadius: 10 }}>
      	<Text style={{ color: 'white', fontWeight: 'bold', fontSize: 16 }}>Entrar em uma sala</Text>
      </Pressable>
      
      <TextInput style={{height: 50}} placeholder="Código da Sala" maxLength={6} value={codigoSala} onChangeText={setCodigoSala}/>
      
    </View>
  );
}
