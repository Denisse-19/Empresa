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
            <li class="menu-item"><a href="#0" @click.prevent="handleSubmenuClick('SeguimientoClientes', $event)">Seguimiento de Clientes</a></li>
            <li class="menu-item"><a href="#0" @click.prevent="handleSubmenuClick('ComparaVentas', $event)">Comparativa</a></li>
          </ol>
        </li>

        <li class="menu-item" aria-haspopup="true">
          <a href="#0">Compras</a>
          <ol class="sub-menu" aria-label="submenu">
            <li class="menu-item"><a href="#0" @click.prevent="handleSubmenuClick('ComprasEstados', $event)">Estados de Cuenta</a></li>
            <li class="menu-item"><a href="#0" @click.prevent="handleSubmenuClick('ComprasBackorders', $event)">Backorders</a></li> 
            <li class="menu-item"><a href="#0" @click.prevent="handleSubmenuClick('BalanceProveedor', $event)">Balance</a></li>        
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
    <BalanceProveedor v-if="opcionSeleccionada === 'BalanceProveedor'"/> 
    
    <EvaProduccion v-if="opcionSeleccionada === 'EvaProduccion'"/> 

    <div v-if="opcionSeleccionada === 'SeguimientoClientes'" class="p-3"><h4>Módulo de Seguimiento de Clientes en desarrollo</h4></div>
    <div v-if="opcionSeleccionada === 'ComprasEstados'" class="p-3"><h4>Módulo de Estados de Cuenta en desarrollo</h4></div>
    <div v-if="opcionSeleccionada === 'ComprasBackorders'" class="p-3"><h4>Módulo de Backorders en desarrollo</h4></div>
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
import BalanceProveedor from './components/BalanceProveedor.vue';
import EvaProduccion from './components/EvaProduccion.vue';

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
    ProgramaEva,
    BalanceProveedor,
    EvaProduccion
  },
  data() {
    return {
      titulo: 'Dashboard Expandidos',
      opcionSeleccionada: '',
      autenticado: false,
      menuOculto: false,
      menuKey: 0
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
      
      if (event && event.target) {
        event.target.blur();
      }
      document.activeElement?.blur();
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