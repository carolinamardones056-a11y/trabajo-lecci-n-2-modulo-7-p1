
let modoEdicion = false;
let rutSeleccionado = '';


const form = document.getElementById('cliente-form');
const rutInput = document.getElementById('rut');
const nombreInput = document.getElementById('nombre');
const edadInput = document.getElementById('edad');
const grupoEdad = document.getElementById('grupo-edad');
const btnSubmit = document.getElementById('btn-submit');
const btnCancel = document.getElementById('btn-cancel');
const clientesList = document.getElementById('clientes-list');
const formTitle = document.getElementById('form-title');
const alertBox = document.getElementById('alert-box');


const mostrarAlerta = (mensaje, tipo = 'success') => {
    alertBox.textContent = mensaje;
    alertBox.style.borderLeftColor = tipo === 'error' ? 'var(--danger)' : 'var(--primary)';
    alertBox.classList.add('show');
    setTimeout(() => {
        alertBox.classList.remove('show');
    }, 3000); 
}


const cargarClientes = async () => {
    try {
        const respuesta = await fetch('/clientes');
        const clientes = await respuesta.json();
        
        clientesList.innerHTML = ''; 
        
        if (clientes.length === 0) {
            clientesList.innerHTML = '<p style="color: var(--text-muted); text-align: center;">No hay clientes registrados.</p>';
        } else {
            
            clientes.forEach(cliente => {
                clientesList.innerHTML += `
                    <div class="cliente-item">
                        <div class="cliente-info">
                            <h3>${cliente.nombre}</h3>
                            <p>RUT: ${cliente.rut} | Edad: ${cliente.edad} años</p>
                        </div>
                        <div class="actions">
                            <!-- Botones de modificar y eliminar que llaman funciones -->
                            <button class="btn-warning" onclick="prepararEdicion('${cliente.rut}', '${cliente.nombre}')">Editar</button>
                            <button class="btn-danger" onclick="eliminarCliente('${cliente.rut}')">Eliminar</button>
                        </div>
                    </div>
                `;
            });
        }
    } catch (error) {
        mostrarAlerta('Error al cargar la base de datos', 'error');
    }
};


form.addEventListener('submit', async (e) => {
    e.preventDefault(); 

    
    const rut = rutInput.value.trim();
    const nombre = nombreInput.value.trim();
    const edad = parseInt(edadInput.value);

    if (!modoEdicion) {
        
        
        
        try {
            const respuesta = await fetch('/clientes', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ rut, nombre, edad }) 
            });
            
            const data = await respuesta.json();
            
            if (respuesta.ok) { 
                mostrarAlerta('Cliente incorporado a los registros con éxito');
                form.reset(); 
                cargarClientes(); 
            } else {
                
                mostrarAlerta(data.error, 'error');
            }
        } catch (err) {
            mostrarAlerta('No se pudo conectar al servidor', 'error');
        }
    } else {
        
        
        
        try {
            const respuesta = await fetch('/clientes/' + rutSeleccionado, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ nombre }) 
            });
            
            const data = await respuesta.json();
            
            if (respuesta.ok) {
                mostrarAlerta('El nombre fue modificado exitosamente');
                cancelarEdicion(); 
                cargarClientes(); 
            } else {
                mostrarAlerta(data.error, 'error');
            }
        } catch (err) {
            mostrarAlerta('No se pudo conectar al servidor', 'error');
        }
    }
});



async function eliminarCliente(rut) {
    
    if (confirm(`¿Estás 100% seguro de que deseas eliminar el RUT: ${rut}?`)) {
        try {
            const respuesta = await fetch('/clientes/' + rut, {
                method: 'DELETE'
            });
            
            const data = await respuesta.json();
            
            if (respuesta.ok) {
                mostrarAlerta('Cliente eliminado del sistema');
                cargarClientes(); 
            } else {
                mostrarAlerta(data.error, 'error');
            }
        } catch (err) {
            mostrarAlerta('Error interno al borrar', 'error');
        }
    }
}






function prepararEdicion(rut, nombre) {
    modoEdicion = true;
    rutSeleccionado = rut; 
    
    
    formTitle.textContent = "Modificar Nombre de Cliente";
    btnSubmit.textContent = "Guardar Cambios";
    btnCancel.style.display = 'block'; 
    
    
    rutInput.value = rut;
    rutInput.disabled = true; 
    
    nombreInput.value = nombre;
    
    
    grupoEdad.style.display = 'none'; 
    edadInput.removeAttribute('required'); 
}


function cancelarEdicion() {
    modoEdicion = false;
    rutSeleccionado = '';
    
    formTitle.textContent = "Agregar Nuevo Cliente";
    btnSubmit.textContent = "Crear Cliente";
    btnCancel.style.display = 'none'; 
    
    form.reset(); 

    rutInput.disabled = false; 
    
    grupoEdad.style.display = 'block'; 
    edadInput.setAttribute('required', 'true');
}


btnCancel.addEventListener('click', cancelarEdicion);


cargarClientes();
