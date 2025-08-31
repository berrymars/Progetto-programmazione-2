<template>
  <v-app>
    <!-- NAVIGATION DRAWER -->
    <v-navigation-drawer
      v-model="drawer"
      location="right"
      temporary
      class="d-sm-none"
    >
      <v-list>
        <v-list-item to="/collection" @click="drawer = false">
          <v-list-item-title>My Collection</v-list-item-title>
        </v-list-item>
        <v-list-item to="/about" @click="drawer = false">
          <v-list-item-title>About</v-list-item-title>
        </v-list-item>
      </v-list>
    </v-navigation-drawer>

    <!-- APP BAR -->
    <v-app-bar app color="deep-purple" dark>
      <v-row class="w-100 align-center">

        <!-- mobile -->
        <v-col cols="12" class="d-flex align-center d-sm-none">
          <v-toolbar-title
            @click="goHome"
            class="pl-2 text-center cursor-pointer "
            >Harvard Art Explorer</v-toolbar-title
          >
          <v-btn icon @click="drawer = true">
            <v-icon>mdi-menu</v-icon>
          </v-btn>
        </v-col>
        <!-- tablet/desktop -->
        <v-col class="d-none d-sm-flex align-center">
          <v-toolbar-title
            @click="goHome"
            class="pl-2 text-left cursor-pointer"
            >Harvard Art Explorer</v-toolbar-title
          >
          <v-spacer></v-spacer>
          <v-btn to="/collection" variant="text">My Collection</v-btn>
          <v-btn to="/about" variant="text">About</v-btn>
        </v-col>
      </v-row>
    </v-app-bar>

    <!-- CONTENUTO -->
    <v-main>
      <router-view />
    </v-main>
  </v-app>
</template>

<!--=========== SCRIPT ===========-->
<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router"; 

const drawer = ref(false);

const router = useRouter();
function goHome() {
  router.push("/");
}
</script>
