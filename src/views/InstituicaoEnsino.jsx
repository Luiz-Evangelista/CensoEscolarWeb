
import { useEffect, useState } from 'react';
import {
  Alert,
  Button,
  Modal,
  OverlayTrigger,
  Spinner,
  Table,
  Tooltip
} from 'react-bootstrap';
import { FaPlus, FaTrash, FaEdit } from 'react-icons/fa';
import { formatarNumero, rankingPorMatriculas } from '../utils/dados';
import Search from '../components/Search';

const API_URL = 'http://localhost:5000/instituicoesensino';

const InstituicaoEnsino = () => {
  const [instituicoesEnsino, setInstituicoesEnsino] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);
  const [mostrarModal, setMostrarModal] = useState(false);
  const [instituicaoEditando, setInstituicaoEditando] = useState(null);

  // Busca as instituições cadastradas na API
  const carregarInstituicoes = () => {
    fetch(API_URL)
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Status ${response.status}`);
        }
        return response.json();
      })
      .then((dados) => setInstituicoesEnsino(dados))
      .catch((error) => {
        console.error('Erro ao buscar as instituições:', error);
        setErro('Não foi possível carregar as instituições.');
      })
      .finally(() => setCarregando(false));
  };

  useEffect(() => {
    carregarInstituicoes();
  }, []);

  // Seleciona as dez instituições com mais matrículas
  const top10 = rankingPorMatriculas(instituicoesEnsino, 10);

  // Abre o modal para cadastrar uma nova instituição
  const abrirCadastro = () => {
    setInstituicaoEditando(null);
    setMostrarModal(true);
  };

  // Abre o modal com os dados da instituição selecionada
  const abrirEdicao = (instituicao) => {
    setInstituicaoEditando(instituicao);
    setMostrarModal(true);
  };

  // Fecha o modal e limpa a instituição em edição
  const fecharModal = () => {
    setMostrarModal(false);
    setInstituicaoEditando(null);
  };

  // Cadastra uma instituição ou atualiza os dados existentes
  const salvarInstituicao = async (dados) => {
    const editando = Boolean(instituicaoEditando);

    const url = editando
      ? `${API_URL}/${instituicaoEditando.id}`
      : API_URL;

    const response = await fetch(url, {
      method: editando ? 'PUT' : 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(editando ? { ...instituicaoEditando, ...dados } : dados)
    });

    if (!response.ok) {
      throw new Error('Não foi possível salvar a instituição.');
    }

    const instituicaoSalva = await response.json();

    // Atualiza a lista local após a resposta da API
    if (editando) {
      setInstituicoesEnsino((anteriores) =>
        anteriores.map((ie) =>
          ie.id === instituicaoSalva.id ? instituicaoSalva : ie
        )
      );
    } else {
      setInstituicoesEnsino((anteriores) => [
        ...anteriores,
        instituicaoSalva
      ]);
    }

    setErro(null);
    fecharModal();
  };

  // Remove uma instituição após confirmação
  const removerHandleClick = (id) => {
    if (!window.confirm('Deseja realmente remover esta Instituição de Ensino?')) {
      return;
    }

    fetch(`${API_URL}/${id}`, {
      method: 'DELETE'
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Status ${response.status}`);
        }

        setInstituicoesEnsino((anteriores) =>
          anteriores.filter((ie) => ie.id !== id)
        );

        setErro(null);
      })
      .catch((error) => {
        console.error('Erro ao remover a instituição:', error);
        setErro('Não foi possível remover a instituição.');
      });
  };

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mt-4 mb-3">
        <h2 className="m-0" style={{ color: 'black' }}>
          Instituições de Ensino
        </h2>

        <Button
          variant="success"
          aria-label="Adicionar"
          onClick={abrirCadastro}
        >
          <FaPlus />
        </Button>
      </div>

      <p>
        As 10 instituições de ensino com maior número de matrículas na Paraíba.
      </p>

      {erro && (
        <Alert variant="danger" dismissible onClose={() => setErro(null)}>
          {erro}
        </Alert>
      )}

      {carregando ? (
        <div className="text-center my-5">
          <Spinner animation="border" />
        </div>
      ) : (
        <Table striped bordered hover responsive>
          <thead>
            <tr>
              <th>Posição</th>
              <th>Código</th>
              <th>Nome da escola</th>
              <th>Município</th>
              <th>Total de matrículas</th>
              <th>Infantil</th>
              <th>Fundamental</th>
              <th>Médio</th>
              <th>Ações</th>
            </tr>
          </thead>

          <tbody>
            {top10.map((ie) => (
              <tr key={ie.id}>
                <td>{ie.posicao}º</td>
                <td>{ie.co_entidade}</td>
                <td>{ie.no_entidade}</td>
                <td>{ie.no_municipio}</td>
                <td>{formatarNumero(ie.qt_mat_bas)}</td>
                <td>{formatarNumero(ie.qt_mat_inf)}</td>
                <td>{formatarNumero(ie.qt_mat_fund)}</td>
                <td>{formatarNumero(ie.qt_mat_med)}</td>

                <td>
                  <div className="d-flex gap-2">
                    <OverlayTrigger
                      placement="top"
                      overlay={<Tooltip>Editar</Tooltip>}
                    >
                      <Button
                        variant="warning"
                        size="sm"
                        onClick={() => abrirEdicao(ie)}
                      >
                        <FaEdit />
                      </Button>
                    </OverlayTrigger>

                    <OverlayTrigger
                      placement="top"
                      overlay={<Tooltip>Remover</Tooltip>}
                    >
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => removerHandleClick(ie.id)}
                      >
                        <FaTrash />
                      </Button>
                    </OverlayTrigger>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}

      {/* Modal utilizado para cadastrar e editar instituições */}
      <Modal show={mostrarModal} onHide={fecharModal}>
        <Modal.Header closeButton>
          <Modal.Title>
            {instituicaoEditando
              ? 'Editar Instituição de Ensino'
              : 'Adicionar Instituição de Ensino'}
          </Modal.Title>
        </Modal.Header>

        <Modal.Body>
          <Search
            key={instituicaoEditando?.id || 'novo'}
            initialValues={instituicaoEditando || undefined}
            onSubmit={salvarInstituicao}
          />
        </Modal.Body>

        <Modal.Footer>
          <Button variant="danger" onClick={fecharModal}>
            Cancelar
          </Button>

          <Button
            variant="success"
            type="submit"
            form="formInstituicao"
          >
            {instituicaoEditando ? 'Salvar alterações' : 'Adicionar'}
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default InstituicaoEnsino;
