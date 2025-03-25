
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";



const firebaseConfig = {
  apiKey: "AIzaSyDIRiA0TPYmJeRm29FrejN8Sm-rrLCitUc",
  authDomain: "chatapp-d0f6d.firebaseapp.com",
  projectId: "chatapp-d0f6d",
  storageBucket: "chatapp-d0f6d.firebasestorage.app",
  messagingSenderId: "337350235334",
  appId: "1:337350235334:web:f22b948610e8f0fe26b3c7"
};


const app = initializeApp(firebaseConfig);
export const auth = getAuth()
export const db = getFirestore()

