
import * as yup from 'yup';

export const instituicaoSchema = yup.object({
  no_entidade: yup
    .string()
    .trim()
    .required('Informe o nome da instituição'),

  co_entidade: yup
    .number()
    .typeError('Informe um código válido')
    .required('Informe o código da instituição'),

  no_uf: yup
    .string()
    .required('Selecione uma UF'),

  sg_uf: yup
    .string()
    .required('Selecione uma UF'),

  co_uf: yup
    .number()
    .typeError('Selecione uma UF')
    .required('Selecione uma UF'),

  no_municipio: yup
    .string()
    .required('Selecione um município'),

  co_municipio: yup
    .number()
    .typeError('Selecione um município')
    .required('Selecione um município'),

  nu_ano_censo: yup
    .number()
    .typeError('Informe um ano válido')
    .integer('O ano deve ser um número inteiro')
    .min(2000, 'Informe um ano válido')
    .required('Informe o ano do Censo'),

  qt_mat_bas: yup
    .number()
    .typeError('Informe uma quantidade válida')
    .integer('Informe um número inteiro')
    .min(0, 'A quantidade não pode ser negativa')
    .required('Informe a quantidade de matrículas')
});
