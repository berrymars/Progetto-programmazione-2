<template>
  <v-container fluid class="pa-6">
    <v-breadcrumbs :items="breadcrumbs" class="px-0 pt-0"></v-breadcrumbs>

    <div class="text-center mb-8">
      <h1 class="display-1 font-weight-medium mb-4">
        Welcome to the Harvard Art Explorer!
      </h1>
    </div>

    <v-row justify="center" class="mt-4">
      <v-col cols="12" md="8">
        <v-card class="pa-6" elevation="2">
          <div class="text-center">
            <p class="text-body-1 mb-4">
              This project aims to create a simple way to explore the vast
              collection of paintings at the Harvard Art Museums. You can
              discover masterpieces by numerous artists, divided into three main
              groups based on chronological and geographical coordinates:
            </p>
            <ul class="text-body-1 mb-4">
              <li>Division of Asian and Mediterranean Art</li>
              <li>Division of European and American Art</li>
              <li>Division of Modern and Contemporary Art</li>
            </ul>
            <p class="text-body-1 mb-4">
              You can also filter artworks by artist, view details of each
              artwork, and save your favorites to your personal collection.
            </p>
          </div>
        </v-card>
      </v-col>
    </v-row>

    <v-row justify="center" class="mt-8">
      <v-col cols="12" md="8">
        <v-card class="pa-6 text-center" elevation="2">
          <v-card-title class="text-h5 mb-4"
            >Send us your feedback</v-card-title
          >
          <v-card-text>
            <p class="text-body-1 mb-4">
              We'd love to hear your thoughts about the Harvard Art Explorer.<br />
              Give us your feedback, suggestions, or report any issues so we can
              improve the experience for everyone.
            </p>
          </v-card-text>
          <FeedbackForm />
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<!--=========== SCRIPT ===========-->
<script setup>
import FeedbackForm from "./FeedbackForm.vue";
const breadcrumbs = [
  { title: "Home", to: "/" },
  { title: "About", disabled: true },
];
</script>

<!--=========== STYLE ===========-->
<style scoped>
ul {
  list-style-type: none;
  padding: 0;
}
</style>
