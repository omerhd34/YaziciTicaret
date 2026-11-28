import SupportHeader from "@/app/components/support/SupportHeader";
import ContactForm from "@/app/components/support/ContactForm";
import StoreCard from "@/app/components/support/StoreCard";

const magaza = {
 title: "Mağaza - Profilo",
 adres: "Kemalpaşa mahallesi, Atatürk bulvarı, no:54/E, İnegöl/Bursa",
 telefon: "0544 796 77 70",
 telefon2: "0501 349 69 91",
 whatsappLink: "https://wa.me/905447967770",
 whatsappLink2: "https://wa.me/905013496991",
 email: "info@yazici.gen.tr",
 instagram: "https://www.instagram.com/yaziciticaret/",
 mapUrl: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d763.2495888466105!2d29.50960293840372!3d40.075448782807726!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x14cbcbe261a787e9%3A0xeaaf69fe9fc53432!2zS2VtYWxwYcWfYSwgQXRhdMO8cmsgQmx2LiBObzo1NCBEOkUsIDE2NDAwIMSwbmVnw7ZsL0J1cnNh!5e0!3m2!1str!2str!4v1760307949632!5m2!1str!2str",
 images: [
  { url: "/prof2_ibo.jpg", alt: "Mağaza Görsel 1" },
  { url: "/prof1_ibo.png", alt: "Mağaza Görsel 2" }
 ]
};

export default function DestekPage() {
 return (
  <div className="min-h-screen bg-gray-50 py-12">
   <div className="container mx-auto px-4">
    <SupportHeader />

    <div className="grid grid-cols-1 gap-8 mb-8">
     <StoreCard {...magaza} />
    </div>

    <div className="bg-white rounded-xl shadow-md p-8 mb-8">
     <h2 className="text-2xl font-bold text-gray-900 mb-6">Bize Ulaşın</h2>
     <ContactForm />
    </div>
   </div>
  </div>
 );
}
