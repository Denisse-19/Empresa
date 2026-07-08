<template>
  <div class="dashboard-wrapper">
    <div class="control-panel">
      <div class="controls-container">        
        
        <div class="control-group">
          <label class="main-label">Periodo Semanal</label>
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

          <div class="filtros-secundarios-inline">
            <div class="sub-group-inline">
              <span class="inline-label">Día:</span>
              <select id="diaSelect" v-model="diaSeleccionado" class="custom-select micro-select">
                <option value="">Todos</option>
                <option v-for="d in diasSemana" :key="d.id" :value="d.id">{{ d.nombre }}</option>
              </select>
            </div>

            <div class="sub-group-inline">
              <span class="inline-label">Turno:</span>
              <select id="turnoSelect" v-model="turnoSeleccionado" class="custom-select micro-select">
                <option value="">Todos</option>
                <option v-for="t in turnos" :key="t.id" :value="t.id">{{ t.nombre }}</option>
              </select>
            </div>
          </div>
        </div>

        <div class="control-group">
          <label for="lineaSelect" class="main-label">Filtrar por Línea</label> 
          <select id="lineaSelect" v-model="lineaSeleccionada" class="custom-select">
            <option value="">Todas las líneas disponibles</option>
            <option v-for="x in lineas" :key="x.Linea" :value="x">
              {{ x.Linea }} - {{ x.Descrip || x.Descripcion }}
            </option>                    
          </select>            
        </div>                 
        
        <button class="btn-consulta" @click="getMoldesenUso">Consulta</button>                                            
      </div>
    </div>

    <div class="content-vertical-flow">
      
      <!-- Alerta de Días y Turnos con Colores Empresariales Sobrios -->
      <div v-if="!tieneDiaYTurno && !loading && (moldes.length > 0 || moldesFiltrados.length > 0)" class="alert-corporate-banner">
        <div class="alert-icon-container">        </div>
        <div class="alert-content-container">
          <div class="alert-title font-bold">Para ver la producción del día eliga un día y turno </div>
        </div>
      </div>

      <!-- Tabla de Producción Detallada -->
      <div v-if="moldes.length > 0" class="card table-card">
        <div class="card-header">
          <h3 class="font-bold">
            {{ tieneDiaYTurno ? 'Producción del Día / Turno' : 'Producción General del Periodo' }}
          </h3>
        </div>

        <div class="table-responsive-container table-mensual-scroll">
          <div class="div-table table-scrollable-x">
            
            <div class="div-table-header">
              <div class="div-table-th font-bold cell-index-fix">#</div>
              <div 
                v-for="columna in columnasVisibles(moldes[0])" 
                :key="columna" 
                class="div-table-th font-bold cell-dynamic-hour"
              >
                {{ columna }}
              </div>
            </div>

            <div class="div-table-body">
              <div
                v-for="(fila, index) in moldes"
                :key="'molde-' + index"
                class="div-table-tr interactable-row"
                :class="{ 'is-selected-row': filaMoldeSeleccionada === index }"
                @click="seleccionarFilaMolde(index)"
              >
                <div class="div-table-td cell-index-fix font-bold text-muted">
                  {{ index + 1 }}
                </div>

                <div 
                  v-for="columna in columnasVisibles(moldes[0])" 
                  :key="columna" 
                  class="div-table-td cell-dynamic-hour"
                >
                  <span v-if="fila[columna] === null || fila[columna] === undefined || fila[columna] === ''" class="null-badge">-</span>
                  <span v-else :class="{ 'font-numeric': !isNaN(fila[columna]) }">{{ fila[columna] }}</span>
                </div>
              </div>
            </div>

            <div class="div-table-footer">
              <div class="div-table-tr row-total-master">
                <div class="div-table-td cell-index-fix font-bold text-indigo" style="font-size: 0.75rem;">TOTAL</div>
                <div 
                  v-for="columna in columnasVisibles(moldes[0])" 
                  :key="'total-col-' + columna" 
                  class="div-table-td cell-dynamic-hour font-numeric text-highlight-master"
                >
                  {{ totalesHoras[columna] }}
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>

      <!-- Sección de Resumen de Líneas -->
      <div v-if="moldesFiltrados.length > 0 && Object.keys(moldesAgrupados).length > 0" class="cards-container">
        
        <div v-for="(grupo, nombreLinea) in moldesAgrupados" :key="nombreLinea" class="card table-card">
          <div class="card-header">
            <h3 class="font-bold">Línea {{ nombreLinea }} — {{ grupo.descripcion }}</h3>
          </div>

          <div class="table-responsive-container">
            <div class="div-table">
              
              <div class="div-table-header">
                <div class="div-table-th font-bold">Talla</div>
                <div class="div-table-th font-bold">En Uso</div>
                <div class="div-table-th font-bold">Disponibles</div>
                <div class="div-table-th font-bold">Capacidad</div>
                <div class="div-table-th font-bold text-indigo">Cap. En Uso</div>
              </div>

              <div class="div-table-body">
                <div v-for="(m, index) in grupo.items" :key="index" class="div-table-tr interactable-row">
                  <div class="div-table-td font-bold">{{ m.Talla }}</div>
                  <div class="div-table-td text-indigo font-numeric">{{ m.MoldesenUso }}</div>
                  <div class="div-table-td text-positive font-numeric">{{ m.Disponibles }}</div>
                  <div class="div-table-td font-numeric">{{ m.Capacidad }}</div>
                  <div class="div-table-td text-indigo font-bold font-numeric">{{ m.CapacidadenUso }}</div>
                </div>
              </div>

              <div class="div-table-footer">
                <div class="div-table-tr row-total-master">
                  <div class="div-table-td font-bold">SUBTOTAL</div>
                  <div class="div-table-td text-indigo font-numeric">{{ grupo.totalEnUso }}</div>
                  <div class="div-table-td text-positive font-numeric">{{ grupo.totalDisponibles }}</div>
                  <div class="div-table-td font-numeric">{{ grupo.totalCapacidad }}</div>
                  <div class="div-table-td text-highlight-master font-numeric">{{ grupo.totalCapacidadEnUso }}</div>
                </div>
              </div>

            </div>
          </div>
        </div>

        <div v-if="moldesFiltrados.length > 1" class="card table-card">
          <div class="card-header">
            <h3 class="font-bold text-indigo">TOTAL PLANTA (RESUMEN ACUMULADO)</h3>
          </div>

          <div class="table-responsive-container">
            <div class="div-table">
              
              <div class="div-table-header">
                <div class="div-table-th font-bold">Concepto</div>
                <div class="div-table-th font-bold">Total En Uso</div>
                <div class="div-table-th font-bold">Total Disponibles</div>
                <div class="div-table-th font-bold">Total Capacidad</div>
                <div class="div-table-th font-bold text-indigo">Total Cap. En Uso</div>
              </div>

              <div class="div-table-body">
                <div class="div-table-tr row-total-master" style="background-color: #f0f4ff !important;">
                  <div class="div-table-td font-bold text-indigo">TOTAL GLOBAL</div>
                  <div class="div-table-td text-indigo font-numeric text-xl">{{ totalEnUso }}</div>
                  <div class="div-table-td text-positive font-numeric text-xl">{{ totalDisponibles }}</div>
                  <div class="div-table-td font-numeric text-xl">{{ totalCapacidad }}</div>
                  <div class="div-table-td text-highlight-master font-numeric text-xl">{{ totalCapacidadEnUso }}</div>
                </div>
              </div>

            </div>
          </div>
        </div>

      </div>

      <!-- Sección de Estado Vacío Ajustada exactamente como en image_72da97.png -->
      <div v-else class="empty-state-container">
        <div v-if="loading" class="spinner-large"></div>
        
        <!-- Ahora es una tarjeta limpia y alta al 100% que alinea todo al centro vertical y horizontal -->
        <div v-else class="empty-state-card">
          <div class="icon-container-div">
            <span class="icon-wrapper">📊</span>
          </div>
          <div class="text-container-div font-bold">
            No hay moldes cargados para los filtros seleccionados. Realiza una consulta.
          </div>
        </div>
      </div>

    </div>
  </div>
</template>

<script>
export default {
    name: 'SeguimientoSuela',
    data() {
        return {
            fecha_ini: '',
            fecha_fin: '',
            anio: 2026,
            moldes: [],          
            moldesResumen: [],   
            semana: 1,
            lineas: [], 
            lineaSe: '',
            lineaSeleccionada: '',            
            loading: false,
            filaMoldeSeleccionada: null,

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
        },
        lineaSeleccionada() {
            this.lineaSe = this.lineaSeleccionada && typeof this.lineaSeleccionada === 'object' 
                ? this.lineaSeleccionada.Linea || '' 
                : '';
        }
    },
    computed: {
        tieneDiaYTurno() {
            return this.diaSeleccionado !== '' && this.diaSeleccionado !== null && 
                   this.turnoSeleccionado !== '' && this.turnoSeleccionado !== null;
        },
        totalesHoras() {
            const totales = {};
            if (this.moldes.length === 0) return totales;

            const columnas = this.columnasVisibles(this.moldes[0]);
            
            columnas.forEach(columna => {
                const esColumnaSumable = /^h\d{2}$/.test(columna.toLowerCase().trim()) || 
                                         !isNaN(this.moldes[0][columna]);

                if (esColumnaSumable) {
                    const suma = this.moldes.reduce((acc, fila) => {
                        const valor = Number(fila[columna]);
                        return acc + (!isNaN(valor) ? valor : 0);
                    }, 0);
                    totales[columna] = suma;
                } else {
                    totales[columna] = '-';
                }
            });
            return totales;
        },
        moldesFiltrados() {
            let resultado = this.moldesResumen;
            if (this.lineaSe) {
                resultado = resultado.filter(m => String(m.Linea || m.linea).trim() === String(this.lineaSe).trim());
            }
            return resultado;
        },
        moldesAgrupados() {
            if (!this.moldesFiltrados || this.moldesFiltrados.length === 0) return {};

            const grupos = {};
            this.moldesFiltrados.forEach(m => {
                const llaveLinea = m.Linea || m.linea;
                if (!llaveLinea) return;

                if (!grupos[llaveLinea]) {
                    grupos[llaveLinea] = {
                        descripcion: m.Descripcion || m.descripcion || 'Sin Descripción',
                        items: [],
                        totalEnUso: 0,
                        totalDisponibles: 0,
                        totalCapacidad: 0,
                        totalCapacidadEnUso: 0 
                    };
                }

                const item = {
                    Talla: m.Talla || m.talla || '-',
                    MoldesenUso: Number(m.MoldesenUso ?? m.moldesenuso ?? 0),
                    Disponibles: Number(m.Disponibles ?? m.disponibles ?? 0),
                    Capacidad: Number(m.Capacidad ?? m.capacidad ?? 0),
                    CapacidadenUso: Number(m.CapacidadenUso ?? m.capacidadenuso ?? 0)
                };

                grupos[llaveLinea].items.push(item);
                grupos[llaveLinea].totalEnUso += item.MoldesenUso;
                grupos[llaveLinea].totalDisponibles += item.Disponibles;
                grupos[llaveLinea].totalCapacidad += item.Capacidad;
                grupos[llaveLinea].totalCapacidadEnUso += item.CapacidadenUso; 
            });
            return grupos;
        },
        totalEnUso() {
            return this.moldesFiltrados.reduce((sum, m) => sum + (Number(m.MoldesenUso ?? m.moldesenuso) || 0), 0);
        },
        totalDisponibles() {
            return this.moldesFiltrados.reduce((sum, m) => sum + (Number(m.Disponibles ?? m.disponibles) || 0), 0);
        },
        totalCapacidad() {
            return this.moldesFiltrados.reduce((sum, m) => sum + (Number(m.Capacidad ?? m.capacidad) || 0), 0);
        },
        totalCapacidadEnUso() {
            return this.moldesFiltrados.reduce((sum, m) => sum + (Number(m.CapacidadenUso ?? m.capacidadenuso) || 0), 0);
        }
    },
    methods: {
        seleccionarFilaMolde(index) {
            this.filaMoldeSeleccionada = this.filaMoldeSeleccionada === index ? null : index;
        },
        columnasVisibles(primerObjeto) {
            if (!primerObjeto) return [];
            const excluidas = ['semana', 'dia', 'turno', 'diaseleccionado', 'turnoseleccionado'];
            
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
        get_periodoSemanal() {
            const fechaInicioAnio = new Date(this.anio, 0, 1);
            const diaSemana = fechaInicioAnio.getDay() || 7;

            const fIni = new Date(fechaInicioAnio);
            fIni.setDate(fechaInicioAnio.getDate() + (this.semana - 1) * 7 + (1 - diaSemana));
            this.fecha_ini = fIni.toISOString().slice(0, 10);

            const fFin = new Date(fIni);
            fFin.setDate(fFin.getDate() + 6);
            this.fecha_fin = fFin.toISOString().slice(0, 10);
            
            this.lineaSeleccionada = '';
            this.getLineasenUso();
        },
        get_semanaActual() {
            const date = new Date();
            const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
            const dayNum = d.getUTCDay() || 7; 
            d.setUTCDate(d.getUTCDate() + 4 - dayNum);
            const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
            const semanaActual = Math.ceil(((d - yearStart) / 86400000 + 1) / 7);
            this.semana = semanaActual;    
            this.anio = d.getFullYear();        
        },
        async getLineasenUso() {            
            this.lineas = [];
            try {
                const response = await fetch('/api/getLineasenUSO', {
                    method: 'POST',
                    headers: { "Content-Type": "application/json" },                        
                    body: JSON.stringify({ "fecha_ini": this.fecha_ini, "fecha_fin": this.fecha_fin })
                });
                this.lineas = await response.json();        
            } catch (error) {                
                console.error(error);
            }          
        },
        
        async getMoldesenUso() {
            this.loading = true;
            this.moldes = [];
            this.moldesResumen = []; 
            this.filaMoldeSeleccionada = null;

            const lineaFiltro = this.lineaSeleccionada && typeof this.lineaSeleccionada === 'object' 
                ? String(this.lineaSeleccionada.Linea || '').trim() 
                : '';

            const filtrosConsulta = {
                "fecha_ini": this.fecha_ini,
                "fecha_fin": this.fecha_fin,
                "linea": lineaFiltro, 
                "dia": this.diaSeleccionado !== '' ? this.diaSeleccionado.toString() : '',     
                "turno": this.turnoSeleccionado !== '' ? this.turnoSeleccionado.toString() : ''  
            };

            try {
                const [dataDetalle, dataResumen] = await Promise.all([
                    fetch('/api/getMoldesDiaTurno', {
                        method: 'POST',
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify(filtrosConsulta) 
                    }).then(res => res.json()).catch(() => []),
                    
                    fetch('/api/getMoldesenUSO', {
                        method: 'POST',
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ 
                            "fecha_ini": this.fecha_ini, 
                            "fecha_fin": this.fecha_fin, 
                            "linea": lineaFiltro 
                        }) 
                    }).then(res => res.json()).catch(() => [])
                ]);
                
                this.moldes = dataDetalle;
                this.moldesResumen = dataResumen;

            } catch (error) {
                console.error("Error al sincronizar las tablas del dashboard:", error);
            } finally {
                this.loading = false;                
            }
        }               
    },
    mounted() {
        this.get_semanaActual();
        this.get_periodoSemanal();         
    }
}
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700;900&display=swap');

* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

.dashboard-wrapper {
  font-family: 'Geist', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  background-color: #f1f5f9;
  min-height: 100vh;
  padding: 25px;
  color: #1e293b;
  overflow-x: hidden;
  letter-spacing: -0.01em;
}

/* Colores Empresariales y de Operación de Alto Nivel */
.alert-corporate-banner {
  display: flex;
  align-items: center;
  gap: 14px;
  background-color: #ffffff;
  border: 1px solid #cbd5e1;
  border-left: 4px solid #1e293b; 
  padding: 16px 20px;
  border-radius: 8px;
  width: 100%;
  box-shadow: 0 1px 3px rgba(0,0,0,0.05);
  margin-bottom: 5px;
}

.alert-icon-container {
  display: flex;
  align-items: center;
  justify-content: center;
}

.alert-icon {
  font-size: 1.15rem;
}

.alert-content-container {
  display: flex;
  flex-direction: column;
}

.alert-title {
  font-size: 0.88rem;
  color: #1e293b;
  line-height: 1.45;
}

/* Contenedor padre que empuja al 100% simétrico */
.empty-state-container { 
  display: flex; 
  justify-content: center; 
  align-items: center; 
  width: 100%; 
}

/* Ajustado idéntico a image_72da97.png: Caja blanca espaciosa centrada verticalmente */
.empty-state-card {
  background-color: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 90px 20px; /* Le da la misma altura generosa del ejemplo */
  display: flex;
  flex-direction: column; /* Icono arriba, texto abajo */
  align-items: center;
  justify-content: center;
  gap: 16px;
  width: 100%; /* Ajuste perfecto al layout de tus filtros */
  box-shadow: 0 1px 3px rgba(0,0,0,0.02);
}

.icon-container-div {
  display: flex;
  align-items: center;
  justify-content: center;
}

.icon-wrapper { 
  font-size: 2.8rem; /* Icono grande en el centro */
  display: inline-block;
}

.text-container-div {
  font-size: 0.95rem;
  color: #334155;
  text-align: center; /* Centrado horizontal */
}

.table-responsive-container {
  width: 100%;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  padding-bottom: 5px;
}

.table-scrollable-x {
  display: inline-flex !important;
  flex-direction: column;
  min-width: 100%;
  width: max-content;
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
  flex-direction: row;
  align-items: flex-end;
  justify-content: space-between;
  gap: 20px;
  width: 100%;
}

.control-group {
  display: flex;
  flex-direction: column;
  gap: 5px;
  width: 100%;
}

.periodo-inputs-flow { display: flex; align-items: center; gap: 8px; width: 100%; }
.filtros-secundarios-inline { display: flex; gap: 12px; width: 100%; margin-top: 8px; }
.sub-group-inline { display: flex; align-items: center; gap: 6px; flex: 1; }
.inline-label { font-size: 0.75rem; font-weight: 700; color: #64748b; }

.micro-select {
  height: 32px !important;
  padding: 4px 8px !important;
  font-size: 0.8rem !important;
  border-radius: 6px !important;
  font-weight: 500 !important;
}

.fechas-range-container { display: flex; align-items: center; gap: 4px; flex: 1; }
.main-label { font-size: 0.7rem; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em; }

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
.custom-select:focus { border-color: #6366f1; }
.sem-select { width: 110px; }
.custom-input { text-align: center; font-size: 0.82rem; }
.range-separator, .range-separator-inner { color: #94a3b8; font-weight: 700; }

.btn-consulta {
  background-color: #0f172a;
  color: white;
  border: none;
  padding: 11px 24px;
  font-size: 0.9rem;
  font-weight: 700;
  border-radius: 10px;
  cursor: pointer;
  transition: background 0.2s;
  height: 42px;
}
.btn-consulta:hover { background-color: #1e293b; }

.content-vertical-flow {
  display: flex;
  flex-direction: column;
  gap: 20px;
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
}

.cards-container {
  display: flex;
  flex-direction: column;
  gap: 20px;
  width: 100%;
}

.card {
  background: white;
  border-radius: 12px;
  padding: 18px;
  border: 1px solid #e2e8f0;
  width: 100%;
  box-shadow: 0 1px 3px rgba(0,0,0,0.02);
}

.card-header h3 {
  font-size: 1.1rem;
  font-weight: 700;
  margin: 0;
  color: #0f172a;
  letter-spacing: -0.02em;
}

.interactable-row {
  cursor: pointer;
  transition: background-color 0.15s ease, border-left-color 0.15s ease;
  border-left: 3px solid transparent;
}
.interactable-row:hover { background-color: #f8fafc; }
.is-selected-row {
  background-color: #f0f4ff !important;
  border-left: 3px solid #6366f1 !important;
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
  padding: 12px 10px;
  font-size: 0.72rem;
  text-transform: uppercase;
  color: #475569;
  text-align: center;
  font-weight: 700;
  letter-spacing: 0.05em;
  display: flex;
  align-items: center;
  justify-content: center;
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

.div-table-td {
  flex: 1;
  padding: 12px 10px;
  font-size: 0.88rem;
  color: #0f172a;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
}

.cell-dynamic-hour {
  flex: 1 0 90px !important; 
  max-width: 150px;
}

.cell-index-fix { 
  flex: 0 0 50px !important; 
  max-width: 50px; 
}

.font-bold { font-weight: 700; }
.font-numeric { font-variant-numeric: tabular-nums; font-weight: 600; }
.text-indigo { color: #4f46e5 !important; }
.text-positive { color: #16a34a !important; }
.text-muted { color: #94a3b8; }
.null-badge { color: #cbd5e1; font-weight: bold; }
.text-xl { font-size: 1.15rem !important; }

.div-table-footer { display: flex; flex-direction: column; width: 100%; }
.row-total-master {
  background-color: #f8fafc !important;
  border-top: 2px solid #cbd5e1;
  border-bottom: none !important;
  font-weight: 700;
}
.text-highlight-master { color: #4f46e5 !important; font-weight: 800; }

.spinner-large {
  width: 32px; height: 32px;
  border: 3px solid #e2e8f0; border-top: 3px solid #4f46e5; border-radius: 50%;
  animation: spin 0.8s linear infinite; margin: 40px auto;
}
@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

@media (max-width: 767px) {
  .controls-container { flex-direction: column; align-items: stretch; gap: 14px; }
  .periodo-inputs-flow { flex-direction: column; align-items: flex-start; gap: 10px; }
  .fechas-range-container { width: 100%; }
  .range-separator { display: none; }
  .sem-select { width: 100% !important; }
  .btn-consulta { width: 100%; margin-top: 5px; }
  .div-table:not(.table-scrollable-x) { min-width: 650px !important; } 
  .empty-state-card { padding: 60px 15px; }
}
</style>