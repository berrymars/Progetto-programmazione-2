import { ref, unref } from "vue";
import { db } from "../main";
import {
  collection,
  getDocs,
  addDoc,
  deleteDoc,
  doc,
  query,
  where,
} from "firebase/firestore";

export function manageCollection() {
  const snackbar = ref(false);
  const snackbarText = ref("");
  const snackbarColor = ref("success");

  function showSnackbar(text, color = "success") {
    snackbarText.value = text;
    snackbarColor.value = color;
    snackbar.value = true;
  }

  async function checkIfSaved(artworkId) {
    const q = query(
      collection(db, "savedArtworks"),
      where("artworkId", "==", artworkId)
    );
    const querySnapshot = await getDocs(q);
    return !querySnapshot.empty;
  }

  async function saveArtwork(art) {
    try {
      await addDoc(collection(db, "savedArtworks"), {
        artworkId: art.id,
        title: art.title,
        artist: art.people && art.people[0] ? art.people[0].name : "Unknown",
        primaryimageurl: art.primaryimageurl,
        division: art.division,
        savedAt: new Date(),
      });
      showSnackbar("Artwork saved to your collection!", "success");
    } catch (error) {
      showSnackbar("Error saving artwork", "error");
      return false;
    }
    return true;
  }

  async function removeArtwork(art) {
    // Chiedi conferma prima di procedere
    const confirmed = window.confirm(
      "Are you sure you want to remove this artwork from your collection?"
    );
    if (!confirmed) return false;
    try {
      // Se l'oggetto ha artworkId, è un documento dalla collezione (My Collection)
      if (art.artworkId) {
        // Questo è un documento salvato, usa l'ID del documento Firestore
        await deleteDoc(doc(db, "savedArtworks", unref(art.id)));
      } else {
        // Questo è un artwork dall'API, cerca il documento corrispondente usando l'artworkId
        const artworkId = unref(art.id);
        const q = query(
          collection(db, "savedArtworks"),
          where("artworkId", "==", artworkId)
        );
        const querySnapshot = await getDocs(q);
        for (const docSnap of querySnapshot.docs) {
          await deleteDoc(doc(db, "savedArtworks", docSnap.id));
        }
      }
      showSnackbar("Artwork removed from your collection!", "warning");
      return true;
    } catch (error) {
      console.error("Error removing artwork:", error);
      showSnackbar("Error removing artwork", "error");
      return false;
    }
  }

  return {
    snackbar,
    snackbarText,
    snackbarColor,
    showSnackbar,
    checkIfSaved,
    saveArtwork,
    removeArtwork,
  };
}
