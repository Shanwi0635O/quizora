'use client';

import React, { useMemo, useState } from 'react';
import { Coins, Sparkles, Check, Eye, ShoppingBag, Loader2, X, ShieldAlert } from 'lucide-react';
import { AvatarWithHat } from '@/components/AvatarWithHat';
import { HatIllustration } from '@/components/HatIllustration';
import { CoinBadge } from '@/components/CoinBadge';
import { useToast } from '@/components/ToastProvider';
import type { Hat, HatRarity } from '@/types/database';

interface ShopClientProps {
  userName: string;
  initialHats: Hat[];
  initialOwnedIds: string[];
  initialEquippedHatId: string | null;
  initialBalance: number;
}

type FilterTab = 'all' | HatRarity | 'owned';

const RARITY_STYLES: Record<HatRarity, { badge: string; border: string; label: string }> = {
  common: {
    badge: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300',
    border: 'border-emerald-200 dark:border-emerald-500/30',
    label: 'Common',
  },
  rare: {
    badge: 'bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-300',
    border: 'border-sky-200 dark:border-sky-500/30',
    label: 'Rare',
  },
  epic: {
    badge: 'bg-purple-100 text-purple-800 dark:bg-purple-500/20 dark:text-purple-300',
    border: 'border-purple-200 dark:border-purple-500/30',
    label: 'Epic',
  },
};

export function ShopClient({
  userName,
  initialHats,
  initialOwnedIds,
  initialEquippedHatId,
  initialBalance,
}: ShopClientProps) {
  const { showToast } = useToast();

  const [hats] = useState<Hat[]>(initialHats);
  const [ownedIds, setOwnedIds] = useState<string[]>(initialOwnedIds);
  const [equippedHatId, setEquippedHatId] = useState<string | null>(initialEquippedHatId);
  const [balance, setBalance] = useState<number>(initialBalance);
  const [filter, setFilter] = useState<FilterTab>('all');
  const [previewHatId, setPreviewHatId] = useState<string | null>(initialEquippedHatId);
  const [confirmHat, setConfirmHat] = useState<Hat | null>(null);
  const [busyHatId, setBusyHatId] = useState<string | null>(null);
  const [justAnimated, setJustAnimated] = useState(false);

  const ownedSet = useMemo(() => new Set(ownedIds), [ownedIds]);
  const ownedHats = useMemo(() => hats.filter((h) => ownedSet.has(h.id)), [hats, ownedSet]);

  const filteredHats = useMemo(() => {
    if (filter === 'all') return hats;
    if (filter === 'owned') return ownedHats;
    return hats.filter((h) => h.rarity === filter);
  }, [hats, ownedHats, filter]);

  const previewHat = hats.find((h) => h.id === previewHatId) ?? null;
  const equippedHat = hats.find((h) => h.id === equippedHatId) ?? null;

  const triggerAvatarAnimation = () => {
    setJustAnimated(true);
    setTimeout(() => setJustAnimated(false), 500);
  };

  const handleConfirmPurchase = async () => {
    if (!confirmHat) return;
    setBusyHatId(confirmHat.id);
    try {
      const res = await fetch('/api/shop/purchase', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ hatId: confirmHat.id }),
      });
      const data = await res.json();

      if (!res.ok) {
        showToast(data.error || 'Could not complete purchase.', 'error');
        return;
      }

      setOwnedIds((prev) => [...prev, confirmHat.id]);
      setBalance(data.newBalance);
      setPreviewHatId(confirmHat.id);
      triggerAvatarAnimation();
      showToast(`Purchased ${confirmHat.name}!`, 'success');
      window.dispatchEvent(new Event('quizora-wallet-updated'));
      setConfirmHat(null);
    } catch {
      showToast('Network error during purchase.', 'error');
    } finally {
      setBusyHatId(null);
    }
  };

  const handleEquip = async (hatId: string | null) => {
    setBusyHatId(hatId ?? 'unequip');
    try {
      const res = await fetch('/api/shop/equip', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ hatId }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Failed to update equipped hat.', 'error');
        return;
      }

      setEquippedHatId(data.equippedHatId);
      setPreviewHatId(data.equippedHatId);
      triggerAvatarAnimation();
      showToast(hatId ? 'Hat equipped!' : 'Hat removed from avatar.', 'success');
      window.dispatchEvent(new Event('quizora-wallet-updated'));
    } catch {
      showToast('Network error while equipping hat.', 'error');
    } finally {
      setBusyHatId(null);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header + Live Avatar Preview */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left">
            <div
              className={`p-3 rounded-2xl bg-indigo-50/70 dark:bg-indigo-500/10 border border-indigo-100 dark:border-indigo-500/20 ${
                justAnimated ? 'animate-coin-pop' : ''
              }`}
            >
              <AvatarWithHat
                name={userName}
                hatSlug={previewHat?.slug ?? null}
                size="xl"
              />
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400 mb-1">
                <Sparkles className="h-3.5 w-3.5" />
                Live Avatar Preview
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                Quizora Hat Shop
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                Previewing:{' '}
                <span className="font-semibold text-slate-900 dark:text-slate-200">
                  {previewHat ? previewHat.name : 'Default Avatar (No Hat)'}
                </span>
                {previewHat && previewHat.id !== equippedHatId && (
                  <span className="ml-2 text-xs text-amber-600 dark:text-amber-400">
                    (Preview only)
                  </span>
                )}
              </p>

              <div className="mt-3 flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
                <CoinBadge balance={balance} className="text-sm px-3.5 py-1.5" />
                {equippedHat && (
                  <button
                    type="button"
                    onClick={() => handleEquip(null)}
                    disabled={busyHatId === 'unequip'}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    Remove Equipped Hat
                  </button>
                )}
                {previewHatId !== equippedHatId && (
                  <button
                    type="button"
                    onClick={() => setPreviewHatId(equippedHatId)}
                    className="px-3 py-1.5 rounded-xl text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                  >
                    Reset Preview
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-4 text-xs text-slate-600 dark:text-slate-300 max-w-xs">
            <p className="font-bold text-slate-900 dark:text-white mb-1.5">How to Earn Coins</p>
            <ul className="space-y-1">
              <li>• 5 coins per correct answer</li>
              <li>• +10 bonus for completing a quiz</li>
              <li>• +20 bonus for 80%+ score (or +50 for 100%)</li>
              <li className="text-slate-500 dark:text-slate-400 pt-0.5">
                1 rewarded completion per subject per day
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { id: 'all', label: `All (${hats.length})` },
            { id: 'common', label: 'Common' },
            { id: 'rare', label: 'Rare' },
            { id: 'epic', label: 'Epic' },
            { id: 'owned', label: `Owned (${ownedHats.length})` },
          ] as { id: FilterTab; label: string }[]
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
              filter === tab.id
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Shop Grid */}
      {filteredHats.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-10 text-center">
          <ShoppingBag className="h-8 w-8 text-slate-400 mx-auto mb-2" />
          <p className="font-semibold text-slate-900 dark:text-white">No hats in this category yet</p>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Complete quizzes to earn coins and unlock your first hat!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filteredHats.map((hat) => {
            const isOwned = ownedSet.has(hat.id);
            const isEquipped = equippedHatId === hat.id;
            const canAfford = balance >= hat.price;
            const rarity = RARITY_STYLES[hat.rarity];

            return (
              <div
                key={hat.id}
                className={`bg-white dark:bg-slate-900 rounded-2xl border p-5 shadow-sm transition-all flex flex-col justify-between ${
                  isEquipped
                    ? 'border-indigo-500 ring-2 ring-indigo-500/20'
                    : `${rarity.border} hover:shadow-md`
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${rarity.badge}`}>
                      {rarity.label}
                    </span>
                    <span className="inline-flex items-center gap-1 text-sm font-bold text-amber-600 dark:text-amber-400">
                      <Coins className="h-3.5 w-3.5" />
                      {hat.price}
                    </span>
                  </div>

                  <div className="h-24 rounded-xl bg-slate-50 dark:bg-slate-800/70 flex items-center justify-center mb-4">
                    <HatIllustration slug={hat.slug} className="w-24 h-16" />
                  </div>

                  <h3 className="font-bold text-slate-900 dark:text-white">{hat.name}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                    {hat.description}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPreviewHatId(hat.id)}
                    className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Preview
                  </button>

                  {isEquipped ? (
                    <span className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 text-xs font-bold">
                      <Check className="h-3.5 w-3.5" />
                      Equipped
                    </span>
                  ) : isOwned ? (
                    <button
                      type="button"
                      onClick={() => handleEquip(hat.id)}
                      disabled={busyHatId === hat.id}
                      className="flex-1 py-2 px-3 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 disabled:opacity-60"
                    >
                      {busyHatId === hat.id ? 'Equipping...' : 'Equip'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmHat(hat)}
                      disabled={!canAfford}
                      className={`flex-1 py-2 px-3 rounded-xl text-xs font-semibold transition-colors ${
                        canAfford
                          ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white hover:opacity-95'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      {canAfford ? 'Buy' : `Need ${hat.price - balance}`}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* My Inventory Section */}
      <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              My Inventory ({ownedHats.length})
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Equip any owned hat or remove your current hat anytime.
            </p>
          </div>
          {equippedHat && (
            <button
              type="button"
              onClick={() => handleEquip(null)}
              className="text-xs font-semibold text-rose-600 dark:text-rose-400 hover:underline"
            >
              Unequip Current Hat
            </button>
          )}
        </div>

        {ownedHats.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            You haven&apos;t purchased any hats yet. Use your 100 welcome coins to grab a Common hat!
          </p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
            {ownedHats.map((hat) => {
              const isEquipped = equippedHatId === hat.id;
              return (
                <button
                  key={hat.id}
                  type="button"
                  onClick={() => handleEquip(isEquipped ? null : hat.id)}
                  className={`rounded-xl border p-3 text-center transition-all ${
                    isEquipped
                      ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-500/15'
                      : 'border-slate-200 dark:border-slate-700 hover:border-indigo-300'
                  }`}
                >
                  <div className="flex justify-center mb-2">
                    <HatIllustration slug={hat.slug} className="w-16 h-10" />
                  </div>
                  <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                    {hat.name}
                  </p>
                  <p className="text-[11px] font-medium text-indigo-600 dark:text-indigo-400 mt-0.5">
                    {isEquipped ? 'Equipped (Click to remove)' : 'Click to Equip'}
                  </p>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Purchase Confirmation Modal */}
      {confirmHat && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 max-w-md w-full p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Confirm Purchase</h3>
              <button
                type="button"
                onClick={() => setConfirmHat(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex items-center gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 mb-4">
              <HatIllustration slug={confirmHat.slug} className="w-20 h-12 shrink-0" />
              <div>
                <p className="font-bold text-slate-900 dark:text-white">{confirmHat.name}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 capitalize">
                  {confirmHat.rarity} Rarity
                </p>
                <p className="text-sm font-bold text-amber-600 dark:text-amber-400 mt-1 inline-flex items-center gap-1">
                  <Coins className="h-3.5 w-3.5" />
                  {confirmHat.price} coins
                </p>
              </div>
            </div>

            {balance < confirmHat.price ? (
              <div className="flex items-center gap-2 text-xs text-rose-600 dark:text-rose-400 mb-4">
                <ShieldAlert className="h-4 w-4 shrink-0" />
                <span>Insufficient coins for this purchase.</span>
              </div>
            ) : (
              <p className="text-sm text-slate-600 dark:text-slate-300 mb-5">
                Remaining balance after purchase:{' '}
                <span className="font-bold text-slate-900 dark:text-white">
                  {balance - confirmHat.price} coins
                </span>
              </p>
            )}

            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmHat(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-200"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmPurchase}
                disabled={busyHatId === confirmHat.id || balance < confirmHat.price}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-semibold hover:opacity-95 disabled:opacity-60"
              >
                {busyHatId === confirmHat.id && <Loader2 className="h-4 w-4 animate-spin" />}
                Confirm Buy
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
