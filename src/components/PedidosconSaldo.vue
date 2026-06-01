<template>
    <div class="seguimiento-general-wrapper">
        <div class="header-container">
            <div class="header-field client-field">
                <label for="clienteSelect" class="header-label">Cliente</label> 
                <select id="clienteSelect" v-if="clientes.length > 0" v-model="clienteSeleccionado" class="header-select">
                    <option value="">Selecciona un Cliente</option>
                    <option v-for="x in clientes" :key="x.Clave" :value="x">
                        {{ x.Clave }} - {{ x.Cliente }} - {{ x.Grupo }}
                    </option>                    
                </select>      
            </div>    

            <div class="header-field date-field">
                <label for="fechaIni" class="header-label">Fecha de Corte</label>
                <input id="fechaIni" type="date" v-model="fecha_ini" class="header-input">    
            </div>            
            <div class="header-actions-wrapper">
                <label class="header-label">Tipo de Vista</label>
                <div class="segmented-control">
                    <button 
                        type="button"
                        @click="get_pedidos()" 
                        class="btn-segmented"
                        :class="{ 'is-active': pedidosAgrupados.length > 0 }"
                    >
                        Consultar pedidos
                    </button> 
                    <button 
                        type="button"
                        @click="get_seguimientoPedidos()" 
                        class="btn-segmented"
                        :class="{ 'is-active': seguimientoAgrupado.length > 0 }"
                    >
                        Detalles Pedidos
                    </button> 
                </div>
            </div>
        </div>

        <div class="tablewrapper"></div>
        
        <div v-if="pedidosAgrupados.length > 0" class="cards-container">
            <div 
                v-for="(grupo, index) in pedidosAgrupados" 
                :key="'ped-' + index"
                class="card"
                :class="{ 'is-expanded': tarjetaExpandida === index }"
                @click="toggleTarjeta(index)"
            >
                <div class="card-header-top">
                    <span class="card-header-date">Compromiso: {{ grupo.fechaCompromiso }}</span>
                    <span class="card-header-program">Prog: {{ grupo.programa }}</span>
                </div>

                <div class="card-header-sub">
                    <span class="card-title">PO: {{ grupo.po }}</span>
                </div>

                <hr class="card-divider">

                <div class="card-body-main">
                    <div class="card-field-main concat-row">
                        <span class="field-value highlight-concat">
                            {{ grupo.descrip }} - {{ grupo.modelo }} - {{ grupo.color }}
                        </span>
                    </div>
                    <div class="card-field-main total-grupo-preview">
                        <span class="field-label">Totales:</span>
                        <span class="field-value text-corporate-blue">
                            Suela: {{ grupo.totalSaldo }} | Pend: {{ grupo.totalSaldoPendiente }} 
                            <span class="porcentaje-badge">({{ grupo.porcentaje }}%)</span>
                        </span>
                    </div>
                </div>

                <div class="card-details-accordion" v-show="tarjetaExpandida === index">
                    <hr class="card-divider dashed">
                    <h4 class="details-title">Desglose por Tallas</h4>
                    
                    <div class="grid-tallas-columnas">
                        <div v-for="(item, idx) in grupo.detalles" :key="idx" class="talla-columna-item">
                            <div class="talla-header-badge">
                                {{ item.Talla || 'N/A' }}
                            </div>
                            <div class="talla-saldos-body">
                                <div class="talla-saldo-fila">
                                    <span class="lbl">S:</span>
                                    <span class="val">{{ item.Saldo ?? 0 }}</span>
                                </div>
                                <div class="talla-saldo-fila pnd">
                                    <span class="lbl">P:</span>
                                    <span class="val">{{ item.SaldoPendiente ?? 0 }}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div class="card-footer-action">
                    <span>{{ tarjetaExpandida === index ? '▲ Ver menos' : '▼ Clic para ver tallas' }}</span>
                </div>
            </div>
        </div>

        <div v-if="seguimientoAgrupado.length > 0" class="seguimiento-movil-container">
            <div class="tabla-header-titulo">
                <h3>Seguimiento de Pedidos Detallado</h3>
            </div>
            
            <div 
                v-for="(tarjeta, idx) in seguimientoAgrupado" 
                :key="'seg-' + idx" 
                class="card-seguimiento"
            >
                <div class="card-seg-header">
                    <span class="lbl-linea">{{ tarjeta.linea }}</span>
                    <span class="lbl-color">{{ tarjeta.color }}</span>
                </div>

                <div class="card-seg-body">
                    <table class="tabla-mini-semana desktop-only">
                        <thead>
                            <tr>
                                <th>Talla</th>
                                <th>A</th>
                                <th>L</th>
                                <th>M</th>
                                <th>X</th>
                                <th>J</th>
                                <th>V</th>
                                <th v-for="sem in semanasDetectadas" :key="sem" class="th-semana-extra">
                                    {{ sem }}
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="(row, rIdx) in tarjeta.listaTallas" :key="rIdx">
                                <td class="td-talla">{{ row.Talla }}</td>
                                <td :class="{ 'sin-dato': row.A === 0 }">{{ row.A || '-' }}</td>
                                <td :class="{ 'sin-dato': row.L === 0 }">{{ row.L || '-' }}</td>
                                <td :class="{ 'sin-dato': row.M === 0 }">{{ row.M || '-' }}</td>
                                <td :class="{ 'sin-dato': row.X === 0 }">{{ row.X || '-' }}</td>
                                <td :class="{ 'sin-dato': row.J === 0 }">{{ row.J || '-' }}</td>
                                <td :class="{ 'sin-dato': row.V === 0 }">{{ row.V || '-' }}</td>
                                <td 
                                    v-for="sem in semanasDetectadas" 
                                    :key="sem" 
                                    :class="{ 'sin-dato': !row.SemanasExtras[sem] || row.SemanasExtras[sem] === 0 }"
                                    class="td-semana-extra"
                                >
                                    {{ row.SemanasExtras[sem] || '-' }}
                                </td>
                            </tr>
                        </tbody>
                    </table>

                    <div class="tallas-mobile-list mobile-only">
                        <div v-for="(row, rIdx) in tarjeta.listaTallas" :key="'mob-row-' + rIdx" class="talla-mobile-row">
                            <div class="mobile-talla-badge">Talla {{ row.Talla }}</div>
                            
                            <div class="mobile-datos-grid">
                                <div class="item-dato" :class="{ 'con-valor': row.A > 0 }"><span class="lbl">A</span><span class="val">{{ row.A || '-' }}</span></div>
                                <div class="item-dato" :class="{ 'con-valor': row.L > 0 }"><span class="lbl">L</span><span class="val">{{ row.L || '-' }}</span></div>
                                <div class="item-dato" :class="{ 'con-valor': row.M > 0 }"><span class="lbl">M</span><span class="val">{{ row.M || '-' }}</span></div>
                                <div class="item-dato" :class="{ 'con-valor': row.X > 0 }"><span class="lbl">X</span><span class="val">{{ row.X || '-' }}</span></div>
                                <div class="item-dato" :class="{ 'con-valor': row.J > 0 }"><span class="lbl">J</span><span class="val">{{ row.J || '-' }}</span></div>
                                <div class="item-dato" :class="{ 'con-valor': row.V > 0 }"><span class="lbl">V</span><span class="val">{{ row.V || '-' }}</span></div>
                                
                                <div 
                                    v-for="sem in semanasDetectadas" 
                                    :key="'mob-sem-' + sem" 
                                    class="item-dato extra-sem"
                                    :class="{ 'con-valor': row.SemanasExtras[sem] > 0 }"
                                >
                                    <span class="lbl">{{ sem }}</span>
                                    <span class="val">{{ row.SemanasExtras[sem] || '-' }}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    </div>
</template>

<script>
export default {
    data() {
        return {
            fecha_ini: '',
            clientes: [],
            clienteSeleccionado: '',
            pedidos: [],
            pedidosArray: [],
            encabezados: [],
            resultado: [],
            existencia: '',
            inventario: [],
            detallesPedidos: [], 
            columnasSeguimiento: [], 
            tarjetaExpandida: null,
            semanasDetectadas: [] 
        }            
    },
    computed: {
        pedidosAgrupados() {
            if (!this.pedidos.length) return [];
            const grupos = {};
            this.pedidos.forEach(pedido => {
                if (pedido.Descrip?.includes('Total:')) return;
                if (pedido.Descrip?.includes('Total General:')) return;

                const fecha = pedido.FechaCompromiso || pedido.Fecha || 'Sin Fecha';
                const po = pedido.PO || pedido.OrdenCompra || 'Sin PO';
                const programa = pedido.Programa || 'Sin Programa';
                const descrip = pedido.Descrip || 'Sin Descripción';
                const modelo = pedido.Modelo || 'Sin Modelo';
                const color = pedido.Color || 'Sin Color';

                const claveGrupo = `${fecha}_${po}_${programa}_${descrip}_${modelo}_${color}`;

                if (!grupos[claveGrupo]) {
                    grupos[claveGrupo] = {
                        fechaCompromiso: fecha,
                        po: po,
                        programa: programa,
                        descrip: descrip,
                        modelo: modelo,
                        color: color,
                        totalSaldo: 0,
                        totalSaldoPendiente: 0,
                        porcentaje: 0,
                        detalles: []
                    };
                }

                grupos[claveGrupo].totalSaldo += Number(pedido.Saldo ?? 0);
                grupos[claveGrupo].totalSaldoPendiente += Number(pedido.SaldoPendiente !== undefined ? pedido.SaldoPendiente : (pedido.Saldo ?? 0));
                grupos[claveGrupo].detalles.push(pedido);
            });

            const resultadoArray = Object.values(grupos);
            resultadoArray.forEach(grupo => {
                if (grupo.totalSaldo > 0) {
                    grupo.porcentaje = (((grupo.totalSaldo - grupo.totalSaldoPendiente) / grupo.totalSaldo) * 100).toFixed(1);
                } else {
                    grupo.porcentaje = '0.0';
                }
            });
            return resultadoArray;
        },

        seguimientoAgrupado() {
            if (!this.detallesPedidos.length) return [];
            const grupos = {};
            this.detallesPedidos.forEach(fila => {
                const linea = fila.Linea || 'Sin Línea';
                const color = fila.Color || ''; 
                const clave = `${linea}_${color}`;

                if (!grupos[clave]) {
                    grupos[clave] = { linea: linea, color: color, tallas: {} };
                }

                const talla = fila.Talla !== undefined && fila.Talla !== null && fila.Talla !== 0 && fila.Talla !== '0'
                    ? fila.Talla 
                    : (fila.talla || fila.TALLA || 'N/A');

                const obtenerValorDia = (clavesPosibles) => {
                    for (let c of clavesPosibles) {
                        if (fila[c] !== undefined && fila[c] !== null) return Number(fila[c]);
                    }
                    return 0;
                };

                const dias = {
                    A: obtenerValorDia(['A', 'a', 'Anterior', 'anterior']),
                    L: obtenerValorDia(['M', 'm', 'Martes', 'martes']), 
                    M: obtenerValorDia(['X', 'x', 'Miercoles', 'miércoles', 'Miércoles', 'miercoles']), 
                    X: obtenerValorDia(['J', 'j', 'Jueves', 'jueves']),
                    J: obtenerValorDia(['V', 'v', 'Viernes', 'viernes']),
                    V: obtenerValorDia(['A', 'a', 'Anterior', 'anterior']) 
                };

                const semanasExtrasFila = {};
                this.semanasDetectadas.forEach(sem => {
                    semanasExtrasFila[sem] = fila[sem] !== undefined && fila[sem] !== null ? Number(fila[sem]) : 0;
                });

                const totalDias = dias.A + dias.L + dias.M + dias.X + dias.J + dias.V;
                const totalSemanas = Object.values(semanasExtrasFila).reduce((sum, val) => sum + val, 0);

                if ((totalDias + totalSemanas) > 0) {
                    if (!grupos[clave].tallas[talla]) {
                        grupos[clave].tallas[talla] = { Talla: talla, A: 0, L: 0, M: 0, X: 0, J: 0, V: 0, SemanasExtras: {} };
                        this.semanasDetectadas.forEach(sem => { grupos[clave].tallas[talla].SemanasExtras[sem] = 0; });
                    }
                    
                    grupos[clave].tallas[talla].A += dias.A;
                    grupos[clave].tallas[talla].L += dias.L;
                    grupos[clave].tallas[talla].M += dias.M;
                    grupos[clave].tallas[talla].X += dias.X;
                    grupos[clave].tallas[talla].J += dias.J;
                    grupos[clave].tallas[talla].V += dias.V;
                    this.semanasDetectadas.forEach(sem => { grupos[clave].tallas[talla].SemanasExtras[sem] += semanasExtrasFila[sem]; });
                }
            });

            return Object.values(grupos).map(grupo => {
                return { linea: grupo.linea, color: grupo.color, listaTallas: Object.values(grupo.tallas) };
            }).filter(grupo => grupo.listaTallas.length > 0);
        }
    },
    methods: {
        set_fechaHoy() {
            this.fecha_ini = new Date().toISOString().split('T')[0];
        },
        async get_clientes() {
            try {
                const response = await fetch('/api/get_clientescPedido', {
                    method: 'POST',
                    headers: { "Content-Type": "application/json" },                        
                    body: JSON.stringify({ "fecha_ini": this.fecha_ini })
                });
                this.clientes = await response.json();                    
            } catch (error) {
                console.error("Error al obtener clientes:", error);
            }           
        },
        async get_pedidos() {
            if (!this.clienteSeleccionado || !this.clienteSeleccionado.Clave) {
                alert('No has elegido un Cliente');
                return;
            }
            this.tarjetaExpandida = null;
            this.detallesPedidos = []; 
            this.columnasSeguimiento = [];

            await this.get_inventario();   
            try {
                const response = await fetch('/api/get_pedidos', {
                    method: 'POST',
                    headers: { "Content-Type": "application/json" },                        
                    body: JSON.stringify({ "fecha_ini": this.fecha_ini, "cve_cli": this.clienteSeleccionado.Clave })
                });
                this.pedidos = await response.json();    
                this.encabezados = this.pedidos.length > 0 ? Object.keys(this.pedidos[0]) : [];
                this.get_calcularSaldo();
            } catch (error) {
                console.error("Error al obtener pedidos:", error);
            }                                                                                                                                                                                                                                                    
        },
        async get_seguimientoPedidos() {
            if (!this.clienteSeleccionado || !this.clienteSeleccionado.Clave) {
                alert('Por favor selecciona un Cliente primero');
                return;
            }
            try {
                const response = await fetch('/api/get_seguimientoPedidos', {
                    method: 'POST',
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ "cve_cli": this.clienteSeleccionado.Clave })
                });
                this.tarjetaExpandida = null;
                this.pedidos = []; 
                
                const dataJSON = await response.json();
                this.detallesPedidos = dataJSON;

                if (dataJSON.length > 0) {
                    this.columnasSeguimiento = Object.keys(dataJSON[0]);
                    const omitir = ['Linea', 'linea', 'Color', 'color', 'Talla', 'talla', 'TALLA', 'A', 'a', 'L', 'l', 'M', 'm', 'X', 'x', 'J', 'j', 'V', 'v', 'Anterior', 'anterior', 'Lunes', 'Martes', 'Miercoles', 'Jueves', 'Viernes'];
                    const posiblesSemanas = this.columnasSeguimiento.filter(col => !omitir.includes(col));
                    this.semanasDetectadas = posiblesSemanas.filter(sem => dataJSON.some(fila => fila[sem] !== undefined && fila[sem] !== null && Number(fila[sem]) > 0));
                } else {
                    this.columnasSeguimiento = [];
                    this.semanasDetectadas = [];
                }
            } catch (error) {
                console.error("Error al obtener seguimiento desde la API:", error);
            }
        },
        async get_inventario() {
            try {
                const response = await fetch('/api/get_almacenPTSuela', {
                    method: 'POST',
                    headers: { "Content-Type": "application/json" },                        
                    body: JSON.stringify({ "fecha_ini": this.fecha_ini })
                });
                this.inventario = await response.json(); 
            } catch (error) {
                console.error("Error al obtener inventario:", error);
             }           
        },
        get_calcularSaldo() {
            if (!this.pedidos.length || !this.inventario.length) return;            
            for (let i = 0; i < this.pedidos.length; i++) {
                let pedido = this.pedidos[i]; 
                pedido.SaldoPendiente = pedido.Saldo ?? 0;
                for (let j = 0; j < this.inventario.length; j++) {
                    let itemInv = this.inventario[j]; 
                    if (
                        pedido.Linea.trim() === itemInv.Linea.trim() && 
                        pedido.Modelo.trim() === itemInv.Modelo.trim() && 
                        pedido.Color.trim() === itemInv.Color.trim() && 
                        pedido.Talla.trim() === itemInv.Talla.trim()    
                    ) {
                        if (itemInv.Inventario >= pedido.Saldo) {
                            itemInv.Inventario -= pedido.Saldo;
                            pedido.SaldoPendiente = 0;
                        } else {
                            pedido.SaldoPendiente -= itemInv.Inventario;
                            itemInv.Inventario = 0; 
                        }
                        break; 
                    }
                }
            }
        },
        toggleTarjeta(index) {
            this.tarjetaExpandida = this.tarjetaExpandida === index ? null : index;
        }
    },
    async mounted() {
        this.set_fechaHoy();
        await this.get_clientes();
    }
} 
</script>

<style scoped>
/* CONTROL DE ENTORNOS */
.desktop-only { display: table; width: 100%; }
.mobile-only { display: none; }

/* CONTENEDOR DE FILTROS UNIFICADO */
.header-container {
    display: flex;
    flex-wrap: wrap;
    gap: 16px;
    align-items: flex-end;
    background-color: #ffffff;
    padding: 14px 20px;
    border-radius: 12px;
    border: 1px solid #e2e8f0;
    box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.05);
    font-family: 'Inter', 'Segoe UI', sans-serif;
    margin-bottom: 20px;
}

/* Base de campos */
.header-field {
    display: flex;
    flex-direction: column;
    gap: 6px;
    box-sizing: border-box;
}

/* Distribución de anchos proporcionales */
.client-field {
    flex: 2;            /* Se expande para dar prioridad al select de clientes largos */
    min-width: 240px;
}

.date-field {
    flex: 0 0 auto;
    width: 170px;       /* Ancho chiquito y fijo ideal para un date input */
}

.header-actions-wrapper {
    display: flex;
    flex-direction: column;
    gap: 6px;
    flex: 0 0 auto; 
    width: 290px;       /* Ancho ideal para el texto de tus dos botones */
}

/* Tipografía de etiquetas */
.header-label {
    font-size: 0.75rem;
    font-weight: 700;
    color: #475569;
    text-transform: uppercase;
    letter-spacing: 0.5px;
}

/* Inputs y Selects estilizados e idénticos */
.header-select, .header-input {
    width: 100%;
    padding: 8px 12px;
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    font-size: 0.88rem;
    color: #0f172a;
    background-color: #ffffff;
    outline: none;
    transition: border-color 0.2s ease;
    box-sizing: border-box;
    height: 38px;
}

.header-select:focus, .header-input:focus {
    border-color: #1e40af;
}

/* CONTROL SEGMENTADO COMPACTO AJUSTADO */
.segmented-control {
    display: flex;
    background-color: #f1f5f9; 
    padding: 3px;
    border-radius: 8px;
    border: 1px solid #e2e8f0;
    box-sizing: border-box;
    width: 100%;
    height: 38px;
    align-items: center;
}

.btn-segmented {
    flex: 1;
    height: 100%;
    border: none;
    border-radius: 6px;
    background-color: transparent;
    color: #64748b;
    font-size: 0.82rem;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.15s ease;
    font-family: inherit;
    white-space: nowrap;
    text-align: center;
    padding: 0 8px;
}

.btn-segmented.is-active {
    background-color: #ffffff;
    color: #0f172a;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
    font-weight: 700;
}

/* SECCIONES DE CONTENIDO DE TABLAS Y CARDS (Iguales) */
.seguimiento-movil-container {
    margin-top: 25px;
    background: #ffffff;
    border-radius: 12px;
    border: 1px solid #e2e8f0;
    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.04);
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 16px;
    font-family: 'Inter', sans-serif;
}

.card-seguimiento { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 10px; overflow: hidden; }
.card-seg-header { background-color: #f1f5f9; padding: 10px 14px; border-bottom: 1px solid #e2e8f0; display: flex; justify-content: space-between; align-items: center; }
.lbl-linea { font-weight: 700; color: #1e40af; text-transform: uppercase; font-size: 0.95rem; }
.lbl-color { font-weight: 600; color: #475569; font-size: 0.85rem; background: #ffffff; padding: 2px 8px; border-radius: 20px; border: 1px solid #cbd5e1; text-transform: uppercase; }
.card-seg-body { padding: 12px; }

.tabla-mini-semana { border-collapse: collapse; font-size: 0.8rem; text-align: center; width: 100%; }
.tabla-mini-semana th { background-color: #f8fafc; color: #64748b; font-weight: 700; padding: 8px 4px; border-bottom: 2px solid #e2e8f0; text-transform: uppercase; }
.tabla-mini-semana td { padding: 10px 4px; border-bottom: 1px solid #f1f5f9; color: #0f172a; font-weight: 600; }
.tabla-mini-semana .td-talla { background-color: #eff6ff; color: #1e40af; font-weight: 800; border-radius: 4px; }
.th-semana-extra { background-color: #f0fdf4 !important; color: #166534 !important; border-bottom: 2px solid #bbf7d0 !important; }
.td-semana-extra { color: #166534 !important; background-color: #fafdfa; }
.tabla-mini-semana td.sin-dato { color: #cbd5e1; font-weight: 400; }
.tabla-header-titulo h3 { margin: 0 0 5px 0; color: #0f172a; font-size: 1.2rem; font-weight: 700; }

.cards-container { display: grid; grid-template-columns: repeat(auto-fill, minmax(310px, 1fr)); gap: 20px; padding: 15px 0; font-family: 'Inter', sans-serif; }
.card { background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.04); padding: 16px; cursor: pointer; display: flex; flex-direction: column; overflow: hidden; }
.card.is-expanded { border-color: #1e40af; }
.card-header-top { display: flex; justify-content: space-between; align-items: center; gap: 10px; margin-bottom: 6px; }
.card-title { font-size: 1rem; font-weight: 700; color: #0f172a; }
.card-header-date { font-size: 0.85rem; font-weight: 600; color: #475569; }
.card-header-program { font-size: 0.8rem; font-weight: 700; color: #1e40af; background-color: #eff6ff; padding: 2px 6px; border-radius: 4px; text-transform: uppercase; }
.card-divider { border: 0; border-top: 1px solid #f1f5f9; margin: 8px 0 10px 0; }
.card-divider.dashed { border-top: 1px dashed #e2e8f0; }
.highlight-concat { color: #0f172a; font-weight: 700; font-size: 0.95rem; text-transform: uppercase; background-color: #f1f5f9; padding: 4px 8px; border-radius: 6px; width: 100%; }

.grid-tallas-columnas { display: grid; grid-template-columns: repeat(auto-fill, minmax(75px, 1fr)); gap: 8px; margin-top: 8px; }
.talla-columna-item { background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; display: flex; flex-direction: column; overflow: hidden; text-align: center; }
.talla-header-badge { background-color: #1e40af; color: #ffffff; font-size: 0.75rem; font-weight: 700; padding: 3px 0; }
.talla-saldos-body { padding: 6px 4px; display: flex; flex-direction: column; gap: 2px; font-size: 0.75rem; }
.talla-saldo-fila { display: flex; justify-content: space-between; padding: 0 4px; color: #475569; }
.talla-saldo-fila .val { font-weight: 700; color: #0f172a; }
.talla-saldo-fila.pnd { background-color: #eff6ff; border-radius: 3px; }
.talla-saldo-fila.pnd .val { color: #1e40af; }
.card-footer-action { margin-top: 12px; text-align: center; font-size: 0.75rem; color: #94a3b8; }
.text-corporate-blue { color: #1e40af !important; font-weight: 700; }
.porcentaje-badge { color: #059669; font-weight: 800; margin-left: 4px; }
.total-grupo-preview { margin-top: 4px; border-top: 1px solid #f1f5f9; padding-top: 4px; display: flex; justify-content: space-between; font-size: 0.9rem;}

/* MEDIA QUERIES PARA ADAPTACIÓN MÓVIL */
@media (max-width: 768px) {
    .desktop-only { display: none !important; }
    .mobile-only { display: block !important; }

    .header-container { flex-direction: column; align-items: stretch; padding: 16px; gap: 14px; }
    .header-field, .client-field, .date-field, .header-actions-wrapper { width: 100%; min-width: 100%; }

    .seguimiento-movil-container { padding: 12px; gap: 12px; }
    .card-seg-body { padding: 8px; }
    .tallas-mobile-list { display: flex; flex-direction: column; gap: 14px; }
    .talla-mobile-row { background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px; }
    .mobile-talla-badge { background-color: #1e40af; color: #ffffff; font-weight: 800; font-size: 0.85rem; display: inline-block; padding: 4px 10px; border-radius: 6px; margin-bottom: 8px; }
    .mobile-datos-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; }
    .item-dato { background-color: #ffffff; border: 1px solid #f1f5f9; border-radius: 6px; display: flex; flex-direction: column; align-items: center; padding: 4px 2px; }
    .item-dato .lbl { font-size: 0.7rem; color: #94a3b8; font-weight: 700; text-transform: uppercase; }
    .item-dato .val { font-size: 0.85rem; font-weight: 600; color: #cbd5e1; }
    .item-dato.con-valor .val { color: #0f172a; font-weight: 700; }
    .item-dato.extra-sem { background-color: #f0fdf4; border-color: #dcfce7; }
    .item-dato.extra-sem .lbl { color: #166534; }
    .item-dato.extra-sem.con-valor .val { color: #15803d; font-weight: 800; }
}
</style>