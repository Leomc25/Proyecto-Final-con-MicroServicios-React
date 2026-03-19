import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, Table, Badge, Pagination, Spinner } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import api from '../servicios/api';
import Swal from 'sweetalert2';

const Usuarios = () => {
    const navigate = useNavigate();
    const [usuarios, setUsuarios] = useState([]);
    const [cargando, setCargando] = useState(true);

    // Paginación
    const [paginaActual, setPaginaActual] = useState(0);
    const [totalPaginas, setTotalPaginas] = useState(0);
    const [totalElementos, setTotalElementos] = useState(0);

    // Formulario
    const [editando, setEditando] = useState(false);
    const [formData, setFormData] = useState({ idUsuario: '', usuario: '', contraseña: '' });

    const usuarioLogueado = localStorage.getItem('usuario_nombre');
    const esAdmin = usuarioLogueado === 'admin';

    useEffect(() => {
        if (usuarioLogueado && usuarioLogueado !== 'admin') {
            navigate('/principal');
            return;
        }
        cargarUsuarios(0);
    }, [usuarioLogueado, navigate]);

    const cargarUsuarios = async (nroPagina = 0) => {
        setCargando(true);
        try {
            const res = await api.get(`/usuarios-rest?page=${nroPagina}&size=5`);
            if (res.data._embedded) {
                const nombreColeccion = Object.keys(res.data._embedded)[0];
                const lista = res.data._embedded[nombreColeccion];

                setUsuarios(lista.map(u => ({
                    idUsuario: u.id_usuarios || u.idUsuario || u._links.self.href.split('/').pop(),
                    usuario: u.usuario,
                    contraseña: u.contraseña,
                    fechaCreacion: u.fechaCreacion,
                    estado: u.estado
                })));

                setTotalPaginas(res.data.page.totalPages);
                setTotalElementos(res.data.page.totalElements);
                setPaginaActual(res.data.page.number);
            }
        } catch (error) {
            console.error("Error cargando usuarios:", error);
        } finally {
            setCargando(false);
        }
    };

    // FUNCIÓN DE CAMBIO DE ESTADO (Eliminación Lógica / Reactivación del usuario eliminado )
    const handleToggleEstado = async (u) => {
        const nuevoEstado = u.estado === 1 ? 0 : 1;
        const textoAccion = nuevoEstado === 0 ? 'Desactivar' : 'Activar';

        // Creamos un objeto con los datos a actualizar
        const datosActualizar = {
            estado: nuevoEstado,
            // Si desactivamos (0), enviamos la fecha actual. Si activamos (1), la limpiamos (null).
            fechaEliminacion: nuevoEstado === 0 ? new Date().toISOString() : null
        };

        const result = await Swal.fire({
            title: `¿${textoAccion} a ${u.usuario}?`,
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: `Sí, ${textoAccion}`,
            confirmButtonColor: nuevoEstado === 0 ? '#d33' : '#28a745'
        });

        if (result.isConfirmed) {
            try {
                // Enviamos ambos campos al servidor
                await api.patch(`/usuarios-rest/${u.idUsuario}`, datosActualizar);

                cargarUsuarios(paginaActual);
                Swal.fire('¡Listo!', `Usuario ${u.usuario} actualizado.`, 'success');
            } catch (error) {
                Swal.fire('Error', 'No se pudo actualizar la fecha de eliminación', 'error');
            }
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editando) {
                await api.patch(`/usuarios-rest/${formData.idUsuario}`, {
                    usuario: formData.usuario,
                    contraseña: formData.contraseña
                });
            } else {
                await api.post('/usuarios-rest', {
                    usuario: formData.usuario,
                    contraseña: formData.contraseña,
                    fechaCreacion: new Date().toISOString(),
                    estado: 1
                });
            }
            setEditando(false);
            setFormData({ idUsuario: '', usuario: '', contraseña: '' });
            cargarUsuarios(paginaActual);
            Swal.fire('Éxito', 'Operación completada', 'success');
        } catch (error) {
            Swal.fire('Error', 'No se pudo guardar', 'error');
        }
    };

    return (
        <div className="bg-light min-vh-100">
            <nav className="navbar navbar-dark bg-dark shadow-sm mb-4 text-white">
                <Container className="d-flex justify-content-between">
                    <span>Usuarios <i className="bi bi-person-rolodex ms-1"></i></span>
                    <Button onClick={() => navigate('/principal')} variant="outline-light" size="sm">Panel Tareas</Button>
                </Container>
            </nav>

            <Container>
                <Row className="g-4">
                    {esAdmin && (
                        <Col md={4}>
                            <Card className="shadow-sm border-0">
                                <Card.Body>
                                    <h5 className="mb-4">{editando ? 'Editar Acceso' : 'Nuevo Usuario'}</h5>
                                    <Form onSubmit={handleSubmit}>
                                        <Form.Group className="mb-3">
                                            <Form.Label className="small fw-bold">Nombre de Usuario</Form.Label>
                                            <Form.Control type="text" value={formData.usuario} onChange={(e) => setFormData({ ...formData, usuario: e.target.value })} required />
                                        </Form.Group>
                                        <Form.Group className="mb-3">
                                            <Form.Label className="small fw-bold">Contraseña</Form.Label>
                                            <Form.Control type="password" value={formData.contraseña} onChange={(e) => setFormData({ ...formData, contraseña: e.target.value })} required />
                                        </Form.Group>
                                        <Button type="submit" variant="dark" className="w-100 mb-2">
                                            {editando ? 'Actualizar' : 'Guardar'}
                                        </Button>
                                        {editando && <Button variant="link" className="w-100 text-muted" onClick={() => { setEditando(false); setFormData({ idUsuario: '', usuario: '', contraseña: '' }) }}>Cancelar</Button>}
                                    </Form>
                                </Card.Body>
                            </Card>
                        </Col>
                    )}

                    <Col md={esAdmin ? 8 : 12}>
                        <Card className="shadow-sm border-0">
                            <Card.Body>
                                <div className="d-flex justify-content-between align-items-center mb-3">
                                    <h5 className="mb-0">Listado de Usuarios</h5>
                                    <Badge bg="dark" className="px-3 py-2">{totalElementos} registros</Badge>
                                </div>

                                <Table hover responsive>
                                    <thead>
                                        <tr>
                                            <th># ID</th>
                                            <th>Usuario</th>
                                            <th>Estado</th>
                                            <th>Acciones</th>
                                        </tr>
                                    </thead>
                                    <tbody className="table-group-divider">
                                        {cargando ? (
                                            <tr><td colSpan="4" className="text-center py-4"><Spinner size="sm" /> Cargando...</td></tr>
                                        ) : usuarios.map(u => (
                                            <tr key={u.idUsuario} className={u.estado === 0 ? 'opacity-50' : ''}>
                                                <td>#{u.idUsuario}</td>
                                                <td>{u.usuario}</td>
                                                <td>
                                                    <Badge bg={u.estado === 1 ? 'success' : 'danger'}>
                                                        {u.estado === 1 ? 'Activo' : 'Inactivo'}
                                                    </Badge>
                                                </td>
                                                <td>
                                                    <div className="d-flex gap-2">
                                                        <Button variant="outline-primary" size="sm" onClick={() => { setFormData(u); setEditando(true); }}><i className="bi bi-pencil"></i></Button>
                                                        {u.usuario !== 'admin' && (
                                                            <Button
                                                                variant={u.estado === 1 ? "outline-danger" : "outline-success"}
                                                                size="sm"
                                                                onClick={() => handleToggleEstado(u)}
                                                            >
                                                                <i className={u.estado === 1 ? "bi bi-trash" : "bi bi-arrow-counterclockwise"}></i>
                                                            </Button>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </Table>

                                {/* Paginación */}
                                <div className="d-flex justify-content-between mt-3">
                                    <small className="text-muted">Página {paginaActual + 1} de {totalPaginas}</small>
                                    <Pagination size="sm">
                                        {[...Array(totalPaginas)].map((_, i) => (
                                            <Pagination.Item key={i} active={i === paginaActual} onClick={() => cargarUsuarios(i)}>
                                                {i + 1}
                                            </Pagination.Item>
                                        ))}
                                    </Pagination>
                                </div>
                            </Card.Body>
                        </Card>
                    </Col>
                </Row>
            </Container>
            <footer className="pt-4 pb-4 mt-5 border-top bg-light">
                <div className="container text-center">
                    <div className="row">
                        <div className="col-md-12">
                            <h6 className="text-uppercase fw-bold mb-2 text-secondary" style={{ fontSize: '0.85rem', letterSpacing: '1px' }}>
                                Sistema de Gestión de Tareas | Panel de Usuarios 
                            </h6>
                            <p className="small mb-2 text-muted">
                                <i className="bi bi-person-circle me-1"></i> Sesión: 
                                <span className="text-primary fw-semibold ms-1">
                                    {localStorage.getItem('usuario_nombre') || 'admin'}
                                </span>
                            </p>
                        </div>
                    </div>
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
        </div>
    );
};

export default Usuarios;