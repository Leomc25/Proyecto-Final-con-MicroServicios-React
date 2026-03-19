import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Container from 'react-bootstrap/Container';
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Card from 'react-bootstrap/Card';
import Button from 'react-bootstrap/Button';

 
function Principal() {
    const navigate = useNavigate();
    const [nombreUsuario, setNombreUsuario] = useState('');
    const [esAdmin, setEsAdmin] = useState(false);

    useEffect(() => {
        // Recuperamos los datos del localStorage que guardamos en el Login
        const usuario = localStorage.getItem('usuario_nombre');

        if (!usuario) {
            // Si no hay sesión, mandamos al login
            navigate('/');
        } else {
            setNombreUsuario(usuario);
            // Verificamos si es admin para mostrar las 4 cards
            setEsAdmin(usuario.toLowerCase() === 'admin');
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

                //  Refrescamos la lista para que desaparezca de la tabla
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

            // 3.  Refrescamos la lista para que aparezca la nueva
            cargarTareas();
        } catch (error) {
            console.error("Error al guardar", error);
        }
    };

    return (
        <div className="d-flex flex-column min-vh-100 bg-light">
            {/* Header / Barra de Navegación Simple */}
            <header className="bg-white shadow-sm py-3 mb-5">
                <Container className="d-flex justify-content-between align-items-center">
                    <h4 className="text-primary mb-0 fw-bold">Panel Principal</h4>
                    <Button variant="outline-danger" size="sm" onClick={handleLogout}>
                        <i className="bi bi-box-arrow-right me-1"></i> Cerrar Sesión
                    </Button>
                </Container>
            </header>

            <Container className="flex-grow-1">
                <div className="text-center mb-5">
                    <h2 className="fw-light">Bienvenido, <span className="fw-bold text-dark">{nombreUsuario}</span></h2>
                    <p className="text-muted">Selecciona una opción para comenzar a trabajar.</p>
                </div>

                <Row className="g-4 justify-content-center">
                    {/* LÓGICA DE ROLES: Solo se muestra si es admin */}
                    {esAdmin && (
                        <>
                            {/* Card 1: Gestión de Usuarios */}
                            <Col md={6} lg={3}>
                                <Card className="h-100 shadow-sm border-0 text-center p-3 hvr-float">
                                    <div className="py-4">
                                        <i className="bi bi-file-person-fill text-primary" style={{ fontSize: '3.5rem' }}></i>
                                    </div>
                                    <Card.Body>
                                        <Card.Title className="fw-bold text-uppercase" style={{ fontSize: '0.9rem' }}>Gestión de Usuarios</Card.Title>
                                        <Button variant="primary" className="mt-3 w-100" onClick={() => navigate('/usuarios')}>Entrar</Button>
                                    </Card.Body>
                                </Card>
                            </Col>

                            {/* Card 2: Usuarios Eliminados */}
                            <Col md={6} lg={3}>
                                <Card className="h-100 shadow-sm border-0 text-center p-3 hvr-float">
                                    <div className="py-4">
                                        <i className="bi bi-person-x-fill text-danger" style={{ fontSize: '3.5rem' }}></i>
                                    </div>
                                    <Card.Body>
                                        <Card.Title className="fw-bold text-uppercase" style={{ fontSize: '0.9rem' }}>Usuarios Eliminados</Card.Title>
                                        <Button variant="danger" className="mt-3 w-100" onClick={() => navigate('/eliminados')}>Revisar</Button>
                                    </Card.Body>
                                </Card>
                            </Col>

                            {/* Card 3: Auditoría */}
                            <Col md={6} lg={3}>
                                <Card className="h-100 shadow-sm border-0 text-center p-3 hvr-float">
                                    <div className="py-4">
                                        <i className="bi bi-eye-fill text-info" style={{ fontSize: '3.5rem' }}></i>
                                    </div>
                                    <Card.Body>
                                        <Card.Title className="fw-bold text-uppercase" style={{ fontSize: '0.9rem' }}>Auditoría</Card.Title>
                                        <Button variant="info" className="text-white mt-3 w-100" onClick={() => navigate('/auditoria')}>Ver Logs</Button>
                                    </Card.Body>
                                </Card>
                            </Col>
                        </>
                    )}

                    {/* Card 4: Tareas (Visible para todos) */}
                    <Col md={6} lg={3}>
                        <Card className="h-100 shadow-sm border-0 text-center p-3 hvr-float border-primary" style={{ borderLeft: '4px solid' }}>
                            <div className="py-4">
                                <i className="bi bi-clipboard2-check text-success" style={{ fontSize: '3.5rem' }}></i>
                            </div>
                            <Card.Body>
                                <Card.Title className="fw-bold text-uppercase" style={{ fontSize: '0.9rem' }}>Tareas</Card.Title>
                                <Button variant="success" className="mt-3 w-100" onClick={() => navigate('/tasks')}>Mis Tareas</Button>
                            </Card.Body>
                        </Card>
                    </Col>
                </Row>
            </Container>

            {/* FOOTER  */}
            <footer className="pt-4 pb-4 mt-5 border-top bg-white">
                <div className="container text-center">
                    <div className="row">
                        <div className="col-md-12">
                            <h6 className="text-uppercase fw-bold mb-2 text-secondary" style={{ fontSize: '0.85rem', letterSpacing: '1px' }}>
                                Sistema de Gestión de Tareas
                            </h6>
                            <p className="small mb-2 text-muted">
                                <i className="bi bi-person-circle me-1"></i> Sesión:
                                <span className="text-primary fw-semibold ms-1">{nombreUsuario || 'Invitado'}</span>
                            </p>
                        </div>
                    </div>

                    <div className="d-flex justify-content-center gap-3 mt-2">
                        <small className="d-inline-flex align-items-center gap-1 text-muted">
                            <i className="bi bi-bootstrap text-primary"></i> Bootstrap
                        </small>
                        <small className="d-inline-flex align-items-center gap-1 text-muted">
                            <i className="bi bi-code-slash text-success"></i> React JS
                        </small>
                        <small className="d-inline-flex align-items-center gap-1 text-muted">
                            <i className="bi bi-database-add text-info"></i> MySQL
                        </small>

                    </div>

                    <p className="mt-3 mb-0" style={{ fontSize: '0.75rem', color: '#adb5bd' }}>
                        © 2026 Cibertec - Examen Capítulo 5
                    </p>
                </div>
            </footer>
        </div>
    );
}

export default Principal;