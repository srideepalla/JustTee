/**
 * Auth Screen
 *
 * Simple one-step onboarding:
 * - Generate a random game-style node name
 * - User can re-roll until happy
 * - Tap "Join Network" to create local identity and proceed
 */

import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import {colors, fonts} from '../theme/colors';
import {checkUserExists, loginExistingUser, createNewUser} from '../services/AuthService';
import {useAppStore} from '../store/appStore';
import {generateGameName} from '../utils/nameGenerator';

interface Props {
  onAuthSuccess: () => void;
}

export default function AuthScreen({onAuthSuccess}: Props) {
  const [isLoading, setIsLoading] = useState(false);
  const [generatedName, setGeneratedName] = useState('');
  const handleAuthSuccess = useAppStore(state => state.handleAuthSuccess);

  useEffect(() => {
    setGeneratedName(generateGameName());
    // Auto-login if identity already exists
    (async () => {
      const result = await checkUserExists();
      if (result.exists && result.userId && result.peerId) {
        const login = await loginExistingUser();
        if (login.success && login.userId && login.peerId) {
          await handleAuthSuccess(login.userId, login.peerId, login.displayName);
          onAuthSuccess();
        }
      }
    })();
  }, []);

  const handleJoin = async () => {
    if (!generatedName) return;
    setIsLoading(true);
    try {
      const result = await createNewUser(generatedName);
      if (!result.success || !result.userId || !result.peerId) {
        throw new Error(result.error || 'Failed to create identity');
      }
      await handleAuthSuccess(result.userId, result.peerId, result.displayName);
      onAuthSuccess();
    } catch (error: any) {
      console.error('[AuthScreen] Join failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        {/* Logo */}
        <View style={styles.logoContainer}>
          <Text style={styles.logo}>gptee.org</Text>
          <Text style={styles.tagline}>gpt for everyone, free.</Text>
        </View>

        <Text style={styles.description}>
          Choose a name for your node. This will identify you across the P2P
          network.
        </Text>

        {/* Name generator */}
        <View style={styles.nameContainer}>
          <Text style={styles.nameLabel}>Your Node Name</Text>
          <View style={styles.nameDisplay}>
            <Text style={styles.nameText}>{generatedName}</Text>
            <TouchableOpacity
              style={styles.generateButton}
              onPress={() => setGeneratedName(generateGameName())}
              disabled={isLoading}>
              <Icon name="refresh-cw" size={18} color={colors.accent.primary} />
            </TouchableOpacity>
          </View>
          <Text style={styles.nameHint}>
            Tap the icon to generate a new name.
          </Text>
        </View>

        {/* Info cards */}
        <View style={styles.infoCards}>
          <View style={styles.infoCard}>
            <Icon name="zap" size={22} color={colors.accent.primary} />
            <Text style={styles.infoText}>Free AI inference via P2P network</Text>
          </View>
          <View style={styles.infoCard}>
            <Icon name="lock" size={22} color={colors.accent.primary} />
            <Text style={styles.infoText}>Private · end-to-end encrypted</Text>
          </View>
          <View style={styles.infoCard}>
            <Icon name="users" size={22} color={colors.accent.primary} />
            <Text style={styles.infoText}>Earn by providing LLM inference</Text>
          </View>
        </View>

        <TouchableOpacity
          style={[styles.joinButton, isLoading && styles.joinButtonDisabled]}
          onPress={handleJoin}
          disabled={isLoading}>
          {isLoading ? (
            <View style={styles.loadingRow}>
              <ActivityIndicator color={colors.background.primary} size="small" />
              <Text style={styles.joinButtonText}>joining...</Text>
            </View>
          ) : (
            <>
              <Icon name="arrow-right" size={20} color={colors.background.primary} />
              <Text style={styles.joinButtonText}>join network</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  content: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logo: {
    fontSize: 48,
    fontFamily: fonts.bold,
    color: colors.accent.primary,
    textAlign: 'center',
    marginBottom: 8,
    letterSpacing: -1,
  },
  tagline: {
    fontSize: 14,
    fontFamily: fonts.regular,
    color: colors.text.secondary,
    textAlign: 'center',
  },
  description: {
    fontSize: 14,
    fontFamily: fonts.regular,
    color: colors.text.secondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 32,
  },
  nameContainer: {
    marginBottom: 32,
  },
  nameLabel: {
    fontSize: 14,
    fontFamily: fonts.medium,
    color: colors.text.primary,
    marginBottom: 8,
  },
  nameDisplay: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.card,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  nameText: {
    flex: 1,
    fontSize: 22,
    fontFamily: fonts.bold,
    color: colors.accent.primary,
  },
  generateButton: {
    padding: 8,
  },
  nameHint: {
    fontSize: 12,
    fontFamily: fonts.regular,
    color: colors.text.tertiary,
    marginTop: 6,
  },
  infoCards: {
    marginBottom: 40,
    gap: 10,
  },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.card,
    padding: 14,
    borderRadius: 12,
  },
  infoText: {
    fontSize: 14,
    fontFamily: fonts.medium,
    color: colors.text.primary,
    marginLeft: 12,
    flex: 1,
  },
  joinButton: {
    backgroundColor: colors.accent.primary,
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  joinButtonDisabled: {
    opacity: 0.6,
  },
  joinButtonText: {
    fontSize: 16,
    fontFamily: fonts.bold,
    color: colors.background.primary,
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
});
