import { StatusBar } from 'expo-status-bar';
import * as SecureStore from 'expo-secure-store';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ApiError } from '../api/client';
import { useAuth } from '../auth/AuthContext';
import { EyeOutlineIcon, LockOutlineIcon, UserOutlineIcon } from '../components/icons';
import { colors } from '../theme';

// SecureStore keys for the optional "记住密码" (Keystore/Keychain encrypted).
const KEY_REMEMBER = 'ztcos.login.remember';
const KEY_USERNAME = 'ztcos.login.username';
const KEY_PASSWORD = 'ztcos.login.password';

export default function LoginScreen() {
  const { login } = useAuth();
  const { width: windowWidth } = useWindowDimensions();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [agreed, setAgreed] = useState(false);
  const [focusedField, setFocusedField] = useState<'username' | 'password' | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const passwordRef = useRef<React.ComponentRef<typeof TextInput>>(null);

  // Restore remembered credentials on first mount.
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const savedRemember = await SecureStore.getItemAsync(KEY_REMEMBER);
        if (!active || savedRemember !== '1') {
          return;
        }
        const [savedUser, savedPassword] = await Promise.all([
          SecureStore.getItemAsync(KEY_USERNAME),
          SecureStore.getItemAsync(KEY_PASSWORD),
        ]);
        if (active) {
          setUsername(savedUser ?? '');
          setPassword(savedPassword ?? '');
          setRemember(true);
        }
      } catch {
        // Ignore read failures; the user can simply type credentials again.
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const persistRemembered = async (shouldRemember: boolean, user: string, pass: string) => {
    try {
      if (shouldRemember) {
        await Promise.all([
          SecureStore.setItemAsync(KEY_REMEMBER, '1'),
          SecureStore.setItemAsync(KEY_USERNAME, user),
          SecureStore.setItemAsync(KEY_PASSWORD, pass),
        ]);
      } else {
        await Promise.all([
          SecureStore.deleteItemAsync(KEY_REMEMBER),
          SecureStore.deleteItemAsync(KEY_USERNAME),
          SecureStore.deleteItemAsync(KEY_PASSWORD),
        ]);
      }
    } catch {
      // Remembering credentials is best-effort only.
    }
  };

  const handleLogin = async () => {
    if (loading) {
      return;
    }
    const trimmedUser = username.trim();
    if (!trimmedUser) {
      setError('请输入工号');
      return;
    }
    if (!password) {
      setError('请输入密码');
      return;
    }
    if (!agreed) {
      setError('请先阅读并同意《用户协议》和《纵腾集团隐私政策》');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      await login(trimmedUser, password);
      await persistRemembered(remember, trimmedUser, password);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('登录失败，请稍后重试');
      }
    } finally {
      setLoading(false);
    }
  };

  const showAgreement = (title: string) => {
    Alert.alert(title, '协议全文将在正式版本接入，当前仅作登录流程演示。');
  };

  const showRegister = () => {
    Alert.alert('注册提示', '账号由企业管理员统一开通，请联系管理员。');
  };

  const illustrationWidth = Math.min(340, windowWidth * 0.86);

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <View style={styles.illustrationWrap}>
            {/* Header artwork cropped from the reference design (940x840) */}
            <Image
              source={require('../../assets/login-illustration.png')}
              style={{ width: illustrationWidth, height: illustrationWidth * (840 / 940) }}
              resizeMode="contain"
            />
          </View>

          <View style={styles.form}>
            <View style={[styles.inputBox, focusedField === 'username' && styles.inputBoxFocused]}>
              <UserOutlineIcon size={22} />
              <TextInput
                style={styles.input}
                placeholder="请输入工号"
                placeholderTextColor={colors.textMuted}
                value={username}
                onChangeText={setUsername}
                onFocus={() => setFocusedField('username')}
                onBlur={() => setFocusedField(null)}
                autoCapitalize="none"
                autoCorrect={false}
                textContentType="username"
                returnKeyType="next"
                onSubmitEditing={() => passwordRef.current?.focus()}
              />
            </View>

            <View style={[styles.inputBox, focusedField === 'password' && styles.inputBoxFocused]}>
              <LockOutlineIcon size={22} />
              <TextInput
                ref={passwordRef}
                style={styles.input}
                placeholder="请输入密码"
                placeholderTextColor={colors.textMuted}
                value={password}
                onChangeText={setPassword}
                onFocus={() => setFocusedField('password')}
                onBlur={() => setFocusedField(null)}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoCorrect={false}
                textContentType="password"
                returnKeyType="done"
                onSubmitEditing={handleLogin}
              />
              <TouchableOpacity
                hitSlop={10}
                onPress={() => setShowPassword(v => !v)}
                accessibilityLabel={showPassword ? '隐藏密码' : '显示密码'}>
                <EyeOutlineIcon size={23} crossed={!showPassword} />
              </TouchableOpacity>
            </View>

            {/* Error floats directly under the password box; fixed row spacing keeps layout stable */}
            {error ? (
              <Text style={styles.errorText} numberOfLines={1}>
                {error}
              </Text>
            ) : null}

            {/* Remember password (right aligned, circle checkbox like the reference design) */}
            <TouchableOpacity
              activeOpacity={0.7}
              style={styles.rememberRow}
              onPress={() => setRemember(v => !v)}>
              <View style={[styles.radioOuter, remember && styles.radioOuterChecked]}>
                {remember ? <View style={styles.radioInner} /> : null}
              </View>
              <Text style={styles.rememberText}>记住密码</Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.85}
              disabled={loading}
              onPress={handleLogin}
              style={[styles.loginBtn, loading && styles.loginBtnLoading]}>
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.loginBtnText}>登录</Text>
              )}
            </TouchableOpacity>

            <View style={styles.agreementRow}>
              <TouchableOpacity
                activeOpacity={0.7}
                hitSlop={8}
                onPress={() => setAgreed(v => !v)}
                accessibilityLabel="同意用户协议和隐私政策">
                <View style={[styles.checkCircle, agreed && styles.checkCircleChecked]}>
                  {agreed ? <View style={styles.checkInner} /> : null}
                </View>
              </TouchableOpacity>
              <Text style={styles.agreementText}>
                阅读并同意
                <Text style={styles.linkText} onPress={() => showAgreement('用户协议')}>
                  《用户协议》
                </Text>
                和
                <Text style={styles.linkText} onPress={() => showAgreement('纵腾集团隐私政策')}>
                  《纵腾集团隐私政策》
                </Text>
              </Text>
            </View>
          </View>

          <View style={styles.registerRow}>
            <Text style={styles.registerHint}>还没有账户？</Text>
            <TouchableOpacity activeOpacity={0.7} hitSlop={8} onPress={showRegister}>
              <Text style={styles.registerLink}>注册</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  flex: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 28,
  },
  illustrationWrap: {
    alignItems: 'center',
    marginTop: 6,
  },
  form: {
    position: 'relative',
    marginTop: 20,
    paddingHorizontal: 20,
  },
  inputBox: {
    height: 56,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.2,
    borderColor: '#E4E7EE',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  inputBoxFocused: {
    borderColor: '#1677FF',
  },
  input: {
    flex: 1,
    marginLeft: 10,
    fontSize: 17,
    color: colors.textPrimary,
    paddingVertical: 0,
  },
  rememberRow: {
    alignSelf: 'flex-end',
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
    marginBottom: 4,
    paddingVertical: 4,
    paddingLeft: 8,
  },
  radioOuter: {
    width: 21,
    height: 21,
    borderRadius: 11,
    borderWidth: 1.8,
    borderColor: '#BFC4CE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOuterChecked: {
    borderColor: '#1677FF',
  },
  radioInner: {
    width: 11,
    height: 11,
    borderRadius: 6,
    backgroundColor: '#1677FF',
  },
  rememberText: {
    marginLeft: 8,
    fontSize: 16,
    color: colors.textPrimary,
  },
  errorText: {
    // Absolutely positioned in the fixed gap under the inputs so showing it never shifts the form.
    position: 'absolute',
    left: 26,
    right: 26,
    top: 138,
    fontSize: 12.5,
    color: colors.danger,
    lineHeight: 18,
  },
  loginBtn: {
    marginTop: 16,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#1677FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loginBtnLoading: {
    opacity: 0.75,
  },
  loginBtnText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#FFFFFF',
    letterSpacing: 2,
  },
  agreementRow: {
    marginTop: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkCircle: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1.5,
    borderColor: '#BFC4CE',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  checkCircleChecked: {
    borderColor: '#1677FF',
  },
  checkInner: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: '#1677FF',
  },
  agreementText: {
    fontSize: 13,
    color: '#7C818D',
    flexShrink: 1,
  },
  linkText: {
    color: '#1677FF',
  },
  registerRow: {
    marginTop: 36,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  registerHint: {
    fontSize: 16,
    color: '#6B707C',
  },
  registerLink: {
    fontSize: 16,
    color: '#1677FF',
    fontWeight: '500',
  },
});
