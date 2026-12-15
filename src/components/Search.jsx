
import { useEffect, useState } from 'react';
import { Form, Alert, Spinner } from 'react-bootstrap';
import { useFormik } from 'formik';
import { instituicaoSchema } from '../schemas/instituicaoSchema';

const API_URL = 'http://localhost:5000';

// Valores utilizados ao abrir o formulário para um novo cadastro
const valoresIniciais = {
  no_entidade: '',
  co_entidade: '',
  no_uf: '',
  sg_uf: '',
  co_uf: '',
  no_municipio: '',
  co_municipio: '',
  nu_ano_censo: 2025,
  qt_mat_bas: ''
};

export default function Search({ onSubmit, initialValues = valoresIniciais }) {
  const [estados, setEstados] = useState([]);
  const [municipios, setMunicipios] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erroApi, setErroApi] = useState('');
  const [erroEnvio, setErroEnvio] = useState('');

  // Busca os estados e municípios disponibilizados pelo DataApp
  useEffect(() => {
    Promise.all([
      fetch(`${API_URL}/estados`).then((response) => {
        if (!response.ok) {
          throw new Error('Erro ao buscar estados');
        }
        return response.json();
      }),
      fetch(`${API_URL}/municipios`).then((response) => {
        if (!response.ok) {
          throw new Error('Erro ao buscar municípios');
        }
        return response.json();
      })
    ])
      .then(([dadosEstados, dadosMunicipios]) => {
        // Mantém somente a Paraíba na lista de estados
        const paraiba = dadosEstados.filter(
          (estado) => estado.sigla === 'PB'
        );

        setEstados(paraiba);

        // Mantém somente os municípios pertencentes à Paraíba
        const municipiosPB = dadosMunicipios.filter(
          (municipio) =>
            Number(municipio.uf_id) === Number(paraiba[0]?.id)
        );

        setMunicipios(municipiosPB);
      })
      .catch((error) => {
        console.error('Erro ao carregar dados:', error);
        setErroApi('Não foi possível carregar estados e municípios.');
      })
      .finally(() => setCarregando(false));
  }, []);

  // Configura os campos, as validações e o envio do formulário
  const formik = useFormik({
    initialValues: { ...valoresIniciais, ...initialValues },
    enableReinitialize: true,
    validationSchema: instituicaoSchema,

    onSubmit: async (valores) => {
      // Converte os campos numéricos antes de enviar para a API
      const dados = {
        ...valores,
        co_entidade: Number(valores.co_entidade),
        co_uf: Number(valores.co_uf),
        co_municipio: Number(valores.co_municipio),
        nu_ano_censo: Number(valores.nu_ano_censo),
        qt_mat_bas: Number(valores.qt_mat_bas)
      };

      try {
        setErroEnvio('');
        await onSubmit(dados);
      } catch (error) {
        setErroEnvio(
          error.message || 'Não foi possível salvar a instituição.'
        );
      }
    }
  });

  // Mostra somente os municípios pertencentes à UF selecionada
  const municipiosFiltrados = municipios.filter(
    (municipio) =>
      Number(municipio.uf_id) === Number(formik.values.co_uf)
  );

  // Verifica se o campo foi preenchido e possui algum erro
  const campoInvalido = (campo) =>
    formik.touched[campo] && formik.errors[campo];

  if (carregando) {
    return (
      <div className="text-center">
        <Spinner animation="border" />
        <p>Carregando estados e municípios...</p>
      </div>
    );
  }

  return (
    <Form id="formInstituicao" onSubmit={formik.handleSubmit}>
      {erroApi && <Alert variant="danger">{erroApi}</Alert>}
      {erroEnvio && <Alert variant="danger">{erroEnvio}</Alert>}

      <Form.Group className="mb-3">
        <Form.Label>Nome da instituição</Form.Label>
        <Form.Control
          type="text"
          name="no_entidade"
          value={formik.values.no_entidade}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          isInvalid={campoInvalido('no_entidade')}
        />
        <Form.Control.Feedback type="invalid">
          {formik.errors.no_entidade}
        </Form.Control.Feedback>
      </Form.Group>

      <Form.Group className="mb-3">
        <Form.Label>Código da instituição</Form.Label>
        <Form.Control
          type="number"
          name="co_entidade"
          value={formik.values.co_entidade}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          isInvalid={campoInvalido('co_entidade')}
        />
        <Form.Control.Feedback type="invalid">
          {formik.errors.co_entidade}
        </Form.Control.Feedback>
      </Form.Group>

      <Form.Group className="mb-3">
        <Form.Label>Estado (UF)</Form.Label>
        <Form.Select
          name="co_uf"
          value={formik.values.co_uf}
          onChange={(event) => {
            const uf = estados.find(
              (estado) => Number(estado.id) === Number(event.target.value)
            );

            // Atualiza os dados da UF e limpa o município anterior
            formik.setValues({
              ...formik.values,
              co_uf: uf ? uf.id : '',
              no_uf: uf ? uf.nome : '',
              sg_uf: uf ? uf.sigla : '',
              no_municipio: '',
              co_municipio: ''
            });
          }}
          onBlur={formik.handleBlur}
          isInvalid={campoInvalido('co_uf')}
        >
          <option value="">Selecione um estado</option>

          {estados.map((estado) => (
            <option key={estado.id} value={estado.id}>
              {estado.nome} ({estado.sigla})
            </option>
          ))}
        </Form.Select>
        <Form.Control.Feedback type="invalid">
          {formik.errors.co_uf}
        </Form.Control.Feedback>
      </Form.Group>

      <Form.Group className="mb-3">
        <Form.Label>Município</Form.Label>
        <Form.Select
          name="co_municipio"
          value={formik.values.co_municipio}
          disabled={!formik.values.co_uf}
          onChange={(event) => {
            const municipio = municipiosFiltrados.find(
              (item) => Number(item.id) === Number(event.target.value)
            );

            // Guarda o nome e o código do município selecionado
            formik.setValues({
              ...formik.values,
              co_municipio: municipio ? municipio.id : '',
              no_municipio: municipio ? municipio.nome : ''
            });
          }}
          onBlur={formik.handleBlur}
          isInvalid={campoInvalido('co_municipio')}
        >
          <option value="">Selecione um município</option>

          {municipiosFiltrados.map((municipio) => (
            <option key={municipio.id} value={municipio.id}>
              {municipio.nome}
            </option>
          ))}
        </Form.Select>
        <Form.Control.Feedback type="invalid">
          {formik.errors.co_municipio}
        </Form.Control.Feedback>
      </Form.Group>

      <Form.Group className="mb-3">
        <Form.Label>Ano do Censo</Form.Label>
        <Form.Control
          type="number"
          name="nu_ano_censo"
          value={formik.values.nu_ano_censo}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          isInvalid={campoInvalido('nu_ano_censo')}
        />
        <Form.Control.Feedback type="invalid">
          {formik.errors.nu_ano_censo}
        </Form.Control.Feedback>
      </Form.Group>

      <Form.Group className="mb-3">
        <Form.Label>Total de matrículas básicas</Form.Label>
        <Form.Control
          type="number"
          name="qt_mat_bas"
          value={formik.values.qt_mat_bas}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          isInvalid={campoInvalido('qt_mat_bas')}
        />
        <Form.Control.Feedback type="invalid">
          {formik.errors.qt_mat_bas}
        </Form.Control.Feedback>
      </Form.Group>
    </Form>
  );
}
