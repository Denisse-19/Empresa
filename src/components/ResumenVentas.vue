<template>
  <div class="dashboard-wrapper">

    <div class="control-panel">
      <div class="controls-container">
        
        <div class="control-group modo-container">
          <label class="main-label">Filtrar por:</label>
          <div class="radio-group-tipo">
            <label :class="{ active: modoFiltro === 'semana' }" class="radio-label-tipo">
              <input type="radio" value="semana" v-model="modoFiltro">
              <span>Por Semana</span>
            </label>
            <label :class="{ active: modoFiltro === 'fechas' }" class="radio-label-tipo">
              <input type="radio" value="fechas" v-model="modoFiltro">
              <span>Rango de Fechas</span>
            </label>
          </div>
        </div>

        <div v-if="modoFiltro === 'semana'" class="control-group">
          <label class="main-label">Semana:</label>
          <select v-model="semana" class="custom-select">
            <option v-for="n in 53" :key="n" :value="n">Semana {{ n }}</option>
          </select>
        </div>

        <template v-else>
          <div class="control-group">
            <label class="main-label">Fecha Inicio:</label>
            <input type="date" v-model="fecha_ini" class="custom-input-date" @change="get_ventasPorRango">
          </div>
          <div class="control-group">
            <label class="main-label">Fecha Fin:</label>
            <input type="date" v-model="fecha_fin" class="custom-input-date" @change="get_ventasPorRango">
          </div>
        </template>

        <div class="control-group vista-container">
          <label class="main-label">Tipo de Vista:</label>
          <div class="radio-group">
            <label :class="{ active: tipoVista === 'resumen' }" class="radio-label">
              <input type="radio" value="resumen" v-model="tipoVista">
              <span class="font-bold">Resumen</span>
            </label>
            <label :class="{ active: tipoVista === 'detalle' }" class="radio-label">
              <input type="radio" value="detalle" v-model="tipoVista">
              <span class="font-bold">Detalle</span>
            </label>
          </div>
        </div>

        <div class="control-group date-group">
          <label class="main-label">Periodo Activo:</label>
          <div class="date-badge">
            {{ formatFriendlyDate(fecha_ini) }} al {{ formatFriendlyDate(fecha_fin) }}
          </div>
        </div>
      </div>

      <div v-if="loading" class="loader-mini">Actualizando...</div>
    </div>

    <div class="content-vertical-flow">

      <div v-if="resultadoFiltrado.length > 0" class="card chart-card">
        <div class="chart-container-inner">
          <div class="card-header text-center">
            <h3 class="font-bold">Ventas por Monto</h3>
          </div>
          <div class="chart-wrapper">
            <Pie :data="chartData" :options="chartOptions" />
          </div>
        </div>
      </div>

      <div v-if="resultadoFiltrado.length > 0" class="main-table-card">
        <div class="card-header">
          <h3 class="font-bold">Detalle de Movimientos</h3>
          <p v-if="modoFiltro === 'semana'">Semana <span class="font-bold">{{ semana }}</span></p>
          <p v-else>Filtrado por <span class="font-bold">Rango de Fechas</span></p>
        </div>

        <div class="responsive-table-wrapper">
          <div class="div-table">
            
            <div class="div-table-header">
              <div 
                v-for="clave in encabezadosFiltrados" 
                :key="clave"
                class="div-table-th font-bold"
              >
                {{ clave }}
              </div>
            </div>

            <div class="div-table-body">
              <div
                v-for="(item, index) in resultadoFiltrado"
                :key="index"
                class="div-table-tr"
                :class="{ 'row-subtotal': item.Nombre?.includes('TOTAL') }"
              >
                <div
                  v-for="clave in encabezadosFiltrados"
                  :key="clave"
                  class="div-table-td"
                  :class="{ 'cell-numeric': esCampoNumerico(clave) }"
                >
                  <span class="mobile-label font-bold">{{ clave }}</span>
                  <span class="cell-value">
                    {{ esCampoNumerico(clave) ? formatNumber(item[clave]) : item[clave] }}
                  </span>
                </div>
              </div>
            </div>

            <div class="div-table-footer">
              <div class="div-table-tr row-total-general">
                <div
                  v-for="clave in encabezadosFiltrados"
                  :key="'total-' + clave"
                  class="div-table-td"
                  :class="{ 'cell-numeric': esCampoNumerico(clave) }"
                >
                  <span class="mobile-label font-bold">{{ clave }}</span>
                  <span class="cell-value">
                    <template v-if="clave === 'Categoria' || (clave === 'Nombre' && !encabezadosFiltrados.includes('Categoria'))">
                      TOTAL GENERAL
                    </template>
                    <template v-else-if="clave === 'Cantidad'">
                      {{ formatNumber(totalesGenerales.Cantidad) }}
                    </template>
                    <template v-else-if="clave === 'Monto'">
                      {{ formatNumber(totalesGenerales.Monto) }}
                    </template>
                    <template v-else>
                      <span class="desktop-only">&nbsp;</span>
                    </template>
                  </span>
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
            <p class="font-bold">No hay datos para este periodo</p>
          </template>
        </div>
      </div>

    </div>
  </div>
</template>

<script>
import { Pie } from 'vue-chartjs'
import { Chart as ChartJS, Title, Tooltip, Legend, ArcElement, CategoryScale } from 'chart.js'
import ChartDataLabels from 'chartjs-plugin-datalabels'

ChartJS.register(Title, Tooltip, Legend, ArcElement, CategoryScale, ChartDataLabels)

export default {
  name: 'ResumenVentas',
  components: { Pie },

  data() {
    return {
      modoFiltro: 'semana',
      tipoVista: 'resumen',
      fecha_ini: '',
      fecha_fin: '',
      anio: 2026,
      semana: 1,
      encabezados: [],
      ventas: [],
      resultado: [],
      loading: false,
      chartOptions: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          title: { display: false },
          legend: {
            position: 'bottom',
            labels: { usePointStyle: true, font: { size: 11, weight: 600 } }
          },
          datalabels: {
            color: '#fff',
            font: { weight: 'bold', size: 11 },
            formatter: (value, ctx) => {
              let sum = ctx.chart.data.datasets[0].data.reduce((a, b) => a + b, 0)
              return sum > 0 ? ((value * 100 / sum).toFixed(1) + "%") : '0%'
            }
          }
        }
      }
    }
  },

  watch: {
    modoFiltro(nuevoModo) {
      if (nuevoModo === 'semana') {
        this.get_periodoSemanal()
        this.get_ventasSemanales()
      }
    },
    semana() {
      if (this.modoFiltro === 'semana') {
        this.get_periodoSemanal()
        this.get_ventasSemanales()
      }
    },
    tipoVista() {
      if (this.ventas.length === 0) {
        this.modoFiltro === 'semana' ? this.get_ventasSemanales() : this.get_ventasPorRango()
      }
    }
  },

  methods: {
    get_semanaActual() {
      const d = new Date()
      d.setHours(0,0,0,0)
      d.setDate(d.getDate() + 4 - (d.getDay() || 7))
      const yearStart = new Date(d.getFullYear(), 0, 1)
      this.semana = Math.ceil((((d - yearStart) / 86400000) + 1) / 7)
      this.anio = d.getFullYear()
    },

    get_periodoSemanal() {
      const start = new Date(this.anio, 0, 1)
      const diff = (this.semana - 1) * 7 - (start.getDay() || 7) + 1
      const fIni = new Date(this.anio, 0, 1 + diff)
      this.fecha_ini = fIni.toISOString().split('T')[0]
      const fFin = new Date(fIni)
      fFin.setDate(fFin.getDate() + 6)
      this.fecha_fin = fFin.toISOString().split('T')[0]
    },

    async get_ventasSemanales() {
      this.loading = true
      this.ventas = []

      try {
        const response = await fetch('/api/getVentasSemanales', {
          method: 'POST',
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ 
            semana: this.modoFiltro === 'semana' ? this.semana : null,
            fecha_ini: this.fecha_ini,
            fecha_fin: this.fecha_fin
          })
        })
        const data = await response.json()
        this.ventas = data

        if (this.ventas.length > 0) {
          this.encabezados = Object.keys(this.ventas[0])
          this.calc_subTotales()
        }
      } catch (e) {
        this.resultado = []
      } finally {
        this.loading = false
      }
    },

    get_ventasPorRango() {
      if (this.fecha_ini && this.fecha_fin) {
        this.get_ventasSemanales()
      }
    },

    calc_subTotales() {
      const raw = Array.isArray(this.ventas) ? this.ventas : Object.values(this.ventas)
      this.resultado = []
      let tPares = 0; let tMonto = 0

      raw.forEach((item, i) => {
        this.resultado.push(item)
        tPares += (item.Cantidad || 0)
        tMonto += (item.Monto || 0)

        if (!raw[i + 1] || item.Categoria !== raw[i + 1].Categoria) {
          this.resultado.push({
            ...item,
            Nombre: `TOTAL ${item.Categoria ? item.Categoria.toUpperCase() : 'S/C'}`,
            Cantidad: tPares,
            Monto: tMonto
          })
          tPares = 0; tMonto = 0
        }
      })
    },

    esCampoNumerico(c) {
      return ['Cantidad', 'Monto'].includes(c)
    },

    formatNumber(v) {
      return Number(v || 0).toLocaleString('es-MX', { style: 'currency', currency: 'MXN' }).replace('$', '');
    },

    formatFriendlyDate(dateStr) {
      if (!dateStr) return ''
      return new Date(dateStr + 'T00:00:00').toLocaleDateString('es-MX', { month: 'short', day: 'numeric' })
    }
  },

  computed: {
    encabezadosFiltrados() {
      return this.tipoVista === 'resumen'
        ? this.encabezados.filter(clave => ['Categoria', 'Cantidad', 'Monto'].includes(clave))
        : this.encabezados;
    },

    resultadoFiltrado() {
      let f = this.resultado
      return this.tipoVista === 'resumen' ? f.filter(item => item.Nombre?.includes('TOTAL')) : f
    },
    
    totalesGenerales() {
      const raw = Array.isArray(this.ventas) ? this.ventas : Object.values(this.ventas)
      return raw.reduce((acc, item) => {
        acc.Cantidad += (Number(item.Cantidad) || 0);
        acc.Monto += (Number(item.Monto) || 0);
        return acc;
      }, { Cantidad: 0, Monto: 0 });
    },

    chartData() {
      const base = this.resultado.filter(item => !item.Nombre?.includes('TOTAL'))
      const agrupar = base.reduce((acc, item) => {
        const nombreIdentificador = item.Nombre || item.Cliente || item.RazonSocial || 'Cliente General'
        const llave = this.tipoVista === 'resumen' ? item.Categoria : nombreIdentificador
        
        acc[llave] = (acc[llave] || 0) + (item.Monto || 0)
        return acc
      }, {})

      return {
        labels: Object.keys(agrupar),
        datasets: [{
          backgroundColor: [
            '#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', 
            '#06b6d4', '#ec4899', '#14b8a6', '#f43f5e', '#3b82f6'
          ],
          data: Object.values(agrupar)
        }]
      }
    }
  },

  mounted() {
    this.get_semanaActual()
    this.get_periodoSemanal()
    this.get_ventasSemanales()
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
  font-family: 'Geist', sans-serif;
  background-color: #f8fafc;
  min-height: 100vh;
  padding: 12px;
  color: #1e293b;
  width: 100%;
  max-width: 100%;
  overflow-x: hidden;
}

@media (min-width: 768px) {
  .dashboard-wrapper { padding: 25px; background-color: #f1f5f9; }
}

/* PANEL CONTROLES COMPORTAMIENTO BASE (ESCRITORIO) */
.control-panel {
  background: white;
  padding: 16px;
  border-radius: 16px;
  display: flex;
  flex-direction: column;
  gap: 15px;
  box-shadow: 0 4px 12px -2px rgba(15, 23, 42, 0.04);
  margin: 0 auto 20px auto;
  max-width: 1000px;
  width: 100%;
  border: 1px solid #e2e8f0;
  box-sizing: border-box;
}

.controls-container {
  display: flex;
  flex-direction: row; 
  align-items: flex-end; 
  justify-content: center; 
  gap: 20px; 
  flex-wrap: wrap; /* Evita roturas en pantallas intermedias */
  width: 100%;
  box-sizing: border-box;
}

.control-group { 
  display: flex; 
  flex-direction: column; 
  gap: 6px; 
  width: auto;
  flex: 1;
  min-width: 140px;
  box-sizing: border-box;
}

.modo-container { min-width: 240px; }
.vista-container { min-width: 200px; }
.date-group { min-width: 220px; }

.main-label {
  font-size: 0.72rem;
  font-weight: 700;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.custom-select, .custom-input-date {
  width: 100%;
  padding: 10px 14px;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  background: #fff;
  font-size: 0.9rem;
  font-weight: 600;
  color: #0f172a;
  font-family: inherit;
  box-sizing: border-box;
  height: 42px;
}

.radio-group, .radio-group-tipo {
  background: #f1f5f9;
  padding: 4px;
  border-radius: 10px;
  display: flex;
  width: 100%;
  border: 1px solid #e2e8f0;
  box-sizing: border-box;
  height: 42px;
  align-items: center;
}

@media (min-width: 768px) { 
  .radio-group { width: 200px; } 
  .radio-group-tipo { width: 240px; }
}

.radio-label, .radio-label-tipo {
  padding: 8px 4px;
  border-radius: 7px;
  cursor: pointer;
  flex: 1;
  text-align: center;
  font-size: 13px;
  color: #64748b;
  font-weight: 600;
  white-space: nowrap;
}

.radio-label.active, .radio-label-tipo.active {
  background: white;
  color: #0f172a;
  box-shadow: 0 2px 4px rgba(0,0,0,0.04);
}

.radio-label input, .radio-label-tipo input { display: none; }

.date-badge {
  background: #f8fafc;
  padding: 10px 8px;
  border-radius: 10px;
  font-size: 0.88rem;
  font-weight: 600;
  color: #334155;
  text-align: center;
  border: 1px solid #e2e8f0;
  width: 100%;
  box-sizing: border-box;
  height: 42px;
  display: flex;
  align-items: center;
  justify-content: center;
  white-space: nowrap;
}

/* FLUJO VERTICAL CONTENEDOR */
.content-vertical-flow {
  display: flex;
  flex-direction: column;
  gap: 20px;
  width: 100%;
  max-width: 1000px;
  margin: 0 auto;
}

/* CARDS PREMIUM */
.card, .main-table-card {
  background: white;
  border-radius: 16px;
  padding: 18px;
  border: 1px solid #e2e8f0;
  width: 100%;
  box-shadow: 0 4px 12px -2px rgba(15, 23, 42, 0.03);
  box-sizing: border-box;
}

.main-table-card {
  background: transparent;
  border: none;
  box-shadow: none;
  padding: 0;
}

@media (min-width: 768px) {
  .main-table-card {
    background: white;
    border: 1px solid #e2e8f0;
    box-shadow: 0 4px 12px -2px rgba(15, 23, 42, 0.03);
    padding: 20px;
    border-radius: 16px;
  }
}

.card-header h3 {
  font-size: 1.15rem;
  margin-bottom: 4px;
  color: #0f172a;
  font-weight: 700;
}

.card-header p {
  font-size: 0.85rem;
  color: #64748b;
  margin-bottom: 16px;
}

.text-center { text-align: center; }

/* GRÁFICA */
.chart-card { display: flex; flex-direction: column; align-items: center; justify-content: center; }
.chart-container-inner { width: 100%; max-width: 420px; margin: 0 auto; }
.chart-wrapper { position: relative; width: 100%; height: 260px; margin-top: 8px; }

/* MATRIX DE TABLA INTELIGENTE */
.responsive-table-wrapper { width: 100%; max-width: 100%; }
.div-table { width: 100%; display: flex; flex-direction: column; }

/* ESCRITORIO DE LA TABLA */
.div-table-header {
  display: flex;
  width: 100%;
  background: #f8fafc;
  border-bottom: 2px solid #e2e8f0;
}

.div-table-th {
  flex: 1;
  padding: 14px 16px;
  font-size: 0.72rem;
  text-transform: uppercase;
  color: #475569;
  font-weight: 700;
  letter-spacing: 0.06em;
}

.div-table-body { display: flex; flex-direction: column; width: 100%; }

.div-table-tr {
  display: flex;
  width: 100%;
  border-bottom: 1px solid #f1f5f9;
  background: white;
}

.div-table-td {
  flex: 1;
  padding: 14px 16px;
  font-size: 0.88rem;
  color: #334155;
  display: flex;
  align-items: center;
}

.cell-numeric { justify-content: flex-end; text-align: right; }
.cell-numeric .cell-value { font-variant-numeric: tabular-nums; font-weight: 600; }

.row-subtotal { background-color: #f8fafc; }
.row-subtotal .div-table-td { font-weight: 700; color: #0f172a; }

.div-table-footer { display: flex; flex-direction: column; width: 100%; }
.row-total-general { background-color: #0f172a; }
.row-total-general .div-table-td { font-weight: 700; color: #ffffff; }

.mobile-label { display: none; }

/* ======================================================= */
/* ====== EXCLUSIVO AJUSTES PARA DISPOSITIVOS MÓVILES ====== */
/* ======================================================= */
@media (max-width: 767px) {
  
  /* Forzamos a que los controles se apilen de arriba a abajo y no de lado */
  .controls-container {
    display: grid !important;
    grid-template-columns: 1fr !important;
    gap: 14px !important;
  }

  .control-group {
    width: 100% !important;
  }

  /* Bajamos el tamaño del badge en cel para que quepa en cualquier pantalla chica */
  .date-badge {
    font-size: 0.82rem !important;
    padding: 10px 4px !important;
  }

  /* Estructura móvil para la tabla en formato Cards */
  .div-table-header { display: none; }
  .div-table-body { gap: 14px; }

  .div-table-tr {
    display: block;
    width: 100%;
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 14px;
    padding: 10px 16px;
    box-shadow: 0 4px 10px -1px rgba(15, 23, 42, 0.02);
  }

  .row-subtotal {
    border-left: 4px solid #1e3a8a;
    background: #f8fafc;
  }

  .div-table-td {
    display: flex;
    width: 100%;
    justify-content: space-between;
    align-items: center;
    padding: 10px 0;
    border-bottom: 1px dashed #f1f5f9;
  }

  .div-table-td:last-child { border-bottom: none; }
  .cell-numeric { text-align: right; justify-content: space-between; }

  .mobile-label {
    display: block;
    color: #94a3b8;
    font-size: 0.72rem;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    font-weight: 700;
    margin-bottom: 0; 
  }

  .cell-value {
    display: block;
    text-align: right;
    font-size: 0.92rem;
    font-weight: 600;
    color: #1e293b;
  }

  .row-subtotal .cell-value { color: #1e3a8a; }

  .div-table-footer { margin-top: 16px; }
  
  .row-total-general {
    display: block;
    padding: 10px 16px;
    border-radius: 14px;
    background-color: #0f172a;
    box-shadow: 0 4px 12px rgba(15, 23, 42, 0.15);
  }

  .row-total-general .div-table-td {
    border-bottom: 1px dashed rgba(255, 255, 255, 0.12);
  }
  .row-total-general .div-table-td:last-child { border-bottom: none; }
  .row-total-general .mobile-label { color: #94a3b8; }
  .row-total-general .cell-value { color: #ffffff; font-size: 0.95rem; }

  .desktop-only { display: none; }
}

/* SPINNER & EMPTY STATE */
.empty-state { display: flex; justify-content: center; padding: 40px 0; }
.empty-state-content { text-align: center; }
.icon { font-size: 2.5rem; margin-bottom: 8px; }
.spinner-large {
  width: 35px; height: 35px;
  border: 3px solid #e2e8f0; border-top: 3px solid #0f172a; border-radius: 50%;
  animation: spin 0.8s linear infinite; margin: 0 auto;
}
@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
</style>