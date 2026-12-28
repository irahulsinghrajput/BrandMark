import React, { useEffect, Suspense, lazy } from 'react';
import { Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { Layout } from './Layout';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { useLenis } from 'lenis/react';
import { ModalProvider } from './contexts/ModalContext';
import { StrategyModal } from './components/StrategyModal';
import { TalkToMarkVapi } from './components/TalkToMarkVapi';
import { RealtimeProvider } from './context/RealtimeProvider';

import { ProtectedRoute } from './components/ProtectedRoute';
import { HelmetProvider } from 'react-helmet-async';
import { Toaster } from 'react-hot-toast';
import { WhatsAppButton } from './components/WhatsAppButton';
import { ChatBotWidget } from './components/ChatBotWidget';
import { ScrollToTopButton } from './components/ScrollToTopButton';
import { initAnalytics, trackPageView } from './lib/analytics';

// Lazy load pages for code splitting
const Home = lazy(() => import('./pages/Home').then(module => ({ default: module.Home })));
const AboutUs = lazy(() => import('./pages/AboutUs').then(module => ({ default: module.AboutUs })));
const ServicesHub = lazy(() => import('./pages/ServicesHub').then(module => ({ default: module.ServicesHub })));
const PerformanceMarketing = lazy(() => import('./pages/PerformanceMarketing').then(module => ({ default: module.PerformanceMarketing })));
const LiveSocialWall = lazy(() => import('./pages/LiveSocialWall').then(module => ({ default: module.LiveSocialWall })));
const LiveWallBuy = lazy(() => import('./pages/livewall/LiveWallBuy').then(module => ({ default: module.LiveWallBuy })));
const LiveWallPortal = lazy(() => import('./pages/livewall/LiveWallPortal').then(module => ({ default: module.LiveWallPortal })));
const LiveWallGuest = lazy(() => import('./pages/livewall/LiveWallGuest').then(module => ({ default: module.LiveWallGuest })));
const LiveWallScreen = lazy(() => import('./pages/livewall/LiveWallScreen').then(module => ({ default: module.LiveWallScreen })));
const LiveWallApprove = lazy(() => import('./pages/livewall/LiveWallApprove').then(module => ({ default: module.LiveWallApprove })));
const LiveWallSign = lazy(() => import('./pages/livewall/LiveWallSign').then(module => ({ default: module.LiveWallSign })));
const ServiceDetail = lazy(() => import('./pages/ServiceDetail').then(module => ({ default: module.ServiceDetail })));
const Portfolio = lazy(() => import('./pages/Portfolio').then(module => ({ default: module.Portfolio })));
const BlogDirectory = lazy(() => import('./pages/BlogDirectory'));
const BlogPost = lazy(() => import('./pages/BlogPost').then(module => ({ default: module.BlogPost || module.default })));
const AuthorPage = lazy(() => import('./pages/AuthorPage').then(module => ({ default: module.AuthorPage || module.default })));
const Careers = lazy(() => import('./pages/Careers').then(module => ({ default: module.Careers })));
const Courses = lazy(() => import('./pages/Courses').then(module => ({ default: module.Courses })));
const EnrollmentPage = lazy(() => import('./pages/EnrollmentPage').then(module => ({ default: module.EnrollmentPage })));
const StudentDashboard = lazy(() => import('./pages/StudentDashboard').then(module => ({ default: module.StudentDashboard })));
const StudentLogin = lazy(() => import('./pages/StudentLogin').then(module => ({ default: module.StudentLogin })));
const ContactPage = lazy(() => import('./pages/ContactPage').then(module => ({ default: module.ContactPage })));
const Industries = lazy(() => import('./pages/Industries').then(module => ({ default: module.Industries })));
const IndustryPage = lazy(() => import('./pages/IndustryPage').then(module => ({ default: module.IndustryPage })));
const CaseStudies = lazy(() => import('./pages/CaseStudies').then(module => ({ default: module.CaseStudies })));
const LocationPage = lazy(() => import('./pages/LocationPage').then(module => ({ default: module.LocationPage })));
const ClientProposalPortal = lazy(() => import('./pages/ClientProposalPortal').then(module => ({ default: module.ClientProposalPortal })));
const ClientPortal = lazy(() => import('./pages/ClientPortal').then(module => ({ default: module.ClientPortal })));
const ExecutiveDashboard = lazy(() => import('./pages/ExecutiveDashboard').then(module => ({ default: module.ExecutiveDashboard })));
const KnowledgeBaseAdmin = lazy(() => import('./pages/KnowledgeBaseAdmin').then(module => ({ default: module.KnowledgeBaseAdmin })));
const BrandMarkGPT = lazy(() => import('./pages/BrandMarkGPT').then(module => ({ default: module.BrandMarkGPT })));
const AgentDashboard = lazy(() => import('./pages/AgentDashboard').then(module => ({ default: module.AgentDashboard })));
const AgentConversation = lazy(() => import('./pages/AgentConversation').then(module => ({ default: module.AgentConversation })));
const WorkflowDashboard = lazy(() => import('./pages/WorkflowDashboard').then(module => ({ default: module.WorkflowDashboard })));
const WorkflowDesigner = lazy(() => import('./pages/WorkflowDesigner').then(module => ({ default: module.WorkflowDesigner })));
const WorkflowExecutions = lazy(() => import('./pages/WorkflowExecutions').then(module => ({ default: module.WorkflowExecutions })));
const WorkflowTemplates = lazy(() => import('./pages/WorkflowTemplates').then(module => ({ default: module.WorkflowTemplates })));
const WorkflowSchedules = lazy(() => import('./pages/WorkflowSchedules').then(module => ({ default: module.WorkflowSchedules })));
const WorkflowQueue = lazy(() => import('./pages/WorkflowQueue').then(module => ({ default: module.WorkflowQueue })));
const EnterpriseAnalytics = lazy(() => import('./pages/EnterpriseAnalytics').then(module => ({ default: module.EnterpriseAnalytics })));
const BusinessIntelligence = lazy(() => import('./pages/BusinessIntelligence').then(module => ({ default: module.BusinessIntelligence })));
const ExecutiveReporting = lazy(() => import('./pages/ExecutiveReporting').then(module => ({ default: module.ExecutiveReporting })));
const PredictiveAnalytics = lazy(() => import('./pages/PredictiveAnalytics').then(module => ({ default: module.PredictiveAnalytics })));
const KPIManagement = lazy(() => import('./pages/KPIManagement').then(module => ({ default: module.KPIManagement })));
const CustomDashboards = lazy(() => import('./pages/CustomDashboards').then(module => ({ default: module.CustomDashboards })));
const AIInsightsEngine = lazy(() => import('./pages/AIInsightsEngine').then(module => ({ default: module.AIInsightsEngine })));
const MarketingAutomation = lazy(() => import('./pages/MarketingAutomation').then(module => ({ default: module.MarketingAutomation })));
const FinanceDashboard = lazy(() => import('./pages/FinanceDashboard').then(module => ({ default: module.FinanceDashboard })));
const ProjectOperations = lazy(() => import('./pages/ProjectOperations').then(module => ({ default: module.ProjectOperations })));
const TeamCollaboration = lazy(() => import('./pages/TeamCollaboration').then(module => ({ default: module.TeamCollaboration })));
const ClientPortalDashboard = lazy(() => import('./pages/ClientPortalDashboard').then(module => ({ default: module.ClientPortalDashboard })));
const SalesCRM = lazy(() => import('./pages/SalesCRM').then(module => ({ default: module.SalesCRM })));
const SystemAnalytics = lazy(() => import('./pages/SystemAnalytics').then(module => ({ default: module.SystemAnalytics })));
const SystemAdministration = lazy(() => import('./pages/SystemAdministration').then(module => ({ default: module.SystemAdministration })));
const SystemHealth = lazy(() => import('./pages/SystemHealth').then(module => ({ default: module.SystemHealth })));
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy').then(module => ({ default: module.PrivacyPolicy })));
const TermsOfService = lazy(() => import('./pages/TermsOfService').then(module => ({ default: module.TermsOfService })));
// BrandMark Connect — consent-based lead marketplace
const LeadsHome = lazy(() => import('./pages/marketplace/LeadsHome'));
const PostRequirement = lazy(() => import('./pages/marketplace/PostRequirement'));
const ManageRequirement = lazy(() => import('./pages/marketplace/ManageRequirement'));
const BusinessSignup = lazy(() => import('./pages/marketplace/BusinessAuth').then(m => ({ default: m.BusinessSignup })));
const BusinessLogin = lazy(() => import('./pages/marketplace/BusinessAuth').then(m => ({ default: m.BusinessLogin })));
const BusinessDashboard = lazy(() => import('./pages/marketplace/BusinessDashboard'));
const MarketplaceAdmin = lazy(() => import('./pages/marketplace/MarketplaceAdmin'));

const NotFound = lazy(() => import('./pages/NotFound'));
import { PrerenderCleanup } from './components/PrerenderCleanup';
import { AdminRoute } from './components/AdminRoute';
import { ClientRoute } from './components/ClientRoute';

// Loading Fallback
const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center bg-brand-bg-light">
    <div className="w-16 h-16 border-4 border-brand-orange border-t-transparent rounded-full animate-spin"></div>
  </div>
);

function App() {
  const location = useLocation();
  const lenis = useLenis();

  // Meta Pixel + GA4 page views on every route change (no-op until IDs are configured)
  useEffect(() => {
    initAnalytics();
    trackPageView(location.pathname + location.search);
  }, [location.pathname, location.search]);

  // Scroll to top on route change (unless scrollTo param is present)
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (!params.get('scrollTo')) {
      if (lenis) {
        lenis.scrollTo(0, { immediate: true });
      } else {
        window.scrollTo(0, 0);
      }
    }
  }, [location.pathname, location.search, lenis]);

  // Hide Navbar/Footer on dashboard route for immersive experience
  // The Live Social Wall's portal, guest page and big screen also stand alone; only its buying page has the site menu.
  const isDashboard = location.pathname.startsWith('/dashboard') || /^\/live-wall\/(?!buy)/.test(location.pathname);

  return (
    <HelmetProvider>
      <RealtimeProvider>
        <ModalProvider>
          <Layout>
          {!isDashboard && <Navbar />}
          <StrategyModal />
          <TalkToMarkVapi />
          <Toaster 
            position="top-center" 
            toastOptions={{ 
              className: 'font-outfit',
              style: {
                background: '#0B2C4D',
                color: '#fff',
              }
            }} 
          />
          {!isDashboard && <WhatsAppButton />}
          {!isDashboard && <ChatBotWidget />}
          {!isDashboard && <ScrollToTopButton />}
          <AnimatePresence mode="wait" initial={false}>
            <Suspense fallback={<PageLoader />}>
              <PrerenderCleanup />
              <Routes location={location} key={location.pathname}>
                <Route path="/" element={<Home />} />
                <Route path="/about" element={<AboutUs />} />
                <Route path="/services" element={<ServicesHub />} />
                <Route path="/services/performance-marketing" element={<PerformanceMarketing />} />
                <Route path="/services/live-social-wall" element={<LiveSocialWall />} />
                <Route path="/services/live-event-wall" element={<Navigate to="/services/live-social-wall" replace />} />
                <Route path="/live-wall/buy" element={<LiveWallBuy />} />
                <Route path="/live-wall/portal" element={<LiveWallPortal />} />
                <Route path="/live-wall/e/:code" element={<LiveWallGuest />} />
                <Route path="/live-wall/screen/:code" element={<LiveWallScreen />} />
                <Route path="/live-wall/approve" element={<LiveWallApprove />} />
                <Route path="/live-wall/sign/:code" element={<LiveWallSign />} />
                <Route path="/services/:serviceId" element={<ServiceDetail />} />
                <Route path="/portfolio" element={<Portfolio />} />
                <Route path="/blog" element={<BlogDirectory />} />
                <Route path="/blog/:slug" element={<BlogPost />} />
                <Route path="/authors/:slug" element={<AuthorPage />} />
                <Route path="/careers" element={<Careers />} />
                <Route path="/courses" element={<Courses />} />
                <Route path="/enroll/:courseId" element={<EnrollmentPage />} />
                <Route path="/student-login" element={<StudentLogin />} />
                <Route path="/proposal/:id" element={<ClientProposalPortal />} />
                <Route path="/portal/:clientId" element={<ClientPortal />} />
                {/* --- Protected Admin Routes --- */}
                <Route path="/admin" element={<AdminRoute><ExecutiveDashboard /></AdminRoute>} />
                <Route path="/admin/dashboard" element={<AdminRoute><ExecutiveDashboard /></AdminRoute>} />
                <Route path="/admin/sales" element={<AdminRoute><SalesCRM /></AdminRoute>} />
                <Route path="/admin/projects" element={<AdminRoute><ProjectOperations /></AdminRoute>} />
                <Route path="/admin/team" element={<AdminRoute><TeamCollaboration /></AdminRoute>} />
                <Route path="/admin/system-analytics" element={<AdminRoute><SystemAnalytics /></AdminRoute>} />
                <Route path="/admin/settings" element={<AdminRoute><SystemAdministration /></AdminRoute>} />
                <Route path="/admin/system-health" element={<AdminRoute><SystemHealth /></AdminRoute>} />
                <Route path="/admin/knowledge" element={<AdminRoute><KnowledgeBaseAdmin /></AdminRoute>} />
                <Route path="/admin/ai" element={<AdminRoute><BrandMarkGPT /></AdminRoute>} />
                <Route path="/admin/agents" element={<AdminRoute><AgentDashboard /></AdminRoute>} />
                <Route path="/admin/agents/:id" element={<AdminRoute><AgentConversation /></AdminRoute>} />
                <Route path="/admin/workflows" element={<AdminRoute><WorkflowDashboard /></AdminRoute>} />
                <Route path="/admin/workflows/designer" element={<AdminRoute><WorkflowDesigner /></AdminRoute>} />
                <Route path="/admin/workflows/executions" element={<AdminRoute><WorkflowExecutions /></AdminRoute>} />
                <Route path="/admin/workflows/templates" element={<AdminRoute><WorkflowTemplates /></AdminRoute>} />
                <Route path="/admin/workflows/schedules" element={<AdminRoute><WorkflowSchedules /></AdminRoute>} />
                <Route path="/admin/workflows/queue" element={<AdminRoute><WorkflowQueue /></AdminRoute>} />
                <Route path="/admin/analytics" element={<AdminRoute><EnterpriseAnalytics /></AdminRoute>} />
                <Route path="/admin/analytics/bi" element={<AdminRoute><BusinessIntelligence /></AdminRoute>} />
                <Route path="/admin/analytics/reporting" element={<AdminRoute><ExecutiveReporting /></AdminRoute>} />
                <Route path="/admin/analytics/predictive" element={<AdminRoute><PredictiveAnalytics /></AdminRoute>} />
                <Route path="/admin/analytics/kpi" element={<AdminRoute><KPIManagement /></AdminRoute>} />
                <Route path="/admin/analytics/custom" element={<AdminRoute><CustomDashboards /></AdminRoute>} />
                <Route path="/admin/analytics/ai-insights" element={<AdminRoute><AIInsightsEngine /></AdminRoute>} />
                <Route path="/admin/campaigns" element={<AdminRoute><MarketingAutomation /></AdminRoute>} />
                <Route path="/admin/finance" element={<AdminRoute><FinanceDashboard /></AdminRoute>} />

                {/* --- Protected Client Routes --- */}
                <Route path="/portal/dashboard" element={<ClientRoute><ClientPortalDashboard /></ClientRoute>} />
                <Route path="/client-login" element={<Navigate to="/student-login" replace />} />
                
                {/* New SEO Architecture Routes */}
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/privacy-policy" element={<PrivacyPolicy />} />
                <Route path="/terms-of-service" element={<TermsOfService />} />
                <Route path="/industries" element={<Industries />} />
                <Route path="/industries/:industryId" element={<IndustryPage />} />
                <Route path="/case-studies" element={<CaseStudies />} />
                <Route path="/locations/:city" element={<LocationPage />} />
                <Route path="/leads" element={<LeadsHome />} />
                <Route path="/leads/post" element={<PostRequirement />} />
                <Route path="/leads/manage/:token" element={<ManageRequirement />} />
                <Route path="/business/signup" element={<BusinessSignup />} />
                <Route path="/business/login" element={<BusinessLogin />} />
                <Route path="/business/leads" element={<BusinessDashboard />} />
                <Route path="/admin/marketplace" element={<MarketplaceAdmin />} />
                
                {/* Protected Dashboard Route */}
                <Route 
                  path="/dashboard" 
                  element={
                    <ProtectedRoute>
                      <StudentDashboard />
                    </ProtectedRoute>
                  } 
                />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </AnimatePresence>
        {!isDashboard && <Footer />}
          </Layout>
        </ModalProvider>
      </RealtimeProvider>
    </HelmetProvider>
  );
}

export default App;
