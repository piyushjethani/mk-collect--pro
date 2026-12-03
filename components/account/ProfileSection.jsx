'use client';

import { useState, useRef } from 'react';
import {
  Camera,
  Check,
  Edit3,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Mail,
  Phone,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import {
  changeCustomerPassword,
  updateCustomerProfile,
  uploadCustomerPhoto,
} from '@/services/customer-auth.service';
import { resolveMediaUrl } from './accountUtils';
import { toast } from 'sonner';

const GENDER_OPTIONS = [
  { value: '', label: 'Prefer not to share' },
  { value: 'Female', label: 'Female' },
  { value: 'Male', label: 'Male' },
  { value: 'Non-binary', label: 'Non-binary' },
  { value: 'Prefer not to say', label: 'Prefer not to say' },
];

export default function ProfileSection({ customer, onCustomerUpdated }) {
  const fileInputRef = useRef(null);
  const [isEditing, setIsEditing] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const [form, setForm] = useState({
    name: customer?.name || '',
    email: customer?.email || '',
    phone: customer?.phone || '',
    gender: customer?.gender || '',
  });
  const [formErrors, setFormErrors] = useState({});

  // Change password state
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [showPwFields, setShowPwFields] = useState(false);
  const [pwForm, setPwForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [pwError, setPwError] = useState('');

  const startEditing = () => {
    setForm({
      name: customer?.name || '',
      email: customer?.email || '',
      phone: customer?.phone || '',
      gender: customer?.gender || '',
    });
    setFormErrors({});
    setIsEditing(true);
  };

  const validateProfile = () => {
    const errors = {};
    if (!form.name.trim() || form.name.trim().length < 2) {
      errors.name = 'Full name must be at least 2 characters.';
    }
    const cleanPhone = String(form.phone || '').replace(/\D/g, '');
    if (!/^\d{10}$/.test(cleanPhone)) {
      errors.phone = 'Enter a valid 10-digit mobile number.';
    }
    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      errors.email = 'Enter a valid email address.';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!validateProfile()) return;

    setSavingProfile(true);
    try {
      const res = await updateCustomerProfile({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: String(form.phone).replace(/\D/g, ''),
        gender: form.gender,
      });
      if (res?.customer) {
        onCustomerUpdated(res.customer);
      }
      setIsEditing(false);
      toast.success('Profile details updated.');
    } catch (err) {
      toast.error(err?.message || 'Unable to update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please select a JPG, PNG, or WebP image file.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be smaller than 5 MB.');
      return;
    }

    setUploadingPhoto(true);
    try {
      const uploadRes = await uploadCustomerPhoto(file);
      const photoUrl = uploadRes?.url;
      if (!photoUrl) throw new Error('Upload failed');

      const profileRes = await updateCustomerProfile({ profilePhoto: photoUrl });
      if (profileRes?.customer) {
        onCustomerUpdated(profileRes.customer);
      }
      toast.success('Profile photo updated.');
    } catch (err) {
      toast.error(err?.message || 'Failed to upload profile photo.');
    } finally {
      setUploadingPhoto(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPwError('');

    if (!pwForm.currentPassword) {
      setPwError('Current password is required.');
      return;
    }
    if (pwForm.newPassword.length < 6) {
      setPwError('New password must be at least 6 characters long.');
      return;
    }
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      setPwError('New password and confirmation do not match.');
      return;
    }

    setSavingPassword(true);
    try {
      await changeCustomerPassword(pwForm);
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setShowPasswordForm(false);
      toast.success('Password changed successfully.');
    } catch (err) {
      setPwError(err?.message || 'Unable to change password.');
    } finally {
      setSavingPassword(false);
    }
  };

  const photoSrc = resolveMediaUrl(customer?.profilePhoto);
  const initials = (customer?.name || 'MC')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="space-y-6">
      {/* Personal Details Card */}
      <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-6 sm:p-8 shadow-[0_1px_3px_rgba(17,17,17,0.03)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[var(--line)]">
          <div className="flex items-center gap-4 sm:gap-5">
            {/* Avatar with Upload */}
            <div className="relative shrink-0">
              <div className="w-20 h-20 rounded-full overflow-hidden border border-[var(--line)] bg-[var(--bg2)] flex items-center justify-center text-xl font-serif text-[var(--text-primary)]">
                {photoSrc ? (
                  <img
                    src={photoSrc}
                    alt={customer?.name || 'Profile Photo'}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span>{initials}</span>
                )}
              </div>
              <button
                type="button"
                disabled={uploadingPhoto}
                onClick={() => fileInputRef.current?.click()}
                title="Upload profile photo"
                className="absolute -bottom-0.5 -right-0.5 w-8 h-8 rounded-full bg-[var(--btn)] text-[var(--btnink)] flex items-center justify-center border-2 border-[var(--surface)] hover:scale-105 transition-transform disabled:opacity-60"
              >
                {uploadingPhoto ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Camera className="w-3.5 h-3.5" />
                )}
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handlePhotoUpload}
                className="hidden"
              />
            </div>

            <div>
              <span className="text-xs uppercase tracking-[0.2em] text-[#B69A69] font-medium">
                Member Profile
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl text-[var(--ink)] mt-0.5">
                {customer?.name || 'Valued Patron'}
              </h2>
              <p className="text-xs text-[var(--mute)] mt-1">
                Click the camera icon to update your profile photograph.
              </p>
            </div>
          </div>

          {!isEditing && (
            <button
              type="button"
              onClick={startEditing}
              className="self-start sm:self-center inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[var(--ink)]/25 text-xs font-medium uppercase tracking-[0.14em] text-[var(--ink)] hover:bg-[var(--btn)] hover:text-[var(--btnink)] hover:border-[var(--btn)] transition-colors"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Edit Profile</span>
            </button>
          )}
        </div>

        {/* Display or Inline Edit Form */}
        {!isEditing ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6">
            <div className="space-y-1.5">
              <span className="flex items-center gap-1.5 text-xs uppercase tracking-[0.14em] text-[var(--mute)]">
                <User className="w-3.5 h-3.5 text-[#B69A69]" />
                Full Name
              </span>
              <p className="text-sm font-medium text-[var(--ink)]">
                {customer?.name || 'Not added'}
              </p>
            </div>

            <div className="space-y-1.5">
              <span className="flex items-center gap-1.5 text-xs uppercase tracking-[0.14em] text-[var(--mute)]">
                <Mail className="w-3.5 h-3.5 text-[#B69A69]" />
                Email Address
              </span>
              <p className="text-sm font-medium text-[var(--ink)] break-all">
                {customer?.email || 'Not added'}
              </p>
            </div>

            <div className="space-y-1.5">
              <span className="flex items-center gap-1.5 text-xs uppercase tracking-[0.14em] text-[var(--mute)]">
                <Phone className="w-3.5 h-3.5 text-[#B69A69]" />
                Mobile Number
              </span>
              <p className="text-sm font-medium text-[var(--ink)]">
                {customer?.phone ? `+91 ${customer.phone}` : 'Not added'}
              </p>
            </div>

            <div className="space-y-1.5">
              <span className="flex items-center gap-1.5 text-xs uppercase tracking-[0.14em] text-[var(--mute)]">
                <ShieldCheck className="w-3.5 h-3.5 text-[#B69A69]" />
                Gender (Optional)
              </span>
              <p className="text-sm font-medium text-[var(--ink)]">
                {customer?.gender || 'Not specified'}
              </p>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSaveProfile} className="pt-6 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs uppercase tracking-[0.12em] text-[var(--mute)] mb-1.5">
                  Full Name *
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full rounded-lg border border-[var(--line)] bg-[var(--bg2)] px-3.5 py-2.5 text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--ink)]"
                  placeholder="Enter your full name"
                />
                {formErrors.name && (
                  <p className="text-xs text-rose-600 mt-1">{formErrors.name}</p>
                )}
              </div>

              <div>
                <label className="block text-xs uppercase tracking-[0.12em] text-[var(--mute)] mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full rounded-lg border border-[var(--line)] bg-[var(--bg2)] px-3.5 py-2.5 text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--ink)]"
                  placeholder="you@example.com"
                />
                {formErrors.email && (
                  <p className="text-xs text-rose-600 mt-1">{formErrors.email}</p>
                )}
              </div>

              <div>
                <label className="block text-xs uppercase tracking-[0.12em] text-[var(--mute)] mb-1.5">
                  Mobile Number (10 digits) *
                </label>
                <div className="flex">
                  <span className="inline-flex items-center px-3 rounded-l-lg border border-r-0 border-[var(--line)] bg-[var(--bg2)] text-xs text-[var(--mute)]">
                    +91
                  </span>
                  <input
                    type="tel"
                    maxLength={10}
                    value={form.phone}
                    onChange={(e) =>
                      setForm({ ...form, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })
                    }
                    className="w-full rounded-r-lg border border-[var(--line)] bg-[var(--bg2)] px-3.5 py-2.5 text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--ink)]"
                    placeholder="9876543210"
                  />
                </div>
                {formErrors.phone && (
                  <p className="text-xs text-rose-600 mt-1">{formErrors.phone}</p>
                )}
              </div>

              <div>
                <label className="block text-xs uppercase tracking-[0.12em] text-[var(--mute)] mb-1.5">
                  Gender (Optional)
                </label>
                <select
                  value={form.gender}
                  onChange={(e) => setForm({ ...form, gender: e.target.value })}
                  className="w-full rounded-lg border border-[var(--line)] bg-[var(--bg2)] px-3.5 py-2.5 text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--ink)]"
                >
                  {GENDER_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="submit"
                disabled={savingProfile}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[var(--btn)] text-[var(--btnink)] text-xs font-medium uppercase tracking-[0.15em] hover:opacity-90 transition-opacity disabled:opacity-60"
              >
                {savingProfile ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Check className="w-3.5 h-3.5" />
                )}
                <span>Save Changes</span>
              </button>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg border border-[var(--line)] text-xs font-medium uppercase tracking-[0.14em] text-[var(--mute)] hover:text-[var(--ink)] hover:border-[var(--ink)]/40 transition-colors"
              >
                <X className="w-3.5 h-3.5" />
                <span>Cancel</span>
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Password & Security Card */}
      <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-6 sm:p-8 shadow-[0_1px_3px_rgba(17,17,17,0.03)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-full bg-[var(--bg2)] border border-[var(--line)] flex items-center justify-center text-[var(--text-primary)] shrink-0">
              <KeyRound className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-serif text-xl text-[var(--ink)]">Password & Sign-In</h3>
              <p className="text-xs text-[var(--mute)] mt-0.5">
                Update your account password periodically to keep your orders and refund details safe.
              </p>
            </div>
          </div>

          {!showPasswordForm && (
            <button
              type="button"
              onClick={() => {
                setPwError('');
                setShowPasswordForm(true);
              }}
              className="self-start sm:self-center px-5 py-2.5 rounded-lg border border-[var(--ink)]/25 text-xs font-medium uppercase tracking-[0.14em] text-[var(--ink)] hover:bg-[var(--btn)] hover:text-[var(--btnink)] transition-colors"
            >
              Change Password
            </button>
          )}
        </div>

        {showPasswordForm && (
          <form onSubmit={handlePasswordSubmit} className="mt-6 pt-6 border-t border-[var(--line)] space-y-4">
            {pwError && (
              <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs text-rose-700">
                {pwError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs uppercase tracking-[0.12em] text-[var(--mute)] mb-1.5">
                  Current Password
                </label>
                <div className="relative">
                  <input
                    type={showPwFields ? 'text' : 'password'}
                    value={pwForm.currentPassword}
                    onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
                    className="w-full rounded-lg border border-[var(--line)] bg-[var(--bg2)] px-3.5 py-2.5 pr-10 text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--ink)]"
                    placeholder="Current password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPwFields(!showPwFields)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--mute)] hover:text-[var(--ink)]"
                  >
                    {showPwFields ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-[0.12em] text-[var(--mute)] mb-1.5">
                  New Password
                </label>
                <input
                  type={showPwFields ? 'text' : 'password'}
                  value={pwForm.newPassword}
                  onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
                  className="w-full rounded-lg border border-[var(--line)] bg-[var(--bg2)] px-3.5 py-2.5 text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--ink)]"
                  placeholder="Min. 6 characters"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-[0.12em] text-[var(--mute)] mb-1.5">
                  Confirm New Password
                </label>
                <input
                  type={showPwFields ? 'text' : 'password'}
                  value={pwForm.confirmPassword}
                  onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })}
                  className="w-full rounded-lg border border-[var(--line)] bg-[var(--bg2)] px-3.5 py-2.5 text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--ink)]"
                  placeholder="Re-enter password"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="submit"
                disabled={savingPassword}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[var(--btn)] text-[var(--btnink)] text-xs font-medium uppercase tracking-[0.15em] hover:opacity-90 transition-opacity disabled:opacity-60"
              >
                {savingPassword && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Update Password</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowPasswordForm(false);
                  setPwError('');
                  setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
                }}
                className="px-5 py-2.5 rounded-lg border border-[var(--line)] text-xs font-medium uppercase tracking-[0.14em] text-[var(--mute)] hover:text-[var(--ink)] transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
