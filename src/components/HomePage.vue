<template>
  <v-container fluid class="pa-6">
    <div class="text-center my-8 py-2">
      <h1 class="display-1 font-weight-medium mb-4">
        Explore Harvard Art Museums
      </h1>
      <p class="subtitle-1">
        Together, the Divisions of Asian and Mediterranean Art, European and
        American Art, and Modern and Contemporary Art oversee and interpret the
        vast collections of the Harvard Art Museums. To care for these
        collections—approximately 250,000 objects from across the world and
        spanning thousands of years and all media—curatorial divisions are
        organized along geographic and chronological lines.
      </p>
    </div>
    <h2 class="text-center font-weight-medium mb-6">
      Choose a division to explore:
    </h2>

    <!-- caricamento -->
    <v-row v-if="loading" justify="center">
      <v-col cols="12" class="text-center">
        <v-progress-circular
          indeterminate
          color="deep-purple"
          size="64"
        ></v-progress-circular>
        <p class="mt-4">Loading divisions...</p>
      </v-col>
    </v-row>

    <!--visualizzo le divisions -->
    <v-row v-else justify="center">
      <v-col
        v-for="division in divisions"
        :key="division.id"
        cols="12"
        sm="6"
        md="4"
      >
        <v-card
          class="division-card mx-auto"
          hover
          @click="goToDivision(division.name)"
        >
          <v-img
            :src="division.imageUrl"
            :alt="division.name"
            :title="division.name"
            height="200"
            cover
          >
            <template #placeholder>
              <v-row class="fill-height ma-0" align="center" justify="center">
                <v-progress-circular
                  indeterminate
                  color="deep-purple"
                ></v-progress-circular>
              </v-row>
            </template>
          </v-img>
          <v-card-title class="text-h6 text-center">{{
            division.name
          }}</v-card-title>
        </v-card>
      </v-col>
    </v-row>

    <v-snackbar v-model="snackbar" :timeout="3000" :color="snackbarColor">
      {{ snackbarText }}
      <template #actions>
        <v-btn variant="text" @click="snackbar = false">Close</v-btn>
      </template>
    </v-snackbar>
  </v-container>
</template>

<!--=========== SCRIPT ===========-->
<script setup>
import { ref, onMounted, onUnmounted } from "vue";
import { useRouter } from "vue-router";
import { fetchDivisions } from "../services";

const divisions = ref([]);
const loading = ref(true);
const snackbar = ref(false);
const snackbarText = ref("");
const snackbarColor = ref("success");

let isMounted = true;
onUnmounted(() => {
  isMounted = false;
});

const router = useRouter();

function goToDivision(divisionName) {
  router.push(`/division/${encodeURIComponent(divisionName)}`);
}

function showSnackbar(text, color = "success") {
  snackbarText.value = text;
  snackbarColor.value = color;
  snackbar.value = true;
}

onMounted(async () => {
  try {
    const data = await fetchDivisions();
    if (isMounted) divisions.value = data;
  } catch (error) {
    console.error("Error loading divisions:", error);
    if (isMounted) showSnackbar("Error loading divisions", "error");
  } finally {
    if (isMounted) loading.value = false;
  }
});
</script>

<!--=========== STYLE ===========-->
<style scoped>
.division-card:hover {
  transform: translateY(-4px);
}
</style>
