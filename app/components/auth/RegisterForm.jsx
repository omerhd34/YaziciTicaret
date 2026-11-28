"use client";
import { useState } from "react";
import axiosInstance from "@/lib/axios";
import { HiMail, HiLockClosed, HiUser, HiPhone, HiIdentification, HiEye, HiEyeOff, HiExclamationCircle, HiUserAdd } from "react-icons/hi";
import { FaAsterisk } from "react-icons/fa";
import Link from "next/link";
import AlertMessage from "./AlertMessage";

const fieldInvalidClassName =
 "border-red-400 focus:border-red-500 focus:ring-red-200";

const inputClassName =
 "w-full pl-11 pr-4 py-3 border-2 border-gray-200 rounded-lg focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition";

const passwordInputClassName =
 "w-full pl-11 pr-12 py-3 border-2 border-gray-200 rounded-lg focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition";

const EMPTY_FIELD_ERRORS = {
 firstName: "",
 lastName: "",
 email: "",
 phone: "",
 identityNumber: "",
 password: "",
 confirmPassword: "",
 terms: "",
};

function FieldError({ id, message }) {
 if (!message) return null;

 return (
  <p
   id={id}
   className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600"
   role="alert"
  >
   <HiExclamationCircle className="size-3.5 shrink-0" aria-hidden />
   <span>{message}</span>
  </p>
 );
}

export default function RegisterForm({ onRegister, onVerificationRequired }) {
 const [form, setForm] = useState({
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  identityNumber: "",
  isForeign: false,
  password: "",
  confirmPassword: "",

 });
 const [loading, setLoading] = useState(false);
 const [error, setError] = useState("");
 const [fieldErrors, setFieldErrors] = useState(EMPTY_FIELD_ERRORS);
 const [termsAccepted, setTermsAccepted] = useState(false);
 const [showPassword, setShowPassword] = useState(false);
 const [showConfirmPassword, setShowConfirmPassword] = useState(false);

 const clearFieldError = (field) => {
  setFieldErrors((prev) => (prev[field] ? { ...prev, [field]: "" } : prev));
 };

 const hasSequentialRun = (value, runLen = 3) => {
  const s = String(value || "").toLowerCase();
  const cleaned = s.replace(/[^a-z0-9]/g, "");
  if (cleaned.length < runLen) return false;
  for (let i = 0; i <= cleaned.length - runLen; i++) {
   let inc = true;
   for (let j = 0; j < runLen - 1; j++) {
    const a = cleaned.charCodeAt(i + j);
    const b = cleaned.charCodeAt(i + j + 1);
    if (b !== a + 1) {
     inc = false;
     break;
    }
   }
   if (inc) return true;
  }
  return false;
 };

 const validateForm = () => {
  const errors = { ...EMPTY_FIELD_ERRORS };
  let valid = true;

  if (!form.firstName.trim()) {
   errors.firstName = "Ad alanı zorunludur.";
   valid = false;
  }

  if (!form.lastName.trim()) {
   errors.lastName = "Soyad alanı zorunludur.";
   valid = false;
  }

  if (!form.email.trim()) {
   errors.email = "E-posta alanı zorunludur.";
   valid = false;
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
   errors.email = "Geçerli bir e-posta adresi giriniz.";
   valid = false;
  }

  if (!form.phone.trim()) {
   errors.phone = "Telefon numarası alanı zorunludur.";
   valid = false;
  }

  if (!form.identityNumber.trim()) {
   errors.identityNumber = "Kimlik numarası alanı zorunludur.";
   valid = false;
  } else if (form.isForeign) {
   if (form.identityNumber.trim().length < 5) {
    errors.identityNumber =
     "Kimlik / pasaport numarası en az 5 karakter olmalıdır.";
    valid = false;
   }
  } else {
   const tcDigits = form.identityNumber.replace(/\D/g, "");
   if (tcDigits.length !== 11) {
    errors.identityNumber = "TC Kimlik No 11 haneli olmalıdır.";
    valid = false;
   }
  }

  if (!form.password) {
   errors.password = "Şifre alanı zorunludur.";
   valid = false;
  } else if (form.password.length < 10) {
   errors.password = "Şifre en az 10 karakter olmalıdır.";
   valid = false;
  } else if (!/[A-Z]/.test(form.password)) {
   errors.password = "Şifre en az 1 büyük harf içermelidir.";
   valid = false;
  } else if (!/[^a-zA-Z0-9]/.test(form.password)) {
   errors.password =
    "Şifre en az 1 özel karakter içermelidir (örn: !, @, #).";
   valid = false;
  } else if (hasSequentialRun(form.password, 3)) {
   errors.password = "Şifre sıralı harf/rakam içeremez (örn: abc, 123).";
   valid = false;
  }

  if (!form.confirmPassword) {
   errors.confirmPassword = "Şifre tekrar alanı zorunludur.";
   valid = false;
  } else if (form.password !== form.confirmPassword) {
   errors.confirmPassword = "Şifreler eşleşmiyor.";
   valid = false;
  }

  if (!termsAccepted) {
   errors.terms = "Devam etmek için koşulları kabul etmelisiniz.";
   valid = false;
  }

  return { valid, errors };
 };

 const handleSubmit = async (e) => {
  e.preventDefault();
  setError("");

  const { valid, errors: validationErrors } = validateForm();
  setFieldErrors(validationErrors);
  if (!valid) {
   return;
  }

  setLoading(true);

  let identityNumberToSend = "";

  if (form.isForeign) {
   identityNumberToSend = form.identityNumber.trim();
  } else {
   identityNumberToSend = form.identityNumber.replace(/\D/g, "");
  }

  try {
   const res = await axiosInstance.post("/api/user/register", {
    firstName: form.firstName.trim(),
    lastName: form.lastName.trim(),
    email: form.email,
    phone: form.phone,
    isForeign: form.isForeign,
    identityNumber: identityNumberToSend,
    password: form.password,
   });

   const data = res.data;

   if (data.success) {
    if (data.requiresVerification) {
     if (onVerificationRequired) {
      onVerificationRequired(data.userId, form.email);
     }
     setForm({
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      identityNumber: "",
      isForeign: false,
      password: "",
      confirmPassword: "",
     });
     setTermsAccepted(false);
     setFieldErrors(EMPTY_FIELD_ERRORS);
    } else {
     if (onRegister) {
      onRegister(data, form.email);
     }
    }
   } else {
    setError(data.message || "Kayıt başarısız");
   }
  } catch (error) {
   if (error.response?.data?.message) {
    setError(error.response.data.message);
   } else {
    setError("Bir hata oluştu. Lütfen tekrar deneyin.");
   }
  } finally {
   setLoading(false);
  }
 };

 return (
  <form onSubmit={handleSubmit} noValidate className="space-y-6">
   {error && <AlertMessage message={error} type="error" />}

   <div className="grid md:grid-cols-2 gap-4">
    <div>
     <label className="block text-sm font-bold text-gray-700 mb-2">
      Ad <FaAsterisk className="inline text-red-500 align-baseline" size={10} />
     </label>
     <div className="relative">
      <HiUser
       className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
       size={20}
      />
      <input
       type="text"
       value={form.firstName}
       onChange={(e) => {
        const value = e.target.value.replace(/[^a-zA-ZçğıöşüÇĞIİÖŞÜ\s]/g, '');
        setForm({ ...form, firstName: value });
        clearFieldError("firstName");
       }}
       className={`${inputClassName} ${fieldErrors.firstName ? fieldInvalidClassName : ""}`}
       placeholder="Adınız"
       aria-invalid={Boolean(fieldErrors.firstName)}
       aria-describedby={fieldErrors.firstName ? "register-firstName-error" : undefined}
      />
     </div>
     <FieldError id="register-firstName-error" message={fieldErrors.firstName} />
    </div>

    <div>
     <label className="block text-sm font-bold text-gray-700 mb-2">
      Soyad <FaAsterisk className="inline text-red-500 align-baseline" size={10} />
     </label>
     <div className="relative">
      <HiUser
       className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
       size={20}
      />
      <input
       type="text"
       value={form.lastName}
       onChange={(e) => {
        const value = e.target.value.replace(/[^a-zA-ZçğıöşüÇĞIİÖŞÜ]/g, '').split(' ')[0];
        setForm({ ...form, lastName: value });
        clearFieldError("lastName");
       }}
       className={`${inputClassName} ${fieldErrors.lastName ? fieldInvalidClassName : ""}`}
       placeholder="Soyadınız"
       aria-invalid={Boolean(fieldErrors.lastName)}
       aria-describedby={fieldErrors.lastName ? "register-lastName-error" : undefined}
      />
     </div>
     <FieldError id="register-lastName-error" message={fieldErrors.lastName} />
    </div>
   </div>

   <div>
    <label className="block text-sm font-bold text-gray-700 mb-2">
     E-posta <FaAsterisk className="inline text-red-500 align-baseline" size={10} />
    </label>
    <div className="relative">
     <HiMail
      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
      size={20}
     />
     <input
      type="email"
      value={form.email}
      onChange={(e) => {
       setForm({ ...form, email: e.target.value });
       clearFieldError("email");
      }}
      className={`${inputClassName} ${fieldErrors.email ? fieldInvalidClassName : ""}`}
      placeholder="ornek@email.com"
      aria-invalid={Boolean(fieldErrors.email)}
      aria-describedby={fieldErrors.email ? "register-email-error" : undefined}
     />
    </div>
    <FieldError id="register-email-error" message={fieldErrors.email} />
   </div>

   <div>
    <label className="block text-sm font-bold text-gray-700 mb-2">
     Telefon <FaAsterisk className="inline text-red-500 align-baseline" size={10} />
    </label>
    <div className="relative">
     <HiPhone
      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
      size={20}
     />
     <input
      type="tel"
      value={form.phone}
      onChange={(e) => {
       setForm({ ...form, phone: e.target.value });
       clearFieldError("phone");
      }}
      className={`${inputClassName} ${fieldErrors.phone ? fieldInvalidClassName : ""}`}
      placeholder="0XXXXXXXXXX"
      aria-invalid={Boolean(fieldErrors.phone)}
      aria-describedby={fieldErrors.phone ? "register-phone-error" : undefined}
     />
    </div>
    <FieldError id="register-phone-error" message={fieldErrors.phone} />
   </div>

   <div>
    <label className="block text-sm font-bold text-gray-700 mb-2">
     Kimlik No <FaAsterisk className="inline text-red-500 align-baseline" size={10} />
    </label>
    <div className="flex items-center gap-2 mb-2">
     <input
      type="checkbox"
      checked={form.isForeign}
      onChange={(e) => {
       setForm({
        ...form,
        isForeign: e.target.checked,
        identityNumber: "",
       });
       clearFieldError("identityNumber");
      }}
      className="w-4 h-4 cursor-pointer"
     />
     <span className="text-sm text-gray-600">Yabancı uyrukluyum</span>
    </div>
    <div className="relative">
     <HiIdentification
      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
      size={20}
     />
     <input
      type="text"
      inputMode={form.isForeign ? "text" : "numeric"}
      value={form.identityNumber}
      onChange={(e) => {
       setForm({
        ...form,
        identityNumber: form.isForeign
         ? e.target.value.slice(0, 20)
         : e.target.value.replace(/\D/g, "").slice(0, 11),
       });
       clearFieldError("identityNumber");
      }}
      className={`${inputClassName} ${fieldErrors.identityNumber ? fieldInvalidClassName : ""}`}
      placeholder={
       form.isForeign ? "Kimlik / Pasaport No" : "T.C. Kimlik Numarası"
      }
      maxLength={form.isForeign ? 20 : 11}
      aria-invalid={Boolean(fieldErrors.identityNumber)}
      aria-describedby={
       fieldErrors.identityNumber ? "register-identity-error" : undefined
      }
     />
    </div>
    <FieldError
     id="register-identity-error"
     message={fieldErrors.identityNumber}
    />
   </div>

   <div>
    <label className="block text-sm font-bold text-gray-700 mb-2">
     Şifre <FaAsterisk className="inline text-red-500 align-baseline" size={10} />
    </label>
    <div className="relative">
     <HiLockClosed
      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
      size={20}
     />
     <input
      type={showPassword ? "text" : "password"}
      value={form.password}
      onChange={(e) => {
       setForm({ ...form, password: e.target.value });
       clearFieldError("password");
      }}
      className={`${passwordInputClassName} ${fieldErrors.password ? fieldInvalidClassName : ""}`}
      placeholder="••••••••••"
      aria-invalid={Boolean(fieldErrors.password)}
      aria-describedby={fieldErrors.password ? "register-password-error" : undefined}
     />
     <button
      type="button"
      onClick={() => setShowPassword(!showPassword)}
      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition cursor-pointer"
     >
      {showPassword ? <HiEyeOff size={20} /> : <HiEye size={20} />}
     </button>
    </div>
    <FieldError id="register-password-error" message={fieldErrors.password} />
   </div>

   <div>
    <label className="block text-sm font-bold text-gray-700 mb-2">
     Şifre Tekrar <FaAsterisk className="inline text-red-500 align-baseline" size={10} />
    </label>
    <div className="relative">
     <HiLockClosed
      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
      size={20}
     />
     <input
      type={showConfirmPassword ? "text" : "password"}
      value={form.confirmPassword}
      onChange={(e) => {
       setForm({ ...form, confirmPassword: e.target.value });
       clearFieldError("confirmPassword");
      }}
      className={`${passwordInputClassName} ${fieldErrors.confirmPassword ? fieldInvalidClassName : ""}`}
      placeholder="••••••••••"
      aria-invalid={Boolean(fieldErrors.confirmPassword)}
      aria-describedby={
       fieldErrors.confirmPassword ? "register-confirmPassword-error" : undefined
      }
     />
     <button
      type="button"
      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition cursor-pointer"
     >
      {showConfirmPassword ? <HiEyeOff size={20} /> : <HiEye size={20} />}
     </button>
    </div>
    <FieldError
     id="register-confirmPassword-error"
     message={fieldErrors.confirmPassword}
    />
   </div>

   <div>
    <div className="flex items-start gap-2 ">
     <input
      type="checkbox"
      className="w-4 h-4 mt-1 cursor-pointer"
      checked={termsAccepted}
      onChange={(e) => {
       setTermsAccepted(e.target.checked);
       clearFieldError("terms");
      }}
      aria-invalid={Boolean(fieldErrors.terms)}
      aria-describedby={fieldErrors.terms ? "register-terms-error" : undefined}
     />
     <span className="text-sm text-gray-600">
      <Link href="/kullanim-kosullari" className="text-indigo-600 hover:text-indigo-800 font-semibold">
       Kullanım Koşulları
      </Link>
      {" ve "}
      <Link href="/gizlilik-politikasi" className="text-indigo-600 hover:text-indigo-800 font-semibold">
       Gizlilik Politikası
      </Link>
      &apos;nı okudum ve kabul ediyorum.
     </span>
    </div>
    <FieldError id="register-terms-error" message={fieldErrors.terms} />
   </div>

   <button
    type="submit"
    disabled={loading}
    className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white py-4 rounded-lg font-bold text-lg transition disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl cursor-pointer"
   >
    <HiUserAdd className="w-5 h-5 shrink-0" aria-hidden />
    {loading ? "Kayıt Yapılıyor..." : "Kayıt Ol"}
   </button>
  </form>
 );

}
