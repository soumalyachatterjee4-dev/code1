import { useState, useMemo, useCallback, useRef } from "react";
import {
  Upload,
  Save,
  Shield,
  User,
  AtSign,
  Phone,
  Image as ImageIcon,
  Trash2,
  Plus,
  X as XIcon,
  Globe,
  MapPin,
  Building,
  Calendar,
  Star,
  MessageSquare,
} from "lucide-react";
import { useTranslation } from "react-i18next";

/* =============== Card primitives =============== */

const cardBase =
  "rounded-3xl border backdrop-blur-xl bg-gradient-to-br from-white/10 to-white/5 border-white/20 shadow-xl hover:shadow-2xl transition-all duration-300 hover:from-white/15 hover:to-white/8";

function Card({ className = "", children }) {
  return <div className={`${cardBase} ${className}`}>{children}</div>;
}

function CardHeader({ icon: Icon, title, subtitle }) {
  return (
    <div className="flex items-start gap-4 p-6 pb-0">
      {Icon ? (
        <div className="mt-1 p-3 rounded-2xl bg-gradient-to-br from-blue-500/20 to-indigo-600/20 border border-blue-400/30">
          <Icon className="w-6 h-6 text-blue-300" />
        </div>
      ) : null}
      <div className="flex-1">
        <h3 className="text-white font-bold text-xl tracking-tight">{title}</h3>
        {subtitle ? (
          <p className="text-blue-200/80 text-sm mt-2 leading-relaxed">{subtitle}</p>
        ) : null}
      </div>
    </div>
  );
}

function FieldCard({ label, hint, children, right }) {
  return (
    <Card className="group">
      <div className="p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <div className="text-blue-200/90 text-sm font-medium mb-3">{label}</div>
            <div className="transform transition-all duration-200 group-hover:scale-[1.01]">{children}</div>
            {hint ? (
              <div className="text-blue-200/60 text-xs mt-3 leading-relaxed">{hint}</div>
            ) : null}
          </div>
          {right ? <div className="shrink-0 mt-6">{right}</div> : null}
        </div>
      </div>
    </Card>
  );
}

const inputBase =
  "w-full bg-gradient-to-r from-black/40 to-black/30 border border-white/30 rounded-2xl px-4 py-3.5 text-white placeholder:text-blue-200/50 focus:outline-none focus:ring-2 focus:ring-blue-400/60 focus:border-blue-400/60 transition-all duration-200 backdrop-blur-sm hover:border-white/40";

/* =============== TagInput (free-form chips) =============== */

function TagInput({
  label,
  hint,
  value = [],
  onChange,
  placeholder = "Type and press Enter",
}) {
  const [draft, setDraft] = useState("");

  const addTag = useCallback(() => {
    const v = (draft || "").trim();
    if (!v) return;
    if (value.includes(v)) return; // avoid duplicates
    onChange([...value, v]);
    setDraft("");
  }, [draft, value, onChange]);

  const removeTag = useCallback(
    (t) => onChange(value.filter((x) => x !== t)),
    [value, onChange]
  );

  const onKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addTag();
    }
  };

  const Right = (
    <button
      type="button"
      onClick={addTag}
      className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-gradient-to-r from-blue-500 to-indigo-600 text-white hover:from-blue-600 hover:to-indigo-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 font-medium"
      title="Add"
    >
      <Plus className="w-4 h-4" />
      <span className="text-sm">Add</span>
    </button>
  );

  return (
    <FieldCard label={label} hint={hint} right={Right}>
      <div className="space-y-3">
        <input
          className={inputBase}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder={placeholder}
        />

        {value.length > 0 ? (
          <div className="flex flex-wrap gap-3">
            {value.map((t) => (
              <span
                key={t}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-blue-500/20 to-indigo-600/20 text-blue-100 text-sm border border-blue-400/30 backdrop-blur-sm hover:from-blue-500/30 hover:to-indigo-600/30 transition-all duration-200"
              >
                {t}
                <button
                  type="button"
                  className="hover:text-red-300 hover:bg-red-500/20 rounded-full p-1 transition-all duration-200"
                  onClick={() => removeTag(t)}
                  title="Remove"
                >
                  <XIcon className="w-3.5 h-3.5" />
                </button>
              </span>
            ))}
          </div>
        ) : (
          <div className="text-blue-200/60 text-sm italic">No items added yet.</div>
        )}
      </div>
    </FieldCard>
  );
}

/* =============== Read-only input (pill) =============== */

function ReadOnlyInput({ icon: Icon, value, title }) {
  return (
    <div className="flex items-center gap-3">
      {Icon && (
        <div className="p-2 rounded-xl bg-gradient-to-br from-gray-500/20 to-gray-600/20 border border-gray-400/30">
          <Icon className="w-4 h-4 text-gray-300" />
        </div>
      )}
      <input
        className={`${inputBase} opacity-70 cursor-not-allowed bg-gradient-to-r from-gray-900/60 to-gray-800/60 border-gray-500/40`}
        value={value || ""}
        readOnly
        disabled
        title={title}
      />
    </div>
  );
}

/* =============== Main Component =============== */

export default function DashboardSettings({ doctorData, setDoctorData }) {
  const { i18n, t } = useTranslation("common");
  const fileInputRef = useRef(null);

  const initialLang = doctorData?.language || i18n?.resolvedLanguage || "en";

  const initialForm = useMemo(
    () => ({
      name: doctorData?.name || "",
      email: doctorData?.email || "",
      phone: doctorData?.phoneNumber || "",
      language: initialLang,
      profilePic: doctorData?.profilePic || "", // can be url or dataURL
      registrationNo: doctorData?.registrationNo || "",
      about: doctorData?.about || "",
      degrees: doctorData?.degrees || [], // free-form
      specialisations: doctorData?.specialisations || [], // free-form
      // Microsite fields
      microsite: {
        enabled: doctorData?.microsite?.enabled || false,
        profile: {
          name: doctorData?.profile?.name || doctorData?.name || "",
          degrees: doctorData?.profile?.degrees || "",
          speciality: doctorData?.profile?.speciality || "",
          bio: doctorData?.profile?.bio || doctorData?.about || "",
          photoUrl: doctorData?.profile?.photoUrl || doctorData?.profilePic || "",
        },
        clinic: {
          name: doctorData?.clinic?.name || "",
          address: doctorData?.clinic?.address || "",
        },
        contact: {
          phone: doctorData?.contact?.phone || doctorData?.phoneNumber || "",
          whatsapp: doctorData?.contact?.whatsapp || "",
        },
        notices: {
          festival: doctorData?.notices?.festival || "",
          festivalImage: doctorData?.notices?.festivalImage || "",
          camp: doctorData?.notices?.camp || "",
          campImage: doctorData?.notices?.campImage || "",
          general: doctorData?.notices?.general || "",
        },
        ecommerce: doctorData?.ecommerce || [],
        reviews: doctorData?.reviews || [],
      },
    }),
    [doctorData, initialLang]
  );

  const [form, setForm] = useState(initialForm);
  const onChange = (k, v) => setForm((s) => ({ ...s, [k]: v }));

  /* ---- Profile Pic: Browse from file ---- */
  const onPickFileClick = () => {
    fileInputRef.current?.click();
  };

  const onFileSelected = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Basic guard: accept images only; ~5MB limit (tweak as needed)
    const isImage = file.type.startsWith("image/");
    const underLimit = file.size <= 5 * 1024 * 1024;

    if (!isImage) {
      window.alert(t("imageOnly", "Please select an image file (PNG, JPG, etc.)"));
      e.target.value = "";
      return;
    }
    if (!underLimit) {
      window.alert(t("imageTooLarge", "Image too large. Please use a file under 5MB."));
      e.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result; // base64 string
      onChange("profilePic", dataUrl);
    };
    reader.readAsDataURL(file);
  };

  const clearPhoto = () => {
    onChange("profilePic", "");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const onSave = () => {
    setDoctorData((s) => ({
      ...s,
      name: form.name,
      // keep onboarding-sourced contact fields unchanged if present
      email: s?.email || form.email,
      phoneNumber: s?.phoneNumber || form.phone,
      registrationNo: form.registrationNo,
      about: form.about,
      degrees: form.degrees,
      specialisations: form.specialisations,
      language: form.language,
      profilePic: form.profilePic,
      // Microsite data
      microsite: form.microsite,
      profile: form.microsite.profile,
      clinic: form.microsite.clinic,
      contact: form.microsite.contact,
      notices: form.microsite.notices,
      ecommerce: form.microsite.ecommerce,
      reviews: form.microsite.reviews,
    }));
    window.alert(t("settingsSaved", "Settings saved"));
  };

  return (
    <div className="space-y-8 min-h-screen">
      {/* Page header card with enhanced design */}
      <Card className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/10 to-indigo-600/10"></div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-blue-400/10 to-indigo-500/10 rounded-full -translate-y-1/2 translate-x-1/2"></div>
        <div className="relative p-8">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-4 rounded-3xl bg-gradient-to-br from-blue-500/20 to-indigo-600/20 border border-blue-400/30">
              <svg className="w-8 h-8 text-blue-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4" />
              </svg>
            </div>
            <div>
              <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-white to-blue-200 bg-clip-text text-transparent tracking-tight">
                {t("settingsTitle", "Settings")}
              </h1>
              <p className="text-blue-200/80 mt-2 text-lg">
                {t(
                  "settingsSubtitle",
                  "Manage your profile, preferences, and account settings."
                )}
              </p>
            </div>
          </div>
        </div>
      </Card>

      {/* Grid: left (profile + picture), right (security) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 columns */}
        <div className="lg:col-span-2 space-y-8">
          <Card className="group hover:scale-[1.01] transition-all duration-300">
            <CardHeader
              icon={User}
              title={t("profileInfo", "Profile Information")}
              subtitle={t("profileInfoSub", "Public details visible to patients")}
            />
            <div className="p-6 pt-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <FieldCard label={t("fullName", "Full Name")}>
                  <input
                    className={inputBase}
                    value={form.name}
                    onChange={(e) => onChange("name", e.target.value)}
                    placeholder={t("namePlaceholder", "Dr. John Doe")}
                  />
                </FieldCard>

                <FieldCard label={t("email", "Email")}>
                  <ReadOnlyInput
                    icon={AtSign}
                    value={doctorData?.email || form.email}
                    title={t(
                      "emailNotEditable",
                      "Email fetched from onboarding — not editable"
                    )}
                  />
                </FieldCard>

                <FieldCard label={t("phone", "Phone")}>
                  <ReadOnlyInput
                    icon={Phone}
                    value={doctorData?.phoneNumber || form.phone}
                    title={t(
                      "phoneNotEditable",
                      "Phone number from mobile login — not editable"
                    )}
                  />
                </FieldCard>

                <FieldCard
                  label={t("registrationNo", "Registration No.")}
                  hint={t("regHint", "As printed on medical registration")}
                >
                  <input
                    className={inputBase}
                    value={form.registrationNo}
                    onChange={(e) => onChange("registrationNo", e.target.value)}
                    placeholder={t("regPlaceholder", "e.g., WBMC/2021/12345")}
                  />
                </FieldCard>

                <FieldCard
                  label={t("aboutMe", "About me (bio)")}
                  hint={t(
                    "aboutHint",
                    "A short, human bio helps patients trust you faster."
                  )}
                >
                  <textarea
                    className={`${inputBase} resize-y min-h-[120px]`}
                    value={form.about}
                    onChange={(e) => onChange("about", e.target.value)}
                    rows={4}
                    placeholder={t("aboutPlaceholder", "Short bio for your profile")}
                  />
                </FieldCard>

                <FieldCard label={t("languageLabel", "Language")}>
                  <select
                    className={inputBase}
                    value={form.language}
                    onChange={(e) => {
                      const val = e.target.value;
                      onChange("language", val);
                      try {
                        i18n.changeLanguage(val);
                      } catch {}
                    }}
                  >
                    <option value="en">English</option>
                    <option value="hi">Hindi</option>
                    <option value="bn">Bengali</option>
                  </select>
                </FieldCard>
              </div>

              {/* Free-form multi inputs as cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-8">
                <TagInput
                  label={t("degrees", "Degree(s)")}
                  hint={t(
                    "degreesHint",
                    "Enter each degree and press Enter or click Add"
                  )}
                  value={form.degrees}
                  onChange={(vals) => onChange("degrees", vals)}
                  placeholder={t("degreesPh", "e.g., MBBS")}
                />

                <TagInput
                  label={t("specialisations", "Specialisation(s)")}
                  hint={t(
                    "specialisationsHint",
                    "Enter each specialisation and press Enter or click Add"
                  )}
                  value={form.specialisations}
                  onChange={(vals) => onChange("specialisations", vals)}
                  placeholder={t("specialisationsPh", "e.g., Cardiology")}
                />
              </div>
            </div>
          </Card>

          {/* Profile picture (browse file) */}
          <Card className="group hover:scale-[1.01] transition-all duration-300">
            <CardHeader
              icon={Upload}
              title={t("profilePicture", "Profile Picture")}
              subtitle={t("profilePicSub", "Upload a square image for best results")}
            />
            <div className="p-6 pt-4">
              <div className="flex items-center gap-6">
                <div className="relative group">
                  <div className="w-32 h-32 rounded-3xl overflow-hidden border-2 border-white/20 bg-gradient-to-br from-white/10 to-white/5 flex items-center justify-center backdrop-blur-sm hover:border-blue-400/50 transition-all duration-300">
                    {form.profilePic ? (
                      <img
                        src={form.profilePic}
                        alt="Profile"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center text-blue-200/60">
                        <ImageIcon className="w-8 h-8 mb-2" />
                        <span className="text-sm font-medium">{t("noImage", "No Image")}</span>
                      </div>
                    )}
                  </div>
                  {form.profilePic && (
                    <div className="absolute -top-2 -right-2 w-8 h-8 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full flex items-center justify-center border-2 border-white">
                      <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                  )}
                </div>

                <div className="space-y-4 flex-1">
                  {/* Hidden file input */}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={onFileSelected}
                  />

                  {/* Browse button */}
                  <div className="flex gap-3">
                    <button
                      className="px-6 py-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-2xl border border-blue-400/30 hover:from-blue-600 hover:to-indigo-700 flex items-center gap-3 font-medium transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                      onClick={onPickFileClick}
                      type="button"
                    >
                      <Upload className="w-5 h-5" />
                      {t("browseImage", "Browse Image")}
                    </button>

                    {form.profilePic ? (
                      <button
                        className="px-6 py-3 bg-gradient-to-r from-red-500/20 to-red-600/20 text-red-300 rounded-2xl border border-red-400/30 hover:from-red-500/30 hover:to-red-600/30 flex items-center gap-3 font-medium transition-all duration-200"
                        onClick={clearPhoto}
                        type="button"
                      >
                        <Trash2 className="w-5 h-5" />
                        {t("remove", "Remove")}
                      </button>
                    ) : null}
                  </div>

                  {/* Optional: keep a URL field too */}
                  <input
                    type="text"
                    placeholder={t("pasteImageUrl", "Or paste image URL...")}
                    className={inputBase}
                    value={form.profilePic && form.profilePic.startsWith("data:") ? "" : form.profilePic}
                    onChange={(e) => onChange("profilePic", e.target.value)}
                  />

                  <p className="text-blue-200/60 text-sm leading-relaxed">
                    {t("imageHint", "Accepted formats: JPG, PNG. Max 5MB. Square images work best.")}
                  </p>
                </div>
              </div>
            </div>
          </Card>

          {/* Microsite Settings */}
          <Card className="group hover:scale-[1.01] transition-all duration-300">
            <CardHeader
              icon={Globe}
              title={t("micrositeSettings", "Microsite Settings")}
              subtitle={t("micrositeSub", "Manage your public microsite content and visibility")}
            />
            <div className="p-6 pt-4">
              {/* Enable/Disable Microsite */}
              <FieldCard label={t("enableMicrosite", "Enable Microsite")}>
                <label className="flex items-center gap-4 cursor-pointer group">
                  <div className="relative">
                    <input
                      type="checkbox"
                      checked={form.microsite.enabled}
                      onChange={(e) => onChange("microsite", { ...form.microsite, enabled: e.target.checked })}
                      className="sr-only"
                    />
                    <div className={`w-14 h-8 rounded-full transition-all duration-200 ${form.microsite.enabled ? 'bg-gradient-to-r from-blue-500 to-indigo-600' : 'bg-gray-600'}`}>
                      <div className={`w-6 h-6 bg-white rounded-full transition-all duration-200 transform ${form.microsite.enabled ? 'translate-x-7' : 'translate-x-1'} mt-1`}></div>
                    </div>
                  </div>
                  <div>
                    <span className="text-white text-lg font-medium">
                      {form.microsite.enabled ? t("micrositeEnabled", "Microsite is Live") : t("micrositeDisabled", "Microsite is Disabled")}
                    </span>
                    <p className="text-blue-200/60 text-sm mt-1">
                      {form.microsite.enabled ? "Your microsite is publicly accessible" : "Enable to make your microsite available to patients"}
                    </p>
                  </div>
                </label>
              </FieldCard>

              {form.microsite.enabled && (
                <>
                  {/* Notice Boards */}
                  <div className="mt-8 space-y-6">
                    <div className="flex items-center gap-3 pb-4 border-b border-white/10">
                      <div className="p-3 rounded-2xl bg-gradient-to-br from-orange-500/20 to-red-600/20 border border-orange-400/30">
                        <MessageSquare className="w-5 h-5 text-orange-300" />
                      </div>
                      <h4 className="text-white font-bold text-xl">{t("noticeBoards", "Notice Boards")}</h4>
                    </div>
                    
                    <div className="space-y-6">
                      <FieldCard label={t("festivalWishes", "Festival Wishes")}>
                        <textarea
                          className={`${inputBase} resize-y min-h-[80px]`}
                          value={form.microsite.notices.festival}
                          onChange={(e) => onChange("microsite", {
                            ...form.microsite,
                            notices: { ...form.microsite.notices, festival: e.target.value }
                          })}
                          rows={2}
                          placeholder="Wishing everyone a very Happy Diwali!"
                        />
                      </FieldCard>

                      <FieldCard label={t("festivalImage", "Festival Image")}>
                        <div className="space-y-4">
                          <div className="flex items-center gap-6">
                            <div className="relative group">
                              <div className="w-24 h-24 rounded-2xl overflow-hidden border-2 border-white/20 bg-gradient-to-br from-white/10 to-white/5 flex items-center justify-center backdrop-blur-sm hover:border-orange-400/50 transition-all duration-300">
                                {form.microsite.notices.festivalImage ? (
                                  <img
                                    src={form.microsite.notices.festivalImage}
                                    alt="Festival"
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <div className="flex flex-col items-center justify-center text-orange-200/60">
                                    <ImageIcon className="w-6 h-6 mb-1" />
                                    <span className="text-xs font-medium">{t("noImage", "No Image")}</span>
                                  </div>
                                )}
                              </div>
                              {form.microsite.notices.festivalImage && (
                                <div className="absolute -top-1 -right-1 w-6 h-6 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full flex items-center justify-center border border-white">
                                  <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                  </svg>
                                </div>
                              )}
                            </div>
                            <div className="flex-1 space-y-3">
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                id="festivalImageInput"
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) {
                                    const reader = new FileReader();
                                    reader.onload = () => {
                                      onChange("microsite", {
                                        ...form.microsite,
                                        notices: { ...form.microsite.notices, festivalImage: reader.result }
                                      });
                                    };
                                    reader.readAsDataURL(file);
                                  }
                                }}
                              />
                              <div className="flex gap-3">
                                <button
                                  type="button"
                                  onClick={() => document.getElementById('festivalImageInput').click()}
                                  className="px-4 py-2.5 bg-gradient-to-r from-orange-500 to-red-600 text-white rounded-2xl border border-orange-400/30 hover:from-orange-600 hover:to-red-700 flex items-center gap-2 font-medium transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                                >
                                  <Upload className="w-4 h-4" />
                                  {t("browseImage", "Browse")}
                                </button>
                                {form.microsite.notices.festivalImage && (
                                  <button
                                    type="button"
                                    onClick={() => onChange("microsite", {
                                      ...form.microsite,
                                      notices: { ...form.microsite.notices, festivalImage: "" }
                                    })}
                                    className="px-4 py-2.5 bg-gradient-to-r from-red-500/20 to-red-600/20 text-red-300 rounded-2xl border border-red-400/30 hover:from-red-500/30 hover:to-red-600/30 flex items-center gap-2 font-medium transition-all duration-200"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                    {t("remove", "Remove")}
                                  </button>
                                )}
                              </div>
                              <input
                                className={inputBase}
                                value={form.microsite.notices.festivalImage && form.microsite.notices.festivalImage.startsWith("data:") ? "" : form.microsite.notices.festivalImage}
                                onChange={(e) => onChange("microsite", {
                                  ...form.microsite,
                                  notices: { ...form.microsite.notices, festivalImage: e.target.value }
                                })}
                                placeholder="Or paste image URL..."
                              />
                            </div>
                          </div>
                        </div>
                      </FieldCard>

                      <FieldCard label={t("healthCamps", "Health Camps & Events")}>
                        <textarea
                          className={`${inputBase} resize-y min-h-[80px]`}
                          value={form.microsite.notices.camp}
                          onChange={(e) => onChange("microsite", {
                            ...form.microsite,
                            notices: { ...form.microsite.notices, camp: e.target.value }
                          })}
                          rows={2}
                          placeholder="Free BP and Sugar check-up camp..."
                        />
                      </FieldCard>

                      <FieldCard label={t("campImage", "Camp Image")}>
                        <div className="space-y-4">
                          <div className="flex items-center gap-6">
                            <div className="relative group">
                              <div className="w-24 h-24 rounded-2xl overflow-hidden border-2 border-white/20 bg-gradient-to-br from-white/10 to-white/5 flex items-center justify-center backdrop-blur-sm hover:border-blue-400/50 transition-all duration-300">
                                {form.microsite.notices.campImage ? (
                                  <img
                                    src={form.microsite.notices.campImage}
                                    alt="Camp"
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <div className="flex flex-col items-center justify-center text-blue-200/60">
                                    <ImageIcon className="w-6 h-6 mb-1" />
                                    <span className="text-xs font-medium">{t("noImage", "No Image")}</span>
                                  </div>
                                )}
                              </div>
                              {form.microsite.notices.campImage && (
                                <div className="absolute -top-1 -right-1 w-6 h-6 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full flex items-center justify-center border border-white">
                                  <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                  </svg>
                                </div>
                              )}
                            </div>
                            <div className="flex-1 space-y-3">
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                id="campImageInput"
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) {
                                    const reader = new FileReader();
                                    reader.onload = () => {
                                      onChange("microsite", {
                                        ...form.microsite,
                                        notices: { ...form.microsite.notices, campImage: reader.result }
                                      });
                                    };
                                    reader.readAsDataURL(file);
                                  }
                                }}
                              />
                              <div className="flex gap-3">
                                <button
                                  type="button"
                                  onClick={() => document.getElementById('campImageInput').click()}
                                  className="px-4 py-2.5 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-2xl border border-blue-400/30 hover:from-blue-600 hover:to-indigo-700 flex items-center gap-2 font-medium transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                                >
                                  <Upload className="w-4 h-4" />
                                  {t("browseImage", "Browse")}
                                </button>
                                {form.microsite.notices.campImage && (
                                  <button
                                    type="button"
                                    onClick={() => onChange("microsite", {
                                      ...form.microsite,
                                      notices: { ...form.microsite.notices, campImage: "" }
                                    })}
                                    className="px-4 py-2.5 bg-gradient-to-r from-red-500/20 to-red-600/20 text-red-300 rounded-2xl border border-red-400/30 hover:from-red-500/30 hover:to-red-600/30 flex items-center gap-2 font-medium transition-all duration-200"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                    {t("remove", "Remove")}
                                  </button>
                                )}
                              </div>
                              <input
                                className={inputBase}
                                value={form.microsite.notices.campImage && form.microsite.notices.campImage.startsWith("data:") ? "" : form.microsite.notices.campImage}
                                onChange={(e) => onChange("microsite", {
                                  ...form.microsite,
                                  notices: { ...form.microsite.notices, campImage: e.target.value }
                                })}
                                placeholder="Or paste image URL..."
                              />
                            </div>
                          </div>
                        </div>
                      </FieldCard>

                      <FieldCard label={t("generalNotice", "General Notice")}>
                        <textarea
                          className={`${inputBase} resize-y min-h-[80px]`}
                          value={form.microsite.notices.general}
                          onChange={(e) => onChange("microsite", {
                            ...form.microsite,
                            notices: { ...form.microsite.notices, general: e.target.value }
                          })}
                          rows={2}
                          placeholder="Please bring previous reports..."
                        />
                      </FieldCard>
                    </div>
                  </div>

                  {/* Services & Products */}
                  <div className="mt-8 space-y-6">
                    <div className="flex items-center gap-3 pb-4 border-b border-white/10">
                      <div className="p-3 rounded-2xl bg-gradient-to-br from-yellow-500/20 to-amber-600/20 border border-yellow-400/30">
                        <Star className="w-5 h-5 text-yellow-300" />
                      </div>
                      <h4 className="text-white font-bold text-xl">{t("servicesProducts", "Services & Products")}</h4>
                    </div>
                    
                    <div className="space-y-4">
                      {form.microsite.ecommerce.map((service, index) => (
                        <div key={index} className="p-6 bg-gradient-to-br from-white/10 to-white/5 rounded-3xl border border-white/20 backdrop-blur-sm hover:from-white/15 hover:to-white/8 transition-all duration-300">
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <FieldCard label={t("serviceTitle", "Service Title")}>
                              <input
                                className={inputBase}
                                value={service.title}
                                onChange={(e) => {
                                  const updated = [...form.microsite.ecommerce];
                                  updated[index] = { ...updated[index], title: e.target.value };
                                  onChange("microsite", {
                                    ...form.microsite,
                                    ecommerce: updated
                                  });
                                }}
                                placeholder="Annual Health Checkup"
                              />
                            </FieldCard>

                            <FieldCard label={t("servicePrice", "Price")}>
                              <input
                                className={inputBase}
                                value={service.price}
                                onChange={(e) => {
                                  const updated = [...form.microsite.ecommerce];
                                  updated[index] = { ...updated[index], price: e.target.value };
                                  onChange("microsite", {
                                    ...form.microsite,
                                    ecommerce: updated
                                  });
                                }}
                                placeholder="₹1,999"
                              />
                            </FieldCard>

                            <FieldCard label={t("serviceUrl", "URL")} right={
                              <button
                                type="button"
                                onClick={() => {
                                  const updated = form.microsite.ecommerce.filter((_, i) => i !== index);
                                  onChange("microsite", {
                                    ...form.microsite,
                                    ecommerce: updated
                                  });
                                }}
                                className="text-red-400 hover:text-red-300 p-2 rounded-2xl hover:bg-red-500/20 transition-all duration-200"
                              >
                                <Trash2 className="w-5 h-5" />
                              </button>
                            }>
                              <input
                                className={inputBase}
                                value={service.url}
                                onChange={(e) => {
                                  const updated = [...form.microsite.ecommerce];
                                  updated[index] = { ...updated[index], url: e.target.value };
                                  onChange("microsite", {
                                    ...form.microsite,
                                    ecommerce: updated
                                  });
                                }}
                                placeholder="https://..."
                              />
                            </FieldCard>
                          </div>
                        </div>
                      ))}
                      
                      <button
                        type="button"
                        onClick={() => {
                          onChange("microsite", {
                            ...form.microsite,
                            ecommerce: [...form.microsite.ecommerce, { title: "", price: "", url: "" }]
                          });
                        }}
                        className="inline-flex items-center gap-3 px-6 py-4 rounded-2xl bg-gradient-to-r from-yellow-500 to-amber-600 text-white hover:from-yellow-600 hover:to-amber-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 font-medium"
                      >
                        <Plus className="w-5 h-5" />
                        {t("addService", "Add Service")}
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </Card>
        </div>

        {/* Right column: Security */}
        <div className="space-y-8">
          <Card className="group hover:scale-[1.01] transition-all duration-300">
            <CardHeader
              icon={Shield}
              title={t("security", "Security")}
              subtitle={t("securitySub", "Keep your account protected and secure")}
            />
            <div className="p-6 pt-4">
              <div className="space-y-4">
                <div className="flex items-start gap-4 p-4 bg-gradient-to-r from-green-500/10 to-emerald-600/10 rounded-2xl border border-green-400/20">
                  <div className="p-2 rounded-xl bg-green-500/20">
                    <svg className="w-5 h-5 text-green-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div>
                    <h5 className="text-green-300 font-medium">2-Step Verification</h5>
                    <p className="text-green-200/80 text-sm mt-1">Enabled and active</p>
                  </div>
                </div>

                <div className="flex items-start gap-4 p-4 bg-gradient-to-r from-blue-500/10 to-indigo-600/10 rounded-2xl border border-blue-400/20">
                  <div className="p-2 rounded-xl bg-blue-500/20">
                    <svg className="w-5 h-5 text-blue-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                  </div>
                  <div>
                    <h5 className="text-blue-300 font-medium">Session Management</h5>
                    <p className="text-blue-200/80 text-sm mt-1">Monitor and control active sessions</p>
                  </div>
                </div>

                <div className="flex items-start gap-4 p-4 bg-gradient-to-r from-purple-500/10 to-violet-600/10 rounded-2xl border border-purple-400/20">
                  <div className="p-2 rounded-xl bg-purple-500/20">
                    <svg className="w-5 h-5 text-purple-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                    </svg>
                  </div>
                  <div>
                    <h5 className="text-purple-300 font-medium">Strong Password</h5>
                    <p className="text-purple-200/80 text-sm mt-1">Keep your password secure and private</p>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Save bar */}
      <Card className="sticky bottom-6 z-10">
        <div className="p-6 flex items-center justify-between bg-gradient-to-r from-white/5 to-white/10 backdrop-blur-xl">
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
            <span className="text-blue-200/80 text-sm">Changes will be saved to your profile</span>
          </div>
          <button
            onClick={onSave}
            className="px-8 py-4 rounded-2xl font-bold bg-gradient-to-r from-blue-500 to-indigo-600 text-white hover:from-blue-600 hover:to-indigo-700 flex items-center gap-3 focus:outline-none focus:ring-2 focus:ring-blue-400/60 transition-all duration-200 shadow-lg hover:shadow-2xl transform hover:-translate-y-1"
          >
            <Save className="w-5 h-5" />
            {t("saveChanges", "Save Changes")}
          </button>
        </div>
      </Card>
    </div>
  );
}
