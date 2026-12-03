'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  Building2,
  Edit3,
  Info,
  Landmark,
  Loader2,
  ShieldCheck,
  Smartphone,
  Trash2,
} from 'lucide-react';
import {
  getRefundAccount,
  lookupBankByIfsc,
  removeRefundAccount,
  saveRefundAccount,
} from '@/services/customer-account.service';
import { toast } from 'sonner';

export default function RefundAccountSection() {
  const [savedAccount, setSavedAccount] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [accountType, setAccountType] = useState('BANK'); // 'BANK' | 'UPI'
  const [saving, setSaving] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState(false);
  const [removing, setRemoving] = useState(false);

  const [upiId, setUpiId] = useState('');
  const [bankForm, setBankForm] = useState({
    accountHolderName: '',
    accountNumber: '',
    confirmAccountNumber: '',
    ifscCode: '',
    bankName: '',
  });
  const [lookingUpIfsc, setLookingUpIfsc] = useState(false);
  const [errors, setErrors] = useState({});

  const loadRefundAccount = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getRefundAccount();
      setSavedAccount(data?.refundAccount || null);
      setIsEditing(!data?.refundAccount);
    } catch (err) {
      toast.error(err?.message || 'Unable to load refund account.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRefundAccount();
  }, [loadRefundAccount]);

  const handleIfscChange = async (rawValue) => {
    const code = rawValue.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 11);
    setBankForm((prev) => ({ ...prev, ifscCode: code }));

    if (/^[A-Z]{4}0[A-Z0-9]{6}$/.test(code)) {
      setLookingUpIfsc(true);
      try {
        const res = await lookupBankByIfsc(code);
        if (res?.bankName) {
          setBankForm((prev) => ({ ...prev, bankName: res.bankName }));
        }
      } catch {
        // user can type bank name manually if needed
      } finally {
        setLookingUpIfsc(false);
      }
    }
  };

  const validate = () => {
    const next = {};
    if (accountType === 'UPI') {
      if (!/^[a-zA-Z0-9._-]{2,256}@[a-zA-Z]{2,64}$/.test(upiId.trim())) {
        next.upiId = 'Enter a valid UPI ID (e.g. ananya@okicici).';
      }
    } else {
      if (bankForm.accountHolderName.trim().length < 2) {
        next.accountHolderName = 'Account holder name is required.';
      }
      if (!/^\d{9,18}$/.test(bankForm.accountNumber.trim())) {
        next.accountNumber = 'Account number must be 9 to 18 digits.';
      }
      if (bankForm.accountNumber.trim() !== bankForm.confirmAccountNumber.trim()) {
        next.confirmAccountNumber = 'Account numbers do not match.';
      }
      if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(bankForm.ifscCode.trim())) {
        next.ifscCode = 'Enter a valid 11-character IFSC code (e.g. HDFC0001234).';
      }
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSaving(true);
    try {
      const payload =
        accountType === 'UPI'
          ? { accountType: 'UPI', upiId: upiId.trim() }
          : {
              accountType: 'BANK',
              accountHolderName: bankForm.accountHolderName.trim(),
              accountNumber: bankForm.accountNumber.trim(),
              confirmAccountNumber: bankForm.confirmAccountNumber.trim(),
              ifscCode: bankForm.ifscCode.trim().toUpperCase(),
              bankName: bankForm.bankName.trim(),
            };

      const res = await saveRefundAccount(payload);
      setSavedAccount(res?.refundAccount || null);
      setIsEditing(false);
      setUpiId('');
      setBankForm({
        accountHolderName: '',
        accountNumber: '',
        confirmAccountNumber: '',
        ifscCode: '',
        bankName: '',
      });
      toast.success('Refund account saved securely.');
    } catch (err) {
      toast.error(err?.message || 'Unable to save refund account.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setRemoving(true);
    try {
      await removeRefundAccount();
      setSavedAccount(null);
      setConfirmRemove(false);
      setIsEditing(true);
      toast.success('Refund account removed.');
    } catch (err) {
      toast.error(err?.message || 'Unable to remove refund account.');
    } finally {
      setRemoving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-6 sm:p-8 shadow-[0_1px_3px_rgba(17,17,17,0.03)] space-y-6">
        <div className="pb-5 border-b border-[var(--line)]">
          <span className="text-xs uppercase tracking-[0.2em] text-[#B69A69] font-medium">
            Payout Preferences
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl text-[var(--ink)] mt-0.5">
            Refund Account
          </h2>
          <p className="text-xs text-[var(--mute)] mt-1">
            Used only to send refunds for Cash on Delivery orders.
          </p>
        </div>

        {/* Compliance & Security Banner */}
        <div className="rounded-xl border border-[#B69A69]/35 bg-[#FAF8F5] dark:bg-[var(--bg2)] p-4 flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-[#B69A69] shrink-0 mt-0.5" />
          <div className="text-xs text-[var(--ink)]/90 leading-relaxed space-y-1">
            <p className="font-medium">
              Used only to send refunds for Cash on Delivery orders.
            </p>
            <p className="text-[var(--mute)]">
              Bank account numbers are encrypted at rest and displayed masked. Card numbers and CVV
              are never stored anywhere — online payments are handled directly by our payment
              gateway.
            </p>
          </div>
        </div>

        {loading ? (
          <div className="h-36 rounded-xl border border-[var(--line)] bg-[var(--bg2)] animate-pulse" />
        ) : savedAccount && !isEditing ? (
          <div className="rounded-xl border border-[var(--line)] bg-[var(--bg2)]/60 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-full bg-[var(--btn)] text-[var(--btnink)] flex items-center justify-center shrink-0">
                {savedAccount.accountType === 'UPI' ? (
                  <Smartphone className="w-5 h-5" />
                ) : (
                  <Landmark className="w-5 h-5" />
                )}
              </div>

              {savedAccount.accountType === 'UPI' ? (
                <div className="space-y-1">
                  <span className="text-xs uppercase tracking-[0.16em] text-[#B69A69] font-medium">
                    Saved UPI ID
                  </span>
                  <p className="text-base font-medium text-[var(--ink)]">
                    {savedAccount.maskedUpiId}
                  </p>
                  <p className="text-xs text-[var(--mute)]">Verified for instant COD refunds</p>
                </div>
              ) : (
                <div className="space-y-1">
                  <span className="text-xs uppercase tracking-[0.16em] text-[#B69A69] font-medium">
                    Saved Bank Account · {savedAccount.bankName}
                  </span>
                  <p className="text-base font-medium text-[var(--ink)] tracking-wide">
                    {savedAccount.maskedAccountNumber}
                  </p>
                  <p className="text-xs text-[var(--mute)]">
                    {savedAccount.accountHolderName} · IFSC: {savedAccount.ifscCode}
                  </p>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setAccountType(savedAccount.accountType || 'BANK');
                  setErrors({});
                  setIsEditing(true);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[var(--ink)]/25 bg-[var(--surface)] text-xs font-medium text-[var(--ink)] hover:bg-[var(--btn)] hover:text-[var(--btnink)] transition-colors"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit</span>
              </button>
              <button
                type="button"
                onClick={() => setConfirmRemove(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-rose-200 text-xs font-medium text-rose-700 hover:bg-rose-600 hover:text-white transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Remove</span>
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Toggle Method */}
            <div className="inline-flex p-1 rounded-xl bg-[var(--bg2)] border border-[var(--line)]">
              {[
                { id: 'BANK', label: 'Bank Account', icon: Landmark },
                { id: 'UPI', label: 'UPI ID', icon: Smartphone },
              ].map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setAccountType(id);
                    setErrors({});
                  }}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium transition-colors ${
                    accountType === id
                      ? 'bg-[var(--btn)] text-[var(--btnink)]'
                      : 'text-[var(--mute)] hover:text-[var(--ink)]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{label}</span>
                </button>
              ))}
            </div>

            {accountType === 'UPI' ? (
              <div className="max-w-md space-y-1.5">
                <label className="block text-xs uppercase tracking-[0.12em] text-[var(--mute)]">
                  UPI ID *
                </label>
                <input
                  type="text"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="yourname@okicici"
                  className="w-full rounded-lg border border-[var(--line)] bg-[var(--bg2)] px-3.5 py-2.5 text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--ink)]"
                />
                {errors.upiId && <p className="text-xs text-rose-600">{errors.upiId}</p>}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs uppercase tracking-[0.12em] text-[var(--mute)] mb-1">
                    Account Holder Name *
                  </label>
                  <input
                    type="text"
                    value={bankForm.accountHolderName}
                    onChange={(e) =>
                      setBankForm({ ...bankForm, accountHolderName: e.target.value })
                    }
                    placeholder="Exact name as per bank passbook"
                    className="w-full rounded-lg border border-[var(--line)] bg-[var(--bg2)] px-3.5 py-2.5 text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--ink)]"
                  />
                  {errors.accountHolderName && (
                    <p className="text-xs text-rose-600 mt-1">{errors.accountHolderName}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-[0.12em] text-[var(--mute)] mb-1">
                    Bank Account Number *
                  </label>
                  <input
                    type="password"
                    inputMode="numeric"
                    value={bankForm.accountNumber}
                    onChange={(e) =>
                      setBankForm({
                        ...bankForm,
                        accountNumber: e.target.value.replace(/\D/g, '').slice(0, 18),
                      })
                    }
                    placeholder="Enter 9–18 digit account number"
                    className="w-full rounded-lg border border-[var(--line)] bg-[var(--bg2)] px-3.5 py-2.5 text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--ink)]"
                  />
                  {errors.accountNumber && (
                    <p className="text-xs text-rose-600 mt-1">{errors.accountNumber}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-[0.12em] text-[var(--mute)] mb-1">
                    Confirm Account Number *
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={bankForm.confirmAccountNumber}
                    onChange={(e) =>
                      setBankForm({
                        ...bankForm,
                        confirmAccountNumber: e.target.value.replace(/\D/g, '').slice(0, 18),
                      })
                    }
                    placeholder="Re-enter account number"
                    className="w-full rounded-lg border border-[var(--line)] bg-[var(--bg2)] px-3.5 py-2.5 text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--ink)]"
                  />
                  {errors.confirmAccountNumber && (
                    <p className="text-xs text-rose-600 mt-1">{errors.confirmAccountNumber}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-[0.12em] text-[var(--mute)] mb-1">
                    IFSC Code *
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      maxLength={11}
                      value={bankForm.ifscCode}
                      onChange={(e) => handleIfscChange(e.target.value)}
                      placeholder="e.g. HDFC0001234"
                      className="w-full rounded-lg border border-[var(--line)] bg-[var(--bg2)] px-3.5 py-2.5 text-sm uppercase text-[var(--ink)] focus:outline-none focus:border-[var(--ink)]"
                    />
                    {lookingUpIfsc && (
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-[var(--mute)] absolute right-3 top-1/2 -translate-y-1/2" />
                    )}
                  </div>
                  {errors.ifscCode && (
                    <p className="text-xs text-rose-600 mt-1">{errors.ifscCode}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-[0.12em] text-[var(--mute)] mb-1">
                    Bank Name (Auto-filled from IFSC)
                  </label>
                  <div className="relative">
                    <Building2 className="w-4 h-4 text-[var(--mute)] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={bankForm.bankName}
                      onChange={(e) => setBankForm({ ...bankForm, bankName: e.target.value })}
                      placeholder="Auto-detected from IFSC"
                      className="w-full rounded-lg border border-[var(--line)] bg-[var(--bg2)] pl-10 pr-3.5 py-2.5 text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--ink)]"
                    />
                  </div>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[var(--btn)] text-[var(--btnink)] text-xs font-medium uppercase tracking-[0.14em] hover:opacity-90 transition-opacity disabled:opacity-60"
              >
                {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Save Refund Account</span>
              </button>
              {savedAccount && (
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-5 py-2.5 rounded-lg border border-[var(--line)] text-xs uppercase tracking-[0.14em] text-[var(--mute)] hover:text-[var(--ink)]"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        )}

        <div className="flex items-center gap-2 text-xs text-[var(--mute)] pt-2">
          <Info className="w-3.5 h-3.5 text-[#B69A69] shrink-0" />
          <span>
            You can update or delete your COD refund account at any time before an order refund is
            disbursed.
          </span>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {confirmRemove && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6 shadow-xl space-y-4">
            <h3 className="font-serif text-xl text-[var(--ink)]">Remove Refund Account?</h3>
            <p className="text-xs text-[var(--mute)] leading-relaxed">
              Your saved COD refund destination will be permanently removed. You can add a new UPI
              ID or bank account anytime.
            </p>
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setConfirmRemove(false)}
                className="px-4 py-2 rounded-lg border border-[var(--line)] text-xs text-[var(--mute)]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={removing}
                onClick={handleDelete}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-rose-600 text-white text-xs font-medium hover:bg-rose-700 disabled:opacity-60"
              >
                {removing && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Remove Account</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
