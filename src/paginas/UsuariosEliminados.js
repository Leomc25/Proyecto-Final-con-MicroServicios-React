import React, { useState, useEffect } from 'react';
import { Container, Table, Badge, Button, Spinner } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import api from '../servicios/api';

const UsuariosEliminados = () => {
    const navigate = useNavigate();
    const [eliminados, setEliminados] = useState([]);
    const [cargando, setCargando] = useState(true);
    const usuarioLogueado = localStorage.getItem('usuario_nombre') || 'admin';

    useEffect(() => {
        cargarEliminados();
    }, []);

    const cargarEliminados = async () => {
        setCargando(true);
        try {
            // Traemos los registros (Spring Data REST)
            const res = await api.get('/usuarios-rest?size=100');
            if (res.data._embedded) {
                const nombreColeccion = Object.keys(res.data._embedded)[0];
                const lista = res.data._embedded[nombreColeccion];
                
                // Filtramos solo los que tienen estado 0
                const soloEliminados = lista
                    .filter(u => u.estado === 0)
                    .map(u => ({
                        idUsuario: u.id_usuarios || u.idUsuario || u._links.self.href.split('/').pop(),
                        usuario: u.usuario,
                        fechaEliminacion: u.fechaEliminacion,
                        estado: u.estado
                    }));
                
                setEliminados(soloEliminados);
            }
        } catch (error) {
            console.error("Error al cargar eliminados:", error);
        } finally {
            setCargando(false);
        }
    };

    return (
        <div className="bg-light min-vh-100">
            <Container className="mt-4">
                <div className="d-flex justify-content-between align-items-center mb-3">
                    <h4 className="text-secondary">
                        <i className="bi bi-person-x-fill me-2"></i> Usuarios Eliminados
                    </h4>
                    <Button 
                        variant="secondary" 
                        size="sm" 
                        onClick={() => navigate('/principal')}
                    >
                        Volver
                    </Button>
                </div>

                <div className="card shadow-sm border-0">
                    <div className="card-body p-0">
                        <Table hover responsive className="mb-0">
                            <thead className="table-light">
                                <tr>
                                    <th>Usuario</th>
                                    <th>Fecha de Eliminación</th>
                                    <th>Estado</th>
                                </tr>
                            </thead>
                            <tbody>
                                {cargando ? (
                                    <tr>
                                        <td colSpan="3" className="text-center py-4">
                                            <Spinner animation="border" size="sm" variant="secondary" />
                                        </td>
                                    </tr>
                                ) : eliminados.length > 0 ? (
                                    eliminados.map((u) => (
                                        <tr key={u.idUsuario}>
                                            <td className="fw-bold">{u.usuario}</td>
                                            <td>
                                                {u.fechaEliminacion 
                                                    ? new Date(u.fechaEliminacion).toLocaleString('es-PE', {
                                                        day: '2-digit', month: '2-digit', year: 'numeric',
                                                        hour: '2-digit', minute: '2-digit', second: '2-digit'
                                                    }) 
                                                    : 'N/A'}
                                            </td>
                                            <td>
                                                <Badge bg="danger">Eliminado</Badge>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="3" className="text-center py-4 text-muted">
                                            No hay usuarios en la papelera.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </Table>
                    </div>
                </div>

                {/* Footer replicado del HTML */}
                <footer className="pt-4 pb-4 mt-5 border-top">
                    <div className="text-center">
                        <h6 className="text-uppercase fw-bold mb-2 text-secondary" style={{ fontSize: '0.85rem' }}>
                            Sistema de Gestión de Tareas | Usuarios Eliminados
                        </h6>
                        <p className="small mb-2 text-muted">
                            <i className="bi bi-person-circle me-1"></i> Sesión: 
                            <span className="text-primary fw-semibold ms-1">{usuarioLogueado}</span>
                        </p>
                        <div className="d-flex justify-content-center gap-3 mt-2">
                            <small className="text-muted"><i className="bi bi-bootstrap text-primary"></i> Spring</small>
                            <small className="text-muted"><i className="bi bi-code-slash text-success"></i> React</small>
                            <small className="text-muted"><i className="bi bi-database-add text-info"></i> MySQL</small>
                        </div>
                        <p className="mt-3 mb-0" style={{ fontSize: '0.75rem', color: '#adb5bd' }}>
                            © 2026 Cibertec - Examen Capítulo 5
                        </p>
                    </div>
                </footer>
            </Container>
        </div>
    );
};

export default UsuariosEliminados;