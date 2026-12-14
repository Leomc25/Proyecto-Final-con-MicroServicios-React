import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Compass, Home, LogIn, ArrowLeft } from 'lucide-react';

function PaginaNoEncontrada() {
    const navigate = useNavigate();

    const tieneSesion =
        !!localStorage.getItem('jwt_token') &&
        !!localStorage.getItem('usuario_nombre');

    const handleVolver = () => {
        navigate(tieneSesion ? '/principal' : '/');
    };

    return (
        <div className="relative min-h-screen w-full overflow-hidden bg-[#070b14] flex items-center justify-center px-4 py-10 text-slate-100">
            {/* Resplandores ambientales coherentes con Login y Principal */}
            <div className="pointer-events-none absolute -top-32 -left-32 h-96 w-96 rounded-full bg-cyan-500/15 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-indigo-600/20 blur-3xl" />

            {/* Tarjeta Glassmorphism */}
            <div className="relative z-10 w-full max-w-md rounded-2xl bg-slate-900/75 backdrop-blur-xl border border-white/10 p-8 text-center shadow-2xl">
                <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-cyan-500/10 border border-cyan-400/25 text-cyan-300">
                    <Compass className="h-8 w-8" />
                </div>

                <span className="inline-block text-xs font-bold uppercase tracking-widest text-cyan-400 mb-2">
                    Error 404
                </span>

                <h1 className="text-4xl font-extrabold tracking-tight text-white mb-3">
                    Página no encontrada
                </h1>

                <p className="text-sm text-slate-400 leading-relaxed mb-7">
                    La ruta que intentas visitar no existe o fue movida dentro del sistema.
                </p>

                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                    <button
                        type="button"
                        onClick={() => navigate(-1)}
                        className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-slate-200 bg-white/5 hover:bg-white/10 border border-white/10 transition cursor-pointer"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Regresar
                    </button>

                    <button
                        type="button"
                        onClick={handleVolver}
                        className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-cyan-500/80 to-indigo-600/80 hover:from-cyan-400/90 hover:to-indigo-500/90 border border-white/15 shadow-lg shadow-cyan-950/40 transition cursor-pointer"
                    >
                        {tieneSesion ? (
                            <>
                                <Home className="w-4 h-4" />
                                Ir al Panel Principal
                            </>
                        ) : (
                            <>
                                <LogIn className="w-4 h-4" />
                                Ir al Inicio de Sesión
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default PaginaNoEncontrada;