import { createRouter, createWebHashHistory } from "vue-router";
import HomePage from "./components/HomePage.vue";
import DivisionPage from "./components/DivisionPage.vue";
import ArtworkDetailPage from "./components/ArtworkDetailPage.vue";
import MyCollection from "./components/MyCollection.vue";
import AboutPage from "./components/AboutPage.vue";

const routes = [
  { 
    path: "/", component: HomePage 
  },
  { 
    path: "/division/:id", 
    component: DivisionPage, 
    props: true 
  },
  {
    path: "/division/:division/artwork/:id",
    component: ArtworkDetailPage,
    props: true,
  },
  {
    path: "/collection/artwork/:id",
    component: ArtworkDetailPage,
    props: true,
  },
  { 
    path: "/collection", 
    component: MyCollection 
  },
  { path: "/about", 
    component: AboutPage 
  },
];

const router = createRouter({
  history: createWebHashHistory(),
  routes,
});

export default router;
