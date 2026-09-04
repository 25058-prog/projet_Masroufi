import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuthStore, readHeadlessAuthMirror } from '../store/useAuthStore';
import { walletsApi } from './walletsApi';
import { transactionsApi } from './transactionsApi';
import { parseMoneyMessage } from '../utils/parseMoneyMessage';

const DEBUG_LOG_KEY = 'masroufi_notification_debug_log';

export async function appendDebugLog(entry: string): Promise<void> {
  try {
    const existingRaw = await AsyncStorage.getItem(DEBUG_LOG_KEY);
    const existing: string[] = existingRaw ? JSON.parse(existingRaw) : [];
    existing.unshift(`${new Date().toLocaleTimeString()} ${entry}`);
    await AsyncStorage.setItem(DEBUG_LOG_KEY, JSON.stringify(existing.slice(0, 20)));
  } catch {
    // best-effort diagnostic only
  }
}

export async function readDebugLog(): Promise<string[]> {
  try {
    const raw = await AsyncStorage.getItem(DEBUG_LOG_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function clearDebugLog(): Promise<void> {
  try {
    await AsyncStorage.removeItem(DEBUG_LOG_KEY);
  } catch {
    // best-effort diagnostic only
  }
}

interface RawNotification {
  time?: string;
  app?: string;
  title?: string;
  titleBig?: string;
  text?: string;
  subText?: string;
  summaryText?: string;
  bigText?: string;
  groupedMessages?: { title?: string; text?: string }[];
}

// Bankily and Sedad transfers are BOTH sent through the same underlying
// Android app/package ("mr.bpm.digitalbanking.consumer") — the package name
// alone cannot tell them apart. The notification TEXT is the only reliable
// signal (e.g. it explicitly says "(SEDAD)" for a Sedad transfer), so text
// hints are checked first; the package name is only a fallback default.
const TEXT_APP_HINTS: { key: string; pattern: RegExp }[] = [
  { key: 'sedad', pattern: /sedad|سداد/i },
  { key: 'masrvi', pattern: /masrvi|مصرفي/i },
  { key: 'bankily', pattern: /bankily|بنكيلي/i },
];
const PACKAGE_APP_HINTS: { key: string; pattern: RegExp }[] = [{ key: 'bankily', pattern: /bpm\.digitalbanking/i }];

function detectSourceApp(text: string, app: string): string | undefined {
  for (const hint of TEXT_APP_HINTS) {
    if (hint.pattern.test(text)) return hint.key;
  }
  for (const hint of PACKAGE_APP_HINTS) {
    if (hint.pattern.test(app)) return hint.key;
  }
  return undefined;
}

// "مرسل" (sender) means money came IN from that person -> income.
// "مستفيد" (beneficiary/recipient) means the account holder sent money OUT
// to that person -> expense. Matched WITHOUT the leading "ال" (the/al-) on
// purpose: Arabic drops the alef when "ل" (to/for) precedes "ال", so real
// notifications read "للمستفيد" (to-the-beneficiary), not "المستفيد" —
// matching only the root avoids missing that grammatical form. Confirmed
// against real Bankily/Sedad notifications during testing.
const INCOME_HINT = /مرسل|sender|expéditeur/i;
const EXPENSE_HINT = /مستفيد|beneficiary|recipient|bénéficiaire/i;

function detectDirection(text: string): 'income' | 'expense' | null {
  if (EXPENSE_HINT.test(text)) return 'expense';
  if (INCOME_HINT.test(text)) return 'income';
  return null;
}

function extractCounterpartyName(text: string): string | undefined {
  const match = text.match(/(?:مرسل|مستفيد)\s*:\s*([^,.\n]+)/);
  return match ? match[1].trim() : undefined;
}

// Headless JS task: runs in the background (no UI, no React tree) whenever
// an Android notification arrives, even if the app isn't open.
export async function handleIncomingNotification({ notification }: { notification: string }): Promise<void> {
  await appendDebugLog(`task fired, len=${notification?.length ?? 0}`);
  if (!notification) return;

  let raw: RawNotification;
  try {
    raw = JSON.parse(notification);
  } catch (e) {
    await appendDebugLog(`JSON.parse failed: ${String(e)}`);
    return;
  }
  await appendDebugLog(`parsed app="${raw.app}" title="${raw.title}" text="${raw.text}"`);

  const groupedText = (raw.groupedMessages ?? []).map((m) => `${m.title ?? ''} ${m.text ?? ''}`).join(' ');
  const text = [raw.title, raw.titleBig, raw.text, raw.subText, raw.summaryText, raw.bigText, groupedText]
    .filter(Boolean)
    .join(' ')
    .trim();
  if (!text) {
    await appendDebugLog('stopped: no text extracted');
    return;
  }

  const sourceApp = detectSourceApp(text, raw.app ?? '');
  if (!sourceApp) {
    await appendDebugLog('stopped: app not recognized as a known mobile-money app');
    return;
  }

  const { amount, phone } = parseMoneyMessage(text);
  if (!amount || amount <= 0) {
    await appendDebugLog(`stopped: no amount found in text="${text}"`);
    return;
  }

  const direction = detectDirection(text);
  if (!direction) {
    await appendDebugLog(`stopped: could not tell income vs expense from text="${text}"`);
    return;
  }

  const counterpartyName = extractCounterpartyName(text);

  const mirror = await readHeadlessAuthMirror();
  if (!mirror) {
    await appendDebugLog('stopped: no auth mirror found (never logged in on this build?)');
    return;
  }
  useAuthStore.setState({ accessToken: mirror.accessToken, refreshToken: mirror.refreshToken });

  try {
    const wallets = await walletsApi.findAll();
    const wallet = wallets[0];
    if (!wallet) {
      await appendDebugLog('stopped: no wallet to record against');
      return;
    }

    await transactionsApi.create({
      walletId: wallet.id,
      type: direction,
      amount,
      description: `[${sourceApp}] ${text}`.slice(0, 200),
      counterpartyName,
      counterpartyPhone: phone ?? undefined,
      sourceApp,
    });
    await appendDebugLog(`SUCCESS: created ${direction} transaction amount=${amount}`);
  } catch (e) {
    await appendDebugLog(`stopped: API call failed: ${String(e)}`);
  }
}
