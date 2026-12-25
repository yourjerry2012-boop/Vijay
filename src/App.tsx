import React, { useCallback, useEffect, useState } from 'react';
import {
  deleteUser,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  BarChart3,
  Clapperboard,
  Film,
  Home,
  PenTool,
  Settings,
  Users,
} from 'lucide-react';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from './firebase';
import { getCopy } from './i18n';
import {
  createDocId,
  getTodayKey,
  getYesterdayKey,
  type CoverKey,
  type GrowthEntry,
  type Language,
  type ModerationReport,
  type NavTab,
  type PublicProfile,
  type ReelPromotion,
  type ReportReason,
  type UserAccount,
  type UserBlock,
} from './types';
import { AuthGate } from './components/AuthGate';
import { BrandMark, OfflineIndicator, PWAInstallButton } from './components/BrandMark';
import { DiscoverTab } from './components/DiscoverTab';
import { ErrorBoundary } from './components/ErrorBoundary';
import { HomeTab } from './components/HomeTab';
import { PromoVideoTab } from './components/PromoVideoTab';
import { ReelsTab } from './components/ReelsTab';
import { ReportModal } from './components/ReportModal';
import { SettingsTab } from './components/SettingsTab';
import { StudioTab } from './components/StudioTab';
import { TrackerTab } from './components/TrackerTab';

const LOCAL_LANG_KEY = 'instaboost_lang';

function readInitialLanguage(): Language {
  try {
    const saved = localStorage.getItem(LOCAL_LANG_KEY);
    if (saved === 'hi' || saved === 'en') return saved;
  } catch {
    // Ignore storage access errors
  }
  return 'en';
}

export default function App() {
  const [authReady, setAuthReady] = useState(false);
  const [fbUser, setFbUser] = useState<User | null>(null);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [language, setLanguage] = useState<Language>(readInitialLanguage);
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [toast, setToast] = useState<string | null>(null);

  const [account, setAccount] = useState<UserAccount | null>(null);
  const [profiles, setProfiles] = useState<PublicProfile[]>([]);
  const [reels, setReels] = useState<ReelPromotion[]>([]);
  const [likedProfileIds, setLikedProfileIds] = useState<Set<string>>(new Set());
  const [likedReelIds, setLikedReelIds] = useState<Set<string>>(new Set());
  const [completedTaskIds, setCompletedTaskIds] = useState<Set<string>>(new Set());
  const [growthEntries, setGrowthEntries] = useState<GrowthEntry[]>([]);
  const [blocks, setBlocks] = useState<UserBlock[]>([]);
  const [reports, setReports] = useState<ModerationReport[]>([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [busyTaskId, setBusyTaskId] = useState<string | null>(null);

  const [reportTarget, setReportTarget] = useState<{
    targetType: 'profile' | 'reel';
    targetId: string;
    targetHandle: string;
  } | null>(null);

  const t = getCopy(language);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 2600);
  }, []);

  const persistLanguageLocal = (lang: Language) => {
    setLanguage(lang);
    try {
      localStorage.setItem(LOCAL_LANG_KEY, lang);
    } catch {
      // Ignore storage error
    }
  };

  // Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setFbUser(user);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const loadUserAndCommunity = useCallback(async (user: User) => {
    setDataLoading(true);
    try {
      const userRef = doc(db, 'users', user.uid);
      const userSnap = await getDoc(userRef);

      let loadedAccount: UserAccount;
      if (userSnap.exists()) {
        loadedAccount = userSnap.data() as UserAccount;
        setLanguage(loadedAccount.language);
      } else {
        const displayName = (user.displayName || user.email?.split('@')[0] || 'Creator').slice(0, 80);
        const initialLang = readInitialLanguage();
        const fresh: Omit<UserAccount, 'createdAt' | 'updatedAt'> & {
          createdAt: ReturnType<typeof serverTimestamp>;
          updatedAt: ReturnType<typeof serverTimestamp>;
        } = {
          uid: user.uid,
          email: user.email || '',
          displayName,
          instagramHandle: '',
          niche: 'Lifestyle',
          bio: '',
          language: initialLang,
          points: 0,
          streakDays: 0,
          lastTaskDate: '',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        await setDoc(userRef, fresh);
        loadedAccount = {
          ...fresh,
          createdAt: null,
          updatedAt: null,
        };
      }
      setAccount(loadedAccount);

      const todayKey = getTodayKey();
      const [
        profilesSnap,
        reelsSnap,
        profileLikesSnap,
        reelLikesSnap,
        tasksSnap,
        growthSnap,
        blocksSnap,
        reportsSnap,
      ] = await Promise.all([
        getDocs(query(collection(db, 'publicProfiles'), where('isPublic', '==', true), limit(60))),
        getDocs(query(collection(db, 'reels'), where('isPublic', '==', true), limit(60))),
        getDocs(query(collection(db, 'profileLikes'), where('likerUid', '==', user.uid), limit(100))),
        getDocs(query(collection(db, 'reelLikes'), where('likerUid', '==', user.uid), limit(100))),
        getDocs(
          query(
            collection(db, 'taskLogs'),
            where('ownerId', '==', user.uid),
            where('dateKey', '==', todayKey),
            limit(20)
          )
        ),
        getDocs(query(collection(db, 'growthEntries'), where('ownerId', '==', user.uid), limit(100))),
        getDocs(query(collection(db, 'blocks'), where('ownerId', '==', user.uid), limit(100))),
        getDocs(query(collection(db, 'reports'), where('reporterUid', '==', user.uid), limit(50))),
      ]);

      setProfiles(profilesSnap.docs.map((d) => d.data() as PublicProfile));
      setReels(reelsSnap.docs.map((d) => d.data() as ReelPromotion));
      setLikedProfileIds(
        new Set(profileLikesSnap.docs.map((d) => (d.data() as { profileId: string }).profileId))
      );
      setLikedReelIds(new Set(reelLikesSnap.docs.map((d) => (d.data() as { reelId: string }).reelId)));
      setCompletedTaskIds(
        new Set(tasksSnap.docs.map((d) => (d.data() as { taskId: string }).taskId))
      );
      setGrowthEntries(growthSnap.docs.map((d) => d.data() as GrowthEntry));
      setBlocks(blocksSnap.docs.map((d) => d.data() as UserBlock));
      setReports(reportsSnap.docs.map((d) => d.data() as ModerationReport));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'app_bootstrap');
    } finally {
      setDataLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authReady || !fbUser) {
      setAccount(null);
      return;
    }
    void loadUserAndCommunity(fbUser);
  }, [authReady, fbUser, loadUserAndCommunity]);

  const handleSignIn = async () => {
    setSigningIn(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch {
      setAuthError(t.auth.authError);
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setProfiles([]);
    setReels([]);
    setGrowthEntries([]);
    setBlocks([]);
    setReports([]);
    setLikedProfileIds(new Set());
    setLikedReelIds(new Set());
    setCompletedTaskIds(new Set());
    setActiveTab('home');
  };

  const handleLanguageChange = async (lang: Language) => {
    persistLanguageLocal(lang);
    if (!fbUser || !account) return;
    try {
      await updateDoc(doc(db, 'users', fbUser.uid), {
        language: lang,
        updatedAt: serverTimestamp(),
      });
      setAccount({ ...account, language: lang });
      showToast(lang === 'hi' ? 'भाषा हिंदी में बदली गई' : 'Language set to English');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${fbUser.uid}`);
    }
  };

  const handleToggleTask = async (taskId: string, points: number) => {
    if (!fbUser || !account || completedTaskIds.has(taskId)) return;
    setBusyTaskId(taskId);
    const todayKey = getTodayKey();
    const yesterdayKey = getYesterdayKey();
    const logId = `${fbUser.uid}_${todayKey}_${taskId}`;
    const nextStreak =
      account.lastTaskDate === todayKey
        ? account.streakDays
        : account.lastTaskDate === yesterdayKey
          ? account.streakDays + 1
          : account.streakDays === 0
            ? 1
            : account.streakDays;
    const nextPoints = account.points + points;

    try {
      const batch = writeBatch(db);
      batch.set(doc(db, 'taskLogs', logId), {
        ownerId: fbUser.uid,
        dateKey: todayKey,
        taskId,
        pointsAwarded: points,
        createdAt: serverTimestamp(),
      });
      batch.update(doc(db, 'users', fbUser.uid), {
        points: nextPoints,
        streakDays: nextStreak,
        lastTaskDate: todayKey,
        updatedAt: serverTimestamp(),
      });
      const myPublic = profiles.find((p) => p.uid === fbUser.uid);
      const nextPublicPoints = myPublic ? myPublic.points + points : 0;
      if (myPublic) {
        batch.update(doc(db, 'publicProfiles', fbUser.uid), {
          points: nextPublicPoints,
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();

      setCompletedTaskIds((prev) => new Set(prev).add(taskId));
      setAccount({
        ...account,
        points: nextPoints,
        streakDays: nextStreak,
        lastTaskDate: todayKey,
      });
      if (myPublic) {
        setProfiles((prev) =>
          prev.map((p) => (p.uid === fbUser.uid ? { ...p, points: nextPublicPoints } : p))
        );
      }
      showToast(`+${points} ${t.home.inAppPoints}`);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `taskLogs/${logId}`);
    } finally {
      setBusyTaskId(null);
    }
  };

  const handleSavePublicProfile = async (data: {
    instagramHandle: string;
    niche: string;
    bio: string;
    isPublic: boolean;
  }) => {
    if (!fbUser || !account) return;
    const pubRef = doc(db, 'publicProfiles', fbUser.uid);
    try {
      const existingPub = await getDoc(pubRef);
      const batch = writeBatch(db);
      batch.update(doc(db, 'users', fbUser.uid), {
        instagramHandle: data.instagramHandle,
        niche: data.niche,
        bio: data.bio,
        updatedAt: serverTimestamp(),
      });

      if (existingPub.exists()) {
        batch.update(pubRef, {
          displayName: account.displayName,
          instagramHandle: data.instagramHandle,
          niche: data.niche,
          bio: data.bio,
          isPublic: data.isPublic,
          updatedAt: serverTimestamp(),
        });
      } else {
        batch.set(pubRef, {
          uid: fbUser.uid,
          displayName: account.displayName,
          instagramHandle: data.instagramHandle,
          niche: data.niche,
          bio: data.bio,
          points: Math.min(account.points, 100),
          likesCount: 0,
          isPublic: data.isPublic,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();

      setAccount({
        ...account,
        instagramHandle: data.instagramHandle,
        niche: data.niche,
        bio: data.bio,
      });

      const updatedProfile: PublicProfile = {
        uid: fbUser.uid,
        displayName: account.displayName,
        instagramHandle: data.instagramHandle,
        niche: data.niche,
        bio: data.bio,
        points: existingPub.exists() ? (existingPub.data() as PublicProfile).points : Math.min(account.points, 100),
        likesCount: existingPub.exists() ? (existingPub.data() as PublicProfile).likesCount : 0,
        isPublic: data.isPublic,
        createdAt: null,
        updatedAt: null,
      };
      setProfiles((prev) => {
        const exists = prev.some((p) => p.uid === fbUser.uid);
        if (!data.isPublic) return prev.filter((p) => p.uid !== fbUser.uid);
        return exists
          ? prev.map((p) => (p.uid === fbUser.uid ? updatedProfile : p))
          : [updatedProfile, ...prev];
      });
      showToast(t.common.saved);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `publicProfiles/${fbUser.uid}`);
    }
  };

  const handleToggleProfileLike = async (profile: PublicProfile) => {
    if (!fbUser) return;
    const likeId = `${profile.uid}_${fbUser.uid}`;
    const currentlyLiked = likedProfileIds.has(profile.uid);
    try {
      const batch = writeBatch(db);
      if (currentlyLiked) {
        batch.delete(doc(db, 'profileLikes', likeId));
        batch.update(doc(db, 'publicProfiles', profile.uid), {
          likesCount: increment(-1),
          updatedAt: serverTimestamp(),
        });
      } else {
        batch.set(doc(db, 'profileLikes', likeId), {
          profileId: profile.uid,
          likerUid: fbUser.uid,
          createdAt: serverTimestamp(),
        });
        batch.update(doc(db, 'publicProfiles', profile.uid), {
          likesCount: increment(1),
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();

      setLikedProfileIds((prev) => {
        const next = new Set(prev);
        if (currentlyLiked) next.delete(profile.uid);
        else next.add(profile.uid);
        return next;
      });
      setProfiles((prev) =>
        prev.map((p) =>
          p.uid === profile.uid
            ? { ...p, likesCount: Math.max(0, p.likesCount + (currentlyLiked ? -1 : 1)) }
            : p
        )
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `profileLikes/${likeId}`);
    }
  };

  const handleSubmitReel = async (data: {
    title: string;
    caption: string;
    reelUrl: string;
    niche: string;
    coverKey: CoverKey;
  }) => {
    if (!fbUser || !account) return;
    const id = createDocId('reel');
    try {
      const payload = {
        id,
        ownerId: fbUser.uid,
        creatorName: account.displayName,
        instagramHandle: account.instagramHandle,
        title: data.title,
        caption: data.caption,
        reelUrl: data.reelUrl,
        niche: data.niche,
        coverKey: data.coverKey,
        isPublic: true,
        likesCount: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      await setDoc(doc(db, 'reels', id), payload);
      setReels((prev) => [{ ...payload, createdAt: null, updatedAt: null }, ...prev]);
      showToast(t.common.saved);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `reels/${id}`);
    }
  };

  const handleDeleteReel = async (reelId: string) => {
    try {
      await deleteDoc(doc(db, 'reels', reelId));
      setReels((prev) => prev.filter((r) => r.id !== reelId));
      showToast(t.reels.delete);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `reels/${reelId}`);
    }
  };

  const handleToggleReelLike = async (reel: ReelPromotion) => {
    if (!fbUser) return;
    const likeId = `${reel.id}_${fbUser.uid}`;
    const currentlyLiked = likedReelIds.has(reel.id);
    try {
      const batch = writeBatch(db);
      if (currentlyLiked) {
        batch.delete(doc(db, 'reelLikes', likeId));
        batch.update(doc(db, 'reels', reel.id), {
          likesCount: increment(-1),
          updatedAt: serverTimestamp(),
        });
      } else {
        batch.set(doc(db, 'reelLikes', likeId), {
          reelId: reel.id,
          likerUid: fbUser.uid,
          createdAt: serverTimestamp(),
        });
        batch.update(doc(db, 'reels', reel.id), {
          likesCount: increment(1),
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();

      setLikedReelIds((prev) => {
        const next = new Set(prev);
        if (currentlyLiked) next.delete(reel.id);
        else next.add(reel.id);
        return next;
      });
      setReels((prev) =>
        prev.map((r) =>
          r.id === reel.id
            ? { ...r, likesCount: Math.max(0, r.likesCount + (currentlyLiked ? -1 : 1)) }
            : r
        )
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `reelLikes/${likeId}`);
    }
  };

  const handleAddGrowthEntry = async (data: {
    dateKey: string;
    followers: number;
    following: number;
    note: string;
  }) => {
    if (!fbUser) return;
    const id = createDocId('gr');
    try {
      const payload = {
        id,
        ownerId: fbUser.uid,
        dateKey: data.dateKey,
        followers: data.followers,
        following: data.following,
        note: data.note,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      await setDoc(doc(db, 'growthEntries', id), payload);
      setGrowthEntries((prev) => [...prev, { ...payload, createdAt: null, updatedAt: null }]);
      showToast(t.common.saved);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `growthEntries/${id}`);
    }
  };

  const handleDeleteGrowthEntry = async (entryId: string) => {
    try {
      await deleteDoc(doc(db, 'growthEntries', entryId));
      setGrowthEntries((prev) => prev.filter((e) => e.id !== entryId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `growthEntries/${entryId}`);
    }
  };

  const handleBlockUser = async (blockedUid: string, blockedHandle: string) => {
    if (!fbUser || blockedUid === fbUser.uid) return;
    const blockId = `${fbUser.uid}_${blockedUid}`;
    try {
      await setDoc(doc(db, 'blocks', blockId), {
        ownerId: fbUser.uid,
        blockedUid,
        blockedHandle,
        createdAt: serverTimestamp(),
      });
      setBlocks((prev) => [
        ...prev.filter((b) => b.blockedUid !== blockedUid),
        { ownerId: fbUser.uid, blockedUid, blockedHandle, createdAt: null },
      ]);
      showToast(`@${blockedHandle} blocked`);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `blocks/${blockId}`);
    }
  };

  const handleUnblockUser = async (blockedUid: string) => {
    if (!fbUser) return;
    const blockId = `${fbUser.uid}_${blockedUid}`;
    try {
      await deleteDoc(doc(db, 'blocks', blockId));
      setBlocks((prev) => prev.filter((b) => b.blockedUid !== blockedUid));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `blocks/${blockId}`);
    }
  };

  const handleSubmitReport = async (reason: ReportReason, details: string) => {
    if (!fbUser || !reportTarget) return;
    const id = createDocId('rep');
    try {
      const payload = {
        id,
        reporterUid: fbUser.uid,
        targetType: reportTarget.targetType,
        targetId: reportTarget.targetId,
        targetHandle: reportTarget.targetHandle,
        reason,
        details,
        status: 'open' as const,
        createdAt: serverTimestamp(),
      };
      await setDoc(doc(db, 'reports', id), payload);
      setReports((prev) => [{ ...payload, createdAt: null }, ...prev]);
      showToast(t.report.submitted);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `reports/${id}`);
    }
  };

  const handleUpdateAccount = async (data: {
    displayName: string;
    instagramHandle: string;
    niche: string;
    bio: string;
  }) => {
    if (!fbUser || !account) return;
    try {
      const batch = writeBatch(db);
      batch.update(doc(db, 'users', fbUser.uid), {
        ...data,
        updatedAt: serverTimestamp(),
      });
      const existingPub = profiles.find((p) => p.uid === fbUser.uid);
      if (existingPub && data.instagramHandle) {
        batch.update(doc(db, 'publicProfiles', fbUser.uid), {
          ...data,
          isPublic: existingPub.isPublic,
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
      setAccount({ ...account, ...data });
      if (existingPub && data.instagramHandle) {
        setProfiles((prev) =>
          prev.map((p) => (p.uid === fbUser.uid ? { ...p, ...data } : p))
        );
      }
      showToast(t.common.saved);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${fbUser.uid}`);
    }
  };

  const handleDeleteAccount = async (): Promise<string | null> => {
    if (!fbUser) return null;
    try {
      const [myReels, myGrowth, myTasks, myBlocks, myProfileLikes, myReelLikes] =
        await Promise.all([
          getDocs(query(collection(db, 'reels'), where('ownerId', '==', fbUser.uid), limit(100))),
          getDocs(query(collection(db, 'growthEntries'), where('ownerId', '==', fbUser.uid), limit(100))),
          getDocs(query(collection(db, 'taskLogs'), where('ownerId', '==', fbUser.uid), limit(100))),
          getDocs(query(collection(db, 'blocks'), where('ownerId', '==', fbUser.uid), limit(100))),
          getDocs(query(collection(db, 'profileLikes'), where('likerUid', '==', fbUser.uid), limit(100))),
          getDocs(query(collection(db, 'reelLikes'), where('likerUid', '==', fbUser.uid), limit(100))),
        ]);

      const docsToDelete = [
        ...myReels.docs.map((d) => d.ref),
        ...myGrowth.docs.map((d) => d.ref),
        ...myTasks.docs.map((d) => d.ref),
        ...myBlocks.docs.map((d) => d.ref),
        ...myProfileLikes.docs.map((d) => d.ref),
        ...myReelLikes.docs.map((d) => d.ref),
        doc(db, 'publicProfiles', fbUser.uid),
        doc(db, 'users', fbUser.uid),
      ];

      // Delete in chunks of 400 to stay safely within Firestore batch limits
      for (let i = 0; i < docsToDelete.length; i += 400) {
        const batch = writeBatch(db);
        docsToDelete.slice(i, i + 400).forEach((ref) => batch.delete(ref));
        await batch.commit();
      }

      await deleteUser(fbUser);
      return null;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.includes('requires-recent-login')) {
        return t.settings.reauthNote;
      }
      return 'Could not delete account right now. Please try again.';
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <BrandMark />
      </div>
    );
  }

  if (!fbUser || !account) {
    if (fbUser && dataLoading) {
      return (
        <div className="min-h-screen bg-zinc-950 text-zinc-300 flex flex-col items-center justify-center gap-4">
          <BrandMark />
          <p className="text-sm text-zinc-400">{t.common.loading}</p>
        </div>
      );
    }
    return (
      <ErrorBoundary>
        <AuthGate
          language={language}
          onLanguageChange={persistLanguageLocal}
          onSignIn={handleSignIn}
          signingIn={signingIn}
          error={authError}
        />
      </ErrorBoundary>
    );
  }

  const blockedUids = new Set(blocks.map((b) => b.blockedUid));

  const primaryTabs: { id: NavTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'home', label: t.nav.home, icon: Home },
    { id: 'discover', label: t.nav.discover, icon: Users },
    { id: 'reels', label: t.nav.reels, icon: Film },
    { id: 'studio', label: t.nav.studio, icon: PenTool },
    { id: 'tracker', label: t.nav.tracker, icon: BarChart3 },
  ];

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-zinc-950 text-zinc-100 flex">
        <OfflineIndicator language={language} />

        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex flex-col w-64 shrink-0 border-r border-zinc-800/80 bg-zinc-950 sticky top-0 h-screen p-5 justify-between">
          <div className="space-y-8">
            <button
              type="button"
              onClick={() => setActiveTab('home')}
              className="flex items-center cursor-pointer"
            >
              <BrandMark />
            </button>

            <nav className="space-y-1.5" aria-label="Primary navigation">
              {primaryTabs.map(({ id, label, icon: Icon }) => {
                const active = activeTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setActiveTab(id)}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 min-h-[44px] rounded-xl text-sm font-medium whitespace-nowrap cursor-pointer transition-colors ${
                      active
                        ? 'bg-zinc-900 text-white border border-zinc-800'
                        : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900/50 border border-transparent'
                    }`}
                  >
                    <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-pink-400' : ''}`} />
                    <span>{label}</span>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => setActiveTab('video')}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 min-h-[44px] rounded-xl text-sm font-medium whitespace-nowrap cursor-pointer transition-colors ${
                  activeTab === 'video'
                    ? 'bg-zinc-900 text-white border border-zinc-800'
                    : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900/50 border border-transparent'
                }`}
              >
                <Clapperboard
                  className={`w-4 h-4 shrink-0 ${activeTab === 'video' ? 'text-pink-400' : ''}`}
                />
                <span>{t.nav.video}</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('settings')}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 min-h-[44px] rounded-xl text-sm font-medium whitespace-nowrap cursor-pointer transition-colors ${
                  activeTab === 'settings'
                    ? 'bg-zinc-900 text-white border border-zinc-800'
                    : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900/50 border border-transparent'
                }`}
              >
                <Settings
                  className={`w-4 h-4 shrink-0 ${activeTab === 'settings' ? 'text-pink-400' : ''}`}
                />
                <span>{t.nav.settings}</span>
              </button>
            </nav>
          </div>

          <div className="space-y-4">
            <PWAInstallButton language={language} variant="subtle" />
            <div className="pt-4 border-t border-zinc-800/80 space-y-0.5">
              <p className="text-sm font-medium text-white truncate">{account.displayName}</p>
              <p className="text-xs text-zinc-400 truncate tabular-nums">
                {account.instagramHandle ? `@${account.instagramHandle}` : account.email} · {account.points} pts
              </p>
            </div>
          </div>
        </aside>

        {/* Main Content Column */}
        <div className="flex-1 min-w-0 flex flex-col">
          {/* Compact Mobile Header (<= 52px so header + bottom nav stays under 15% cap) */}
          <header className="lg:hidden sticky top-0 z-30 h-[52px] px-4 bg-zinc-950/90 backdrop-blur-md border-b border-zinc-800/80 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => setActiveTab('home')}
              className="flex items-center cursor-pointer"
            >
              <BrandMark />
            </button>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setActiveTab('video')}
                aria-label={t.nav.video}
                className={`min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center cursor-pointer ${
                  activeTab === 'video' ? 'text-pink-400 bg-zinc-900' : 'text-zinc-300'
                }`}
              >
                <Clapperboard className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('settings')}
                aria-label={t.nav.settings}
                className={`min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center cursor-pointer ${
                  activeTab === 'settings' ? 'text-pink-400 bg-zinc-900' : 'text-zinc-300'
                }`}
              >
                <Settings className="w-5 h-5" />
              </button>
            </div>
          </header>

          <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 py-6 pb-24 lg:pb-12">
            {activeTab === 'home' && (
              <HomeTab
                language={language}
                account={account}
                completedTaskIds={completedTaskIds}
                growthEntries={growthEntries}
                onToggleTask={handleToggleTask}
                onNavigate={setActiveTab}
                busyTaskId={busyTaskId}
              />
            )}

            {activeTab === 'discover' && (
              <DiscoverTab
                language={language}
                account={account}
                profiles={profiles}
                likedProfileIds={likedProfileIds}
                blockedUids={blockedUids}
                loading={dataLoading}
                onSaveProfile={handleSavePublicProfile}
                onToggleLike={handleToggleProfileLike}
                onBlockUser={handleBlockUser}
                onOpenReport={(targetId, targetHandle) =>
                  setReportTarget({ targetType: 'profile', targetId, targetHandle })
                }
              />
            )}

            {activeTab === 'reels' && (
              <ReelsTab
                language={language}
                account={account}
                reels={reels}
                likedReelIds={likedReelIds}
                blockedUids={blockedUids}
                loading={dataLoading}
                onSubmitReel={handleSubmitReel}
                onDeleteReel={handleDeleteReel}
                onToggleLike={handleToggleReelLike}
                onBlockUser={handleBlockUser}
                onOpenReport={(targetId, targetHandle) =>
                  setReportTarget({ targetType: 'reel', targetId, targetHandle })
                }
                onToast={showToast}
              />
            )}

            {activeTab === 'studio' && (
              <StudioTab
                language={language}
                defaultNiche={account.niche}
                onToast={showToast}
              />
            )}

            {activeTab === 'tracker' && (
              <TrackerTab
                language={language}
                entries={growthEntries}
                completedTaskIds={completedTaskIds}
                busyTaskId={busyTaskId}
                onAddEntry={handleAddGrowthEntry}
                onDeleteEntry={handleDeleteGrowthEntry}
                onToggleTask={handleToggleTask}
              />
            )}

            {activeTab === 'video' && (
              <PromoVideoTab language={language} onToast={showToast} />
            )}

            {activeTab === 'settings' && (
              <SettingsTab
                language={language}
                account={account}
                blocks={blocks}
                reports={reports}
                onLanguageChange={handleLanguageChange}
                onUpdateAccount={handleUpdateAccount}
                onUnblock={handleUnblockUser}
                onSignOut={handleSignOut}
                onDeleteAccount={handleDeleteAccount}
              />
            )}
          </main>
        </div>

        {/* Fixed Mobile Bottom Navigation (56px + safe inset) */}
        <nav
          aria-label="Mobile navigation"
          className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-zinc-950/92 backdrop-blur-md border-t border-zinc-800/80 pb-safe"
        >
          <div className="grid grid-cols-5 h-14 items-center">
            {primaryTabs.map(({ id, label, icon: Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={`flex flex-col items-center justify-center h-full min-h-[44px] gap-0.5 cursor-pointer transition-colors ${
                    active ? 'text-pink-400' : 'text-zinc-500'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-[10px] font-medium leading-none truncate max-w-[64px]">
                    {label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>

        {reportTarget && (
          <ReportModal
            language={language}
            targetHandle={reportTarget.targetHandle}
            targetType={reportTarget.targetType}
            onClose={() => setReportTarget(null)}
            onSubmit={handleSubmitReport}
          />
        )}

        {toast && (
          <div className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-700 text-xs font-medium text-white shadow-xl whitespace-nowrap">
            {toast}
          </div>
        )}
      </div>
    </ErrorBoundary>
  );
}
