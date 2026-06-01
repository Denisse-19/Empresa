<template>
        <div class="container">
            <!-- <div v-if="loading" class="loader-container"><img src="/sueyev/src/assets/cargando.gif" alt="Cargando"></div> -->
            <div class="subcontainerPV">
                Semana: <select v-model="semana" @change="get_periodoSemanal()"> <option v-for="n in 53" :key="n" :value="n">{{n}}</option></select>
                <input id="fechaIni" type="date" v-model="fecha_ini" readonly>-<input id="fechaFin" type="date" v-model="fecha_fin" readonly>            
                <button @click="get_programaM">Consulta</button>                                            
            </div>            
            <div class="subcontainerPV">                
                Línea <select v-if="resultado.length>0" v-model="lineaSeleccionada" @change="filtraDatos">
                    <option value="">Seleccione una línea</option>
                    <option v-for="x in lineas" :key="x.Linea" :value="x">{{x.Linea}} - {{x.Descrip}}</option>                    
                </select>             
            </div>            
        </div>
        <br>
        <div class="tablewrapper"></div>
        <table v-if="resultado.length>0" border="1">
            <!--Los encabezados los tomamos del arreglo-->
            <thead>
            <tr class="headerRow"><th v-for="clave in encabezados" :key="clave">{{ clave }}</th></tr>
            </thead>            
            <tbody>
            <!--Mostramos los registros-->
            <tr  v-for="(item, index) in resultadoFiltrado" :key="index"
                    :class="{totalRow: item.Descripcion?.includes('Total:'),
                    totalGRow: item.Descripcion?.includes('Total General:')}"
                >
                <td v-for="clave in encabezados" :key="clave" class="numero">
                    {{ esCampoNumerico(clave) ? formatNumber(item[clave]) : item[clave] }}
                </td>                
            </tr>  
            </tbody>         
        </table>
        
</template>

<script>
//import '/src/programasuela.css';
export default{
    data(){
        return{
            name:'ProgramaMezclado',
            submenuAbierto:false,
            fecha_ini:'',fecha_fin:'',
            anio:2025,semana: 1,            
            programa:'',programaArray:[],encabezados:'',            
            resultado: [],
            loading: false,
            lineas:[],lineaSeleccionada: '',
            filtrado:[]          
        }
    },
    computed:{
        resultadoFiltrado(){
            if (!this.lineaSeleccionada?.Linea) {                
                return this.resultado;
            }

            return this.resultado.filter(
                item => item.Linea.substring(1,3) === this.lineaSeleccionada.Linea.split('-')[0].substring(0,3)
            );                       
        }
    },
    methods:{ 
        get_semanaActual(){
            const date = new Date();
            const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
            const dayNum = d.getUTCDay() || 7; 
            d.setUTCDate(d.getUTCDate() + 4 - dayNum);
            const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
            const semanaActual = Math.ceil(((d - yearStart) / 86400000 + 1) / 7);
            this.semana = semanaActual;    
            this.anio = d.getFullYear();        
        },
        get_periodoSemanal(){
            const fechaInicioAnio = new Date(this.anio,0,1);
            const anio = fechaInicioAnio.getFullYear();
            const diaSemana = fechaInicioAnio.getDay() || 7;

            const fIni = new Date(fechaInicioAnio);
            fIni.setDate(fechaInicioAnio.getDate() + (this.semana - 1) * 7 + (1 - diaSemana));
            this.fecha_ini = fIni.toISOString().slice(0, 10);

            const fFin = new Date(fIni);
            fFin.setDate(fFin.getDate() + 6)
            this.fecha_fin = fFin.toISOString().slice(0, 10)
            this.programa ='';  
            this.resultado=[];
        },
        async getLineasProgramadas(){
            this.lineas = [];
                try {
                const response = await fetch('http://89.0.200.99:3000/api/getLineasProgramadasM',{
                        method: 'POST',
                        headers: {
                            "Content-Type":"application/json"
                            //,"Authorization": "Bearer " + localStorage.getItem('token')
                        },                        
                        body: JSON.stringify({
                            "fecha_ini":this.fecha_ini,
                            "fecha_fin":this.fecha_fin
                        })
                    }
                );
                const data = await response.json();
                this.lineas = data;                          
            } catch (error) {
                console.error(error);
            } finally {
                this.loading = false; 
            }          
        },        
        async get_programaM(){
            this.loading = true;
            this.programa ='';
            this.resultado ='';
            this.encabezados ='';            
            try {
                const response = await fetch('http://89.0.200.99:3000/api/get_programaM',{
                        method: 'POST',
                        headers: {"Content-Type":"application/json"},                        
                        body: JSON.stringify({
                            "fecha_ini":this.fecha_ini,
                            "fecha_fin":this.fecha_fin
                        })
                    }
                );
                const data = await response.json();
                
                this.programa = data;
                this.encabezados = Object.keys(this.programa[0]);                
                
                this.calc_subTotales();
                this.getLineasProgramadas();
            } catch (error) {
                console.error(error);
            } finally {
                this.loading = false; 
            }            
        },
        calc_subTotales(){            
            this.programaArray = Array.isArray(this.programa)? this.programa : Object.values(this.programa);
            this.resultado = []; //Así se reincia

            let A=0,L=0,M=0,X=0,J=0,V=0,S=0,I=0,totalP=0;
            let tA=0,tL=0,tM=0,tX=0,tJ=0,tV=0,tS=0,tI=0,ttotalP=0;    
            
            this.programaArray.forEach((item,index) => {
                let  linea='',modelo='',color='';
                
                linea = item.Linea.substring(1,3);
                
                if(item.Linea.length===9){
                    modelo = '0000000';
                    color = item.Linea.substring(4,5);                    
                }else{
                    modelo = '000'+item.Linea.substring(3,5);
                    color = item.Linea.substring(6,7);                    
                }

                const siguiente = this.programaArray[index+1];
                let lineaS = '', modeloS = '', colorS = '';

                if(siguiente){
                    lineaS = siguiente.Linea.substring(1,3);

                    if(siguiente.Linea.length===9){
                        modeloS = '0000000';
                        colorS = siguiente.Linea.substring(4,5);                        
                    }else{
                        modeloS = '000'+siguiente.Linea.substring(3,5);
                        colorS = siguiente.Linea.substring(6,7);                        
                    }
                }

                A += Number(item.Atraso);
                L += Number(item.Lunes);
                M += Number(item.Martes);
                X += Number(item.Miercoles);
                J += Number(item.Jueves);
                V += Number(item.Viernes);
                S += Number(item.Sabado);
                I += Number(item.Impreso);
                this.resultado.push(item);    

                tA+=Number(item.Atraso);tL+=Number(item.Lunes);tM+=Number(item.Martes);tX+=Number(item.Miercoles);
                tJ+=Number(item.Jueves);tV+=Number(item.Viernes);tS+=Number(item.Sabado);tI+=Number(item.Impreso);
                
                if(linea+modelo+color !== lineaS+modeloS+colorS){       
                    totalP = A+L+M+X+J+V+S;  
                    // const renglonTotales = {Linea: "",Descrip: "Total:",Atraso: A,Lunes:L,Martes: M,Miercoles: X,Jueves: J,Viernes: V,Sabado: S,Total: totalP,Impreso: I};
                    const renglonTotales = {Linea: 'V'+linea,Descripcion: "Total:",Atraso: A,Lunes:L,Martes: M,Miercoles: X,Jueves: J,Viernes: V,Sabado: S,Total: totalP,Impreso: I};
                    this.resultado.push(renglonTotales);                    
                    A=0;L=0;M=0;X=0;J=0;V=0;S=0;I=0;
                }
            });
            
            ttotalP+=tA+tL+tM+tX+tJ+tV+tS; 
            const renglonGlobales = {Linea: "",Descripcion: "Total General:",Atraso: tA,Lunes:tL,Martes: tM,Miercoles: tX,Jueves: tJ,Viernes: tV,Sabado: tS,Total: ttotalP,Impreso: tI};
            this.resultado.push(renglonGlobales);
        },          
        esCampoNumerico(clave) {
            return ['Atraso','Lunes','Martes','Miercoles','Jueves','Viernes','Sabado','Total','Impreso'].includes(clave);
        },
        formatNumber(valor) {
            return Number(valor || 0).toLocaleString('es-MX');
        }

    },
    mounted(){
        this.get_semanaActual();
        this.get_periodoSemanal();        
    }
}
</script>