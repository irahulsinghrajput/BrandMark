import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Search, ChevronRight, Calendar, User, Tag, ExternalLink } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { SEO } from '../components/SEO';
import localBlogs from '../data/blogs.json';

const AUTHOR_AVATARS = {
  'Rahul Singh Rajput': '/images/authors/rahul-singh-rajput.jpg',
  'Rajeshree Shekhar': '/images/authors/rajeshree-shekhar.jpg',
  'Amisha Singh': '/images/authors/amisha-singh.jpg',
  'Rishi Thakur': '/images/authors/rishi-thakur.jpg',
  'Lakshya': '/images/authors/lakshya.png',
  'BrandMark AI Team': '/images/authors/brandmark-ai-team.jpg',
  'BrandMark Tech Team': '/images/authors/brandmark-tech-team.jpg',
};

const getBlogCover = (slug) => `/images/blogs/${slug}.jpg`;
const getAuthorAvatar = (name) => AUTHOR_AVATARS[name] || null;

const BlogDirectory = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const { data: blogs = [], isLoading } = useQuery({
    queryKey: ['blogs'],
    queryFn: async () => {
      try {
        const { data, error } = await supabase
          .from('blogs')
          .select('*')
          .eq('status', 'published')
          .order('date_published', { ascending: false });
        
        let dbBlogs = data || [];
        if (error) {
          console.warn('Supabase fetch failed, proceeding with local blogs', error);
        }
        
        const merged = [...dbBlogs];
        for (const local of localBlogs) {
          if (!merged.some(b => b.slug === local.slug)) {
            merged.push(local);
          }
        }
        merged.sort((a, b) => new Date(b.date_published || 0) - new Date(a.date_published || 0));
        return merged;
      } catch (err) {
        console.warn('Supabase error', err);
        const merged = [...localBlogs];
        merged.sort((a, b) => new Date(b.date_published || 0) - new Date(a.date_published || 0));
        return merged;
      }
    }
  });

  const categories = ['All', ...new Set(blogs.map(blog => blog.category).filter(Boolean))];

  const filteredBlogs = useMemo(() => {
    return blogs.filter(blog => {
      const matchesSearch = 
        blog.title?.toLowerCase().includes(searchTerm.toLowerCase()) || 
        blog.content?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory === 'All' || blog.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [searchTerm, selectedCategory, blogs]);

  return (
    <div className="bg-white min-h-screen pt-24 pb-20">
      <SEO 
        title="Digital Marketing Blog & Insights | BrandMark Solutions"
        description="Read our latest insights, case studies, and strategies on digital marketing, SEO, AI automation, and web development for businesses in North India."
        canonicalUrl="https://www.brandmarksolutions.site/blog"
        schema={[
          {
            "@context": "https://schema.org",
            "@type": "Blog",
            "name": "BrandMark Solutions Blog",
            "url": "https://www.brandmarksolutions.site/blog",
            "description": "Insights on digital marketing, SEO, AI automation, and web development.",
            "publisher": {
              "@type": "Corporation",
              "name": "BrandMark Media Solutions Private Limited",
              "url": "https://www.brandmarksolutions.site"
            }
          },
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            "itemListElement": [{
              "@type": "ListItem",
              "position": 1,
              "name": "Home",
              "item": "https://www.brandmarksolutions.site"
            }, {
              "@type": "ListItem",
              "position": 2,
              "name": "Blog",
              "item": "https://www.brandmarksolutions.site/blog"
            }]
          },
          {
            "@context": "https://schema.org",
            "@type": "ItemList",
            "name": "BrandMark Solutions Published Insights & Playbooks",
            "itemListElement": blogs.slice(0, 35).map((b, idx) => ({
              "@type": "ListItem",
              "position": idx + 1,
              "url": `https://www.brandmarksolutions.site/blog/${b.slug || b.id}`,
              "name": b.title
            }))
          }
        ]}
      />

      <section className="bg-brand-navy text-white py-20 px-6">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-4xl md:text-6xl font-extrabold mb-6 tracking-tight">
            Our Latest <span className="text-brand-orange">Insights</span>
          </h1>
          <p className="text-xl text-gray-300 max-w-2xl mx-auto mb-10">
            Actionable strategies and case studies to help you dominate your local market.
          </p>

          <div className="max-w-2xl mx-auto relative">
            <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              className="w-full pl-12 pr-4 py-4 rounded-full bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-orange"
              placeholder="Search articles, topics, or keywords..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 py-12">
        <div className="flex flex-wrap gap-3 mb-12 justify-center">
          {categories.map(category => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-6 py-2 rounded-full text-sm font-medium transition-all ${
                selectedCategory === category 
                  ? 'bg-brand-orange text-white' 
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {isLoading ? (
            <div className="w-full text-center py-20 text-gray-500">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-brand-orange mx-auto mb-4"></div>
              Loading insights...
            </div>
          ) : filteredBlogs.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredBlogs.map(blog => (
              <Link 
                to={`/blog/${blog.slug}`} 
                target="_blank"
                rel="noopener noreferrer"
                key={blog.id || blog.slug}
                className="bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-300 group flex flex-col"
              >
                <div className="aspect-video bg-brand-navy/10 relative overflow-hidden">
                  <img
                    src={blog.cover_image || getBlogCover(blog.slug)}
                    alt={blog.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    loading="lazy"
                    onError={(e) => {
                      e.target.parentElement.style.background = 'linear-gradient(135deg, #0B2C4D 0%, #1a4a7a 100%)';
                      e.target.style.display = 'none';
                    }}
                  />
                  <div className="absolute inset-0 bg-brand-navy/0 group-hover:bg-brand-navy/20 transition-colors duration-300" />
                </div>
                
                <div className="p-6 flex-grow flex flex-col">
                  {blog.category && (
                    <div className="mb-4">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-brand-orange/10 text-brand-orange">
                        <Tag className="w-3 h-3 mr-1" />
                        {blog.category}
                      </span>
                    </div>
                  )}
                  
                  <h2 className="text-xl font-bold text-brand-navy mb-3 line-clamp-2 group-hover:text-brand-orange transition-colors">
                    {blog.title}
                  </h2>
                  
                  <p className="text-gray-600 mb-6 line-clamp-3 text-sm">
                    {blog.content ? blog.content.replace(/#+/g, '').substring(0, 150) + '...' : ''}
                  </p>
                  
                  <div className="mt-auto pt-6 border-t border-gray-100 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      {getAuthorAvatar(blog.author) ? (
                        <img
                          src={getAuthorAvatar(blog.author)}
                          alt={blog.author || 'BrandMark Team'}
                          className="w-7 h-7 rounded-full object-cover border border-brand-orange/20"
                          onError={(e) => { e.target.style.display='none'; }}
                        />
                      ) : (
                        <User className="w-4 h-4" />
                      )}
                      <span>{blog.author || 'BrandMark Team'}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-brand-orange group-hover:text-orange-600 transition-colors">
                      <span>Read article</span>
                      <ExternalLink className="w-3.5 h-3.5 transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <p className="text-xl text-gray-500">No articles found matching your criteria.</p>
            <button 
              onClick={() => { setSearchTerm(''); setSelectedCategory('All'); }}
              className="mt-4 text-brand-orange hover:underline font-medium"
            >
              Clear filters
            </button>
          </div>
        )}
      </section>
    </div>
  );
};

export default BlogDirectory;
