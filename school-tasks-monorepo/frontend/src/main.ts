// Archivo principal de la aplicación
import './styles/main.css';

// Importar módulos de la aplicación
import { AuthManager } from './auth';
import { TaskManager } from './tasks';
import { SubmissionManager } from './submissions';
import { UIManager } from './ui';

// Inicializar la aplicación cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
  console.log('🚀 Iniciando School Tasks App');
  
  // Crear instancias de los gestores
  const authManager = new AuthManager();
  const taskManager = new TaskManager();
  const submissionManager = new SubmissionManager();
  const uiManager = new UIManager();

  // Verificar autenticación y redirigir si es necesario
  if (window.location.pathname.includes('dashboard.html')) {
    // Verificar si el usuario está autenticado
    if (!authManager.isAuthenticated()) {
      console.log('❌ Usuario no autenticado, redirigiendo al login');
      window.location.href = '/index.html';
      return;
    }
    
    console.log('✅ Usuario autenticado, inicializando dashboard');
    
    // Actualizar información del usuario en el navbar
    authManager.updateUserInfo();
    
    // Inicializar tabs del dashboard
    initializeDashboardTabs();
    
    // Cargar datos iniciales
    loadInitialData();
  } else if (window.location.pathname.includes('index.html') || window.location.pathname === '/') {
    // Si ya está autenticado, redirigir al dashboard
    if (authManager.isAuthenticated()) {
      console.log('✅ Usuario ya autenticado, redirigiendo al dashboard');
      window.location.href = '/dashboard.html';
      return;
    }
    
    console.log('📝 Inicializando página de login');
  } else {
    // Redirigir a login por defecto
    window.location.href = '/index.html';
  }

  // Función para cargar datos iniciales del dashboard
  async function loadInitialData() {
    try {
      console.log('📊 Cargando datos iniciales...');
      
      // Cargar tareas
      await taskManager.loadTasks();
      
      // Cargar entregas si es necesario
      await submissionManager.loadMySubmissions();
      
      // Cargar tareas para el selector de subida
      await submissionManager.loadTasksForUpload();
      
      console.log('✅ Datos iniciales cargados correctamente');
    } catch (error) {
      console.error('❌ Error al cargar datos iniciales:', error);
      uiManager.showError('Error al cargar los datos');
    }
  }

  // Función para inicializar las tabs del dashboard
  function initializeDashboardTabs() {
    console.log('🔧 Inicializando tabs del dashboard');
    
    const tabs = ['tasksTab', 'submissionsTab', 'uploadTab'];
    const contents = ['tasksContent', 'submissionsContent', 'uploadContent'];

    tabs.forEach((tabId, index) => {
      const tab = document.getElementById(tabId);
      const content = document.getElementById(contents[index]);

      if (tab && content) {
        tab.addEventListener('click', () => {
          console.log(`🔄 Cambiando a tab: ${tabId}`);
          
          // Remover clases activas de todas las tabs
          tabs.forEach(t => {
            const tabEl = document.getElementById(t);
            if (tabEl) {
              tabEl.classList.remove('tab-button-active');
              tabEl.classList.add('tab-button-inactive');
            }
          });

          // Ocultar todos los contenidos
          contents.forEach(c => {
            const contentEl = document.getElementById(c);
            if (contentEl) {
              contentEl.classList.add('hidden');
            }
          });

          // Activar tab y contenido seleccionado
          tab.classList.remove('tab-button-inactive');
          tab.classList.add('tab-button-active');
          content.classList.remove('hidden');
        });
      }
    });
  }

  // Exponer función de logout globalmente
  (window as any).logout = () => {
    authManager.logout();
  };
});
