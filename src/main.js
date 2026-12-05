import { createApp, h } from 'vue';
import AppShell from './components/AppShell.vue';
import HomePage from './pages/HomePage.vue';
import CatalogPage from './pages/CatalogPage.vue';
import FilmPage from './pages/FilmPage.vue';
import RoomPage from './pages/RoomPage.vue';
import ProfilePage from './pages/ProfilePage.vue';
import ComponentsPage from './pages/ComponentsPage.vue';
import FriendsPage from './pages/FriendsPage.vue';
import '../assets/css/core.css';
import '../assets/css/ui.css';
import '../assets/css/pages.css';
import '../assets/css/social-shell.css';

const pages = { home: HomePage, catalog: CatalogPage, film: FilmPage, room: RoomPage, profile: ProfilePage, friends: FriendsPage, components: ComponentsPage };
const page = document.body.dataset.page;
createApp({
  components: { AppShell },
  render() { return h(AppShell, { page }, { default: () => h(pages[page]) }); },
}).mount('#app');
