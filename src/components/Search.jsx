import { useState } from 'react';
import { Button, Form } from 'react-bootstrap';

export default function Search() {
  // Um único estado guarda os valores de todos os campos
  const [form, setForm] = useState({ query: '', description: '' });

  // Uma única função para todos os campos: usa o "name" do campo digitado
  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((anterior) => ({ ...anterior, [name]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault(); // evita recarregar a página
    alert(`Você pesquisou por ${form.query}, ${form.description}`);
  };

  return (
    <Form onSubmit={handleSubmit}>
      <Form.Group className="mb-3" controlId="query">
        <Form.Label>Consulta</Form.Label>
        <Form.Control
          type="text"
          name="query"
          value={form.query}
          onChange={handleChange}
        />
      </Form.Group>

      <Form.Group className="mb-3" controlId="description">
        <Form.Label>Descrição</Form.Label>
        <Form.Control
          type="text"
          name="description"
          value={form.description}
          onChange={handleChange}
        />
      </Form.Group>

      <Button type="submit">Submit</Button>
    </Form>
  );
}