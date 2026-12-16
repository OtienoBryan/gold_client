import { useMemo, useState, useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { useBlogs } from "@/hooks/useApi";
import { BlogPost } from "@/services/api";
import { stripHtml } from "@/lib/blogContent";

const SITE_URL = "https://www.goldstandardcars.co.ke";

const formatCardDate = (date: string) =>
  new Date(date)
    .toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })
    .toUpperCase();

const Blog = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [cursorPos, setCursorPos] = useState({ x: -200, y: -200 });
  const { data: blogPosts, loading, error } = useBlogs();

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setCursorPos({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  const filteredPosts = useMemo(() => {
    const query = searchQuery.toLowerCase().trim();
    if (!blogPosts || !blogPosts.length) return [];
    if (!query) return blogPosts;

    return blogPosts.filter((post) =>
      post.title?.toLowerCase().includes(query) ||
      post.excerpt?.toLowerCase().includes(query) ||
      post.content?.toLowerCase().includes(query) ||
      post.author?.toLowerCase().includes(query) ||
      post.tags?.join(' ').toLowerCase().includes(query)
    );
  }, [searchQuery, blogPosts]);

  const blogSchema = useMemo(() => ({
    "@context": "https://schema.org",
    "@type": "Blog",
    "@id": `${SITE_URL}/blog#blog`,
    "name": "Gold Standard Cars Blog",
    "description": "Car buying guides, maintenance tips, and automotive insights from Gold Standard Cars Kenya.",
    "url": `${SITE_URL}/blog`,
    "publisher": { "@id": `${SITE_URL}/#organization` },
    "blogPost": (blogPosts || []).slice(0, 20).map((post: BlogPost) => ({
      "@type": "BlogPosting",
      "headline": post.title,
      "url": `${SITE_URL}/blog/${post.slug || post.id}`,
      "datePublished": post.createdAt,
      "dateModified": post.updatedAt,
      ...(post.excerpt ? { "description": stripHtml(post.excerpt).slice(0, 160) } : {}),
      ...(post.featuredImage ? { "image": post.featuredImage } : {}),
      "author": {
        "@type": post.author ? "Person" : "Organization",
        "name": post.author || "Gold Standard Cars",
      },
    })),
  }), [blogPosts]);

  const breadcrumbSchema = useMemo(() => ({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": `${SITE_URL}/` },
      { "@type": "ListItem", "position": 2, "name": "Blog", "item": `${SITE_URL}/blog` },
    ],
  }), []);

  const featuredPost = filteredPosts[0];
  const remainingPosts = filteredPosts.slice(1);

  return (
    <div className="min-h-screen bg-gray-950 text-white overflow-x-hidden">
      <Helmet>
        <title>Car Buying Guides, Tips & Automotive Insights | Gold Standard Cars Blog</title>
        <meta name="description" content="Read the Gold Standard Cars blog for expert car buying guides, vehicle reviews, maintenance tips, and automotive insights. Helping Kenyan buyers make smarter vehicle decisions." />
        <meta name="keywords" content="car buying guide Kenya, used car tips Nairobi, automotive blog Kenya, best cars to buy Kenya, car review Nairobi, vehicle maintenance tips Kenya, Gold Standard Cars blog" />
        <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
        <link rel="canonical" href={`${SITE_URL}/blog`} />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="Gold Standard Cars" />
        <meta property="og:title" content="Car Buying Guides & Automotive Insights — Gold Standard Cars Blog" />
        <meta property="og:description" content="Expert car buying guides, vehicle reviews and automotive tips from Gold Standard Cars — Nairobi's premium car dealership." />
        <meta property="og:url" content={`${SITE_URL}/blog`} />
        <meta property="og:image" content={`${SITE_URL}/logo.png`} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Gold Standard Cars Blog — Automotive Guides & Tips" />
        <meta name="twitter:description" content="Car buying guides, vehicle reviews and maintenance tips from Gold Standard Cars Kenya." />
        <script type="application/ld+json">{JSON.stringify(blogSchema)}</script>
        <script type="application/ld+json">{JSON.stringify(breadcrumbSchema)}</script>
      </Helmet>

      {/* Cursor glow */}
      <div
        className="pointer-events-none fixed z-50 rounded-full blur-3xl opacity-20 transition-opacity duration-300"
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

      {/* Hero */}
      <section className="relative bg-gray-950 border-b border-white/10 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(234,179,8,0.08),transparent_60%)]" />
        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-4 sm:py-5">
          <p className="text-yellow-500 text-xs font-bold tracking-widest uppercase mb-2">Gold Standard Cars</p>
          <h1 className="font-playfair text-3xl sm:text-4xl md:text-5xl font-bold text-white leading-tight mb-3">
            The Driver's Journal
          </h1>
          <p className="text-gray-400 text-xs sm:text-sm max-w-xl mb-4 sm:mb-5">
            Expert guides, buying tips, and automotive insights from our team.
          </p>

          {/* Search */}
          <div className="relative w-full sm:max-w-sm">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              id="blog-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search articles..."
              className="w-full pl-9 pr-4 py-2.5 rounded-full bg-white/10 border border-white/20 text-white placeholder-gray-500 text-sm outline-none focus:border-yellow-500/60 focus:bg-white/15 transition-all"
            />
          </div>
        </div>
      </section>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-5 sm:py-8">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <div className="w-8 h-8 border-2 border-yellow-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-gray-400 text-sm">Loading articles...</p>
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-8 text-center text-red-400">
            Failed to load blog posts.
          </div>
        ) : filteredPosts.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-white/5 p-12 text-center">
            <p className="text-gray-400 text-sm">No articles matched your search.</p>
          </div>
        ) : (
          <>
            {/* Featured post — only show when not searching */}
            {!searchQuery && featuredPost && (
              <div className="mb-8 sm:mb-10">
                <p className="text-yellow-500 text-xs font-bold tracking-widest uppercase mb-3">Featured Article</p>
                <Link
                  to={`/blog/${featuredPost.slug || featuredPost.id}`}
                  className="group relative flex flex-col md:flex-row rounded-2xl overflow-hidden border border-white/10 bg-gray-900 hover:border-yellow-500/30 transition-all touch-manipulation"
                >
                  {/* Image */}
                  <div className="w-full md:w-1/2 aspect-[16/7] sm:aspect-[16/9] md:aspect-auto md:min-h-[280px] overflow-hidden bg-gray-800 flex-shrink-0">
                    {featuredPost.featuredImage ? (
                      <img
                        src={featuredPost.featuredImage}
                        alt={featuredPost.title}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-800 to-gray-900">
                        <svg className="w-16 h-16 text-yellow-500/20" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.5 16c-.83 0-1.5-.67-1.5-1.5S5.67 13 6.5 13s1.5.67 1.5 1.5S7.33 16 6.5 16zm11 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM5 11l1.5-4.5h11L19 11H5z"/>
                        </svg>
                      </div>
                    )}
                  </div>

                  {/* Content */}
                  <div className="flex flex-col justify-center p-4 sm:p-6 md:p-8 md:w-1/2">
                    <div className="flex items-center gap-2 mb-2 sm:mb-3">
                      {featuredPost.tags?.slice(0, 2).map((tag) => (
                        <span key={tag} className="px-2.5 py-0.5 rounded-full bg-yellow-500/10 text-yellow-400 text-xs font-semibold border border-yellow-500/20">
                          {tag}
                        </span>
                      ))}
                    </div>
                    <h2 className="font-playfair text-lg sm:text-2xl md:text-3xl font-bold text-white leading-tight mb-2 sm:mb-3 group-hover:text-yellow-400 transition-colors">
                      {featuredPost.title}
                    </h2>
                    <p className="text-gray-400 text-xs sm:text-sm leading-relaxed line-clamp-2 sm:line-clamp-3 mb-3 sm:mb-4">
                      {stripHtml(featuredPost.excerpt || featuredPost.content || '').slice(0, 200)}
                    </p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-yellow-500/20 flex items-center justify-center text-yellow-400 text-xs font-bold">
                          {(featuredPost.author || 'G')[0].toUpperCase()}
                        </div>
                        <div>
                          <p className="text-white text-xs font-semibold">{featuredPost.author || 'Gold Standard'}</p>
                          <time dateTime={featuredPost.createdAt} className="text-gray-500 text-[11px]">
                            {formatCardDate(featuredPost.createdAt)}
                          </time>
                        </div>
                      </div>
                      <span className="text-yellow-500 text-xs sm:text-sm font-semibold flex items-center gap-1">
                        Read
                        <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                        </svg>
                      </span>
                    </div>
                  </div>
                </Link>
              </div>
            )}

            {/* Post grid */}
            {(searchQuery ? filteredPosts : remainingPosts).length > 0 && (
              <>
                {!searchQuery && (
                  <p className="text-gray-500 text-xs font-bold tracking-widest uppercase mb-4">More Articles</p>
                )}
                <div className="flex flex-col sm:grid sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">
                  {(searchQuery ? filteredPosts : remainingPosts).map((post: BlogPost) => (
                    <article key={post.id} className="group rounded-2xl overflow-hidden border border-white/10 bg-gray-900 hover:border-yellow-500/30 transition-all">
                      <Link to={`/blog/${post.slug || post.id}`} className="flex flex-row sm:flex-col h-full touch-manipulation">
                        {/* Image — horizontal on mobile, full-width on sm+ */}
                        <div className="w-28 h-full sm:w-full sm:h-auto sm:aspect-[16/9] flex-shrink-0 overflow-hidden bg-gray-800">
                          {post.featuredImage ? (
                            <img
                              src={post.featuredImage}
                              alt={post.title}
                              loading="lazy"
                              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-800 to-gray-900">
                              <svg className="w-8 h-8 sm:w-10 sm:h-10 text-yellow-500/20" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.5 16c-.83 0-1.5-.67-1.5-1.5S5.67 13 6.5 13s1.5.67 1.5 1.5S7.33 16 6.5 16zm11 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM5 11l1.5-4.5h11L19 11H5z"/>
                              </svg>
                            </div>
                          )}
                        </div>

                        {/* Content */}
                        <div className="flex flex-col flex-1 p-3 sm:p-4 min-w-0">
                          {post.tags && post.tags.length > 0 && (
                            <span className="hidden sm:inline-block px-2 py-0.5 rounded-full bg-yellow-500/10 text-yellow-400 text-xs font-semibold border border-yellow-500/20 mb-2 self-start">
                              {post.tags[0]}
                            </span>
                          )}
                          <h2 className="font-playfair text-sm sm:text-base lg:text-lg font-bold text-white leading-snug mb-1 sm:mb-2 line-clamp-2 group-hover:text-yellow-400 transition-colors">
                            {post.title}
                          </h2>
                          <p className="text-gray-400 text-xs leading-relaxed line-clamp-2 sm:line-clamp-3 flex-1 mb-2 sm:mb-4">
                            {stripHtml(post.excerpt || post.content || '').slice(0, 120)}
                          </p>
                          <div className="flex items-center justify-between pt-2 sm:pt-3 border-t border-white/10">
                            <span className="text-gray-500 text-[11px]">{post.author || 'Gold Standard'}</span>
                            <time dateTime={post.createdAt} className="text-gray-600 text-[11px]">
                              {formatCardDate(post.createdAt)}
                            </time>
                          </div>
                        </div>
                      </Link>
                    </article>
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default Blog;
