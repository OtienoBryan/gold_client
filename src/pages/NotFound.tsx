import { useLocation, Link } from "react-router-dom";
import { useEffect } from "react";
import { Helmet } from "react-helmet-async";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <>
      <Helmet>
        <title>Page Not Found — Gold Standard Cars</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <div className="flex min-h-screen items-center justify-center bg-gray-950">
        <div className="text-center px-4">
          <p className="text-yellow-500 text-xs font-bold tracking-widest uppercase mb-3">Gold Standard Cars</p>
          <h1 className="mb-3 text-6xl font-black text-white">404</h1>
          <p className="mb-6 text-lg text-gray-400">Oops — this page doesn't exist.</p>
          <Link to="/" className="inline-flex items-center gap-2 bg-yellow-500 hover:bg-yellow-400 text-black font-semibold px-6 py-2.5 rounded-full transition-colors text-sm">
            Back to Home
          </Link>
        </div>
      </div>
    </>
  );
};

export default NotFound;
