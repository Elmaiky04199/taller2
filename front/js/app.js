document.addEventListener('DOMContentLoaded', function() {
    // Navegación
    const sections = document.querySelectorAll('.section');
    const navLinks = document.querySelectorAll('nav a');
    
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href').substring(1);
            
            // Ocultar todas las secciones
            sections.forEach(section => {
                section.classList.add('hidden');
            });
            
            // Mostrar la sección objetivo
            document.getElementById(targetId).classList.remove('hidden');
            
            // Cargar datos si es necesario
            if (targetId === 'areas') {
                cargarAreas();
            } else if (targetId === 'oficinas') {
                cargarOficinas();
                cargarAreasParaSelect('oficinaArea');
            } else if (targetId === 'empleados') {
                cargarEmpleados();
                cargarAreasParaSelect('empleadoArea');
                cargarOficinasParaSelect();
            } else if (targetId === 'reportes') {
                cargarReporte();
            }
        });
    });
    
    // Mostrar la sección de inicio por defecto
    document.getElementById('inicio').classList.remove('hidden');
    
    // Gestión de Áreas
    const areaForm = document.getElementById('areaForm');
    const areaFormContainer = document.getElementById('areaFormContainer');
    const btnNuevaArea = document.getElementById('btnNuevaArea');
    const cancelAreaForm = document.getElementById('cancelAreaForm');
    
    btnNuevaArea.addEventListener('click', function() {
        document.getElementById('formAreaTitle').textContent = 'Nueva Área';
        document.getElementById('areaId').value = '';
        areaForm.reset();
        areaFormContainer.classList.remove('hidden');
    });
    
    cancelAreaForm.addEventListener('click', function() {
        areaFormContainer.classList.add('hidden');
    });
    
    areaForm.addEventListener('submit', function(e) {
        e.preventDefault();
        guardarArea();
    });
    
    // Gestión de Oficinas
    const oficinaForm = document.getElementById('oficinaForm');
    const oficinaFormContainer = document.getElementById('oficinaFormContainer');
    const btnNuevaOficina = document.getElementById('btnNuevaOficina');
    const cancelOficinaForm = document.getElementById('cancelOficinaForm');
    
    btnNuevaOficina.addEventListener('click', function() {
        document.getElementById('formOficinaTitle').textContent = 'Nueva Oficina';
        document.getElementById('oficinaCodigoOriginal').value = '';
        oficinaForm.reset();
        cargarAreasParaSelect('oficinaArea');
        oficinaFormContainer.classList.remove('hidden');
    });
    
    cancelOficinaForm.addEventListener('click', function() {
        oficinaFormContainer.classList.add('hidden');
    });
    
    oficinaForm.addEventListener('submit', function(e) {
        e.preventDefault();
        guardarOficina();
    });
    
    // Gestión de Empleados
    const empleadoForm = document.getElementById('empleadoForm');
    const empleadoFormContainer = document.getElementById('empleadoFormContainer');
    const btnNuevoEmpleado = document.getElementById('btnNuevoEmpleado');
    const cancelEmpleadoForm = document.getElementById('cancelEmpleadoForm');
    const empleadoTipo = document.getElementById('empleadoTipo');
    
    btnNuevoEmpleado.addEventListener('click', function() {
        document.getElementById('formEmpleadoTitle').textContent = 'Nuevo Empleado';
        document.getElementById('empleadoId').value = '';
        empleadoForm.reset();
        document.getElementById('grupoTipoProfesor').style.display = 'none';
        cargarAreasParaSelect('empleadoArea');
        cargarOficinasParaSelect();
        empleadoFormContainer.classList.remove('hidden');
    });
    
    cancelEmpleadoForm.addEventListener('click', function() {
        empleadoFormContainer.classList.add('hidden');
    });
    
    empleadoTipo.addEventListener('change', function() {
        const grupoTipoProfesor = document.getElementById('grupoTipoProfesor');
        if (this.value === 'profesor') {
            grupoTipoProfesor.style.display = 'block';
        } else {
            grupoTipoProfesor.style.display = 'none';
        }
    });
    
    empleadoForm.addEventListener('submit', function(e) {
        e.preventDefault();
        guardarEmpleado();
    });
    
    // Cargar datos iniciales
    cargarAreas();
});

// Funciones para interactuar con la API
async function cargarAreas() {
    try {
        const response = await fetch('http://localhost:3000/api/areas');
        const areas = await response.json();
        
        const tbody = document.querySelector('#tablaAreas tbody');
        tbody.innerHTML = '';
        
        areas.forEach(area => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${area.id}</td>
                <td>${area.nombre}</td>
                <td>
                    <button onclick="editarArea(${area.id})">Editar</button>
                    <button onclick="eliminarArea(${area.id})">Eliminar</button>
                </td>
            `;
            tbody.appendChild(tr);
        });
    } catch (error) {
        console.error('Error al cargar áreas:', error);
    }
}

async function cargarAreasParaSelect(selectId) {
    try {
        const response = await fetch('http://localhost:3000/api/areas');
        const areas = await response.json();
        
        const select = document.getElementById(selectId);
        select.innerHTML = '<option value="">Seleccione un área</option>';
        
        areas.forEach(area => {
            select.innerHTML += `<option value="${area.id}">${area.nombre}</option>`;
        });
    } catch (error) {
        console.error('Error al cargar áreas para select:', error);
    }
}

async function cargarOficinas() {
    try {
        const response = await fetch('http://localhost:3000/api/oficinas');
        const oficinas = await response.json();
        
        const tbody = document.querySelector('#tablaOficinas tbody');
        tbody.innerHTML = '';
        
        oficinas.forEach(oficina => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${oficina.codigo}</td>
                <td>${oficina.area_nombre || 'Sin área'}</td>
                <td>
                    <button onclick="editarOficina('${oficina.codigo}')">Editar</button>
                    <button onclick="eliminarOficina('${oficina.codigo}')">Eliminar</button>
                </td>
            `;
            tbody.appendChild(tr);
        });
    } catch (error) {
        console.error('Error al cargar oficinas:', error);
    }
}

async function cargarOficinasParaSelect() {
    try {
        const response = await fetch('http://localhost:3000/api/oficinas');
        const oficinas = await response.json();
        
        const select = document.getElementById('empleadoOficina');
        select.innerHTML = '<option value="">Seleccione una oficina</option>';
        
        oficinas.forEach(oficina => {
            select.innerHTML += `<option value="${oficina.codigo}">${oficina.codigo}</option>`;
        });
    } catch (error) {
        console.error('Error al cargar oficinas para select:', error);
    }
}

async function cargarEmpleados() {
    try {
        const response = await fetch('http://localhost:3000/api/empleados');
        const empleados = await response.json();
        
        const tbody = document.querySelector('#tablaEmpleados tbody');
        tbody.innerHTML = '';
        
        empleados.forEach(empleado => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${empleado.id}</td>
                <td>${empleado.documento}</td>
                <td>${empleado.nombre}</td>
                <td>${empleado.tipo}</td>
                <td>${empleado.tipo_profesor || 'N/A'}</td>
                <td>${empleado.area_nombre || 'Sin área'}</td>
                <td>${empleado.oficina_codigo || 'Sin oficina'}</td>
                <td>
                    <button onclick="editarEmpleado(${empleado.id})">Editar</button>
                    <button onclick="eliminarEmpleado(${empleado.id})">Eliminar</button>
                </td>
            `;
            tbody.appendChild(tr);
        });
    } catch (error) {
        console.error('Error al cargar empleados:', error);
    }
}

async function cargarReporte() {
    try {
        const response = await fetch('http://localhost:3000/api/reporte/areas-empleados');
        const reporte = await response.json();
        
        const tbody = document.querySelector('#tablaReporte tbody');
        tbody.innerHTML = '';
        
        reporte.forEach(item => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${item.area || 'Sin área'}</td>
                <td>${item.cantidad_empleados}</td>
                <td>${item.empleados || 'No hay empleados'}</td>
            `;
            tbody.appendChild(tr);
        });
    } catch (error) {
        console.error('Error al cargar el reporte:', error);
    }
}

async function guardarArea() {
    const id = document.getElementById('areaId').value;
    const nombre = document.getElementById('areaNombre').value;
    
    const url = id ? `http://localhost:3000/api/areas/${id}` : 'http://localhost:3000/api/areas';
    const method = id ? 'PUT' : 'POST';
    
    try {
        const response = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ nombre })
        });
        
        if (response.ok) {
            document.getElementById('areaFormContainer').classList.add('hidden');
            cargarAreas();
        } else {
            console.error('Error al guardar el área');
        }
    } catch (error) {
        console.error('Error al guardar área:', error);
    }
}

async function editarArea(id) {
    try {
        const response = await fetch(`http://localhost:3000/api/areas/${id}`);
        const area = await response.json();
        
        document.getElementById('areaId').value = area.id;
        document.getElementById('areaNombre').value = area.nombre;
        document.getElementById('formAreaTitle').textContent = 'Editar Área';
        document.getElementById('areaFormContainer').classList.remove('hidden');
    } catch (error) {
        console.error('Error al cargar área para editar:', error);
    }
}

async function eliminarArea(id) {
    if (confirm('¿Estás seguro de que deseas eliminar esta área?')) {
        try {
            const response = await fetch(`http://localhost:3000/api/areas/${id}`, {
                method: 'DELETE'
            });
            
            if (response.ok) {
                cargarAreas();
            } else {
                console.error('Error al eliminar el área');
            }
        } catch (error) {
            console.error('Error al eliminar área:', error);
        }
    }
}

async function guardarOficina() {
    const codigoOriginal = document.getElementById('oficinaCodigoOriginal').value;
    const codigo = document.getElementById('oficinaCodigo').value;
    const area_id = document.getElementById('oficinaArea').value;
    
    const url = codigoOriginal ? `http://localhost:3000/api/oficinas/${codigoOriginal}` : 'http://localhost:3000/api/oficinas';
    const method = codigoOriginal ? 'PUT' : 'POST';
    
    try {
        const response = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ codigo, area_id })
        });
        
        if (response.ok) {
            document.getElementById('oficinaFormContainer').classList.add('hidden');
            cargarOficinas();
        } else {
            console.error('Error al guardar la oficina');
        }
    } catch (error) {
        console.error('Error al guardar oficina:', error);
    }
}

async function editarOficina(codigo) {
    try {
        const response = await fetch(`http://localhost:3000/api/oficinas/${codigo}`);
        const oficina = await response.json();
        
        document.getElementById('oficinaCodigoOriginal').value = oficina.codigo;
        document.getElementById('oficinaCodigo').value = oficina.codigo;
        document.getElementById('oficinaArea').value = oficina.area_id;
        document.getElementById('formOficinaTitle').textContent = 'Editar Oficina';
        document.getElementById('oficinaFormContainer').classList.remove('hidden');
        
        // Cargar áreas en el select
        cargarAreasParaSelect('oficinaArea');
    } catch (error) {
        console.error('Error al cargar oficina para editar:', error);
    }
}

async function eliminarOficina(codigo) {
    if (confirm('¿Estás seguro de que deseas eliminar esta oficina?')) {
        try {
            const response = await fetch(`http://localhost:3000/api/oficinas/${codigo}`, {
                method: 'DELETE'
            });
            
            if (response.ok) {
                cargarOficinas();
            } else {
                console.error('Error al eliminar la oficina');
            }
        } catch (error) {
            console.error('Error al eliminar oficina:', error);
        }
    }
}

async function guardarEmpleado() {
    const id = document.getElementById('empleadoId').value;
    const documento = document.getElementById('empleadoDocumento').value;
    const nombre = document.getElementById('empleadoNombre').value;
    const tipo = document.getElementById('empleadoTipo').value;
    const tipo_profesor = tipo === 'profesor' ? document.getElementById('empleadoTipoProfesor').value : null;
    const area_id = document.getElementById('empleadoArea').value;
    const oficina_codigo = document.getElementById('empleadoOficina').value;
    
    const url = id ? `http://localhost:3000/api/empleados/${id}` : 'http://localhost:3000/api/empleados';
    const method = id ? 'PUT' : 'POST';
    
    try {
        const response = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ documento, nombre, tipo, tipo_profesor, area_id, oficina_codigo })
        });
        
        if (response.ok) {
            document.getElementById('empleadoFormContainer').classList.add('hidden');
            cargarEmpleados();
        } else {
            console.error('Error al guardar el empleado');
        }
    } catch (error) {
        console.error('Error al guardar empleado:', error);
    }
}

async function editarEmpleado(id) {
    try {
        const response = await fetch(`http://localhost:3000/api/empleados/${id}`);
        const empleado = await response.json();
        
        document.getElementById('empleadoId').value = empleado.id;
        document.getElementById('empleadoDocumento').value = empleado.documento;
        document.getElementById('empleadoNombre').value = empleado.nombre;
        document.getElementById('empleadoTipo').value = empleado.tipo;
        
        if (empleado.tipo === 'profesor') {
            document.getElementById('grupoTipoProfesor').style.display = 'block';
            document.getElementById('empleadoTipoProfesor').value = empleado.tipo_profesor || '';
        } else {
            document.getElementById('grupoTipoProfesor').style.display = 'none';
        }
        
        document.getElementById('empleadoArea').value = empleado.area_id;
        document.getElementById('empleadoOficina').value = empleado.oficina_codigo || '';
        
        document.getElementById('formEmpleadoTitle').textContent = 'Editar Empleado';
        document.getElementById('empleadoFormContainer').classList.remove('hidden');
        
        // Cargar áreas y oficinas en los selects
        cargarAreasParaSelect('empleadoArea');
        cargarOficinasParaSelect();
    } catch (error) {
        console.error('Error al cargar empleado para editar:', error);
    }
}

async function eliminarEmpleado(id) {
    if (confirm('¿Estás seguro de que deseas eliminar este empleado?')) {
        try {
            const response = await fetch(`http://localhost:3000/api/empleados/${id}`, {
                method: 'DELETE'
            });
            
            if (response.ok) {
                cargarEmpleados();
            } else {
                console.error('Error al eliminar el empleado');
            }
        } catch (error) {
            console.error('Error al eliminar empleado:', error);
        }
    }
}