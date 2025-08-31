<template>
<v-row justify="center" class="mt-4">
  <v-col cols="12" md="8">
    <v-card class="pa-6" elevation="2">
      <v-form @submit.prevent="submitFeedback" ref="form">
        <v-text-field
          v-model="name"
          label="Your name"
          :rules="nameRules"
          required
          variant="outlined"
          class="mb-4"
        ></v-text-field>

        <v-textarea
          v-model="comment"
          label="Your feedback"
          :rules="commentRules"
          required
          variant="outlined"
          rows="4"
          class="mb-4"
        ></v-textarea>

        <v-btn
          type="submit"
          color="deep-purple"
          size="large"
          :loading="submitting"
          :disabled="!isFormValid"
        >
          <v-icon>mdi-send</v-icon>
          Submit Feedback
        </v-btn>
      </v-form>
    </v-card>
  </v-col>

  <v-snackbar v-model="snackbar" :timeout="4000" :color="snackbarColor">
    {{ snackbarText }}
    <template #actions>
      <v-btn variant="text" @click="snackbar = false">Close</v-btn>
    </template>
  </v-snackbar>
</v-row>
</template>


<!--=========== SCRIPT ===========-->
<script setup>
import { ref, computed } from "vue";
import { db } from "../main";
import { collection, addDoc } from "firebase/firestore";

const name = ref("");
const comment = ref("");
const submitting = ref(false);
const snackbar = ref(false);
const snackbarText = ref("");
const snackbarColor = ref("success");

const nameRules = [
(v) => !!v || "Name is required",
(v) => (v && v.length >= 2) || "Name must be at least 2 characters",
];
const commentRules = [
(v) => !!v || "Feedback is required",
(v) => (v && v.length >= 5) || "Feedback must be at least 5 characters",
];

const form = ref(null);

const isFormValid = computed(
() => (name.value?.length ?? 0) >= 2 && (comment.value?.length ?? 0) >= 5
);

async function submitFeedback() {
if (!isFormValid.value) return;

submitting.value = true;
try {
  await addDoc(collection(db, "feedback"), {
    name: name.value,
    comment: comment.value,
    created: new Date(),
  });

  name.value = "";
  comment.value = "";
  form.value?.reset();
  showSnackbar("Thank you for your feedback!", "success");
} catch (error) {
  console.error("Error submitting feedback:", error);
  showSnackbar("Error submitting feedback. Please try again.", "error");
} finally {
  submitting.value = false;
}
}

function showSnackbar(text, color = "success") {
snackbarText.value = text;
snackbarColor.value = color;
snackbar.value = true;
}
</script>