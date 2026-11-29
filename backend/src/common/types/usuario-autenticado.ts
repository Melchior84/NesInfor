export type Perfil = 'ADMIN' | 'USUARIO';
export type Tema = 'claro' | 'escuro';

export interface UsuarioAutenticado {
  id: number;
  nome: string;
  nomeExibicao: string;
  email: string;
  perfil: Perfil;
  isAuditor: boolean;
  deveTrocarSenha: boolean;
  tema: Tema;
}
