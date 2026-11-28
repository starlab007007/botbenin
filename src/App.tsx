import {FrontendModulesProvider} from '@/hooks/useFrontendModules';
import {WaouhModuleAccessGate} from '@/components/waouh/WaouhModuleAccessGate';

import { Suspense, lazy, useEffect } from 'react';
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate, useParams, useLocation, useNavigate } from "react-router-dom";
import { guidedAskFromSearchParams, guidedKindFrom, openGuidedChat, type GuidedAskInput } from "@/lib/waouh/guidedAsk";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { UserProvider } from "./contexts/UserContext";
import { ThemeProvider } from "./components/ThemeProvider";
import { LanguageProvider } from "./contexts/LanguageContext";
import { registerServiceWorker } from "./utils/registerServiceWorker";
import { initPerformanceMonitoring } from "./utils/performance";
import { useActivityTracking } from "./hooks/useActivityTracking";
import { MainLayout } from "./components/layouts/MainLayout";
import { ProspectsLayout } from "./components/layouts/ProspectsLayout";
import { LoadingSpinner, DeferredRouteFallback } from "./components/LoadingSpinner";
import { GoogleAnalytics } from "./components/GoogleAnalytics";

const WaouhGuestExchangePage = lazy(() => import('./pages/waouh/WaouhGuestExchangePage'));
const WaouhDealRoomGuestPage = lazy(() => import('./pages/waouh/WaouhDealRoomGuestPage'));
const WaouhCourierPage = lazy(() => import('./pages/waouh/WaouhCourierPage'));
const Index = lazy(() => import("./pages/Index"));



// Pages principales - Lazy loading with correct export handling
const HomePage = lazy(() => import("./pages/HomePage").then(module => ({ default: module.HomePage })));
const KpakpatoPage = lazy(() => import("./pages/KpakpatoPage").then(module => ({ default: module.KpakpatoPage })));
const DashboardPage = lazy(() => import("./pages/DashboardPage").then(module => ({ default: module.DashboardPage })));

// Gestion des bots et automatisations
const BotManagementPage = lazy(() => import("./pages/AiAgentsListPage"));
const AutomationsPage = lazy(() => import("./pages/AutomationsPage").then(module => ({ default: module.AutomationsPage })));
const BotTestPage = lazy(() => import("./pages/BotTestPage").then(module => ({ default: module.BotTestPage })));
const PublicBotChatPage = lazy(() => import("./pages/PublicBotChatPage").then(module => ({ default: module.PublicBotChatPage })));
const VideoAssetsPage = lazy(() => import("./pages/VideoAssetsPage"));

// Support et compte
const SupportPage = lazy(() => import("./pages/SupportPage").then(module => ({ default: module.SupportPage })));
const AccountPage = lazy(() => import("./pages/AccountPage").then(module => ({ default: module.AccountPage })));

// Authentication
const AuthPage = lazy(() => import("./pages/AuthPage"));
const ResetPasswordPage = lazy(() => import("./pages/ResetPasswordPage").then(module => ({ default: module.ResetPasswordPage })));

// Administration
const UsersManagementPage = lazy(() => import("./pages/UsersManagementPage").then(module => ({ default: module.UsersManagementPage })));

// Modules IA spécialisés
const BusinessModule = lazy(() => import("./pages/modules/BusinessModule").then(module => ({ default: module.BusinessModule })));
const KnowledgeBasesPage = lazy(() => import("./pages/modules/KnowledgeBasesPage").then(module => ({ default: module.KnowledgeBasesPage })));
const MarketingModule = lazy(() => import("./pages/modules/MarketingModule").then(module => ({ default: module.MarketingModule })));
const GestionModule = lazy(() => import("./pages/modules/GestionModule").then(module => ({ default: module.GestionModule })));
const CitoyenModule = lazy(() => import("./pages/modules/CitoyenModule").then(module => ({ default: module.CitoyenModule })));
const VisualCreatorModule = lazy(() => import("./pages/modules/VisualCreatorModule").then(module => ({ default: module.VisualCreatorModule })));
const VisualGalleryPage = lazy(() => import("./pages/VisualGalleryPage"));

// Marketing
const MarketingGallery = lazy(() => import("./pages/MarketingGallery"));
const VideoProductionPage = lazy(() => import("./pages/VideoProductionPage").then(module => ({ default: module.VideoProductionPage })));
const VideoProductionCalendar = lazy(() => import("./pages/VideoProductionCalendar").then(module => ({ default: module.VideoProductionCalendar })));
const VideoGenerationPage = lazy(() => import("./pages/VideoGenerationPage").then(module => ({ default: module.VideoGenerationPage })));
const VideoLibraryPage = lazy(() => import("./pages/VideoLibraryPage").then(module => ({ default: module.VideoLibraryPage })));
const PromotionalTextGeneratorPage = lazy(() => import("./pages/PromotionalTextGeneratorPage").then(module => ({ default: module.PromotionalTextGeneratorPage })));

// Campagnes de partage
const SocialSharingCampaignsPage = lazy(() => import("./pages/SocialSharingCampaignsPage").then(module => ({ default: module.SocialSharingCampaignsPage })));

// WhatsApp Connect
const WhatsAppConnectPage = lazy(() => import("./pages/WhatsAppConnectPage"));
const WhatsAppDiffusionPage = lazy(() => import("./pages/WhatsAppDiffusionPage"));

// SEO Pages
const PricingPage = lazy(() => import("./pages/PricingPage").then(module => ({ default: module.PricingPage })));
const FeaturesPage = lazy(() => import("./pages/FeaturesPage"));
const RecettePage = lazy(() => import("./pages/RecettePage"));
const ArchitecturePage = lazy(() => import("./pages/ArchitecturePage"));

// Payment Pages
const PaymentHistoryPage = lazy(() => import("./pages/PaymentHistoryPage").then(module => ({ default: module.PaymentHistoryPage })));
const PaymentTestPage = lazy(() => import("./pages/PaymentTestPage").then(module => ({ default: module.PaymentTestPage })));

// Admin Pages
const NotificationTestPage = lazy(() => import("./pages/admin/NotificationTestPage").then(module => ({ default: module.NotificationTestPage })));
const FAQPage = lazy(() => import("./pages/FAQPage").then(module => ({ default: module.FAQPage })));
const BlogPage = lazy(() => import("./pages/BlogPage").then(module => ({ default: module.BlogPage })));
const BlogPostPage = lazy(() => import("./pages/BlogPostPage").then(module => ({ default: module.BlogPostPage })));
const TestimonialsPage = lazy(() => import("./pages/TestimonialsPage").then(module => ({ default: module.TestimonialsPage })));
const UseCaseEcommercePage = lazy(() => import("./pages/UseCaseEcommercePage").then(module => ({ default: module.UseCaseEcommercePage })));
const UseCaseSupportPage = lazy(() => import("./pages/UseCaseSupportPage").then(module => ({ default: module.UseCaseSupportPage })));

// Documentation Portal
const DocumentationPortalPage = lazy(() => import("./pages/DocumentationPortalPage"));

// YOVO Gallery
const YovoGallery = lazy(() => import("./pages/YovoGallery"));

// WAOUH module
const WaouhPage = lazy(() => import("./pages/waouh/WaouhPage"));
const WaouhDemoPage = lazy(() => import("./pages/waouh/WaouhDemoPage"));
const WaouhNativeMessagingPublicPage = lazy(() => import("./pages/waouh/WaouhNativeMessagingPublicPage"));
const WaouhMusePage = lazy(() => import("./pages/waouh/WaouhMusePage"));
import { WaouhQuickReplyBridge } from "@/components/waouh/WaouhQuickReplyBridge";
const WaouhAvatarHomePage = lazy(() => import("./pages/waouh/WaouhAvatarHomePage"));
import { WaouhGuidedHome } from "./components/waouh/WaouhGuidedHome";
import { WaouhChatRoomWindow } from "./components/waouh/WaouhChatRoomWindow";
/**
 * Plus d'écran Nexus à part : tout ancien lien (/app/nexus, /app/avatar/acheter…) ouvre le Chat,
 * qui est la référence. Seuls les liens d'un échange existant (room_id…) gardent leur écran.
 */
function WaouhGuidedToChat({ask,loggedIn}:{ask:GuidedAskInput|null;loggedIn:boolean}){
  const navigate=useNavigate();
  useEffect(()=>{openGuidedChat(navigate,ask,loggedIn,{replace:true});},[]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}
function WaouhRoomRedirect(){const {search}=useLocation();return <Navigate to={'/app/chat'+search} replace/>;}
function WaouhSearchEntry(){
  const {search}=useLocation();const {user,isLoading}=useAuth();
  const p=new URLSearchParams(search);
  if(p.has('room_id')||p.has('fabric_id')||p.has('component_id'))return <Navigate to={'/app/chat'+search} replace/>;
  if(isLoading)return null;
  const ask=guidedAskFromSearchParams(p);
  // Menu « Recherche guidée » sans demande : l'accueil de l'Avatar, dont les résultats arrivent dans le style du Chat.
  if(!ask&&!p.has('kind')&&!p.has('mode'))return <WaouhGuidedHome/>;
  return <WaouhGuidedToChat ask={ask} loggedIn={!!user}/>;
}
function WaouhAvatarModeToChat(){
  const {mode}=useParams();const {search}=useLocation();const {user,isLoading}=useAuth();
  const p=new URLSearchParams(search);
  if(isLoading)return null;
  const kind=guidedKindFrom(mode);
  const q=(p.get('q')||'').trim();
  const ask:GuidedAskInput=kind==='vendre'?{kind}:{kind,q,city:p.get('city')||'',budget:p.get('budget')};
  return <WaouhGuidedToChat ask={kind==='vendre'||q?ask:null} loggedIn={!!user}/>;
}
const WaouhMissionsPage = lazy(() => import("./pages/waouh/WaouhMissionsPage"));
const WaouhPremiumJourneyPage = lazy(() => import("./pages/waouh/WaouhPremiumJourneyPage"));
const WaouhAiHubPage = lazy(() => import("./pages/waouh/WaouhAiHubPage"));
const WaouhRadarMapPage = lazy(() => import("./pages/waouh/WaouhRadarMapPage"));
const WaouhNetworkPage = lazy(() => import("./pages/waouh/WaouhNetworkPage"));
const WaouhMatchDeepLinkPage = lazy(() => import("./pages/waouh/WaouhMatchDeepLinkPage"));
const WaouhAgentInsightsPage = lazy(() => import("./pages/waouh/WaouhAgentInsightsPage"));
const WaouhAgentCataloguePage = lazy(() => import("./pages/waouh/WaouhAgentCataloguePage"));

const WaouhRadarPage = lazy(() => import("./pages/admin/WaouhRadarPage"));
const WaouhWhatsAppOpsPage = lazy(() => import("./pages/admin/WaouhWhatsAppOpsPage"));
const AdminDiffusionApprovalsPage = lazy(() => import("./pages/admin/AdminDiffusionApprovalsPage"));
const AdminWaouhPartnersPage = lazy(() => import("./pages/admin/AdminWaouhPartnersPage"));
const AdminNexusControlTowerPage = lazy(() => import("./pages/admin/AdminNexusControlTowerPage"));
const AdminWaouhDataControlPage = lazy(() => import("./pages/admin/AdminWaouhDataControlPage"));
const AdminWaouhMonitoringPage = lazy(() => import("./pages/admin/AdminWaouhMonitoringPage"));
const AdminWaouhBusinessesPage = lazy(() => import("./pages/admin/AdminWaouhBusinessesPage"));
const AdminWaouhDealsPage = lazy(() => import("./pages/admin/AdminWaouhDealsPage"));
const AdminWaouhHistoriquePage = lazy(() => import("./pages/admin/AdminWaouhHistoriquePage"));
const AdminGuardianPage = lazy(() => import("./pages/admin/AdminGuardianPage"));
const AdminWaouhHealthCheckPage = lazy(() => import("./pages/admin/AdminWaouhHealthCheckPage"));
const AdminWaouhNativeMessagingPage = lazy(() => import("./pages/admin/AdminWaouhNativeMessagingPage"));
const AdminWaouhContactLayerPage = lazy(() => import("./pages/admin/AdminWaouhContactLayerPage"));
const AdminBotsControlPage = lazy(() => import("./pages/admin/AdminBotsControlPage"));
const AdminApresBacPage = lazy(() => import("./pages/admin/AdminApresBacPage"));
const AdminFaPage = lazy(() => import("./pages/admin/AdminFaPage"));
const ApresBacPage = lazy(() => import("./pages/apres-bac/ApresBacPage"));
const PartnerDashboardPage = lazy(() => import("./pages/partner/PartnerDashboardPage"));
const PartnerBusinessesPage = lazy(() => import("./pages/partner/PartnerBusinessesPage"));
const PartnerProductsPage = lazy(() => import("./pages/partner/PartnerProductsPage"));
const PartnerSalesPage = lazy(() => import("./pages/partner/PartnerSalesPage"));
const PartnerPayoutsPage = lazy(() => import("./pages/partner/PartnerPayoutsPage"));

// Module Support Technique SIGDSTS (isolé, sans layout principal)
const SupportTechniquePage = lazy(() => import("./pages/SupportTechniquePage").then(m => ({ default: (m as any).default ?? (m as any).SupportTechniquePage })));
const SupportGuidePage = lazy(() => import("./pages/SupportGuidePage"));
const SupportTicketsPage = lazy(() => import("./pages/SupportTicketsPage").then(m => ({ default: (m as any).default ?? (m as any).SupportTicketsPage })));
const SupportTicketDetailPage = lazy(() => import("./pages/SupportTicketDetailPage").then(m => ({ default: (m as any).default ?? (m as any).SupportTicketDetailPage })));
const SupportTicketExpressPage = lazy(() => import("./pages/SupportTicketExpressPage"));
const SupportGuestTicketPage = lazy(() => import("./pages/SupportGuestTicketPage"));
const SupportAdminDashboardPage = lazy(() => import("./pages/admin/SupportAdminDashboardPage").then(m => ({ default: (m as any).default ?? (m as any).SupportAdminDashboardPage })));
const SupportAdminTicketsPage = lazy(() => import("./pages/admin/SupportAdminTicketsPage").then(m => ({ default: (m as any).default ?? (m as any).SupportAdminTicketsPage })));
const SupportKnowledgePage = lazy(() => import("./pages/admin/SupportKnowledgePage").then(m => ({ default: (m as any).default ?? (m as any).SupportKnowledgePage })));
const SigdstsQuizIndexPage = lazy(() => import("./pages/SigdstsQuizIndexPage"));
const SigdstsQuizPlayerPage = lazy(() => import("./pages/SigdstsQuizPlayerPage"));
const SigdstsQuizResultPage = lazy(() => import("./pages/SigdstsQuizResultPage"));
const SigdstsQuizGuestHistoryPage = lazy(() => import("./pages/SigdstsQuizGuestHistoryPage"));
const SigdstsCertificateVerifyPage = lazy(() => import("./pages/SigdstsCertificateVerifyPage"));
const AdminQuizAttemptsPage = lazy(() => import("./pages/admin/AdminQuizAttemptsPage"));

// CRM & Prospects
const IAProspectPreCallPage = lazy(() => import("./pages/IAProspectPreCallPage").then(module => ({ default: module.IAProspectPreCallPage })));
const ProspectPreparationPage = lazy(() => import("./pages/ProspectPreparationPage").then(module => ({ default: module.ProspectPreparationPage })));
const EvaluationResultsPage = lazy(() => import("./pages/EvaluationResultsPage").then(module => ({ default: module.EvaluationResultsPage })));

import { SystemTestPage } from "./pages/SystemTestPage";
import { PlatformTestPage } from "./pages/PlatformTestPage";
import { AdminDashboardPage } from "./pages/admin/AdminDashboardPage";
import { AdminRolesPage } from "./pages/admin/AdminRolesPage";
import { AdminModulesPage } from "./pages/admin/AdminModulesPage";
import { AdminPermissionsPage } from "./pages/admin/AdminPermissionsPage";
import { AdminUsersManagementPage } from "./pages/admin/AdminUsersManagementPage";
import { IACreatorAdminPage } from "./pages/admin/IACreatorAdminPage";
const SystemLogsPage = lazy(() => import("./pages/admin/SystemLogsPage"));
const AdminKnowledgeBasesPage = lazy(() => import("./pages/modules/AdminKnowledgeBasesPage").then(module => ({ default: module.AdminKnowledgeBasesPage })));
import { AdminRoute } from "./components/auth/AdminRoute";
import { FlutterParityGate } from "./routes/FlutterParityGate";

import { PartnerRoute, AuthRoute } from "./components/auth/PartnerRoute";
const ShortLinkRedirectPage = lazy(() => import("./pages/ShortLinkRedirectPage").then(module => ({ default: module.ShortLinkRedirectPage })));
const WidgetPage = lazy(() => import("./pages/WidgetPage").then(module => ({ default: module.WidgetPage })));
const NotFound = lazy(() => import("./pages/NotFound"));

// WaouhApp — Mobile native shell (Capacitor)
import { ErrorBoundary } from "./components/ErrorBoundary";
import { MobileErrorFallback } from "./app-mobile/components/MobileErrorFallback";
import { OfflineBanner } from "./components/OfflineBanner";
import QuotaBanner from "./components/QuotaBanner";
import { ConnectivityWatcher } from "./components/ConnectivityWatcher";
const MobileShell = lazy(() => import("./app-mobile/layouts/MobileShell"));
const MobileWaouhChat = lazy(() => import("./app-mobile/screens/WaouhChatScreen"));
const MobileConversations = lazy(() => import("./app-mobile/screens/ChatListScreen"));
const MobileChatThread = lazy(() => import("./app-mobile/screens/ChatScreen"));
const MobileBots = lazy(() => import("./app-mobile/screens/bots/AiAgentsListScreen"));
const MobileCreateBot = lazy(() => import("./app-mobile/screens/bots/KnowledgeBaseCreateWizard"));
const MobileBotDetail = lazy(() => import("./app-mobile/screens/bots/KnowledgeBaseDetailScreen"));
const MobileBotEntryForm = lazy(() => import("./app-mobile/screens/bots/NativeEntryFormScreen"));
const MobileWhatsApp = lazy(() => import("./app-mobile/screens/WhatsAppScreen"));
const MobileDiffusion = lazy(() => import("./app-mobile/screens/DiffusionScreen"));
const MobilePartner = lazy(() => import("./app-mobile/screens/partner/PartnerHomeScreen"));
const MobilePartnerBusinesses = lazy(() => import("./app-mobile/screens/partner/PartnerBusinessesScreen"));
const MobilePartnerProducts = lazy(() => import("./app-mobile/screens/partner/PartnerProductsScreen"));
const MobilePartnerSales = lazy(() => import("./app-mobile/screens/partner/PartnerSalesScreen"));
const MobilePartnerPayouts = lazy(() => import("./app-mobile/screens/partner/PartnerPayoutsScreen"));
const MobilePartnerPayments = lazy(() => import("./app-mobile/screens/partner/PartnerPaymentsScreen"));
const MobileAuthHome = lazy(() => import("./app-mobile/screens/auth/AuthHomeScreen"));
const MobileAuthEmail = lazy(() => import("./app-mobile/screens/auth/EmailAuthScreen"));
const MobileAuthOtp = lazy(() => import("./app-mobile/screens/auth/WhatsAppOtpScreen"));
const MobileProfile = lazy(() => import("./app-mobile/screens/ProfileScreen"));
const FaIaScreen = lazy(() => import("./app-mobile/screens/FaIaScreen"));
const BiBrickHome = lazy(() => import("./erp/BrickHome").then((m) => ({ default: m.BiBrickHome })));
const PresenceBrickHome = lazy(() => import("./erp/BrickHome").then((m) => ({ default: m.PresenceBrickHome })));

const AgentTypePicker = lazy(() => import("./app-mobile/screens/agents/AgentTypePickerScreen"));
const BiAgentWizard = lazy(() => import("./app-mobile/screens/agents/BiAgentWizard"));
const BiAgentDetail = lazy(() => import("./app-mobile/screens/agents/BiAgentDetailScreen"));
const StockAgentWizard = lazy(() => import("./app-mobile/screens/agents/StockAgentWizard"));
const StockAgentDashboard = lazy(() => import("./app-mobile/screens/agents/StockAgentDashboard"));
const AttendanceAgentWizard = lazy(() => import("./app-mobile/screens/agents/AttendanceAgentWizard"));
const AttendanceDashboard = lazy(() => import("./app-mobile/screens/agents/AttendanceDashboard"));
const PublicCheckin = lazy(() => import("./app-mobile/screens/agents/PublicCheckinScreen"));
const MobileNotifications = lazy(() => import("./app-mobile/screens/NotificationsScreen"));
const RequireMobileAuth = lazy(() => import("./app-mobile/guards/RequireMobileAuth"));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 5 * 60 * 1000,
      gcTime: 30 * 60 * 1000,
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
    },
  },
});

const LegacyPartnerCodeProductRedirect = () => {
  const { code } = useParams();
  return <Navigate to={`/app/partner/b/${encodeURIComponent(code || "")}/produits`} replace />;
};

const LegacyPartnerBusinessProductRedirect = () => {
  const { businessId } = useParams();
  return <Navigate to={`/app/partner/businesses/${encodeURIComponent(businessId || "")}/products`} replace />;
};

const AppContent = () => {
  useActivityTracking();
  
  return (
    <Suspense fallback={<DeferredRouteFallback />}>
      <OfflineBanner />
      <WaouhQuickReplyBridge />
      <FrontendModulesProvider><WaouhModuleAccessGate><Routes>
        <Route path="/exchange" element={<WaouhGuestExchangePage />} />
        <Route path="/echange-deal" element={<WaouhDealRoomGuestPage />} />
        <Route path="/livraison" element={<WaouhCourierPage />} />
                  {/* Routes avec layout principal */}
                  <Route element={<MainLayout />}>
                    {/* Modules web historiques — hors périmètre Flutter : réservés aux administrateurs */}
                    <Route path="/legacy" element={<FlutterParityGate><Index /></FlutterParityGate>} />
                    <Route path="/home" element={<FlutterParityGate><HomePage /></FlutterParityGate>} />
                    <Route path="/chat" element={<FlutterParityGate><KpakpatoPage /></FlutterParityGate>} />
                    <Route path="/dashboard" element={<FlutterParityGate><DashboardPage /></FlutterParityGate>} />
                    
                    {/* Gestion des bots */}
                    <Route path="/bots" element={<FlutterParityGate><BotManagementPage /></FlutterParityGate>} />
                    
                    {/* Campagnes de partage */}
                    <Route path="/social-campaigns" element={<FlutterParityGate><SocialSharingCampaignsPage /></FlutterParityGate>} />
                    
                    {/* WhatsApp Connect */}
                    <Route path="/whatsapp-connect" element={<FlutterParityGate><WhatsAppConnectPage /></FlutterParityGate>} />
                    <Route path="/whatsapp-diffusion" element={<FlutterParityGate><WhatsAppDiffusionPage /></FlutterParityGate>} />

                    
                    {/* SEO Pages */}
                    <Route path="/features" element={<FeaturesPage />} />
                    <Route path="/recette" element={<FlutterParityGate><RecettePage /></FlutterParityGate>} />
                    <Route path="/app/recette" element={<FlutterParityGate><RecettePage /></FlutterParityGate>} />
                    <Route path="/docs/architecture" element={<FlutterParityGate><ArchitecturePage /></FlutterParityGate>} />
                    <Route path="/app/docs/architecture" element={<FlutterParityGate><ArchitecturePage /></FlutterParityGate>} />

                    <Route path="/reseau-waouh" element={<WaouhNetworkPage />} />
                    <Route path="/pricing" element={<PricingPage />} />
                    <Route path="/payment-history" element={<PaymentHistoryPage />} />
                    <Route path="/faq" element={<FAQPage />} />
                    <Route path="/blog" element={<BlogPage />} />
                    <Route path="/blog/:slug" element={<BlogPostPage />} />
                    <Route path="/testimonials" element={<TestimonialsPage />} />
                    <Route path="/use-case/ecommerce" element={<UseCaseEcommercePage />} />
                    <Route path="/use-case/support" element={<UseCaseSupportPage />} />
                    
                    {/* Modules IA (hors périmètre Flutter) */}
                    <Route path="/modules/business" element={<FlutterParityGate><BusinessModule /></FlutterParityGate>} />
                    <Route path="/knowledge-bases" element={<FlutterParityGate><KnowledgeBasesPage /></FlutterParityGate>} />
                    <Route path="/modules/visual-creator" element={<FlutterParityGate><VisualCreatorModule /></FlutterParityGate>} />
                    <Route path="/visual-gallery" element={<FlutterParityGate><VisualGalleryPage /></FlutterParityGate>} />
                    
                    {/* Marketing (hors périmètre Flutter) */}
                    <Route path="/marketing-gallery" element={<FlutterParityGate><MarketingGallery /></FlutterParityGate>} />
                    <Route path="/video-production" element={<FlutterParityGate><VideoProductionPage /></FlutterParityGate>} />
                    <Route path="/video-production/calendar" element={<FlutterParityGate><VideoProductionCalendar /></FlutterParityGate>} />
                    <Route path="/video-production/generate" element={<FlutterParityGate><VideoGenerationPage /></FlutterParityGate>} />
                    <Route path="/video-library" element={<FlutterParityGate><VideoLibraryPage /></FlutterParityGate>} />
                    <Route path="/promotional-text/:videoId" element={<FlutterParityGate><PromotionalTextGeneratorPage /></FlutterParityGate>} />
                    <Route path="/video-assets" element={<FlutterParityGate><VideoAssetsPage /></FlutterParityGate>} />
                    
                    {/* Support et compte (hors périmètre Flutter) */}
                    <Route path="/support" element={<FlutterParityGate><SupportPage /></FlutterParityGate>} />
                    <Route path="/account" element={<AuthRoute><FlutterParityGate><AccountPage /></FlutterParityGate></AuthRoute>} />
                    
                    {/* Tests système */}
                    <Route path="/system-test" element={<FlutterParityGate><SystemTestPage /></FlutterParityGate>} />
                    <Route path="/platform-test" element={<FlutterParityGate><PlatformTestPage /></FlutterParityGate>} />

                    
                    {/* Admin dashboard - Protected */}
                    <Route path="/admin" element={<AdminRoute><AdminDashboardPage /></AdminRoute>} />
                    <Route path="/admin/roles" element={<AdminRoute><AdminRolesPage /></AdminRoute>} />
                    <Route path="/admin/modules" element={<AdminRoute><AdminModulesPage /></AdminRoute>} />
                    <Route path="/admin/permissions" element={<AdminRoute><AdminPermissionsPage /></AdminRoute>} />
                    <Route path="/admin/users" element={<AdminRoute><AdminUsersManagementPage /></AdminRoute>} />
          <Route path="/admin/logs" element={<AdminRoute><SystemLogsPage /></AdminRoute>} />
          <Route path="/admin/ia-creator" element={<AdminRoute><IACreatorAdminPage /></AdminRoute>} />
          <Route path="/admin/knowledge-bases" element={<AdminRoute><AdminKnowledgeBasesPage /></AdminRoute>} />
          <Route path="/admin/notification-test" element={<AdminRoute><NotificationTestPage /></AdminRoute>} />
          <Route path="/admin/payment-tests" element={<AdminRoute><PaymentTestPage /></AdminRoute>} />
          <Route path="/admin/bots-control" element={<AdminRoute><AdminBotsControlPage /></AdminRoute>} />
          <Route path="/admin/apresbac" element={<AdminRoute><AdminApresBacPage /></AdminRoute>} />
          <Route path="/admin/fa" element={<AdminRoute><AdminFaPage /></AdminRoute>} />
          <Route path="/apres-bac" element={<Navigate to="/app/apres-bac" replace />} />
                    
                     {/* CRM & Prospects (hors périmètre Flutter) */}
                     <Route path="/prospects" element={<FlutterParityGate><ProspectsLayout /></FlutterParityGate>} />
                     <Route path="/ia-prospect-precall" element={<FlutterParityGate><IAProspectPreCallPage /></FlutterParityGate>} />
                     <Route path="/prospect-preparation" element={<FlutterParityGate><ProspectPreparationPage /></FlutterParityGate>} />
                     <Route path="/evaluation-results" element={<FlutterParityGate><EvaluationResultsPage /></FlutterParityGate>} />

                     <Route path="/admin/waouh" element={<AdminRoute><WaouhPage /></AdminRoute>} />
                     <Route path="/waouh" element={<Navigate to="/admin/waouh" replace />} />
                     <Route path="/admin/waouh/demo" element={<AdminRoute><WaouhDemoPage /></AdminRoute>} />
                     <Route path="/waouh/demo" element={<Navigate to="/admin/waouh/demo" replace />} />
                     <Route path="/admin/waouh/radar" element={<AdminRoute><WaouhRadarPage /></AdminRoute>} />
                     <Route path="/admin/waouh/whatsapp-ops" element={<AdminRoute><WaouhWhatsAppOpsPage /></AdminRoute>} />
                     <Route path="/admin/waouh/diffusion-approvals" element={<AdminRoute><AdminDiffusionApprovalsPage /></AdminRoute>} />
                     <Route path="/admin/waouh/partners" element={<AdminRoute><AdminWaouhPartnersPage /></AdminRoute>} />
                     <Route path="/admin/waouh/data-control" element={<AdminRoute><AdminWaouhDataControlPage /></AdminRoute>} />
                    <Route path="/admin/waouh/tour-de-controle" element={<AdminRoute><AdminNexusControlTowerPage /></AdminRoute>} />
                     <Route path="/admin/waouh/monitoring" element={<AdminRoute><AdminWaouhMonitoringPage /></AdminRoute>} />
                     <Route path="/admin/waouh/businesses" element={<AdminRoute><AdminWaouhBusinessesPage /></AdminRoute>} />
                     <Route path="/admin/waouh/deals" element={<AdminRoute><AdminWaouhDealsPage /></AdminRoute>} />
                    <Route path="/admin/waouh/historique" element={<AdminRoute><AdminWaouhHistoriquePage /></AdminRoute>} />
                    <Route path="/admin/waouh/guardian" element={<AdminRoute><AdminGuardianPage /></AdminRoute>} />
                    <Route path="/admin/waouh/health-check" element={<AdminRoute><AdminWaouhHealthCheckPage /></AdminRoute>} />
                    <Route path="/admin/waouh/native-messaging" element={<AdminRoute><AdminWaouhNativeMessagingPage /></AdminRoute>} />
                    <Route path="/admin/waouh/contact-layer" element={<AdminRoute><AdminWaouhContactLayerPage /></AdminRoute>} />
                     <Route path="/partner" element={<Navigate to="/app/partner" replace />} />
                     <Route path="/partner/businesses" element={<Navigate to="/app/partner/businesses" replace />} />
                     <Route path="/partner/b/:code/produits" element={<LegacyPartnerCodeProductRedirect />} />
                     <Route path="/partner/businesses/:businessId/products" element={<LegacyPartnerBusinessProductRedirect />} />
                     <Route path="/partner/sales" element={<Navigate to="/app/partner/sales" replace />} />
                     <Route path="/partner/payouts" element={<Navigate to="/app/partner/payouts" replace />} />
                  </Route>
                  
                  {/* Accueil canonique bot.bj — même moteur et même UI que /app/chat */}
                  <Route path="/" element={<ErrorBoundary fallback={<MobileErrorFallback />}><MobileShell /></ErrorBoundary>}>
                    <Route index element={<WaouhAvatarHomePage />} />
                  </Route>

                  {/* Routes publiques sans layout */}
                  <Route path="/auth" element={<AuthPage />} />
                  <Route path="/reset-password" element={<ResetPasswordPage />} />
                  <Route path="/widget" element={<WidgetPage />} />
                  <Route path="/s/:shortCode" element={<ShortLinkRedirectPage />} />
                  <Route path="/bot-test/:botId" element={<BotTestPage />} />
                  <Route path="/bot/:botId" element={<PublicBotChatPage />} />
                  <Route path="/documentation" element={<DocumentationPortalPage />} />
                   <Route path="/yovo-gallery" element={<YovoGallery />} />
                   <Route path="/waouh-chat" element={<Navigate to="/app/chat" replace />} />
                   <Route path="/waouh/messages" element={<WaouhNativeMessagingPublicPage />} />
                   <Route path="/waouh/muse" element={<Navigate to="/app/avatar" replace />} />
                   <Route path="/waouh/nexus" element={<Navigate to="/app/chat" replace />} />

                  {/* WaouhApp — Mobile shell (Capacitor + web preview) */}
                  <Route path="/app/auth" element={<MobileAuthHome />} />
                  <Route path="/app/auth/email" element={<MobileAuthEmail />} />
                  <Route path="/app/auth/whatsapp" element={<MobileAuthOtp />} />
                  <Route path="/app" element={<ErrorBoundary fallback={<MobileErrorFallback />}><MobileShell /></ErrorBoundary>}>
                    <Route index element={<Navigate to="/app/chat" replace />} />
                    <Route path="chat" element={<WaouhChatRoomWindow><MobileConversations /></WaouhChatRoomWindow>} />
                    <Route path="chat/waouh" element={<RequireMobileAuth><MobileWaouhChat /></RequireMobileAuth>} />
                    <Route path="avatar" element={<WaouhAvatarHomePage settingsOnly />} />
                    <Route path="avatar/:mode" element={<RequireMobileAuth><WaouhAvatarModeToChat /></RequireMobileAuth>} />
                    <Route path="muse" element={<Navigate to="/app/avatar" replace />} />
                    <Route path="missions" element={<RequireMobileAuth><WaouhMissionsPage /></RequireMobileAuth>} />
                    <Route path="premium" element={<RequireMobileAuth><WaouhPremiumJourneyPage /></RequireMobileAuth>} />
                    <Route path="nexus" element={<WaouhSearchEntry />} />
                    <Route path="nexus-legacy" element={<WaouhSearchEntry />} />
                    <Route path="deal-room" element={<WaouhRoomRedirect />} />
                    <Route path="ia" element={<RequireMobileAuth><WaouhAiHubPage /></RequireMobileAuth>} />
                    <Route path="bots" element={<RequireMobileAuth><WaouhAiHubPage /></RequireMobileAuth>} />
                    <Route path="apresbac" element={<ApresBacPage />} />
                    <Route path="fa-ia" element={<FaIaScreen />} />
                    <Route path="radar-map" element={<WaouhRadarMapPage />} />
                    <Route path="command" element={<Navigate to="/app/avatar" replace />} />
                    <Route path="conversations" element={<Navigate to="/app/chat" replace />} />
                  </Route>
                  <Route path="/checkin/:token" element={<PublicCheckin />} />
                  <Route path="/app/presence/checkin" element={<PublicCheckin />} />
                  <Route path="/app" element={<RequireMobileAuth><ErrorBoundary fallback={<MobileErrorFallback />}><MobileShell /></ErrorBoundary></RequireMobileAuth>}>
                    <Route path="chat/match/:key" element={<WaouhMatchDeepLinkPage />} />
                    <Route path="chat/:id" element={<MobileChatThread />} />
                    <Route path="bots/new" element={<MobileCreateBot />} />
                    <Route path="bots/:id" element={<MobileBotDetail />} />
                    <Route path="bots/:id/table/:tableId/entry/:index" element={<MobileBotEntryForm />} />
                    <Route path="apres-bac" element={<ApresBacPage />} />
                    <Route path="fa" element={<FaIaScreen />} />
                    <Route path="agents" element={<MobileBots />} />
                    <Route path="agents/new" element={<AgentTypePicker />} />
                    <Route path="agents/bi" element={<BiBrickHome />} />
                    <Route path="agents/attendance" element={<PresenceBrickHome />} />
                    <Route path="agents/bi/new" element={<BiAgentWizard />} />

                    <Route path="agents/bi/:id" element={<BiAgentDetail />} />
                    <Route path="agents/stock" element={<StockAgentDashboard />} />
                    <Route path="agents/stock/new" element={<StockAgentWizard />} />
                    <Route path="agents/stock/:id" element={<StockAgentDashboard />} />
                    <Route path="agents/attendance/new" element={<AttendanceAgentWizard />} />
                    <Route path="agents/attendance/:id" element={<AttendanceDashboard />} />
                    <Route path="whatsapp" element={<MobileWhatsApp />} />
                    <Route path="whatsapp/conversationnel" element={<MobileWhatsApp />} />
                    <Route path="whatsapp/bi" element={<BiBrickHome />} />
                    <Route path="whatsapp/select-agent" element={<AgentTypePicker />} />
                    <Route path="whatsapp/agent/:agentId/insights" element={<WaouhAgentInsightsPage />} />
                    <Route path="whatsapp/agent/:agentId/catalogue" element={<WaouhAgentCataloguePage />} />
                    <Route path="stock" element={<StockAgentDashboard />} />
                    <Route path="presence" element={<PresenceBrickHome />} />
                    <Route path="diffusion" element={<MobileDiffusion />} />
                    <Route path="partner" element={<MobilePartner />} />
                    <Route path="partner/businesses" element={<PartnerRoute><MobilePartnerBusinesses /></PartnerRoute>} />
                    <Route path="partner/businesses/:businessId/products" element={<PartnerRoute><MobilePartnerProducts /></PartnerRoute>} />
                    <Route path="partner/b/:code/produits" element={<PartnerRoute><MobilePartnerProducts /></PartnerRoute>} />
                    <Route path="partner/sales" element={<PartnerRoute><MobilePartnerSales /></PartnerRoute>} />
                    <Route path="partner/payouts" element={<PartnerRoute><MobilePartnerPayouts /></PartnerRoute>} />
                    <Route path="partner/payments" element={<PartnerRoute><MobilePartnerPayments /></PartnerRoute>} />
                    <Route path="profile" element={<MobileProfile />} />
                    <Route path="notifications" element={<MobileNotifications />} />
                  </Route>

                  {/* Module Support Technique SIGDSTS — ISOLÉ, sans sidebar/header */}
                  <Route path="/sigdsts" element={<SupportTechniquePage />} />
                  <Route path="/sigdsts/guide" element={<SupportGuidePage />} />
                  <Route path="/sigdsts/tickets" element={<SupportTicketsPage />} />
                  <Route path="/sigdsts/tickets/:id" element={<SupportTicketDetailPage />} />
                  {/* Ticket Express : parcours public sans inscription */}
                  <Route path="/sigdsts/ticket-express" element={<SupportTicketExpressPage />} />
                  <Route path="/sigdsts/t/:token" element={<SupportGuestTicketPage />} />
                  {/* Quiz formation SIGDSTS — public, sans inscription */}
                  <Route path="/sigdsts/quiz" element={<SigdstsQuizIndexPage />} />
                  <Route path="/sigdsts/quiz/:moduleId" element={<SigdstsQuizPlayerPage />} />
                  <Route path="/sigdsts/quiz/:moduleId/result" element={<SigdstsQuizResultPage />} />
                  <Route path="/sigdsts/quiz/suivi/:token" element={<SigdstsQuizGuestHistoryPage />} />
                  <Route path="/sigdsts/quiz/verify" element={<SigdstsCertificateVerifyPage />} />
                  <Route path="/sigdsts/quiz/verify/:code" element={<SigdstsCertificateVerifyPage />} />
                  <Route path="/sigdsts/admin" element={<AdminRoute><SupportAdminDashboardPage /></AdminRoute>} />
                  <Route path="/sigdsts/admin/tickets" element={<AdminRoute><SupportAdminTicketsPage /></AdminRoute>} />
                  <Route path="/sigdsts/admin/quiz" element={<AdminRoute><AdminQuizAttemptsPage /></AdminRoute>} />
                  <Route path="/sigdsts/admin/knowledge" element={<AdminRoute><SupportKnowledgePage /></AdminRoute>} />

                  {/* Parité Flutter : toute route /app inconnue retombe sur le Chat */}
                  <Route path="/app/*" element={<Navigate to="/app/chat" replace />} />

                  {/* Route 404 */}
                  <Route path="*" element={<NotFound />} />

                </Routes></WaouhModuleAccessGate></FrontendModulesProvider>
              </Suspense>
  );
};

const App = () => {
  // Initialisation différée pour ne pas bloquer le premier paint
  useEffect(() => {
    const ric = (window as any).requestIdleCallback as
      | ((cb: () => void, opts?: { timeout: number }) => number)
      | undefined;
    const run = () => {
      registerServiceWorker();
      initPerformanceMonitoring();
    };
    if (ric) ric(run, { timeout: 3000 });
    else setTimeout(run, 1500);
  }, []);


  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="light">
        <LanguageProvider>
          <TooltipProvider>
            <Toaster />
            <Sonner />
            <ConnectivityWatcher />
            <QuotaBanner />
            <BrowserRouter>
              <GoogleAnalytics />
              <AuthProvider>
                <UserProvider>
                  <AppContent />
                </UserProvider>
              </AuthProvider>
            </BrowserRouter>
          </TooltipProvider>
        </LanguageProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
};

export default App;
