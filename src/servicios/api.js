import axios from 'axios';

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || '/api',
  headers: {
    'Content-Type': 'application/json'
  }
});

// Interceptor de Petición: Adjunta el JWT y el usuario logueado hacia Spring Boot
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('jwt_token');
    if (token && token !== 'null' && token !== 'undefined') {
      config.headers['Authorization'] = `Bearer ${token.trim()}`;
    }

    const usuarioLogueado =
      localStorage.getItem('usuario_nombre') ||
      localStorage.getItem('usuario') ||
      localStorage.getItem('username');

    if (usuarioLogueado && usuarioLogueado !== 'null' && usuarioLogueado !== 'undefined') {
      config.headers['X-Usuario-Logueado'] = usuarioLogueado.trim();
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Interceptor de Respuesta: Manejo centralizado de 401 y 403 sin romper el Login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      const status = error.response.status;
      const esRutaLogin = error.config?.url?.includes('/auth-rest/loginAccion');

      if (!esRutaLogin) {
        if (status === 401) {
          localStorage.removeItem('jwt_token');
          localStorage.removeItem('usuario_nombre');
          localStorage.removeItem('usuario_rol');
          localStorage.removeItem('usuario_id');
          window.location.href = '/';
        } else if (status === 403) {
          // Si no tiene token guardado, mandarlo al login; si es USER entrando a ruta ADMIN, al panel principal
          const tieneToken = !!localStorage.getItem('jwt_token');
          window.location.href = tieneToken ? '/principal' : '/';
        }
      }
    }
    return Promise.reject(error);
  }
);

export default api;