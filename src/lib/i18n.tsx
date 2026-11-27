import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Lang = "en" | "ar";

type Dict = Record<string, { en: string; ar: string }>;

const dict: Dict = {
  "nav.home": { en: "Home", ar: "الرئيسية" },
  "nav.shop": { en: "Shop", ar: "المتجر" },
  "nav.about": { en: "Made By", ar: "من نحن" },
  "nav.faq": { en: "FAQ", ar: "الأسئلة" },
  "nav.account": { en: "Account", ar: "حسابي" },
  "nav.cart": { en: "Cart", ar: "السلة" },
  "nav.wishlist": { en: "Wishlist", ar: "المفضلة" },
  "nav.signin": { en: "Sign in", ar: "دخول" },
  "nav.signout": { en: "Sign out", ar: "خروج" },
  "nav.admin": { en: "Admin", ar: "الإدارة" },
  "nav.employee": { en: "Deliveries", ar: "التوصيل" },

  "hero.eyebrow": { en: "Chero — Premium Footwear", ar: "شيرو — أحذية فاخرة" },
  "hero.title": { en: "Walk above the clouds.", ar: "امشِ فوق الغيوم." },
  "hero.sub": { en: "Cinematic silhouettes, gold-lit craftsmanship,\u00A0\ndelivered from Sohag with care.", ar: "تصاميم سينمائية بلمسات ذهبية، تُصنع في سوهاج بعناية." },
  "hero.cta": { en: "Shop the collection", ar: "تسوق المجموعة" },
  "hero.cta2": { en: "Our story", ar: "قصتنا" },

  "shop.title": { en: "The Collection", ar: "المجموعة" },
  "shop.sub": { en: "Forty pairs. Zero compromise.", ar: "أربعون زوجًا. بلا تنازلات." },
  "shop.filter.all": { en: "All", ar: "الكل" },
  "shop.filter.limited": { en: "Limited", ar: "محدود" },
  "shop.empty": { en: "No products.", ar: "لا يوجد منتجات." },

  "product.size": { en: "Size", ar: "المقاس" },
  "product.color": { en: "Color", ar: "اللون" },
  "product.add": { en: "Add to cart", ar: "أضف إلى السلة" },
  "product.wishlist": { en: "Save with AI", ar: "احفظ بالذكاء" },
  "product.sold_out": { en: "Sold out", ar: "نفدت الكمية" },
  "product.select_size": { en: "Select a size", ar: "اختر المقاس" },
  "product.reviews": { en: "Reviews", ar: "التقييمات" },

  "cart.title": { en: "Your bag", ar: "سلتك" },
  "cart.empty": { en: "Your bag is empty.", ar: "سلتك فارغة." },
  "cart.subtotal": { en: "Subtotal", ar: "المجموع" },
  "cart.checkout": { en: "Checkout", ar: "إتمام الشراء" },
  "cart.remove": { en: "Remove", ar: "حذف" },
  "cart.continue": { en: "Continue shopping", ar: "متابعة التسوق" },

  "checkout.title": { en: "Cash on delivery", ar: "الدفع عند الاستلام" },
  "checkout.name": { en: "Full name", ar: "الاسم الكامل" },
  "checkout.phone": { en: "Phone", ar: "الهاتف" },
  "checkout.email": { en: "Email", ar: "البريد" },
  "checkout.street": { en: "Street & building", ar: "الشارع والعنوان" },
  "checkout.flat": { en: "Flat / apartment no.", ar: "رقم الشقة" },
  "checkout.city": { en: "City", ar: "المدينة" },
  "checkout.gov": { en: "Governorate", ar: "المحافظة" },
  "checkout.detect": { en: "Detect my location", ar: "حدد موقعي" },
  "checkout.sohag_only": { en: "COD delivery is currently exclusive to Sohag.", ar: "الدفع عند الاستلام متاح في سوهاج فقط." },
  "checkout.sohag_ok": { en: "You're in Sohag — free COD delivery.", ar: "أنت في سوهاج — توصيل مجاني عند الاستلام." },
  "checkout.place": { en: "Place order", ar: "تأكيد الطلب" },
  "checkout.promo": { en: "Promo code", ar: "كود الخصم" },
  "checkout.apply": { en: "Apply", ar: "تطبيق" },

  "order.thankyou": { en: "Thank you — order confirmed.", ar: "شكرًا — تم تأكيد طلبك." },
  "order.number": { en: "Order", ar: "الطلب" },

  "auth.title": { en: "Sign in to Chero", ar: "الدخول إلى شيرو" },
  "auth.google": { en: "Continue with Google", ar: "المتابعة بواسطة Google" },
  "auth.or": { en: "or", ar: "أو" },
  "auth.password": { en: "Password", ar: "كلمة المرور" },
  "auth.signup": { en: "Create account", ar: "إنشاء حساب" },
  "auth.have": { en: "Have an account? Sign in", ar: "لديك حساب؟ سجل الدخول" },
  "auth.no": { en: "New here? Create an account", ar: "جديد؟ أنشئ حسابًا" },
  "auth.forgot": { en: "Forgot password?", ar: "نسيت كلمة المرور؟" },
  "auth.reset.title": { en: "Reset your password", ar: "إعادة تعيين كلمة المرور" },
  "auth.reset.send": { en: "Send reset link", ar: "إرسال رابط الاستعادة" },
  "auth.reset.sent": {
    en: "If an account exists for this email, a reset link has been sent.",
    ar: "إذا كان هناك حساب بهذا البريد، فقد تم إرسال رابط الاستعادة.",
  },
  "auth.reset.back": { en: "Back to sign in", ar: "العودة لتسجيل الدخول" },
  "auth.reset.new": { en: "New password", ar: "كلمة المرور الجديدة" },
  "auth.reset.confirm": { en: "Confirm new password", ar: "تأكيد كلمة المرور" },
  "auth.reset.save": { en: "Update password", ar: "تحديث كلمة المرور" },
  "auth.reset.mismatch": { en: "Passwords do not match.", ar: "كلمتا المرور غير متطابقتين." },
  "auth.reset.short": { en: "Password must be at least 6 characters.", ar: "كلمة المرور 6 أحرف على الأقل." },
  "auth.reset.invalid": {
    en: "This reset link is invalid or has expired. Request a new one.",
    ar: "رابط الاستعادة غير صالح أو منتهي. اطلب رابطًا جديدًا.",
  },
  "auth.reset.done": { en: "Password updated. You're signed in.", ar: "تم تحديث كلمة المرور." },

  "shop.search": { en: "Search sneakers or category…", ar: "ابحث عن حذاء أو فئة…" },
  "product.size_guide": { en: "Size guide", ar: "دليل المقاسات" },
  "size.title": { en: "EU size guide", ar: "دليل المقاسات الأوروبية" },
  "size.sub": { en: "Chero ships in EU (Egyptian) sizing only. Measure your foot heel-to-toe and match the length below.", ar: "شيرو يستخدم المقاسات الأوروبية (المصرية) فقط. قِس طول قدمك من الكعب للأصابع وطابقه بالجدول." },
  "size.eu": { en: "EU / Egyptian", ar: "أوروبي / مصري" },
  "size.foot": { en: "Foot length", ar: "طول القدم" },
  "size.tip": { en: "Between two sizes? Go up one — Chero silhouettes run slightly snug across the midfoot.", ar: "بين مقاسين؟ اختر الأكبر — تصاميم شيرو ضيقة قليلًا في منتصف القدم." },
  "ship.title": { en: "Delivery & returns", ar: "التوصيل والاسترجاع" },
  "ship.cod": { en: "Free cash on delivery inside Sohag — pay the courier at your door.", ar: "توصيل مجاني مع الدفع عند الاستلام داخل سوهاج — تدفع للمندوب عند بابك." },
  "ship.time": { en: "Sohag: delivered in 1–3 business days.", ar: "سوهاج: التوصيل خلال 1–3 أيام عمل." },
  "ship.outside": { en: "Other governorates: 3–6 business days, EGP 70 prepaid shipping.", ar: "باقي المحافظات: 3–6 أيام عمل، شحن 70 جنيهًا مدفوع مقدمًا." },
  "ship.returns": { en: "Free returns or exchanges within 14 days, unworn and in original box.", ar: "استرجاع أو استبدال مجاني خلال 14 يومًا، غير مستخدم وبعلبته الأصلية." },
  "product.reviews_demo": { en: "Sample reviews shown for this demo storefront.", ar: "تقييمات توضيحية لهذا المتجر التجريبي." },
  "footer.tag": { en: "Cinematic footwear from Sohag, Egypt.", ar: "أحذية سينمائية من سوهاج، مصر." },
  "footer.rights": { en: "All rights reserved.", ar: "جميع الحقوق محفوظة." },
  "footer.terms": { en: "Terms & Conditions", ar: "الشروط والأحكام" },
  "footer.privacy": { en: "Privacy Policy", ar: "سياسة الخصوصية" },
  "footer.credit": {
    en: "Chero is a demo project by Sheon Web Development Studios (SWDS), founded by Yohana Nashat Gad — built to showcase web development work. Not a real store.",
    ar: "شيرو مشروع تجريبي من استوديوهات شيون لتطوير الويب (SWDS)، التي أسسها يوهانا نشأت جاد — بُني لعرض أعمال تطوير الويب، وليس متجرًا حقيقيًا.",
  },

  "wishlist.title": { en: "Wishlist", ar: "المفضلة" },
  "wishlist.empty": { en: "Nothing saved yet.", ar: "لا توجد عناصر محفوظة بعد." },
  "orders.title": { en: "My orders", ar: "طلباتي" },
  "orders.empty": { en: "No orders yet.", ar: "لا توجد طلبات بعد." },

  "faq.title": { en: "Frequently asked", ar: "الأسئلة الشائعة" },
  "about.title": { en: "Made by hand.", ar: "صُنع باليد." },
  "about.body": { en: "Chero is a small studio out of Sohag pursuing one thing: sneakers that feel cinematic. Every pair is finished by hand, packed by us, and delivered COD across the city.", ar: "شيرو استوديو صغير من سوهاج يسعى لشيء واحد: أحذية بإحساس سينمائي. كل زوج يُنجز يدويًا ويُغلَّف بأيدينا ويُوصَّل نقدًا داخل المدينة." },
  "about.portfolio": { en: "View My Portfolio", ar: "عرض ملف أعمالي" },
};

type Ctx = { lang: Lang; setLang: (l: Lang) => void; t: (k: string) => string; dir: "ltr" | "rtl" };
const I18nCtx = createContext<Ctx | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const saved = (window.localStorage.getItem("chero_lang") as Lang | null) ?? "en";
    setLangState(saved);
  }, []);

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);

  const setLang = (l: Lang) => {
    setLangState(l);
    if (typeof window !== "undefined") window.localStorage.setItem("chero_lang", l);
  };

  const t = (k: string) => dict[k]?.[lang] ?? k;
  return <I18nCtx.Provider value={{ lang, setLang, t, dir: lang === "ar" ? "rtl" : "ltr" }}>{children}</I18nCtx.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nCtx);
  if (!ctx) throw new Error("useI18n outside provider");
  return ctx;
}
