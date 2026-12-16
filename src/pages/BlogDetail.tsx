import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { useBlog } from "@/hooks/useApi";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { isHtmlContent, sanitizeBlogHtml, stripHtml } from "@/lib/blogContent";

const SITE_URL = "https://www.goldstandardcars.co.ke";

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

const BlogDetail = () => {
  const { slug } = useParams<{ slug: string }>();
  const { data: blog, loading, error } = useBlog(slug || '', Boolean(slug));
  const [cursorPos, setCursorPos] = useState({ x: -200, y: -200 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setCursorPos({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-950 text-white">
        <Navigation />
        <div className="flex flex-col items-center justify-center py-32 gap-3">
          <div className="w-8 h-8 border-2 border-yellow-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-gray-400 text-sm">Loading article...</p>
        </div>
        <Footer />
      </div>
    );
  }

  if (error || !blog) {
    return (
      <div className="min-h-screen bg-gray-950 text-white">
        <Navigation />
        <div className="flex flex-col items-center justify-center py-32 gap-4 px-4">
          <div className="w-12 h-12 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center">
            <svg className="w-6 h-6 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
          <p className="text-gray-400 text-sm text-center">{error ? `Unable to load article.` : 'Article not found.'}</p>
          <Link to="/blog" className="px-5 py-2 rounded-full bg-yellow-500 text-black text-sm font-semibold hover:bg-yellow-400 transition-colors">
            Back to Blog
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  const canonicalUrl = `${SITE_URL}/blog/${blog.slug || blog.id}`;
  const metaDescription = stripHtml(blog.excerpt || blog.content).slice(0, 160);
  const socialImage = blog.featuredImage || `${SITE_URL}/logo-gold-standard-cars.png`;

  const blogPostingSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${canonicalUrl}#article`,
    "mainEntityOfPage": { "@type": "WebPage", "@id": canonicalUrl },
    "headline": blog.title,
    "description": metaDescription,
    "image": socialImage,
    "url": canonicalUrl,
    "datePublished": blog.createdAt,
    "dateModified": blog.updatedAt,
    ...(blog.tags?.length ? { "keywords": blog.tags.join(', ') } : {}),
    "author": {
      "@type": blog.author ? "Person" : "Organization",
      "name": blog.author || "Gold Standard Cars",
    },
    "publisher": {
      "@type": "Organization",
      "name": "Gold Standard Cars",
      "logo": { "@type": "ImageObject", "url": `${SITE_URL}/logo-gold-standard-cars.png` },
    },
    "isPartOf": { "@id": `${SITE_URL}/blog#blog` },
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": `${SITE_URL}/` },
      { "@type": "ListItem", "position": 2, "name": "Blog", "item": `${SITE_URL}/blog` },
      { "@type": "ListItem", "position": 3, "name": blog.title, "item": canonicalUrl },
    ],
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white overflow-x-hidden">
      <Helmet>
        <title>{`${blog.title} | Gold Standard Cars`}</title>
        <meta name="description" content={metaDescription} />
        <link rel="canonical" href={canonicalUrl} />
        <meta property="og:type" content="article" />
        <meta property="og:site_name" content="Gold Standard Cars" />
        <meta property="og:title" content={blog.title} />
        <meta property="og:description" content={metaDescription} />
        <meta property="og:url" content={canonicalUrl} />
        <meta property="og:image" content={socialImage} />
        <meta property="article:published_time" content={blog.createdAt} />
        <meta property="article:modified_time" content={blog.updatedAt} />
        {blog.author && <meta property="article:author" content={blog.author} />}
        {blog.tags?.map((tag) => (
          <meta key={tag} property="article:tag" content={tag} />
        ))}
        <meta name="twitter:card" content={blog.featuredImage ? "summary_large_image" : "summary"} />
        <meta name="twitter:title" content={blog.title} />
        <meta name="twitter:description" content={metaDescription} />
        <meta name="twitter:image" content={socialImage} />
        <script type="application/ld+json">{JSON.stringify(blogPostingSchema)}</script>
        <script type="application/ld+json">{JSON.stringify(breadcrumbSchema)}</script>
      </Helmet>

      {/* Cursor glow */}
      <div
        className="pointer-events-none fixed z-50 rounded-full blur-3xl opacity-20"
        style={{
          width: 400,
          height: 400,
          background: "radial-gradient(circle, rgba(234,179,8,0.6) 0%, transparent 70%)",
          transform: `translate(${cursorPos.x - 200}px, ${cursorPos.y - 200}px)`,
          top: 0,
          left: 0,
        }}
      />

      <Navigation />

      {/* Hero — featured image banner */}
      <section className="relative bg-gray-950 overflow-hidden">
        {blog.featuredImage ? (
          <div className="relative h-48 sm:h-64 md:h-80 w-full">
            <img
              src={blog.featuredImage}
              alt={blog.title}
              className="w-full h-full object-cover opacity-40"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-gray-950 via-gray-950/60 to-transparent" />
          </div>
        ) : (
          <div className="h-2 bg-gradient-to-r from-yellow-500/30 via-yellow-500/10 to-transparent" />
        )}
      </section>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 pb-16">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-gray-500 py-4 sm:py-5">
          <Link to="/" className="hover:text-yellow-400 transition-colors">Home</Link>
          <span>/</span>
          <Link to="/blog" className="hover:text-yellow-400 transition-colors">Blog</Link>
          <span>/</span>
          <span className="text-gray-400 truncate max-w-[180px] sm:max-w-xs">{blog.title}</span>
        </nav>

        <article>
          {/* Article header */}
          <header className="mb-6 sm:mb-8">
            {/* Tags */}
            {blog.tags && blog.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-3">
                {blog.tags.map((tag) => (
                  <span key={tag} className="px-2.5 py-0.5 rounded-full bg-yellow-500/10 text-yellow-400 text-xs font-semibold border border-yellow-500/20">
                    {tag}
                  </span>
                ))}
              </div>
            )}

            <h1 className="font-playfair text-2xl sm:text-3xl md:text-4xl font-bold text-white leading-tight mb-4">
              {blog.title}
            </h1>

            {/* Author + date row */}
            <div className="flex items-center gap-3 py-3 border-y border-white/10">
              <div className="w-9 h-9 rounded-full bg-yellow-500/20 border border-yellow-500/30 flex items-center justify-center text-yellow-400 text-sm font-bold flex-shrink-0">
                {(blog.author || 'G')[0].toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-white text-sm font-semibold">{blog.author || 'Gold Standard Cars'}</p>
                <time dateTime={blog.createdAt} className="text-gray-500 text-xs">
                  {formatDate(blog.createdAt)}
                </time>
              </div>
              <Link
                to="/blog"
                className="flex items-center gap-1.5 text-gray-400 hover:text-yellow-400 text-xs font-medium transition-colors touch-manipulation flex-shrink-0"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                All articles
              </Link>
            </div>
          </header>

          {/* Excerpt */}
          {blog.excerpt && (
            <p className="text-gray-300 text-base sm:text-lg leading-relaxed mb-6 sm:mb-8 font-medium border-l-2 border-yellow-500 pl-4">
              {stripHtml(blog.excerpt)}
            </p>
          )}

          {/* Featured image (if no banner was shown above) */}
          {blog.featuredImage && (
            <div className="mb-6 sm:mb-8 rounded-2xl overflow-hidden border border-white/10">
              <img
                src={blog.featuredImage}
                alt={blog.title}
                className="w-full object-cover max-h-80"
              />
            </div>
          )}

          {/* Body */}
          <div className="article-body">
            {isHtmlContent(blog.content) ? (
              <div
                className="prose prose-invert prose-sm sm:prose-base max-w-none
                  prose-headings:font-playfair prose-headings:text-white prose-headings:font-bold
                  prose-h2:text-xl sm:prose-h2:text-2xl prose-h2:mt-8 prose-h2:mb-3
                  prose-h3:text-lg prose-h3:mt-6 prose-h3:mb-2
                  prose-p:text-gray-300 prose-p:leading-7 prose-p:my-3
                  prose-ul:text-gray-300 prose-ol:text-gray-300
                  prose-li:my-1 prose-li:leading-relaxed
                  prose-strong:text-white prose-strong:font-semibold
                  prose-a:text-yellow-400 prose-a:no-underline hover:prose-a:underline
                  prose-blockquote:border-yellow-500 prose-blockquote:text-gray-300 prose-blockquote:bg-white/5 prose-blockquote:py-1 prose-blockquote:px-4 prose-blockquote:rounded-r-lg
                  prose-img:rounded-xl prose-img:border prose-img:border-white/10
                  prose-hr:border-white/10"
                dangerouslySetInnerHTML={{ __html: sanitizeBlogHtml(blog.content) }}
              />
            ) : (
              <div className="space-y-4 text-gray-300 text-sm sm:text-base leading-7">
                {blog.content.split(/\n\n+/).map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>
            )}
          </div>
        </article>

        {/* Footer row */}
        <div className="mt-10 sm:mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <Link
            to="/blog"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/10 border border-white/20 text-white text-sm font-semibold hover:bg-yellow-500 hover:border-yellow-500 hover:text-black transition-all touch-manipulation w-fit"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Blog
          </Link>
          <p className="text-gray-600 text-xs">
            Last updated <time dateTime={blog.updatedAt}>{formatDate(blog.updatedAt)}</time>
          </p>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default BlogDetail;
