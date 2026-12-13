import { DocumentoLegal } from '@/features/legal/DocumentoLegal';
import { cookies, privacidade, termos } from '@/features/legal/documentos';

export function TermosPage() {
  return <DocumentoLegal documento={termos} />;
}

export function PrivacidadePage() {
  return <DocumentoLegal documento={privacidade} />;
}

export function CookiesPage() {
  return <DocumentoLegal documento={cookies} />;
}
