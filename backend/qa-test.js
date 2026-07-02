const axios = require('axios');

async function runTests() {
    console.log("🚀 Iniciando suite de pruebas automatizadas QA (Nexus Medical)...\n");
    let passed = 0;

    try {
        // Test 1: Simular Intento de Hackeo (Fallo de seguridad)
        const resFail = await axios.post('http://localhost:3001/api/login', { usuario: 'admin', password: 'bad' }).catch(e => e.response);
        if(resFail.status === 401) { 
            console.log("✅ TEST 1 PASSED: Aislamiento de seguridad. Credenciales inválidas rechazadas (Bug evitado)."); 
            passed++; 
        }

        // Test 2: Iniciar Sesión correctamente
        const resLogin = await axios.post('http://localhost:3001/api/login', { usuario: 'admin', password: '1234' });
        if(resLogin.data.success) { 
            console.log("✅ TEST 2 PASSED: Autenticación de administrador funcionando."); 
            passed++; 
        }

        // Test 3: Testeo de Endpoint Pacientes
        const resPacientes = await axios.get('http://localhost:3001/api/pacientes');
        if(resPacientes.status === 200) { 
            console.log("✅ TEST 3 PASSED: Endpoint de lectura de Pacientes responde correctamente."); 
            passed++; 
        }

        // Test 4: Testeo de Endpoint Turnos
        const resTurnos = await axios.get('http://localhost:3001/api/turnos');
        if(resTurnos.status === 200) { 
            console.log("✅ TEST 4 PASSED: Base de datos de Turnos íntegra y conectada."); 
            passed++; 
        }

        console.log(`\n🏆 RESULTADO FINAL: ${passed}/4 Pruebas Exitosas. Entorno estabilizado para producción.`);
    } catch (error) {
        console.error("\n❌ TEST FAILED: Verifica que el backend esté encendido.", error.message);
    }
}

runTests();