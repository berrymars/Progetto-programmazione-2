// Firebase (Firestore compat a livello App)
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// Sostituisci con la tua configurazione Firebase
const firebaseConfig = {
  apiKey: "AIzaSyAwXWoe2oXSSpmFR9Fjsn2oewiOj5Q3UrA",
  authDomain: "progettoesame2025.firebaseapp.com",
  projectId: "progettoesame2025",
  storageBucket: "progettoesame2025.firebasestorage.app",
  messagingSenderId: "341389720625",
  appId: "1:341389720625:web:58a3ac98d1819cbd2a2910",
};

const fbApp = initializeApp(firebaseConfig);
export const db = getFirestore(fbApp);

import router from './router.js'

// Vuetify
import { createApp } from 'vue'
import '@mdi/font/css/materialdesignicons.css'
import App from './App.vue'


import 'vuetify/styles'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'


const vuetify = createVuetify({
  components,
  directives,
})

createApp(App).use(router).use(vuetify).mount('#app')