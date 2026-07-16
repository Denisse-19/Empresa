<template>
  <div class="dashboard-wrapper">

    <div class="control-panel" v-if="datosQuery.length > 0 && !loading">
      <div class="controls-container">
        
        <div class="control-group select-group">
          <label class="main-label">Filtrar por Proveedor:</label>
          <select v-model="filtroProveedor" class="custom-select">
            <option value="">Todos los proveedores</option>
            <option
              v-for="nombre in listaProveedoresDisponibles"
              :key="nombre"
              :value="nombre"
            >
              {{ nombre }}
            </option>
          </select>
        </div>

      </div>
    </div>

    <div class="content-vertical-flow">

      <div v-if="loading" class="empty-state card">
        <div class="empty-state-content">
          <div class="spinner-large"></div>
          <p class="font-bold" style="margin-top: 12px; text-align: center;">
            Procesando matrices de proveedores...
          </p>
        </div>
      </div>

      <template v-else-if="proveedoresFiltrados.length > 0 && !loading">
        
        <div class="card chart-card">
          <div class="card-header">
            <h3 class="font-bold">Compras vs Pagos</h3>
          </div>
          <div class="chart-container">
            <canvas ref="canvasGrafica"></canvas>
          </div>
        </div>

        <div class="card table-card">
          <div class="card-header">
            <h3 class="font-bold">Estado de Cuenta de Proveedores</h3>
          </div>

          <div class="table-responsive-container">
            <div class="div-table">
              
              <div class="div-table-header">
                <div class="div-table-th font-bold cell-anio">Año</div>
                <div class="div-table-th font-bold cell-proveedor">Proveedor</div>
                <div class="div-table-th font-bold cell-rfc">RFC</div>
                <div class="div-table-th font-bold cell-monto text-right">Monto Compras</div>
                <div class="div-table-th font-bold cell-monto-derecha">Monto Pagos</div>
              </div>

              <div class="div-table-body">
                <div
                  v-for="(prov, index) in proveedoresFiltrados"
                  :key="'prov-' + index"
                  class="div-table-tr interactable-row"
                  :class="{ 'is-selected-row': filaProveedorSeleccionada === index }"
                  @click="seleccionarFilaProveedor(index)"
                >
                  <div class="div-table-td cell-anio">
                    <span class="cell-value">{{ prov.Anio }}</span>
                  </div>

                  <div class="div-table-td font-bold cell-proveedor">
                    <span class="cell-value text-break">{{ prov.Nombre || 'Sin Nombre Asignado' }}</span>
                  </div>

                  <div class="div-table-td cell-rfc">
                    <span class="cell-value">{{ prov.RFC || '---' }}</span>
                  </div>

                  <div class="div-table-td cell-monto text-right">
                    <span class="cell-value font-numeric">
                      {{ formatNumber(prov.MontoCompras) }}
                    </span>
                  </div>

                  <div class="div-table-td cell-monto-derecha">
                    <span class="cell-value font-numeric">
                      {{ formatNumber(prov.MontoPagos) }}
                    </span>
                  </div>
                </div>
              </div>

              <div class="div-table-footer">
                <div class="div-table-tr row-total-master">
                  <div class="div-table-td cell-total-label">
                    <span class="cell-value">TOTAL GENERAL</span>
                  </div>
                  <div class="div-table-td cell-monto text-right text-highlight-master">
                    <span class="cell-value font-numeric">
                      {{ formatNumber(totalesGlobales.compras) }}
                    </span>
                  </div>
                  <div class="div-table-td cell-monto-derecha text-highlight-master">
                    <span class="cell-value font-numeric">
                      {{ formatNumber(totalesGlobales.pagos) }}
                    </span>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>
      </template>

      <div v-else class="card empty-state-card">
        <div class="empty-state-content">
          <p class="font-bold">No se encontraron registros con montos de compra válidos.</p>
        </div>
      </div>

    </div>
  </div>
</template>

<script>
import { Chart, registerables } from 'chart.js';
Chart.register(...registerables);

export default {
  name: 'BalanceProveedoresMaster',
  data() {
    return {
      datosQuery: [],
      filtroProveedor: '', 
      loading: false,
      filaProveedorSeleccionada: null,
      instanciaGrafica: null 
    }
  },
  mounted() {
    this.consultarBaseDatos();
  },
  computed: {
    listaProveedoresDisponibles() {
      const nombresSet = new Set();
      this.datosQuery.forEach(prov => {
        if (!prov) return;
        const compras = parseFloat(prov.MontoCompras) || 0;
        if (compras > 0) {
          const nombreFinal = prov.Nombre ? prov.Nombre.trim() : 'Sin Nombre Asignado';
          nombresSet.add(nombreFinal);
        }
      });
      return Array.from(nombresSet).sort();
    },

    proveedoresFiltrados() {
      const validos = this.datosQuery.filter(prov => {
        const compras = parseFloat(prov.MontoCompras) || 0;
        return compras > 0;
      });

      if (!this.filtroProveedor) {
        return validos;
      }
      
      return validos.filter(prov => {
        const nombreFinal = prov.Nombre ? prov.Nombre.trim() : 'Sin Nombre Asignado';
        return nombreFinal === this.filtroProveedor;
      });
    },

    totalesGlobales() {
      const resultado = {
        compras: 0,
        pagos: 0
      };

      this.proveedoresFiltrados.forEach(prov => {
        resultado.compras += parseFloat(prov.MontoCompras) || 0;
        resultado.pagos += parseFloat(prov.MontoPagos) || 0;
      });

      return resultado;
    }
  },
  watch: {
    filtroProveedor() {
      this.filaProveedorSeleccionada = null;
      this.$nextTick(() => {
        this.inicializarGrafica();
      });
    }
  },
  methods: {
    formatNumber(v) {
      const n = Number(v || 0);
      return n.toLocaleString('es-MX', { style: 'currency', currency: 'MXN' }).replace('$', '');
    },

    seleccionarFilaProveedor(index) {
      this.filaProveedorSeleccionada = this.filaProveedorSeleccionada === index ? null : index;
    },

    inicializarGrafica() {
      if (!this.$refs.canvasGrafica) return;

      if (this.instanciaGrafica) {
        this.instanciaGrafica.destroy();
      }

      const datosPorAnio = {};
      this.proveedoresFiltrados.forEach(prov => {
        const anio = prov.Anio || 'S/A';
        if (!datosPorAnio[anio]) {
          datosPorAnio[anio] = { compras: 0, pagos: 0 };
        }
        datosPorAnio[anio].compras += parseFloat(prov.MontoCompras) || 0;
        datosPorAnio[anio].pagos += parseFloat(prov.MontoPagos) || 0;
      });

      const aniosOrdenados = Object.keys(datosPorAnio).sort((a, b) => Number(a) - Number(b));
      const datasetCompras = aniosOrdenados.map(anio => datosPorAnio[anio].compras);
      const datasetPagos = aniosOrdenados.map(anio => datosPorAnio[anio].pagos);

      const ctx = this.$refs.canvasGrafica.getContext('2d');

      this.instanciaGrafica = new Chart(ctx, {
        type: 'line',
        data: {
          labels: aniosOrdenados,
          datasets: [
            {
              label: 'Total Compras',
              data: datasetCompras,
              borderColor: '#6366f1', 
              backgroundColor: 'rgba(99, 102, 241, 0.04)', // Opacidad baja uniforme (0.04) para seguir la línea estética del anterior
              borderWidth: 3,
              tension: 0.2, // Tensión suave al estilo de la anterior gráfica
              pointRadius: 4,
              fill: true
            },
            {
              label: 'Total Pagos',
              data: datasetPagos,
              borderColor: '#64748b', // Cambiado a gris pizarra del anterior para dar una paleta más refinada y consistente
              backgroundColor: 'transparent',
              borderWidth: 2,
              borderDash: [5, 5], // Línea punteada para el segundo dataset, idéntico al comportamiento visual YoY anterior
              tension: 0.2,
              pointRadius: 3
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            datalabels: {
              display: false
            },
            legend: {
              position: 'bottom', // Leyenda movida abajo para empalmar con la otra gráfica
              labels: {
                usePointStyle: true, // Iconos redondos estéticos
                font: { family: 'Geist', size: 11, weight: 600 },
                color: '#475569'
              }
            },
            tooltip: {
              padding: 12,
              font: { family: 'Geist' },
              callbacks: {
                label: (context) => {
                  let label = context.dataset.label || '';
                  if (label) label += ': ';
                  if (context.parsed.y !== null) {
                    // Formateador limpio de moneda integrado
                    label += new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(context.parsed.y);
                  }
                  return label;
                }
              }
            }
          },
          scales: {
            x: {
              grid: { display: false }, // Sin rejilla vertical
              ticks: { color: '#64748b', font: { family: 'Geist', size: 10, weight: '500' } }
            },
            y: {
              beginAtZero: true,
              grid: { color: '#e2e8f0' }, // Rejilla gris suave estandarizada
              ticks: {
                color: '#64748b',
                font: { family: 'Geist', size: 10 },
                callback: (value) => {
                  if (value >= 1e6) return '$' + (value / 1e6).toFixed(1) + 'M';
                  return '$' + value.toLocaleString('es-MX');
                }
              }
            }
          }
        }
      });
    },

    async consultarBaseDatos() {
      this.loading = true;
      this.filaProveedorSeleccionada = null;
      this.filtroProveedor = ''; 

      try {
        const response = await fetch('/api/get_balance_proveedor', {
          method: 'POST',
          headers: { "Content-Type": "application/json" }
        });

        if (!response.ok) {
          throw new Error('Error al conectar con el servidor.');
        }

        const data = await response.json();
        this.datosQuery = Array.isArray(data) ? data : [];

        this.$nextTick(() => {
          this.inicializarGrafica();
        });

      } catch (error) {
        console.error("Error cargando balances de proveedores:", error);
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

.dashboard-wrapper {
  font-family: 'Geist', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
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

.chart-card {
  padding: 20px;
}

.chart-container {
  position: relative;
  width: 100%;
  height: 320px; 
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
    gap: 20px;
    width: 100%;
  }
}

.control-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
  flex: 1;
}

.select-group {
  max-width: none;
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
  margin: 0 0 15px 0;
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
  border-left: 3px solid #030303 !important;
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

.text-left {
  justify-content: flex-start !important;
  text-align: left;
}

.text-right {
  justify-content: flex-end !important;
  text-align: right;
}

.cell-anio {
  flex: 0.6;
  justify-content: center;
}

.cell-proveedor {
  flex: 3; 
  justify-content: flex-start !important;
  text-align: left;
  padding-right: 15px;
}

.cell-rfc {
  flex: 1.2;
  justify-content: center;
}

.cell-monto {
  flex: 1.3;
  justify-content: flex-end !important;
  text-align: right;
  padding-right: 15px;
}

.cell-monto-derecha {
  flex: 1.3;
  justify-content: flex-end !important;
  text-align: right;
  padding-right: 15px;
}

.cell-total-label {
  flex: 4.8;
  justify-content: flex-start !important;
  font-weight: 700;
  padding-left: 10px;
}

.text-break {
  word-break: break-word;
  white-space: normal;
  line-height: 1.25;
}

.font-bold { font-weight: 700; }
.font-numeric { font-variant-numeric: tabular-nums; font-weight: 600; }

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
  .div-table { min-width: 700px !important; }
  .div-table-header { display: flex !important; }
  .div-table-tr { display: flex !important; }
  .div-table-td {
    padding: 10px 6px !important;
    font-size: 0.82rem !important;
  }
  .control-panel { padding: 12px; gap: 10px; }
  .custom-select { height: 38px; font-size: 0.85rem; }
  .chart-container { height: 240px; }
}
</style>