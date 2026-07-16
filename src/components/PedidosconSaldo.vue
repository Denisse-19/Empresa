<template>
  <div class="seguimiento-general-wrapper">
    <div class="control-panel">
      <div class="controls-container">
        <div class="control-group date-field">
          <label for="fechaIni" class="main-label">Fecha de Corte</label>
          <input 
            id="fechaIni" 
            type="date" 
            v-model="fecha_ini" 
            class="custom-input"
          >    
        </div>  
        <div class="control-group client-field">
          <label for="clienteSelect" class="main-label">Cliente</label> 
          <select 
            id="clienteSelect" 
            v-if="clientes.length > 0" 
            v-model="clienteSeleccionado" 
            class="custom-select"
          >
            <option value="">Selecciona un Cliente</option>
            <option v-for="x in clientes" :key="x.Clave" :value="x">
              {{ x.Clave }} - {{ x.Cliente }} - {{ x.Grupo }}
            </option>                    
          </select>      
        </div>   
        <div class="control-group vista-container">
          <label class="main-label">Tipo de Vista</label>
          <div class="radio-group">
            
            <label 
              :class="{ 'active': tipoVista === 'resumen' }"
              class="radio-label"
            >
              <input 
                type="radio" 
                value="resumen" 
                v-model="tipoVista"
              >
              <span>% De Cumplimiento</span>
            </label>

            <label 
              :class="{ 'active': tipoVista === 'detalle' }"
              class="radio-label"
            >
              <input 
                type="radio" 
                value="detalle" 
                v-model="tipoVista"
              >
              <span>Detalle De Pedidos</span>
            </label>

          </div>
        </div>

      </div>

      <div v-if="loading" class="loader-mini">
        Actualizando...
      </div>
    </div>

    <div class="content-vertical-flow">
      
      <div v-if="!loading && tipoVista === 'resumen' && pedidosAgrupados.length > 0" class="cards-container">
        <div 
          v-for="(grupo, index) in pedidosAgrupados" 
          :key="'ped-' + index"
          class="card dashboard-card"
          :class="{ 'is-expanded': tarjetaExpandida === index }"
          @click="toggleTarjeta(index)"
        >
          <div class="card-header-top">
            <span class="card-header-date">Compromiso: {{ grupo.fechaCompromiso }}</span>
            <span class="card-header-program">Prog: {{ grupo.programa }}</span>
          </div>

          <div class="card-header-sub row-po-status">
            <h3 class="card-title">PO: {{ grupo.po }}</h3>
            <span :class="grupo.estadoClase">{{ grupo.estadoTexto }}</span>
          </div>

          <div class="card-body-main">
            <div class="concat-row">
              <span class="highlight-concat">
                {{ grupo.descrip }} - {{ grupo.modelo }} - {{ grupo.color }}
              </span>
            </div>
            
            <div class="total-grupo-preview">
              <span class="main-label-mini">Totales:</span>
              <div class="totales-valores-wrapper">
                <span class="total-item">Pedidos: <strong>{{ grupo.totalPedidos }}</strong></span>
                <span class="total-divider">|</span>

                <span class="total-item">Saldo: <strong>{{ grupo.totalSaldo }}</strong></span>
                <span class="total-divider">|</span>
                
                <span class="total-item">Pend: <strong>{{ grupo.totalSaldoPendiente }}</strong></span>
                <span class="total-divider">|</span>
                
                <span class="total-item">Existencia: <strong>{{ grupo.totalExistencia }}</strong></span>
                <span class="total-divider">|</span>
                
                <span :class="obtenerClasePorcentaje(grupo.porcentaje)">{{ grupo.porcentaje }}%</span>
              </div>
            </div>
          </div>

          <div class="card-details-accordion" v-show="tarjetaExpandida === index">
            <h4 class="details-title">Desglose por Tallas</h4>
            
            <div class="grid-tallas-columnas">
              <div v-for="(item, idx) in grupo.detalles" :key="idx" class="talla-columna-item">
                <div class="talla-header-badge">
                  {{ item.Talla || 'N/A' }}
                </div>
                <div class="talla-saldos-body">
                  <div class="talla-saldo-fila ext">
                    <span class="lbl">Ex:</span>
                    <span class="val">{{ (item.Saldo ?? 0) - (item.SaldoPendiente ?? 0) }}</span>
                  </div>

                  <div class="talla-saldo-fila">
                    <span class="lbl">Sa:</span>
                    <span class="val">{{ item.Saldo ?? 0 }}</span>
                  </div>
                                    <div class="talla-saldo-fila pnd">
                    <span class="lbl">SF:</span>
                    <span class="val">{{ (item.SaldoPendiente ?? 0) - (item.existencia?? 0) }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <div class="card-footer-action">
            <span>{{ tarjetaExpandida === index ? '▲ Ver menos' : '▼ Clic para ver tallas' }}</span>
          </div>
        </div>
      </div>

      <div v-else-if="!loading && tipoVista === 'detalle' && seguimientoAgrupado.length > 0" class="table-card-wrapper">
        <div class="card-header-table">
          <h3>Seguimiento de Pedidos Detallado</h3>
        </div>
        
        <div 
          v-for="(tarjeta, idx) in seguimientoAgrupado" 
          :key="'seg-' + idx" 
          class="card-seguimiento"
        >
          <div class="card-seg-header">
            <span class="lbl-linea">{{ tarjeta.linea }}</span>
            <span class="lbl-color">{{ tarjeta.color }}</span>
          </div>

          <div class="card-seg-body">
            <div class="table-responsive-container">
              <div class="div-table">
                <div class="div-table-header">
                  <div class="div-table-th">Talla</div>
                  <div class="div-table-th">A</div>
                  <div class="div-table-th">L</div>
                  <div class="div-table-th">M</div>
                  <div class="div-table-th">X</div>
                  <div class="div-table-th">J</div>
                  <div class="div-table-th">V</div>
                  <div v-for="sem in semanasDetectadas" :key="sem" class="div-table-th th-semana-extra">
                    {{ sem }}
                  </div>
                </div>
                
                <div class="div-table-body">
                  <div v-for="(row, rIdx) in tarjeta.listaTallas" :key="rIdx" class="div-table-tr">
                    <div class="div-table-td td-talla font-bold">{{ row.Talla }}</div>
                    <div class="div-table-td cell-numeric" :class="{ 'sin-dato': row.A === 0 }">{{ row.A || '-' }}</div>
                    <div class="div-table-td cell-numeric" :class="{ 'sin-dato': row.L === 0 }">{{ row.L || '-' }}</div>
                    <div class="div-table-td cell-numeric" :class="{ 'sin-dato': row.M === 0 }">{{ row.M || '-' }}</div>
                    <div class="div-table-td cell-numeric" :class="{ 'sin-dato': row.X === 0 }">{{ row.X || '-' }}</div>
                    <div class="div-table-td cell-numeric" :class="{ 'sin-dato': row.J === 0 }">{{ row.J || '-' }}</div>
                    <div class="div-table-td cell-numeric" :class="{ 'sin-dato': row.V === 0 }">{{ row.V || '-' }}</div>
                    <div 
                      v-for="sem in semanasDetectadas" 
                      :key="sem" 
                      :class="{ 'sin-dato': !row.SemanasExtras[sem] || row.SemanasExtras[sem] === 0 }"
                      class="div-table-td cell-numeric td-semana-extra"
                    >
                      {{ row.SemanasExtras[sem] || '-' }}
                    </div>
                  </div>

                  <div class="div-table-tr fila-totales" style="background-color: #f1f5f9; font-weight: bold; border-top: 2px solid #cbd5e1;">
                    <div class="div-table-td td-talla font-bold">TOTAL</div>
                    <div class="div-table-td cell-numeric" :class="{ 'sin-dato': tarjeta.totales.A === 0 }">{{ tarjeta.totales.A || '-' }}</div>
                    <div class="div-table-td cell-numeric" :class="{ 'sin-dato': tarjeta.totales.L === 0 }">{{ tarjeta.totales.L || '-' }}</div>
                    <div class="div-table-td cell-numeric" :class="{ 'sin-dato': tarjeta.totales.M === 0 }">{{ tarjeta.totales.M || '-' }}</div>
                    <div class="div-table-td cell-numeric" :class="{ 'sin-dato': tarjeta.totales.X === 0 }">{{ tarjeta.totales.X || '-' }}</div>
                    <div class="div-table-td cell-numeric" :class="{ 'sin-dato': tarjeta.totales.J === 0 }">{{ tarjeta.totales.J || '-' }}</div>
                    <div class="div-table-td cell-numeric" :class="{ 'sin-dato': tarjeta.totales.V === 0 }">{{ tarjeta.totales.V || '-' }}</div>
                    <div 
                      v-for="sem in semanasDetectadas" 
                      :key="'tot-' + sem" 
                      :class="{ 'sin-dato': tarjeta.totales.SemanasExtras[sem] === 0 }"
                      class="div-table-td cell-numeric td-semana-extra"
                    >
                      {{ tarjeta.totales.SemanasExtras[sem] || '-' }}
                    </div>
                  </div>

                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div v-else class="empty-state">
        <div class="empty-state-content">
          <div v-if="loading" class="spinner-large"></div>
          <template v-else>
            <div class="icon">📊</div>
            <p class="font-bold">Selecciona un cliente para desplegar la información</p>
          </template>
        </div>
      </div>

    </div>
  </div>
</template>
<script>
export default {
  name: 'SeguimientoGeneral',
  data() {
    return {
      tipoVista: 'resumen', 
      fecha_ini: '',
      clientes: [],
      clienteSeleccionado: '',
      pedidos: [],
      pedidosArray: [],
      encabezados: [],
      resultado: [],
      existencia: '',
      inventario: [],
      detallesPedidos: [], 
      columnasSeguimiento: [], 
      tarjetaExpandida: null,
      semanasDetectadas: [],
      loading: false
    }            
  },

  watch: {
    clienteSeleccionado(nuevoCliente) {
      if (nuevoCliente && nuevoCliente.Clave) {
        this.ejecutarConsultaPorVista();
      } else {
        this.limpiarDatos();
      }
      this.$emit('close-menu');
    },
    tipoVista() {
      if (this.clienteSeleccionado && this.clienteSeleccionado.Clave) {
        this.ejecutarConsultaPorVista();
      }
      this.$emit('close-menu');
    },
    async fecha_ini() {
      this.limpiarDatos();
      this.clienteSeleccionado = '';
      await this.get_clientes();
    }
  },

  computed: {
    pedidosAgrupados() {
      console.log (this.pedidos)
      if (!this.pedidos.length) return [];
      const grupos = {};
      this.pedidos.forEach(pedido => {
        if (pedido.Descrip?.includes('Total:')) return;
        if (pedido.Descrip?.includes('Total General:')) return;

        const fecha = pedido.FechaCompromiso;
        const po = pedido.PO;
        const programa = pedido.Programa || 'Sin Programa';
        const descrip = pedido.Descrip;
        const modelo = pedido.Modelo ;
        const color = pedido.Color;

        const claveGrupo = `${fecha}_${po}_${programa}_${descrip}_${modelo}_${color}`;

        if (!grupos[claveGrupo]) {
          grupos[claveGrupo] = {
            fechaCompromiso: fecha,
            po: po,
            programa: programa,
            descrip: descrip,
            modelo: modelo,
            color: color,
            totalPedidos: 0, 
            totalSaldo: 0,
            totalSaldoPendiente: 0,
            totalExistencia: 0,
            porcentaje: 0,
            estadoTexto: '',
            estadoClase: '',
            detalles: []
          };
        }

        grupos[claveGrupo].totalPedidos += Number(pedido.Pedido ?? 0);
        grupos[claveGrupo].totalSaldo += Number(pedido.Saldo ?? 0);
        grupos[claveGrupo].totalSaldoPendiente += Number(pedido.SaldoPendiente !== undefined ? pedido.SaldoPendiente : (pedido.Saldo ?? 0));    
        grupos[claveGrupo].detalles.push(pedido);
      });

      const resultadoArray = Object.values(grupos);
      resultadoArray.forEach(grupo => {
        // CORREGIDO: Cambiado 'group.totalSaldo' por 'grupo.totalSaldo'
        grupo.totalExistencia = grupo.totalSaldo - grupo.totalSaldoPendiente;

        if (grupo.totalPedidos === grupo.totalSaldo) {
          grupo.estadoTexto = 'Pendiente';
          grupo.estadoClase = 'estado-badge color-rojo-solido';
        } else {
          grupo.estadoTexto = 'Abierto';
          grupo.estadoClase = 'estado-badge color-verde-solido';
        }

        if (grupo.totalSaldo > 0) {
          grupo.porcentaje = (((grupo.totalSaldo - grupo.totalSaldoPendiente) / grupo.totalSaldo) * 100).toFixed(1);
        } else {
          grupo.porcentaje = '0.0';
        }
      });
      return resultadoArray;
    },

    seguimientoAgrupado() {
      if (!this.detallesPedidos.length) return [];
      const grupos = {};
      
      this.detallesPedidos.forEach(fila => {
        const linea = fila.Linea || 'Sin Línea';
        const color = fila.Color || ''; 
        const clave = `${linea}_${color}`;

        if (!grupos[clave]) {
          grupos[clave] = { 
            linea: linea, 
            color: color, 
            tallas: {},
            totales: { A: 0, L: 0, M: 0, X: 0, J: 0, V: 0, SemanasExtras: {} }
          };
          this.semanasDetectadas.forEach(sem => { grupos[clave].totales.SemanasExtras[sem] = 0; });
        }

        const talla = fila.Talla !== undefined && fila.Talla !== null && fila.Talla !== 0 && fila.Talla !== '0'
          ? fila.Talla 
          : (fila.talla || fila.TALLA || 'N/A');

        const obtenerValorDia = (clavesPosibles) => {
          for (let c of clavesPosibles) {
            if (fila[c] !== undefined && fila[c] !== null) return Number(fila[c]);
          }
          return 0;
        };

        const dias = {
          A: obtenerValorDia(['A', 'a', 'Anterior', 'anterior']),
          L: obtenerValorDia(['M', 'm', 'Martes', 'martes']), 
          M: obtenerValorDia(['X', 'x', 'Miercoles', 'miércoles', 'Miércoles', 'miercoles']), 
          X: obtenerValorDia(['J', 'j', 'Jueves', 'jueves']),
          J: obtenerValorDia(['V', 'v', 'Viernes', 'viernes']),
          V: obtenerValorDia(['A', 'a', 'Anterior', 'anterior']) 
        };

        const semanasExtrasFila = {};
        this.semanasDetectadas.forEach(sem => {
          semanasExtrasFila[sem] = fila[sem] !== undefined && fila[sem] !== null ? Number(fila[sem]) : 0;
        });

        const totalDias = dias.A + dias.L + dias.M + dias.X + dias.J + dias.V;
        const totalSemanas = Object.values(semanasExtrasFila).reduce((sum, val) => sum + val, 0);

        if ((totalDias + totalSemanas) > 0) {
          if (!grupos[clave].tallas[talla]) {
            grupos[clave].tallas[talla] = { Talla: talla, A: 0, L: 0, M: 0, X: 0, J: 0, V: 0, SemanasExtras: {} };
            this.semanasDetectadas.forEach(sem => { grupos[clave].tallas[talla].SemanasExtras[sem] = 0; });
          }
          
          grupos[clave].tallas[talla].A += dias.A;
          grupos[clave].tallas[talla].L += dias.L;
          grupos[clave].tallas[talla].M += dias.M;
          grupos[clave].tallas[talla].X += dias.X;
          grupos[clave].tallas[talla].J += dias.J;
          grupos[clave].tallas[talla].V += dias.V;
          this.semanasDetectadas.forEach(sem => { grupos[clave].tallas[talla].SemanasExtras[sem] += semanasExtrasFila[sem]; });

          grupos[clave].totales.A += dias.A;
          grupos[clave].totales.L += dias.L;
          grupos[clave].totales.M += dias.M;
          grupos[clave].totales.X += dias.X;
          grupos[clave].totales.J += dias.J;
          grupos[clave].totales.V += dias.V;
          this.semanasDetectadas.forEach(sem => { grupos[clave].totales.SemanasExtras[sem] += semanasExtrasFila[sem]; });
        }
      });

      return Object.values(grupos).map(grupo => {
        return { 
          linea: grupo.linea, 
          color: grupo.color, 
          listaTallas: Object.values(grupo.tallas),
          totales: grupo.totales 
        };
      }).filter(grupo => grupo.listaTallas.length > 0);
    }
  },

  methods: {
    ejecutarConsultaPorVista() {
      if (this.tipoVista === 'resumen') {
        this.get_pedidos();
      } else {
        this.get_seguimientoPedidos();
      }
    },
    limpiarDatos() {
      this.pedidos = [];
      this.detallesPedidos = [];
      this.tarjetaExpandida = null;
    },
    obtenerClasePorcentaje(porcentaje) {
      const valor = parseFloat(porcentaje);
      if (valor <= 20) {
        return 'porcentaje-badge color-rojo';
      } else if (valor >= 21 && valor <= 49) {
        return 'porcentaje-badge color-amarillo';
      } else {
        return 'porcentaje-badge color-verde';
      }
    },
    set_fechaHoy() {
      this.fecha_ini = new Date().toISOString().split('T')[0];
    },
    async get_clientes() {
      try {
        const response = await fetch('/api/get_clientescPedido', {
          method: 'POST',
          headers: { "Content-Type": "application/json" },                        
          body: JSON.stringify({ "fecha_ini": this.fecha_ini })
        });
        this.clientes = await response.json();                    
      } catch (error) {
        console.error("Error al obtener clientes:", error);
      }           
    },
    async get_pedidos() {
      this.loading = true; 
      this.tarjetaExpandida = null;
      this.detallesPedidos = []; 
      this.columnasSeguimiento = [];

      await this.get_inventario();   
      try {
        const response = await fetch('/api/get_pedidos', {
          method: 'POST',
          headers: { "Content-Type": "application/json" },                        
          body: JSON.stringify({ "fecha_ini": this.fecha_ini, "cve_cli": this.clienteSeleccionado.Clave })
        });
        this.pedidos = await response.json();    
        this.encabezados = this.pedidos.length > 0 ? Object.keys(this.pedidos[0]) : [];
        this.get_calcularSaldo();
      } catch (error) {
        console.error("Error al obtener pedidos:", error);
      } finally {
        this.loading = false; 
      }                                                                                                                                                                                                                                                    
    },
    async get_seguimientoPedidos() {
      this.loading = true; 
      try {
        const response = await fetch('/api/get_seguimientoPedidos', {
          method: 'POST',
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ "cve_cli": this.clienteSeleccionado.Clave })
        });
        this.tarjetaExpandida = null;
        this.pedidos = []; 
        
        const dataJSON = await response.json();
        this.detallesPedidos = dataJSON;

        if (dataJSON.length > 0) {
          this.columnasSeguimiento = Object.keys(dataJSON[0]);
          const omitir = ['Linea', 'linea', 'Color', 'color', 'Talla', 'talla', 'TALLA', 'A', 'a', 'L', 'l', 'M', 'm', 'X', 'x', 'J', 'j', 'V', 'v', 'Anterior', 'anterior', 'Lunes', 'Martes', 'Miercoles', 'Jueves', 'Viernes'];
          const posiblesSemanas = this.columnasSeguimiento.filter(col => !omitir.includes(col));
          this.semanasDetectadas = posiblesSemanas.filter(sem => dataJSON.some(fila => fila[sem] !== undefined && fila[sem] !== null && Number(fila[sem]) > 0));
        } else {
          this.columnasSeguimiento = [];
          this.semanasDetectadas = [];
        }
      } catch (error) {
        console.error("Error al obtener seguimiento desde la API:", error);
      } finally {
        this.loading = false; 
      }
    },
    async get_inventario() {
      try {
        const response = await fetch('/api/get_almacenPTSuela', {
          method: 'POST',
          headers: { "Content-Type": "application/json" },                        
          body: JSON.stringify({ "fecha_ini": this.fecha_ini })
        });
        this.inventario = await response.json(); 
      } catch (error) {
        console.error("Error al obtener inventario:", error);
       }           
    },
    get_calcularSaldo() {
      if (!this.pedidos.length || !this.inventario.length) return;            
      for (let i = 0; i < this.pedidos.length; i++) {
        let pedido = this.pedidos[i]; 
        pedido.SaldoPendiente = pedido.Saldo ?? 0;
        for (let j = 0; j < this.inventario.length; j++) {
          let itemInv = this.inventario[j]; 
          if (
            pedido.Linea.trim() === itemInv.Linea.trim() && 
            pedido.Modelo.trim() === itemInv.Modelo.trim() && 
            pedido.Color.trim() === itemInv.Color.trim() && 
            pedido.Talla.trim() === itemInv.Talla.trim()    
          ) {
            if (itemInv.Inventario >= pedido.Saldo) {
              itemInv.Inventario -= pedido.Saldo;
              pedido.SaldoPendiente = 0;
            } else {
              pedido.SaldoPendiente -= itemInv.Inventario;
              itemInv.Inventario = 0; 
            }
            break; 
          }
        }
      }
    },
    toggleTarjeta(index) {
      this.tarjetaExpandida = this.tarjetaExpandida === index ? null : index;
    }
  },
  async mounted() {
    this.set_fechaHoy();
    await this.get_clientes();
  }
} 
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700;900&display=swap');

* {
  box-sizing: border-box;
}

.seguimiento-general-wrapper {
  font-family: 'Geist', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  background-color: #f1f5f9;
  min-height: 100vh;
  padding: 10px;
  color: #1e293b;
  overflow-x: hidden;
  letter-spacing: -0.01em;
}

@media (min-width: 1024px) {
  .seguimiento-general-wrapper {
    padding: 25px;
  }
}

/* NUEVO: Contenedor que envuelve la tabla y activa el scroll lateral en móvil */
.table-responsive-container {
  width: 100%;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch; /* Desplazamiento más suave y natural en iOS */
  padding-bottom: 5px;
}

.control-panel {
  background: white;
  padding: 15px;
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  gap: 15px;
  box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);
  margin: 0 auto 20px auto;
  max-width: 1200px;
  width: 100%;
  border: 1px solid #e2e8f0;
}

.controls-container {
  display: flex;
  flex-direction: column;
  gap: 15px;
  width: 100%;
}

@media (min-width: 768px) {
  .controls-container {
    flex-direction: row;
    align-items: flex-end;
    justify-content: space-between;
    gap: 20px;
  }
}

.control-group {
  display: flex;
  flex-direction: column;
  gap: 5px;
  width: 100%;
}

.client-field { flex: 2; }
.date-field { flex: 1; }
.vista-container { flex: 2; }

.main-label {
  font-size: 0.7rem;
  font-weight: 700;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.custom-select, .custom-input {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  background: #fff;
  font-size: 0.9rem;
  font-weight: 600;
  color: #1e293b;
  height: 42px;
  outline: none;
  transition: border-color 0.2s ease;
}

.custom-select:focus, .custom-input:focus {
  border-color: #6366f1;
}

.radio-group {
  background: #f1f5f9;
  padding: 4px;
  border-radius: 10px;
  display: flex;
  width: 100%;
  border: 1px solid #e2e8f0;
  height: 42px;
  align-items: center;
}

.radio-label {
  border-radius: 6px;
  cursor: pointer;
  flex: 1;
  text-align: center;
  font-size: 13px;
  color: #64748b;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  transition: all 0.15s ease;
}

.radio-label.active {
  background: white;
  color: #1e293b;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
  font-weight: 700;
}

.radio-label input {
  display: none;
}

.loader-mini {
  font-size: 0.8rem;
  font-weight: 600;
  color: #4f46e5;
  text-align: right;
  margin-top: -5px;
}

.content-vertical-flow {
  display: flex;
  flex-direction: column;
  gap: 20px;
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
}

.cards-container {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
  gap: 20px;
  padding: 5px 0;
}

.dashboard-card {
  background: white;
  border-radius: 12px;
  padding: 18px;
  border: 1px solid #e2e8f0;
  width: 100%;
  box-shadow: 0 1px 3px rgba(0,0,0,0.02);
  cursor: pointer;
  display: flex;
  flex-direction: column;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.dashboard-card:hover {
  border-color: #cbd5e1;
}

.dashboard-card.is-expanded {
  border-color: #6366f1;
  box-shadow: 0 4px 12px -2px rgba(99, 102, 241, 0.08);
}

.card-header-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.card-header-date {
  font-size: 0.8rem;
  font-weight: 600;
  color: #64748b;
}

.card-header-program {
  font-size: 0.75rem;
  font-weight: 700;
  color: #4f46e5;
  background-color: #e0e7ff;
  padding: 3px 8px;
  border-radius: 6px;
  text-transform: uppercase;
}

.row-po-status {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  width: 100%;
}

.card-title {
  font-size: 1.1rem;
  font-weight: 700;
  margin: 0;
  color: #0f172a;
  letter-spacing: -0.02em;
}

.estado-badge {
  font-size: 0.75rem;
  font-weight: 800;
  text-transform: uppercase;
  padding: 3px 10px;
  border-radius: 6px;
  letter-spacing: 0.02em;
  line-height: 1.2;
}

.color-verde-solido {
  color: #10b981;
  background-color: #ecfdf5;
  border: 1px solid #d1fae5;
}

.color-rojo-solido {
  color: #ef4444;
  background-color: #fef2f2;
  border: 1px solid #fee2e2;
}

.concat-row {
  margin-bottom: 12px;
}

.highlight-concat {
  display: block;
  color: #1e293b;
  font-weight: 600;
  font-size: 0.88rem;
  text-transform: uppercase;
  background-color: #f8fafc;
  padding: 8px 12px;
  border-radius: 8px;
  border: 1px solid #f1f5f9;
}

.total-grupo-preview {
  margin-top: 10px;
  border-top: 1px dashed #e2e8f0;
  padding-top: 12px;
  display: flex;
  align-items: center;
  gap: 10px;
}

.main-label-mini {
  font-size: 0.65rem;
  font-weight: 800;
  color: #94a3b8;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.totales-valores-wrapper {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  font-size: 0.85rem;
  color: #475569;
}

.total-item strong {
  color: #0f172a;
  font-weight: 700;
}

.total-divider {
  color: #e2e8f0;
  font-weight: 300;
}

.porcentaje-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 0.75rem;
  padding: 2px 8px;
  border-radius: 6px;
  line-height: 1;
  height: 20px;
}
.color-rojo { color: #ef4444; background-color: #fef2f2; border: 1px solid #fee2e2; }
.color-amarillo { color: #d97706; background-color: #fffbeb; border: 1px solid #fef3c7; }
.color-verde { color: #10b981; background-color: #ecfdf5; border: 1px solid #d1fae5; }

.card-details-accordion {
  margin-top: 12px;
  border-top: 1px solid #e2e8f0;
  padding-top: 14px;
}

.details-title {
  font-size: 0.8rem;
  font-weight: 700;
  color: #334155;
  margin: 0 0 10px 0;
  text-transform: uppercase;
  letter-spacing: 0.02em;
}

.grid-tallas-columnas {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(75px, 1fr));
  gap: 8px;
}

.talla-columna-item {
  background-color: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.talla-header-badge {
  background-color: #475569;
  color: #ffffff;
  font-size: 0.75rem;
  font-weight: 700;
  padding: 4px 0;
  text-align: center;
}

.talla-saldos-body {
  padding: 6px;
  display: flex;
  flex-direction: column;
  gap: 3px;
  font-size: 0.75rem;
}

.talla-saldo-fila {
  display: flex;
  justify-content: space-between;
  padding: 1px 4px;
}

.talla-saldo-fila .lbl { color: #64748b; font-weight: 500; }
.talla-saldo-fila .val { font-weight: 600; color: #0f172a; }

.talla-saldo-fila.pnd { background-color: #eff6ff; border-radius: 4px; }
.talla-saldo-fila.pnd .val { color: #2563eb; font-weight: 700; }

.talla-saldo-fila.ext { background-color: #ecfdf4; border-radius: 4px; }
.talla-saldo-fila.ext .val { color: #059669; font-weight: 700; }

.card-footer-action {
  margin-top: 14px;
  text-align: center;
  font-size: 0.75rem;
  color: #94a3b8;
  font-weight: 500;
}

.table-card-wrapper {
  background: white;
  border-radius: 12px;
  padding: 20px;
  border: 1px solid #e2e8f0;
  width: 100%;
  box-shadow: 0 1px 3px rgba(0,0,0,0.02);
  margin-top: 10px;
}

.card-header-table h3 {
  font-size: 1.1rem;
  margin: 0 0 18px 0;
  color: #0f172a;
  font-weight: 700;
  letter-spacing: -0.02em;
}

.card-seguimiento {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  overflow: hidden;
  margin-bottom: 16px;
}

.card-seguimiento:last-child {
  margin-bottom: 0;
}

.card-seg-header {
  background-color: #f8fafc;
  padding: 12px 16px;
  border-bottom: 1px solid #e2e8f0;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.lbl-linea {
  font-weight: 700;
  color: #0f172a;
  text-transform: uppercase;
  font-size: 0.9rem;
}

.lbl-color {
  font-weight: 600;
  color: #475569;
  font-size: 0.78rem;
  background: #ffffff;
  padding: 3px 10px;
  border-radius: 20px;
  border: 1px solid #e2e8f0;
  text-transform: uppercase;
}

.card-seg-body {
  padding: 10px;
}

.div-table {
  display: flex;
  flex-direction: column;
  width: 100%;
}

.div-table-header {
  display: flex;
  width: 100%;
  background: #f8fafc;
  border-bottom: 2px solid #e2e8f0;
}

.div-table-th {
  flex: 1;
  padding: 10px;
  font-size: 0.7rem;
  text-transform: uppercase;
  color: #475569;
  text-align: center;
  font-weight: 700;
  letter-spacing: 0.05em;
}

.div-table-body {
  display: flex;
  flex-direction: column;
  width: 100%;
}

.div-table-tr {
  display: flex;
  width: 100%;
  border-bottom: 1px solid #f1f5f9;
}

.div-table-tr:last-child {
  border-bottom: none;
}

.div-table-td {
  flex: 1;
  padding: 10px;
  font-size: 0.85rem;
  color: #0f172a;
  display: flex;
  align-items: center;
  justify-content: center;
}

.div-table-td.td-talla {
  background-color: #f1f5f9;
  color: #0f172a;
  font-weight: 700;
}

.cell-numeric {
  font-variant-numeric: tabular-nums;
  font-weight: 600;
}

.th-semana-extra {
  background-color: #ecfdf4 !important;
  color: #047857 !important;
  border-bottom: 2px solid #a7f3d0 !important;
}

.td-semana-extra {
  color: #047857 !important;
  background-color: #fbfdfc;
  font-weight: 700;
}

.div-table-td.sin-dato {
  color: #cbd5e1;
  font-weight: 400;
}

.empty-state {
  display: flex;
  justify-content: center;
  padding: 60px 0;
  background: white;
  border-radius: 12px;
  border: 1px solid #e2e8f0;
}

.empty-state-content {
  text-align: center;
}

.icon {
  font-size: 2.5rem;
  margin-bottom: 12px;
}

.spinner-large {
  width: 35px;
  height: 35px;
  border: 3px solid #e2e8f0;
  border-top: 3px solid #0f172a;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  margin: 0 auto;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

@media (max-width: 767px) {
  /* CAMBIO CLAVE: Mantenemos el ancho de la tabla fijo en móvil para obligar el scroll lateral */
  .div-table {
    min-width: 650px; 
  }
  
  .control-panel { padding: 12px; gap: 10px; }
  .custom-select, .custom-input, .radio-group { height: 38px; font-size: 0.85rem; }
  .radio-label { font-size: 12px; }
  
  .table-card-wrapper { padding: 12px; }
  .cards-container { grid-template-columns: 1fr; gap: 14px; }
}
</style>