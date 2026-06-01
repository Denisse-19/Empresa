<template>
  <div class="dashboard-wrapper">

    <div class="control-panel">

      <div class="controls-container">

        <div class="control-group">
          <label class="main-label">Semana:</label>

          <select v-model="semana" class="custom-select">
            <option
              v-for="n in 53"
              :key="n"
              :value="n"
            >
              {{ n }}
            </option>
          </select>
        </div>

        <div class="control-group vista-container">
          <label class="main-label">Tipo de Vista:</label>

          <div class="radio-group">

            <label
              :class="{ active: tipoVista === 'resumen' }"
              class="radio-label"
            >
              <input
                type="radio"
                value="resumen"
                v-model="tipoVista"
              >

              <span class="font-bold">Resumen</span>
            </label>

            <label
              :class="{ active: tipoVista === 'detalle' }"
              class="radio-label"
            >
              <input
                type="radio"
                value="detalle"
                v-model="tipoVista"
              >

              <span class="font-bold">Detalle</span>
            </label>

          </div>
        </div>

        <div class="control-group date-group">
          <label class="main-label">Periodo:</label>

          <div class="date-badge">
            {{ formatFriendlyDate(fecha_ini) }}
            al
            {{ formatFriendlyDate(fecha_fin) }}
          </div>
        </div>

      </div>

      <div v-if="loading" class="loader-mini">
        Actualizando...
      </div>

    </div>

    <div class="content-grid">

      <div
        v-if="resultadoFiltrado.length > 0"
        class="card chart-card"
      >
        <div class="chart-wrapper">
          <Pie
            :data="chartData"
            :options="chartOptions"
          />
        </div>
      </div>

      <div
        v-if="resultadoFiltrado.length > 0"
        class="card table-card"
      >

        <div class="card-header">
          <h3 class="font-bold">
            Detalle de Movimientos
          </h3>

          <p>
            <span class="font-bold">
              Semana {{ semana }}
            </span>
          </p>
        </div>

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
                :data-label="clave"
                class="div-table-td"
                :class="{ 'cell-numeric': esCampoNumerico(clave) }"
              >
                <span class="cell-value">
                  {{
                    esCampoNumerico(clave)
                      ? formatNumber(item[clave])
                      : item[clave]
                  }}
                </span>
              </div>
            </div>
          </div>

          <div class="div-table-footer">
            <div class="div-table-tr row-total-general">
              <div
                v-for="clave in encabezadosFiltrados"
                :key="'total-' + clave"
                :data-label="clave"
                class="div-table-td"
                :class="{ 'cell-numeric': esCampoNumerico(clave) }"
              >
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
                    &nbsp;
                  </template>
                </span>
              </div>
            </div>
          </div>

        </div>

      </div>

      <div
        v-else
        class="empty-state"
      >
        <div class="empty-state-content">
          <div v-if="loading" class="spinner-large"></div>
          <template v-else>
            <div class="icon">📊</div>
            <p class="font-bold">No hay datos para esta semana</p>
          </template>
        </div>
      </div>

    </div>

  </div>
</template>

<script>
import { Pie } from 'vue-chartjs'

import {
  Chart as ChartJS,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  CategoryScale
} from 'chart.js'

import ChartDataLabels from 'chartjs-plugin-datalabels'

ChartJS.register(
  Title,
  Tooltip,
  Legend,
  ArcElement,
  CategoryScale,
  ChartDataLabels
)

export default {
  name: 'ResumenVentas',
  components: { Pie },

  data() {
    return {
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
          title: {
            display: false
          },
          legend: {
            position: 'bottom',
            labels: {
              usePointStyle: true,
              font: {
                size: 11,
                weight: 600
              }
            }
          },
          datalabels: {
            color: '#fff',
            font: {
              weight: 'bold',
              size: 11
            },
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
    semana() {
      this.get_periodoSemanal()
      this.get_ventasSemanales()
      // Comunica al padre que oculte el menú desplegable/sidebar al cambiar semana
      this.$emit('close-menu')
    },
    tipoVista() {
      if (this.ventas.length === 0) {
        this.get_ventasSemanales()
      }
      // Comunica al padre que oculte el menú al alternar entre resumen o detalle
      this.$emit('close-menu')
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
      try {
        const response = await fetch('/api/getVentasSemanales', {
          method: 'POST',
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ semana: this.semana, anio: this.anio })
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

    calc_subTotales() {
      const raw = Array.isArray(this.ventas) ? this.ventas : Object.values(this.ventas)
      this.resultado = []
      let tPares = 0
      let tMonto = 0

      raw.forEach((item, i) => {
        this.resultado.push(item)
        tPares += (item.Cantidad || 0)
        tMonto += (item.Monto || 0)

        if (!raw[i + 1] || item.Categoria !== raw[i + 1].Categoria) {
          this.resultado.push({
            ...item,
            Nombre: `TOTAL ${item.Categoria.toUpperCase()}`,
            Cantidad: tPares,
            Monto: tMonto
          })
          tPares = 0
          tMonto = 0
        }
      })
    },

    esCampoNumerico(c) {
      return ['Cantidad', 'Monto'].includes(c)
    },

    formatNumber(v) {
      const n = Number(v || 0);
      return n.toLocaleString('es-MX', { style: 'currency', currency: 'MXN' }).replace('$', '');
    },

    formatFriendlyDate(dateStr) {
      if (!dateStr) return ''
      return new Date(dateStr + 'T00:00:00').toLocaleDateString('es-MX', { month: 'short', day: 'numeric' })
    }
  },

  computed: {
    encabezadosFiltrados() {
      if (this.tipoVista === 'resumen') {
        return this.encabezados.filter(clave => ['Categoria', 'Cantidad', 'Monto'].includes(clave));
      }
      return this.encabezados;
    },

    resultadoFiltrado() {
      let f = this.resultado.filter(item => item.Semana === this.semana)
      return this.tipoVista === 'resumen' ? f.filter(item => item.Nombre?.includes('TOTAL')) : f
    },

    totalesGenerales() {
      const base = this.ventas.filter(item => item.Semana === this.semana);
      return base.reduce((acc, item) => {
        acc.Cantidad += (Number(item.Cantidad) || 0);
        acc.Monto += (Number(item.Monto) || 0);
        return acc;
      }, { Cantidad: 0, Monto: 0 });
    },

    chartData() {
      const base = this.resultado.filter(item => item.Semana === this.semana && !item.Nombre?.includes('TOTAL'))
      const agrupar = base.reduce((acc, item) => {
        const llave = this.tipoVista === 'resumen' ? item.Categoria : item.Nombre
        acc[llave] = (acc[llave] || 0) + (item.Monto || 0)
        return acc
      }, {})

      return {
        labels: Object.keys(agrupar),
        datasets: [{
          backgroundColor: ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'],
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
}

.dashboard-wrapper {
  font-family: 'Geist', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
  background-color: #f1f5f9;
  min-height: 100vh;
  padding: 10px;
  color: #1e293b;
  overflow-x: hidden;
  letter-spacing: -0.01em;
}

@media (min-width: 1024px) {
  .dashboard-wrapper {
    padding: 25px;
  }
}

/* PANEL CONTROLES */
.control-panel {
  background: white;
  padding: 15px;
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  gap: 15px;
  box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);
  margin: 0 auto 20px auto;
  max-width: 1000px;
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
    justify-content: center;
    gap: 40px;
  }
}

.control-group {
  display: flex;
  flex-direction: column;
  gap: 5px;
  width: 100%;
}

.main-label {
  font-size: 0.7rem;
  font-weight: 700;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.custom-select {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  background: #fff;
  font-size: 0.9rem;
  font-weight: 600;
  color: #1e293b;
}

.radio-group {
  background: #f1f5f9;
  padding: 4px;
  border-radius: 10px;
  display: flex;
  width: 100%;
  border: 1px solid #e2e8f0;
}

@media (min-width: 768px) {
  .radio-group {
    width: 250px;
  }
}

.radio-label {
  padding: 8px 12px;
  border-radius: 6px;
  cursor: pointer;
  flex: 1;
  text-align: center;
  font-size: 13px;
  color: #64748b;
  font-weight: 600;
}

.radio-label.active {
  background: white;
  color: #1e293b;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
}

.radio-label input {
  display: none;
}

.date-badge {
  background: #f8fafc;
  padding: 10px 12px;
  border-radius: 8px;
  font-size: 0.85rem;
  font-weight: 600;
  color: #334155;
  text-align: center;
  border: 1px solid #cbd5e1;
}

/* GRID */
.content-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 20px;
  width: 100%;
}

@media (min-width: 1200px) {
  .content-grid {
    grid-template-columns: 380px 1fr;
  }
}

/* CARDS */
.card {
  background: white;
  border-radius: 12px;
  padding: 20px;
  border: 1px solid #e2e8f0;
  width: 100%;
  box-shadow: 0 1px 3px rgba(0,0,0,0.02);
}

.card-header h3 {
  font-size: 1.1rem;
  margin: 0 0 4px 0;
  color: #0f172a;
  letter-spacing: -0.02em;
}

.card-header p {
  font-size: 0.85rem;
  color: #64748b;
  margin: 0 0 20px 0;
}

/* GRAFICA */
.chart-card {
  display: flex;
  align-items: center;
  justify-content: center;
}

.chart-wrapper {
  position: relative;
  width: 100%;
  height: 280px;
}

/* ESTRUCTURA TABLA ESCRITORIO */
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
  padding: 12px;
  font-size: 0.7rem;
  text-transform: uppercase;
  color: #475569;
  text-align: left;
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

.div-table-td {
  flex: 1;
  padding: 12px;
  font-size: 0.875rem;
  color: #0f172a;
  display: flex;
  align-items: center;
}

.cell-numeric {
  justify-content: flex-end;
  text-align: right;
}

.cell-numeric .cell-value {
  font-variant-numeric: tabular-nums;
  font-weight: 600;
}

.row-subtotal {
  background-color: #f8fafc;
  border-top: 1px solid #e2e8f0;
}

.row-subtotal .div-table-td {
  font-weight: 700;
}

.div-table-footer {
  display: flex;
  flex-direction: column;
  width: 100%;
}

.row-total-general {
  background-color: #0f172a;
  border-top: 2px solid #0f172a;
}

.row-total-general .div-table-td {
  font-weight: 700;
  color: #ffffff;
}

/* DESIGN PARA MÓVILES */
@media (max-width: 767px) {
  .card {
    padding: 12px;
  }

  .chart-wrapper {
    height: 240px;
  }

  .div-table-header {
    display: none;
  }

  .div-table-tr {
    flex-direction: column;
    margin-bottom: 15px;
    border: 1px solid #000000;
    border-radius: 8px;
    background: white;
    padding: 6px 0;
    box-shadow: none;
  }

  .div-table-td {
    width: 100%;
    justify-content: space-between;
    padding: 10px 14px;
    border-bottom: 1px solid #e2e8f0;
    font-size: 0.85rem;
    color: #000000;
  }

  .div-table-td:last-child {
    border-bottom: none;
  }

  .div-table-td::before {
    content: attr(data-label);
    font-weight: 700;
    color: #475569; 
    text-transform: uppercase;
    font-size: 0.65rem;
    text-align: left;
    margin-right: 15px;
    letter-spacing: 0.02em;
  }

  .row-subtotal {
    border: 2px solid #000000;
    background-color: #f8fafc;
  }

  .row-subtotal .div-table-td {
    color: #000000;
    font-weight: 800;
  }

  .row-total-general {
    border: 2px solid #000000;
    margin-top: 10px;
    background-color: #000000;
  }
  
  .row-total-general .div-table-td {
    background-color: #000000;
    color: #ffffff;
    border-bottom: 1px solid #1e293b;
  }

  .row-total-general .div-table-td::before {
    color: #94a3b8;
  }

  .row-total-general .div-table-td:last-child {
    border-bottom: none;
  }
}

/* ADICIONALES */
.empty-state {
  grid-column: 1 / -1;
  display: flex;
  justify-content: center;
  padding: 40px 0;
}

.empty-state-content {
  text-align: center;
}

.icon {
  font-size: 2.5rem;
  margin-bottom: 8px;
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
</style>