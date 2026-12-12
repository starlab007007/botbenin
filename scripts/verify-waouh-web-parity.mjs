import fs from "node:fs";

const read = (path) => fs.readFileSync(path, "utf8");
const app = read("src/App.tsx");
const flutter = read("flutter_waouh_app/lib/live/live_app_production.dart");
const tabs = read("src/app-mobile/layouts/BottomTabBar.tsx");
const shell = read("src/app-mobile/layouts/MobileShell.tsx");
const chat = read("src/app-mobile/screens/ChatListScreen.tsx");
const chatWorkspace = read("src/components/waouh/WaouhEmbeddedWorkspace.tsx");
const nativeChatWorkspace = read("flutter_waouh_app/lib/live/live_chat_workspace.dart");
const nativeAccess = read("flutter_waouh_app/lib/live/access_policy.dart");
// Source unique des modules (barre latérale PC, rail tablette, menu complet mobile).
const sidebar = read("src/erp/WebErpShell.tsx") + "\n" + read("src/erp/navigation.ts");
const viewportTier = read("src/app-mobile/hooks/useViewportTier.ts");
const menuSheet = read("src/app-mobile/layouts/WorkspaceMenuSheet.tsx");
const tabletRail = read("src/app-mobile/layouts/TabletRail.tsx");
const sw = read("public/sw.js");

const fail = (message) => { throw new Error(`[WAOUH parity] ${message}`); };
const must = (content, token, message = token) => {
  if (!content.includes(token)) fail(message);
};

const flutterRoutes = [...flutter.matchAll(/path:\s*'([^']+)'/g)].map((match) => match[1]);
const requiredFlutterRoutes = [
  "/app/chat",
  "/app/chat/:id",
  "/app/notifications",
  "/app/ia",
  "/app/avatar",
  "/app/avatar/acheter",
  "/app/avatar/vendre",
  "/app/avatar/demander",
  "/app/missions",
  "/app/nexus",
  "/app/bots",
  "/app/apresbac",
  "/app/fa-ia",
  "/app/radar-map",
  "/app/whatsapp/conversationnel",
  "/app/whatsapp/bi",
  "/app/whatsapp/select-agent",
  "/app/whatsapp/agent/:agentId/insights",
  "/app/whatsapp/agent/:agentId/catalogue",
  "/app/stock",
  "/app/presence",
  "/app/whatsapp",
  "/app/presence/checkin",
  "/app/partner",
  "/app/partner/businesses",
  "/app/partner/businesses/:businessId/products",
  "/app/profile",
];

for (const route of requiredFlutterRoutes) {
  if (!flutterRoutes.includes(route)) fail(`Flutter reference route disappeared: ${route}`);
}

const webTokens = {
  "/app/chat": 'path="chat"',
  "/app/chat/waouh": 'path="chat/waouh"',
  "/app/chat/match/:key": 'path="chat/match/:key"',
  "/app/chat/:id": 'path="chat/:id"',
  "/app/notifications": 'path="notifications"',
  "/app/ia": 'path="ia"',
  "/app/avatar": 'path="avatar"',
  "/app/avatar/:mode": 'path="avatar/:mode"',
  "/app/missions": 'path="missions"',
  "/app/nexus": 'path="nexus"',
  "/app/bots": 'path="bots"',
  "/app/apresbac": 'path="apresbac"',
  "/app/fa-ia": 'path="fa-ia"',
  "/app/radar-map": 'path="radar-map"',
  "/app/whatsapp/conversationnel": 'path="whatsapp/conversationnel"',
  "/app/whatsapp/bi": 'path="whatsapp/bi"',
  "/app/whatsapp/select-agent": 'path="whatsapp/select-agent"',
  "/app/whatsapp/agent/:agentId/insights": 'path="whatsapp/agent/:agentId/insights"',
  "/app/whatsapp/agent/:agentId/catalogue": 'path="whatsapp/agent/:agentId/catalogue"',
  "/app/stock": 'path="stock"',
  "/app/presence": 'path="presence"',
  "/app/whatsapp": 'path="whatsapp"',
  "/app/presence/checkin": 'path="/app/presence/checkin"',
  "/app/partner": 'path="partner"',
  "/app/partner/businesses": 'path="partner/businesses"',
  "/app/partner/businesses/:businessId/products": 'path="partner/businesses/:businessId/products"',
  "/app/profile": 'path="profile"',
};

for (const [route, token] of Object.entries(webTokens)) {
  must(app, token, `Web route missing for Flutter route ${route}`);
}

must(app, '<Route path="/waouh/nexus" element={<Navigate to="/app/chat" replace />} />', "/waouh/nexus must open the Chat");
must(viewportTier, "export const DESKTOP_MIN_WIDTH = 1180", "Desktop breakpoint must remain 1180");
must(shell, "useViewportTier", "MobileShell must use the shared viewport tiers");
must(shell, "WorkspaceMenuSheet", "MobileShell must expose the full module menu");
must(shell, "TabletRail", "MobileShell must render the tablet rail");
must(menuSheet, "@/erp/navigation", "Mobile menu must read the single module source");
must(tabletRail, "onOpenMenu", "Tablet rail must open the full module menu");
must(chat, "layout === \"stack\" ? \"drawer\" : layout", "All authenticated viewports use the embedded chat workspace");
must(chatWorkspace, "<WaouhChatRoomWindow>", "Existing rooms must stay inside the chat workspace");
must(nativeChatWorkspace, "LiveMatchChatV2", "Existing matches must stay inside Flutter chat");
must(nativeChatWorkspace, "LiveDealRoomScreen", "Existing rooms must stay inside Flutter chat");
must(nativeAccess, "uri.path.startsWith('/app/chat/match/')", "Legacy match links must normalize without a separate route");
if(flutterRoutes.includes("/app/chat/match/:key") || flutterRoutes.includes("/app/chat/room")) fail("Flutter has a separate Deal Room route");

// Bots, Partenaires, Boutiques, Ventes, Diffusion… sont dans « Menu » (liste complète = barre latérale PC).
const expectedTabs = [
  ["/app/chat", "Chat"],
  ["/app/missions", "Missions"],
  ["/app/ia", "IA"],
  ["/app/avatar", "Avatar"],
];
for (const [route, label] of expectedTabs) {
  must(tabs, `to: '${route}'`, `Bottom tab route missing: ${route}`);
  must(tabs, `label: '${label}'`, `Bottom tab label missing: ${label}`);
}
must(tabs, "onOpenMenu", "Bottom bar must open the full module menu");
if (tabs.includes("label: 'WhatsApp IA'") || tabs.includes("label: 'Diffusion'")) {
  fail("Obsolete mobile bottom navigation is still present");
}

for (const label of [
  "Échanges WAOUH",
  "Recherche guidée",
  "Radar",
  "WhatsApp IA",
  "Diffusion",
  "Avatar",
  "Missions & veille",
  "Bots",
  "Agents IA",
  "Conversationnel",
  "BI WAOUH IA",
  "Stock WAOUH IA",
  "Présence QR",
  "Boutiques & magasins",
  "Ventes",
  "Partenaires",
  "AprèsBac IA",
  "FA IA",
]) {
  must(sidebar, `label: '${label}'`, `Desktop sidebar changed or missing: ${label}`);
}

const canonicalDesktopRoutes = [
  ["Échanges WAOUH", "/app/chat"],
  ["Recherche guidée", "/app/nexus"],
  ["Radar", "/app/radar-map"],
  ["WhatsApp IA", "/app/whatsapp"],
  ["Avatar", "/app/avatar"],
  ["Missions & veille", "/app/missions"],
  ["Bots", "/app/bots"],
  ["Agents IA", "/app/whatsapp/select-agent"],
  ["Conversationnel", "/app/whatsapp/conversationnel"],
  ["BI WAOUH IA", "/app/whatsapp/bi"],
  ["Stock WAOUH IA", "/app/stock"],
  ["Présence QR", "/app/presence"],
  ["Boutiques & magasins", "/app/partner/businesses"],
  ["AprèsBac IA", "/app/apresbac"],
  ["FA IA", "/app/fa-ia"],
];
for (const [label, route] of canonicalDesktopRoutes) {
  const literal = `label: '${label}', to: '${route}'`;
  const chatViaConstant =
    label === "Échanges WAOUH" &&
    route === "/app/chat" &&
    sidebar.includes("const CHAT_PATH = '/app/chat';") &&
    sidebar.includes("label: 'Échanges WAOUH', to: CHAT_PATH");
  if (!sidebar.includes(literal) && !chatViaConstant) {
    fail(`Desktop canonical route mismatch: ${label} -> ${route}`);
  }
}

must(sw, "const VERSION = 'v16-quick-reply-20261010';", "Service worker cache version must be v15-opportunity-os-20261004");

console.log("WAOUH Flutter/Web route parity: OK");
console.log(`Flutter reference routes checked: ${requiredFlutterRoutes.length}`);
console.log("Responsive tiers: phone <640 · tablet 640-1179 (rail + menu) · desktop >=1180");
console.log("Bottom navigation parity: Chat · Missions · IA · Avatar · Menu (19 modules)");
