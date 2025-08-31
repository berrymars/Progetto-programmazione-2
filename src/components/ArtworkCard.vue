<template>
  <v-card class="artwork-card mx-auto" max-width="300">
    <v-img
      :src="art.primaryimageurl"
      :alt="art.title || 'Untitled'"
      :title="art.title || 'Untitled'"
      height="200"
      cover
      class="cursor-pointer"
      @click="
        $router.push(
          `/division/${encodeURIComponent(art.division)}/artwork/${art.id}`
        )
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
        $router.push(
          `/division/${encodeURIComponent(art.division)}/artwork/${art.id}`
        )
      "
      
    >
      {{ art.title || "Untitled" }}
    </v-card-title>

    <v-card-subtitle>
      {{ art.people && art.people[0] ? art.people[0].name : "Unknown Artist" }}
    </v-card-subtitle>

    <v-card-actions>
      <v-btn
        :color="isSaved ? 'red' : 'deep-purple'"
        :variant="isSaved ? 'outlined' : 'outlined'"
        size="small"
        @click="toggleSaveArtwork"
      >
        <v-icon>{{
          isSaved ? "mdi-heart-remove" : "mdi-heart-outline"
        }}</v-icon>
        {{ isSaved ? "Remove" : "Save" }}
      </v-btn>
      <v-spacer></v-spacer>
      <v-btn
        color="deep-purple"
        variant="text"
        size="small"
        @click="
          $router.push(
            `/division/${encodeURIComponent(art.division)}/artwork/${art.id}`
          )
        "
      >
        View Details
      </v-btn>
    </v-card-actions>
  </v-card>
</template>

<!--=========== SCRIPT ===========-->
<script setup>
import { ref, onMounted, watch, inject } from "vue";
import { manageCollection } from "../composables/useArtworkCollection";
const { checkIfSaved, saveArtwork, removeArtwork } = manageCollection();

const props = defineProps(["art"]);
const emit = defineEmits(["save-artwork", "remove-artwork"]);

const isSaved = ref(false);
const showSnackbar = inject("showSnackbar", null);

async function toggleSaveArtwork() {
  if (isSaved.value) {
    const ok = await removeArtwork(props.art);
    if (ok) {
      isSaved.value = false;
      emit("remove-artwork", props.art);
      if (showSnackbar)
        showSnackbar("Artwork removed from your collection!", "warning");
    }
  } else {
    const ok = await saveArtwork(props.art);
    if (ok) {
      isSaved.value = true;
      emit("save-artwork", props.art);
      if (showSnackbar)
        showSnackbar("Artwork saved to your collection!", "success");
    }
  }
}

async function updateSaved() {
  // Usa l'ID corretto dell'artwork
  const artworkId = props.art.artworkId || props.art.id;
  isSaved.value = await checkIfSaved(artworkId);
}

onMounted(updateSaved);
watch(() => props.art.id, updateSaved);
</script>

<!--=========== STYLE ===========-->
<style scoped>

.artwork-card:hover {
  transform: translateY(-2px);
}
</style>
