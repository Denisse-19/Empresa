<template>
    <div class="login-container">
        <div class="login-card">
            <div class="login-header">
                <h2>Expandidos</h2>
                <img src="./assets/logocliente3.png" class="logo">
                <h2>Iniciar sesión</h2>
                <p>Ingresa tu email y constraseña</p>
            </div>
            
            <form class="login-form" id="loginForm" @submit.prevent="validaCredenciales" novalidate>
                <div class="form-group">
                    <div class="input-wrapper">
                        <input type="email" id="email" name="email" v-model="email" required autocomplete="email">
                        <label for="email">Email</label>
                    </div>
                    <span class="error-message" id="emailError"></span>
                </div>

                <div class="form-group">
                    <div class="input-wrapper">
                        <input type="password" id="password" name="password" v-model="password" required autocomplete="current-password">
                        <label for="password">Contraseña</label>                      
                    </div>
                    <span class="error-message" id="passwordError"></span>
                </div>

                <div class="form-options">
                    <div class="remember-wrapper">
                        <input type="checkbox" id="remember" name="remember">
                        <label for="remember" class="checkbox-label">
                            <span class="checkmark"></span>
                            Recordarme
                        </label>
                    </div>
                    <br/>
                    <a href="#" class="forgot-password">¿Olvidaste la contraseña?</a>
                </div>

                <button type="submit" class="login-btn">
                    <span class="btn-text" >Acceder</span>
                    <span class="btn-loader"></span>
                </button>

                <!-- BOTÓN REGISTRO -->
                <!-- <router-link to="/registro" class="register-link">
                    ¿No tienes cuenta? Regístrate
                </router-link> -->
                
            </form>

            <div class="success-message" id="successMessage">
            {{ mensaje }}
            </div>
        </div>
    </div>
</template>

<style src="./loginstyle.css"></style>

<script>
    export default{
        data(){
            return {
                email:'',
                password:'',
                error:'',
                mensaje:''                
            }   
        },
        methods:{
            async validaCredenciales(){
                try {
                    //const res = await fetch('http://localhost:3000/api/login', {
                    const res = await fetch('http://89.0.200.99:3000/api/login', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            email: this.email,
                            password: this.password
                        })
                    })

                    if (!res.ok) {
                        this.mensaje = err.message;
                        throw new Error('Credenciales inválidas');
                    }   

                    const data = await res.json();
                    if (data.token) {
                        localStorage.setItem('token', data.token);//Guarda el JWT
                        this.$emit('login-ok');
                    }
                    // ✅ LOGIN CORRECTO
                    this.mensaje = 'Datos correctos';                        
                } catch (err) {
                    this.error = err.message;
                    this.mensaje = err.message;
                }
            }
        
        }
    }
 
</script>