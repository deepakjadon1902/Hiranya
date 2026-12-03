import type { CountryCode, Language } from './data'
import { addressRules, type AddressKey } from './addresses'

function copy(translations: readonly [string, string, string, string, string]) {
  const [English, Français, Deutsch, العربية, हिन्दी] = translations
  return { English, Français, Deutsch, العربية, हिन्दी }
}

const messages = {
  demo: copy(['Demo checkout', 'Commande de démonstration', 'Demo-Kasse', 'إتمام طلب تجريبي', 'डेमो चेकआउट']),
  title: copy(['International checkout', 'Commande internationale', 'Internationaler Checkout', 'إتمام الطلب الدولي', 'अंतरराष्ट्रीय चेकआउट']),
  intro: copy(['Use example details to preview delivery, duties and payment.', 'Utilisez les données fictives pour estimer la livraison, les droits et le paiement.', 'Nutzen Sie Beispieldaten für die Vorschau von Versand, Abgaben und Zahlung.', 'استخدم البيانات التجريبية لمعاينة الشحن والرسوم والدفع.', 'डिलीवरी, शुल्क और भुगतान का पूर्वावलोकन करने के लिए नमूना विवरण इस्तेमाल करें।']),
  home: copy(['Home', 'Accueil', 'Startseite', 'الرئيسية', 'मुखपृष्ठ']),
  breadcrumb: copy(['Breadcrumb', 'Fil d’Ariane', 'Brotkrumennavigation', 'مسار التنقل', 'नेविगेशन पथ']),
  bag: copy(['Bag', 'Panier', 'Warenkorb', 'الحقيبة', 'बैग']),
  checkout: copy(['Checkout', 'Commande', 'Kasse', 'إتمام الطلب', 'चेकआउट']),
  contact: copy(['Contact', 'Contact', 'Kontakt', 'التواصل', 'संपर्क']),
  addressStep: copy(['Address', 'Adresse', 'Adresse', 'العنوان', 'पता']),
  delivery: copy(['Delivery', 'Livraison', 'Versand', 'التوصيل', 'डिलीवरी']),
  review: copy(['Review', 'Vérification', 'Übersicht', 'المراجعة', 'समीक्षा']),
  payment: copy(['Payment preview', 'Aperçu du paiement', 'Zahlungsvorschau', 'معاينة الدفع', 'भुगतान पूर्वावलोकन']),
  contactTitle: copy(['Contact information', 'Coordonnées', 'Kontaktdaten', 'معلومات التواصل', 'संपर्क जानकारी']),
  addressTitle: copy(['International shipping address', 'Adresse de livraison internationale', 'Internationale Lieferadresse', 'عنوان الشحن الدولي', 'अंतरराष्ट्रीय डिलीवरी का पता']),
  deliveryTitle: copy(['Delivery method', 'Mode de livraison', 'Versandart', 'طريقة التوصيل', 'डिलीवरी का तरीका']),
  reviewTitle: copy(['Review your selection', 'Vérifiez votre sélection', 'Auswahl prüfen', 'راجع اختياراتك', 'अपने चयन की समीक्षा करें']),
  example: copy(['Use example details', 'Utiliser les données fictives', 'Beispieldaten verwenden', 'استخدام بيانات تجريبية', 'नमूना विवरण इस्तेमाल करें']),
  name: copy(['Full name', 'Nom complet', 'Vollständiger Name', 'الاسم الكامل', 'पूरा नाम']),
  email: copy(['Email address', 'Adresse e-mail', 'E-Mail-Adresse', 'البريد الإلكتروني', 'ईमेल पता']),
  phone: copy(['Phone number', 'Numéro de téléphone', 'Telefonnummer', 'رقم الهاتف', 'फ़ोन नंबर']),
  phoneHint: copy(['Include the international calling code, for example +44 7700 900123.', 'Indiquez l’indicatif international, par exemple +44 7700 900123.', 'Geben Sie die internationale Vorwahl an, z. B. +44 7700 900123.', 'أدخل رمز الاتصال الدولي، مثل ‎+44 7700 900123.', 'अंतरराष्ट्रीय डायलिंग कोड शामिल करें, जैसे +44 7700 900123।']),
  phoneError: copy(['Enter an international phone number starting with + and the calling code.', 'Indiquez un numéro international commençant par + et l’indicatif.', 'Geben Sie eine internationale Nummer mit + und Ländervorwahl ein.', 'أدخل رقم هاتف دوليًا يبدأ بعلامة + ورمز الاتصال.', '+ और डायलिंग कोड से शुरू होने वाला अंतरराष्ट्रीय फ़ोन नंबर दर्ज करें।']),
  emailError: copy(['Enter a valid email address.', 'Saisissez une adresse e-mail valide.', 'Geben Sie eine gültige E-Mail-Adresse ein.', 'أدخل بريدًا إلكترونيًا صالحًا.', 'मान्य ईमेल पता दर्ज करें।']),
  country: copy(['Country or region', 'Pays ou région', 'Land oder Region', 'الدولة أو المنطقة', 'देश या क्षेत्र']),
  address: copy(['Street address', 'Rue et numéro', 'Straße und Hausnummer', 'الشارع ورقم المبنى', 'सड़क का पता']),
  address2: copy(['Apartment, suite or unit (optional)', 'Appartement, étage ou unité (facultatif)', 'Wohnung, Etage oder Zusatz (optional)', 'الشقة أو الطابق (اختياري)', 'फ़्लैट, मंज़िल या यूनिट (वैकल्पिक)']),
  city: copy(['City or locality', 'Ville ou localité', 'Stadt oder Ort', 'المدينة أو البلدة', 'शहर या कस्बा']),
  district: copy(['District or locality', 'Quartier ou localité', 'Bezirk oder Ort', 'الحي أو المنطقة', 'ज़िला या इलाका']),
  state: copy(['State', 'État', 'Bundesstaat', 'الولاية', 'राज्य']),
  province: copy(['Province or territory', 'Province ou territoire', 'Provinz oder Territorium', 'المقاطعة أو الإقليم', 'प्रांत या क्षेत्र']),
  emirate: copy(['Emirate', 'Émirat', 'Emirat', 'الإمارة', 'अमीरात']),
  prefecture: copy(['Prefecture', 'Préfecture', 'Präfektur', 'المحافظة', 'प्रीफ़ेक्चर']),
  postal: copy(['Postal code', 'Code postal', 'Postleitzahl', 'الرمز البريدي', 'डाक कोड']),
  postcode: copy(['Postcode', 'Code postal', 'Postleitzahl', 'الرمز البريدي', 'पोस्टकोड']),
  pin: copy(['PIN code', 'Code PIN postal', 'PIN-Code', 'رمز PIN البريدي', 'पिन कोड']),
  zip: copy(['ZIP code', 'Code ZIP', 'ZIP-Code', 'رمز ZIP البريدي', 'ज़िप कोड']),
  required: copy(['Complete this field.', 'Renseignez ce champ.', 'Füllen Sie dieses Feld aus.', 'املأ هذا الحقل.', 'यह फ़ील्ड भरें।']),
  nameError: copy(['Enter a name.', 'Indiquez votre nom.', 'Geben Sie Ihren Namen ein.', 'أدخل الاسم.', 'अपना नाम दर्ज करें।']),
  postalHint: copy(['Example format', 'Exemple de format', 'Beispielformat', 'مثال على الصيغة', 'नमूना प्रारूप']),
  postalInvalid: copy(['Check the postal code format.', 'Vérifiez le format du code postal.', 'Prüfen Sie das Format der Postleitzahl.', 'تحقق من صيغة الرمز البريدي.', 'डाक कोड का प्रारूप जाँचें।']),
  saved: copy(['Saved address', 'Adresse enregistrée', 'Gespeicherte Adresse', 'عنوان محفوظ', 'सहेजा गया पता']),
  different: copy(['Enter a different address', 'Saisir une autre adresse', 'Andere Adresse eingeben', 'إدخال عنوان مختلف', 'दूसरा पता दर्ज करें']),
  standard: copy(['Standard delivery', 'Livraison standard', 'Standardversand', 'التوصيل العادي', 'मानक डिलीवरी']),
  priority: copy(['Priority delivery', 'Livraison express', 'Expressversand', 'التوصيل السريع', 'प्राथमिकता डिलीवरी']),
  days: copy(['business days after dispatch', 'jours ouvrés après expédition', 'Werktage nach Versand', 'أيام عمل بعد الشحن', 'कार्यदिवस, भेजने के बाद']),
  editContact: copy(['Edit contact', 'Modifier les coordonnées', 'Kontaktdaten ändern', 'تعديل بيانات التواصل', 'संपर्क बदलें']),
  editAddress: copy(['Edit address', 'Modifier l’adresse', 'Adresse ändern', 'تعديل العنوان', 'पता बदलें']),
  editDelivery: copy(['Edit delivery', 'Modifier la livraison', 'Versandart ändern', 'تعديل التوصيل', 'डिलीवरी बदलें']),
  simulatedCard: copy(['Simulated card payment', 'Paiement par carte simulé', 'Simulierte Kartenzahlung', 'دفع تجريبي بالبطاقة', 'सिमुलेटेड कार्ड भुगतान']),
  paymentNote: copy(['Complete the demonstration using the example card. Payment details are disabled and no funds are collected.', 'Terminez la démonstration avec la carte fictive. Aucune donnée bancaire et aucun paiement ne sont collectés.', 'Schließen Sie die Demo mit der Beispielkarte ab. Es werden keine Kartendaten erfasst oder Zahlungen eingezogen.', 'أكمل التجربة بالبطاقة النموذجية. لا تُجمع بيانات بطاقة ولا تُخصم أي مبالغ.', 'नमूना कार्ड से डेमो पूरा करें। कार्ड की जानकारी या पैसे नहीं लिए जाते।']),
  demoCard: copy(['Demo card', 'Carte fictive', 'Beispielkarte', 'بطاقة تجريبية', 'डेमो कार्ड']),
  back: copy(['Back', 'Retour', 'Zurück', 'رجوع', 'वापस']),
  next: copy(['Continue', 'Continuer', 'Weiter', 'متابعة', 'जारी रखें']),
  place: copy(['Place demo order', 'Passer la commande fictive', 'Demo-Bestellung aufgeben', 'إرسال الطلب التجريبي', 'डेमो ऑर्डर दें']),
  estimate: copy(['Order estimate', 'Estimation de la commande', 'Kostenschätzung', 'التكلفة التقديرية', 'ऑर्डर का अनुमान']),
  simulatedPrices: copy(['Demo prices for {country}.', 'Prix fictifs pour {country}.', 'Demopreise für {country}.', 'أسعار تجريبية لوجهة {country}.', '{country} के लिए डेमो कीमतें।']),
  editBag: copy(['Edit bag', 'Modifier le panier', 'Warenkorb bearbeiten', 'تعديل الحقيبة', 'बैग बदलें']),
  reviewBag: copy(['Check the availability of the items in your bag.', 'Vérifiez la disponibilité des articles dans votre panier.', 'Prüfen Sie die Verfügbarkeit der Artikel im Warenkorb.', 'تحقق من توفر القطع في حقيبتك.', 'बैग में मौजूद वस्तुओं की उपलब्धता जाँचें।']),
  retry: copy(['The demo order could not be saved. Try again.', 'La commande fictive n’a pas pu être enregistrée. Réessayez.', 'Die Demo-Bestellung konnte nicht gespeichert werden. Versuchen Sie es erneut.', 'تعذر حفظ الطلب التجريبي. حاول مرة أخرى.', 'डेमो ऑर्डर सहेजा नहीं जा सका। फिर कोशिश करें।']),
  quoteChanged: copy(['The estimate changed. Review the updated total and try again.', 'L’estimation a changé. Vérifiez le nouveau total et réessayez.', 'Die Schätzung hat sich geändert. Prüfen Sie die neue Summe und versuchen Sie es erneut.', 'تغيّر التقدير. راجع الإجمالي المحدّث وحاول مرة أخرى.', 'अनुमान बदल गया है। नया कुल देखकर फिर कोशिश करें।']),
  offer: copy(['Offer code', 'Code promotionnel', 'Aktionscode', 'رمز العرض', 'ऑफ़र कोड']),
  apply: copy(['Apply', 'Appliquer', 'Anwenden', 'تطبيق', 'लागू करें']),
  applied: copy(['applied', 'appliqué', 'angewendet', 'تم التطبيق', 'लागू है']),
  attention: copy(['needs attention', 'à vérifier', 'bitte prüfen', 'يتطلب المراجعة', 'जाँचें']),
  remove: copy(['Remove offer', 'Retirer l’offre', 'Aktion entfernen', 'إزالة العرض', 'ऑफ़र हटाएँ']),
  offerError: copy(['This offer code is unavailable.', 'Ce code ne peut pas être utilisé pour cette commande.', 'Dieser Code ist für diese Bestellung nicht verfügbar.', 'لا يمكن استخدام هذا الرمز لهذا الطلب.', 'यह कोड इस ऑर्डर के लिए उपलब्ध नहीं है।']),
  subtotal: copy(['Subtotal', 'Sous-total', 'Zwischensumme', 'المجموع الفرعي', 'उप-योग']),
  discount: copy(['Offer discount', 'Remise', 'Rabatt', 'خصم العرض', 'ऑफ़र छूट']),
  duties: copy(['Estimated duties', 'Droits de douane estimés', 'Geschätzte Zölle', 'الرسوم الجمركية التقديرية', 'अनुमानित आयात शुल्क']),
  tax: copy(['Estimated taxes', 'Taxes estimées', 'Geschätzte Steuern', 'الضرائب التقديرية', 'अनुमानित कर']),
  total: copy(['Estimated total', 'Total estimé', 'Geschätzte Gesamtsumme', 'الإجمالي التقديري', 'अनुमानित कुल']),
  emptyBag: copy(['Your bag is empty', 'Votre panier est vide', 'Ihr Warenkorb ist leer', 'حقيبتك فارغة', 'आपका बैग खाली है']),
  viewBag: copy(['View bag', 'Voir le panier', 'Warenkorb ansehen', 'عرض الحقيبة', 'बैग देखें']),
  startCheckout: copy(['Add a piece to your bag to start checkout.', 'Ajoutez un bijou au panier pour commencer.', 'Legen Sie ein Schmuckstück in den Warenkorb.', 'أضف قطعة إلى الحقيبة لبدء الطلب.', 'चेकआउट शुरू करने के लिए बैग में कोई आभूषण जोड़ें।']),
  complete: copy(['Demo order complete', 'Commande fictive terminée', 'Demo-Bestellung abgeschlossen', 'اكتمل الطلب التجريبي', 'डेमो ऑर्डर पूरा हुआ']),
  thankYou: copy(['Thank you for visiting the Maison.', 'Merci de votre visite à la Maison.', 'Vielen Dank für Ihren Besuch in der Maison.', 'شكرًا لزيارتك دارنا.', 'हमारे आभूषण घर में आने के लिए धन्यवाद।']),
  recorded: copy(['Your simulated order has been recorded in this browser.', 'Votre commande fictive a été enregistrée dans ce navigateur.', 'Ihre Demo-Bestellung wurde in diesem Browser gespeichert.', 'تم حفظ طلبك التجريبي في هذا المتصفح.', 'आपका डेमो ऑर्डर इस ब्राउज़र में सहेजा गया है।']),
  reference: copy(['Order reference', 'Référence de commande', 'Bestellnummer', 'رقم الطلب', 'ऑर्डर नंबर']),
  selection: copy(['Pieces', 'Pièces', 'Schmuckstücke', 'عدد القطع', 'आभूषणों की संख्या']),
  deliveryPreview: copy(['Delivery preview', 'Aperçu de la livraison', 'Versandvorschau', 'معاينة التوصيل', 'डिलीवरी पूर्वावलोकन']),
  status: copy(['Order status', 'État de la commande', 'Bestellstatus', 'حالة الطلب', 'ऑर्डर की स्थिति']),
  tracking: copy(['Demo tracking', 'Suivi fictif', 'Demo-Sendungsverfolgung', 'تتبع تجريبي', 'डेमो ट्रैकिंग']),
  viewOrders: copy(['View demo orders', 'Voir les commandes fictives', 'Demo-Bestellungen ansehen', 'عرض الطلبات التجريبية', 'डेमो ऑर्डर देखें']),
  collections: copy(['Explore collections', 'Découvrir les collections', 'Kollektionen entdecken', 'استكشاف المجموعات', 'कलेक्शन देखें']),
  missing: copy(['Demo order not found', 'Commande fictive introuvable', 'Demo-Bestellung nicht gefunden', 'الطلب التجريبي غير موجود', 'डेमो ऑर्डर नहीं मिला']),
  missingNote: copy(['Orders appear in the browser where they were placed.', 'Les commandes sont visibles dans le navigateur utilisé pour les passer.', 'Bestellungen erscheinen in dem Browser, in dem sie aufgegeben wurden.', 'تظهر الطلبات في المتصفح الذي أُرسلت منه.', 'ऑर्डर उसी ब्राउज़र में दिखते हैं जहाँ वे दिए गए थे।']),
  new: copy(['New', 'Nouvelle', 'Neu', 'جديد', 'नया']),
  processing: copy(['Processing', 'En préparation', 'In Bearbeitung', 'قيد التجهيز', 'तैयारी में']),
  shipped: copy(['Shipped', 'Expédiée', 'Versandt', 'تم الشحن', 'भेज दिया गया']),
  delivered: copy(['Delivered', 'Livrée', 'Zugestellt', 'تم التوصيل', 'डिलीवर हुआ']),
  cancelled: copy(['Cancelled', 'Annulée', 'Storniert', 'أُلغي', 'रद्द हुआ']),
  refunded: copy(['Refunded', 'Remboursée', 'Erstattet', 'تم رد المبلغ', 'रिफ़ंड हुआ']),
}

export type CheckoutMessage = keyof typeof messages
export type CheckoutTranslator = (key: CheckoutMessage) => string
export const checkoutText = (language: Language): CheckoutTranslator => key => messages[key][language]

export const addressAutocomplete: Record<AddressKey, string> = {
  address: 'address-line1', address2: 'address-line2', city: 'address-level2', region: 'address-level1', postal: 'postal-code',
}

type AddressField = { name: AddressKey; label: CheckoutMessage; hint?: string; numeric?: boolean }
export function addressFields(country: CountryCode) {
  const { region, postal, city } = addressRules[country]
  const fields: AddressField[] = [
    { name: 'address', label: 'address' },
    { name: 'address2', label: 'address2' },
    { name: 'city', label: city ?? 'city' },
  ]
  if (region) fields.push({ name: 'region', label: region })
  if (postal) fields.push({ name: 'postal', label: postal.label, hint: postal.example, numeric: postal.numeric })
  return fields
}
