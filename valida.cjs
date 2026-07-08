const bcrypt = require('bcryptjs');

const passwordPlano = '123456';

// Generar el hash
const saltRounds = 10;

bcrypt.hash(passwordPlano, saltRounds, (err, hash) => {
    if (err) {
        console.error(err);
        return;
    }

    console.log('Password original:', passwordPlano);
    console.log('Hash generado:', hash);

    // Comparar password con hash
    bcrypt.compare(passwordPlano, hash, (err, result) => {
        if (err) {
            console.error(err);
            return;
        }

        console.log('¿Coincide el password?', result);
    });
});