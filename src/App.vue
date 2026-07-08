<template>
  <LoginF v-if="!autenticado" @login-ok="onLoginSuccess"/>

  <div v-else>
    <nav 
      :key="menuKey"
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
            <li class="menu-item"><a href="#0" @click.prevent="handleSubmenuClick('PedidosconSaldo', $event)">Saldo de Clientes</a></li>
            <li class="menu-item"><a href="#0" @click.prevent="handleSubmenuClick('SeguimentoClientes', $event)">Seguimiento de Clientes</a></li>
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
            <li class="menu-item"><a href="#0" @click.prevent="handleSubmenuClick('ProgramaEva', $event)">Programación</a></li>
            <li class="menu-item"><a href="#0" @click.prevent="handleSubmenuClick('EvaProduccion', $event)">Producción por Hora</a></li>        
          </ol>
        </li>

        <li class="menu-item" aria-haspopup="true">
          <a href="#0">SUELA</a>
          <ol class="sub-menu" aria-label="submenu">
            <li class="menu-item"><a href="#0" @click.prevent="handleSubmenuClick('SeguimientoSuela', $event)">Producción Diaria</a></li>        
            <li class="menu-item"><a href="#0" @click.prevent="handleSubmenuClick('ProgramaSuela', $event)">Programa</a></li>            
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
    <ComparaVentas v-if="opcionSeleccionada === 'ComparaVentas'"/>  
    <SeguimientoSuela v-if="opcionSeleccionada === 'SeguimientoSuela'"/> 
    <ProgramaEva v-if="opcionSeleccionada === 'ProgramaEva'"/>  
 
  </div>
</template>

<script>
import LoginF from './LoginF.vue'
import ProgramaSuela from './components/ProgramaSuela.vue'
import ResumenVentas from './components/ResumenVentas.vue'
import Registro from './components/Registro.vue';
import ProgramaMezclado from './components/ProgramaMezclado.vue';
import PedidosconSaldo from './components/PedidosconSaldo.vue';
import ComparaVentas from './components/ComparaVentas.vue';
import SeguimientoSuela from './components/SeguimientoSuela.vue';
import ProgramaEva from './components/ProgramaEva.vue';


export default {
  components: {
    LoginF,
    ProgramaSuela,
    PedidosconSaldo,
    ResumenVentas,
    ProgramaMezclado,
    ComparaVentas,
    Registro,
    SeguimientoSuela,
    ProgramaEva
 
  },
  data() {
    return {
      titulo: 'Dashboard Expandidos',
      opcionSeleccionada: '',
      autenticado: false,
      menuOculto: false,
      menuKey: 0 // Llave numérica para forzar el reinicio físico del menú
    }
  },
  methods: {
    seleccionaOpcion(opcion) {
      this.opcionSeleccionada = opcion;      
    }, 
    handleSubmenuClick(opcion, event) {
      if (opcion) {
        this.seleccionaOpcion(opcion);
      }
      
      // 1. Quitar focos activos
      if (event && event.target) {
        event.target.blur();
      }
      document.activeElement?.blur();

      // 2. REINICIO TOTAL: Incrementamos la key. 
      // Al cambiar de 0 a 1, Vue destruye el menú viejo y crea uno nuevo e impecable.
      // this.menuKey += 1;

      // // 3. Mantenemos el soporte de compatibilidad
      // this.menuOculto = true;
      // setTimeout(() => {
      //   this.menuOculto = false;
      // }, 150);
    },
    handleLogoutClick(event) {
      this.menuOculto = true;
      if (event && event.target) {
        event.target.blur();
      }
      document.activeElement?.blur();
      this.logout();
    },
    restablecerMenu() {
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
.menu.force-hide .sub-menu {
  display: none !important;
  visibility: hidden !important;
  opacity: 0 !important;
}

.menu-item a {
  -webkit-tap-highlight-color: transparent;
}
</style>