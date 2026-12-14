import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    ShieldCheck,
    Search,
    User,
    RefreshCw,
    RotateCcw,
    ArrowLeft,
    Sun,
    Moon,
    Activity,
    ShieldAlert,
    CheckCircle2,
    Zap,
    AlertTriangle,
    ShieldX,
    LogIn,
    ListChecks,
    FolderOpen,
    Loader2,
    UserCircle,
    Layers,
    Wind,
    Leaf,
    Database
} from 'lucide-react';
import api from '../servicios/api';

const PALETA_AVATARES = ['#3b82f6', '#10b981', '#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#06b6d4'];

const Auditoria = () => {
    const navigate = useNavigate();
    const [logs, setLogs] = useState([]);
    const [busquedaOperacion, setBusquedaOperacion] = useState('');
    const [busquedaUsuario, setBusquedaUsuario] = useState('');
    const [filtroActivo, setFiltroActivo] = useState('TODOS');
    const [cargando, setCargando] = useState(false);

    // Estado de Modo Oscuro con lectura directa de localStorage (por defecto en true si no está definido)
    const [darkMode, setDarkMode] = useState(() => {
        const saved = localStorage.getItem('audit_dark_mode');
        return saved === null ? true : saved === 'true';
    });

    const toggleDarkMode = () => {
        setDarkMode(prev => {
            const next = !prev;
            localStorage.setItem('audit_dark_mode', String(next));
            return next;
        });
    };

    const usuarioLogueado = localStorage.getItem('usuario_nombre') || 'admin';

    // Extrae el ID real del registro desde el propio objeto o desde el enlace HATEOAS
    const obtenerIdReal = (log, fallbackIndex) => {
        if (log.idauditoria) return log.idauditoria;
        const href = log?._links?.self?.href;
        if (href) {
            const partes = href.split('/');
            const ultimo = parseInt(partes[partes.length - 1], 10);
            if (!isNaN(ultimo)) return ultimo;
        }
        return fallbackIndex;
    };

    // Carga de registros de auditoría garantizando siempre los más recientes primero
    const cargarLogs = useCallback(async () => {
        setCargando(true);
        try {
            let url = '/auditoria?size=300&sort=fechaHora,desc';

            // Si el usuario ingresó un ID numérico en el filtro de usuario, usamos el endpoint si aplica
            if (busquedaUsuario && /^\d+$/.test(busquedaUsuario.trim())) {
                url = `/auditoria/search/buscarPorUsuario?id=${busquedaUsuario.trim()}&size=300&sort=fechaHora,desc`;
            } else if (busquedaOperacion && busquedaOperacion.trim() !== '') {
                url = `/auditoria/search/buscarPorOperacion?operacion=${encodeURIComponent(busquedaOperacion.trim())}&size=300&sort=fechaHora,desc`;
            }

            const res = await api.get(url);
            const dataEmbedded = res.data?._embedded;

            let listaCruda = [];
            if (dataEmbedded?.auditoriaEntities) {
                listaCruda = dataEmbedded.auditoriaEntities;
            } else if (dataEmbedded?.auditorias) {
                listaCruda = dataEmbedded.auditorias;
            } else if (Array.isArray(res.data)) {
                listaCruda = res.data;
            }

            // Normalizamos cada registro con su ID real y ordenamos del más reciente al más antiguo
            const listaNormalizada = listaCruda
                .map((item, idx) => ({
                    ...item,
                    idReal: obtenerIdReal(item, idx + 1)
                }))
                .sort((a, b) => new Date(b.fechaHora) - new Date(a.fechaHora));

            setLogs(listaNormalizada);
        } catch (error) {
            console.error('Error al obtener registros de auditoría:', error);
            setLogs([]);
        } finally {
            setCargando(false);
        }
    }, [busquedaUsuario, busquedaOperacion]);

    useEffect(() => {
        cargarLogs();
    }, [cargarLogs]);

    const handleSubmit = (e) => {
        e.preventDefault();
        cargarLogs();
    };

    const limpiarFiltros = () => {
        setBusquedaOperacion('');
        setBusquedaUsuario('');
        setFiltroActivo('TODOS');
    };

    // Resolución fiel del usuario desde el Backend (AuditoriaEntity -> usuarioNombre)
    const resolverUsuario = useCallback((log) => {
        if (log.usuarioNombre && log.usuarioNombre.trim() !== '') {
            return log.usuarioNombre.trim();
        }
        if (log.usuario?.usuario) {
            return log.usuario.usuario;
        }

        // Extracción de nombre entre paréntesis en intentos fallidos: "(usuario)"
        if (log.operacion?.includes('(') && log.operacion?.includes(')')) {
            const match = log.operacion.match(/\(([^)]+)\)/);
            if (match?.[1]) return match[1];
        }

        return 'SISTEMA';
    }, []);

    // Color determinista según hash del nombre
    const obtenerColorAvatar = useCallback((nombre) => {
        if (!nombre || nombre === 'SISTEMA') return '#64748b';
        let hash = 0;
        for (let i = 0; i < nombre.length; i++) {
            hash = nombre.charCodeAt(i) + ((hash << 5) - hash);
        }
        return PALETA_AVATARES[Math.abs(hash) % PALETA_AVATARES.length];
    }, []);

    // KPIs memoizados
    const estadisticas = useMemo(() => {
        const total = logs.length;
        let alertas = 0;
        let inicios = 0;
        let tareasCount = 0;
        let usuariosCount = 0;
        let sumaMs = 0;

        for (let i = 0; i < total; i++) {
            const op = logs[i].operacion?.toUpperCase() || '';
            if (op.includes('FALLIDO') || op.includes('ERROR')) alertas++;
            if (op.includes('SESIÓN') || op.includes('LOGIN')) inicios++;
            if (op.includes('TAREA')) tareasCount++;
            if (op.includes('USUARIO')) usuariosCount++;
            sumaMs += logs[i].milisegundos || 0;
        }

        const promedioMs = total > 0 ? Math.round(sumaMs / total) : 0;
        return { total, alertas, inicios, tareasCount, usuariosCount, promedioMs };
    }, [logs]);

    // Filtrado combinado por chips + búsqueda de texto por nombre de usuario u operación
    const logsFiltrados = useMemo(() => {
        return logs.filter(l => {
            const op = (l.operacion || '').toUpperCase();
            const nombreUser = resolverUsuario(l).toUpperCase();
            const idUser = String(l.usuarioIdPlano || '');

            // 1. Filtro por Chip activo
            if (filtroActivo === 'ALERTAS' && !(op.includes('FALLIDO') || op.includes('ERROR'))) return false;
            if (filtroActivo === 'SESIONES' && !(op.includes('SESIÓN') || op.includes('LOGIN'))) return false;
            if (filtroActivo === 'TAREAS' && !op.includes('TAREA')) return false;
            if (filtroActivo === 'USUARIOS' && !op.includes('USUARIO')) return false;

            // 2. Filtro en vivo por nombre o ID de usuario (si escribió letras en vez de números)
            if (busquedaUsuario.trim() !== '' && !/^\d+$/.test(busquedaUsuario.trim())) {
                const criterioUser = busquedaUsuario.trim().toUpperCase();
                if (!nombreUser.includes(criterioUser) && !idUser.includes(criterioUser)) {
                    return false;
                }
            }

            // 3. Filtro en vivo por texto de operación
            if (busquedaOperacion.trim() !== '') {
                const criterioOp = busquedaOperacion.trim().toUpperCase();
                if (!op.includes(criterioOp)) {
                    return false;
                }
            }

            return true;
        });
    }, [logs, filtroActivo, busquedaUsuario, busquedaOperacion, resolverUsuario]);

    const wrapperClasses = darkMode
        ? 'relative min-h-screen flex flex-col justify-between overflow-hidden bg-[#070b14] text-slate-100'
        : 'relative min-h-screen flex flex-col justify-between overflow-hidden bg-slate-100 text-slate-900';

    const glassCardClasses = darkMode
        ? 'rounded-2xl bg-slate-900/70 backdrop-blur-xl border border-white/10 shadow-lg'
        : 'rounded-2xl bg-white/90 backdrop-blur-xl border border-slate-200 shadow-sm';

    const inputClasses = darkMode
        ? 'w-full pl-9 pr-3 py-2 rounded-xl text-xs sm:text-sm bg-slate-950/65 text-white placeholder-slate-500 border border-white/10 focus:outline-none focus:border-cyan-400/70 focus:ring-2 focus:ring-cyan-400/20 transition'
        : 'w-full pl-9 pr-3 py-2 rounded-xl text-xs sm:text-sm bg-white text-slate-900 placeholder-slate-400 border border-slate-300 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition';

    const getChipClasses = (isActive) => {
        if (isActive) {
            return 'inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold text-white bg-gradient-to-r from-cyan-500/85 to-indigo-600/85 border border-white/20 shadow-sm transition cursor-pointer';
        }
        return darkMode
            ? 'inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium text-slate-300 bg-slate-900/65 hover:bg-slate-800/80 border border-white/10 transition cursor-pointer'
            : 'inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium text-slate-600 bg-white/80 hover:bg-slate-100 border border-slate-200 transition cursor-pointer';
    };

    return (
        <div className={wrapperClasses}>
            {/* Resplandores ambientales coherentes con el sistema */}
            {darkMode && (
                <>
                    <div className="pointer-events-none absolute -top-32 -left-32 h-96 w-96 rounded-full bg-cyan-500/15 blur-3xl" />
                    <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-indigo-600/20 blur-3xl" />
                </>
            )}

            <div className="relative z-10">
                {/* Navbar Superior Glassmorphic */}
                <nav
                    className={`sticky top-0 z-20 mb-6 py-3.5 backdrop-blur-xl border-b ${
                        darkMode
                            ? 'bg-slate-900/70 border-white/10'
                            : 'bg-white/85 border-slate-200'
                    }`}
                >
                    <div className="max-w-7xl mx-auto px-4 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-xl bg-cyan-500/15 border border-cyan-400/25 flex items-center justify-center text-cyan-400">
                                <ShieldCheck className="w-5 h-5" />
                            </div>
                            <div>
                                <h6 className="text-base sm:text-lg font-bold tracking-tight m-0">
                                    Panel de Auditoría & Telemetría
                                </h6>
                                <p className="text-xs text-slate-400 m-0">
                                    Registro de eventos AOP y seguridad en tiempo real
                                </p>
                            </div>
                        </div>

                        <form onSubmit={handleSubmit} className="flex flex-wrap items-center gap-2">
                            <div className="relative w-44 sm:w-52">
                                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                                <input
                                    type="text"
                                    placeholder="Buscar operación..."
                                    value={busquedaOperacion}
                                    onChange={(e) => setBusquedaOperacion(e.target.value)}
                                    className={inputClasses}
                                />
                            </div>

                            <div className="relative w-36 sm:w-44">
                                <User className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                                <input
                                    type="text"
                                    placeholder="Usuario o ID..."
                                    value={busquedaUsuario}
                                    onChange={(e) => setBusquedaUsuario(e.target.value)}
                                    className={inputClasses}
                                />
                            </div>

                            <button
                                type="button"
                                onClick={cargarLogs}
                                title="Actualizar en tiempo real"
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-cyan-500/85 to-indigo-600/85 hover:from-cyan-400/95 hover:to-indigo-500/95 border border-white/15 transition cursor-pointer"
                            >
                                <RefreshCw className={`w-3.5 h-3.5 ${cargando ? 'animate-spin' : ''}`} />
                                Actualizar
                            </button>

                            <button
                                type="button"
                                onClick={limpiarFiltros}
                                title="Limpiar filtros"
                                className={`p-2 rounded-xl border transition cursor-pointer ${
                                    darkMode
                                        ? 'text-slate-300 bg-white/5 hover:bg-white/10 border-white/10'
                                        : 'text-slate-700 bg-white hover:bg-slate-100 border-slate-300'
                                }`}
                            >
                                <RotateCcw className="w-4 h-4" />
                            </button>

                            <button
                                type="button"
                                onClick={() => navigate('/principal')}
                                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium border transition cursor-pointer ${
                                    darkMode
                                        ? 'text-slate-200 bg-white/5 hover:bg-white/10 border-white/15'
                                        : 'text-slate-800 bg-white hover:bg-slate-100 border-slate-300'
                                }`}
                            >
                                <ArrowLeft className="w-3.5 h-3.5" />
                                Volver
                            </button>

                            <button
                                type="button"
                                onClick={toggleDarkMode}
                                title={darkMode ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
                                className={`p-2 rounded-xl border transition cursor-pointer ${
                                    darkMode
                                        ? 'text-amber-300 bg-amber-500/10 hover:bg-amber-500/20 border-amber-400/25'
                                        : 'text-slate-700 bg-slate-200/80 hover:bg-slate-300/80 border-slate-300'
                                }`}
                            >
                                {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                            </button>
                        </form>
                    </div>
                </nav>

                {/* Contenido Principal */}
                <main className="max-w-7xl mx-auto px-4">
                    {/* Métricas KPIs */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                        <div className={`${glassCardClasses} p-4 flex items-center justify-between hover:border-cyan-400/35 transition`}>
                            <div>
                                <span className="text-xs font-semibold text-slate-400">Total de Registros</span>
                                <h4 className="text-2xl font-bold mt-1 mb-0">{estadisticas.total}</h4>
                            </div>
                            <div className="h-11 w-11 rounded-xl bg-cyan-500/15 border border-cyan-400/25 flex items-center justify-center text-cyan-400">
                                <Activity className="w-5 h-5" />
                            </div>
                        </div>

                        <div className={`${glassCardClasses} p-4 flex items-center justify-between hover:border-rose-400/35 transition`}>
                            <div>
                                <span className="text-xs font-semibold text-slate-400">Alertas / Fallos</span>
                                <h4 className="text-2xl font-bold text-rose-400 mt-1 mb-0">{estadisticas.alertas}</h4>
                            </div>
                            <div className="h-11 w-11 rounded-xl bg-rose-500/15 border border-rose-400/25 flex items-center justify-center text-rose-400">
                                <ShieldAlert className="w-5 h-5" />
                            </div>
                        </div>

                        <div className={`${glassCardClasses} p-4 flex items-center justify-between hover:border-emerald-400/35 transition`}>
                            <div>
                                <span className="text-xs font-semibold text-slate-400">Eventos de Sesión</span>
                                <h4 className="text-2xl font-bold text-emerald-400 mt-1 mb-0">{estadisticas.inicios}</h4>
                            </div>
                            <div className="h-11 w-11 rounded-xl bg-emerald-500/15 border border-emerald-400/25 flex items-center justify-center text-emerald-400">
                                <CheckCircle2 className="w-5 h-5" />
                            </div>
                        </div>

                        <div className={`${glassCardClasses} p-4 flex items-center justify-between hover:border-indigo-400/35 transition`}>
                            <div>
                                <span className="text-xs font-semibold text-slate-400">Latencia Promedio</span>
                                <h4 className="text-2xl font-bold font-mono mt-1 mb-0">{estadisticas.promedioMs} ms</h4>
                            </div>
                            <div className="h-11 w-11 rounded-xl bg-indigo-500/15 border border-indigo-400/25 flex items-center justify-center text-indigo-400">
                                <Zap className="w-5 h-5" />
                            </div>
                        </div>
                    </div>

                    {/* Filtros por Chips */}
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                        <div className="flex flex-wrap gap-2">
                            <button
                                type="button"
                                className={getChipClasses(filtroActivo === 'TODOS')}
                                onClick={() => setFiltroActivo('TODOS')}
                            >
                                Todos ({logs.length})
                            </button>

                            <button
                                type="button"
                                className={getChipClasses(filtroActivo === 'ALERTAS')}
                                onClick={() => setFiltroActivo('ALERTAS')}
                            >
                                <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
                                Alertas ({estadisticas.alertas})
                            </button>

                            <button
                                type="button"
                                className={getChipClasses(filtroActivo === 'SESIONES')}
                                onClick={() => setFiltroActivo('SESIONES')}
                            >
                                Sesiones ({estadisticas.inicios})
                            </button>

                            <button
                                type="button"
                                className={getChipClasses(filtroActivo === 'TAREAS')}
                                onClick={() => setFiltroActivo('TAREAS')}
                            >
                                Tareas ({estadisticas.tareasCount})
                            </button>

                            <button
                                type="button"
                                className={getChipClasses(filtroActivo === 'USUARIOS')}
                                onClick={() => setFiltroActivo('USUARIOS')}
                            >
                                Gestión Usuarios ({estadisticas.usuariosCount})
                            </button>
                        </div>

                        <span className="text-xs text-slate-400">
                            Mostrando <b className="text-slate-200">{logsFiltrados.length}</b> eventos
                        </span>
                    </div>

                    {/* Tabla de Telemetría */}
                    <div className={`${glassCardClasses} overflow-hidden`}>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr
                                        className={`text-xs uppercase tracking-wider text-cyan-400 border-b ${
                                            darkMode ? 'border-white/10 bg-white/[0.02]' : 'border-slate-200 bg-slate-50'
                                        }`}
                                    >
                                        <th className="py-3.5 px-4 w-24">ID</th>
                                        <th className="py-3.5 px-4 w-52">Fecha y Hora</th>
                                        <th className="py-3.5 px-4 w-56">Usuario</th>
                                        <th className="py-3.5 px-4">Operación Realizada</th>
                                        <th className="py-3.5 px-4 w-40">Rendimiento</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5 text-sm">
                                    {cargando ? (
                                        <tr>
                                            <td colSpan="5" className="text-center py-12 text-slate-400">
                                                <span className="inline-flex items-center gap-2">
                                                    <Loader2 className="w-4 h-4 animate-spin text-cyan-400" />
                                                    Cargando telemetría del sistema...
                                                </span>
                                            </td>
                                        </tr>
                                    ) : logsFiltrados.length > 0 ? (
                                        logsFiltrados.map((log, index) => {
                                            const nombreUsuario = resolverUsuario(log);
                                            const iniciales = nombreUsuario.substring(0, 2).toUpperCase();
                                            const colorAvatar = obtenerColorAvatar(nombreUsuario);
                                            const opUpper = log.operacion?.toUpperCase() || '';
                                            const esFallo = opUpper.includes('FALLIDO') || opUpper.includes('ERROR');
                                            const esAuth = opUpper.includes('SESIÓN') || opUpper.includes('LOGIN');
                                            const esTarea = opUpper.includes('TAREA');
                                            const ms = log.milisegundos || 0;
                                            const anchoBarra = Math.min(100, Math.max(10, (ms / 30) * 100));

                                            return (
                                                <tr
                                                    key={log.idReal || index}
                                                    className={`transition ${
                                                        darkMode ? 'hover:bg-white/[0.03]' : 'hover:bg-slate-50'
                                                    }`}
                                                >
                                                    <td className="py-3.5 px-4 font-mono text-xs text-slate-400">
                                                        #{log.idReal}
                                                    </td>

                                                    <td className="py-3.5 px-4">
                                                        <div className="font-semibold text-xs sm:text-sm">
                                                            {new Date(log.fechaHora).toLocaleTimeString([], {
                                                                hour: '2-digit',
                                                                minute: '2-digit',
                                                                second: '2-digit'
                                                            })}
                                                        </div>
                                                        <div className="text-xs text-slate-400">
                                                            {new Date(log.fechaHora).toLocaleDateString()}
                                                        </div>
                                                    </td>

                                                    <td className="py-3.5 px-4">
                                                        <div className="flex items-center gap-2.5">
                                                            <div
                                                                className="h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0 shadow-sm"
                                                                style={{ backgroundColor: colorAvatar }}
                                                            >
                                                                {iniciales}
                                                            </div>
                                                            <span
                                                                className={`text-xs sm:text-sm ${
                                                                    nombreUsuario === 'SISTEMA'
                                                                        ? 'text-slate-400 italic'
                                                                        : 'font-bold'
                                                                }`}
                                                            >
                                                                {nombreUsuario}
                                                            </span>
                                                        </div>
                                                    </td>

                                                    <td className="py-3.5 px-4">
                                                        {esFallo ? (
                                                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-rose-500/15 text-rose-300 border border-rose-400/30">
                                                                <ShieldX className="w-3.5 h-3.5" />
                                                                {log.operacion}
                                                            </span>
                                                        ) : esAuth ? (
                                                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-400/30">
                                                                <LogIn className="w-3.5 h-3.5" />
                                                                {log.operacion}
                                                            </span>
                                                        ) : esTarea ? (
                                                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-cyan-500/15 text-cyan-300 border border-cyan-400/30">
                                                                <ListChecks className="w-3.5 h-3.5" />
                                                                {log.operacion}
                                                            </span>
                                                        ) : (
                                                            <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold bg-white/5 text-slate-300 border border-white/10">
                                                                {log.operacion}
                                                            </span>
                                                        )}
                                                    </td>

                                                    <td className="py-3.5 px-4">
                                                        <div className="flex items-center gap-2">
                                                            <div className="flex-1 max-w-[60px] h-1.5 bg-white/10 rounded-full overflow-hidden">
                                                                <div
                                                                    className="h-full rounded-full"
                                                                    style={{
                                                                        width: `${anchoBarra}%`,
                                                                        backgroundColor:
                                                                            ms > 500 ? '#ef4444' : ms > 50 ? '#f59e0b' : '#10b981'
                                                                    }}
                                                                />
                                                            </div>
                                                            <span className="font-mono text-xs text-slate-400">
                                                                {ms} ms
                                                            </span>
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    ) : (
                                        <tr>
                                            <td colSpan="5" className="text-center py-12 text-slate-400">
                                                <FolderOpen className="w-8 h-8 mx-auto mb-2 text-slate-500" />
                                                No se encontraron eventos registrados con este criterio.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </main>
            </div>

            {/* Footer actualizado */}
            <footer
                className={`relative z-10 mt-14 py-6 backdrop-blur-xl border-t text-center ${
                    darkMode
                        ? 'bg-slate-950/75 border-white/10'
                        : 'bg-white/90 border-slate-200'
                }`}
            >
                <div className="max-w-7xl mx-auto px-4">
                    <h6 className="text-xs font-bold uppercase tracking-widest text-slate-300 mb-2">
                        Sistema de Gestión de Tareas v2.0 | Panel de Auditoría
                    </h6>

                    <p className="text-xs text-slate-400 mb-3 inline-flex items-center justify-center gap-1.5">
                        <UserCircle className="w-4 h-4 text-cyan-400" />
                        <span>Sesión:</span>
                        <span className="font-semibold text-cyan-300">
                            {usuarioLogueado}
                        </span>
                    </p>

                    <div className="flex flex-wrap justify-center items-center gap-3 my-2">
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
                        © 2026 Sistema de Gestión de Tareas v2.0 — Proyecto Full Stack
                    </p>
                </div>
            </footer>
        </div>
    );
};

export default Auditoria;