import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PageTransition } from '../components/PageTransition';
import { ServicesList } from '../components/ServicesList';
import { ServicesHeroGraphics } from '../components/ServicesHeroGraphics';
import { SEO } from '../components/SEO';
import { Link } from 'react-router-dom';
import { serviceNames } from '../data/serviceContent';
import { useModal } from '../contexts/ModalContext';

gsap.registerPlugin(ScrollTrigger);

export const ServicesHub = () => {
  const heroRef = useRef(null);
  const { openStrategyModal, openTalkToMark } = useModal();

  useEffect(() => {
    gsap.fromTo('.services-hub-title', 
      { y: 50, opacity: 0 },
      { y: 0, opacity: 1, duration: 1, ease: 'power3.out' }
    );
  }, []);

  return (
    <PageTransition>
      <SEO 
        title="Digital Marketing, Web & Creative Services in Patna | BrandMark"
        description="Digital marketing, SEO, social media, website development, branding, photography, video, influencer and live event wall services in Patna and across Bihar."
        canonicalUrl="https://www.brandmarksolutions.site/services"
        schema={[
          {
            "@context": "https://schema.org",
            "@type": "Service",
            "serviceType": "Digital Marketing and Web Development",
            "provider": {
              "@type": "Organization",
              "name": "BrandMark Media Solutions Private Limited",
              "address": {
                "@type": "PostalAddress",
                "addressLocality": "Patna",
                "addressRegion": "Bihar",
                "addressCountry": "IN"
              }
            },
            "areaServed": [
              "Patna",
              "Bihar",
              "North India",
              "India"
            ]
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
              "name": "Services",
              "item": "https://www.brandmarksolutions.site/services"
            }]
          }
        ]}
      />
      <div className="pt-20">
        
        {/* Hub Hero */}
        <section ref={heroRef} className="relative flex items-center overflow-hidden bg-brand-bg-light border-b border-brand-border-light py-14 md:py-20">
          <div className="absolute top-0 left-0 w-full h-full overflow-hidden opacity-20 pointer-events-none">
            <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-brand-orange rounded-full mix-blend-multiply filter blur-3xl animate-pulse"></div>
          </div>

          <div className="relative max-w-7xl mx-auto px-6 z-10 w-full">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              {/* Left Column: Existing Heading, Description & CTAs (~50% on desktop) */}
              <div className="lg:col-span-6 text-center lg:text-left">
                <h1 className="services-hub-title text-5xl md:text-6xl xl:text-7xl font-extrabold tracking-tight mb-6 text-brand-navy">
                  Our <span className="text-brand-orange">Services</span>
                </h1>
                <p className="services-hub-title mt-4 max-w-xl mx-auto lg:mx-0 text-xl text-brand-text-muted font-light delay-100">
                  Digital marketing, websites, branding and creative production for businesses in Patna, across Bihar and beyond.
                </p>
                <div className="services-hub-title mt-8 flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                  <button
                    onClick={openStrategyModal}
                    className="px-7 py-3.5 bg-brand-orange text-white font-bold uppercase tracking-wider text-sm rounded-xl hover:bg-brand-orange-dark transition-all duration-300 shadow-lg hover:shadow-[0_0_20px_rgba(242,106,33,0.4)]"
                  >
                    Book a Strategy Call
                  </button>
                  <button
                    onClick={openTalkToMark}
                    className="px-7 py-3.5 bg-white border border-brand-navy/20 text-brand-navy font-bold uppercase tracking-wider text-sm rounded-xl hover:bg-brand-navy hover:text-white transition-all duration-300 shadow-sm"
                  >
                    Talk to Mark
                  </button>
                </div>
              </div>

              {/* Right Column: Animated BrandMark Vector Graphics (~50% on desktop, stacked cleanly below on mobile) */}
              <div className="lg:col-span-6 w-full">
                <ServicesHeroGraphics />
              </div>
            </div>
          </div>
        </section>

        {/* Reusing the Services component which has the cards and GSAP logic */}
        <ServicesList />

        <section className="bg-brand-bg-light py-20">
          <div className="max-w-7xl mx-auto px-6">
            <h2 className="text-3xl font-bold text-brand-navy mb-8">Explore each service</h2>
            <ul className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {Object.entries(serviceNames).map(([id, name]) => (
                <li key={id}>
                  <Link to={`/services/${id}`} className="block h-full bg-white border border-brand-border-light rounded-2xl p-5 font-semibold text-brand-navy hover:border-brand-orange hover:text-brand-orange transition-colors">{name}</Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
        
      </div>
    </PageTransition>
  );
};
