"use client";
import { useState } from "react";
import { HiExclamationCircle, HiPaperAirplane } from "react-icons/hi";
import SuccessMessage from "./SuccessMessage";
import axiosInstance from "@/lib/axios";
import {
 Select,
 SelectContent,
 SelectItem,
 SelectTrigger,
 SelectValue,
} from "@/components/ui/select";

const SUBJECT_OPTIONS = [
 { value: "siparis", label: "Sipariş Sorunu" },
 { value: "iade", label: "İade & Değişim" },
 { value: "urun", label: "Ürün Sorusu" },
 { value: "kargo", label: "Kargo Sorunu" },
 { value: "odeme", label: "Ödeme Sorunu" },
 { value: "diger", label: "Diğer" },
];

const fieldControlHeight =
 "h-[50px] min-h-[50px] max-h-[50px] box-border py-0 leading-normal";

const fieldShellClassName = `w-full px-4 border-2 border-gray-200 rounded-xl bg-white text-base shadow-sm hover:border-gray-300 outline-none transition-all duration-200 ${fieldControlHeight}`;

const inputClassName = `${fieldShellClassName} text-gray-900 placeholder:text-gray-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200`;

const messageTextareaClassName =
 "w-full min-h-[160px] px-4 py-3.5 border-2 border-gray-200 rounded-xl bg-white text-base leading-normal shadow-sm hover:border-gray-300 outline-none transition-all duration-200 text-gray-900 placeholder:text-gray-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 resize-none block";

const MESSAGE_PLACEHOLDER =
 "Sipariş numaranız veya sorununuzla ilgili detayları yazın...";

const selectTriggerClassName = `${fieldShellClassName} w-full max-w-none flex items-center justify-between gap-2 py-0! h-[50px]! min-h-[50px]! max-h-[50px]! text-gray-900 shadow-sm cursor-pointer focus-visible:ring-2 focus-visible:ring-indigo-200 focus-visible:ring-offset-0 focus-visible:border-indigo-500 data-[size=default]:h-[50px]! data-[size=default]:min-h-[50px]! data-[size=default]:max-h-[50px]! [&_[data-slot=select-value]]:flex-1 [&_[data-slot=select-value]]:text-left`;

const fieldInvalidClassName =
 "border-red-400 focus:border-red-500 focus:ring-red-200 focus-visible:border-red-500 focus-visible:ring-red-200";

const EMPTY_FIELD_ERRORS = {
 name: "",
 email: "",
 subject: "",
 message: "",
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

export default function ContactForm() {
 const [formData, setFormData] = useState({
  name: "",
  email: "",
  phone: "",
  subject: "",
  message: "",
 });
 const [submitted, setSubmitted] = useState(false);
 const [loading, setLoading] = useState(false);
 const [error, setError] = useState("");
 const [phoneError, setPhoneError] = useState("");
 const [fieldErrors, setFieldErrors] = useState(EMPTY_FIELD_ERRORS);

 const clearFieldError = (field) => {
  setFieldErrors((prev) => (prev[field] ? { ...prev, [field]: "" } : prev));
 };

 const validateForm = () => {
  const next = { ...EMPTY_FIELD_ERRORS };
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!formData.name.trim()) {
   next.name = "Lütfen ad soyad giriniz.";
  }

  if (!formData.email.trim()) {
   next.email = "Lütfen e-posta adresinizi giriniz.";
  } else if (!emailRegex.test(formData.email.trim())) {
   next.email = "Geçerli bir e-posta adresi giriniz.";
  }

  if (!formData.subject) {
   next.subject = "Lütfen bir konu seçiniz.";
  }

  if (!formData.message.trim()) {
   next.message = "Lütfen mesajınızı yazınız.";
  }

  const valid = !Object.values(next).some(Boolean);
  return { valid, errors: next };
 };

 // Telefon numarası formatlama
 const formatPhoneNumber = (value) => {
  // Sadece rakamları al
  const digits = value.replace(/\D/g, '');

  // Maksimum 11 haneli olabilir
  const limitedDigits = digits.slice(0, 11);

  // Formatla: 05XX XXX XX XX
  if (limitedDigits.length <= 4) {
   return limitedDigits;
  } else if (limitedDigits.length <= 7) {
   return `${limitedDigits.slice(0, 4)} ${limitedDigits.slice(4)}`;
  } else if (limitedDigits.length <= 9) {
   return `${limitedDigits.slice(0, 4)} ${limitedDigits.slice(4, 7)} ${limitedDigits.slice(7)}`;
  } else {
   return `${limitedDigits.slice(0, 4)} ${limitedDigits.slice(4, 7)} ${limitedDigits.slice(7, 9)} ${limitedDigits.slice(9)}`;
  }
 };

 // Telefon numarası validasyonu
 const validatePhone = (phone) => {
  if (!phone || phone.trim() === '') {
   return ''; // Telefon opsiyonel
  }

  const digits = phone.replace(/\D/g, '');

  if (digits.length === 0) {
   return '';
  }

  if (digits.length !== 11) {
   return 'Telefon numarası 11 haneli olmalıdır! (Örn: 0XXXXXXXXXX)';
  }

  if (!digits.startsWith('0')) {
   return 'Telefon numarası 0 ile başlamalıdır!';
  }

  const operatorCode = digits.slice(1, 3);
  if (!['50', '51', '52', '53', '54', '55', '56', '57', '58', '59'].includes(operatorCode)) {
   return 'Geçerli bir cep telefonu numarası giriniz!';
  }

  return '';
 };

 const handlePhoneChange = (e) => {
  const formatted = formatPhoneNumber(e.target.value);
  setFormData({ ...formData, phone: formatted });

  const errorMsg = validatePhone(formatted);
  setPhoneError(errorMsg);
 };

 const handleSubmit = async (e) => {
  e.preventDefault();
  setError("");
  setPhoneError("");

  const { valid, errors: validationErrors } = validateForm();
  setFieldErrors(validationErrors);
  if (!valid) {
   return;
  }

  const phoneValidationError = validatePhone(formData.phone);
  if (phoneValidationError) {
   setPhoneError(phoneValidationError);
   return;
  }

  setLoading(true);

  try {
   const submitData = {
    ...formData,
    phone: formData.phone.replace(/\D/g, '') || '',
   };
   const response = await axiosInstance.post("/api/contact", submitData);

   if (response.data.success) {
    setSubmitted(true);
    setTimeout(() => {
     setSubmitted(false);
     setFormData({ name: "", email: "", phone: "", subject: "", message: "" });
     setFieldErrors(EMPTY_FIELD_ERRORS);
    }, 3000);
   } else {
    setError(response.data.message || "Bir hata oluştu. Lütfen tekrar deneyin.");
   }
  } catch (err) {
   setError(err.response?.data?.message || "Mesaj gönderilemedi. Lütfen daha sonra tekrar deneyin.");
  } finally {
   setLoading(false);
  }
 };

 if (submitted) {
  return <SuccessMessage />;
 }

 return (
  <form onSubmit={handleSubmit} noValidate className="space-y-6">
   <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
    <div>
     <label htmlFor="contact-name" className="block text-sm font-semibold text-gray-700 mb-2">
      Ad Soyad <span className="text-red-600">*</span>
     </label>
     <input
      id="contact-name"
      type="text"
      value={formData.name || ""}
      onChange={(e) => {
       setFormData({ ...formData, name: e.target.value });
       clearFieldError("name");
      }}
      className={`${inputClassName} ${fieldErrors.name ? fieldInvalidClassName : ""}`}
      placeholder="Adınız ve soyadınız"
      autoComplete="name"
      aria-invalid={Boolean(fieldErrors.name)}
      aria-describedby={fieldErrors.name ? "contact-name-error" : undefined}
     />
     <FieldError id="contact-name-error" message={fieldErrors.name} />
    </div>

    <div>
     <label htmlFor="contact-email" className="block text-sm font-semibold text-gray-700 mb-2">
      E-posta <span className="text-red-600">*</span>
     </label>
     <input
      id="contact-email"
      type="email"
      value={formData.email || ""}
      onChange={(e) => {
       setFormData({ ...formData, email: e.target.value });
       clearFieldError("email");
      }}
      className={`${inputClassName} ${fieldErrors.email ? fieldInvalidClassName : ""}`}
      placeholder="ornek@email.com"
      autoComplete="email"
      aria-invalid={Boolean(fieldErrors.email)}
      aria-describedby={fieldErrors.email ? "contact-email-error" : undefined}
     />
     <FieldError id="contact-email-error" message={fieldErrors.email} />
    </div>
   </div>

   <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
    <div>
     <label htmlFor="contact-phone" className="block text-sm font-semibold text-gray-700 mb-2">
      Telefon
     </label>
     <input
      id="contact-phone"
      type="tel"
      value={formData.phone || ""}
      onChange={handlePhoneChange}
      maxLength={14}
      className={`${inputClassName} ${phoneError ? "border-red-400 focus:border-red-500 focus:ring-red-200" : ""}`}
      placeholder="05XX XXX XX XX"
      autoComplete="tel"
     />
     <FieldError id="contact-phone-error" message={phoneError} />
    </div>

    <div>
     <label className="block text-sm font-semibold text-gray-700 mb-2">
      Konu <span className="text-red-600">*</span>
     </label>
     <Select
      value={formData.subject || undefined}
      onValueChange={(value) => {
       setFormData({ ...formData, subject: value });
       clearFieldError("subject");
      }}
     >
      <SelectTrigger
       className={`${selectTriggerClassName} ${fieldErrors.subject ? fieldInvalidClassName : ""}`}
       aria-invalid={Boolean(fieldErrors.subject)}
       aria-describedby={fieldErrors.subject ? "contact-subject-error" : undefined}
      >
       <SelectValue
        placeholder={<span className="text-gray-400 font-normal">Konu seçiniz</span>}
       />
      </SelectTrigger>
      <SelectContent position="popper" sideOffset={6} className="rounded-xl border-gray-200 shadow-lg min-w-(--radix-select-trigger-width)">
       {SUBJECT_OPTIONS.map(({ value, label }) => (
        <SelectItem
         key={value}
         value={value}
         className="rounded-lg cursor-pointer focus:bg-indigo-50 focus:text-indigo-900"
        >
         {label}
        </SelectItem>
       ))}
      </SelectContent>
     </Select>
     <FieldError id="contact-subject-error" message={fieldErrors.subject} />
    </div>
   </div>

   <div>
    <label htmlFor="contact-message" className="block text-sm font-semibold text-gray-700 mb-2">
     Mesajınız <span className="text-red-600">*</span>
    </label>
    <textarea
     id="contact-message"
     value={formData.message || ""}
     onChange={(e) => {
      setFormData({ ...formData, message: e.target.value });
      clearFieldError("message");
     }}
     rows={5}
     className={`${messageTextareaClassName} ${fieldErrors.message ? fieldInvalidClassName : ""}`}
     placeholder={MESSAGE_PLACEHOLDER}
     aria-invalid={Boolean(fieldErrors.message)}
     aria-describedby={fieldErrors.message ? "contact-message-error" : undefined}
    />
    <FieldError id="contact-message-error" message={fieldErrors.message} />
   </div>

   {error && (
    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm" role="alert">
     {error}
    </div>
   )}

   <button
    type="submit"
    disabled={loading}
    className="w-full flex items-center justify-center gap-2 bg-linear-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 disabled:from-indigo-400 disabled:to-purple-400 disabled:cursor-not-allowed text-white font-bold py-4 rounded-xl transition shadow-md hover:shadow-lg cursor-pointer"
   >
    <HiPaperAirplane className="w-5 h-5 shrink-0" aria-hidden />
    {loading ? "Gönderiliyor..." : "Mesaj Gönder"}
   </button>
  </form>
 );
}
