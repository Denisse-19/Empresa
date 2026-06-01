<template>  
  <div class="container">
    <h1>Dashboard Interleón</h1>  
  </div>
  <br/> 
  
  <section>
    <h2>Sección Comercial</h2>
    
    <div class="container">
    <section id="ventas">
      <div class="subcontainer">
        <button @click="opcionElegida('VENTAS')">Ventas</button>
      </div>
      <section id="oventas">    
        <div :class="ventas ? 'opcionesShow' : 'opcionesHide'">
        <button class="button2">Resumen</button>      
        <button class="button2">Backorders</button>
      </div>
      </section>
     </section>
     <section id="compras">
        <div class="subcontainer">
          <button @click="opcionElegida('COMPRAS')">Compras</button>
        </div>  
        <section>        
          <div :class="compras ? 'opcionesShow' : 'opcionesHide'">
          <button class="button2">Estados de Cuenta</button>      
          <button class="button2">Backorders</button>
        </div>            
      </section>
     </section>  
  </div>
  </section>
  <br/>    
  <section>
    <h2>Sección Productiva</h2>
    <div class="container">
      <section id="compras">
      <div class="subcontainer">
        <button @click="opcionElegida('PRODUCCION')">Producción</button>
      </div>
      <section id="oproduccion">    
        <div :class="produccion ? 'opcionesShow' : 'opcionesHide'">
        <button class="button2">Vulcanizado</button>      
        <button class="button2">Eva</button>
      </div>
      </section>
      </section>
      <div class="subcontainer">
        <button>Almacenes</button>
      </div>
  </div>
  </section>    

</template>

<script setup></script>

<script>
  export default{
    data(){
      return{
        mensaje:'Hola!',
        ventas: false,
        compras: false,
        produccion: false,
        almacenes: false
      }
    },
    computed:{

    },
    methods:{
      opcionElegida(opcion){
        if(opcion==='VENTAS'){
          this.compras = false;
          this.produccion = false;
          this.almacenes = false;
          this.ventas = !this.ventas;
        }
        if(opcion==='COMPRAS'){
          this.compras = !this.compras;
          this.ventas = false;
          this.produccion = false;
          this.almacenes = false;
        }
        if(opcion==='PRODUCCION'){
          this.compras = false;
          this.ventas = false;
          this.produccion = !this.produccion;
          this.almacenes = false;
        }
      }
    }
  }
</script>