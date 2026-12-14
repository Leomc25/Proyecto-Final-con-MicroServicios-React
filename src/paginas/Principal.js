import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    LogOut,
    Users,
    UserX,
    Eye,
    ClipboardCheck,
    UserCircle,
    Layers,
    Wind,
    Leaf,
    Database
} from 'lucide-react';
import api from '../servicios/api';

function Principal() {
    const navigate = useNavigate();
    const [nombreUsuario, setNombreUsuario] = useState('');
    const [esAdmin, setEsAdmin] = useState(false);

    useEffect(() => {
        // Recuperamos los datos del localStorage que guardamos en el Login
        const usuario = localStorage.getItem('usuario_nombre');
        const token = localStorage.getItem('jwt_token');
        const rol = localStorage.getItem('usuario_rol');

        if (!usuario || !token) {
            // Si no hay sesión ni JWT válido, limpiamos y mandamos al login
            localStorage.clear();
            navigate('/');
        } else {
            setNombreUsuario(usuario);
            // Verificamos por rol ADMIN (o nombre 'admin') para mostrar las 4 cards
            setEsAdmin(
                (rol && rol.toUpperCase() === 'ADMIN') ||
                usuario.toLowerCase() === 'admin'
            );
        }
    }, [navigate]);

    const handleLogout = () => {
        localStorage.clear();
        navigate('/');
    };

    const cargarTareas = async () => {
        const res = await api.get('/tareas-rest'); // endpoint de tareas
        setTareas(res.data._embedded.tareas); // Actualiza el estado
    };

    const eliminarTarea = async (id) => {
        if (window.confirm("¿Seguro que deseas eliminar?")) {
            try {
                // 1. Borramos en el servidor
                await api.delete(`/tareas-rest/${id}`);

                // Refrescamos la lista para que desaparezca de la tabla
                cargarTareas();

                alert("Tarea eliminada y auditada correctamente");
            } catch (error) {
                console.error("Error al eliminar", error);
            }
        }
    };

    const guardarTarea = async (e) => {
        e.preventDefault();
        try {
            // 1. Guardamos la nueva tarea
            await api.post('/tareas-rest', nuevaTarea);

            // 2. Limpiamos el formulario
            setNuevaTarea({ titulo: '', descripcion: '' });

            // 3. Refrescamos la lista para que aparezca la nueva
            cargarTareas();
        } catch (error) {
            console.error("Error al guardar", error);
        }
    };

    return (
        <div className="relative min-h-screen flex flex-col overflow-hidden bg-[#070b14] text-slate-100">
            {/* Resplandores ambientales coherentes con el Login */}
            <div className="pointer-events-none absolute -top-32 -left-32 h-96 w-96 rounded-full bg-cyan-500/15 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-indigo-600/20 blur-3xl" />

            {/* Header / Barra de Navegación Glassmorphic */}
            <header className="relative z-10 bg-slate-900/65 backdrop-blur-xl border-b border-white/10 py-3.5 mb-10">
                <div className="max-w-6xl mx-auto px-4 flex justify-between items-center">
                    <h4 className="text-lg sm:text-xl font-bold tracking-tight bg-gradient-to-r from-cyan-300 to-indigo-400 bg-clip-text text-transparent m-0">
                        Panel Principal
                    </h4>
                    <button
                        type="button"
                        onClick={handleLogout}
                        className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-sm font-medium text-rose-300 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-400/25 transition cursor-pointer"
                    >
                        <LogOut className="w-4 h-4" />
                        Cerrar Sesión
                    </button>
                </div>
            </header>

            {/* Contenido principal */}
            <main className="relative z-10 flex-grow max-w-6xl w-full mx-auto px-4">
                <div className="text-center mb-10">
                    <h2 className="text-2xl sm:text-3xl font-light text-slate-200">
                        Bienvenido,{' '}
                        <span className="font-bold text-white">{nombreUsuario}</span>
                    </h2>
                    <p className="text-sm text-slate-400 mt-1.5">
                        Selecciona una opción para comenzar a trabajar.
                    </p>
                </div>

                {/* Grid de tarjetas: botones alineados en la base con flex-col + mt-auto */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 justify-center">
                    {/* LÓGICA DE ROLES: Solo se muestra si es admin */}
                    {esAdmin && (
                        <>
                            {/* Card 1: Gestión de Usuarios */}
                            <div className="group flex flex-col justify-between h-full rounded-2xl bg-slate-900/70 backdrop-blur-xl border border-white/10 hover:border-cyan-400/45 p-6 text-center shadow-lg hover:shadow-cyan-950/40 transition-all duration-300 hover:-translate-y-1.5">
                                <div className="flex flex-col items-center">
                                    <div className="h-16 w-16 rounded-2xl bg-cyan-500/10 border border-cyan-400/25 flex items-center justify-center text-cyan-300 mb-5 group-hover:scale-105 transition-transform duration-300">
                                        <Users className="w-8 h-8" />
                                    </div>
                                    <h5 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
                                        Gestión de Usuarios
                                    </h5>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => navigate('/usuarios')}
                                    className="mt-auto w-full py-2.5 px-4 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-cyan-500/80 to-indigo-600/80 hover:from-cyan-400/90 hover:to-indigo-500/90 border border-white/15 transition cursor-pointer"
                                >
                                    Entrar
                                </button>
                            </div>

                            {/* Card 2: Usuarios Eliminados */}
                            <div className="group flex flex-col justify-between h-full rounded-2xl bg-slate-900/70 backdrop-blur-xl border border-white/10 hover:border-rose-400/45 p-6 text-center shadow-lg hover:shadow-rose-950/40 transition-all duration-300 hover:-translate-y-1.5">
                                <div className="flex flex-col items-center">
                                    <div className="h-16 w-16 rounded-2xl bg-rose-500/10 border border-rose-400/25 flex items-center justify-center text-rose-400 mb-5 group-hover:scale-105 transition-transform duration-300">
                                        <UserX className="w-8 h-8" />
                                    </div>
                                    <h5 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
                                        Usuarios Eliminados
                                    </h5>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => navigate('/eliminados')}
                                    className="mt-auto w-full py-2.5 px-4 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-rose-600/85 to-pink-600/85 hover:from-rose-500/95 hover:to-pink-500/95 border border-white/15 transition cursor-pointer"
                                >
                                    Revisar
                                </button>
                            </div>

                            {/* Card 3: Auditoría */}
                            <div className="group flex flex-col justify-between h-full rounded-2xl bg-slate-900/70 backdrop-blur-xl border border-white/10 hover:border-sky-400/45 p-6 text-center shadow-lg hover:shadow-sky-950/40 transition-all duration-300 hover:-translate-y-1.5">
                                <div className="flex flex-col items-center">
                                    <div className="h-16 w-16 rounded-2xl bg-sky-500/10 border border-sky-400/25 flex items-center justify-center text-sky-300 mb-5 group-hover:scale-105 transition-transform duration-300">
                                        <Eye className="w-8 h-8" />
                                    </div>
                                    <h5 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
                                        Auditoría
                                    </h5>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => navigate('/auditoria')}
                                    className="mt-auto w-full py-2.5 px-4 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-sky-500/85 to-cyan-600/85 hover:from-sky-400/95 hover:to-cyan-500/95 border border-white/15 transition cursor-pointer"
                                >
                                    Ver Logs
                                </button>
                            </div>
                        </>
                    )}

                    {/* Card 4: Tareas (Visible para todos) */}
                    <div className="group flex flex-col justify-between h-full rounded-2xl bg-slate-900/70 backdrop-blur-xl border border-white/10 border-l-4 border-l-emerald-400/70 hover:border-emerald-400/50 p-6 text-center shadow-lg hover:shadow-emerald-950/40 transition-all duration-300 hover:-translate-y-1.5">
                        <div className="flex flex-col items-center">
                            <div className="h-16 w-16 rounded-2xl bg-emerald-500/10 border border-emerald-400/25 flex items-center justify-center text-emerald-400 mb-5 group-hover:scale-105 transition-transform duration-300">
                                <ClipboardCheck className="w-8 h-8" />
                            </div>
                            <h5 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
                                Tareas
                            </h5>
                        </div>
                        <button
                            type="button"
                            onClick={() => navigate('/tasks')}
                            className="mt-auto w-full py-2.5 px-4 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-emerald-600/85 to-teal-600/85 hover:from-emerald-500/95 hover:to-teal-500/95 border border-white/15 transition cursor-pointer"
                        >
                            Mis Tareas
                        </button>
                    </div>
                </div>
            </main>

            {/* FOOTER */}
            <footer className="relative z-10 mt-14 py-6 bg-slate-950/75 backdrop-blur-xl border-t border-white/10">
                <div className="max-w-6xl mx-auto px-4 text-center">
                    <h6 className="text-xs font-bold uppercase tracking-widest text-slate-300 mb-2">
                        Sistema de Gestión de Tareas
                    </h6>

                    <p className="text-xs text-slate-400 mb-3 inline-flex items-center justify-center gap-1.5">
                        <UserCircle className="w-4 h-4 text-cyan-400" />
                        <span>Sesión:</span>
                        <span className="font-semibold text-cyan-300">
                            {nombreUsuario || 'Invitado'}
                        </span>
                    </p>

                    <div className="flex flex-wrap justify-center items-center gap-4 my-2">
                        <span className="inline-flex items-center gap-1.5 text-xs text-slate-300 px-2.5 py-1 rounded-lg bg-white/5 border border-white/10">
                            <Layers className="w-3.5 h-3.5 text-cyan-400" /> React
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-xs text-slate-300 px-2.5 py-1 rounded-lg bg-white/5 border border-white/10">
                            <Wind className="w-3.5 h-3.5 text-sky-400" /> Tailwind CSS
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-xs text-slate-300 px-2.5 py-1 rounded-lg bg-white/5 border border-white/10">
                            <Leaf className="w-3.5 h-3.5 text-emerald-400" /> Spring Boot
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-xs text-slate-300 px-2.5 py-1 rounded-lg bg-white/5 border border-white/10">
                            <Database className="w-3.5 h-3.5 text-indigo-400" /> MySQL
                        </span>
                    </div>

                    <p className="text-xs text-slate-500 mt-3 mb-0">
                        © 2026 Sistema de Gestión de Tareas — Proyecto Full Stack
                    </p>
                </div>
            </footer>
        </div>
    );
}

export default Principal;