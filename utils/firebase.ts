import { initializeApp } from "@react-native-firebase/app";
import { getFirestore } from "@react-native-firebase/firestore";

//Fixes app error but breaks queries
// import { initializeApp } from "firebase/app";
// import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBpyCcLHBd2garHkY8FtMcRJxykPEZaxoY",
  authDomain: "karalocke-react-native.firebaseapp.com",
  projectId: "karalocke-react-native",
  storageBucket: "karalocke-react-native.firebasestorage.app",
  messagingSenderId: "867427103033",
  appId: "1:867427103033:web:b81e96d09ff6696135b8e8",
  measurementId: "G-CTN6KQVMXJ",
  databaseURL: "",
};

//Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

export { db };
