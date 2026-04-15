document.addEventListener('DOMContentLoaded', () => {
    const inventoryForm = document.getElementById('inventory-form');
    const inventoryBody = document.getElementById('inventory-body');
    const exportBtn = document.getElementById('export-btn');
    const modal = document.getElementById('delete-modal');
    const confirmDeleteBtn = document.getElementById('confirm-delete-btn');
    const cancelDeleteBtn = document.getElementById('cancel-delete-btn');
    const themeToggle = document.getElementById('theme-toggle');
    const menuToggle = document.getElementById('menu-toggle');
    const appContainer = document.querySelector('.app-container');

    let inventory = [];
    let idToDelete = null;

    // URL del Backend (Asegúrate de que coincide con el puerto de server.js)
    const API_URL = '/api/inventory';
    // --- Lógica de Datos (CONECTADA AL BACKEND) ---
    
    // 1. Cargar datos desde el servidor
    const loadInventory = async () => {
        try {
            const response = await fetch(API_URL);
            if (!response.ok) throw new Error('Error al cargar datos');
            inventory = await response.json();
            renderTable();
        } catch (error) {
            console.error("Error:", error);
            alert("No se pudo conectar con el servidor.");
        }
    };

    // --- Renderizado y UI ---
    const renderTable = () => {
        inventoryBody.innerHTML = '';
        if (inventory.length === 0) {
            inventoryBody.innerHTML = `<tr><td colspan="8" style="text-align:center; color:var(--text-secondary); padding: 2rem;">No hay equipos registrados.</td></tr>`;
            return;
        }

        inventory.forEach((item, index) => {
            const row = document.createElement('tr');
            // Nota: item.id viene ahora de la base de datos
            row.innerHTML = `
                <td data-label="N°">${index + 1}</td>
                <td data-label="Puesto">${item.puesto}</td>
                <td data-label="Equipo">${item.equipo}</td>
                <td data-label="N° Bien">${item.bien}</td>
                <td data-label="Modelo">${item.modelo}</td>
                <td data-label="Marca">${item.marca}</td>
                <td data-label="Responsable">${item.responsable}</td>
                <td data-label="Acciones">
                    <button class="delete-btn" data-id="${item.id}" aria-label="Eliminar registro">
                        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                    </button>
                </td>
            `;
            inventoryBody.appendChild(row);
        });

        


    const openModal = (id) => {
        idToDelete = id;
        modal.classList.add('visible');
    };

    const closeModal = () => {
        idToDelete = null;
        modal.classList.remove('visible');
    };

    // --- Manejadores de Eventos ---

    // 2. Añadir equipo (ENVIAR AL BACKEND)
    inventoryForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const newItem = {
            puesto: document.getElementById('puesto').value,
            equipo: document.getElementById('equipo').value,
            bien: document.getElementById('bien').value,
            modelo: document.getElementById('modelo').value,
            serial: document.getElementById('serial').value,
            marca: document.getElementById('marca').value,
            ip: document.getElementById('ip').value,
            mac: document.getElementById('mac').value,
            disco: document.getElementById('disco').value,
            ram: document.getElementById('ram').value,
            responsable: document.getElementById('responsable').value,
        };

        try {
            const response = await fetch(API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newItem)
            });

            if (response.ok) {
                inventoryForm.reset();
                document.getElementById('puesto').focus();
                loadInventory(); // Recargar la tabla con los datos nuevos de la BD
            } else {
                alert("Error al guardar en la base de datos");
            }
        } catch (error) {
            console.error("Error:", error);
        }
    });

    inventoryBody.addEventListener('click', (e) => {
        const deleteButton = e.target.closest('.delete-btn');
        if (deleteButton) {
            openModal(Number(deleteButton.dataset.id));
        }
    });

    // 3. Eliminar equipo (BORRAR EN EL BACKEND)
    confirmDeleteBtn.addEventListener('click', async () => {
        if (!idToDelete) return;

        try {
            const response = await fetch(`${API_URL}/${idToDelete}`, {
                method: 'DELETE'
            });

            if (response.ok) {
                loadInventory(); // Recargar datos actualizados
                closeModal();
            } else {
                alert("Error al eliminar");
            }
        } catch (error) {
            console.error("Error:", error);
        }
    });
    
    cancelDeleteBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => e.target === modal && closeModal());

    // Exportar CSV (Usa los datos en memoria que ya trajimos de la BD)
    exportBtn.addEventListener('click', () => {
        if (inventory.length === 0) return alert('No hay datos para exportar.');
        const headers = ['ID', 'Puesto', 'Equipo', 'Bien', 'Modelo', 'Serial', 'Marca', 'IP', 'MAC', 'Disco', 'RAM', 'Responsable'];
        const csvContent = [
            headers.join(','),
            ...inventory.map(item => [
                item.id, item.puesto, item.equipo, item.bien, item.modelo, item.serial, item.marca, item.ip, item.mac, item.disco, item.ram, item.responsable
            ].map(val => `"${val || ''}"`).join(',')) // Manejo de nulos
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `inventario_${new Date().toISOString().slice(0,10)}.csv`;
        link.click();
    });

    // --- UI y Tema ---
    const applyTheme = (theme) => {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);
        themeToggle.checked = theme === 'dark';
    };

    themeToggle.addEventListener('change', () => {
        applyTheme(themeToggle.checked ? 'dark' : 'light');
    });

    menuToggle.addEventListener('click', () => {
        appContainer.classList.toggle('sidebar-open');
    });

    // --- Inicialización ---
    loadInventory(); // <-- AQUI LLAMAMOS A LA BASE DE DATOS AL INICIAR
    const savedTheme = localStorage.getItem('theme') || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    applyTheme(savedTheme);
});