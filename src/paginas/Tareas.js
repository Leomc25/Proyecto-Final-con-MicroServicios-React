import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../servicios/api';
import {
    Pencil,
    Trash2,
    AlertCircle,
    ClipboardX,
    ArrowLeft,
    PlusCircle,
    CheckCircle2,
    UserCheck,
    ListTodo,
    Layers,
    ChevronLeft,
    ChevronRight,
    ChevronsLeft,
    ChevronsRight
} from 'lucide-react';
import './Tareas.css';

function Tareas() {
    const navigate = useNavigate();
    const [tareasTodas, setTareasTodas] = useState([]);
    const [nombreUsuario, setNombreUsuario] = useState('');
    const [filtroEstado, setFiltroEstado] = useState('TODAS');

    // --- ESTADOS PARA PAGINACIÓN ---
    const [paginaActual, setPaginaActual] = useState(0);
    const TAMANO_PAGINA = 5;

    // Estado para el formulario (Registro/Edición)
    const [formData, setFormData] = useState({ idTarea: '', titulo: '', estado: 'Pendiente' });
    const [editando, setEditando] = useState(false);

    // 1. CARGAR TAREAS DESDE TASKCONTROLLER (/api/tareas/usuario/{id}) -> SÍ AUDITA EN AOP
    const cargarTareas = useCallback(async (nroPagina = 0) => {
        const idU = localStorage.getItem('usuario_id');
        if (!idU) return;

        try {
            const response = await api.get(`/tareas/usuario/${idU}`);
            const dataEmbedded = response.data?._embedded;
            const listaRaw = dataEmbedded?.taskEntityList || dataEmbedded?.taskEntities || [];

            const listaConId = listaRaw
                .map(t => ({
                    ...t,
                    idTarea: t.idTarea || (t._links?.self?.href ? t._links.self.href.split('/').pop() : '')
                }))
                .sort((a, b) => Number(b.idTarea) - Number(a.idTarea));

            setTareasTodas(listaConId);
            const totalPaginas = Math.ceil(listaConId.length / TAMANO_PAGINA);
            if (nroPagina >= totalPaginas && totalPaginas > 0) {
                setPaginaActual(totalPaginas - 1);
            } else {
                setPaginaActual(nroPagina);
            }
        } catch (error) {
            console.error("Error al cargar tareas:", error);
            setTareasTodas([]);
            setPaginaActual(0);
        }
    }, []);

    useEffect(() => {
        const user = localStorage.getItem('usuario_nombre') || localStorage.getItem('usuario');
        const idU = localStorage.getItem('usuario_id');
        if (!idU) {
            navigate('/');
            return;
        }
        setNombreUsuario(user || 'admin');
        cargarTareas(0);
    }, [navigate, cargarTareas]);

    // 2. CREAR Y ACTUALIZAR POR TASKCONTROLLER (/api/tareas) -> SÍ AUDITA EN AOP
    const handleSubmit = async (e) => {
        e.preventDefault();
        const idUsuario = localStorage.getItem('usuario_id');

        try {
            if (editando) {
                await api.put(`/tareas/${formData.idTarea}`, {
                    idTarea: parseInt(formData.idTarea, 10),
                    titulo: formData.titulo,
                    estado: formData.estado,
                    usuario: { idUsuario: parseInt(idUsuario, 10) }
                });
            } else {
                await api.post('/tareas', {
                    titulo: formData.titulo,
                    estado: formData.estado,
                    usuario: { idUsuario: parseInt(idUsuario, 10) }
                });
            }

            setFormData({ idTarea: '', titulo: '', estado: 'Pendiente' });
            setEditando(false);
            await cargarTareas(paginaActual);
            alert("¡Procesado con éxito!");
        } catch (error) {
            console.error("Error:", error);
            alert("Error al procesar la tarea.");
        }
    };

    // 3. ELIMINAR POR TASKCONTROLLER (/api/tareas/{id}) -> SÍ AUDITA EN AOP
    const handleEliminar = async (id) => {
        if (window.confirm("¿Deseas eliminar esta tarea?")) {
            try {
                await api.delete(`/tareas/${id}`);
                await cargarTareas(paginaActual);
                alert("Eliminado correctamente");
            } catch (error) {
                console.error("Error al eliminar:", error);
            }
        }
    };

    const prepararEdicion = (tarea) => {
        setEditando(true);
        setFormData({
            idTarea: tarea.idTarea,
            titulo: tarea.titulo,
            estado: tarea.estado
        });
    };

    const tareasFiltradas = filtroEstado === 'TODAS'
        ? tareasTodas
        : tareasTodas.filter(t => t.estado === filtroEstado);

    const totalElements = tareasFiltradas.length;
    const totalPages = Math.ceil(totalElements / TAMANO_PAGINA);
    const tareas = tareasFiltradas.slice(
        paginaActual * TAMANO_PAGINA,
        (paginaActual + 1) * TAMANO_PAGINA
    );

    const cambiarFiltro = (nuevoFiltro) => {
        setFiltroEstado(nuevoFiltro);
        setPaginaActual(0);
    };

    const getBadgeClasses = (estado) => {
        switch (estado) {
            case 'Completada':
                return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30';
            case 'Abierto':
                return 'bg-sky-500/15 text-sky-300 border-sky-500/30';
            case 'En Proceso':
                return 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30';
            case 'Escalado por tiempo':
                return 'bg-rose-500/20 text-rose-300 border-rose-500/40';
            case 'Cancelado':
                return 'bg-slate-500/15 text-slate-400 border-slate-500/30';
            default:
                return 'bg-amber-500/15 text-amber-300 border-amber-500/30';
        }
    };

    return (
        <div className="min-h-screen bg-[#090d16] text-slate-100 flex flex-col justify-between bg-[radial-gradient(circle_at_12%_18%,rgba(16,185,129,0.08),transparent_35%),radial-gradient(circle_at_88%_82%,rgba(79,70,229,0.10),transparent_40%)]">
            <div>
                {/* Topbar */}
                <nav className="bg-[#0d1321]/85 backdrop-blur-md border-b border-white/10 py-3.5 mb-8">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 flex justify-between items-center">
                        <div className="flex items-center gap-2 text-sm sm:text-base">
                            <button
                                type="button"
                                onClick={() => navigate('/principal')}
                                className="text-blue-400 hover:underline font-semibold bg-transparent border-0 p-0 cursor-pointer"
                            >
                                Panel Principal
                            </button>
                            <span className="text-slate-600">/</span>
                            <span className="text-slate-100 font-semibold">Gestión de Tareas</span>
                        </div>

                        <div className="flex items-center gap-3">
                            <div className="hidden sm:flex items-center gap-2 bg-white/5 border border-white/10 px-3 py-1.5 rounded-full text-xs text-slate-300">
                                <UserCheck size={14} className="text-sky-400" />
                                <span>Sesión: <strong className="text-white">{nombreUsuario || 'admin'}</strong></span>
                            </div>
                            <button
                                type="button"
                                onClick={() => navigate('/principal')}
                                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium border border-rose-500/40 text-rose-300 hover:bg-rose-500/15 hover:text-white transition cursor-pointer"
                            >
                                <ArrowLeft size={15} />
                                Volver al Panel
                            </button>
                        </div>
                    </div>
                </nav>

                {/* Contenido Principal */}
                <main className="max-w-7xl mx-auto px-4 sm:px-6">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                        {/* Formulario Izquierdo (4 columnas) */}
                        <div className="lg:col-span-4 bg-[#0e1525] border border-white/10 rounded-2xl shadow-2xl overflow-hidden">
                            <div className="px-5 py-4 border-b border-white/10 bg-white/[0.02] flex items-center gap-2.5">
                                {editando ? (
                                    <CheckCircle2 size={18} className="text-sky-400" />
                                ) : (
                                    <PlusCircle size={18} className="text-emerald-400" />
                                )}
                                <h2 className="text-base font-semibold text-white m-0">
                                    {editando ? 'Actualizar Tarea' : 'Registrar Tarea'}
                                </h2>
                            </div>

                            <form onSubmit={handleSubmit} className="p-5 space-y-4">
                                <div>
                                    <label className="block text-xs font-medium text-slate-400 mb-1.5">
                                        Título de la tarea
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.titulo}
                                        onChange={(e) => setFormData({ ...formData, titulo: e.target.value })}
                                        placeholder="Ej: Revisar servidores"
                                        required
                                        className="w-full bg-[#090d16] border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-medium text-slate-400 mb-1.5">
                                        Estado
                                    </label>
                                    <select
                                        value={formData.estado}
                                        onChange={(e) => setFormData({ ...formData, estado: e.target.value })}
                                        className="w-full bg-[#090d16] border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition"
                                    >
                                        <option value="Pendiente">Pendiente</option>
                                        <option value="En Proceso">En Proceso</option>
                                        <option value="Completada">Completada</option>
                                        <option value="Abierto">Abierto</option>
                                        <option value="Escalado por tiempo">Escalado por tiempo</option>
                                        <option value="Cancelado">Cancelado</option>
                                    </select>
                                </div>

                                <button
                                    type="submit"
                                    className={`w-full py-2.5 px-4 rounded-xl text-sm font-semibold text-white shadow-lg transition cursor-pointer border-0 ${
                                        editando
                                            ? 'bg-gradient-to-r from-sky-600 to-indigo-600 hover:opacity-90'
                                            : 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:opacity-90'
                                    }`}
                                >
                                    {editando ? 'Actualizar Tarea' : '+ Guardar Tarea'}
                                </button>

                                {editando && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setEditando(false);
                                            setFormData({ idTarea: '', titulo: '', estado: 'Pendiente' });
                                        }}
                                        className="w-full text-center text-xs text-slate-400 hover:text-slate-200 bg-transparent border-0 pt-1 cursor-pointer"
                                    >
                                        Cancelar Edición
                                    </button>
                                )}
                            </form>
                        </div>

                        {/* Tabla Derecha (8 columnas) */}
                        <div className="lg:col-span-8 bg-[#0e1525] border border-white/10 rounded-2xl shadow-2xl overflow-hidden">
                            <div className="px-5 py-4 border-b border-white/10 bg-white/[0.02] flex flex-wrap justify-between items-center gap-2">
                                <div className="flex items-center gap-2.5">
                                    <ListTodo size={18} className="text-sky-400" />
                                    <h2 className="text-base font-semibold text-white m-0">Listado de Tareas</h2>
                                </div>
                                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-sky-500/15 text-sky-300 border border-sky-500/30">
                                    {totalElements} registros
                                </span>
                            </div>

                            {/* Filtros rápidos */}
                            <div className="px-5 py-2.5 bg-[#090d16]/50 border-b border-white/5 flex flex-wrap gap-2">
                                {['TODAS', 'Pendiente', 'En Proceso', 'Abierto', 'Completada'].map((est) => (
                                    <button
                                        key={est}
                                        type="button"
                                        onClick={() => cambiarFiltro(est)}
                                        className={`px-3 py-1 rounded-full text-xs transition cursor-pointer border ${
                                            filtroEstado === est
                                                ? 'bg-emerald-500/15 border-emerald-500 text-emerald-300 font-semibold'
                                                : 'bg-transparent border-white/10 text-slate-400 hover:border-white/25 hover:text-slate-200'
                                        }`}
                                    >
                                        {est === 'TODAS' ? `Todas (${tareasTodas.length})` : est}
                                    </button>
                                ))}
                            </div>

                            {/* Tabla */}
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="bg-[#090d16]/60 border-b border-white/10 text-[11px] uppercase tracking-wider text-slate-500">
                                            <th className="py-3.5 pl-5 pr-3">ID</th>
                                            <th className="py-3.5 px-3">Título</th>
                                            <th className="py-3.5 px-3">Estado</th>
                                            <th className="py-3.5 pl-3 pr-5 text-center">Acciones</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/5 text-sm">
                                        {tareas.length > 0 ? (
                                            tareas.map((t) => (
                                                <tr key={t.idTarea} className="hover:bg-white/[0.03] transition">
                                                    <td className="py-3.5 pl-5 pr-3 font-semibold text-slate-500">
                                                        #{t.idTarea}
                                                    </td>
                                                    <td className="py-3.5 px-3 font-medium text-slate-100">
                                                        {t.titulo}
                                                    </td>
                                                    <td className="py-3.5 px-3">
                                                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${getBadgeClasses(t.estado)}`}>
                                                            {t.estado === 'Escalado por tiempo' ? (
                                                                <AlertCircle size={13} />
                                                            ) : (
                                                                <span className="w-1.5 h-1.5 rounded-full bg-current" />
                                                            )}
                                                            {t.estado}
                                                        </span>
                                                    </td>
                                                    <td className="py-3.5 pl-3 pr-5">
                                                        <div className="flex justify-center gap-2">
                                                            <button
                                                                type="button"
                                                                title="Editar tarea"
                                                                onClick={() => prepararEdicion(t)}
                                                                className="p-2 rounded-lg bg-sky-500/10 border border-sky-500/30 text-sky-400 hover:bg-sky-500/20 transition cursor-pointer"
                                                            >
                                                                <Pencil size={15} />
                                                            </button>
                                                            <button
                                                                type="button"
                                                                title="Eliminar tarea"
                                                                onClick={() => handleEliminar(t.idTarea)}
                                                                className="btn-vibrar p-2 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400 hover:bg-rose-500/20 transition cursor-pointer"
                                                            >
                                                                <Trash2 size={15} />
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="4" className="py-12 text-center text-slate-500">
                                                    <ClipboardX size={40} className="mx-auto mb-2 opacity-50" />
                                                    <p className="m-0 text-sm">No hay tareas registradas en esta vista.</p>
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            {/* Paginación */}
                            <div className="px-5 py-3.5 bg-[#090d16]/50 border-t border-white/10 flex flex-wrap justify-between items-center gap-3">
                                <span className="text-xs text-slate-400">
                                    Página {totalPages === 0 ? 0 : paginaActual + 1} de {totalPages}
                                </span>

                                <div className="flex items-center gap-1">
                                    <button
                                        type="button"
                                        onClick={() => setPaginaActual(0)}
                                        disabled={paginaActual === 0}
                                        className="p-1.5 rounded-lg bg-[#0e1525] border border-white/10 text-slate-300 disabled:opacity-35 hover:border-white/25 cursor-pointer"
                                    >
                                        <ChevronsLeft size={15} />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setPaginaActual(paginaActual - 1)}
                                        disabled={paginaActual === 0}
                                        className="p-1.5 rounded-lg bg-[#0e1525] border border-white/10 text-slate-300 disabled:opacity-35 hover:border-white/25 cursor-pointer"
                                    >
                                        <ChevronLeft size={15} />
                                    </button>

                                    {Array.from({ length: totalPages }, (_, number) => (
                                        <button
                                            key={number}
                                            type="button"
                                            onClick={() => setPaginaActual(number)}
                                            className={`px-3 py-1 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                                                number === paginaActual
                                                    ? 'bg-gradient-to-r from-emerald-600 to-teal-600 border-emerald-500 text-white'
                                                    : 'bg-[#0e1525] border-white/10 text-slate-300 hover:border-white/25'
                                            }`}
                                        >
                                            {number + 1}
                                        </button>
                                    ))}

                                    <button
                                        type="button"
                                        onClick={() => setPaginaActual(paginaActual + 1)}
                                        disabled={paginaActual === totalPages - 1 || totalPages === 0}
                                        className="p-1.5 rounded-lg bg-[#0e1525] border border-white/10 text-slate-300 disabled:opacity-35 hover:border-white/25 cursor-pointer"
                                    >
                                        <ChevronRight size={15} />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setPaginaActual(totalPages - 1)}
                                        disabled={paginaActual === totalPages - 1 || totalPages === 0}
                                        className="p-1.5 rounded-lg bg-[#0e1525] border border-white/10 text-slate-300 disabled:opacity-35 hover:border-white/25 cursor-pointer"
                                    >
                                        <ChevronsRight size={15} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </main>
            </div>

            {/* Footer independiente unificado */}
            <footer className="mt-12 border-t border-white/10 bg-[#090d16]/80 py-6 text-center px-4">
                <p className="text-xs font-bold tracking-widest text-slate-200 mb-1.5">
                    SISTEMA DE GESTIÓN DE TAREAS
                </p>
                <p className="text-xs text-slate-400 mb-3">
                    Sesión: <span className="text-sky-400 font-semibold">{nombreUsuario || 'admin'}</span>
                </p>
                <div className="flex justify-center flex-wrap gap-2 mb-3">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] text-slate-300 bg-white/[0.03] border border-white/10">
                        <Layers size={12} className="text-sky-400" /> React
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] text-slate-300 bg-white/[0.03] border border-white/10">
                        Tailwind CSS
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] text-slate-300 bg-white/[0.03] border border-white/10">
                        Spring Boot
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] text-slate-300 bg-white/[0.03] border border-white/10">
                        MySQL
                    </span>
                </div>
                <p className="text-[11px] text-slate-500 m-0">
                    © 2026 Sistema de Gestión de Tareas — Proyecto Full Stack
                </p>
            </footer>
        </div>
    );
}

export default Tareas;