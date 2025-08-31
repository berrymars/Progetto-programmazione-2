<template>
  <v-container fluid class="pa-6">
    <v-breadcrumbs :items="breadcrumbs" class="px-0 pt-0"></v-breadcrumbs>

    <v-row v-if="loading" align="center" justify="center" class="loading-row">
      <v-col cols="12" class="d-flex flex-column align-center justify-center">
        <v-progress-circular indeterminate color="primary" size="64" />
        <p class="mt-4">Loading artwork details...</p>
      </v-col>
    </v-row>

    <v-row v-else>
      <v-col cols="12" class="text-center mb-4">
        <h1 class="display-1 font-weight-light">
          {{ art.title || "Untitled" }}
        </h1>
      </v-col>

      <v-col cols="12" md="6" order="2" order-md="1">
        <v-card class="pa-4 rounded-lg elevation-2">
          <v-card-title class="text-h5 text-center pb-2"
            >Artwork Details</v-card-title
          >
          <v-divider class="mb-4"></v-divider>

          <div>
            <v-row class="mb-3">
              <v-col cols="4" class="font-weight-bold">Artist:</v-col>
              <v-col cols="8">
                <span v-if="art.people && art.people[0]">
                  {{ art.people[0].name }}</span
                >
                <span v-else>Unknown Artist</span>
              </v-col>
            </v-row>

            <v-row
              class="mb-3"
              v-if="art.people && art.people[0] && art.people[0].birthplace"
            >
              <v-col cols="4" class="font-weight-bold"
                >Artist's Birthplace:</v-col
              >
              <v-col cols="8">{{ art.people[0].birthplace }}</v-col>
            </v-row>

            <v-row class="mb-3" v-if="art.dated">
              <v-col cols="4" class="font-weight-bold">Date:</v-col>
              <v-col cols="8">{{ art.dated }}</v-col>
            </v-row>

            <v-row class="mb-3" v-if="art.period">
              <v-col cols="4" class="font-weight-bold">Period:</v-col>
              <v-col cols="8">{{ art.period }}</v-col>
            </v-row>

            <v-row class="mb-3" v-if="art.division">
              <v-col cols="4" class="font-weight-bold">Division:</v-col>
              <v-col cols="8">
                <span
                  class="cursor-pointer text-decoration-underline text-deep-purple division-link"
                  @click="goToDivision(art.division)"
                >
                  {{ art.division }}
                </span>
              </v-col>
            </v-row>

            <v-row class="mb-3" v-if="art.medium">
              <v-col cols="4" class="font-weight-bold">Medium:</v-col>
              <v-col cols="8">{{ art.medium }}</v-col>
            </v-row>

            <v-row class="mb-3" v-if="art.dimensions">
              <v-col cols="4" class="font-weight-bold">Dimensions:</v-col>
              <v-col cols="8">{{ art.dimensions }}</v-col>
            </v-row>
          </div>

          <v-divider class="my-4"></v-divider>

          <div class="mb-4">
            <h3 class="text-h6 text-center mb-2">Description</h3>
            <p class="text-body-1 text-center">
              {{ art.description || "no description available" }}
            </p>
          </div>
        </v-card>

        <div class="d-flex justify-center align-center mt-6">
          <v-btn
            :color="isSaved ? 'red' : 'deep-purple'"
            :variant="isSaved ? 'elevated' : 'outlined'"
            @click="toggleSaveArtwork"
          >
            <v-icon left>{{
              isSaved ? "mdi-heart" : "mdi-heart-outline"
            }}</v-icon>
            {{ isSaved ? "Remove from Collection" : "Save to Collection" }}
          </v-btn>
        </div>
      </v-col>

      <v-col
        cols="12"
        md="6"
        order="1"
        order-md="2"
        class="d-flex justify-center"
      >
        <div class="d-flex align-center justify-center artwork-image-container">
          <div
            v-if="art.primaryimageurl && !imgError"
            class="w-100 h-100 position-relative"
          >
            <v-img
              :src="art.primaryimageurl"
              :alt="art.title || 'Untitled'"
              :title="art.title || 'Untitled'"
              max-width="500"
              max-height="600"
              contain
              class="rounded-lg elevation-1"
              @load="imgLoading = false"
              @error="
                imgError = true;
                imgLoading = false;
              "
            >
              <template #placeholder>
                <div
                  v-if="imgLoading"
                  class="d-flex flex-column align-center justify-center w-100 h-100"
                >
                  <v-progress-circular
                    indeterminate
                    color="deep-purple"
                    size="64"
                  />
                  <p class="mt-4">Loading image...</p>
                </div>
              </template>
            </v-img>
          </div>
          <div
            v-else
            class="d-flex flex-column align-center justify-center bg-grey-lighten-3 rounded-lg img-error-container"
          >
            <div class="text-center">
              <v-icon size="64" color="grey">mdi-image-off</v-icon>
              <p class="text-h8 mt-4">Image not available</p>
            </div>
          </div>
        </div>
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
import { ref, computed, onMounted } from "vue";
import { useRouter, useRoute } from "vue-router";
import { manageCollection } from "../composables/useArtworkCollection";
import { fetchObjectById } from "../services";

const props = defineProps(["id"]);
const art = ref({});
const loading = ref(true);
const imgError = ref(false);
const imgLoading = ref(true);

const {
  checkIfSaved,
  saveArtwork,
  removeArtwork,
  snackbar,
  snackbarText,
  snackbarColor,
  showSnackbar,
} = manageCollection();
const isSaved = ref(false);

const router = useRouter();
const route = useRoute();

const breadcrumbs = computed(() => {
  const crumbs = [{ title: "Home", to: "/" }];
  if (route.query.from === "division" && route.query.division) {
    crumbs.push({
      title: route.query.division,
      to: `/division/${encodeURIComponent(route.query.division)}`,
    });
  } else if (route.query.from === "collection") {
    crumbs.push({
      title: "My Collection",
      to: "/collection",
    });
  } else if (art.value.division) {
    // se non provengo da quelle route mostra divisione se presente
    crumbs.push({
      title: art.value.division,
      to: `/division/${encodeURIComponent(art.value.division)}`,
    });
  }
  crumbs.push({
    title: art.value.title || "Artwork",
    disabled: true,
  });
  return crumbs;
});

async function loadArtwork() {
  try {
    loading.value = true;
    const response = await fetchObjectById(props.id);
    art.value = response.data;
    imgError.value = false;
    imgLoading.value = !!art.value.primaryimageurl;
    isSaved.value = await checkIfSaved(art.value.id);
  } catch (error) {
    console.error("Error loading artwork:", error);
    showSnackbar("Error loading artwork details", "error");
  } finally {
    loading.value = false;
  }
}

async function toggleSaveArtwork() {
  if (isSaved.value) {
    const ok = await removeArtwork(art.value);
    if (ok) isSaved.value = false;
  } else {
    const ok = await saveArtwork(art.value);
    if (ok) isSaved.value = true;
  }
}

function goToDivision(divisionName) {
  if (divisionName) {
    router.push(`/division/${encodeURIComponent(divisionName)}`);
  }
}

onMounted(loadArtwork);
</script>

<!--=========== STYLE ===========-->
<style scoped>
.division-link:hover {
  color: #311b92 !important;
}
.loading-row {
  height: 400px;
}
.artwork-image-container {
  width: 500px;
  height: 600px;
  position: relative;
}

.img-error-container {
  width: 500px;
  height: 600px;
  color: #888;
  z-index: 2;
}
</style>
