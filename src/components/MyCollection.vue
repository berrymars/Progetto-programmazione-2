<template>
  <v-container fluid class="pa-6">
    <v-breadcrumbs :items="breadcrumbs" class="px-0 pt-0"></v-breadcrumbs>

    <div class="text-center mb-6">
      <h1 class="display-1 font-weight-medium mb-4">My Collection</h1>
      <p class="subtitle-1 text--secondary">
        {{ savedArtworks.length }} saved artworks
      </p>
    </div>

    <!-- caricamento -->
    <v-row v-if="loading" justify="center">
      <v-col cols="12" class="text-center">
        <v-progress-circular
          indeterminate
          color="deep-purple"
          size="64"
        ></v-progress-circular>
        <p class="mt-4">Loading your collection...</p>
      </v-col>
    </v-row>

    <!-- collection -->
    <v-row v-else>
      <v-col
        v-for="item in savedArtworks"
        :key="item.id"
        cols="12"
        sm="6"
        md="4"
        lg="3"
      >
        <v-card class="artwork-card mx-auto" max-width="100%">
          <v-img
            :src="item.primaryimageurl"
            :alt="item.title || 'Untitled'"
            :title="item.title || 'Untitled'"
            height="200"
            cover
            class="cursor-pointer"
            @click="
              $router.push({
                path: `/collection/artwork/${item.artworkId}`,
                query: { from: 'collection' },
              })
            "
          >
            <template #placeholder>
              <v-row class="fill-height ma-0" align="center" justify="center">
                <v-progress-circular
                  indeterminate
                  color="deep-purple"
                ></v-progress-circular>
              </v-row>
            </template>
            <template #error>
              <v-row class="fill-height ma-0" align="center" justify="center">
                <div class="text-center">
                  <v-icon size="48" color="grey">mdi-image-off</v-icon>
                  <p class="text-caption mt-2">Image not available</p>
                </div>
              </v-row>
            </template>
          </v-img>

          <v-card-title
            class="text-subtitle-1 cursor-pointer"
            @click="
              $router.push({
                path: `/collection/artwork/${item.artworkId}`,
                query: { from: 'collection' },
              })
            "
          >
            {{ item.title || "Untitled" }}
          </v-card-title>

          <v-card-subtitle>
            {{ item.artist }}
          </v-card-subtitle>

          <v-card-actions>
            <v-btn
              color="red"
              variant="outlined"
              size="small"
              @click="removeFromCollection(item.id)"
            >
              <v-icon>mdi-heart-remove</v-icon>
              Remove
            </v-btn>
            <v-spacer></v-spacer>
            <v-btn
              color="deep-purple"
              variant="text"
              size="small"
              @click="
                $router.push({
                  path: `/collection/artwork/${item.artworkId}`,
                  query: { from: 'collection' },
                })
              "
            >
              View Details
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-col>
    </v-row>

    <!-- Collection vuota -->
    <div v-if="!loading && savedArtworks.length === 0" class="text-center py-8">
      <v-icon size="64" color="grey">mdi-heart-outline</v-icon>
      <p class="text-h6 mt-4">Your collection is empty</p>
      <p class="text-body-2">
        Start exploring and saving artworks you love!
      </p>
      <v-btn color="deep-purple" class="mt-4" @click="$router.push('/')">
        Explore Artworks
      </v-btn>
    </div>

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
import { ref, onMounted } from "vue";
import { db } from "../main";
import { manageCollection } from "../composables/useArtworkCollection";
import { collection, getDocs } from "firebase/firestore";

const savedArtworks = ref([]);
const loading = ref(true);
const { removeArtwork, snackbar, snackbarText, snackbarColor } =
  manageCollection();
const breadcrumbs = [
  { title: "Home", to: "/" },
  { title: "My Collection", disabled: true },
];

// carica gli elementi della collezione
async function loadCollection() {
  try {
    loading.value = true;
    const querySnapshot = await getDocs(collection(db, "savedArtworks"));
    const artworks = [];
    querySnapshot.forEach((docSnap) => {
      artworks.push({
        id: docSnap.id,
        ...docSnap.data(),
      });
    });
    // ordina in base ai più recenti
    artworks.sort((a, b) => b.savedAt.toMillis() - a.savedAt.toMillis());
    savedArtworks.value = artworks;
  } catch (error) {
    console.error("Error loading collection:", error);
    // snackbar per errori di caricamento
    snackbarText.value = "Error loading collection";
    snackbarColor.value = "error";
    snackbar.value = true;
  } finally {
    loading.value = false;
  }
}

// rimuovi opera dalla collezione
async function removeFromCollection(docId) {
  const item = savedArtworks.value.find((i) => i.id === docId);
  if (!item) return;
  // passa l'oggetto completo di firestore
  const ok = await removeArtwork(item);
  if (ok) {
    savedArtworks.value = savedArtworks.value.filter((i) => i.id !== docId);
  }
}

onMounted(loadCollection);
</script>

<!--=========== STYLE ===========-->
<style scoped>
.artwork-card {
  transition: transform 0.2s;
}

.artwork-card:hover {
  transform: translateY(-2px);
}
</style>
