/**
 * Authentication Service
 *
 * UUID-based local identity — no wallet required.
 * Identity is generated once and persisted in AsyncStorage.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import {v4 as uuidv4} from 'uuid';
import {generateGameName} from '../utils/nameGenerator';

const USER_ID_KEY = 'user_id';
const USER_PROFILE_KEY = 'user_profile';

export interface AuthResult {
  success: boolean;
  userId?: string;
  peerId?: string;
  displayName?: string;
  error?: string;
  exists?: boolean;
}

/**
 * Derive peer ID from user UUID
 * Format: peer_<first 8 chars of UUID>
 */
export const derivePeerId = (userId: string): string => {
  return `peer_${userId.replace(/-/g, '').slice(0, 8)}`;
};

/**
 * Check whether a local user identity exists
 */
export const checkUserExists = async (): Promise<AuthResult> => {
  try {
    const userId = await AsyncStorage.getItem(USER_ID_KEY);
    const profileJson = await AsyncStorage.getItem(USER_PROFILE_KEY);
    const profile = profileJson ? JSON.parse(profileJson) : null;

    return {
      success: true,
      exists: userId !== null,
      userId: userId || undefined,
      peerId: userId ? derivePeerId(userId) : undefined,
      displayName: profile?.displayName || undefined,
    };
  } catch (error: any) {
    return {success: false, error: error.message};
  }
};

/**
 * Login with existing local identity
 */
export const loginExistingUser = async (): Promise<AuthResult> => {
  try {
    const userId = await AsyncStorage.getItem(USER_ID_KEY);
    if (!userId) {
      return {success: false, error: 'No local identity found'};
    }
    const profileJson = await AsyncStorage.getItem(USER_PROFILE_KEY);
    const profile = profileJson ? JSON.parse(profileJson) : null;

    return {
      success: true,
      userId,
      peerId: derivePeerId(userId),
      displayName: profile?.displayName || generateGameName(),
    };
  } catch (error: any) {
    return {success: false, error: error.message};
  }
};

/**
 * Create a new local identity with the given display name
 */
export const createNewUser = async (displayName: string): Promise<AuthResult> => {
  try {
    const userId = uuidv4();
    const profile = {
      displayName,
      gender: 'prefer-not-to-say',
      dateOfBirth: '',
    };

    await Promise.all([
      AsyncStorage.setItem(USER_ID_KEY, userId),
      AsyncStorage.setItem(USER_PROFILE_KEY, JSON.stringify(profile)),
    ]);

    return {
      success: true,
      userId,
      peerId: derivePeerId(userId),
      displayName,
    };
  } catch (error: any) {
    return {success: false, error: error.message};
  }
};

/**
 * Clear local identity (logout)
 */
export const logout = async (): Promise<void> => {
  await Promise.all([
    AsyncStorage.removeItem(USER_ID_KEY),
    AsyncStorage.removeItem(USER_PROFILE_KEY),
  ]);
};
