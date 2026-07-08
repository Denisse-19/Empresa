<template>
  <div class="dashboard-wrapper">
    
    <div class="control-panel">
      <div class="controls-container">
        
        <div class="control-group">
          <label class="main-label">PERIODO SEMANAL</label>
          <div class="periodo-inputs-flow">
            <select v-model="semana" @change="cambioSemana()" class="custom-select sem-select"> 
              <option :value="0">Manual</option>
              <option v-for="n in 53" :key="n" :value="n">Sem {{ n }}</option>
            </select>
            
            <span class="range-separator">-</span>
            
            <div class="fechas-range-container">
              <input 
                id="fechaIni" 
                type="date" 
                v-model="fecha_ini" 
                @change="cambioFechaManual()"
                class="custom-input"
              >
              <span class="range-separator-inner">-</span>
              <input 
                id="fechaFin" 
                type="date" 
                v-model="fecha_fin" 
                @change="cambioFechaManual()"
                class="custom-input"
              >
            </div>
          </div>
        </div>

        <div class="control-group">
          <label for="lineaSelect" class="main-label">FILTRAR POR LÍNEA</label>
          <select 
            id="lineaSelect" 
            v-model="lineaSeleccionada" 
            :disabled="gruposResultado.length === 0"
            class="custom-select"
          >
            <option value="">Todas las líneas disponibles</option>
            <option v-for="x in lineas" :key="x.Linea" :value="x">
              {{ x.Linea }} - {{ x.Descrip || x.Descripcion }}
            </option>                    
          </select>
        </div>

      </div>
    </div>

    <div class="content-vertical-flow">
      <div v-if="gruposResultadoFiltrados.length > 0 && !loading" class="cards-container">
        
        <div v-for="(grupo, gIdx) in gruposResultadoFiltrados" :key="'g-'+gIdx" class="card table-card">
          <div class="card-header">
            <h3 class="font-bold">📋 {{ grupo.titulo }}</h3>
          </div>

          <div class="table-responsive-container">
            <div class="div-table">
              
              <div class="div-table-header">
                <div v-for="clave in encabezadosOrdenados" :key="clave" class="div-table-th font-bold">
                  {{ mapearNombreColumna(clave) }}
                </div>
              </div>
              
              <div class="div-table-body">
                <div v-for="(item, index) in grupo.items" :key="index" class="div-table-tr interactable-row">
                  <div 
                    v-for="clave in encabezadosOrdenados" 
                    :key="clave" 
                    class="div-table-td"
                    :class="{ 'font-bold': clave === 'Talla', 'font-numeric': esCampoNumerico(clave) }"
                  >
                    <template v-if="clave === 'Talla'">
                      {{ item.Talla }}
                    </template>
                    <template v-else>
                      <span v-if="item[clave] === null || item[clave] === undefined || item[clave] === ''" class="null-badge">-</span>
                      <span v-else>{{ formatNumber(item[clave]) }}</span>
                    </template>
                  </div>
                </div>
              </div>

              <div class="div-table-footer">
                <div class="div-table-tr row-total-master">
                  <div 
                    v-for="clave in encabezadosOrdenados" 
                    :key="'sub-'+clave" 
                    class="div-table-td"
                    :class="{ 'font-bold text-indigo': clave === 'Talla', 'font-numeric text-highlight-master': clave !== 'Talla' }"
                  >
                    <span v-if="clave === 'Talla'">SUBTOTAL</span>
                    <span v-else>{{ grupo.subtotales[clave] ? formatNumber(grupo.subtotales[clave]) : 0 }}</span>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>

        <div class="card table-card" style="border: 1px solid #cbd5e1;">
          <div class="card-header" style="background-color: #f8fafc; border-bottom: 1px solid #e2e8f0; padding: 14px 18px;">
            <h3 class="font-bold text-indigo">📊 RESUMEN TOTAL GENERAL SEMANAL</h3>
          </div>
          
          <div class="table-responsive-container">
            <div class="div-table">
              
              <div class="div-table-header">
                <div v-for="clave in encabezadosOrdenados" :key="'gt-'+clave" class="div-table-th font-bold">
                  {{ mapearNombreColumna(clave) }}
                </div>
              </div>
              
              <div class="div-table-body">
                <div class="div-table-tr row-total-master" style="background-color: #f0f4ff !important;">
                  <div 
                    v-for="clave in encabezadosOrdenados" 
                    :key="'gt-cell-'+clave" 
                    class="div-table-td text-xl"
                    :class="{ 'font-bold text-indigo': clave === 'Talla', 'font-numeric text-highlight-master': clave !== 'Talla' }"
                  >
                    <span v-if="clave === 'Talla'">TOTAL GLOBAL</span>
                    <span v-else>{{ totalGeneral[clave] ? formatNumber(totalGeneral[clave]) : 0 }}</span>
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
            <div class="icon-wrapper">📊</div>
            <p class="font-bold">No se encontraron datos registrados para este periodo</p>
          </template>
        </div>
      </div>

    </div>
  </div>
</template>

<script>
export default {
  name: 'ProgramaMezclado',
  data() {
    return {
      submenuAbierto: false,
      fecha_ini: '', 
      fecha_fin: '',
      anio: 2026,
      semana: 1,            
      programa: [], 
      gruposResultado: [], 
      totalGeneral: {},    
      loading: false,
      lineas: [], 
      lineaSeleccionada: '',
      camposNumericos: ['Atraso', 'Lunes', 'Martes', 'Miercoles', 'Jueves', 'Viernes', 'Sabado', 'Total', 'Impreso']
    }
  },
  computed: {
    encabezadosOrdenados() {
      return ['Talla', ...this.camposNumericos];
    },
    gruposResultadoFiltrados() {
      if (!this.gruposResultado || this.gruposResultado.length === 0) {
        return [];
      }

      return this.gruposResultado.map(grupo => {
        let itemsFiltrados = [...grupo.items];
        
        if (this.lineaSeleccionada?.Linea) {                
          const lineaFiltro = String(this.lineaSeleccionada.Linea).split('-')[0].trim();
          
          itemsFiltrados = itemsFiltrados.filter(item => {
            if (!item.Linea) return false;
            
            const lineaItem = item.Linea.includes('-') 
              ? String(item.Linea).split('-')[0].trim() 
              : String(item.Linea).replace(/[^0-9]/g, '').trim();
              
            return lineaItem === lineaFiltro || item.Linea.includes(lineaFiltro);
          });
        }
        
        if (itemsFiltrados.length === 0) return null;

        const subtotales = {};
        this.camposNumericos.forEach(c => subtotales[c] = 0);
        itemsFiltrados.forEach(item => {
          this.camposNumericos.forEach(c => {
            subtotales[c] += Number(item[c] || 0);
          });
        });

        return {
          ...grupo,
          items: itemsFiltrados,
          subtotales
        };
      }).filter(g => g !== null);
    }
  },
  methods: { 
    get_semanaActual() {
      const date = new Date();
      // Usar fecha local para evitar saltos de día por zona horaria
      const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
      const dayNum = d.getDay() || 7; 
      d.setDate(d.getDate() + 4 - dayNum);
      const yearStart = new Date(d.getFullYear(), 0, 1);
      this.semana = Math.ceil(((d - yearStart) / 86400000 + 1) / 7);    
      this.anio = d.getFullYear();        
    },
    get_periodoSemanal() {
      const fechaInicioAnio = new Date(this.anio, 0, 1);
      const diaSemana = fechaInicioAnio.getDay() || 7;

      const fIni = new Date(fechaInicioAnio);
      fIni.setDate(fechaInicioAnio.getDate() + (this.semana - 1) * 7 + (1 - diaSemana));
      
      // Formateo explícito local (YYYY-MM-DD) para evitar desfases de horario UTC
      const yyyyIni = fIni.getFullYear();
      const mmIni = String(fIni.getMonth() + 1).padStart(2, '0');
      const ddIni = String(fIni.getDate()).padStart(2, '0');
      this.fecha_ini = `${yyyyIni}-${mmIni}-${ddIni}`;

      const fFin = new Date(fIni);
      fFin.setDate(fFin.getDate() + 6);
      
      const yyyyFin = fFin.getFullYear();
      const mmFin = String(fFin.getMonth() + 1).padStart(2, '0');
      const ddFin = String(fFin.getDate()).padStart(2, '0');
      this.fecha_fin = `${yyyyFin}-${mmFin}-${ddFin}`;
      
      this.lineaSeleccionada = '';
    },
    cambioSemana() {
      if (this.semana !== 0) {
        this.get_periodoSemanal();
        this.get_programaM();
      }
    },
    cambioFechaManual() {
      this.semana = 0; 
      this.lineaSeleccionada = '';
      this.get_programaM();
    },
    async getLineasProgramadas() {
      if (!this.fecha_ini || !this.fecha_fin) return;
      this.lineas = [];
      try {
        const response = await fetch('/api/getLineasProgramadas', {
          method: 'POST',
          headers: { "Content-Type": "application/json" },                        
          body: JSON.stringify({ "fecha_ini": this.fecha_ini, "fecha_fin": this.fecha_fin })
        });
        const data = await response.json();
        this.lineas = data;                          
      } catch (error) {
        console.error("Error al obtener líneas:", error);
      }          
    },        
    async get_programaM() {
      if (!this.fecha_ini || !this.fecha_fin) return;
      
      this.loading = true;
      this.programa = [];
      this.gruposResultado = [];
      try {
        const response = await fetch('/api/get_programaV', {
          method: 'POST',
          headers: { "Content-Type": "application/json" },                        
          body: JSON.stringify({ "fecha_ini": this.fecha_ini, "fecha_fin": this.fecha_fin })
        });
        const data = await response.json();
        
        if(data && data.length > 0) {
          this.programa = data;
          this.procesarDatosYGrupos();
        }
        
        await this.getLineasProgramadas();
      } catch (error) {
        console.error("Error al consultar programa:", error);
      } finally {
        this.loading = false; 
      }            
    },
    procesarDatosYGrupos() {            
      const programaArray = Array.isArray(this.programa) ? this.programa : Object.values(this.programa);
      
      this.gruposResultado = [];
      this.totalGeneral = {};
      this.camposNumericos.forEach(c => this.totalGeneral[c] = 0);

      const mapaGrupos = {};

      programaArray.forEach((item) => {
        
        // NORMALIZACIÓN DE VARIANTES DE LA API:
        // Asegurar la lectura si el backend responde con minúsculas o variaciones de escritura
        if (item.impreso !== undefined) item.Impreso = item.impreso;
        if (item.atraso !== undefined) item.Atraso = item.atraso;
        if (item.lunes !== undefined) item.Lunes = item.lunes;
        if (item.martes !== undefined) item.Martes = item.martes;
        if (item.miercoles !== undefined) item.Miercoles = item.miercoles;
        if (item.miércoles !== undefined) item.Miercoles = item.miércoles;
        if (item.jueves !== undefined) item.Jueves = item.jueves;
        if (item.viernes !== undefined) item.Viernes = item.viernes;
        if (item.sabado !== undefined) item.Sabado = item.sabado;
        if (item.sábado !== undefined) item.Sabado = item.sábado;

        let linea = '', modelo = '', color = '';
        
        if (item.Linea) {
          const strLinea = String(item.Linea).trim();
          
          if (strLinea.includes('-')) {
            const tokens = strLinea.split('-');
            linea = tokens[0] || '';
            modelo = tokens[1] || '';
            color = tokens[2] || '';
            item.Talla = tokens[tokens.length - 1] || '-';
          } else {
            linea = strLinea.substring(1, 3);
            if (strLinea.length === 9) {
              modelo = '0000000';
              color = strLinea.substring(4, 5);                    
            } else {
              modelo = '000' + strLinea.substring(3, 5);
              color = strLinea.substring(6, 7);                    
            }
            item.Talla = strLinea.substring(strLinea.length - 3);
          }
        } else {
          item.Talla = '-';
        }

        const totalRenglon = Number(item.Atraso||0) + Number(item.Lunes||0) + Number(item.Martes||0) + 
                             Number(item.Miercoles||0) + Number(item.Jueves||0) + Number(item.Viernes||0) + Number(item.Sabado||0);
        item.Total = totalRenglon;

        const tituloGrupo = item.Descrip || item.Descripcion || `Línea ${linea}`;

        if (!mapaGrupos[tituloGrupo]) {
          mapaGrupos[tituloGrupo] = {
            titulo: tituloGrupo,
            items: [],
            subtotales: {}
          };
          this.camposNumericos.forEach(c => mapaGrupos[tituloGrupo].subtotales[c] = 0);
        }

        mapaGrupos[tituloGrupo].items.push(item);

        this.camposNumericos.forEach(c => {
          mapaGrupos[tituloGrupo].subtotales[c] += Number(item[c] || 0);
          this.totalGeneral[c] += Number(item[c] || 0);
        });
      });

      this.gruposResultado = Object.values(mapaGrupos);
    },          
    esCampoNumerico(clave) {
      return this.camposNumericos.includes(clave);
    },
    formatNumber(valor) {
      return Number(valor || 0).toLocaleString('es-MX', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
    },
    mapearNombreColumna(clave) {
      return clave;
    }
  },
  mounted() {
    this.get_semanaActual();
    this.get_periodoSemanal();   
    this.get_programaM(); 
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

.table-responsive-container {
  width: 100%;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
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

.div-table {
  display: flex;
  flex-direction: column;
  width: 100%;
  min-width: 850px; 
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

.interactable-row {
  cursor: pointer;
  transition: background-color 0.15s ease;
}
.interactable-row:hover { background-color: #f8fafc; }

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

.div-table-footer { display: flex; flex-direction: column; width: 100%; }

.row-total-master {
  background-color: #f8fafc !important;
  border-top: 2px solid #cbd5e1;
  border-bottom: none !important;
  font-weight: 700;
}

.font-bold { font-weight: 700; }
.font-numeric { font-variant-numeric: tabular-nums; font-weight: 600; }
.text-indigo { color: #4f46e5 !important; }
.text-highlight-master { color: #4f46e5 !important; font-weight: 800; }
.null-badge { color: #cbd5e1; font-weight: bold; }
.text-xl { font-size: 1.15rem !important; }

.empty-state { 
  display: flex; 
  justify-content: center; 
  align-items: center; 
  text-align: center;  
  padding: 60px 0; 
  width: 100%; 
}
.empty-state-content { display: flex; flex-direction: column; align-items: center; justify-content: center; max-width: 400px; }
.icon-wrapper { font-size: 3rem; margin-bottom: 16px; display: inline-block; }

.spinner-large {
  width: 32px; height: 32px;
  border: 3px solid #e2e8f0; border-top: 3px solid #4f46e5; border-radius: 50%;
  animation: spin 0.8s linear infinite; margin: 0 auto;
}
@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }

@media (max-width: 767px) {
  .controls-container { flex-direction: column; align-items: stretch; gap: 14px; }
  .periodo-inputs-flow { flex-direction: column; align-items: flex-start; gap: 10px; }
  .fechas-range-container { width: 100%; }
  .range-separator { display: none; }
  .sem-select { width: 100% !important; }
}
</style>