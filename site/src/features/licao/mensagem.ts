import { ApiError } from '@/services/http/apiClient';

const ERRO_GENERICO = 'Deu ruim aqui. Tenta de novo daqui a pouco.';

/** Texto de erro pra tela: o do servidor quando ele mandou um, senão o genérico. */
export const mensagem = (erro: unknown) => (erro instanceof ApiError ? erro.message : ERRO_GENERICO);
