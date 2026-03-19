import React from 'react';
import { Formik, Form as FormikForm } from 'formik';
import api from '../servicios/api';
import { useNavigate } from 'react-router-dom';

// Estos Imports se necesitan para usar Bootstrap con React
import Form from 'react-bootstrap/Form';
import Button from 'react-bootstrap/Button';
import Card from 'react-bootstrap/Card';
import Container from 'react-bootstrap/Container';

function Login() {
    const navigate = useNavigate();

    return (
        <Container className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
            <Card style={{ width: '400px' }} className="shadow-lg border-0">
                <Card.Body className="p-4">
                    <h3 className="text-center mb-4 text-primary fw-bold">Bienvenido</h3>

                    <Formik
                        initialValues={{ usuario: '', contraseña: '' }}
                        onSubmit={async (values) => {
                            try {
                                // 1. Limpiamos espacios accidentales de los inputs
                                const usuarioLimpio = values.usuario.trim();
                                const claveLimpia = values.contraseña.trim();

                                // 2. Realizamos la petición GET directa al backend
                                // Esta ruta debe ser pública ahora que quitamos Spring Security
                                const response = await api.get(`/usuarios/buscarPorNombre?usuario=${usuarioLimpio}`);
                                const usuarioDB = response.data;

                                // 3. VALIDACIÓN MANUAL: Comparamos directamente los datos de la DB con los del Form
                                // Como ya quitaste el {noop} en MySQL, la comparación es directa
                                if (usuarioDB && usuarioDB.contraseña === claveLimpia) {
                                    
                                    // Guardamos los datos en el localStorage para mantener la "sesión"
                                    localStorage.setItem('usuario_nombre', usuarioDB.usuario);
                                    localStorage.setItem('usuario_rol', usuarioDB.rol);

                                    // Extraemos el ID del link 'self' (HATEOAS de Spring Data REST)
                                    if (usuarioDB._links?.self) {
                                        const id = usuarioDB._links.self.href.split('/').pop();
                                        localStorage.setItem('usuario_id', id);
                                    }

                                    // 4. DERIVACIÓN: Redirigimos a la pantalla principal [cite: 2026-01-23]
                                    navigate('/principal');
                                    
                                } else {
                                    alert("Usuario o contraseña incorrectos");
                                }

                            } catch (error) {
                                console.error("Error en el login:", error);
                                alert("Error: El usuario no existe o el servidor no responde");
                            }
                        }}
                    >
                        {({ handleSubmit, handleChange, values }) => (
                            <FormikForm onSubmit={handleSubmit}>

                                <Form.Group className="mb-3" controlId="formGroupUsuario">
                                    <Form.Label>Nombre de Usuario</Form.Label>
                                    <Form.Control
                                        type="text"
                                        name="usuario"
                                        placeholder="Ingrese su usuario"
                                        value={values.usuario}
                                        onChange={handleChange}
                                        required
                                    />
                                </Form.Group>

                                <Form.Group className="mb-4" controlId="formGroupPassword">
                                    <Form.Label>Contraseña</Form.Label>
                                    <Form.Control
                                        type="password"
                                        name="contraseña"
                                        placeholder="********"
                                        value={values.contraseña}
                                        onChange={handleChange}
                                        required
                                    />
                                </Form.Group>

                                <Button variant="primary" type="submit" className="w-100 fw-bold">
                                    Ingresar al Sistema
                                </Button>

                            </FormikForm>
                        )}
                    </Formik>

                </Card.Body>
            </Card>

            
        </Container >

        
    );
}

export default Login;