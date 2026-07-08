<template>
  <div class="seguimiento-general-wrapper">
    <div class="control-panel">
      <div class="controls-container grid-controls">
        <div class="control-group">
          <label class="main-label">Año</label>
          <select v-model="busqueda.anio" @change="cargarFolios" class="custom-select">
            <option value="">Seleccione año...</option>
            <option value="26">2026</option>
            <option value="25">2025</option>
          </select>
        </div>
        <div class="control-group">
          <label class="main-label">Mes</label>
          <select v-model="busqueda.mes" @change="cargarFolios" class="custom-select">
            <option value="">Seleccione mes...</option>
            <option value="01">Enero</option>
            <option value="02">Febrero</option>
            <option value="03">Marzo</option>
            <option value="04">Abril</option>
            <option value="05">Mayo</option>
            <option value="06">Junio</option>
            <option value="07">Julio</option>
            <option value="08">Agosto</option>
            <option value="09">Septiembre</option>
            <option value="10">Octubre</option>
            <option value="11">Noviembre</option>
            <option value="12">Diciembre</option>
          </select>
        </div>
        <div class="control-group el-folio">
          <label class="main-label">Folio Correspondiente</label>
          <select v-model="folioSeleccionado" @change="consultarInformacionFolio" :disabled="!busqueda.anio || !busqueda.mes || listaFolios.length === 0" class="custom-select">
            <option value="">{{ TextoEstadoSelect }}</option>
            <option v-for="(item, index) in listaFolios" :key="index" :value="item.c1">{{ item.c1 }}</option>
          </select>
        </div>
        
        <div class="control-group btn-wrapper">
          <span class="main-label label-invisible">&nbsp;</span>
          <button @click="abrirModal" class="btn-inventario-caja" title="Ver Inventario">
            📦
          </button>
        </div>
      </div>
    </div>

    <div v-if="datosProduccionEva.length > 0" class="content-vertical-flow">
      <div class="resumen-programa">
        <h4>Programa: <span>{{ folioSeleccionado }}</span></h4>
      </div>

      <div class="card">
        <div class="table-responsive-container">
          <div class="div-table">
            <div class="div-table-header">
              <div class="div-table-th sticky-th">LÍNEA</div>
              <div class="div-table-th col-descripcion">DESCRIPCIÓN - TALLA</div>
              <div class="div-table-th" v-for="fechaCol in columnasFechas" :key="fechaCol">{{ fechaCol }}</div>
            </div>
            <div class="div-table-body">
              <div class="div-table-tr" v-for="(fila, index) in filasProcesadas" :key="index">
                <div class="div-table-td sticky-td font-bold">{{ fila.linea }}</div>
                <div class="div-table-td col-descripcion">{{ fila.descripcionTalla }}</div>
                <div class="div-table-td font-numeric" v-for="fechaCol in columnasFechas" :key="fechaCol">
                  <span :class="{'con-dato': fila.fechas[fechaCol]}">{{ fila.fechas[fechaCol] || '-' }}</span>
                </div>
              </div>
              <div class="div-table-tr div-table-total">
                <div class="div-table-td sticky-td font-bold">TOTAL GENERAL</div>
                <div class="div-table-td col-descripcion"></div>
                <div class="div-table-td font-numeric" v-for="fechaCol in columnasFechas" :key="'total-'+fechaCol">
                  <strong>{{ calcularTotalGlobal(fechaCol) }}</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-if="mostrarModal" class="modal-overlay" @click.self="cerrarModal">
      <div class="modal-content-inventario card">
        <div class="modal-header-inventario">
          <h3>📋 Inventario En Proceso</h3>
          <button @click="cerrarModal" class="btn-close-modal" title="Cerrar">&times;</button>
        </div>

        <div class="search-container-modal">
          <input 
            v-model="filtroDescripcion" 
            type="text" 
            placeholder="🔍 Buscar por descripción o talla..." 
            class="search-input-modal"
          />
        </div>
        
        <div class="table-responsive-container modal-table-scroll">
          <table class="inventario-table-nueva">
            <thead>
              <tr>
                <th>Descripción - Talla</th>
                <th class="text-center th-inventario-width">Inventario</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(item, index) in inventarioFiltrado" :key="index">
                <td class="font-bold-text">
                  {{ obtenerValorCampo(item, 'Descrip2') }} - {{ obtenerValorCampo(item, 'Talla') }}
                </td>
                <td class="text-center">
                  <span class="badge-inventario">{{ obtenerValorCampo(item, 'Inventario') }}</span>
                </td>
              </tr>
              
              <tr v-if="inventarioFiltrado.length === 0">
                <td colspan="2" class="text-center no-data-msg">
                  {{ datosInventario.length === 0 ? 'Cargando datos...' : 'No se encontraron coincidencias para la búsqueda.' }}
                </td>
              </tr>

              <tr v-if="inventarioFiltrado.length > 0" class="fila-total-inventario">
                <td>TOTAL GENERAL</td>
                <td class="text-center font-numeric-total-modal">
                  {{ totalInventarioFiltrado }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
// El bloque <script> se mantiene idéntico, no requiere cambios de lógica.
export default {
  name: 'FiltroFoliosEva',
  data() {
    return {
      busqueda: { anio: '', mes: '' },
      folioSeleccionado: '',
      listaFolios: [],
      datosProduccionEva: [],
      datosInventario: [],
      mostrarModal: false,
      filtroDescripcion: '' 
    }
  },
  created() {
    this.cargarInventario();
  },
  computed: {
    TextoEstadoSelect() {
      if (!this.busqueda.anio || !this.busqueda.mes) return 'Seleccione año y mes primero';
      if (this.listaFolios.length === 0) return 'No se encontraron folios';
      return 'Seleccione un folio...';
    },
    inventarioFiltrado() {
      if (!this.filtroDescripcion.trim()) {
        return this.datosInventario;
      }
      const busquedaQuery = this.filtroDescripcion.toLowerCase().trim();
      return this.datosInventario.filter(item => {
        const descripcionCompleta = `${this.obtenerValorCampo(item, 'Descrip2')} - ${this.obtenerValorCampo(item, 'Talla')}`.toLowerCase();
        return descripcionCompleta.includes(busquedaQuery);
      });
    },
    totalInventarioFiltrado() {
      return this.inventarioFiltrado.reduce((suma, item) => {
        const cantidad = parseInt(this.obtenerValorCampo(item, 'Inventario')) || 0;
        return suma + cantidad;
      }, 0);
    },
    columnasFechas() {
      if (this.datosProduccionEva.length === 0) return [];
      const fechasSet = new Set();
      this.datosProduccionEva.forEach(fila => {
        const d = this.formatearFecha(this.obtenerValorCampo(fila, 'dia'));
        const t = this.obtenerValorCampo(fila, 'turno');
        if (d !== '-' && t !== '-') fechasSet.add(`${d} - ${t}`);
      });
      return Array.from(fechasSet).sort((a, b) => {
        const [dateA, turnA] = a.split(' - ');
        const [dateB, turnB] = b.split(' - ');
        const [d1, m1, y1] = dateA.split('/');
        const [d2, m2, y2] = dateB.split('/');
        const timeA = new Date(y1, m1-1, d1).getTime();
        const timeB = new Date(y2, m2-1, d2).getTime();
        if (timeA !== timeB) return timeA - timeB;
        return turnA.localeCompare(turnB);
      });
    },
    filasProcesadas() {
      const mapa = new Map();
      this.datosProduccionEva.forEach(fila => {
        const descTalla = `${this.obtenerValorCampo(fila, 'descripcion')} - ${this.obtenerValorCampo(fila, 'talla')}`;
        const diaRaw = this.formatearFecha(this.obtenerValorCampo(fila, 'dia'));
        const llaveFecha = `${diaRaw} - ${this.obtenerValorCampo(fila, 'turno')}`;
        
        if (!mapa.has(descTalla)) {
          mapa.set(descTalla, { 
            descripcionTalla: descTalla, 
            linea: this.obtenerValorCampo(fila, 'linea'), 
            fechas: {} 
          });
        }
        
        const item = mapa.get(descTalla);
        item.fechas[llaveFecha] = (item.fechas[llaveFecha] || 0) + (parseInt(this.obtenerValorCampo(fila, 'pares')) || 0);
      });
      return Array.from(mapa.values());
    }
  },
  methods: {
    abrirModal() { this.mostrarModal = true; },
    cerrarModal() { this.mostrarModal = false; this.filtroDescripcion = ''; },
    async cargarInventario() {
      try {
        const res = await fetch('/api/get_inventario_eva', { method: 'POST' });
        if (!res.ok) throw new Error("Error en la respuesta de la API");
        const data = await res.json();
        this.datosInventario = data || [];
      } catch (e) { console.error("Error al traer sp_inventarioEVAPR:", e); this.datosInventario = []; }
    },
    formatearFecha(fecha) {
      if (!fecha || fecha === '-') return fecha;
      const partes = fecha.split(/[\/\-]/);
      if (partes.length === 3) return `${partes[2]}/${partes[1]}/${partes[0]}`;
      return fecha;
    },
    calcularTotalGlobal(fecha) {
      return this.filasProcesadas.reduce((suma, fila) => { return suma + (parseInt(fila.fechas[fecha]) || 0); }, 0);
    },
    obtenerValorCampo(f, n) {
      const k = Object.keys(f).find(key => key.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "") === n.toLowerCase());
      return k && f[k] !== null ? String(f[k]).trim() : '-';
    },
    async cargarFolios() {
      if (!this.busqueda.anio || !this.busqueda.mes) return;
      try {
        const res = await fetch('/api/get_folios_eva', { method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(this.busqueda) });
        const data = await res.json();
        this.listaFolios = data;
      } catch (e) { console.error(e); }
    },
    async consultarInformacionFolio() {
      if (!this.folioSeleccionado) return;
      try {
        const res = await fetch('/api/get_detalle_eva', { method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({ folio: this.folioSeleccionado }) });
        const data = await res.json();
        this.datosProduccionEva = data;
      } catch (e) { console.error(e); }
    }
  }
}
</script>

<style scoped>
/* ==========================================
   CAMBIOS APLICADOS PARA EL DISEÑO FLEXIBLE
   ========================================== */

.controls-container.grid-controls {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap; /* Permite bajar a la siguiente línea si la pantalla es muy pequeña */
  gap: 16px;
  align-items: flex-end; /* Alinea los elementos por su base inferior */
  width: 100%;
}

/* Distribución inteligente de tamaños en computadoras */
.grid-controls .control-group {
  flex: 1 1 150px; /* Tamaño mínimo inicial de 150px, pero pueden crecer por igual */
}

/* Hacemos que el buscador de folio ocupe más espacio que Año y Mes ya que sus textos son más largos */
.grid-controls .control-group.el-folio {
  flex: 2 1 280px; 
}

/* Encapsulador del botón para heredar el comportamiento del flex */
.grid-controls .control-group.btn-wrapper {
  flex: 0 0 auto; /* No crece ni se encoge de más */
  width: 42px;
}

/* Asegurar que las etiquetas invisibles ocupen espacio en el renderizado del flex */
.label-invisible {
  visibility: hidden;
  display: block;
}

/* Ajuste del botón */
.btn-inventario-caja {
  background-color: #1e293b;
  color: white;
  border: none;
  width: 42px; 
  height: 42px;
  border-radius: 8px;
  font-size: 1.1rem; 
  cursor: pointer;
  transition: background-color 0.2s ease, transform 0.1s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* RESPONSIVO: Comportamiento para celulares (Pantallas menores a 768px) */
@media (max-width: 767px) {
  .controls-container.grid-controls {
    flex-direction: column; /* Apilar elementos uno abajo de otro */
    align-items: stretch; /* Estirar los elementos a todo el ancho disponible */
    gap: 12px;
  }

  .grid-controls .control-group,
  .grid-controls .control-group.el-folio,
  .grid-controls .control-group.btn-wrapper {
    flex: 1 1 auto;
    width: 100%; /* Todo al 100% en pantallas móviles */
  }

  .btn-inventario-caja {
    width: 100%; /* Botón ancho total en móviles */
    margin-top: 0;
  }

  .label-invisible {
    display: none; /* En móviles ocultamos el espacio vacío superior */
  }
}

/* ==========================================
   TUS ESTILOS ORIGINALES PRESERVADOS ABAJO
   ========================================== */
.search-container-modal { margin-bottom: 15px; width: 100%; }
.search-input-modal { width: 100%; padding: 10px 14px; border: 1px solid #cbd5e1; border-radius: 8px; font-size: 0.9rem; font-weight: 500; outline: none; box-sizing: border-box; transition: border-color 0.2s, box-shadow 0.2s; }
.search-input-modal:focus { border-color: #3b82f6; box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.15); }
.btn-inventario-caja:hover { background-color: #334155; }
.btn-inventario-caja:active { transform: scale(0.95); }
.modal-overlay { position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; background-color: rgba(15, 23, 42, 0.4); backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; z-index: 999; }
.modal-content-inventario { width: 90%; max-width: 600px; max-height: 85vh; overflow: hidden; display: flex; flex-direction: column; box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04); animation: fadeIn 0.25s ease-out; padding: 20px !important; margin-bottom: 0; }
.modal-header-inventario { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #e2e8f0; padding-bottom: 12px; margin-bottom: 15px; }
.modal-header-inventario h3 { margin: 0; font-size: 1.2rem; color: #1e293b; }
.btn-close-modal { background-color: #ef4444; color: white; border: none; width: 28px; height: 28px; border-radius: 6px; font-size: 1.15rem; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: background-color 0.2s ease, transform 0.1s ease; line-height: 1; padding: 0; padding-bottom: 2px; }
.btn-close-modal:hover { background-color: #dc2626; }
.btn-close-modal:active { transform: scale(0.92); }
.modal-table-scroll { overflow-y: auto; max-height: 52vh; }
.no-data-msg { padding: 30px !important; color: #64748b; font-style: italic; }
.inventario-table-nueva { width: 100%; border-collapse: collapse; }
.inventario-table-nueva th { background: #f8fafc; color: #64748b; font-size: 0.75rem; font-weight: 700; text-transform: uppercase; padding: 12px; border-bottom: 2px solid #e2e8f0; }
.inventario-table-nueva th:first-child, .inventario-table-nueva td:first-child { text-align: left; }
.inventario-table-nueva td { padding: 12px; border-bottom: 1px solid #f1f5f9; font-size: 0.88rem; color: #334155; }
.fila-total-inventario { background-color: #f1f5f9; border-top: 2px solid #cbd5e1; font-weight: 800; color: #1e293b; }
.fila-total-inventario td { padding: 14px 12px; font-size: 0.88rem; }
.font-numeric-total-modal { font-weight: 800; color: #1e293b; }
.th-inventario-width { width: 150px; }
.text-center { text-align: center !important; }
.font-bold-text { font-weight: 600; color: #1e293b; }
.badge-inventario { background-color: #eff6ff; color: #1d4ed8; font-weight: 700; padding: 4px 14px; border-radius: 6px; border: 1px solid #bfdbfe; display: inline-block; }
.seguimiento-general-wrapper { font-family: 'Geist', sans-serif; background-color: transparent; padding: 20px; max-width: 1200px; margin: 0 auto; }
.control-panel, .card { background: white; border-radius: 12px; padding: 15px; border: 1px solid #e2e8f0; margin-bottom: 20px; }
.main-label { font-size: 0.7rem; font-weight: 700; color: #64748b; text-transform: uppercase; }
.custom-select { width: 100%; padding: 10px; border: 1px solid #cbd5e1; border-radius: 8px; height: 42px; font-weight: 600; cursor: pointer; }
.table-responsive-container { overflow-x: auto; -webkit-overflow-scrolling: touch; }
.div-table { display: flex; flex-direction: column; min-width: 800px; }
.div-table-header { display: flex; background: #f8fafc; border-bottom: 2px solid #e2e8f0; }
.div-table-th { flex: 1; padding: 12px; font-size: 0.72rem; font-weight: 700; text-transform: uppercase; text-align: center; }
.div-table-tr { display: flex; border-bottom: 1px solid #f1f5f9; }
.div-table-td { flex: 1; padding: 12px; font-size: 0.85rem; text-align: center; display: flex; align-items: center; justify-content: center; }
.sticky-th, .sticky-td { position: sticky; left: 0; background: white; z-index: 10; min-width: 150px; text-align: center !important; box-shadow: 2px 0 5px rgba(0,0,0,0.05); }
.sticky-th { background: #f8fafc; }
.col-descripcion { min-width: 300px; flex: 2; text-align: left !important; justify-content: flex-start !important; padding-left: 15px; }
.con-dato { color: #16a34a; font-weight: 800; background: #dcfce7; padding: 2px 8px; border-radius: 4px; }
.div-table-total { background-color: #f1f5f9; border-top: 2px solid #cbd5e1; font-weight: 800; color: #1e293b; }
.div-table-total .sticky-td { background-color: #f1f5f9; }
@keyframes fadeIn { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }
</style>