import React, { useState, useEffect } from 'react';
import { Container, Navbar, Form, Button, InputGroup, Row, Col, Table, Card, Badge, Spinner } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import api from '../servicios/api';

const Auditoria = () => {
    const navigate = useNavigate();
    const [logs, setLogs] = useState([]);
    const [busquedaOperacion, setBusquedaOperacion] = useState('');
    const [busquedaUsuario, setBusquedaUsuario] = useState('');
    const [cargando, setCargando] = useState(false);

    const usuarioSesion = localStorage.getItem('usuario_nombre') || 'Admin';

    const cargarLogs = async () => {
        setCargando(true);
        try {
            let url = '/auditoria?size=100&sort=fechaHora,desc';

            if (busquedaUsuario) {
                url = `/auditoria/search/buscarPorUsuario?id=${busquedaUsuario}`;
            } else if (busquedaOperacion) {
                url = `/auditoria/search/buscarPorOperacion?operacion=${busquedaOperacion}`;
            }

            const res = await api.get(url);

            if (res.data._embedded && res.data._embedded.auditoriaEntities) {
                setLogs(res.data._embedded.auditoriaEntities);
            } else if (res.data._embedded && res.data._embedded.auditorias) {
                setLogs(res.data._embedded.auditorias);
            } else {
                setLogs([]);
            }
        } catch (error) {
            console.error("Error al obtener auditoría:", error);
            setLogs([]);
        } finally {
            setCargando(false);
        }
    };

    useEffect(() => {
        cargarLogs();
    }, []);

    const handleSubmit = (e) => {
        e.preventDefault();
        cargarLogs();
    };

    const limpiarFiltros = () => {
        setBusquedaOperacion('');
        setBusquedaUsuario('');
        setTimeout(() => cargarLogs(), 100);
    };

    return (
        <div className="bg-light min-vh-100 d-flex flex-column">
            <Navbar className="bg-white shadow-sm px-4 py-3 mb-4 sticky-top">
                <Navbar.Brand className="fw-bold text-primary d-none d-md-block">
                    <i className="bi bi-shield-lock-fill me-2"></i> AUDITORÍA
                </Navbar.Brand>

                <Form className="ms-auto" onSubmit={handleSubmit}>
                    <Row className="g-2">
                        <Col xs="auto">
                            <InputGroup size="sm">
                                <InputGroup.Text className="bg-light"><i className="bi bi-gear"></i></InputGroup.Text>
                                <Form.Control
                                    placeholder="Operación..."
                                    value={busquedaOperacion}
                                    onChange={(e) => setBusquedaOperacion(e.target.value)}
                                />
                            </InputGroup>
                        </Col>
                        <Col xs="auto">
                            <InputGroup size="sm">
                                <InputGroup.Text className="bg-light"><i className="bi bi-person"></i></InputGroup.Text>
                                <Form.Control
                                    placeholder="ID Usuario..."
                                    value={busquedaUsuario}
                                    onChange={(e) => setBusquedaUsuario(e.target.value)}
                                />
                            </InputGroup>
                        </Col>
                        <Col xs="auto">
                            <Button type="submit" variant="primary" size="sm" className="px-3">
                                <i className="bi bi-search"></i>
                            </Button>
                        </Col>
                        <Col xs="auto">
                            <Button variant="outline-danger" size="sm" onClick={limpiarFiltros}>
                                <i className="bi bi-x-circle"></i>
                            </Button>
                        </Col>
                        <Col xs="auto">
                            <Button variant="outline-secondary" size="sm" onClick={() => navigate('/principal')}>
                                Volver
                            </Button>
                        </Col>
                    </Row>
                </Form>
            </Navbar>

            <Container className="flex-grow-1">
                <Card className="border-0 shadow-sm rounded-3 overflow-hidden">
                    <Card.Body className="p-0">
                        <Table hover responsive className="mb-0 align-middle text-center">
                            <thead className="bg-dark text-white">
                                <tr>
                                    <th className="py-3">ID</th>
                                    <th>Fecha y Hora</th>
                                    <th>Usuario</th>
                                    <th>Operación Realizada</th>
                                    <th>Rendimiento</th>
                                </tr>
                            </thead>
                            <tbody>
                                {cargando ? (
                                    <tr>
                                        <td colSpan="5" className="py-5">
                                            <Spinner animation="border" variant="primary" /><br />
                                            <small className="text-muted mt-2">Consultando registros...</small>
                                        </td>
                                    </tr>
                                ) : logs.length > 0 ? (
                                    logs.map((log, index) => (
                                        <tr key={log.idauditoria || index}>
                                            <td className="text-muted fw-bold">
                                                {log.idauditoria ? `#${log.idauditoria}` : index + 1}
                                            </td>
                                            <td>
                                                <div className="small">{new Date(log.fechaHora).toLocaleDateString()}</div>
                                                <div className="fw-bold">{new Date(log.fechaHora).toLocaleTimeString()}</div>
                                            </td>
                                            { }
                                            <td>
                                                <Badge bg="light" text="dark" className="border px-3 py-2 shadow-sm">
                                                    <i className="bi bi-person-circle me-1 text-primary"></i>
                                                    {(() => {
                                                        // 1. Intentamos obtener el nombre del objeto usuario (Estructura estándar)
                                                        if (log.usuario && log.usuario.usuario) {
                                                            return <span className="fw-bold">{log.usuario.usuario}</span>;
                                                        }

                                                        // 2. Por si el backend envía el nombre directamente en un campo plano
                                                        if (log.usuarioNombre) {
                                                            return <span className="fw-bold">{log.usuarioNombre}</span>;
                                                        }

                                                        // 3. Caso especial: Si el login fue exitoso pero el objeto no se vinculó a tiempo
                                                        if (log.operacion === 'INICIÓ SESIÓN' || log.operacion === 'VALIDARLOGIN') {
                                                            return <span className="text-primary fw-bold">USUARIO NUEVO</span>;
                                                        }

                                                        // 4. Respaldo final si todo lo anterior falla
                                                        return <span className="text-muted italic">SISTEMA</span>;
                                                    })()}
                                                </Badge>
                                            </td>
                                            <td>
                                                <span className="text-uppercase small fw-semibold text-secondary">
                                                    { }
                                                    {log.operacion}
                                                </span>
                                            </td>
                                            <td>
                                                <Badge bg={log.milisegundos > 500 ? 'warning' : 'success'} pill>
                                                    {log.milisegundos ? `${log.milisegundos} ms` : '0 ms'}
                                                </Badge>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="5" className="py-5 text-muted">
                                            <i className="bi bi-info-circle fs-2"></i><br />
                                            No se encontraron registros de auditoría.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </Table>
                    </Card.Body>
                </Card>
            </Container>

            <footer className="py-4 mt-5 border-top bg-white">
                <Container className="text-center">
                    <h6 className="text-uppercase fw-bold mb-2 text-secondary small">
                        Sistema de Gestión - Módulo de Auditoría AOP
                    </h6>
                    <p className="small mb-2 text-muted">
                        <i className="bi bi-person-badge me-1"></i> Auditor actual:
                        <span className="text-primary fw-bold ms-1">{usuarioSesion}</span>
                    </p>
                    <div className="d-flex justify-content-center gap-3">
                        <small className="badge bg-light text-dark border">Spring Boot</small>
                        <small className="badge bg-light text-dark border">React JS</small>
                        <small className="badge bg-light text-dark border">AspectJ</small>
                    </div>
                    <p className="mt-3 mb-0 text-muted" style={{ fontSize: '0.7rem' }}>
                        © 2026 Examen Capitulo 5 - Cibertec
                    </p>
                </Container>
            </footer>
        </div>
    );
};

export default Auditoria;