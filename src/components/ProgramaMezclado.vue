<template>
  <div class="seguimiento-general-wrapper">
    
    <div class="control-panel">
      <div class="controls-container">
        
        <div class="control-group date-field">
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
        </div>    

        <div class="control-group client-field">
          <label for="lineaSelect" class="main-label">Filtrar por Línea</label> 
          <select 
            id="lineaSelect" 
            v-model="lineaSeleccionada" 
            class="custom-select"
            :disabled="gruposResultado.length === 0"
          >
            <option value="">Todas las líneas disponibles</option>
            <option v-for="x in lineas" :key="x.Linea" :value="x">
              {{ x.Linea }} - {{ x.Descrip || x.Descripcion }}
            </option>                    
          </select>      
        </div>            

        <div class="control-group active-btn-container">
          <label class="main-label">Visualización</label>
          <div class="radio-group">
            <label :class="{ active: tipoVista === 'resumen' }" class="radio-label">
              <input type="radio" value="resumen" v-model="tipoVista">
              <span>Resumen</span>
            </label>
            <label :class="{ active: tipoVista === 'detalle' }" class="radio-label">
              <input type="radio" value="detalle" v-model="tipoVista">
              <span>Fecha Compromiso</span>
            </label>
          </div>
        </div>

      </div>

      <div v-if="loading" class="loader-mini">
        Consultando información...
      </div>
    </div>

    <div class="content-vertical-flow">
      
      <div v-if="gruposResultado.length > 0 && !loading" class="tables-container">
        
        <div v-for="(grupo, gIdx) in gruposResultadoFiltrados" :key="'g-'+gIdx" class="table-card-wrapper mb-6">
          
          <div class="card-header-table grupo-header-flex">
            <h3 class="group-title">📋 {{ grupo.titulo }}</h3>
            <span class="badge-kilos">
              Total: <strong>{{ formatNumber(calcularKilosGrupo(grupo)) }} Kg</strong>
            </span>
          </div>

          <div class="responsive-table-scroll">
            <div class="div-table">
              
              <div class="div-table-header">
                <div v-for="clave in encabezadosOrdenados" :key="clave" class="div-table-th">
                  {{ mapearNombreColumna(clave) }}
                </div>
              </div>
              
              <div class="div-table-body">
                <div v-for="(item, index) in grupo.items" :key="index" class="div-table-tr">
                  <div 
                    v-for="clave in encabezadosOrdenados" 
                    :key="clave" 
                    class="div-table-td"
                    :class="{ 
                      'cell-numeric': esCampoNumerico(clave),
                      'sin-dato': esCampoNumerico(clave) && (item[clave] === 0 || !item[clave]),
                      'td-destacado': clave === 'Talla'
                    }"
                  >
                    {{ esCampoNumerico(clave) ? (item[clave] ? formatNumber(item[clave]) : '-') : (item[clave] || '-') }}
                  </div>
                </div>

                <div class="div-table-tr fila-subtotal">
                  <div v-for="clave in encabezadosOrdenados" :key="'sub-'+clave" class="div-table-td cell-numeric">
                    <span v-if="clave === 'Talla'" class="font-bold text-center w-full block">Total Grupo:</span>
                    <span v-else-if="clave === 'FechaCompromiso'">-</span>
                    <span v-else>{{ grupo.subtotales[clave] ? formatNumber(grupo.subtotales[clave]) : '-' }}</span>
                  </div>
                </div>

              </div>

            </div>
          </div>
        </div>

        <div class="table-card-wrapper total-general-wrapper">
          <div class="card-header-table central-total-header total-general-flex">
            <h3 class="group-title">📊 RESUMEN TOTAL GENERAL</h3>
            <span class="badge-kilos-general">
              Carga Total Semanal: <strong>{{ formatNumber(totalGeneralKilos) }} Kg</strong>
            </span>
          </div>
          
          <div class="responsive-table-scroll">
            <div class="div-table">
              <div class="div-table-header">
                <div v-for="clave in encabezadosOrdenados" :key="'gt-'+clave" class="div-table-th">
                  {{ mapearNombreColumna(clave) }}
                </div>
              </div>
              <div class="div-table-body">
                <div class="div-table-tr fila-total-general">
                  <div v-for="clave in encabezadosOrdenados" :key="'gt-cell-'+clave" class="div-table-td cell-numeric">
                    <span v-if="clave === 'Talla'" class="font-bold text-center w-full block">TOTAL GENERAL:</span>
                    <span v-else-if="clave === 'FechaCompromiso'">-</span>
                    <span v-else>{{ totalGeneral[clave] ? formatNumber(totalGeneral[clave]) : '-' }}</span>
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
            <p class="font-bold">No se encontraron datos registrados para esta semana</p>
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
      tipoVista: 'resumen', 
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
      camposNumericos: ['Atraso','Lunes','Martes','Miercoles','Jueves','Viernes','Sabado','Total','Impreso', 'PesoPreforma']
    }
  },
  watch: {
    // Monitorea el cambio de semana para volver a cargar datos automáticamente
    semana() {
      this.get_periodoSemanal();
      this.get_programaM();
    }
  },
  computed: {
    encabezadosOrdenados() {
      return ['Talla', 'FechaCompromiso', ...this.camposNumericos];
    },
    totalGeneralKilos() {
      return this.gruposResultadoFiltrados.reduce((acc, grupo) => {
        return acc + this.calcularKilosGrupo(grupo);
      }, 0);
    },
    gruposResultadoFiltrados() {
      if (!this.gruposResultado || this.gruposResultado.length === 0) {
        return [];
      }

      return this.gruposResultado.map(grupo => {
        // Copiamos los elementos para no alterar de forma directa la reactividad original
        let itemsFiltrados = [...grupo.items];
        
        // Filtro por línea seleccionada
        if (this.lineaSeleccionada?.Linea) {                
          itemsFiltrados = itemsFiltrados.filter(item => {
            if (!item.Linea) return false;
            return item.Linea.substring(1,3) === this.lineaSeleccionada.Linea.split('-')[0].substring(0,3);
          });
        }
        
        if (itemsFiltrados.length === 0) return null;

        // ORDENAMIENTO DE PRÓXIMO A VENCER EN VISTA DETALLE
        if (this.tipoVista === 'detalle') {
          itemsFiltrados.sort((a, b) => {
            
            // Función para normalizar formatos de fecha tipo string (DD/MM/YYYY o YYYY-MM-DD)
            const parsearFecha = (fechaStr) => {
              if (!fechaStr || fechaStr === '-') return new Date('9999-12-31');
              
              // Si contiene diagonales detectamos formato latino (ej: 08/06/2026)
              if (fechaStr.includes('/')) {
                const partes = fechaStr.split('/');
                if (partes.length === 3) {
                  return new Date(partes[2], partes[1] - 1, partes[0]);
                }
              }
              // Formato estándar nativo o ISO
              return new Date(fechaStr);
            };

            const fechaA = parsearFecha(a.FechaCompromiso);
            const fechaB = parsearFecha(b.FechaCompromiso);

            // Orden ascendente: lo más cercano al día de hoy va primero
            return fechaA - fechaB;
          });
        }

        // Recalculamos los subtotales basados en los elementos resultantes del grupo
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
    calcularKilosGrupo(grupo) {
      if (!grupo.items || grupo.items.length === 0) return 0;
      const totalPiezas = Number(grupo.subtotales?.Total || 0);
      const pesoUnitario = Number(grupo.items[0]?.PesoPreforma || 0);
      return totalPiezas * pesoUnitario;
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
    get_periodoSemanal() {
      const fechaInicioAnio = new Date(this.anio, 0, 1);
      const diaSemana = fechaInicioAnio.getDay() || 7;

      const fIni = new Date(fechaInicioAnio);
      fIni.setDate(fechaInicioAnio.getDate() + (this.semana - 1) * 7 + (1 - diaSemana));
      this.fecha_ini = fIni.toISOString().slice(0, 10);

      const fFin = new Date(fIni);
      fFin.setDate(fFin.getDate() + 6);
      this.fecha_fin = fFin.toISOString().slice(0, 10);
      this.programa = [];  
      this.gruposResultado = [];
      this.lineaSeleccionada = '';
    },
    async getLineasProgramadas() {
      this.lineas = [];
      try {
        const response = await fetch('/api/getLineasProgramadasM', {
          method: 'POST',
          headers: { "Content-Type": "application/json" },                        
          body: JSON.stringify({ "fecha_ini": this.fecha_ini, "fecha_fin": this.fecha_fin })
        });
        this.lineas = await response.json();                          
      } catch (error) {
        console.error(error);
      }          
    },        
    async get_programaM() {
      this.loading = true;
      this.programa = [];
      this.gruposResultado = [];
      try {
        const response = await fetch('/api/get_programaM', {
          method: 'POST',
          headers: { "Content-Type": "application/json" },                        
          body: JSON.stringify({ "fecha_ini": this.fecha_ini, "fecha_fin": this.fecha_fin })
        });
        const data = await response.json();
        
        if(data && data.length > 0) {
          this.programa = data;
          this.procesarDatosYGrupos();
          await this.getLineasProgramadas();
        }
      } catch (error) {
        console.error(error);
      } finally {
        this.loading = false; 
      }            
    },
    procesarDatosYGrupos() {            
      const programaArray = Array.isArray(this.programa) ? this.programa : Object.values(this.programa);
      
      this.gruposResultado = [];
      this.totalGeneral = {};
      this.camposNumericos.forEach(c => this.totalGeneral[c] = 0);

      let itemsGrupoActual = [];
      let subtotalesGrupo = {};
      this.camposNumericos.forEach(c => subtotalesGrupo[c] = 0);

      let tituloGrupoActual = programaArray[0]?.Descrip || programaArray[0]?.Descripcion || 'Programa de Production';

      programaArray.forEach((item, index) => {
        let linea = '', modelo = '', color = '';
        if (item.Linea) {
          linea = item.Linea.substring(1, 3);
          if (item.Linea.length === 9) {
            modelo = '0000000';
            color = item.Linea.substring(4, 5);                    
          } else {
            modelo = '000' + item.Linea.substring(3, 5);
            color = item.Linea.substring(6, 7);                    
          }
          item.Talla = item.Linea.substring(item.Linea.length - 3);
        } else {
          item.Talla = '-';
        }

        const siguiente = programaArray[index + 1];
        let lineaS = '', modeloS = '', colorS = '';

        if (siguiente && siguiente.Linea) {
          lineaS = siguiente.Linea.substring(1, 3);
          if (siguiente.Linea.length === 9) {
            modeloS = '0000000';
            colorS = siguiente.Linea.substring(4, 5);                        
          } else {
            modeloS = '000' + siguiente.Linea.substring(3, 5);
            colorS = siguiente.Linea.substring(6, 7);                        
          }
        }

        const totalRenglon = Number(item.Atraso||0) + Number(item.Lunes||0) + Number(item.Martes||0) + 
                             Number(item.Miercoles||0) + Number(item.Jueves||0) + Number(item.Viernes||0) + Number(item.Sabado||0);
        item.Total = totalRenglon;

        itemsGrupoActual.push(item);

        this.camposNumericos.forEach(c => {
          subtotalesGrupo[c] += Number(item[c] || 0);
          this.totalGeneral[c] += Number(item[c] || 0);
        });
        
        if (linea + modelo + color !== lineaS + modeloS + colorS) {       
          this.gruposResultado.push({
            titulo: tituloGrupoActual,
            items: itemsGrupoActual,
            subtotales: subtotalesGrupo
          });

          itemsGrupoActual = [];
          subtotalesGrupo = {};
          this.camposNumericos.forEach(c => subtotalesGrupo[c] = 0);
          
          if (siguiente) {
            tituloGrupoActual = siguiente.Descrip || siguiente.Descripcion || `Línea ${siguiente.Linea || 'S/L'}`;
          }
        }
      });
    },          
    esCampoNumerico(clave) {
      return this.camposNumericos.includes(clave);
    },
    formatNumber(valor) {
      return Number(valor || 0).toLocaleString('es-MX', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
    },
    mapearNombreColumna(clave) {
      if (clave === 'FechaCompromiso') return 'F. Compromiso';
      if (clave === 'PesoPreforma') return 'Peso';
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

* { box-sizing: border-box; }

.seguimiento-general-wrapper {
  font-family: 'Geist', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  background-color: #f1f5f9;
  min-height: 100vh;
  padding: 10px;
  color: #1e293b;
  overflow-x: hidden;
}

@media (min-width: 1024px) {
  .seguimiento-general-wrapper { padding: 25px; }
}

/* CONTROL PANEL */
.control-panel {
  background: white;
  padding: 20px;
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
  gap: 16px; 
  width: 100%; 
}

@media (min-width: 992px) {
  .controls-container { 
    flex-direction: row; 
    align-items: flex-end; 
    gap: 24px; 
  }
}

.control-group { display: flex; flex-direction: column; gap: 6px; width: 100%; }

@media (min-width: 992px) {
  .date-field { flex: 4.5; min-width: 380px; }
  .client-field { flex: 3.5; min-width: 250px; }
  .active-btn-container { flex: 2; min-width: 180px; }
}

.main-label { font-size: 0.72rem; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em; }

.periodo-inputs-flow { 
  display: flex; 
  align-items: center; 
  gap: 10px; 
  width: 100%; 
}
.sem-select { width: 95px; flex-shrink: 0; }
.fechas-range-container { display: flex; gap: 8px; width: 100%; align-items: center; }

.range-separator { inline-size: auto; color: #94a3b8; font-weight: bold; font-size: 1.1rem; }
.range-separator-inner { display: none; }

.custom-select, .custom-input {
  width: 100%; padding: 10px 12px; border: 1px solid #cbd5e1; border-radius: 8px;
  background: #fff; font-size: 0.9rem; font-weight: 600; color: #1e293b; height: 42px; outline: none;
}

/* STYLING PARA EL SEGMENTED CONTROL */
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
  padding: 6px 12px;
  border-radius: 6px;
  cursor: pointer;
  flex: 1;
  text-align: center;
  font-size: 13px;
  color: #64748b;
  font-weight: 600;
  transition: all 0.2s ease;
  user-select: none;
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

.loader-mini { font-size: 0.8rem; font-weight: 600; color: #4f46e5; text-align: right; margin-top: -5px; }

/* TABLES STRUCTURE Y BADGES */
.tables-container { display: flex; flex-direction: column; width: 100%; }
.mb-6 { margin-bottom: 24px; }
.table-card-wrapper { background: white; border-radius: 12px; border: 1px solid #e2e8f0; width: 100%; box-shadow: 0 2px 4px rgba(0,0,0,0.02); overflow: hidden; }

.card-header-table { background-color: #f8fafc; padding: 14px 20px; border-bottom: 1px solid #e2e8f0; }

.grupo-header-flex {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.group-title { margin: 0; font-size: 1.05rem; color: #0f172a; font-weight: 700; text-transform: uppercase; letter-spacing: 0.02em; }

.badge-kilos {
  background-color: #e0f2fe;
  color: #0369a1;
  padding: 5px 14px;
  border-radius: 20px;
  font-size: 0.85rem;
  font-weight: 500;
  border: 1px solid #bae6fd;
}

.responsive-table-scroll {
  width: 100%;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
}

.div-table { 
  width: 100%; 
  min-width: 980px; 
}

.div-table-header { display: flex; width: 100%; background: #ffffff; border-bottom: 2px solid #e2e8f0; }
.div-table-th { flex: 1; padding: 12px 6px; font-size: 0.75rem; text-transform: uppercase; color: #64748b; text-align: center; font-weight: 700; }
.div-table-body { display: flex; flex-direction: column; width: 100%; }
.div-table-tr { display: flex; width: 100%; border-bottom: 1px solid #f1f5f9; }
.div-table-td { flex: 1; padding: 12px 6px; font-size: 0.88rem; color: #334155; display: flex; align-items: center; justify-content: center; text-align: center; }

.div-table-td.td-destacado { background-color: #f8fafc; color: #0f172a; font-weight: 700; }
.cell-numeric { font-variant-numeric: tabular-nums; font-weight: 600; }
.div-table-td.sin-dato { color: #cbd5e1; font-weight: 400; }

.fila-subtotal { background-color: #f8fafc; border-top: 2px solid #e2e8f0; }
.fila-subtotal .div-table-td { color: #1e293b; font-weight: 700; }

/* RESUMEN TOTAL GENERAL */
.total-general-wrapper { border: 2px solid #475569; margin-top: 10px; }
.central-total-header { background-color: #1e293b; }

.total-general-flex {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}
.total-general-flex .group-title { color: #ffffff; }

.badge-kilos-general {
  background-color: #334155;
  color: #f8fafc;
  padding: 6px 16px;
  border-radius: 20px;
  font-size: 0.9rem;
  font-weight: 500;
  border: 1px solid #475569;
}

.fila-total-general { background-color: #e2e8f0; }
.fila-total-general .div-table-td { color: #0f172a; font-weight: 900; font-size: 0.95rem; }

.w-full { width: 100%; }
.block { display: block; }

/* LOADERS Y EMPTY STATE */
.content-vertical-flow { display: flex; flex-direction: column; gap: 20px; width: 100%; max-width: 1200px; margin: 0 auto; }
.empty-state { display: flex; justify-content: center; padding: 60px 0; background: white; border-radius: 12px; border: 1px solid #e2e8f0; }
.empty-state-content { text-align: center; }
.icon { font-size: 2.5rem; margin-bottom: 12px; }
.spinner-large { width: 35px; height: 35px; border: 3px solid #e2e8f0; border-top: 3px solid #4f46e5; border-radius: 50%; animation: spin 0.8s linear infinite; margin: 0 auto; }
@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }

/* RESPONSIVE MEDIA QUERIES */
@media (max-width: 991px) {
  .control-panel { padding: 14px; gap: 12px; }
  .periodo-inputs-flow { flex-direction: column; align-items: flex-start; gap: 8px; width: 100%; }
  .range-separator { display: none; }
  .sem-select { width: 100% !important; }
  .fechas-range-container { width: 100%; display: flex; justify-content: space-between; align-items: center; gap: 6px; }
  .fechas-range-container .custom-input { flex: 1; }
  .range-separator-inner { display: inline-block; color: #94a3b8; font-weight: bold; }
  .active-btn-container { margin-top: 6px; width: 100%; }
  .custom-select, .custom-input { height: 40px; font-size: 0.86rem; }
}

@media (max-width: 767px) {
  .responsive-table-scroll { border-bottom: 3px solid #e2e8f0; }
  .card-header-table { padding: 12px 15px; }
  .grupo-header-flex, .total-general-flex { flex-direction: column; align-items: flex-start; gap: 8px; }
  .group-title { font-size: 0.95rem; }
  .badge-kilos, .badge-kilos-general { width: 100%; text-align: center; }
}
</style>