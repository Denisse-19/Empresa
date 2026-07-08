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
        const res = await fetch('http://localhost:3000/api/register', {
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
}
input {
  display: block;
  width: 100%;
  margin-bottom: 10px;
}
.error {
  color: red;
}
.success {
  color: green;
}
</style>