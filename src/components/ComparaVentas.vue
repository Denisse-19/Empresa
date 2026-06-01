<template>
  <div class="dashboard-container">
    <h2>📊 Comparativa de Ventas Anuales</h2>
    <p class="subtitle">Selecciona un año para compararlo con su año anterior</p>

    <!-- Filtro de Año -->
    <div class="filter-container">
      <label for="anio-select"><strong>Año a evaluar:</strong></label>
      <select id="anio-select" v-model="anioSeleccionado" class="custom-select">
        <option v-for="anio in listaAnios" :key="anio" :value="anio">
          {{ anio }} (vs {{ anio - 1 }})
        </option>
      </select>
    </div>

    <!-- Indicador de Carga -->
    <div v-if="cargando" class="loading">
      ⏳ Cargando datos de la query...
    </div>

    <!-- Contenido Principal (Solo se muestra si no está cargando) -->
    <div v-else>
      <!-- Tarjetas de Resumen -->
      <div class="summary-cards">
        <div class="card">
          <h3>Total Año {{ anioSeleccionado - 1 }}</h3>
          <p class="amount">$ {{ totalAnterior.toLocaleString() }}</p>
        </div>
        <div class="card">
          <h3>Total Año {{ anioSeleccionado }}</h3>
          <p class="amount">$ {{ totalActual.toLocaleString() }}</p>
        </div>
        <div class="card" :class="rendimientoGeneral >= 0 ? 'positive' : 'negative'">
          <h3>Crecimiento Total</h3>
          <p class="percentage">
            {{ rendimientoGeneral >= 0 ? '▲' : '▼' }} {{ rendimientoGeneral }}%
          </p>
        </div>
      </div>

      <!-- Tabla de Datos -->
      <div class="table-container">
        <table>
          <thead>
            <tr>
              <th>Mes</th>
              <th>Ventas {{ anioSeleccionado - 1 }}</th>
              <th>Ventas {{ anioSeleccionado }}</th>
              <th>Diferencia</th>
              <th>Rendimiento</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="mes in datosComparativos" :key="mes.nombre">
              <td><strong>{{ mes.nombre }}</strong></td>
              <td>$ {{ mes.anterior.toLocaleString() }}</td>
              <td>$ {{ mes.actual.toLocaleString() }}</td>
              <td :class="mes.diferencia >= 0 ? 'text-success' : 'text-danger'">
                $ {{ mes.diferencia.toLocaleString() }}
              </td>
              <td>
                <span class="badge" :class="mes.porcentaje >= 0 ? 'badge-success' : 'badge-danger'">
                  {{ mes.porcentaje }}%
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed, watch } from 'vue';

// --- ESTADO Y FILTROS ---
const anioSeleccionado = ref(new Date().getFullYear()); // Año actual por defecto
const cargando = ref(false);
const ventasApi = ref([]);

// Genera dinámicamente los años desde 2012 hasta el año actual
const listaAnios = computed(() => {
  const anioInicio = 2012;
  const anioFin = new Date().getFullYear();
  const anios = [];
  for (let i = anioFin; i >= anioInicio; i--) {
    anios.push(i);
  }
  return anios;
});

// --- FUNCIÓN PARA TRAER LOS DATOS ---
const consultarDatosVentas = async (anio) => {
  cargando.value = true;
  try {
    // Aquí harías tu petición HTTP real enviando el año seleccionado
    // Ejemplo: const respuesta = await axios.get(`/api/ventas/comparativa?anio=${anio}`);
    // ventasApi.value = respuesta.data;

    console.log(`Ejecutando query para el año: ${anio} y su anterior: ${anio - 1}`);
    
    // Simulación de datos recibidos de la query
    setTimeout(() => {
      ventasApi.value = [
        { mes: 'Enero', venta_anterior: 12000, venta_actual: 14500 },
        { mes: 'Febrero', venta_anterior: 15000, venta_actual: 13000 },
        { mes: 'Marzo', venta_anterior: 18000, venta_actual: 21000 },
        { mes: 'Abril', venta_anterior: 16000, venta_actual: 19500 },
        // ... puedes completar los demás meses
      ];
      cargando.value = false;
    }, 500); // Simula medio segundo de espera del servidor

  } catch (error) {
    console.error("Error al traer los datos de la query", error);
    cargando.value = false;
  }
};

// --- WATCHERS (Escuchadores) ---
// Cada vez que el usuario cambie el año en el select, se dispara de nuevo la query
watch(anioSeleccionado, (nuevoAnio) => {
  consultarDatosVentas(nuevoAnio);
});

// Carga inicial al montar el componente
onMounted(() => {
  consultarDatosVentas(anioSeleccionado.value);
});

// --- PROPIEDADES COMPUTADAS (Cálculos automáticos) ---
const datosComparativos = computed(() => {
  return ventasApi.value.map(item => {
    const dif = item.venta_actual - item.venta_anterior;
    const porc = item.venta_anterior > 0 ? ((dif / item.venta_anterior) * 100).toFixed(1) : 0;
    return {
      nombre: item.mes,
      anterior: item.venta_anterior,
      actual: item.venta_actual,
      diferencia: dif,
      porcentaje: porc
    };
  });
});

const totalAnterior = computed(() => {
  return ventasApi.value.reduce((sum, item) => sum + item.venta_anterior, 0);
});

const totalActual = computed(() => {
  return ventasApi.value.reduce((sum, item) => sum + item.venta_actual, 0);
});

const rendimientoGeneral = computed(() => {
  if (totalAnterior.value === 0) return 0;
  const difTotal = totalActual.value - totalAnterior.value;
  return ((difTotal / totalAnterior.value) * 100).toFixed(1);
});
</script>

<style scoped>
.dashboard-container {
  font-family: 'Segoe UI', Roboto, sans-serif;
  padding: 24px;
  background-color: #fafafa;
  color: #333;
}

.subtitle {
  color: #666;
  margin-bottom: 24px;
}

/* Filtro */
.filter-container {
  margin-bottom: 24px;
  display: flex;
  align-items: center;
  gap: 12px;
}

.custom-select {
  padding: 8px 16px;
  border-radius: 8px;
  border: 1px solid #ccc;
  background-color: white;
  font-size: 14px;
  outline: none;
  cursor: pointer;
}

.custom-select:focus {
  border-color: #4f46e5;
}

.loading {
  padding: 40px;
  text-align: center;
  font-size: 16px;
  color: #666;
}

/* Tarjetas */
.summary-cards {
  display: flex;
  gap: 16px;
  margin-bottom: 32px;
}

.card {
  flex: 1;
  background: white;
  padding: 20px;
  border-radius: 12px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
}

.card h3 {
  margin: 0 0 8px 0;
  font-size: 14px;
  color: #888;
  text-transform: uppercase;
}

.card .amount, .card .percentage {
  margin: 0;
  font-size: 24px;
  font-weight: bold;
}

.card.positive { background-color: #e6f9f0; color: #1e7e34; }
.card.negative { background-color: #fdf2f2; color: #dc3545; }

/* Tabla */
.table-container {
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
  overflow: hidden;
}

table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
}

th, td {
  padding: 16px;
  border-bottom: 1px solid #eee;
}

th {
  background-color: #f4f6f8;
  color: #555;
  font-weight: 600;
}

.text-success { color: #28a745; font-weight: 600; }
.text-danger { color: #dc3545; font-weight: 600; }

.badge {
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: bold;
}
.badge-success { background-color: #d4edda; color: #155724; }
.badge-danger { background-color: #f8d7da; color: #721c24; }
</style>