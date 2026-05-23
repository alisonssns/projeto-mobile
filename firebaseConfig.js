import { initializeApp, getApps, getApp } from "firebase/app";
import { getDatabase } from "firebase/database";

//Mudar as informações
const firebaseConfig = {
  apiKey: "AIzaSyDt40PGXUFeOUfKIYieRUwY_SDcBoJ80dw",
  authDomain: "teste-7ce87.firebaseapp.com",
  projectId: "teste-7ce87",
  storageBucket: "teste-7ce87.firebasestorage.app",
  messagingSenderId: "937511126118",
  appId: "1:937511126118:web:44a3fe6b68afd78323d9a7",
  databaseURL: "https://teste-7ce87-default-rtdb.firebaseio.com/" 
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

export const database = getDatabase(app);
