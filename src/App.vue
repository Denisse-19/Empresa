<template>  
  <LoginF v-if="!autenticado" @login-ok="onLoginSuccess"/>

  <div v-else>
    <nav 
      class="menu" 
      role='navigation' 
      id="main_nav" 
      :class="{ 'force-hide': menuOculto }"
      @mouseleave="restablecerMenu"
    >
    <ol>
      <li class="menu-item" aria-haspopup="true">
        <a href="#0">Ventas</a>
        <ol class="sub-menu" aria-label="submenu">
          <li class="menu-item"><a href="#0" @click.prevent="handleSubmenuClick('ResumenVentas', $event)">Ventas Semanales</a></li>
          <li class="menu-item"><a href="#0" @click.prevent="handleSubmenuClick('PedidosconSaldo', $event)">Seguimiento de Clientes</a></li>
          <li class="menu-item"><a href="#0" @click.prevent="handleSubmenuClick('ComparaVentas', $event)">Comparativa</a></li>

        </ol>
      </li>

      <li class="menu-item" aria-haspopup="true">
        <a href="#0">Compras</a>
        <ol class="sub-menu" aria-label="submenu">
          <li class="menu-item"><a href="#0" @click.prevent="handleSubmenuClick('ComprasEstados', $event)">Estados de Cuenta</a></li>
          <li class="menu-item"><a href="#0" @click.prevent="handleSubmenuClick('ComprasBackorders', $event)">Backorers</a></li>        
        </ol>      
      </li>
      
      <li class="menu-item" aria-haspopup="true">
        <a href="#0">MEZCLADO</a>
        <ol class="sub-menu" aria-label="submenu">
          <li class="menu-item"><a href="#0" @click.prevent="handleSubmenuClick('ProgramaMezclado', $event)">Programación</a></li>          
        </ol>
      </li>

      <li class="menu-item" aria-haspopup="true">
        <a href="#0">EVA</a>
        <ol class="sub-menu" aria-label="submenu">
          <li class="menu-item"><a href="#0" @click.prevent="handleSubmenuClick('EvaProgramacion', $event)">Programación</a></li>
          <li class="menu-item"><a href="#0" @click.prevent="handleSubmenuClick('EvaProduccion', $event)">Producción por Hora</a></li>        
        </ol>
      </li>

      <li class="menu-item" aria-haspopup="true">
        <a href="#0">SUELA</a>
        <ol class="sub-menu" aria-label="submenu">
          <li class="menu-item"><a href="#0" @click.prevent="handleSubmenuClick('ProgramaSuela', $event)">Programación</a></li>
          <li class="menu-item"><a href="#0" @click.prevent="handleSubmenuClick('SuelaProduccion', $event)">Producción por Hora</a></li>        
        </ol>
      </li>

      <li class="menu-item">
        <a href="#0">Ayuda</a>
        <ol class="sub-menu" aria-label="submenu">
          <li class="menu-item"><a href="#0" @click.prevent="handleLogoutClick($event)">Cerrar Sesión</a></li>        
        </ol>
      </li>
    </ol>
  </nav>
  
  <ResumenVentas v-if="opcionSeleccionada === 'ResumenVentas'"/>
  <PedidosconSaldo v-if="opcionSeleccionada === 'PedidosconSaldo'"/>
  <ProgramaSuela v-if="opcionSeleccionada === 'ProgramaSuela'"/>
  <ProgramaMezclado v-if="opcionSeleccionada === 'ProgramaMezclado'"/>
  
  </div>
</template>

<script>
import LoginF from './LoginF.vue'
import ProgramaSuela from './components/ProgramaSuela.vue'
import ResumenVentas from './components/ResumenVentas.vue'
import Registro from './components/Registro.vue';
import ProgramaMezclado from './components/ProgramaMezclado.vue';
import PedidosconSaldo from './components/PedidosconSaldo.vue';

export default {
  components: {
    LoginF,
    ProgramaSuela,
    PedidosconSaldo,
    ResumenVentas,
    ProgramaMezclado,
    Registro
  },
  data() {
    return {
      titulo: 'Dashboard Expandidos',
      opcionSeleccionada: '',
      autenticado: false,
      menuOculto: false 
    }
  },
  methods: {
    seleccionaOpcion(opcion) {
      this.opcionSeleccionada = opcion;      
    }, 
    handleSubmenuClick(opcion, event) {
      // 1. Si la opción está vacía o no definida, no cambia la vista pero sí cierra el menú
      if (opcion) {
        this.seleccionaOpcion(opcion);
      }
      
      // 2. Oculta el menú inmediatamente
      this.menuOculto = true;

      // 3. Quita el foco del teclado/cursor
      event.target.blur();
      document.activeElement?.blur();
    },
    handleLogoutClick(event) {
      // Forzar cierre del menú antes de desloguear
      this.menuOculto = true;
      event.target.blur();
      
      // Ejecutar el logout normal
      this.logout();
    },
    restablecerMenu() {
      // Al salir el mouse del nav, el menú vuelve a estar disponible para abrirse con normalidad
      this.menuOculto = false;
    },
    logout() {
      localStorage.removeItem('token');
      this.autenticado = false;
      this.opcionSeleccionada = '';
    },
    onLoginSuccess() {
      this.autenticado = true;
    }
  },
  mounted() {
    this.autenticado = true;
  }
}
</script>

<style scoped>
/* Esta regla asegura que se colapse el diseño de CSS sin importar el estado del mouse */
.menu.force-hide .sub-menu {
  display: none !important;
  visibility: hidden !important;
  opacity: 0 !important;
}
</style>
