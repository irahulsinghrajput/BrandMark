import React, { useMemo } from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import { ArrowLeft, Calendar, User, Tag, Clock } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { SEO } from '../components/SEO';
import { PageTransition } from '../components/PageTransition';
import localBlogs from '../data/blogs.json';

// Map author name → avatar path in /images/authors/
const AUTHOR_AVATARS = {
  'Rahul Singh Rajput': '/images/authors/rahul-singh-rajput.jpg',
  'Rajeshree Shekhar': '/images/authors/rajeshree-shekhar.jpg',
  'Amisha Singh': '/images/authors/amisha-singh.jpg',
  'Rishi Thakur': '/images/authors/rishi-thakur.jpg',
  'Lakshya': '/images/authors/lakshya.png',
  'BrandMark AI Team': '/images/authors/brandmark-ai-team.jpg',
  'BrandMark Tech Team': '/images/authors/brandmark-tech-team.jpg',
};

const getAuthorAvatar = (name) => AUTHOR_AVATARS[name] || null;
const getBlogCover = (slug) => `/images/blogs/${slug}.jpg`;

export const BlogPost = () => {
  const { slug } = useParams();
  
  const { data: blog, isLoading } = useQuery({
    queryKey: ['blog', slug],
    queryFn: async () => {
      const localMatch = localBlogs.find(b => b.slug === slug || b.id === slug);
      if (localMatch) return localMatch;

      try {
        const { data, error } = await supabase
          .from('blogs')
          .select('*')
          .or(`slug.eq.${slug},id.eq.${slug}`)
          .single();
        
        if (error) throw error;
        return data;
      } catch (err) {
        console.warn('Supabase fetch failed', err);
        return null;
      }
    }
  });

  const { data: relatedPostsData = [] } = useQuery({
    queryKey: ['relatedPosts', blog?.category],
    queryFn: async () => {
      if (!blog?.category) return [];
      
      let dbRelated = [];
      try {
        const { data, error } = await supabase
          .from('blogs')
          .select('*')
          .eq('category', blog.category)
          .neq('slug', blog.slug)
          .eq('status', 'published')
          .limit(3);
        
        if (!error && data) dbRelated = data;
      } catch (err) {
        console.warn('Supabase related fetch failed', err);
      }

      const localRelated = localBlogs.filter(b => b.category === blog.category && b.slug !== blog.slug);
      
      const merged = [...dbRelated];
      for (const local of localRelated) {
        if (!merged.some(b => b.slug === local.slug)) {
          merged.push(local);
        }
      }
      return merged.slice(0, 3);
    },
    enabled: !!blog?.category
  });

  const readingTime = useMemo(() => {
    if (!blog?.content) return 1;
    const words = blog.content.trim().split(/\s+/).length;
    return Math.ceil(words / 200);
  }, [blog?.content]);

  const relatedPosts = useMemo(() => relatedPostsData, [relatedPostsData]);

  // Strip frontmatter and stray YAML metadata lines from content
  const markdownContent = useMemo(() => {
    if (!blog?.content) return '';
    return blog.content
      .replace(/^---[\s\S]*?---/, '')
      .replace(/cover_image:\s*["'][^"']*["']/g, '')
      .replace(/schema_type:\s*\w+/g, '')
      .trim();
  }, [blog?.content]);

  if (isLoading) {
    return (
      <PageTransition>
        <div className="min-h-screen bg-gray-50 flex items-center justify-center pt-24">
           <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-brand-orange"></div>
        </div>
      </PageTransition>
    );
  }

  if (!blog) {
    return <Navigate to="/blog" replace />;
  }

  const blogCoverUrl = blog.cover_image 
    ? (blog.cover_image.startsWith('http') ? blog.cover_image : `https://www.brandmarksolutions.site${blog.cover_image}`)
    : `https://www.brandmarksolutions.site/images/blogs/${blog.slug || blog.id}.jpg`;

  const canonicalUrl = `https://www.brandmarksolutions.site/blog/${blog.slug || blog.id}`;

  // Generate Article Schema
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": blog.schema_type || "Article",
    "headline": blog.title,
    "image": [blogCoverUrl],
    "datePublished": blog.date_published || blog.date || new Date().toISOString(),
    "dateModified": blog.date_modified || blog.date_published || blog.date || new Date().toISOString(),
    "author": [{
      "@type": "Person",
      "name": blog.author || "BrandMark Team",
      "url": "https://www.brandmarksolutions.site/about"
    }],
    "publisher": {
      "@type": "Corporation",
      "name": "BrandMark Media Solutions Private Limited",
      "legalName": "BrandMark Media Solutions Private Limited",
      "alternateName": ["BrandMark Solutions", "BrandMark Solutions Private Limited"],
      "logo": {
        "@type": "ImageObject",
        "url": "https://www.brandmarksolutions.site/brandmark-logo-new.png.webp"
      }
    },
    "mainEntityOfPage": {
      "@type": "WebPage",
      "@id": canonicalUrl
    }
  };
  // Generate BreadcrumbList Schema for Google SERP indented results & sitelinks
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Home",
        "item": "https://www.brandmarksolutions.site"
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": "Blog",
        "item": "https://www.brandmarksolutions.site/blog"
      },
      {
        "@type": "ListItem",
        "position": 3,
        "name": blog.title,
        "item": canonicalUrl
      }
    ]
  };

  return (
    <PageTransition>
      <div className="bg-white min-h-screen pt-24 pb-20">
        <SEO 
          title={`${blog.title} | BrandMark Media Solutions Pvt Ltd`} 
          description={blog.description || blog.excerpt || `Read ${blog.title} by ${blog.author || 'BrandMark Team'}`}
          canonicalUrl={canonicalUrl}
          ogImage={blogCoverUrl}
          type="article"
          schema={[articleSchema, breadcrumbSchema]}
        />
        <Helmet>
          <script type="application/ld+json">
            {JSON.stringify(articleSchema)}
          </script>
          <script type="application/ld+json">
            {JSON.stringify(breadcrumbSchema)}
          </script>
        </Helmet>

        <article className="max-w-4xl mx-auto px-6">
          {/* Breadcrumbs for Visual Navigation and SEO */}
          <nav aria-label="Breadcrumb" className="mb-6 flex items-center text-xs sm:text-sm text-gray-500 gap-2">
            <Link to="/" className="hover:text-brand-orange transition-colors">Home</Link>
            <span>/</span>
            <Link to="/blog" className="hover:text-brand-orange transition-colors">Blog</Link>
            <span>/</span>
            <span className="text-gray-800 font-medium truncate max-w-[200px] sm:max-w-xs">{blog.category || 'Article'}</span>
          </nav>

          {/* Header */}
          <header className="mb-10 text-center">
            <Link to="/blog" className="inline-flex items-center text-brand-orange hover:underline mb-8 font-medium">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Articles
            </Link>
            
            {blog.category && (
              <div className="mb-4">
                <span className="inline-block px-4 py-1.5 rounded-full text-sm font-semibold bg-brand-orange/10 text-brand-orange">
                  {blog.category}
                </span>
              </div>
            )}
            
            <h1 className="text-4xl md:text-5xl font-extrabold text-brand-navy mb-6 tracking-tight leading-tight">
              {blog.title}
            </h1>
            
            <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-gray-500">
              <Link to={`/authors/${(blog.author || 'team').toLowerCase().replace(/\s+/g, '-')}`} className="flex items-center gap-2 hover:text-brand-orange transition-colors">
                {getAuthorAvatar(blog.author) ? (
                  <img
                    src={getAuthorAvatar(blog.author)}
                    alt={blog.author}
                    className="w-8 h-8 rounded-full object-cover border-2 border-brand-orange/30"
                    onError={(e) => { e.target.style.display='none'; }}
                  />
                ) : (
                  <User className="w-4 h-4 text-brand-orange" />
                )}
                <span className="font-medium text-gray-700">{blog.author || 'BrandMark Team'}</span>
              </Link>
              {(blog.date_published || blog.date) && (
                <div className="flex items-center">
                  <Calendar className="w-4 h-4 mr-2 text-brand-orange" />
                  {new Date(blog.date_published || blog.date).toLocaleDateString('en-US', {
                    month: 'long',
                    day: 'numeric',
                    year: 'numeric'
                  })}
                </div>
              )}
              <div className="flex items-center">
                <Clock className="w-4 h-4 mr-2 text-brand-orange" />
                {readingTime} min read
              </div>
            </div>
          </header>

          {/* Hero Cover Image */}
          <div className="mb-10 rounded-2xl overflow-hidden shadow-xl aspect-video bg-brand-navy/10">
            <img
              src={blog.cover_image || getBlogCover(blog.slug || blog.id)}
              alt={blog.title}
              className="w-full h-full object-cover"
              onError={(e) => {
                e.target.parentElement.style.background = 'linear-gradient(135deg, #0B2C4D 0%, #1a4a7a 100%)';
                e.target.style.display = 'none';
              }}
            />
          </div>

          {/* Markdown Content */}
          <div className="prose prose-lg prose-orange max-w-none prose-headings:text-brand-navy prose-a:text-brand-orange hover:prose-a:text-orange-700 prose-img:rounded-2xl prose-img:shadow-lg">
            <ReactMarkdown 
              remarkPlugins={[remarkGfm]}
              rehypePlugins={[rehypeRaw]}
              components={{
                h1: ({node, ...props}) => <h1 className="text-3xl font-bold mt-10 mb-6 text-brand-navy border-b pb-2" {...props} />,
                h2: ({node, ...props}) => <h2 className="text-2xl font-bold mt-8 mb-4 text-brand-navy" {...props} />,
                h3: ({node, ...props}) => <h3 className="text-xl font-bold mt-6 mb-3 text-brand-navy" {...props} />,
                a: ({node, ...props}) => {
                  const isInternal = props.href?.startsWith('/');
                  return isInternal ? (
                    <Link to={props.href} className="text-brand-orange no-underline hover:underline font-semibold" {...props} />
                  ) : (
                    <a target="_blank" rel="noopener noreferrer" className="text-brand-orange no-underline hover:underline font-semibold" {...props} />
                  );
                },
                img: ({node, ...props}) => (
                  <div className="my-8">
                    <picture>
                      <source srcSet={props.src.replace(/\.(png|jpeg|jpg)$/i, '.avif')} type="image/avif" />
                      <source srcSet={props.src.replace(/\.(png|jpeg|jpg)$/i, '.webp')} type="image/webp" />
                      <img className="w-full rounded-2xl shadow-lg border border-gray-100 object-cover max-h-[500px]" loading="lazy" {...props} />
                    </picture>
                    {props.alt && <p className="text-center text-sm text-gray-500 mt-2">{props.alt}</p>}
                  </div>
                ),
                blockquote: ({node, ...props}) => (
                  <blockquote className="border-l-4 border-brand-orange bg-orange-50/50 pl-6 py-4 pr-4 rounded-r-lg text-gray-700 italic my-8 shadow-sm" {...props} />
                )
              }}
            >
              {markdownContent}
            </ReactMarkdown>
          </div>

          {/* CTA Section */}
          <div className="mt-16 bg-brand-navy rounded-3xl p-10 text-center shadow-xl border border-white/10 relative overflow-hidden">
            <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 rounded-full bg-brand-orange opacity-20 blur-3xl"></div>
            <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-64 h-64 rounded-full bg-blue-500 opacity-20 blur-3xl"></div>
            <h3 className="text-2xl md:text-3xl font-bold text-white mb-4 relative z-10">Ready to Accelerate Your Growth?</h3>
            <p className="text-gray-300 mb-8 max-w-2xl mx-auto relative z-10">Implement the strategies from this article with the help of our expert team at BrandMark Solutions.</p>
            <Link 
              to="/contact" 
              className="inline-block bg-brand-orange text-white px-8 py-4 rounded-full font-bold hover:bg-orange-600 transition-all transform hover:-translate-y-1 shadow-lg shadow-brand-orange/30 relative z-10"
            >
              Get Your Free Strategy Audit
            </Link>
          </div>

          {/* Related Posts */}
          {relatedPosts.length > 0 && (
            <div className="mt-20 pt-10 border-t border-gray-100">
              <h3 className="text-2xl font-bold text-brand-navy mb-8">Related Articles</h3>
              <div className="grid md:grid-cols-3 gap-6">
                {relatedPosts.map((post, idx) => (
                  <Link 
                    key={idx} 
                    to={`/blog/${post.slug || post.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group block"
                  >
                    <div className="aspect-video bg-brand-navy/10 rounded-xl mb-4 relative overflow-hidden">
                      <img
                        src={post.cover_image || getBlogCover(post.slug || post.id)}
                        alt={post.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        onError={(e) => {
                          e.target.parentElement.style.background = 'linear-gradient(135deg, #0B2C4D 0%, #1a4a7a 100%)';
                          e.target.style.display = 'none';
                        }}
                      />
                      <div className="absolute inset-0 bg-brand-navy/0 group-hover:bg-brand-navy/20 transition-colors" />
                    </div>
                    <h4 className="font-bold text-brand-navy group-hover:text-brand-orange transition-colors line-clamp-2">
                      {post.title}
                    </h4>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </article>
      </div>
    </PageTransition>
  );
};

export default BlogPost;
