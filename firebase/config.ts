import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyCrGUmEsRJOOWgxTePLxn9llWoRkJMxH1g",
  authDomain: "byher-mobile.firebaseapp.com",
  projectId: "byher-mobile",
  storageBucket: "byher-mobile.firebasestorage.app",
  messagingSenderId: "579185415812",
  appId: "1:579185415812:web:bc2d0d77f3a4872091d4d1",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
