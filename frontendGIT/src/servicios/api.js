import axios from 'axios';

const api = axios.create({
    baseURL : 'http://localhost:8080/api'
});
api.interceptors.request.use((config) => {
    const nombre = localStorage.getItem('usuario_nombre');
    if (nombre) {
        config.headers['X-Usuario-Logueado'] = nombre;
    }
    return config;
});
export default api;