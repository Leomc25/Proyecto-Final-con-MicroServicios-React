import React from 'react';
import { Formik, Form as FormikForm } from 'formik';
import api from '../servicios/api';
import { useNavigate } from 'react-router-dom';
import { User, Lock, LogIn } from 'lucide-react';

function Login() {
    const navigate = useNavigate();

    return (
        <div className="relative min-h-screen w-full overflow-hidden bg-[#070b14] flex items-center justify-center px-4 py-10 text-slate-100">
            {/* Resplandores ambientales de fondo para potenciar el efecto glassmorphism */}
            <div className="pointer-events-none absolute -top-32 -left-32 h-96 w-96 rounded-full bg-cyan-500/15 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-indigo-600/20 blur-3xl" />

            {/* Contenedor con borde animado en transición */}
            <div className="relative w-full max-w-[420px] rounded-2xl p-[1.5px] overflow-hidden shadow-2xl">
                {/* Capa giratoria que genera el borde luminoso en transición */}
                <div
                    className="pointer-events-none absolute -inset-[120%] animate-border-flow bg-[conic-gradient(from_0deg,transparent_0deg,transparent_240deg,#22d3ee_295deg,#818cf8_335deg,transparent_360deg)]"
                />

                {/* Tarjeta principal con efecto cristal (glassmorphism) */}
                <div className="relative z-10 rounded-[15px] bg-slate-900/75 backdrop-blur-xl border border-white/10 p-7 sm:p-8">
                    <div className="text-center mb-7">
                        <span className="inline-flex items-center justify-center h-11 w-11 rounded-xl bg-cyan-500/10 border border-cyan-400/25 text-cyan-300 mb-3">
                            <LogIn className="w-5 h-5" />
                        </span>
                        <h3 className="text-2xl font-bold tracking-tight text-white">
                            Bienvenido
                        </h3>
                        <p className="text-xs text-slate-400 mt-1">
                            Inicia sesión para acceder al sistema
                        </p>
                    </div>

                    <Formik
                        initialValues={{ usuario: '', contraseña: '' }}
                        onSubmit={async (values, { setSubmitting }) => {
                            try {
                                // 1. Limpiamos espacios accidentales de los inputs
                                const usuarioLimpio = values.usuario.trim();
                                const claveLimpia = values.contraseña.trim();

                                // 2. Llamamos al endpoint seguro del backend que valida contraseña y estado
                                const response = await api.post('/auth-rest/loginAccion', {
                                    usuario: usuarioLimpio,
                                    contraseña: claveLimpia
                                });
                                const usuarioDB = response.data;

                                // 3. Guardamos el JWT y los datos de sesión en LocalStorage
                                if (usuarioDB.token) {
                                    localStorage.setItem('jwt_token', usuarioDB.token);
                                }
                                localStorage.setItem('usuario_nombre', usuarioDB.usuario);
                                localStorage.setItem('usuario_rol', usuarioDB.rol);

                                const idUsuario =
                                    usuarioDB.idUsuario ||
                                    (usuarioDB._links?.self?.href
                                        ? usuarioDB._links.self.href.split('/').pop()
                                        : null);
                                if (idUsuario) {
                                    localStorage.setItem('usuario_id', idUsuario);
                                }

                                // 4. Entramos al panel principal solo si el backend dio 200 OK
                                navigate('/principal');

                            } catch (error) {
                                console.error("Error en el login:", error);
                                if (error.response && error.response.data) {
                                    const mensaje =
                                        typeof error.response.data === 'string'
                                            ? error.response.data
                                            : error.response.data.message || 'Credenciales incorrectas o usuario inactivo.';
                                    alert(mensaje);
                                } else {
                                    alert("Error: No se pudo conectar con el servidor.");
                                }
                            } finally {
                                setSubmitting(false);
                            }
                        }}
                    >
                        {({ handleSubmit, handleChange, values, isSubmitting }) => (
                            <FormikForm onSubmit={handleSubmit} className="space-y-5">
                                <div>
                                    <label
                                        htmlFor="formGroupUsuario"
                                        className="block text-sm font-medium text-slate-200 mb-2"
                                    >
                                        Nombre de Usuario
                                    </label>
                                    <div className="relative">
                                        <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                                        <input
                                            id="formGroupUsuario"
                                            type="text"
                                            name="usuario"
                                            placeholder="Ingrese su usuario"
                                            value={values.usuario}
                                            onChange={handleChange}
                                            required
                                            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950/65 text-white placeholder-slate-500 border border-white/10 focus:outline-none focus:border-cyan-400/70 focus:ring-2 focus:ring-cyan-400/20 transition"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label
                                        htmlFor="formGroupPassword"
                                        className="block text-sm font-medium text-slate-200 mb-2"
                                    >
                                        Contraseña
                                    </label>
                                    <div className="relative">
                                        <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                                        <input
                                            id="formGroupPassword"
                                            type="password"
                                            name="contraseña"
                                            placeholder="********"
                                            value={values.contraseña}
                                            onChange={handleChange}
                                            required
                                            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950/65 text-white placeholder-slate-500 border border-white/10 focus:outline-none focus:border-indigo-400/70 focus:ring-2 focus:ring-indigo-400/20 transition"
                                        />
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="w-full mt-2 py-2.5 px-4 rounded-xl font-semibold text-white bg-gradient-to-r from-cyan-500/80 to-indigo-600/80 hover:from-cyan-400/90 hover:to-indigo-500/90 border border-white/15 shadow-lg shadow-cyan-950/40 disabled:opacity-60 transition cursor-pointer"
                                >
                                    {isSubmitting ? 'Ingresando...' : 'Ingresar al Sistema'}
                                </button>
                            </FormikForm>
                        )}
                    </Formik>
                </div>
            </div>
        </div>
    );
}

export default Login;