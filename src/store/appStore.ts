import { create } from 'zustand';
import { ProviderInfo, ChatMessage, PeerRole } from '../network/PeerProtocol';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { NodeSettings } from '../services/NodeSettingsService';
import type { NodeStats } from '../services/NodeStatsService';

export interface UserProfile {
  displayName: string;
  gender: 'male' | 'female' | 'other' | 'prefer-not-to-say';
  dateOfBirth: string; // YYYY-MM-DD format
}

export interface ChatHistory {
  id: string;
  name: string;
  timestamp: number;
  messages: ChatMessage[];
  starred?: boolean;
}

// Provider Mode Stats (LLM serving) — local tracking
export interface ProviderModeStats {
  requestsServed: number;
  tokensGenerated: number;
  selfRequests: number;
  selfTokensReceived: number;
  providerTimeMs: number;
  selfTimeMs: number;
  peakTokensPerSecond: number;
  lowestTokensPerSecond: number;

  // Uptime tracking
  sessionStartTime: number;
  sessionUptime: number;
  totalUptime: number;
  lastActivityTime: number;
}

interface AppState {
  // Identity
  peerId: string;
  role: PeerRole | null;

  // Authentication
  isAuthenticated: boolean;
  userId: string | null;   // UUID-based local identity (replaces walletAddress)
  nodeId: string | null;   // backend node ID (optional, for stats sync)

  // User profile
  userProfile: UserProfile | null;

  // Node settings (synced with backend — optional)
  nodeSettings: NodeSettings | null;

  // Node statistics (synced with backend — optional)
  backendNodeStats: NodeStats | null;

  // Connection
  connected: boolean;

  // Provider mode
  providerModeEnabled: boolean;
  modelLoaded: boolean;
  modelLoading: boolean;
  modelLoadProgress: number;
  modelError: string | null;
  jobsServed: number;
  batteryThreshold: number;

  // Model download
  modelDownloaded: boolean;
  modelDownloading: boolean;
  modelDownloadProgress: number;
  modelFilename: string | null;
  modelPath: string | null;

  // Consumer/chat
  providers: ProviderInfo[];
  selectedProvider: ProviderInfo | null;
  assignedProviderId: string | null;
  messages: ChatMessage[];
  isGenerating: boolean;
  currentRequestId: string | null;

  // Chat history
  chatHistory: ChatHistory[];
  currentChatId: string | null;

  // Provider Mode Stats (local tracking)
  providerModeStats: ProviderModeStats;

  // Logs
  logs: string[];

  // Local inference mode
  localInferenceMode: boolean;

  // Actions — identity
  setPeerId: (id: string) => void;
  setRole: (role: PeerRole) => void;
  setConnected: (v: boolean) => void;

  // Auth actions
  setAuthenticated: (authenticated: boolean, userId?: string, nodeId?: string) => void;
  checkAuthStatus: () => Promise<boolean>;
  handleAuthSuccess: (userId: string, peerId: string, displayName?: string) => Promise<void>;
  handleLogout: () => Promise<void>;

  setUserProfile: (profile: UserProfile) => void;
  setOnboardingCompleted: (v: boolean) => void;
  loadUserProfile: () => Promise<void>;

  // Node Settings actions (optional backend sync)
  loadNodeSettings: () => Promise<void>;
  updateNodeSettings: (settings: Partial<NodeSettings>) => Promise<void>;
  setNodeSettings: (settings: NodeSettings | null) => void;

  // Node Stats actions (optional backend sync)
  loadNodeStats: () => Promise<void>;
  syncNodeStats: () => Promise<void>;
  setBackendNodeStats: (stats: NodeStats | null) => void;
  updateLocalNodeStat: (key: keyof NodeStats, value: number) => void;

  setProviderModeEnabled: (v: boolean) => Promise<void>;
  loadProviderModeEnabled: () => Promise<void>;
  setBatteryThreshold: (threshold: number) => Promise<void>;
  loadBatteryThreshold: () => Promise<void>;
  setModelLoaded: (v: boolean) => void;
  setModelLoading: (v: boolean) => void;
  setModelLoadProgress: (v: number) => void;
  setModelError: (e: string | null) => void;
  incrementJobsServed: () => void;
  updateProviderStats: (tokensGenerated: number, durationMs: number) => Promise<void>;
  setModelDownloaded: (v: boolean) => void;
  setModelDownloading: (v: boolean) => void;
  setModelDownloadProgress: (v: number) => void;
  setModelFilename: (filename: string | null) => void;
  setModelPath: (path: string | null) => void;
  setProviders: (providers: ProviderInfo[]) => void;
  setSelectedProvider: (p: ProviderInfo | null) => void;
  setAssignedProviderId: (id: string | null) => void;
  addMessage: (msg: ChatMessage) => void;
  setMessages: (messages: ChatMessage[]) => void;
  appendStreamToken: (requestId: string, token: string) => void;
  finaliseMessage: (requestId: string, tokensGenerated: number, durationMs: number, fulfilledBy?: string) => void;
  setGenerating: (v: boolean) => void;
  setCurrentRequestId: (id: string | null) => void;
  setLocalInferenceMode: (v: boolean) => Promise<void>;
  loadLocalInferenceMode: () => Promise<void>;
  clearMessages: () => void;
  saveCurrentChat: () => Promise<void>;
  loadChat: (chatId: string) => Promise<void>;
  loadChatHistory: () => Promise<void>;
  deleteChat: (chatId: string) => Promise<void>;
  toggleStarChat: (chatId: string) => Promise<void>;
  renameChat: (chatId: string, newName: string) => Promise<void>;
  startNewChat: () => void;
  addLog: (msg: string) => void;
  loadLogs: () => Promise<void>;
  clearLogs: () => void;
  reset: () => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  peerId: '',
  role: null,
  connected: false,
  isAuthenticated: false,
  userId: null,
  nodeId: null,
  userProfile: null,
  nodeSettings: null,
  backendNodeStats: null,
  providerModeEnabled: false,
  modelLoaded: false,
  modelLoading: false,
  modelLoadProgress: 0,
  modelError: null,
  jobsServed: 0,
  batteryThreshold: 20,
  modelDownloaded: false,
  modelDownloading: false,
  modelDownloadProgress: 0,
  modelFilename: null,
  modelPath: null,
  providers: [],
  selectedProvider: null,
  assignedProviderId: null,
  messages: [],
  isGenerating: false,
  currentRequestId: null,
  chatHistory: [],
  currentChatId: null,
  logs: [],
  localInferenceMode: false,
  providerModeStats: {
    requestsServed: 0,
    tokensGenerated: 0,
    selfRequests: 0,
    selfTokensReceived: 0,
    providerTimeMs: 0,
    selfTimeMs: 0,
    peakTokensPerSecond: 0,
    lowestTokensPerSecond: Infinity,
    sessionStartTime: Date.now(),
    sessionUptime: 0,
    totalUptime: 0,
    lastActivityTime: Date.now(),
  },

  setPeerId: (id) => set({ peerId: id }),
  setRole: (role) => set({ role }),
  setConnected: (v) => set({ connected: v }),

  // ── Auth ────────────────────────────────────────────────────────────────────

  setAuthenticated: (authenticated, userId, nodeId) => {
    set({
      isAuthenticated: authenticated,
      userId: userId || null,
      nodeId: nodeId || null,
    });
  },

  checkAuthStatus: async () => {
    try {
      const { derivePeerId } = await import('../services/AuthService');
      const [userId, storedProfile, storedNodeId] = await Promise.all([
        AsyncStorage.getItem('user_id'),
        AsyncStorage.getItem('user_profile'),
        AsyncStorage.getItem('node_id'),
      ]);

      const authenticated = userId !== null;
      const peerId = userId ? derivePeerId(userId) : '';

      let userProfile = null;
      if (storedProfile) {
        try { userProfile = JSON.parse(storedProfile); } catch {}
      }

      set({
        isAuthenticated: authenticated,
        userId,
        nodeId: storedNodeId || get().nodeId,
        peerId: peerId || get().peerId,
        userProfile: userProfile || get().userProfile,
      });

      console.log('[AppStore] Auth status — authenticated:', authenticated, 'peerId:', peerId);
      return authenticated;
    } catch (error) {
      console.error('[AppStore] Failed to check auth status:', error);
      return false;
    }
  },

  handleAuthSuccess: async (userId, peerId, displayName) => {
    try {
      set({ isAuthenticated: true, userId, peerId });

      if (displayName) {
        const currentProfile = get().userProfile;
        const profileData: UserProfile = {
          displayName,
          gender: currentProfile?.gender || 'prefer-not-to-say',
          dateOfBirth: currentProfile?.dateOfBirth || '',
        };
        set({ userProfile: profileData });
        await AsyncStorage.setItem('user_profile', JSON.stringify(profileData));
      }

      // Update RelayClient peer ID
      const { relayClient } = await import('../network/RelayClient');
      if (relayClient?.updatePeerId) {
        await relayClient.updatePeerId(peerId);
      }

      // Optionally load backend settings/stats if nodeId is available
      const { nodeId } = get();
      if (nodeId) {
        try {
          await Promise.all([get().loadNodeSettings(), get().loadNodeStats()]);
        } catch (e) {
          console.warn('[AppStore] Backend sync failed (non-blocking):', e);
        }
      }

      console.log('[AppStore] Auth success — peerId:', peerId, 'displayName:', displayName);
    } catch (error) {
      console.error('[AppStore] Failed to handle auth success:', error);
    }
  },

  handleLogout: async () => {
    try {
      const { logout } = await import('../services/AuthService');
      const { clearAuthTokens } = await import('../api/httpClient');
      const { clearCachedSettings } = await import('../services/NodeSettingsService');
      const { clearCachedStats, stopPeriodicSync } = await import('../services/NodeStatsService');

      stopPeriodicSync();
      await Promise.all([logout(), clearAuthTokens(), clearCachedSettings(), clearCachedStats()]);

      set({
        isAuthenticated: false,
        userId: null,
        nodeId: null,
        userProfile: null,
        nodeSettings: null,
        backendNodeStats: null,
      });
    } catch (error) {
      console.error('[AppStore] Logout failed:', error);
      throw error;
    }
  },

  setUserProfile: async (profile) => {
    set({ userProfile: profile });
    try {
      await AsyncStorage.setItem('userProfile', JSON.stringify(profile));
    } catch (e) {
      console.error('[AppStore] Failed to save user profile:', e);
    }
  },

  loadUserProfile: async () => {
    try {
      const profileJson = await AsyncStorage.getItem('userProfile');
      if (profileJson) {
        set({ userProfile: JSON.parse(profileJson) });
      }
    } catch (e) {
      console.error('[AppStore] Failed to load user profile:', e);
    }
  },

  setOnboardingCompleted: () => {},

  // ── Node Settings (optional backend) ───────────────────────────────────────

  loadNodeSettings: async () => {
    try {
      const nodeId = get().nodeId;
      if (!nodeId) return;

      const { fetchNodeSettings } = await import('../services/NodeSettingsService');
      const settings = await fetchNodeSettings(nodeId);
      set({ nodeSettings: settings });

      const { modelDownloaded } = get();
      if (settings.provider_mode_enabled && !modelDownloaded) {
        await get().updateNodeSettings({ provider_mode_enabled: false });
      }
    } catch (error) {
      console.warn('[AppStore] loadNodeSettings failed (non-blocking):', error);
      const { loadCachedSettings } = await import('../services/NodeSettingsService');
      const cached = await loadCachedSettings();
      if (cached) set({ nodeSettings: cached });
    }
  },

  updateNodeSettings: async (partialSettings) => {
    try {
      const nodeId = get().nodeId;
      if (!nodeId) return;
      const { updateNodeSettings } = await import('../services/NodeSettingsService');
      const updated = await updateNodeSettings({ node_id: nodeId, ...partialSettings });
      set({ nodeSettings: updated });

      if (partialSettings.provider_mode_enabled !== undefined) {
        set({ providerModeEnabled: partialSettings.provider_mode_enabled });
      }
      if (partialSettings.battery_threshold !== undefined) {
        set({ batteryThreshold: partialSettings.battery_threshold });
      }
    } catch (error) {
      console.warn('[AppStore] updateNodeSettings failed (non-blocking):', error);
    }
  },

  setNodeSettings: (settings) => set({ nodeSettings: settings }),

  // ── Node Stats (optional backend) ──────────────────────────────────────────

  loadNodeStats: async () => {
    try {
      const nodeId = get().nodeId;
      if (!nodeId) return;

      const { fetchNodeStats } = await import('../services/NodeStatsService');
      const backendStats = await fetchNodeStats(nodeId);

      const proSessionStart = backendStats.pro_mode_session_uptime
        ? Date.now() - backendStats.pro_mode_session_uptime * 1000
        : Date.now();

      set({
        backendNodeStats: backendStats,
        providerModeStats: {
          requestsServed: backendStats.pro_mode_requests_served || 0,
          tokensGenerated: backendStats.pro_mode_tokens_generated || 0,
          selfRequests: backendStats.pro_mode_self_requests || 0,
          selfTokensReceived: 0,
          providerTimeMs: 0,
          selfTimeMs: 0,
          peakTokensPerSecond: backendStats.pro_mode_peak_t_s || 0,
          lowestTokensPerSecond: backendStats.pro_mode_low_t_s === 0 ? Infinity : backendStats.pro_mode_low_t_s,
          sessionStartTime: proSessionStart,
          sessionUptime: backendStats.pro_mode_session_uptime || 0,
          totalUptime: backendStats.pro_mode_total_uptime || 0,
          lastActivityTime: Date.now(),
        },
      });

      const { startPeriodicSync } = await import('../services/NodeStatsService');
      startPeriodicSync(() => {
        const { providerModeStats, nodeId: nid, providerModeEnabled } = get();
        if (!nid) return null as any;
        const proUptime = providerModeEnabled
          ? Math.floor((Date.now() - providerModeStats.sessionStartTime) / 1000)
          : 0;
        return {
          node_id: nid,
          pro_mode_requests_served: providerModeStats.requestsServed,
          pro_mode_tokens_generated: providerModeStats.tokensGenerated,
          pro_mode_self_requests: providerModeStats.selfRequests,
          pro_mode_peak_t_s: providerModeStats.peakTokensPerSecond,
          pro_mode_avg_t_s: 0,
          pro_mode_low_t_s: providerModeStats.lowestTokensPerSecond === Infinity ? 0 : providerModeStats.lowestTokensPerSecond,
          pro_mode_response_avg_time: providerModeStats.requestsServed > 0
            ? Math.floor(providerModeStats.providerTimeMs / providerModeStats.requestsServed)
            : 0,
          pro_mode_session_uptime: proUptime,
          pro_mode_total_uptime: providerModeStats.totalUptime,
          node_total_uptime: providerModeStats.totalUptime,
          node_last_active_time: new Date().toISOString(),
        };
      });
    } catch (error) {
      console.warn('[AppStore] loadNodeStats failed (non-blocking):', error);
      const { loadCachedStats } = await import('../services/NodeStatsService');
      const cached = await loadCachedStats();
      if (cached) set({ backendNodeStats: cached });
    }
  },

  syncNodeStats: async () => {
    try {
      const { nodeId, providerModeStats, providerModeEnabled } = get();
      if (!nodeId) return;

      const { updateNodeStats } = await import('../services/NodeStatsService');
      const proUptime = providerModeEnabled
        ? Math.floor((Date.now() - providerModeStats.sessionStartTime) / 1000)
        : 0;

      const updated = await updateNodeStats({
        node_id: nodeId,
        pro_mode_requests_served: providerModeStats.requestsServed,
        pro_mode_tokens_generated: providerModeStats.tokensGenerated,
        pro_mode_self_requests: providerModeStats.selfRequests,
        pro_mode_peak_t_s: providerModeStats.peakTokensPerSecond,
        pro_mode_avg_t_s: 0,
        pro_mode_low_t_s: providerModeStats.lowestTokensPerSecond === Infinity ? 0 : providerModeStats.lowestTokensPerSecond,
        pro_mode_response_avg_time: providerModeStats.requestsServed > 0
          ? Math.floor(providerModeStats.providerTimeMs / providerModeStats.requestsServed)
          : 0,
        pro_mode_session_uptime: proUptime,
        pro_mode_total_uptime: providerModeStats.totalUptime,
        node_total_uptime: providerModeStats.totalUptime,
        node_last_active_time: new Date().toISOString(),
      });
      set({ backendNodeStats: updated });
    } catch (error) {
      console.warn('[AppStore] syncNodeStats failed (non-blocking):', error);
    }
  },

  setBackendNodeStats: (stats) => set({ backendNodeStats: stats }),

  updateLocalNodeStat: (key, value) => {
    const current = get().backendNodeStats;
    if (current) set({ backendNodeStats: { ...current, [key]: value } });
  },

  // ── Provider mode ───────────────────────────────────────────────────────────

  setProviderModeEnabled: async (v) => {
    const { providerModeStats, modelDownloaded } = get();

    if (v && !modelDownloaded) {
      throw new Error('LLM model must be downloaded before enabling provider mode');
    }

    if (v) {
      set({ providerModeEnabled: v, providerModeStats: { ...providerModeStats, sessionStartTime: Date.now() } });
    } else {
      const sessionDuration = Math.floor((Date.now() - providerModeStats.sessionStartTime) / 1000);
      set({
        providerModeEnabled: v,
        providerModeStats: {
          ...providerModeStats,
          totalUptime: providerModeStats.totalUptime + sessionDuration,
          sessionStartTime: Date.now(),
          sessionUptime: 0,
        },
      });
    }

    try {
      await AsyncStorage.setItem('providerModeEnabled', v ? 'true' : 'false');
      const nodeId = get().nodeId;
      if (nodeId) {
        await get().updateNodeSettings({ provider_mode_enabled: v });
        if (!v) await get().syncNodeStats();
      }
    } catch (e) {
      console.error('[AppStore] Failed to save provider mode:', e);
    }
  },

  loadProviderModeEnabled: async () => {
    try {
      const value = await AsyncStorage.getItem('providerModeEnabled');
      if (value !== null) set({ providerModeEnabled: value === 'true' });
    } catch (e) {
      console.error('[AppStore] Failed to load provider mode:', e);
    }
  },

  setBatteryThreshold: async (threshold) => {
    try {
      await AsyncStorage.setItem('batteryThreshold', threshold.toString());
      set({ batteryThreshold: threshold });
      const nodeId = get().nodeId;
      if (nodeId) await get().updateNodeSettings({ battery_threshold: threshold });
    } catch (e) {
      console.error('[AppStore] Failed to save battery threshold:', e);
    }
  },

  loadBatteryThreshold: async () => {
    try {
      const value = await AsyncStorage.getItem('batteryThreshold');
      if (value !== null) set({ batteryThreshold: parseInt(value, 10) });
    } catch (e) {
      console.error('[AppStore] Failed to load battery threshold:', e);
    }
  },

  setModelLoaded: (v) => set({ modelLoaded: v }),
  setModelLoading: (v) => set({ modelLoading: v }),
  setModelLoadProgress: (v) => set({ modelLoadProgress: v }),
  setModelError: (e) => set({ modelError: e }),
  incrementJobsServed: () => set((s) => ({ jobsServed: s.jobsServed + 1 })),

  updateProviderStats: async (tokensGenerated, durationMs) => {
    const { providerModeStats, nodeId } = get();
    const tps = durationMs > 0 ? tokensGenerated / (durationMs / 1000) : 0;
    const newPeak = Math.max(providerModeStats.peakTokensPerSecond, tps);
    const newLowest = providerModeStats.lowestTokensPerSecond === Infinity
      ? tps
      : Math.min(providerModeStats.lowestTokensPerSecond, tps);

    const updated: ProviderModeStats = {
      ...providerModeStats,
      requestsServed: providerModeStats.requestsServed + 1,
      tokensGenerated: providerModeStats.tokensGenerated + tokensGenerated,
      providerTimeMs: providerModeStats.providerTimeMs + durationMs,
      peakTokensPerSecond: newPeak,
      lowestTokensPerSecond: newLowest,
      lastActivityTime: Date.now(),
    };
    set({ providerModeStats: updated });

    if (nodeId) {
      try {
        const { saveCachedStats } = await import('../services/NodeStatsService');
        const { providerModeEnabled } = get();
        const proUptime = providerModeEnabled
          ? Math.floor((Date.now() - updated.sessionStartTime) / 1000)
          : 0;
        await saveCachedStats({
          node_id: nodeId,
          pro_mode_requests_served: updated.requestsServed,
          pro_mode_tokens_generated: updated.tokensGenerated,
          pro_mode_self_requests: updated.selfRequests,
          pro_mode_peak_t_s: updated.peakTokensPerSecond,
          pro_mode_avg_t_s: 0,
          pro_mode_low_t_s: updated.lowestTokensPerSecond === Infinity ? 0 : updated.lowestTokensPerSecond,
          pro_mode_response_avg_time: updated.requestsServed > 0
            ? Math.floor(updated.providerTimeMs / updated.requestsServed) : 0,
          pro_mode_session_uptime: proUptime,
          pro_mode_total_uptime: updated.totalUptime,
          node_total_uptime: updated.totalUptime,
          node_last_active_time: new Date().toISOString(),
        });
      } catch (e) {
        console.error('[AppStore] Failed to cache provider stats:', e);
      }
    }
  },

  setModelDownloaded: (v) => set({ modelDownloaded: v }),
  setModelDownloading: (v) => set({ modelDownloading: v }),
  setModelDownloadProgress: (v) => set({ modelDownloadProgress: v }),
  setModelFilename: (filename) => set({ modelFilename: filename }),
  setModelPath: (path) => set({ modelPath: path }),

  setLocalInferenceMode: async (v) => {
    set({ localInferenceMode: v });
    try {
      await AsyncStorage.setItem('localInferenceMode', v ? 'true' : 'false');
    } catch (e) {
      console.error('[AppStore] Failed to save local inference mode:', e);
    }
  },

  loadLocalInferenceMode: async () => {
    try {
      const value = await AsyncStorage.getItem('localInferenceMode');
      if (value !== null) set({ localInferenceMode: value === 'true' });
    } catch (e) {
      console.error('[AppStore] Failed to load local inference mode:', e);
    }
  },

  setProviders: (providers) => set({ providers }),
  setSelectedProvider: (p) => set({ selectedProvider: p }),
  setAssignedProviderId: (id) => set({ assignedProviderId: id }),

  addMessage: (msg) =>
    set((s) => ({
      messages: [...s.messages, {
        ...msg,
        content: String(msg.content || ''),
        fulfilledBy: msg.fulfilledBy ? String(msg.fulfilledBy) : undefined,
      }],
    })),

  setMessages: (messages) =>
    set({ messages: messages.map(m => ({ ...m, content: String(m.content || '') })) }),

  appendStreamToken: (requestId, token) =>
    set((s) => {
      const messages = [...s.messages];
      const idx = messages.findIndex((m) => m.role === 'assistant' && m.id === requestId);
      const safeToken = String(token || '');
      if (idx === -1) {
        messages.push({ id: requestId, role: 'assistant', content: safeToken, timestamp: Date.now(), streaming: true });
      } else {
        messages[idx] = { ...messages[idx], content: String(messages[idx].content || '') + safeToken };
      }
      return { messages };
    }),

  finaliseMessage: (requestId, tokensGenerated, durationMs, fulfilledBy) =>
    set((s) => {
      const messages = s.messages.map((m) =>
        m.id === requestId
          ? { ...m, streaming: false, tokensGenerated, durationMs, fulfilledBy: fulfilledBy ? String(fulfilledBy) : '' }
          : m,
      );

      const tps = durationMs > 0 ? (tokensGenerated || 0) / (durationMs / 1000) : 0;
      const newPeak = Math.max(s.providerModeStats.peakTokensPerSecond, tps);
      const newLowest = s.providerModeStats.lowestTokensPerSecond === Infinity
        ? tps
        : Math.min(s.providerModeStats.lowestTokensPerSecond, tps);

      const updatedStats = {
        ...s.providerModeStats,
        selfRequests: s.providerModeStats.selfRequests + 1,
        selfTokensReceived: s.providerModeStats.selfTokensReceived + (tokensGenerated || 0),
        selfTimeMs: s.providerModeStats.selfTimeMs + (durationMs || 0),
        peakTokensPerSecond: newPeak,
        lowestTokensPerSecond: newLowest,
        lastActivityTime: Date.now(),
      };

      // Async cache/sync (non-blocking)
      setTimeout(async () => {
        try {
          const { saveCachedStats, updateNodeStats } = await import('../services/NodeStatsService');
          const { nodeId, providerModeEnabled } = get();
          if (nodeId) {
            const proUptime = providerModeEnabled
              ? Math.floor((Date.now() - updatedStats.sessionStartTime) / 1000) : 0;
            const payload = {
              node_id: nodeId,
              pro_mode_requests_served: updatedStats.requestsServed,
              pro_mode_tokens_generated: updatedStats.tokensGenerated,
              pro_mode_self_requests: updatedStats.selfRequests,
              pro_mode_peak_t_s: updatedStats.peakTokensPerSecond,
              pro_mode_avg_t_s: 0,
              pro_mode_low_t_s: updatedStats.lowestTokensPerSecond === Infinity ? 0 : updatedStats.lowestTokensPerSecond,
              pro_mode_response_avg_time: updatedStats.requestsServed > 0
                ? Math.floor(updatedStats.providerTimeMs / updatedStats.requestsServed) : 0,
              pro_mode_session_uptime: proUptime,
              pro_mode_total_uptime: updatedStats.totalUptime,
              node_total_uptime: updatedStats.totalUptime,
              node_last_active_time: new Date().toISOString(),
            };
            await saveCachedStats(payload);
            await updateNodeStats(payload);
          }
        } catch (e) {
          console.error('[AppStore] Failed to cache/sync stats:', e);
        }
      }, 0);

      return { messages, isGenerating: false, currentRequestId: null, providerModeStats: updatedStats };
    }),

  setGenerating: (v) => set({ isGenerating: v }),
  setCurrentRequestId: (id) => set({ currentRequestId: id }),
  clearMessages: () => set({ messages: [] }),

  saveCurrentChat: async () => {
    const { messages, currentChatId, chatHistory } = get();
    if (messages.length === 0) return;
    const firstUser = messages.find(m => m.role === 'user');
    const chatName = firstUser
      ? firstUser.content.slice(0, 50) + (firstUser.content.length > 50 ? '...' : '')
      : 'New Chat';
    const chat: ChatHistory = {
      id: currentChatId || `chat_${Date.now()}`,
      name: chatName,
      timestamp: Date.now(),
      messages: [...messages],
    };
    const existing = chatHistory.findIndex(c => c.id === chat.id);
    const updated = existing >= 0
      ? chatHistory.map((c, i) => (i === existing ? chat : c))
      : [chat, ...chatHistory];
    set({ chatHistory: updated, currentChatId: chat.id });
    try { await AsyncStorage.setItem('chatHistory', JSON.stringify(updated)); } catch {}
  },

  loadChat: async (chatId) => {
    const { chatHistory } = get();
    const chat = chatHistory.find(c => c.id === chatId);
    if (chat) set({ messages: [...chat.messages], currentChatId: chat.id, isGenerating: false, currentRequestId: null });
  },

  loadChatHistory: async () => {
    try {
      const json = await AsyncStorage.getItem('chatHistory');
      if (json) set({ chatHistory: JSON.parse(json) });
    } catch {}
  },

  deleteChat: async (chatId) => {
    const { chatHistory, currentChatId } = get();
    const updated = chatHistory.filter(c => c.id !== chatId);
    set({ chatHistory: updated });
    if (currentChatId === chatId) set({ messages: [], currentChatId: null });
    try { await AsyncStorage.setItem('chatHistory', JSON.stringify(updated)); } catch {}
  },

  toggleStarChat: async (chatId) => {
    const { chatHistory } = get();
    const updated = chatHistory.map(c => c.id === chatId ? { ...c, starred: !c.starred } : c);
    set({ chatHistory: updated });
    try { await AsyncStorage.setItem('chatHistory', JSON.stringify(updated)); } catch {}
  },

  renameChat: async (chatId, newName) => {
    const { chatHistory } = get();
    const updated = chatHistory.map(c => c.id === chatId ? { ...c, name: newName } : c);
    set({ chatHistory: updated });
    try { await AsyncStorage.setItem('chatHistory', JSON.stringify(updated)); } catch {}
  },

  startNewChat: () =>
    set({ messages: [], currentChatId: null, assignedProviderId: null, isGenerating: false, currentRequestId: null }),

  addLog: (msg) => {
    const { logService } = require('../services/LogService');
    let category: 'provider' | 'worker' | 'system' = 'system';
    let level: 'info' | 'success' | 'warning' | 'error' = 'info';

    if (msg.toLowerCase().includes('provider') || msg.toLowerCase().includes('llm') || msg.toLowerCase().includes('model')) {
      category = 'provider';
    }
    if (msg.includes('✅') || msg.toLowerCase().includes('success')) { level = 'success'; }
    else if (msg.includes('⚠️') || msg.toLowerCase().includes('warning')) { level = 'warning'; }
    else if (msg.includes('❌') || msg.toLowerCase().includes('error') || msg.toLowerCase().includes('failed')) { level = 'error'; }

    logService.addLog(msg, category, level);

    const timestamp = new Date().toLocaleTimeString();
    set((s) => ({ logs: [...s.logs, `[${timestamp}] ${msg}`].slice(-100) }));
  },

  loadLogs: async () => {
    try {
      const json = await AsyncStorage.getItem('activity_logs');
      if (json) set({ logs: JSON.parse(json) });
    } catch {}
  },

  clearLogs: async () => {
    const { logService } = require('../services/LogService');
    logService.clearLogs();
    try { await AsyncStorage.removeItem('activity_logs'); } catch {}
    set({ logs: [] });
  },

  reset: () =>
    set({ role: null, connected: false, providers: [], selectedProvider: null, messages: [], isGenerating: false, currentRequestId: null, currentChatId: null }),
}));
