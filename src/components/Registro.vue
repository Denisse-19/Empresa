<template>
  <div class="registro">
    <h2>Registro de usuario</h2>

    <form @submit.prevent="registrar">
      <input
        v-model="form.nombre"
        type="text"
        placeholder="Nombre"
        required
      />

      <input
        v-model="form.email"
        type="email"
        placeholder="Correo"
        required
      />

      <input
        v-model="form.password"
        type="password"
        placeholder="Contraseña"
        required
      />

      <button type="submit">Registrar</button>
    </form>

    <p v-if="error" class="error">{{ error }}</p>
    <p v-if="success" class="success">Usuario registrado correctamente</p>

    <div style="text-align: center; margin-top: 15px;">
      <router-link to="/" style="color: #4caf50; text-decoration: none; font-size: 14px;">
        ¿Ya tienes cuenta? Inicia sesión aquí
      </router-link>
    </div>
  </div>
</template>

<script>
export default {
  name: 'RegistroUsuario',
  data() {
    return {
      form: {
        nombre: '',
        email: '',
        password: ''
      },
      error: '',
      success: false
    }
  },
  methods: {
    async registrar() {
      this.error = ''
      this.success = false

      try {
        const res = await fetch('http://89.0.200.99:3000/api/register', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(this.form)
        })

        const data = await res.json()

        if (!res.ok) {
          throw new Error(data.message || 'Error al registrar')
        }

        this.success = true
        this.form.nombre = ''
        this.form.email = ''
        this.form.password = ''

        // Te regresa al login automáticamente después de 1.5 segundos usando tu router
        setTimeout(() => {
          if (this.$router) this.$router.push('/');
        }, 1500)

      } catch (err) {
        this.error = err.message
      }
    }
  }
}
</script>

<style scoped>
.registro {
  max-width: 400px;
  margin: auto;
  padding: 20px;
}
input {
  display: block;
  width: 100%;
  margin-bottom: 10px;
  padding: 8px;
  box-sizing: border-box;
}
button {
  width: 100%;
  padding: 10px;
  background-color: #4caf50;
  color: white;
  border: none;
  cursor: pointer;
}
.error {
  color: red;
  margin-top: 10px;
}
.success {
  color: green;
  margin-top: 10px;
}
</style>