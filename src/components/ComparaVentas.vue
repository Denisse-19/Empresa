<template>
  <div class="dashboard-wrapper">

    <div class="control-panel">
      <div class="controls-container">

        <div class="control-group">
          <label class="main-label">Año de Consulta:</label>
          <select v-model="anioSeleccionado" class="custom-select">
            <option value="" disabled>Elige Año</option>
            <option
              v-for="anio in listaAnios"
              :key="anio"
              :value="anio"
            >
              {{ anio }}
            </option>
          </select>
        </div>

        <div class="control-group" v-if="anioSeleccionado">
          <label class="main-label">Seleccionar Cliente:</label>
          <select v-model="filtroCliente" class="custom-select">
            <option value="">Todos los clientes</option>
            <option
              v-for="cliente in listaClientesDisponibles"
              :key="cliente"
              :value="cliente"
            >
              {{ cliente }}
            </option>
          </select>
        </div>

        <div class="control-group date-group" v-if="anioSeleccionado">
          <label class="main-label">Periodo Comparativo:</label>
          <div class="date-badge">
             {{ anioSeleccionado }} vs {{ anioSeleccionado - 1 }}
          </div>
        </div>

      </div>

      <div v-if="loading" class="loader-mini">
        Actualizando...
      </div>
    </div>

    <div class="content-vertical-flow">

      <div v-if="!anioSeleccionado" class="card empty-state-card">
        <div class="empty-state-content">
          <div class="icon-wrapper">📊</div>
          <p class="font-bold">Selecciona un año para desplegar la información</p>
        </div>
      </div>

      <div v-else-if="loading" class="empty-state">
        <div class="empty-state-content">
          <div class="spinner-large"></div>
          <p class="font-bold" style="margin-top: 12px;">Procesando matrices de clientes...</p>
        </div>
      </div>

      <template v-else-if="anioSeleccionado && !loading">

        <div class="card chart-card">
          <div class="chart-container-inner" style="max-width: 1000px; width: 100%;">
            <div class="card-header text-center">
              <h3 class="font-bold">Comparativa Mensual</h3>
              <p> {{ anioSeleccionado }} vs {{ anioSeleccionado - 1 }}</p>
            </div>
            <div class="chart-wrapper">
              <LineChart
                v-if="datosQuery.length > 0"
                :data="chartData"
                :options="chartOptions"
              />
            </div>
          </div>
        </div>

        <div class="card table-card">
          <div class="card-header">
            <h3 class="font-bold">Comparativo Mensual</h3>
          </div>

          <div class="table-responsive-container table-mensual-scroll">
            <div class="div-table">
              
              <div class="div-table-header">
                <div class="div-table-th font-bold cell-cliente-new text-left">Mes</div>
                <div class="div-table-th font-bold cell-monto-new text-right"> ({{ anioSeleccionado }})</div>
                <div class="div-table-th font-bold cell-monto-new text-right"> ({{ anioSeleccionado - 1 }})</div>
                <div class="div-table-th font-bold cell-monto-new text-indigo text-right">Diferencia</div>
              </div>

              <div class="div-table-body">
                <div v-if="Object.keys(matrizClientes).length === 0" class="div-table-tr table-empty-row">
                  No se encontraron movimientos registrados para los periodos seleccionados.
                </div>
                
                <div
                  v-for="(mesNombre, index) in mesesCortos"
                  :key="'mes-' + index"
                  class="div-table-tr interactable-row"
                  :class="{ 'is-selected-row': filaMesSeleccionada === index }"
                  @click="seleccionarFilaMes(index)"
                >
                  <div class="div-table-td cell-cliente-new font-bold text-left">
                    <span class="cell-value">{{ mesNombre }}</span>
                  </div>

                  <div class="div-table-td cell-monto-new text-right" :data-label="anioSeleccionado">
                    <span class="cell-value font-numeric">
                      {{ formatNumber(totalesGlobales.mesesActual[index + 1]) }}
                    </span>
                  </div>

                  <div class="div-table-td cell-monto-new text-right" :data-label="anioSeleccionado - 1">
                    <span class="cell-value font-numeric">
                      {{ formatNumber(totalesGlobales.mesesAnterior[index + 1]) }}
                    </span>
                  </div>

                  <div 
                    class="div-table-td cell-monto-new font-bold cell-diff-color text-right" 
                    :class="obtenerClaseDiferencia(totalesGlobales.mesesActual[index + 1] - totalesGlobales.mesesAnterior[index + 1])"
                    data-label="Diferencia"
                  >
                    <span class="cell-value font-numeric">
                      {{ (totalesGlobales.mesesActual[index + 1] - totalesGlobales.mesesAnterior[index + 1]) >= 0 ? '+' : '' }}
                      {{ formatNumber(totalesGlobales.mesesActual[index + 1] - totalesGlobales.mesesAnterior[index + 1]) }}
                    </span>
                  </div>
                </div>
              </div>

              <div class="div-table-footer">
                <div class="div-table-tr row-total-master">
                  <div class="div-table-td cell-cliente-new text-left" data-label="Resumen">
                    <span class="cell-value label-total-responsive font-bold">TOTAL</span>
                  </div>
                  <div class="div-table-td cell-monto-new text-right" :data-label="anioSeleccionado">
                    <span class="cell-value font-numeric">{{ formatNumber(totalesGlobales.actual) }}</span>
                  </div>
                  <div class="div-table-td cell-monto-new text-right" :data-label="anioSeleccionado - 1">
                    <span class="cell-value font-numeric">{{ formatNumber(totalesGlobales.anterior) }}</span>
                  </div>
                  <div class="div-table-td cell-monto-new text-highlight-master text-right" data-label="Diferencia">
                    <span class="cell-value font-numeric">
                      {{ (totalesGlobales.actual - totalesGlobales.anterior) >= 0 ? '+' : '' }}
                      {{ formatNumber(totalesGlobales.actual - totalesGlobales.anterior) }}
                    </span>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>

        <div class="card table-card">
          <div class="card-header">
            <h3 class="font-bold">Comparativo Anual por Cliente</h3>
          </div>

          <div class="table-responsive-container">
            <div class="div-table">
              
              <div class="div-table-header">
                <div class="div-table-th font-bold cell-cliente-new text-left">Cliente</div>
                <div class="div-table-th font-bold cell-monto-new text-right"> ({{ anioSeleccionado }})</div>
                <div class="div-table-th font-bold cell-monto-new text-right"> ({{ anioSeleccionado - 1 }})</div>
                <div class="div-table-th font-bold cell-monto-new text-indigo text-right">Diferencia</div>
              </div>

              <div class="div-table-body">
                <div v-if="Object.keys(matrizClientes).length === 0" class="div-table-tr table-empty-row">
                  No se encontraron movimientos registrados para los periodos o filtros seleccionados.
                </div>
                
                <div
                  v-for="(aniosInfo, nombreCliente) in matrizClientes"
                  :key="'comp-' + nombreCliente"
                  class="div-table-tr interactable-row"
                  :class="{ 'is-selected-row': filaClienteSeleccionada === nombreCliente }"
                  @click="seleccionarFilaCliente(nombreCliente)"
                >
                  <div class="div-table-td cell-cliente-new font-bold text-left">
                    <span class="cell-value">{{ nombreCliente }}</span>
                  </div>

                  <div class="div-table-td cell-monto-new text-right" :data-label="anioSeleccionado">
                    <span class="cell-value font-numeric">{{ formatNumber(calcularTotalFila(aniosInfo.actual)) }}</span>
                  </div>

                  <div class="div-table-td cell-monto-new text-right" :data-label="anioSeleccionado - 1">
                    <span class="cell-value font-numeric">{{ formatNumber(calcularTotalFila(aniosInfo.anterior)) }}</span>
                  </div>

                  <div 
                    class="div-table-td cell-monto-new font-bold cell-diff-color text-right" 
                    :class="obtenerClaseDiferencia(calcularTotalFila(aniosInfo.actual) - calcularTotalFila(aniosInfo.anterior))"
                    data-label="Diferencia"
                  >
                    <span class="cell-value font-numeric">
                      {{ (calcularTotalFila(aniosInfo.actual) - calcularTotalFila(aniosInfo.anterior)) >= 0 ? '+' : '' }}
                      {{ formatNumber(calcularTotalFila(aniosInfo.actual) - calcularTotalFila(aniosInfo.anterior)) }}
                    </span>
                  </div>
                </div>
              </div>

              <div class="div-table-footer">
                <div class="div-table-tr row-total-master">
                  <div class="div-table-td cell-cliente-new text-left" data-label="Resumen">
                    <span class="cell-value font-bold">TOTAL</span>
                  </div>
                  <div class="div-table-td cell-monto-new text-right" :data-label="anioSeleccionado">
                    <span class="cell-value font-numeric">{{ formatNumber(totalesGlobales.actual) }}</span>
                  </div>
                  <div class="div-table-td cell-monto-new text-right" :data-label="anioSeleccionado - 1">
                    <span class="cell-value font-numeric">{{ formatNumber(totalesGlobales.anterior) }}</span>
                  </div>
                  <div class="div-table-td cell-monto-new text-highlight-master text-right" data-label="Diferencia">
                    <span class="cell-value font-numeric">
                      {{ (totalesGlobales.actual - totalesGlobales.anterior) >= 0 ? '+' : '' }}
                      {{ formatNumber(totalesGlobales.actual - totalesGlobales.anterior) }}
                    </span>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>

      </template>

    </div>
  </div>
</template>

<script>
import { Line as LineChart } from 'vue-chartjs'
import {
  Chart as ChartJS,
  Title,
  Tooltip,
  Legend,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Filler
} from 'chart.js'

ChartJS.register(
  Title,
  Tooltip,
  Legend,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Filler
)

export default {
  name: 'AnalisisVentasClientesYoY',
  components: { LineChart },
  data() {
    return {
      anioSeleccionado: '',
      filtroCliente: '', 
      datosQuery: [],
      loading: false,
      mesesCortos: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'],
      listaAnios: Array.from({ length: 2026 - 2024 + 1 }, (_, i) => 2026 - i),
      
      filaMesSeleccionada: null,
      filaClienteSeleccionada: null,

      chartOptions: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          datalabels: {
            display: false
          },
          legend: {
            position: 'bottom',
            labels: {
              usePointStyle: true,
              font: { family: 'Geist', size: 11, weight: 600 }
            }
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            grid: { color: '#e2e8f0' },
            ticks: { font: { family: 'Geist', size: 10 } }
          },
          x: { grid: { display: false }, ticks: { font: { family: 'Geist', size: 10 } } }
        }
      }
    }
  },
  computed: {
    listaClientesDisponibles() {
      const clientesSet = new Set();
      this.datosQuery.forEach(item => {
        if (!item) return;
        const nombreCliente = item.Nombre ? item.Nombre.trim() : `Cliente Cód. ${item.Cliente.trim()}`;
        clientesSet.add(nombreCliente);
      });
      return Array.from(clientesSet).sort();
    },

    matrizClientes() {
      const matriz = {};
      const anioAct = parseInt(this.anioSeleccionado);
      const anioAnt = anioAct - 1;
      const clienteSeleccionado = this.filtroCliente;

      this.datosQuery.forEach(item => {
        if (!item) return;
        
        const nombreCliente = item.Nombre ? item.Nombre.trim() : `Cliente Cód. ${item.Cliente.trim()}`;
        
        if (clienteSeleccionado && nombreCliente !== clienteSeleccionado) {
          return;
        }

        const mes = parseInt(item.Mes);
        const monto = parseFloat(item.Monto) || 0;
        const anioRow = parseInt(item.AnioInyectado);

        if (!matriz[nombreCliente]) {
          matriz[nombreCliente] = {
            actual: Array(13).fill(0),
            anterior: Array(13).fill(0)
          };
        }

        if (anioRow === anioAct) {
          matriz[nombreCliente].actual[mes] += monto;
        } else if (anioRow === anioAnt) {
          matriz[nombreCliente].anterior[mes] += monto;
        }
      });

      return matriz;
    },

    totalesGlobales() {
      const resultado = {
        actual: 0,
        anterior: 0,
        mesesActual: Array(13).fill(0),
        mesesAnterior: Array(13).fill(0)
      };

      Object.values(this.matrizClientes).forEach(cliente => {
        for (let m = 1; m <= 12; m++) {
          resultado.mesesActual[m] += cliente.actual[m];
          resultado.actual += cliente.actual[m];

          resultado.mesesAnterior[m] += cliente.anterior[m];
          resultado.anterior += cliente.anterior[m];
        }
      });

      return resultado;
    },

    chartData() {
      const serieActual = this.totalesGlobales.mesesActual.slice(1);
      const serieAnterior = this.totalesGlobales.mesesAnterior.slice(1);

      return {
        labels: this.mesesCortos,
        datasets: [
          {
            label: `Año ${this.anioSeleccionado}`,
            data: serieActual,
            borderColor: '#6366f1',
            backgroundColor: 'rgba(99, 102, 241, 0.04)',
            borderWidth: 3,
            tension: 0.2,
            pointRadius: 4,
            fill: true
          },
          {
            label: `Año ${this.anioSeleccionado - 1}`,
            data: serieAnterior,
            borderColor: '#64748b',
            backgroundColor: 'transparent',
            borderWidth: 2,
            borderDash: [5, 5],
            tension: 0.2,
            pointRadius: 3
          }
        ]
      }
    }
  },
  watch: {
    anioSeleccionado() {
      this.filtroCliente = ''; 
      this.filaMesSeleccionada = null;
      this.filaClienteSeleccionada = null;
      this.consultarBaseDatos();
    },
    filtroCliente() {
      this.filaClienteSeleccionada = null;
    }
  },
  methods: {
    formatNumber(v) {
      const n = Number(v || 0);
      return n.toLocaleString('es-MX', { style: 'currency', currency: 'MXN' }).replace('$', '');
    },

    calcularTotalFila(mesesArray) {
      return mesesArray.reduce((acc, curr) => acc + curr, 0);
    },

    obtenerClaseDiferencia(diff) {
      if (diff > 0) return 'text-positive';
      if (diff < 0) return 'text-negative';
      return '';
    },

    seleccionarFilaMes(index) {
      this.filaMesSeleccionada = this.filaMesSeleccionada === index ? null : index;
    },

    seleccionarFilaCliente(nombreCliente) {
      this.filaClienteSeleccionada = this.filaClienteSeleccionada === nombreCliente ? null : nombreCliente;
    },

    async consultarBaseDatos() {
      if (!this.anioSeleccionado) return;
      this.loading = true;

      const anioBase = parseInt(this.anioSeleccionado);
      const anioPrevio = anioBase - 1;

      try {
        const [resActual, resAnterior] = await Promise.all([
          fetch('/api/get_comparativaAnual', {
            method: 'POST',
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ "anio": anioBase })
          }).then(r => r.json()),
          
          fetch('/api/get_comparativaAnual', {
            method: 'POST',
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ "anio": anioPrevio })
          }).then(r => r.json())
        ]);

        const datosActual = Array.isArray(resActual) ? resActual : [];
        const datosAnterior = Array.isArray(resAnterior) ? resAnterior : [];

        const datosActualConAnio = datosActual.map(item => ({ ...item, AnioInyectado: anioBase }));
        const datosAnteriorConAnio = datosAnterior.map(item => ({ ...item, AnioInyectado: anioPrevio }));

        this.datosQuery = [...datosActualConAnio, ...datosAnteriorConAnio];

      } catch (error) {
        console.error("Error cargando comparativos:", error);
      } finally {
        this.loading = false;
      }
    }
  }
}
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700;900&display=swap');

* {
  box-sizing: border-box;
}

.dashboard-wrapper, .seguimiento-general-wrapper {
  font-family: 'Geist', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  background-color: #f1f5f9;
  min-height: 100vh;
  padding: 10px;
  color: #1e293b;
  overflow-x: hidden;
  letter-spacing: -0.01em;
}

@media (min-width: 1024px) {
  .dashboard-wrapper, .seguimiento-general-wrapper {
    padding: 25px;
  }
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
  height: 42px;
  outline: none;
  font-family: 'Geist', sans-serif;
  transition: border-color 0.2s ease;
}

.custom-select:focus {
  border-color: #6366f1;
}

.date-badge {
  background-color: #e0e7ff;
  color: #4f46e5;
  font-weight: 700;
  height: 42px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  font-size: 0.9rem;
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

.interactable-row:hover {
  background-color: #f8fafc;
}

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

/* ALINEACIONES ESPECÍFICAS DE CABECERAS Y CELDAS */
.div-table-th {
  padding: 12px 10px;
  font-size: 0.72rem;
  text-transform: uppercase;
  color: #475569;
  font-weight: 700;
  letter-spacing: 0.05em;
  display: flex;
  align-items: center;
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
  padding: 12px 10px;
  font-size: 0.88rem;
  color: #0f172a;
  display: flex;
  align-items: center;
}

/* Clases de alineamiento de Flexbox */
.text-left {
  flex: 2; /* Mayor ancho para el nombre del cliente o mes */
  justify-content: flex-start !important;
  text-align: left;
}

.text-right {
  flex: 1.2; /* Ancho estándar equilibrado para números */
  justify-content: flex-end !important;
  text-align: right;
}

/* Celdas del grid */
.cell-cliente-new {
  flex: 2;
}

.cell-monto-new {
  flex: 1.2;
}

.font-bold { font-weight: 700; }
.font-numeric { font-variant-numeric: tabular-nums; font-weight: 600; }
.text-indigo { color: #4f46e5 !important; }
.text-positive { color: #16a34a !important; }
.text-negative { color: #ef4444 !important; }

.row-total-master {
  background-color: #f8fafc !important;
  border-top: 2px solid #cbd5e1;
  border-bottom: none !important;
  font-weight: 700;
}
.text-highlight-master {
  color: #000000 !important;
  font-weight: 800;
}

.empty-state-card { padding: 40px 20px; text-align: center; }
.icon-wrapper { font-size: 2.2rem; margin-bottom: 8px; }
.spinner-large {
  width: 32px; height: 32px;
  border: 3px solid #e2e8f0; border-top: 3px solid #4f46e5; border-radius: 50%;
  animation: spin 0.8s linear infinite; margin: 0 auto;
}
@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

@media (max-width: 767px) {
  .div-table { min-width: 650px !important; }
  .div-table-header { display: flex !important; }
  .div-table-tr { display: flex !important; }
  .div-table-td {
    padding: 10px 6px !important;
    font-size: 0.82rem !important;
  }
  .control-panel { padding: 12px; gap: 10px; }
  .custom-select { height: 38px; font-size: 0.85rem; }
}
</style>