<template>
  <div class="dashboard-wrapper">
    <div class="control-panel">
      <div class="controls-container">        
        
        <div class="filters-layout">
          <div class="filter-row top-row">
            <div class="control-item full-width-item">
              <label class="compact-label">Periodo Semanal</label>
              <div class="periodo-inputs-flow">
                <select v-model="semana" @change="get_periodoSemanal()" class="custom-select sem-select"> 
                  <option v-for="n in 53" :key="n" :value="n">Sem {{ n }}</option>
                </select>
                <span class="range-separator">-</span>
                <div class="fechas-range-container">
                  <input id="fechaIni" type="date" v-model="fecha_ini" class="custom-input" readonly>
                  <span class="range-separator-inner">-</span>
                  <input id="fechaFin" type="date" v-model="fecha_fin" class="custom-input" readonly>
                </div>
              </div>
            </div>
          </div>

          <div class="filter-row bottom-row">
            <div class="control-item row-item">
              <label class="inline-label">Día:</label>
              <select id="diaSelect" v-model="diaSeleccionado" class="custom-select flexible-select">
                <option value="">Todos</option>
                <option v-for="d in diasSemana" :key="d.id" :value="d.id">{{ d.nombre }}</option>
              </select>
            </div>

            <div class="control-item row-item">
              <label class="inline-label">Turno:</label>
              <select id="turnoSelect" v-model="turnoSeleccionado" class="custom-select flexible-select">
                <option value="">Todos</option>
                <option v-for="t in turnos" :key="t.id" :value="t.id">{{ t.nombre }}</option>
              </select>
            </div>
          </div>
        </div>
        
        <div class="actions-layout">
          <button class="btn-consulta" @click="consultarProduccion">Consulta</button>                                            
        </div>
      </div>
    </div>

    <div class="content-vertical-flow">
      <div v-if="!tieneDiaYTurno && !loading && (produccionPROEVA.length > 0 || produccionPTEVA.length > 0)" class="alert-corporate-banner">
        <div class="alert-content-container">
          <div class="alert-title font-bold">Para filtrar la producción por el rango horario exacto, elija un día y turno.</div>
        </div>
      </div>

      <div v-if="loading" class="spinner-container">
        <div class="spinner-large"></div>
      </div>

      <template v-if="!loading && (produccionPROEVA.length > 0 || produccionPTEVA.length > 0)">
        
        <div v-if="produccionPROEVA.length > 0" class="card table-card custom-split-card">
          <div class="card-header">
            <h3 class="font-bold">INYECCIÓN</h3>
          </div>

          <div class="table-responsive-container table-mensual-scroll scroll-vertical-interno">
            <div class="div-table table-scrollable-x">
              <div class="div-table-header">
                <div 
                  v-for="columna in columnasVisibles(produccionPROEVA[0])" 
                  :key="'h-proeva-' + columna" 
                  :class="[columna === 'Linea' ? 'cell-linea-col sticky-col header-sticky' : 'cell-hour-col', 'div-table-th font-bold']"
                >
                  {{ columna === 'Linea' ? 'Descripción' : columna }}
                </div>
              </div>

              <div class="div-table-body">
                <div
                  v-for="(fila, index) in produccionPROEVA"
                  :key="'row-proeva-' + index"
                  class="div-table-tr interactable-row"
                  :class="{ 'is-selected-row': filaProevaSeleccionada === index }"
                  @click="filaProevaSeleccionada = filaProevaSeleccionada === index ? null : index"
                >
                  <div 
                    v-for="columna in columnasVisibles(produccionPROEVA[0])" 
                    :key="'d-proeva-' + columna" 
                    :class="[columna === 'Linea' ? 'cell-linea-col sticky-col body-sticky' : 'cell-hour-col', 'div-table-td']"
                  >
                    <template v-if="columna === 'Linea'">
                      <span class="font-bold text-nowrap">{{ limpiarCodigoLinea(fila.Linea) }}</span>
                    </template>
                    <template v-else>
                      <span v-if="fila[columna] === null || fila[columna] === undefined || fila[columna] === ''" class="null-badge">-</span>
                      <span v-else :class="{ 'font-numeric': !isNaN(fila[columna]) }">{{ fila[columna] }}</span>
                    </template>
                  </div>
                </div>
              </div>

              <div class="div-table-footer">
                <div class="div-table-tr row-total-dark-banner">
                  <div 
                    v-for="(columna, cIndex) in columnasVisibles(produccionPROEVA[0])" 
                    :key="'t-proeva-' + columna" 
                    :class="[columna === 'Linea' ? 'cell-linea-col sticky-col footer-sticky total-label-left' : 'cell-hour-col total-value-right', 'div-table-td font-numeric']"
                  >
                    <span v-if="cIndex === 0">TOTAL GENERAL</span>
                    <span v-else>{{ totalesPROEVA[columna] }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div v-if="produccionPTEVA.length > 0" class="card table-card custom-split-card">
          <div class="card-header">
            <h3 class="font-bold">TERMINADO</h3>
          </div>

          <div class="table-responsive-container table-mensual-scroll scroll-vertical-interno">
            <div class="div-table table-scrollable-x">
              <div class="div-table-header">
                <div 
                  v-for="columna in columnasVisibles(produccionPTEVA[0])" 
                  :key="'h-pteva-' + columna" 
                  :class="[columna === 'Linea' ? 'cell-linea-col sticky-col header-sticky' : 'cell-hour-col', 'div-table-th font-bold']"
                >
                  {{ columna === 'Linea' ? 'Descripción / Línea' : columna }}
                </div>
              </div>

              <div class="div-table-body">
                <div
                  v-for="(fila, index) in produccionPTEVA"
                  :key="'row-pteva-' + index"
                  class="div-table-tr interactable-row"
                  :class="{ 'is-selected-row': filaPtevaSeleccionada === index }"
                  @click="filaPtevaSeleccionada = filaPtevaSeleccionada === index ? null : index"
                >
                  <div 
                    v-for="columna in columnasVisibles(produccionPTEVA[0])" 
                    :key="'d-pteva-' + columna" 
                    :class="[columna === 'Linea' ? 'cell-linea-col sticky-col body-sticky' : 'cell-hour-col', 'div-table-td']"
                  >
                    <template v-if="columna === 'Linea'">
                      <span class="font-bold text-nowrap">{{ limpiarCodigoLinea(fila.Linea) }}</span>
                    </template>
                    <template v-else>
                      <span v-if="fila[columna] === null || fila[columna] === undefined || fila[columna] === ''" class="null-badge">-</span>
                      <span v-else :class="{ 'font-numeric': !isNaN(fila[columna]) }">{{ fila[columna] }}</span>
                    </template>
                  </div>
                </div>
              </div>

              <div class="div-table-footer">
                <div class="div-table-tr row-total-dark-banner">
                  <div 
                    v-for="(columna, cIndex) in columnasVisibles(produccionPTEVA[0])" 
                    :key="'t-pteva-' + columna" 
                    :class="[columna === 'Linea' ? 'cell-linea-col sticky-col footer-sticky total-label-left' : 'cell-hour-col total-value-right', 'div-table-td font-numeric']"
                  >
                    <span v-if="cIndex === 0">TOTAL GENERAL</span>
                    <span v-else>{{ totalesPTEVA[columna] }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

      </template>

      <div v-if="!loading && produccionPROEVA.length === 0 && produccionPTEVA.length === 0" class="empty-state-container">
        <div class="empty-state-card">
          <div class="icon-container-div"><span class="icon-wrapper">📊</span></div>
          <div class="text-container-div font-bold">No hay moldes cargados para los filtros seleccionados. Realiza una consulta.</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
    name: 'ProduccionEvaDashboard',
    data() {
        return {
            fecha_ini: '',
            fecha_fin: '',
            anio: 2026,
            semana: 1,
            loading: false,
            produccionPROEVA: [],
            produccionPTEVA: [],
            filaProevaSeleccionada: null,
            filaPtevaSeleccionada: null,
            diaSeleccionado: '',
            turnoSeleccionado: '',
            diasSemana: [
                { id: 1, nombre: 'Lunes' },
                { id: 2, nombre: 'Martes' },
                { id: 3, nombre: 'Miércoles' },
                { id: 4, nombre: 'Jueves' },
                { id: 5, nombre: 'Viernes' },
                { id: 6, nombre: 'Sábado' },
                { id: 0, nombre: 'Domingo' }
            ],
            turnos: [
                { id: 1, nombre: 'Turno 1' },
                { id: 2, nombre: 'Turno 2' },
                { id: 3, nombre: 'Turno 3' }
            ]
        }
    },
    watch: {
        semana() {
            this.get_periodoSemanal();            
        }
    },
    computed: {
        tieneDiaYTurno() {
            return this.diaSeleccionado !== '' && this.diaSeleccionado !== null && 
                   this.turnoSeleccionado !== '' && this.turnoSeleccionado !== null;
        },
        totalesPROEVA() {
            return this.calcularTotalesTabla(this.produccionPROEVA);
        },
        totalesPTEVA() {
            return this.calcularTotalesTabla(this.produccionPTEVA);
        }
    },
    methods: {
        columnasVisibles(primerObjeto) {
            if (!primerObjeto) return [];
            const excluidas = ['semana', 'dia', 'turno', 'diaseleccionado', 'turnoseleccionado', 'cvelinea', 'CveLinea'];
            
            return Object.keys(primerObjeto).filter(key => {
                const llaveMinuscula = key.toLowerCase().trim();
                if (excluidas.includes(llaveMinuscula)) return false;

                const esColumnaHora = /^h\d{2}$/.test(llaveMinuscula);
                if (esColumnaHora) {
                    const horaNivel = parseInt(llaveMinuscula.replace('h', ''), 10);
                    const turno = parseInt(this.turnoSeleccionado, 10);

                    if (!this.turnoSeleccionado || isNaN(turno)) return true;

                    if (turno === 1) {
                        return horaNivel >= 7 && horaNivel <= 17;
                    } else if (turno === 2) {
                        return horaNivel >= 18 && horaNivel <= 21;
                    } else if (turno === 3) {
                        return (horaNivel >= 22 && horaNivel <= 23) || (horaNivel >= 0 && horaNivel <= 6);
                    }
                }
                return true;
            });
        },
        limpiarCodigoLinea(texto) {
            if (!texto) return '';
            return texto.replace(/^\d{6}\s*-\s*/, '');
        },
        calcularTotalesTabla(dataset) {
            const totales = {};
            if (dataset.length === 0) return totales;

            const columnas = this.columnasVisibles(dataset[0]);
            columnas.forEach(columna => {
                const esColumnaSumable = /^h\d{2}$/.test(columna.toLowerCase().trim()) || 
                                         (!isNaN(dataset[0][columna]) && columna !== 'Linea');

                if (esColumnaSumable) {
                    totales[columna] = dataset.reduce((acc, fila) => {
                        const valor = Number(fila[columna]);
                        return acc + (!isNaN(valor) ? valor : 0);
                    }, 0);
                    
                    totales[columna] = totales[columna].toLocaleString('en-US', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2
                    });
                } else {
                    totales[columna] = '-';
                }
            });
            return totales;
        },
        async consultarProduccion() {
            this.loading = true;
            this.produccionPROEVA = [];
            this.produccionPTEVA = [];
            this.filaProevaSeleccionada = null;
            this.filaPtevaSeleccionada = null;

            const payload = {
                "fecha_ini": this.fecha_ini,
                "fecha_fin": this.fecha_fin,
                "dia": this.diaSeleccionado !== '' ? this.diaSeleccionado.toString() : '',     
                "turno": this.turnoSeleccionado !== '' ? this.turnoSeleccionado.toString() : ''  
            };

            try {
                const [resPROEVA, resPTEVA] = await Promise.all([
                    fetch('/api/getproduccionPROEVA', {
                        method: 'POST',
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify(payload)
                    }).then(res => res.json()).catch(() => []),

                    fetch('/api/getproduccionPTEVA', {
                        method: 'POST',
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify(payload)
                    }).then(res => res.json()).catch(() => []),
                ]);

                this.produccionPROEVA = resPROEVA;
                this.produccionPTEVA = resPTEVA;
            } catch (error) {
                console.error("Error al obtener la producción:", error);
            } finally {
                this.loading = false;
            }
        },
        get_periodoSemanal() {
            const fechaInicioAnio = new Date(this.anio, 0, 1);
            const diaSemana = fechaInicioAnio.getDay() || 7;

            const fIni = new Date(fechaInicioAnio);
            fIni.setDate(fechaInicioAnio.getDate() + (this.semana - 1) * 7 + (1 - diaSemana));
            this.fecha_ini = fIni.toISOString().slice(0, 10);

            const fFin = new Date(fIni);
            fFin.setDate(fFin.getDate() + 6);
            this.fecha_fin = fFin.toISOString().slice(0, 10);
        },
        get_semanaActual() {
            const date = new Date();
            const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
            const dayNum = d.getUTCDay() || 7; 
            d.setUTCDate(d.getUTCDate() + 4 - dayNum);
            const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
            this.semana = Math.ceil(((d - yearStart) / 86400000 + 1) / 7);    
            this.anio = d.getFullYear();        
        },
        inicializarFiltrosPorDefecto() {
            const hoy = new Date();
            this.diaSeleccionado = hoy.getDay(); 
            this.turnoSeleccionado = 1; 
        }
    },
    mounted() {
        this.get_semanaActual();
        this.get_periodoSemanal();
        this.inicializarFiltrosPorDefecto(); 
    }
}
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700;900&display=swap');

* { box-sizing: border-box; margin: 0; padding: 0; }

.dashboard-wrapper {
  font-family: 'Geist', -apple-system, BlinkMacSystemFont, sans-serif;
  background-color: #f1f5f9;
  min-height: 100vh;
  padding: 15px; 
  color: #1e293b;
}

.control-panel {
  background: white;
  padding: 20px;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.05);
  margin: 0 auto 20px auto;
  max-width: 1200px;
  border: 1px solid #e2e8f0;
}

.controls-container { 
  display: grid;
  grid-template-columns: 1fr;
  gap: 20px;
  align-items: center;
}

.filters-layout { 
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.filter-row {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 12px;
  width: 100%;
}

.control-item { display: flex; flex-direction: column; gap: 6px; width: 100%; }
.control-item.row-item { flex-direction: column; align-items: flex-start; gap: 6px; }

.compact-label {
  font-size: 0.75rem; 
  font-weight: 700; 
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.inline-label {
  font-size: 0.85rem;
  font-weight: 600;
  color: #475569;
}

.periodo-inputs-flow { 
  display: flex; 
  flex-wrap: wrap;
  align-items: center; 
  gap: 8px; 
  width: 100%; 
}

.fechas-range-container { 
  display: flex; 
  align-items: center; 
  gap: 6px; 
  flex-grow: 1;
  width: 100%;
}

.custom-select, .custom-input {
  padding: 0 12px; 
  border: 1px solid #e2e8f0; 
  border-radius: 8px;
  font-size: 0.88rem; 
  font-weight: 500; 
  color: #0f172a; 
  height: 40px; 
  outline: none;
  background-color: #ffffff;
  transition: border-color 0.2s;
  width: 100%;
}

.sem-select { width: 100%; }
.custom-input { text-align: center; flex: 1; min-width: 110px; }
.range-separator, .range-separator-inner { color: #cbd5e1; font-size: 0.88rem; }

.actions-layout {
  display: flex;
  width: 100%;
}

.btn-consulta {
  background-color: #0b1329; 
  color: white; 
  border: none; 
  width: 100%;
  height: 44px; 
  font-size: 0.95rem; 
  font-weight: 700; 
  border-radius: 8px; 
  cursor: pointer;
  display: flex; 
  align-items: center; 
  justify-content: center;
  transition: background-color 0.15s, transform 0.1s;
}
.btn-consulta:hover { background-color: #1c2541; }
.btn-consulta:active { transform: scale(0.99); }

.content-vertical-flow { 
  display: flex; 
  flex-direction: column; 
  gap: 15px; 
  max-width: 1200px; 
  margin: 0 auto; 
}

.custom-split-card {
  display: flex;
  flex-direction: column;
  background: white; 
  border-radius: 12px; 
  padding: 16px; 
  border: 1px solid #e2e8f0;
}

.card-header h3 { font-size: 1.1rem; font-weight: 700; color: #0f172a; margin-bottom: 12px; }

/* CONTENEDOR DE SCROLL PADRE */
.table-responsive-container {
  width: 100%;
  overflow-x: auto;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch; 
}

.scroll-vertical-interno {
  max-height: 55vh; 
  padding-bottom: 5px;
  border-radius: 8px;
}

/* ANCHO REAL TOTAL EXPANSIBLE */
.table-scrollable-x { 
  display: inline-flex !important; /* Cambiado a inline-flex para respetar max-content perfectamente */
  flex-direction: column; 
  min-width: 100%; 
  width: max-content; 
}

.div-table { display: flex; flex-direction: column; }

.div-table-header { 
  display: flex; 
  width: 100%; 
  background: #f8fafc; 
  border-bottom: 2px solid #e2e8f0; 
  position: sticky;
  top: 0;
  z-index: 4; /* Mayor z-index para evitar superposiciones */
}
.div-table-body { display: flex; flex-direction: column; width: 100%; }
.div-table-tr { display: flex; width: 100%; border-bottom: 1px solid #f1f5f9; }

.div-table-td, .div-table-th {
  padding: 12px 14px; display: flex; align-items: center; justify-content: center; text-align: center; font-size: 0.88rem;
}
.div-table-th { font-size: 0.75rem; text-transform: uppercase; color: #475569; font-weight: 700; letter-spacing: 0.05em; }

.cell-linea-col { flex: 0 0 160px !important; max-width: 160px !important; width: 160px !important; }
.cell-hour-col { flex: 1 0 90px !important; max-width: 130px !important; }
.text-nowrap { white-space: nowrap !important; }

.interactable-row { cursor: pointer; border-left: 3px solid transparent; }
.interactable-row:hover { background-color: #f8fafc; }
.is-selected-row { background-color: #f0f4ff !important; border-left: 3px solid #6366f1 !important; }

/* ==========================================================================
   NUEVO FIX: COLUMNA DE DESCRIPCIÓN FIJA (STICKY HORIZONTAL)
   ========================================================================== */
.sticky-col {
  position: sticky !important;
  left: 0 !important;
  box-shadow: 4px 0 8px -4px rgba(0, 0, 0, 0.15); /* Sombra elegante al deslizar */
}

.header-sticky {
  background-color: #f8fafc !important;
  z-index: 5;
}

.body-sticky {
  background-color: #ffffff !important;
  z-index: 3;
}

/* Mantener el color correcto cuando se selecciona la fila */
.is-selected-row .body-sticky {
  background-color: #f0f4ff !important;
}

.footer-sticky {
  background-color: #0b1329 !important;
  z-index: 5;
}

/* FOOTER FIX MÓVILES */
.div-table-footer {
  position: sticky;
  bottom: 0;
  z-index: 4;
  background: #0b1329;
  width: 100%; 
  display: flex;
  flex-direction: column;
}

.row-total-dark-banner { 
  background-color: #0b1329 !important; 
  color: #ffffff !important;
  font-weight: 700; 
  display: flex;
  width: 100%;
}

.row-total-dark-banner .div-table-td { color: #ffffff !important; }
.total-label-left { justify-content: flex-start !important; text-align: left !important; font-weight: 800; }
.total-value-right { justify-content: flex-end !important; text-align: right !important; font-weight: 700; }

.font-bold { font-weight: 700; }
.font-numeric { font-variant-numeric: tabular-nums; }
.null-badge { color: #cbd5e1; font-weight: bold; }

.alert-corporate-banner { background: white; border: 1px solid #cbd5e1; border-left: 4px solid #1e293b; padding: 14px; border-radius: 8px; }
.alert-title { font-size: 0.85rem; color: #1e293b; }

.spinner-container { display: flex; justify-content: center; padding: 40px 0; }
.spinner-large { width: 32px; height: 32px; border: 3px solid #e2e8f0; border-top: 3px solid #4f46e5; border-radius: 50%; animation: spin 0.8s linear infinite; }
@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }

.empty-state-card { background: white; border: 1px solid #e2e8f0; border-radius: 12px; padding: 40px 20px; text-align: center; }

/* ==========================================================================
   MEDIA QUERIES (ESCRITORIO & TABLETS GRANDES)
   ========================================================================== */
@media (min-width: 768px) {
  .dashboard-wrapper { padding: 20px 25px; }
  .controls-container { grid-template-columns: 1fr auto; gap: 24px; }
  .filter-row { flex-direction: row; align-items: center; gap: 16px; }
  .bottom-row { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
  .control-item.row-item { flex-direction: row; align-items: center; gap: 8px; }
  .sem-select { width: 100px; }
  .fechas-range-container { width: auto; flex-grow: 0; }
  .actions-layout { width: auto; align-self: stretch; align-items: flex-end; padding-top: 18px; }
  .btn-consulta { width: 220px; height: 40px; }
  .scroll-vertical-interno { max-height: calc(38vh - 40px); }
  
  /* En pantallas grandes quitamos el comportamiento sticky de la columna si hay espacio de sobra */
  .table-scrollable-x { width: 100%; display: flex !important; }
}
</style>