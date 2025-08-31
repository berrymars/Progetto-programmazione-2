<template>
  <v-container fluid class="pa-6">
    <v-breadcrumbs :items="breadcrumbs" class="px-0 pt-0"></v-breadcrumbs>

    <v-row class="align-center mb-2">
      <v-col
        cols="12"
        md="8"
        class="d-flex flex-column align-center justify-center"
      >
        <h1 class="display-1 font-weight-medium mb-0 text-center">
          {{ divisionName }}
        </h1>
        <p class="subtitle-1 mb-0 mt-4 text-center">
          {{ filteredArtworks.length }} artworks available
        </p>
      </v-col>
      <v-col cols="12" md="4" class="d-flex justify-center pb-0">
        <v-select
          v-model="selectedArtist"
          :items="['Tutti', ...artists]"
          label="Filtra per artista"
          clearable
          dense
          variant="outlined"
          class="artist-select"
        />
      </v-col>
    </v-row>

    <!-- Loading State -->
    <v-row v-if="loading" justify="center">
      <v-col cols="12" class="text-center">
        <v-progress-circular
          indeterminate
          color="deep-purple"
          size="64"
        ></v-progress-circular>
        <p class="mt-4">Loading artworks...</p>
      </v-col>
    </v-row>

    <!-- Artworks Grid -->
    <v-row>
      <v-col
        v-for="art in paginatedArtworks"
        :key="art.id"
        cols="12"
        sm="6"
        md="4"
        lg="3"
      >
        <ArtworkCard :art="art" />
      </v-col>
    </v-row>

    <!-- Empty State -->
    <div v-if="!loading && artworks.length === 0" class="text-center py-8">
      <v-icon size="64" color="grey">mdi-image-off</v-icon>
      <p class="text-h6 mt-4">No artworks found for this division</p>
    </div>

    <!-- Pagination -->
    <v-pagination
      v-if="totalPages > 1"
      v-model="currentPage"
      :length="totalPages"
      class="mt-6"
      @update:model-value="changePage"
    ></v-pagination>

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
import { ref, computed, onMounted, provide, watch } from "vue";
import ArtworkCard from "./ArtworkCard.vue";
import { fetchObjectsByDivision } from "../services";
import { manageCollection } from "../composables/useArtworkCollection";

const { snackbar, snackbarText, snackbarColor, showSnackbar } = manageCollection();

provide("showSnackbar", showSnackbar);

const artworks = ref([]);
const artists = ref([]);
const selectedArtist = ref("Tutti");
const loading = ref(true);
const currentPage = ref(1);
const itemsPerPage = 48;

watch(selectedArtist, () => {
  currentPage.value = 1;
});

const props = defineProps({
  id: String,
});

const divisionName = computed(() => decodeURIComponent(props.id));

const breadcrumbs = computed(() => [
  { title: "Home", to: "/" },
  { title: divisionName.value, disabled: true },
]);

const filteredArtworks = computed(() => {
  if (selectedArtist.value === "Tutti" || !selectedArtist.value) {
    return artworks.value;
  }
  return artworks.value.filter(
    (art) =>
      art.people && art.people[0] && art.people[0].name === selectedArtist.value
  );
});

//porzione delle opere da mostrare nella pagina attuale
const paginatedArtworks = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage;
  const end = start + itemsPerPage;
  return filteredArtworks.value.slice(start, end);
});

const totalPages = computed(() =>
  Math.ceil(filteredArtworks.value.length / itemsPerPage)
);

async function loadArtworks() {
  try {
    loading.value = true;
    const response = await fetchObjectsByDivision(divisionName.value);

    artworks.value = response.data.records.filter((art) => art.primaryimageurl);

    // creo array da set di artisti presenti
    const artistSet = new Set();
    artworks.value.forEach((art) => {
      if (art.people && art.people[0] && art.people[0].name) {
        artistSet.add(art.people[0].name);
      }
    });
    artists.value = Array.from(artistSet).sort();
  } catch (error) {
    console.error("Error loading artworks:", error);
  } finally {
    loading.value = false;
  }
}

function changePage(page) {
  currentPage.value = page;
  window.scrollTo({ top: 0, behavior: "smooth" });
}

onMounted(loadArtworks);
</script>

<!--=========== STYLE ===========-->
<style scoped>
.artist-select {
  max-width: 300px;
  min-width: 180px;
}
</style>
