import NewsList from './components/NewsList.vue'
import EditorLayout from './components/EditorLayout.vue'
[
  { path: '/', component: NewsList },
  { path: '/editor', component: EditorLayout },
  { path: '/editor/:id', component: EditorLayout }
]