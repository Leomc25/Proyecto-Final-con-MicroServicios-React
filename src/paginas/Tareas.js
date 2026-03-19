import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../servicios/api'; // Tu axios configurado
import { Container, Row, Col, Card, Form, Button, Table, Badge, Pagination } from 'react-bootstrap';
// Importación de íconos modernos de Lucide
import { Pencil, Trash2, AlertCircle, ClipboardX } from 'lucide-react';
import './Tareas.css'; 

function Tareas() {
    const navigate = useNavigate();
    const [tareas, setTareas] = useState([]);
    const [nombreUsuario, setNombreUsuario] = useState('');

    // --- ESTADOS PARA PAGINACIÓN ---
    const [infoPagina, setInfoPagina] = useState({ number: 0, totalPages: 0, totalElements: 0 });
    const TAMANO_PAGINA = 5; 

    // Estado para el formulario (Registro/Edición)
    const [formData, setFormData] = useState({ idTarea: '', titulo: '', estado: 'Pendiente' });
    const [editando, setEditando] = useState(false);

    useEffect(() => {
        const user = localStorage.getItem('usuario_nombre');
        if (!user) { navigate('/'); return; }
        setNombreUsuario(user);
        cargarTareas(0); 
    }, [navigate]);

    const cargarTareas = async (nroPagina = 0) => {
        const idU = localStorage.getItem('usuario_id');
        try {
            const response = await api.get(`/tareas-rest/search/porUsuario?id=${idU}&page=${nroPagina}&size=${TAMANO_PAGINA}&sort=id,desc`);
            const listaRaw = response.data._embedded.taskEntities;

            const listaConId = listaRaw.map(t => ({
                ...t,
                idTarea: t._links.self.href.split('/').pop()
            }));

            setTareas(listaConId);
            setInfoPagina(response.data.page); 
        } catch (error) {
            setTareas([]);
            setInfoPagina({ number: 0, totalPages: 0, totalElements: 0 });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const idUsuario = localStorage.getItem('usuario_id');

        try {
            if (editando) {
                await api.patch(`/tareas-rest/${formData.idTarea}`, {
                    titulo: formData.titulo,
                    estado: formData.estado
                });
            } else {
                await api.post('/tareas-rest', {
                    titulo: formData.titulo,
                    estado: formData.estado,
                    usuario: `http://localhost:8080/api/usuarios/${idUsuario}`
                });
            }

            setFormData({ idTarea: '', titulo: '', estado: 'Pendiente' });
            setEditando(false);
            await cargarTareas(infoPagina.number); 
            alert("¡Procesado con éxito!");
        } catch (error) {
            console.error("Error:", error);
            alert("Error al procesar la tarea.");
        }
    };

    const handleEliminar = async (id) => {
        if (window.confirm("¿Deseas eliminar esta tarea?")) {
            try {
                await api.delete(`/tareas-rest/${id}`);
                cargarTareas(infoPagina.number);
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

    // Generar items de paginación
    let items = [];
    for (let number = 0; number < infoPagina.totalPages; number++) {
        items.push(
            <Pagination.Item 
                key={number} 
                active={number === infoPagina.number}
                onClick={() => cargarTareas(number)}
            >
                {number + 1}
            </Pagination.Item>
        );
    }

    return (
        <div className="bg-light min-vh-100 pb-5">
            <nav className="navbar navbar-dark bg-primary shadow-sm mb-4">
                <Container>
                    <span className="navbar-brand mb-0 h1">Gestión de Tareas</span>
                    <Button variant="light" size="sm" onClick={() => navigate('/principal')}>Volver al Panel</Button>
                </Container>
            </nav>

            <Container>
                <Row className="g-4">
                    <Col md={4}>
                        <Card className="shadow-sm border-0">
                            <Card.Header className={`${editando ? 'bg-primary' : 'bg-success'} text-white`}>
                                <h5 className="mb-0">{editando ? 'Actualizar Tarea' : 'Registrar Tarea'}</h5>
                            </Card.Header>
                            <Card.Body>
                                <Form onSubmit={handleSubmit}>
                                    <Form.Group className="mb-3">
                                        <Form.Label className="fw-bold">Título</Form.Label>
                                        <Form.Control
                                            type="text"
                                            value={formData.titulo}
                                            onChange={(e) => setFormData({ ...formData, titulo: e.target.value })}
                                            placeholder="Ej: Revisar servidores"
                                            required
                                        />
                                    </Form.Group>
                                    <Form.Group className="mb-3">
                                        <Form.Label className="fw-bold">Estado</Form.Label>
                                        <Form.Select
                                            value={formData.estado}
                                            onChange={(e) => setFormData({ ...formData, estado: e.target.value })}
                                        >
                                            <option value="Pendiente">Pendiente</option>
                                            <option value="En Proceso">En Proceso</option>
                                            <option value="Completada">Completada</option>
                                            <option value="Abierto">Abierto</option>
                                            <option value="Escalado por tiempo">Escalado por tiempo</option>
                                            <option value="Cancelado">Cancelado</option>
                                        </Form.Select>
                                    </Form.Group>
                                    <Button type="submit" variant={editando ? 'primary' : 'success'} className="w-100 shadow-sm">
                                        {editando ? 'Actualizar Tarea' : 'Guardar Tarea'}
                                    </Button>
                                    {editando && (
                                        <Button variant="link" className="w-100 mt-2 text-decoration-none text-muted"
                                            onClick={() => { setEditando(false); setFormData({ idTarea: '', titulo: '', estado: 'Pendiente' }) }}>
                                            Cancelar Edición
                                        </Button>
                                    )}
                                </Form>
                            </Card.Body>
                        </Card>
                    </Col>

                    <Col md={8}>
                        <Card className="shadow-sm border-0">
                            <Card.Header className="bg-dark text-white d-flex justify-content-between align-items-center">
                                <h5 className="mb-0">Listado de Tareas</h5>
                                <Badge bg="secondary">{infoPagina.totalElements} registros</Badge>
                            </Card.Header>
                            <Card.Body className="p-0">
                                <Table hover responsive className="mb-0">
                                    <thead className="table-light">
                                        <tr>
                                            <th className="ps-3">ID</th>
                                            <th>Título</th>
                                            <th>Estado</th>
                                            <th className="text-center">Acciones</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {tareas.length > 0 ? (
                                            tareas.map((t) => (
                                                <tr key={t.idTarea} className="align-middle">
                                                    <td className="ps-3 fw-bold text-muted">{t.idTarea}</td>
                                                    <td>{t.titulo}</td>
                                                    <td>
                                                        <Badge className={`d-inline-flex align-items-center gap-1 p-2 ${
                                                            t.estado === 'Escalado por tiempo' ? 'bg-urgencia text-white' :
                                                            t.estado === 'Completada' ? 'bg-success' :
                                                            t.estado === 'Abierto' ? 'bg-info text-dark' :
                                                            t.estado === 'En Proceso' ? 'bg-warning text-dark' :
                                                            t.estado === 'Cancelado' ? 'bg-danger' : 'bg-secondary'
                                                        }`}>
                                                            {t.estado === 'Escalado por tiempo' && <AlertCircle size={14} />}
                                                            {t.estado}
                                                        </Badge>
                                                    </td>
                                                    <td>
                                                        {/* CONTENEDOR PADRE PARA EVITAR ERROR JSX */}
                                                        <div className="d-flex gap-2 justify-content-center">
                                                            <Button variant="outline-primary" size="sm" onClick={() => prepararEdicion(t)}>
                                                                <Pencil size={18} />
                                                            </Button>
                                                            <Button variant="outline-danger" size="sm" className="btn-vibrar" onClick={() => handleEliminar(t.idTarea)}>
                                                                <Trash2 size={18} />
                                                            </Button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="4" className="text-center text-muted py-5">
                                                    <ClipboardX size={40} className="mb-2" />
                                                    <p>No hay tareas en esta página.</p>
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </Table>
                            </Card.Body>
                            <Card.Footer className="bg-white d-flex justify-content-center py-3">
                                <Pagination className="mb-0 shadow-sm">
                                    <Pagination.First onClick={() => cargarTareas(0)} disabled={infoPagina.number === 0} />
                                    <Pagination.Prev onClick={() => cargarTareas(infoPagina.number - 1)} disabled={infoPagina.number === 0} />
                                    {items}
                                    <Pagination.Next onClick={() => cargarTareas(infoPagina.number + 1)} disabled={infoPagina.number === infoPagina.totalPages - 1 || infoPagina.totalPages === 0} />
                                    <Pagination.Last onClick={() => cargarTareas(infoPagina.totalPages - 1)} disabled={infoPagina.number === infoPagina.totalPages - 1 || infoPagina.totalPages === 0} />
                                </Pagination>
                            </Card.Footer>
                        </Card>
                    </Col>
                </Row>
            </Container>
            <footer className="pt-4 pb-4 mt-5 border-top bg-light text-center">
                <p className="small mb-2 text-muted">
                    Sesión: <span className="text-primary fw-semibold">{nombreUsuario || 'admin'}</span>
                </p>
                <p className="mt-3 mb-0" style={{ fontSize: '0.75rem', color: '#adb5bd' }}>
                    © 2026 Cibertec - Examen Capítulo 5
                </p>
            </footer>
        </div>
    );
}

export default Tareas;