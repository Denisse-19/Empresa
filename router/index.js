import { createRouter, createWebHistory } from 'vue-router'
import LoginF from '../src/LoginF.vue'
import Registro from '../src/components/Registro.vue'

const routes = [
  { path: '/', component: LoginF },
  { path: '/registro', component: Registro }
]

export default createRouter({
  history: createWebHistory(),
  routes
})