import React, { createContext, useState, useContext } from 'react';

const LanguageContext = createContext();

export const useLanguage = () => useContext(LanguageContext);

export const LanguageProvider = ({ children }) => {
    const [language, setLanguage] = useState('en');

    const translations = {
        en: {
            welcome: "Welcome to Agripulse",
            next: "Next",
            chooseLanguage: "Choose your preferred language",
            login: "Login",
            name: "Name",
            phone: "Phone Number",
            otp: "Enter OTP",
            verify: "Verify",
            resend: "Resend OTP",
            success: "Login Successful",
            changeNumber: "Change Number",

            // Password Setup
            setupPassword: "Setup Password",
            secureAccount: "Secure your account for",
            enterPassword: "Enter Strong Password",
            submit: "Submit",
            saving: "Saving...",
            redirecting: "Redirecting to home page...",
            registrationSuccess: "Registration Successful!",

            // Dashboard - Layout
            dashboard: "Dashboard",
            settings: "Settings",
            notifications: "Notifications",
            logout: "Logout",

            // Dashboard - Weather
            today: "Today",
            tomorrow: "Tomorrow",
            dayAfter: "Day After",
            loadingWeather: "Loading Weather...",
            weatherError: "Weather unavailable",

            // Dashboard - Modules
            yourCrop: "Your Crop",
            aiAdvisory: "AI Crop Advisory",
            pestDetection: "Pest Detection",
            marketTracking: "Market Tracking",
            loanDetails: "Loan Details",
            sellCrops: "Sell Crops",

            // Sign In
            alreadyRegistered: "You are already registered.",
            kindlySignIn: "Kindly Sign In",
            enterPassword: "Enter Password",
            welcomeBack: "Welcome Back",
            signIn: "Sign In",
            invalidCredentials: "Invalid Credentials or User not found",
        },
        ta: {
            welcome: "அக்ரிபல்ஸ் உங்களை வரவேற்கிறது",
            next: "அடுத்து",
            chooseLanguage: "உங்கள் மொழியைத் தேர்ந்தெடுக்கவும்",
            login: "உள்நுழைய",
            name: "பெயர்",
            phone: "தொலைபேசி எண்",
            otp: "OTP ஐ உள்ளிடவும்",
            verify: "சரிபார்",
            resend: "மீண்டும் அனுப்பு",
            success: "வெற்றிகரமாக உள்நுழைந்தது",
            changeNumber: "எண்ணை மாற்றவும்",

            setupPassword: "கடவுச்சொல்லை அமைக்கவும்",
            secureAccount: "உங்கள் கணக்கை பாதுகாக்கவும்",
            enterPassword: "வலுவான கடவுச்சொல்லை உள்ளிடவும்",
            submit: "சமர்ப்பிக்கவும்",
            saving: "சேமிக்கிறது...",
            redirecting: "முகப்புப் பக்கத்திற்குச் செல்கிறது...",
            registrationSuccess: "பதிவு வெற்றிகரமாக முடிந்தது!",

            dashboard: "முகப்பு",
            settings: "அமைப்புகள்",
            notifications: "அறிவிப்புகள்",
            logout: "வெளியேறு",

            today: "இன்று",
            tomorrow: "நாளை",
            dayAfter: "நாளை மறுநாள்",
            loadingWeather: "வானிலை ஏற்றுகிறது...",
            weatherError: "வானிலை கிடைக்கவில்லை",

            yourCrop: "உங்கள் பயிர்",
            aiAdvisory: "AI பயிர் ஆலோசனை",
            pestDetection: "பூச்சி கண்டறிதல்",
            marketTracking: "சந்தை நிலவரம்",
            loanDetails: "கடன் விவரங்கள்",
            sellCrops: "பயிர்களை விற்க",

            // Sign In
            alreadyRegistered: "நீங்கள் ஏற்கனவே பதிவு செய்துள்ளீர்கள்.",
            kindlySignIn: "தயவுசெய்து உள்நுழையவும்",
            enterPassword: "கடவுச்சொல்லை உள்ளிடவும்",
            signIn: "உள்நுழைய",
            welcomeBack: "மீண்டும் வருக",
            invalidCredentials: "தவறான தகவல்கள்",
        },
        hi: {
            welcome: "एग्रीपल्स में आपका स्वागत है",
            next: "अगला",
            chooseLanguage: "अपनी भाषा चुनें",
            login: "लॉग इन करें",
            name: "नाम",
            phone: "फ़ोन नंबर",
            otp: "ओटीपी दर्ज करें",
            verify: "सत्यापित करें",
            resend: "पुनः भेजें",
            success: "लॉगिन सफल रहा",
            changeNumber: "नंबर बदलें",

            setupPassword: "पासवर्ड सेट करें",
            secureAccount: "अपना खता सुरक्षित करें",
            enterPassword: "मजबूत पासवर्ड दर्ज करें",
            submit: "जमा करें",
            saving: "सहेज रहा है...",
            redirecting: "होम पेज पर जा रहा है...",
            registrationSuccess: "पंजीकरण सफल!",

            dashboard: "डैशबोर्ड",
            settings: "सेटिंग्स",
            notifications: "सूचनाएं",
            logout: "लॉग आउट",

            today: "आज",
            tomorrow: "कल",
            dayAfter: "परसों",
            loadingWeather: "मौसम लोड हो रहा है...",
            weatherError: "मौसम अनुपलब्ध",

            yourCrop: "आपकी फसल",
            aiAdvisory: "एआई फसल सलाह",
            pestDetection: "कीट पहचान",
            marketTracking: "बाजार ट्रैकिंग",
            loanDetails: "ऋण विवरण",
            sellCrops: "फसल बेचें",

            // Sign In
            alreadyRegistered: "आप पहले से पंजीकृत हैं।",
            kindlySignIn: "कृपया साइन इन करें",
            enterPassword: "पासवर्ड दर्ज करें",
            signIn: "साइन इन करें",
            welcomeBack: "वापसी पर स्वागत है",
            invalidCredentials: "अमान्य साख",
        },
        ml: {
            welcome: "അഗ്രിപൾസിലേക്ക് സ്വാഗതം",
            next: "അടുത്തത്",
            chooseLanguage: "നിങ്ങളുടെ ഭാഷ തിരഞ്ഞെടുക്കുക",
            login: "ലോഗിൻ",
            name: "പേര്",
            phone: "ഫോൺ നമ്പർ",
            otp: "OTP നൽകുക",
            verify: "അംഗീകരിക്കുക",
            resend: "വീണ്ടും അയക്കുക",
            success: "ലോഗിൻ വിജയകരം",
            changeNumber: "നമ്പർ മാറ്റുക",

            setupPassword: "പാസ്‌വേഡ് സജ്ജമാക്കുക",
            secureAccount: "നിങ്ങളുടെ അക്കൗണ്ട് സുരക്ഷിതമാക്കുക",
            enterPassword: "ശക്തമായ പാസ്‌വേഡ് നൽകുക",
            submit: "സമർപ്പിക്കുക",
            saving: "സംരക്ഷിക്കുന്നു...",
            redirecting: "ഹോം പേജിലേക്ക് പോകുന്നു...",
            registrationSuccess: "രജിസ്ട്രേഷൻ വിജയിച്ചു!",

            dashboard: "ഡാഷ്ബോർഡ്",
            settings: "ക്രമീകരണങ്ങൾ",
            notifications: "അറിയിപ്പുകൾ",
            logout: "ലോഗ് ഔട്ട്",

            today: "ഇന്ന്",
            tomorrow: "നാളെ",
            dayAfter: "മറ്റന്നാൾ",
            loadingWeather: "കാലാവസ്ഥ ലോഡ് ചെയ്യുന്നു...",
            weatherError: "കാലാവസ്ഥ ലഭ്യമല്ല",

            yourCrop: "നിങ്ങളുടെ വിള",
            aiAdvisory: "AI വിള ഉപദേശം",
            pestDetection: "കീടങ്ങളെ കണ്ടെത്തൽ",
            marketTracking: "വിപണി നിരീക്ഷണം",
            loanDetails: "വായ്പ വിവരങ്ങൾ",
            sellCrops: "വിളകൾ വിൽക്കുക",

            // Sign In
            alreadyRegistered: "നിങ്ങൾ ഇതിനകം രജിസ്റ്റർ ചെയ്തിട്ടുണ്ട്.",
            kindlySignIn: "ദയവായി സൈൻ ഇൻ ചെയ്യുക",
            enterPassword: "പാസ്‌വേഡ് നൽകുക",
            signIn: "സൈൻ ഇൻ",
            welcomeBack: "തിരികെ സ്വാഗതം",
            invalidCredentials: "തെറ്റായ വിവരങ്ങൾ",
        },
        te: {
            welcome: "అగ్రిపల్స్‌కు స్వాగతం",
            next: "తరువాత",
            chooseLanguage: "మీ భాషను ఎంచుకోండి",
            login: "లాగిన్",
            name: "പേరు",
            phone: "ఫోన్ నంబర్",
            otp: "OTP నమోదు చేయండి",
            verify: "ధృవీకరించండి",
            resend: "తిరిగి పంపండి",
            success: "లాగిన్ విజయవంతమైంది",
            changeNumber: "సంఖ్యను మార్చండి",

            setupPassword: "పాస్‌వర్డ్‌ను సెట్ చేయండి",
            secureAccount: "మీ ఖాతాను రక్షించుకోండి",
            enterPassword: "బలమైన పాస్‌వర్డ్‌ను నమోదు చేయండి",
            submit: "సమర్పించండి",
            saving: "సేవ్ చేస్తోంది...",
            redirecting: "హోమ్ పేజీకి మళ్లిస్తోంది...",
            registrationSuccess: "నమోదు విజయవంతమైంది!",

            dashboard: "డ్యాష్‌బోర్డ్",
            settings: "సెట్టింగ్‌లు",
            notifications: "నోటిఫికేషన్‌లు",
            logout: "లాగ్ అవుట్",

            today: "ఈ రోజు",
            tomorrow: "రేపు",
            dayAfter: "ఎల్లుండి",
            loadingWeather: "వాతావరణం లోడ్ అవుతోంది...",
            weatherError: "వాతావరణం అందుబాటులో లేదు",

            yourCrop: "మీ పంట",
            aiAdvisory: "AI పంట సలహా",
            pestDetection: "తెగులు గుర్తింపు",
            marketTracking: "మార్కెట్ ట్రాకింగ్",
            loanDetails: "రుణ వివరాలు",
            sellCrops: "పంటలను అమ్మండి",

            // Sign In
            alreadyRegistered: "మీరు ఇప్పటికే నమోదు చేసుకున్నారు.",
            kindlySignIn: "దయచేసి సైన్ ఇన్ చేయండి",
            enterPassword: "పాస్‌వర్డ్‌ను నమోదు చేయండి",
            signIn: " సైన్ ఇన్",
            welcomeBack: "తిరిగి స్వాగతం",
            invalidCredentials: "చెల్లని వివరాలు",
        }
    };

    // Helper to merge languages or default to English if missing
    const t = (key) => {
        const langData = translations[language];
        return langData ? (langData[key] || translations['en'][key] || key) : key;
    };

    return (
        <LanguageContext.Provider value={{ language, setLanguage, t }}>
            {children}
        </LanguageContext.Provider>
    );
};
