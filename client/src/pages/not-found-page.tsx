import {Link} from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div
      className="flex flex-col items-center justify-center min-h-screen bg-background text-foreground text-center px-6">
      <h1 className="text-6xl font-bold mb-4 animate-bounce">
        404
      </h1>
      <p className="text-2xl mb-6 text-foreground/90">
        Ops! A página que você está procurando não foi encontrada.
      </p>
      <p className="text-lg mb-8 text-foreground/70">
        Mas não se preocupe, vamos te levar de volta.
      </p>
      <Link
        to="/app/quotations"
        className="bg-sidebar-primary font-semibold py-2 px-6 rounded-full text-xl transition duration-300 transform hover:scale-105 hover:bg-red-600"
      >
        Voltar para a página inicial
      </Link>
    </div>
  );
}
