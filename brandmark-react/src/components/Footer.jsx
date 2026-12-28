import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin } from 'lucide-react';

const InstagramIcon = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
  </svg>
);

const FacebookIcon = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path>
  </svg>
);

const LinkedinIcon = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path>
    <rect x="2" y="9" width="4" height="12"></rect>
    <circle cx="4" cy="4" r="2"></circle>
  </svg>
);

const YoutubeIcon = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17"></path>
    <polygon points="10 15 15 12 10 9 10 15" fill="currentColor"></polygon>
  </svg>
);

export const Footer = () => {
  return (
    <footer className="bg-gradient-to-b from-[#0B2C4D] to-[#0B0F19] text-white font-outfit border-t border-[#0B2C4D]/50">
      <div className="max-w-7xl mx-auto px-6 md:px-12 pt-16 pb-28">
        
        {/* Main Grid Area */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 mb-12">
          
          {/* Column 1: Brand Info & Socials */}
          <div className="flex flex-col">
            <Link to="/" className="flex items-center gap-3 mb-6">
              <picture>
                <source srcSet="/brandmark-logo-new.png.avif" type="image/avif" />
                <source srcSet="/brandmark-logo-new.png.webp" type="image/webp" />
                <img src="/brandmark-logo-new.png.png" alt="Brand Mark Logo" className="h-10 w-10 rounded-full object-cover" loading="lazy" />
              </picture>
              <span className="text-2xl font-extrabold tracking-tighter text-white">
                Brand<span className="font-light text-[#F97316]">Mark</span><span className="text-xs align-top text-[#94A3B8]">®</span>
              </span>
            </Link>
            
            <p className="text-[#94A3B8] text-sm leading-relaxed mb-3 max-w-sm">
              We help ambitious businesses build stronger brands, high-converting websites, and predictable growth across global markets.
            </p>
            <p className="text-[#94A3B8]/80 text-xs mb-8 font-medium">
              BrandMark Media Solutions Private Limited
            </p>
            
            <div className="flex gap-4">
              <a href="https://www.instagram.com/brandmarksolutions/" target="_blank" rel="me noopener noreferrer" aria-label="BrandMark Solutions on Instagram" className="w-10 h-10 rounded-full bg-[#283750] border border-[#3A4C6B]/40 flex items-center justify-center text-white hover:bg-[#F97316] hover:border-[#F97316] transition-all duration-300 group">
                <InstagramIcon className="w-4 h-4 group-hover:scale-110 transition-transform duration-300" />
              </a>
              <a href="https://www.linkedin.com/company/brandmarksolutions/" target="_blank" rel="me noopener noreferrer" aria-label="BrandMark Solutions on LinkedIn" className="w-10 h-10 rounded-full bg-[#283750] border border-[#3A4C6B]/40 flex items-center justify-center text-white hover:bg-[#F97316] hover:border-[#F97316] transition-all duration-300 group">
                <LinkedinIcon className="w-4 h-4 group-hover:scale-110 transition-transform duration-300" />
              </a>
              <a href="https://www.facebook.com/brandmarksolutions" target="_blank" rel="me noopener noreferrer" aria-label="BrandMark Solutions on Facebook" className="w-10 h-10 rounded-full bg-[#283750] border border-[#3A4C6B]/40 flex items-center justify-center text-white hover:bg-[#F97316] hover:border-[#F97316] transition-all duration-300 group">
                <FacebookIcon className="w-4 h-4 group-hover:scale-110 transition-transform duration-300" />
              </a>
              <a href="https://www.youtube.com/@BrandMarkSolutions" target="_blank" rel="me noopener noreferrer" aria-label="BrandMark Solutions on YouTube" className="w-10 h-10 rounded-full bg-[#283750] border border-[#3A4C6B]/40 flex items-center justify-center text-white hover:bg-[#F97316] hover:border-[#F97316] transition-all duration-300 group">
                <YoutubeIcon className="w-4 h-4 group-hover:scale-110 transition-transform duration-300" />
              </a>
            </div>
          </div>

          {/* Column 2: Services */}
          <div className="flex flex-col">
            <h4 className="text-white tracking-wider text-sm font-bold mb-6">SERVICES</h4>
            <ul className="flex flex-col gap-4">
              <li>
                <Link to="/services/digital-marketing" className="text-[#94A3B8] hover:text-white hover:translate-x-1 transition-all duration-300 inline-block text-sm">Digital Marketing</Link>
              </li>
              <li>
                <Link to="/services/performance-marketing" className="text-[#94A3B8] hover:text-white hover:translate-x-1 transition-all duration-300 inline-block text-sm">Performance Marketing</Link>
              </li>
              <li>
                <Link to="/services/social-media" className="text-[#94A3B8] hover:text-white hover:translate-x-1 transition-all duration-300 inline-block text-sm">Social Media Marketing</Link>
              </li>
              <li>
                <Link to="/services/web-development" className="text-[#94A3B8] hover:text-white hover:translate-x-1 transition-all duration-300 inline-block text-sm">Web Development</Link>
              </li>
              <li>
                <Link to="/services/photography" className="text-[#94A3B8] hover:text-white hover:translate-x-1 transition-all duration-300 inline-block text-sm">Photography & Shoots</Link>
              </li>
              <li>
                <Link to="/services/videography" className="text-[#94A3B8] hover:text-white hover:translate-x-1 transition-all duration-300 inline-block text-sm">Videography & Reels</Link>
              </li>
              <li>
                <Link to="/services/influencer-marketing" className="text-[#94A3B8] hover:text-white hover:translate-x-1 transition-all duration-300 inline-block text-sm">Influencer Marketing</Link>
              </li>
              <li>
                <Link to="/services/brand-identity" className="text-[#94A3B8] hover:text-white hover:translate-x-1 transition-all duration-300 inline-block text-sm">Brand Identity</Link>
              </li>
              <li>
                <Link to="/services/live-social-wall" className="text-[#94A3B8] hover:text-white hover:translate-x-1 transition-all duration-300 inline-block text-sm">Live Social Wall</Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Company */}
          <div className="flex flex-col">
            <h4 className="text-white tracking-wider text-sm font-bold mb-6">COMPANY</h4>
            <ul className="flex flex-col gap-4">
              <li>
                <Link to="/about" className="text-[#94A3B8] hover:text-white hover:translate-x-1 transition-all duration-300 inline-block text-sm">About Us</Link>
              </li>
              <li>
                <Link to="/portfolio" className="text-[#94A3B8] hover:text-white hover:translate-x-1 transition-all duration-300 inline-block text-sm">Portfolio</Link>
              </li>
              <li>
                <Link to="/careers" className="text-[#94A3B8] hover:text-white hover:translate-x-1 transition-all duration-300 inline-block text-sm">Careers</Link>
              </li>
              <li>
                <Link to="/blog" className="text-[#94A3B8] hover:text-white hover:translate-x-1 transition-all duration-300 inline-block text-sm">Blog Directory</Link>
              </li>
              <li>
                <Link to="/locations/bihar" className="text-[#94A3B8] hover:text-white hover:translate-x-1 transition-all duration-300 inline-block text-sm">Digital Marketing in Bihar</Link>
              </li>
              <li>
                <Link to="/locations/patna" className="text-[#94A3B8] hover:text-white hover:translate-x-1 transition-all duration-300 inline-block text-sm text-brand-orange/90 font-medium">Patna HQ & Services</Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Featured Case Studies & Guides */}
          <div className="flex flex-col">
            <h4 className="text-white tracking-wider text-sm font-bold mb-6">FEATURED PLAYBOOKS</h4>
            <ul className="flex flex-col gap-4">
              <li>
                <Link to="/blog/restaurant-marketing-cloud-kitchen-growth-patna" target="_blank" rel="noopener noreferrer" className="text-[#94A3B8] hover:text-white hover:translate-x-1 transition-all duration-300 inline-block text-sm">Restaurant & Cloud Kitchen Patna</Link>
              </li>
              <li>
                <Link to="/blog/digital-transformation-bihar-government-portals" target="_blank" rel="noopener noreferrer" className="text-[#94A3B8] hover:text-white hover:translate-x-1 transition-all duration-300 inline-block text-sm">GovTech Bihar Portals</Link>
              </li>
              <li>
                <Link to="/blog/school-admission-marketing-bihar" target="_blank" rel="noopener noreferrer" className="text-[#94A3B8] hover:text-white hover:translate-x-1 transition-all duration-300 inline-block text-sm">School Admission (GIS Patna)</Link>
              </li>
              <li>
                <Link to="/blog/healthcare-digital-marketing-hospitals-patna-bihar" target="_blank" rel="noopener noreferrer" className="text-[#94A3B8] hover:text-white hover:translate-x-1 transition-all duration-300 inline-block text-sm">Hospital Marketing Patna</Link>
              </li>
              <li>
                <Link to="/blog/d2c-ecommerce-brand-scaling-tier-2-india" target="_blank" rel="noopener noreferrer" className="text-[#94A3B8] hover:text-white hover:translate-x-1 transition-all duration-300 inline-block text-sm">D2C E-Commerce Scaling</Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Get in Touch */}
          <div className="flex flex-col">
            <h4 className="text-white tracking-wider text-sm font-bold mb-6">GET IN TOUCH</h4>
            <ul className="flex flex-col gap-6">
              <li className="flex items-start gap-4">
                <Mail className="w-5 h-5 text-[#F97316] mt-0.5 flex-shrink-0" />
                <a href="mailto:contact@brandmarksolutions.site" className="text-[#94A3B8] hover:text-white transition-colors text-sm">contact@brandmarksolutions.site</a>
              </li>
              <li className="flex items-start gap-4">
                <Phone className="w-5 h-5 text-[#F97316] mt-0.5 flex-shrink-0" />
                <div>
                  <a href="tel:+917091863003" className="text-[#94A3B8] hover:text-white transition-colors text-sm">+91 709 186 3003</a>
                  <p className="text-[#94A3B8] text-xs mt-1">Open 24×7</p>
                </div>
              </li>
              <li className="flex items-start gap-4">
                <MapPin className="w-5 h-5 text-[#F97316] mt-0.5 flex-shrink-0" />
                <span className="text-[#94A3B8] text-sm leading-relaxed">Gangotri Sadan, Buddha Colony,<br />Patna - 800001</span>
              </li>
            </ul>
          </div>
          
        </div>
        
        {/* Bottom Bar */}
        <div className="border-t border-[#2A3B58] mt-12 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="text-[#94A3B8] text-xs text-center md:text-left leading-relaxed space-y-1">
            <p>© 2026 BrandMark Media Solutions Private Limited. All rights reserved.</p>
            <p>BrandMark Solutions is the trading name of BrandMark Media Solutions Private Limited. CIN: U62011BR2026PTC089491</p>
            <p>Registered office: 400 pat, Gangotri Sadan, Buddha Colony, Patna G.P.O., Patna, Phulwari, Bihar, India, 800001</p>
            <p>Contact person: Rahul Singh Rajput, Director · <a href="tel:+917091863003" className="hover:text-white">+91 709 186 3003</a> · <a href="mailto:contact@brandmarksolutions.site" className="hover:text-white">contact@brandmarksolutions.site</a></p>
          </div>
          <div className="flex gap-6">
            <Link to="/privacy-policy" className="text-[#94A3B8] hover:text-white text-xs transition-colors">Privacy Policy</Link>
            <Link to="/terms-of-service" className="text-[#94A3B8] hover:text-white text-xs transition-colors">Terms of Service</Link>
          </div>
        </div>
        
      </div>
    </footer>
  );
};
