"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { MdPhone, MdEmail, MdLocationOn, MdAccessTime } from "react-icons/md";
import { FaWhatsapp, FaInstagram } from "react-icons/fa";
import { HiExternalLink, HiX, HiChevronLeft, HiChevronRight } from "react-icons/hi";
import { useEscapeKey } from "@/hooks/useEscapeKey";

const contactValueClass =
 "text-[17px] font-semibold leading-snug text-gray-900 transition-colors hover:text-indigo-600";

const contactActionBase =
 "group/action flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-gray-200 bg-gray-50 text-gray-500 shadow-sm transition-all duration-200";

const contactActionHoverIndigo =
 "hover:border-indigo-300 hover:bg-indigo-600 hover:text-white hover:shadow-md";

const contactActionHoverWhatsApp =
 "hover:border-green-500 hover:bg-green-600 hover:text-white hover:shadow-md hover:shadow-green-500/25";

function ContactInfoBlock({ icon: Icon, title, children, className = "", bodyClassName = "" }) {
 return (
  <div
   className={`flex h-full min-h-40 flex-col rounded-xl border-2 border-gray-200 bg-white p-4 shadow-sm transition-all duration-200 hover:border-indigo-300 hover:shadow-md md:h-40 ${className}`}
  >
   <div className="mb-3 flex items-center gap-2.5 shrink-0">
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
     <Icon size={20} aria-hidden />
    </div>
    <p className="text-base font-semibold text-gray-500">{title}</p>
   </div>
   <div className={`flex min-h-0 flex-1 flex-col justify-start gap-1 ${bodyClassName}`}>{children}</div>
  </div>
 );
}

function WorkHoursGrid({ items }) {
 return (
  <div className="grid w-full grid-cols-3 gap-2">
   {items.map(({ day, hours }) => (
    <div
     key={day}
     className="group/hour flex min-w-0 flex-col items-center justify-center rounded-lg border border-gray-100 bg-linear-to-b from-gray-50 to-white px-2 py-2.5 text-center shadow-sm transition-all duration-200 hover:border-indigo-200 hover:from-indigo-50/60 hover:to-white hover:shadow"
    >
     <span className="text-xs font-semibold text-gray-500 transition-colors group-hover/hour:text-indigo-600">
      {day}
     </span>
     <span className="mt-1 text-[16px] font-bold tabular-nums leading-tight text-gray-900">
      {hours}
     </span>
    </div>
   ))}
  </div>
 );
}

function AddressPanel({ address, mapUrl }) {
 return (
  <div className="group/addr flex w-full items-center gap-3 rounded-lg border border-gray-100 bg-linear-to-b from-gray-50 to-white px-3 py-2.5 shadow-sm transition-all duration-200 hover:border-indigo-200 hover:from-indigo-50/60 hover:to-white hover:shadow">
   <a
    href={mapUrl}
    target="_blank"
    rel="noopener noreferrer"
    className="min-w-0 flex-1 outline-none focus-visible:rounded-md focus-visible:ring-2 focus-visible:ring-indigo-300"
   >
    <p className="text-[16px] font-semibold leading-snug text-gray-900 transition-colors group-hover/addr:text-indigo-800">
     {address}
    </p>
    <p className="mt-1 text-xs font-semibold text-indigo-600/90 transition-colors group-hover/addr:text-indigo-700">
     Haritada görüntüle
    </p>
   </a>
   <ContactActionLink href={mapUrl} label="Haritada aç" className="shrink-0">
    <HiExternalLink size={18} className="transition-transform group-hover/action:scale-110" />
   </ContactActionLink>
  </div>
 );
}

function ContactValueRow({ href, external, children, action, className = "" }) {
 const linkProps = external
  ? { target: "_blank", rel: "noopener noreferrer" }
  : {};

 if (href) {
  return (
   <div className={`flex min-h-9 items-center justify-between gap-2 ${className}`}>
    <a href={href} className={`${contactValueClass} min-w-0 break-all`} {...linkProps}>
     {children}
    </a>
    {action}
   </div>
  );
 }

 return (
  <div className={`flex min-h-9 items-center justify-between gap-2 ${className}`}>
   <span className={`${contactValueClass} min-w-0`}>{children}</span>
   {action}
  </div>
 );
}

function ContactActionLink({ href, label, children, className = "", variant = "indigo" }) {
 const hoverClass = variant === "whatsapp" ? contactActionHoverWhatsApp : contactActionHoverIndigo;

 return (
  <a
   href={href}
   target="_blank"
   rel="noopener noreferrer"
   className={`${contactActionBase} ${hoverClass} ${className}`}
   aria-label={label}
  >
   {children}
  </a>
 );
}

export default function StoreCard({
 title,
 adres,
 telefon,
 telefon2,
 whatsappLink,
 whatsappLink2,
 email,
 instagram,
 mapUrl,
 images,
}) {
 const [lightboxOpen, setLightboxOpen] = useState(false);
 const [lightboxIndex, setLightboxIndex] = useState(0);

 const phoneEntries = [
  telefon && whatsappLink && { number: telefon, whatsapp: whatsappLink },
  telefon2 && whatsappLink2 && { number: telefon2, whatsapp: whatsappLink2 },
 ].filter(Boolean);

 const addressForMaps = encodeURIComponent(adres);
 const mapDirectionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${addressForMaps}`;
 const mapViewUrl = `https://www.google.com/maps/search/?api=1&query=${addressForMaps}`;

 const closeLightbox = () => setLightboxOpen(false);
 useEscapeKey(closeLightbox, { enabled: lightboxOpen });

 const openLightbox = (index) => {
  setLightboxIndex(index);
  setLightboxOpen(true);
 };

 const nextImage = () => {
  setLightboxIndex((prev) => (prev + 1) % images.length);
 };

 const prevImage = () => {
  setLightboxIndex((prev) => (prev - 1 + images.length) % images.length);
 };

 const workHours = [
  { day: "Hafta içi", hours: "09:00 – 19:00" },
  { day: "Cumartesi", hours: "09:00 – 19:00" },
  { day: "Pazar", hours: "12:00 – 17:00" },
 ];

 const instagramHandle = instagram
  ? `@${instagram.replace(/\/$/, "").split("/").filter(Boolean).pop()}`
  : null;

 return (
  <div className="bg-white rounded-2xl shadow-lg ring-1 ring-gray-100 overflow-hidden">
   <div className="bg-linear-to-r from-indigo-600 to-purple-600 px-6 py-5">
    <h3 className="text-2xl font-bold text-white tracking-tight">{title}</h3>
    <p className="text-indigo-100 text-sm mt-1">İletişim ve mağaza bilgileri</p>
   </div>

   <div className="p-6 space-y-5 bg-gray-50">
    <div className="grid grid-cols-1 gap-3 md:grid-cols-6 md:items-stretch">
     {phoneEntries.length > 0 && (
      <ContactInfoBlock icon={MdPhone} title="Telefon" className="md:col-span-2">
       {phoneEntries.map(({ number, whatsapp }) => (
        <ContactValueRow
         key={number}
         href={`tel:${number.replace(/\s/g, "")}`}
         action={
          <ContactActionLink href={whatsapp} label={`WhatsApp — ${number}`} variant="whatsapp">
           <FaWhatsapp size={17} className="transition-transform group-hover/action:scale-110" />
          </ContactActionLink>
         }
        >
         {number}
        </ContactValueRow>
       ))}
      </ContactInfoBlock>
     )}

     <ContactInfoBlock icon={MdEmail} title="E-posta" className="md:col-span-2">
      <ContactValueRow
       href={`mailto:${email}`}
       action={
        <ContactActionLink href={`mailto:${email}`} label="E-posta gönder">
         <MdEmail size={18} className="transition-transform group-hover/action:scale-110" />
        </ContactActionLink>
       }
      >
       {email}
      </ContactValueRow>
     </ContactInfoBlock>

     {instagram && (
      <ContactInfoBlock icon={FaInstagram} title="Sosyal medya" className="md:col-span-2">
       <ContactValueRow
        href={instagram}
        external
        action={
         <ContactActionLink href={instagram} label="Instagram'da aç">
          <HiExternalLink size={18} className="transition-transform group-hover/action:scale-110" />
         </ContactActionLink>
        }
       >
        {instagramHandle}
       </ContactValueRow>
      </ContactInfoBlock>
     )}

     <ContactInfoBlock
      icon={MdAccessTime}
      title="Çalışma saatleri"
      className="md:col-span-3"
      bodyClassName="justify-center"
     >
      <WorkHoursGrid items={workHours} />
     </ContactInfoBlock>

     <ContactInfoBlock
      icon={MdLocationOn}
      title="Adres"
      className="md:col-span-3"
      bodyClassName="justify-center"
     >
      <AddressPanel address={adres} mapUrl={mapViewUrl} />
     </ContactInfoBlock>
    </div>

    <div className="rounded-xl overflow-hidden border border-gray-200 shadow-sm bg-white">
     <div className="relative w-full" style={{ paddingBottom: '56.25%' }}>
      <iframe
       src={mapUrl}
       width="100%"
       height="100%"
       style={{ position: 'absolute', top: 0, left: 0 }}
       allowFullScreen
       loading="lazy"
       referrerPolicy="no-referrer-when-downgrade"
       className="w-full h-full"
      />
     </div>
     <div className="bg-gray-50 px-4 py-3 flex items-center justify-between border-t border-gray-200">
      <Link
       href={mapDirectionsUrl}
       target="_blank"
       rel="noopener noreferrer"
       className="text-indigo-600 hover:text-indigo-700 font-semibold text-sm flex items-center gap-2 transition"
      >
       Yol Tarifi <HiExternalLink size={16} />
      </Link>
      <Link
       href={mapViewUrl}
       target="_blank"
       rel="noopener noreferrer"
       className="text-gray-600 hover:text-gray-700 text-sm flex items-center gap-2 transition"
      >
       Daha büyük haritayı görüntüle <HiExternalLink size={16} />
      </Link>
     </div>
    </div>

    {images && images.length > 0 && (
     <div className="grid grid-cols-2 gap-3">
      {images.map((img, idx) => (
       <div
        key={idx}
        className="relative aspect-video rounded-lg overflow-hidden cursor-pointer group"
        onClick={() => openLightbox(idx)}
       >
        <Image
         src={img.url}
         alt={img.alt || `${title} - Görsel ${idx + 1}`}
         fill
         className="object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300" />
       </div>
      ))}
     </div>
    )}
   </div>

   {lightboxOpen && images && images.length > 0 && (
    <div className="fixed inset-0 bg-black/90 z-100 flex items-center justify-center p-4">
     <button
      onClick={closeLightbox}
      className="absolute top-4 right-4 text-white hover:text-gray-300 transition z-10 cursor-pointer"
      aria-label="Kapat"
     >
      <HiX size={32} />
     </button>

     {images.length > 1 && (
      <>
       <button
        onClick={prevImage}
        className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/30 text-white p-3 rounded-full transition z-10 cursor-pointer"
        aria-label="Önceki"
       >
        <HiChevronLeft size={28} />
       </button>
       <button
        onClick={nextImage}
        className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/30 text-white p-3 rounded-full transition z-10 cursor-pointer"
        aria-label="Sonraki"
       >
        <HiChevronRight size={28} />
       </button>
      </>
     )}

     <div className="relative max-w-7xl max-h-[90vh] w-full h-full flex items-center justify-center">
      <Image
       src={images[lightboxIndex].url}
       alt={images[lightboxIndex].alt || `${title} - Görsel ${lightboxIndex + 1}`}
       width={1200}
       height={800}
       className="max-w-full max-h-full object-contain"
       priority
      />
      {images.length > 1 && (
       <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/50 text-white px-4 py-2 rounded-full text-sm">
        {lightboxIndex + 1} / {images.length}
       </div>
      )}
     </div>
    </div>
   )}
  </div>
 );
}