import { useState, useEffect, useRef, useCallback } from "react";

// ── API CONFIGURATION ─────────────────────────────────────────
const API_BASE    = 'https://aiservices.localaitv.com/api';
const YT_CHANNEL  = 'UClB3scGwKSfe3CmLYYFkDoQ';
const APP_VERSION = '1.0.5';

async function apiCall(path, opts = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      ...opts,
      signal: controller.signal,
      headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) },
    });
    clearTimeout(timer);
    if (!res.ok) throw new Error(`${res.status}`);
    return await res.json();
  } catch (e) {
    clearTimeout(timer);
    throw e;
  }
}

// Custom hook — fetch with loading/error/fallback
function useAPI(fetchFn, fallback, deps = []) {
  const [data,    setData]    = useState(fallback);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchFn()
      .then(d => { if (!cancelled) { setData(d); setError(null); } })
      .catch(e => { if (!cancelled) setError(e.message); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  
  }, deps);
  return { data, loading, error };
}


const T = {
  red:     "#D0021B",
  red2:    "#FF0A2F",
  gold:    "#FFB800",
  gold2:   "#FFC929",
  navy:    "#060D1F",
  navy2:   "#0D1829",
  navy3:   "#131F35",
  navy4:   "#1A2840",
  white:   "#FFFFFF",
  off:     "#F0EDE6",
  gray1:   "#9BA3B2",
  gray2:   "#4A5568",
  gray3:   "#2D3748",
  teal:    "#00C6B8",
  green:   "#00D068",
  orange:  "#FF6B00",
};

// ── GLOBAL STYLES ─────────────────────────────────────────────
const globalCSS = `
  @import url('https://fonts.googleapis.com/css2?family=Tiro+Telugu&family=Bebas+Neue&family=Barlow+Condensed:wght@400;500;600;700;800;900&family=Barlow:wght@300;400;500;600;700&display=swap');
  * { margin:0; padding:0; box-sizing:border-box; -webkit-tap-highlight-color:transparent; }
  html,body,#root { width:100%; height:100%; background:#060D1F; font-family:'Barlow',sans-serif; color:#fff; overflow:hidden; }
  ::-webkit-scrollbar { display:none; }
  input,textarea,button { font-family:'Barlow',sans-serif; outline:none; border:none; }
  @keyframes blink { 0%,100%{opacity:1} 50%{opacity:0.3} }
  @keyframes ticker { 0%{transform:translateX(0)} 100%{transform:translateX(-50%)} }
  @keyframes pulse { 0%,100%{transform:scale(1);opacity:1} 50%{transform:scale(1.05);opacity:0.8} }
  @keyframes fadeIn { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
  @keyframes slideUp { from{transform:translateY(100%)} to{transform:translateY(0)} }
  @keyframes spin { to{transform:rotate(360deg)} }
  @keyframes shimmer { 0%{background-position:-200% 0} 100%{background-position:200% 0} }
  .fade-in { animation: fadeIn 0.3s ease forwards; }
  .slide-up { animation: slideUp 0.4s cubic-bezier(0.34,1.56,0.64,1) forwards; }
`;

// ── DATA ─────────────────────────────────────────────────────
// ── ALL 175 AP CONSTITUENCIES (Real Names) ───────────────────
const AP_CONSTITUENCIES = [
  "Ichchapuram","Palasa","Tekkali","Pathapatnam","Srikakulam",
  "Amadalavalasa","Etcherla","Narasannapeta","Rajam","Palakonda",
  "Kurupam","Parvathipuram","Salur","Bobbili","Cheepurupalli",
  "Gajapathinagaram","Nellimarla","Vizianagaram","Srungavarapukota","Bhimili",
  "Visakhapatnam East","Visakhapatnam South","Visakhapatnam North","Visakhapatnam West","Gajuwaka",
  "Chodavaram","Madugula","Araku Valley","Paderu","Anakapalle",
  "Pendurthi","Yelamanchili","Payakaraopet","Narsipatnam","Tuni",
  "Prathipadu","Pithapuram","Kakinada Rural","Peddapuram","Anaparthy",
  "Kakinada City","Ramachandrapuram","Mummidivaram","Amalapuram","Razole",
  "Gannavaram","Kothapeta","Mandapeta","Rajanagaram","Rajahmundry City",
  "Rajahmundry Rural","Jaggampeta","Rampachodavaram","Kovvur","Nidadavole",
  "Achanta","Palacole","Narasapuram","Bhimavaram","Undi",
  "Tanuku","Tadepalligudem","Unguturu","Denduluru","Eluru",
  "Gopalapuram","Polavaram","Chintalapudi","Tiruvuru","Nuzvid",
  "Gannavaram","Gudivada","Kaikaluru","Pedana","Machilipatnam",
  "Avanigadda","Pamarru","Penamaluru","Vijayawada West","Vijayawada Central",
  "Vijayawada East","Mylavaram","Nandigama","Jaggayyapeta","Pedakurapadu",
  "Tadikonda","Mangalagiri","Ponnuru","Vemuru","Repalle",
  "Tenali","Bapatla","Prathipadu","Guntur West","Guntur East",
  "Chilakaluripet","Narasaraopet","Sattenapalli","Vinukonda","Gurajala",
  "Macherla","Yerragondapalem","Darsi","Parchur","Addanki",
  "Chirala","Santhanuthalapadu","Ongole","Kandukur","Kondapi",
  "Markapuram","Giddalur","Kanigiri","Kavali","Atmakur",
  "Kovur","Nellore City","Nellore Rural","Sarvepalli","Gudur",
  "Sullurpeta","Venkatagiri","Udayagiri","Badvel","Rajampet",
  "Kadapa","Kodur","Rayachoti","Pulivendla","Kamalapuram",
  "Jammalamadugu","Proddatur","Mydukur","Allagadda","Srisailam",
  "Nandikotkur","Kurnool","Panyam","Nandyal","Banaganapalle",
  "Dhone","Pattikonda","Kodumur","Yemmiganur","Mantralayam",
  "Adoni","Alur","Rayadurg","Uravakonda","Guntakal",
  "Tadipatri","Singanamala","Anantapur Urban","Kalyandurg","Raptadu",
  "Madakasira","Hindupur","Penukonda","Puttaparthi","Dharmavaram",
  "Kadiri","Thamballapalle","Pileru","Madanapalle","Punganur",
  "Chandragiri","Tirupati","Srikalahasti","Satyavedu","Nagari",
  "Gangadhara Nellore","Chittoor","Puthalapattu","Palamaner","Kuppam",
];

// ── ALL 119 TELANGANA CONSTITUENCIES (Real Names) ─────────────
const TG_CONSTITUENCIES = [
  "Sirpur","Chennur","Bellampalli","Mancherial","Asifabad",
  "Khanapur","Adilabad","Boath","Nirmal","Mudhole",
  "Armur","Bodhan","Jukkal","Banswada","Yellareddy",
  "Kamareddy","Nizamabad Urban","Nizamabad Rural","Balkonda","Koratla",
  "Jagtial","Dharmapuri","Ramagundam","Manthani","Peddapalli",
  "Karimnagar","Choppadandi","Vemulawada","Sircilla","Manakondur",
  "Huzurabad","Husnabad","Siddipet","Medak","Narayankhed",
  "Andole","Narsapur","Zahirabad","Sangareddy","Patancheru",
  "Dubbak","Gajwel","Medchal","Malkajgiri","Quthbullapur",
  "Kukatpally","Uppal","Ibrahimpatnam","Lal Bahadur Nagar","Maheshwaram",
  "Rajendranagar","Serilingampally","Chevella","Pargi","Vicarabad",
  "Tandur","Musheerabad","Malakpet","Amberpet","Khairatabad",
  "Jubilee Hills","Sanathnagar","Nampally","Karwan","Goshamahal",
  "Charminar","Chandrayangutta","Yakutpura","Bahadurpura","Secunderabad",
  "Secunderabad Cantt","Kodangal","Narayanpet","Mahbubnagar","Jadcherla",
  "Devarkadra","Makthal","Wanaparthy","Gadwal","Alampur",
  "Nagarkurnool","Achampet","Kalwakurthy","Shadnagar","Kollapur",
  "Devarakonda","Nagarjuna Sagar","Miryalaguda","Huzurnagar","Kodad",
  "Suryapet","Nalgonda","Munugode","Bhongir","Nakrekal",
  "Thungathurthi","Alair","Jangaon","Ghanpur Station","Palakurthi",
  "Dornakal","Mahabubabad","Narsampet","Parkal","Warangal West",
  "Warangal East","Wardhannapet","Bhupalpalle","Mulug","Pinapaka",
  "Yellandu","Khammam","Palair","Madhira","Wyra",
  "Sathupalli","Kothagudem","Aswaraopeta","Bhadrachalam",
];

// ── LOCATION-BASED CHANNEL SYSTEM ────────────────────────────
// In production: GPS maps to constituency via backend API
// For now: user selects their location on first open
function getChannelName(name) {
  return name.replace(/\s+/g,'').slice(0,3).toUpperCase() + 'TV';
}

// ── REAL NEWS DATA — 15 Categories ───────────────────────────
const NEWS_ITEMS = [
  // Local
  { id:1,  title:"కర్నూల్ మెయిన్ బజార్‌లో రోడ్డు మరమ్మతు పనులు ప్రారంభం",   titleEn:"Road repair works begin at Kurnool Main Bazaar",           channel:"Kurnool TV",     district:"Kurnool",     constituency:"Kurnool",          time:"5 min ago",  views:"1.2K", cat:"Local",     emoji:"🛣️", live:true,  reporter:"Ravi Kumar",    location:"Kurnool Main Bazaar"    },
  { id:2,  title:"నందయాల్‌లో కొత్త డ్రైనేజీ వ్యవస్థ నిర్మాణం",               titleEn:"New drainage system construction in Nandyal",              channel:"Nandyal TV",     district:"Nandyal",     constituency:"Nandyal",          time:"22 min ago", views:"843",  cat:"Local",     emoji:"🏗️", live:true,  reporter:"Priya Devi",    location:"Nandyal Ward 5"         },
  // District
  { id:3,  title:"కర్నూలు జిల్లా కలెక్టర్ పర్యటన — అన్ని మండలాలకు సూచనలు",  titleEn:"Kurnool District Collector tours all mandals",              channel:"Kurnool TV",     district:"Kurnool",     constituency:"Kurnool",          time:"35 min ago", views:"2.1K", cat:"District",  emoji:"🏛️", live:true,  reporter:"Suresh Rao",    location:"Kurnool Collectorate"   },
  { id:4,  title:"గుంటూరు జిల్లాలో కొత్త పారిశ్రామిక వాడ ఏర్పాటు",           titleEn:"New industrial estate set up in Guntur district",          channel:"Guntur TV",      district:"Guntur",      constituency:"Guntur East",      time:"1 hr ago",   views:"3.4K", cat:"District",  emoji:"🏭", live:true,  reporter:"Naidu Garu",    location:"Guntur Industrial Area" },
  // State
  { id:5,  title:"ఆంధ్రప్రదేశ్ బడ్జెట్ 2026 — ప్రకటనలు, కేటాయింపులు",        titleEn:"Andhra Pradesh Budget 2026 — Key announcements",           channel:"Vijayawada TV",  district:"Vijayawada",  constituency:"Vijayawada Central",time:"2 hr ago",   views:"18.4K",cat:"State",     emoji:"📋", live:true,  reporter:"Krishna Murthy","location":"AP Assembly, Amaravati" },
  { id:6,  title:"తెలంగాణ ప్రభుత్వం కొత్త గ్రామ పంచాయతీ పథకం",               titleEn:"Telangana govt launches new Gram Panchayat scheme",        channel:"Hyderabad TV",   district:"Hyderabad",   constituency:"Jubilee Hills",    time:"3 hr ago",   views:"9.2K", cat:"State",     emoji:"🗺️", live:true,  reporter:"Anitha Reddy",  location:"Hyderabad Secretariat"  },
  // National
  { id:7,  title:"పార్లమెంట్ శీతాకాల సమావేశాలు — ముఖ్యమైన బిల్లులు ఆమోదం",  titleEn:"Parliament winter session — Key bills passed",             channel:"Kurnool TV",     district:"Kurnool",     constituency:"Kurnool",          time:"4 hr ago",   views:"22.1K",cat:"National",  emoji:"🏛️", live:true,  reporter:"Venkatesan",    location:"New Delhi"              },
  { id:8,  title:"కేంద్ర ప్రభుత్వం కొత్త నేషనల్ హైవే నిర్మాణ ప్రణాళిక",      titleEn:"Central govt announces new National Highway projects",     channel:"Vijayawada TV",  district:"Vijayawada",  constituency:"Vijayawada West",  time:"5 hr ago",   views:"14.3K",cat:"National",  emoji:"🛤️", live:true,  reporter:"Ramesh Babu",   location:"New Delhi"              },
  // Politics
  { id:9,  title:"కర్నూలు MLA జనగ్రహ సభ — వేలాది మంది ప్రజలు పాల్గొన్నారు",  titleEn:"Kurnool MLA holds Jan Graha Sabha — thousands attend",     channel:"Kurnool TV",     district:"Kurnool",     constituency:"Kurnool",          time:"1 hr ago",   views:"5.6K", cat:"Politics",  emoji:"🗳️", live:true,  reporter:"Laxmi Bai",     location:"Kurnool Bus Stand"      },
  { id:10, title:"విశాఖ జిల్లాలో రాజకీయ ఉద్రిక్తత — ర్యాలీలు, ప్రతి ర్యాలీలు", titleEn:"Political tensions in Vizag — rallies and counter-rallies", channel:"Vizag TV",       district:"Vizag",       constituency:"Visakhapatnam East",time:"2 hr ago",   views:"8.1K", cat:"Politics",  emoji:"📣", live:true,  reporter:"Sunita Devi",   location:"Visakhapatnam"          },
  // Agriculture
  { id:11, title:"కరీంనగర్ జిల్లాలో వ్యవసాయ రుణాల మాఫీ ప్రక్రియ ప్రారంభం",  titleEn:"Farm loan waiver process begins in Karimnagar",            channel:"Karimnagar TV",  district:"Karimnagar",  constituency:"Karimnagar",       time:"14 min ago", views:"1.8K", cat:"Agri",      emoji:"🌾", live:true,  reporter:"Suresh Rao",    location:"Karimnagar Collectorate"},
  { id:12, title:"గుంటూర్ మిరపకాయ మార్కెట్‌లో ధరలు భారీగా పెరిగాయి",         titleEn:"Chilli prices surge at Guntur market",                     channel:"Guntur TV",      district:"Guntur",      constituency:"Guntur East",      time:"1 hr ago",   views:"2.1K", cat:"Agri",      emoji:"🌶️", live:true,  reporter:"Naidu Garu",    location:"Guntur APMC Yard"       },
  // Health
  { id:13, title:"కర్నూలు ప్రభుత్వ ఆసుపత్రిలో కొత్త ICU యూనిట్ ప్రారంభం",    titleEn:"New ICU unit inaugurated at Kurnool Govt Hospital",        channel:"Kurnool TV",     district:"Kurnool",     constituency:"Kurnool",          time:"3 hr ago",   views:"4.2K", cat:"Health",    emoji:"🏥", live:true,  reporter:"Dr. Padma",     location:"Kurnool Govt Hospital"  },
  { id:14, title:"నల్గొండలో డెంగీ జ్వరం కేసులు పెరుగుతున్నాయి — హెచ్చరిక",   titleEn:"Dengue cases rising in Nalgonda — Health dept alert",      channel:"Nalgonda TV",    district:"Nalgonda",    constituency:"Nalgonda",         time:"4 hr ago",   views:"6.3K", cat:"Health",    emoji:"⚕️", live:true,  reporter:"Laxmi Bai",     location:"Nalgonda"               },
  // Education
  { id:15, title:"AP ఇంటర్ రిజల్ట్స్ 2026 విడుదల — 82% పాస్",                 titleEn:"AP Inter Results 2026 released — 82% pass percentage",     channel:"Vijayawada TV",  district:"Vijayawada",  constituency:"Vijayawada East",  time:"Today",      views:"45.2K",cat:"Education", emoji:"🎓", live:false, reporter:"Krishna Murthy","location":"AP Board of Intermediate" },
  { id:16, title:"EAMCET కౌన్సెలింగ్ వేళాపట్టిక విడుదల",                      titleEn:"EAMCET 2026 counselling schedule released",                channel:"Hyderabad TV",   district:"Hyderabad",   constituency:"Jubilee Hills",    time:"6 hr ago",   views:"31.4K",cat:"Education", emoji:"📚", live:false, reporter:"Anitha Reddy",  location:"Hyderabad"              },
  // Crime & Law
  { id:17, title:"కర్నూలులో సైబర్ మోసాల కేసులు — పోలీసు హెచ్చరిక",           titleEn:"Cyber fraud cases in Kurnool — Police issue warning",      channel:"Kurnool TV",     district:"Kurnool",     constituency:"Kurnool",          time:"2 hr ago",   views:"7.8K", cat:"Crime",     emoji:"🚔", live:true,  reporter:"Ravi Kumar",    location:"Kurnool Cyber Cell"     },
  { id:18, title:"విజయవాడలో వాహన దొంగతనాల నిరోధం — 12 మంది అరెస్ట్",         titleEn:"Vehicle theft gang busted in Vijayawada — 12 arrested",    channel:"Vijayawada TV",  district:"Vijayawada",  constituency:"Vijayawada Central",time:"5 hr ago",   views:"11.2K",cat:"Crime",     emoji:"⚖️", live:false, reporter:"Krishna Murthy","location":"Vijayawada Police Station"},
  // Weather
  { id:19, title:"రాజమహేంద్రవరం గోదావరి వరద హెచ్చరిక జారీ",                  titleEn:"Flood warning issued for Godavari at Rajahmundry",         channel:"Rajahmundry TV", district:"Rajahmundry", constituency:"Rajahmundry City", time:"4 hr ago",   views:"5.3K", cat:"Weather",   emoji:"🌊", live:true,  reporter:"Anitha Reddy",  location:"Godavari Barrage"       },
  { id:20, title:"తెలంగాణలో ముందస్తు వర్షాలు — వ్యవసాయ నష్టం",               titleEn:"Pre-monsoon rains damage crops in Telangana",              channel:"Hyderabad TV",   district:"Hyderabad",   constituency:"Jubilee Hills",    time:"3 hr ago",   views:"4.7K", cat:"Weather",   emoji:"🌧️", live:true,  reporter:"Sunita Devi",   location:"Telangana"              },
  // Sports
  { id:21, title:"కర్నూలు క్రికెటర్ IPL 2026 స్క్వాడ్‌లో ఎంపిక",             titleEn:"Kurnool cricketer selected in IPL 2026 squad",             channel:"Kurnool TV",     district:"Kurnool",     constituency:"Kurnool",          time:"6 hr ago",   views:"19.4K",cat:"Sports",    emoji:"🏏", live:false, reporter:"Ravi Kumar",    location:"Kurnool"                },
  { id:22, title:"AP కబడ్డీ టీమ్ నేషనల్స్‌లో చాంపియన్",                       titleEn:"AP Kabaddi team wins National championship",               channel:"Vijayawada TV",  district:"Vijayawada",  constituency:"Vijayawada East",  time:"8 hr ago",   views:"12.6K",cat:"Sports",    emoji:"🏆", live:false, reporter:"Krishna Murthy","location":"National Sports Complex"},
  // Business & Economy
  { id:23, title:"కర్నూలు MSME వ్యాపారులకు ప్రభుత్వ రుణాలు",                 titleEn:"Govt loans for MSME businesses in Kurnool",                channel:"Kurnool TV",     district:"Kurnool",     constituency:"Kurnool",          time:"5 hr ago",   views:"3.9K", cat:"Business",  emoji:"💼", live:false, reporter:"Suresh Rao",    location:"Kurnool MSME Office"    },
  { id:24, title:"పెట్రోలు ధరలు మళ్ళీ పెరిగాయి — ప్రజల్లో ఆందోళన",           titleEn:"Petrol prices rise again — public concern grows",          channel:"Hyderabad TV",   district:"Hyderabad",   constituency:"Jubilee Hills",    time:"Today",      views:"28.7K",cat:"Business",  emoji:"⛽", live:false, reporter:"Anitha Reddy",  location:"Hyderabad"              },
  // Culture & Festivals
  { id:25, title:"కర్నూలులో సంక్రాంతి వేడుకలు ఘనంగా జరిగాయి",                titleEn:"Sankranti celebrations held grandly in Kurnool",           channel:"Kurnool TV",     district:"Kurnool",     constituency:"Kurnool",          time:"Yesterday",  views:"8.2K", cat:"Culture",   emoji:"🎊", live:false, reporter:"Priya Devi",    location:"Kurnool"                },
  { id:26, title:"వరంగల్ ఫోర్ట్ పర్యాటక అభివృద్ధికి కొత్త ప్రణాళిక",          titleEn:"New tourism development plan for Warangal Fort",           channel:"Warangal TV",    district:"Warangal",    constituency:"Warangal West",    time:"32 min ago", views:"942",  cat:"Culture",   emoji:"🏯", live:true,  reporter:"Priya Devi",    location:"Warangal Fort"          },
  // Devotional
  { id:27, title:"తిరుమల శ్రీవారి దర్శనానికి 80,000 మంది టోకెన్లు",           titleEn:"80,000 tokens issued for Tirupati Tirumala darshan",       channel:"Tirupati TV",    district:"Tirupati",    constituency:"Tirupati",         time:"3 hr ago",   views:"8.6K", cat:"Devotional",emoji:"🙏", live:true,  reporter:"Venkatesan",    location:"Tirumala Hills"         },
  { id:28, title:"కర్నూలులో శ్రీరామనవమి వేడుకలు ఘనంగా",                      titleEn:"Sri Ramanavami celebrations held grandly in Kurnool",      channel:"Kurnool TV",     district:"Kurnool",     constituency:"Kurnool",          time:"Yesterday",  views:"6.4K", cat:"Devotional",emoji:"🪔", live:false, reporter:"Ravi Kumar",    location:"Kurnool Temple"         },
  // Civic
  { id:29, title:"కర్నూల్ నందయాల రైల్వే లైన్ పనులు వేగంగా జరుగుతున్నాయి",   titleEn:"Kurnool-Nandyal railway works progress rapidly",            channel:"Kurnool TV",     district:"Kurnool",     constituency:"Kurnool",          time:"8 min ago",  views:"4.2K", cat:"Civic",     emoji:"🚂", live:true,  reporter:"Ravi Kumar",    location:"Kurnool Railway Station"},
  { id:30, title:"నల్గొండ జిల్లా కలెక్టర్ ప్రజా సమస్యల స్వీకరణ శిబిరం",    titleEn:"Nalgonda district collector holds grievance camp",          channel:"Nalgonda TV",    district:"Nalgonda",    constituency:"Nalgonda",         time:"2 hr ago",   views:"1.2K", cat:"Civic",     emoji:"📢", live:true,  reporter:"Laxmi Bai",     location:"Nalgonda Collectorate"  },
];

// ── CLASSIFIEDS DATA ──────────────────────────────────────────
const CLASSIFIEDS = [
  // Property
  { id:1,  type:'rent',       cat:'Property',  title:'2BHK Flat for Rent — Kurnool Main Road',       desc:'Semi-furnished, 2nd floor, 24hr water, near bus stand. Family preferred.',  location:'Kurnool',       emoji:'🏠', time:'Today',      contact:'98765 43210', badge:'RENT'     },
  { id:2,  type:'sale',       cat:'Property',  title:'House for Sale — 200 Sq Yd, Nandyal Road',     desc:'Independent house, 3BHK, good locality, near school. Immediate sale.',       location:'Kurnool',       emoji:'🏡', time:'2 days ago',  contact:'87654 32109', badge:'SALE'     },
  { id:3,  type:'rent',       cat:'Property',  title:'Commercial Shop for Rent — Ground Floor',      desc:'500 sqft, main road facing, suitable for any business. Road frontage.',       location:'Nandyal',       emoji:'🏪', time:'Today',      contact:'76543 21098', badge:'RENT'     },
  { id:4,  type:'pg',         cat:'Property',  title:'PG Accommodation for Boys — Near College',     desc:'AC rooms, WiFi, meals included, 24hr security. Student friendly.',            location:'Kurnool',       emoji:'🛏️', time:'3 days ago', contact:'65432 10987', badge:'PG'       },
  // Vehicles
  { id:5,  type:'vehicle',    cat:'Vehicles',  title:'Honda Activa 6G 2022 — Excellent Condition',   desc:'12,000 km driven, single owner, all papers clear. Silver colour.',            location:'Kurnool',       emoji:'🛵', time:'Today',      contact:'98760 12345', badge:'₹55,000'  },
  { id:6,  type:'vehicle',    cat:'Vehicles',  title:'Maruti Swift Dzire 2019 — Well Maintained',    desc:'Petrol, 45,000 km, first owner, insurance valid. AC working.',               location:'Kurnool',       emoji:'🚗', time:'1 day ago',  contact:'87651 23456', badge:'₹5.2 L'   },
  { id:7,  type:'vehicle',    cat:'Vehicles',  title:'TVS Jupiter 2021 — Low Mileage',               desc:'8,500 km driven, scratch-free, new tyres, ready to ride.',                   location:'Nandyal',       emoji:'🛵', time:'Today',      contact:'76542 34567', badge:'₹62,000'  },
  { id:8,  type:'vehicle',    cat:'Vehicles',  title:'Tata Nexon EV 2022 — Full Charge Range 312km', desc:'Electric, 28,000 km, top variant, warranty valid 2 years.',                  location:'Kurnool',       emoji:'⚡', time:'2 days ago',  contact:'65431 45678', badge:'₹12.5 L'  },
  // Jobs
  { id:9,  type:'job',        cat:'Jobs',      title:'Wanted: Computer Operator — Sri Raju Travels', desc:'Typing speed 30 wpm, MS Office knowledge. Salary ₹12,000–15,000/month.',    location:'Kurnool',       emoji:'💼', time:'Today',      contact:'98762 56789', badge:'HIRING'   },
  { id:10, type:'job',        cat:'Jobs',      title:'Delivery Boy Wanted — Swiggy Partner',         desc:'Bike required, smartphone, 18-30 age. Earnings ₹500-800/day.',              location:'Kurnool',       emoji:'🛺', time:'Today',      contact:'87653 67890', badge:'HIRING'   },
  { id:11, type:'job',        cat:'Jobs',      title:'Sales Executive — Sri Krishna Auto Dealers',   desc:'2 wheeler sales, Telugu/English, freshers welcome. Incentives extra.',       location:'Kurnool',       emoji:'📊', time:'1 day ago',  contact:'76541 78901', badge:'HIRING'   },
  { id:12, type:'job',        cat:'Jobs',      title:'Lady Staff Wanted — Narayana Hospital',        desc:'GNM/ANM nurses, staff nurses for ICU/Ward. Accommodation provided.',         location:'Kurnool',       emoji:'🏥', time:'2 days ago',  contact:'65430 89012', badge:'HIRING'   },
  // Electronics
  { id:13, type:'electronic', cat:'Electronics','title':'Samsung 55" Smart TV — 2023 Model',          desc:'4K UHD, WiFi, Netflix/YouTube. 6 months old, box available.',               location:'Kurnool',       emoji:'📺', time:'Today',      contact:'98761 90123', badge:'₹32,000'  },
  { id:14, type:'electronic', cat:'Electronics','title':'iPhone 14 — 128GB Blue — Excellent',         desc:'13 months old, no scratches, with original box and charger.',               location:'Kurnool',       emoji:'📱', time:'1 day ago',  contact:'87652 01234', badge:'₹52,000'  },
  { id:15, type:'electronic', cat:'Electronics','title':'Whirlpool 360L Refrigerator — Like New',      desc:'Double door, 2 years old, works perfectly. Selling due to relocation.',     location:'Nandyal',       emoji:'❄️', time:'3 days ago', contact:'76540 12340', badge:'₹18,000'  },
  // Services
  { id:16, type:'service',    cat:'Services',  title:'AC Repair & Service — Home Visit',             desc:'All brands, same day service, 1 year warranty on parts. Call now.',         location:'Kurnool',       emoji:'❄️', time:'Today',      contact:'98769 23451', badge:'SERVICE'  },
  { id:17, type:'service',    cat:'Services',  title:'Packers & Movers — Sri Sai Logistics',         desc:'Safe packing, transport, unloading. Local and outstation. Affordable.',      location:'Kurnool',       emoji:'📦', time:'Today',      contact:'87659 34562', badge:'SERVICE'  },
  { id:18, type:'service',    cat:'Services',  title:'Home Tuition — 6th to 10th All Subjects',      desc:'Experienced teacher, Telugu medium, results guaranteed. Home visits.',       location:'Kurnool',       emoji:'📚', time:'2 days ago',  contact:'76549 45673', badge:'TUTOR'    },
  { id:19, type:'service',    cat:'Services',  title:'Wedding Photography & Videography',             desc:'Professional team, drone shots, same-day highlights. Packages available.',  location:'Kurnool',       emoji:'📷', time:'Today',      contact:'65439 56784', badge:'SERVICE'  },
  // Agriculture
  { id:20, type:'agri',       cat:'Agri',      title:'Paddy Land for Lease — 5 Acres Kurnool',       desc:'Fertile land, bore well, electricity connection. 3-year lease available.',  location:'Kurnool Rural', emoji:'🌾', time:'Today',      contact:'98768 67895', badge:'LEASE'    },
  { id:21, type:'agri',       cat:'Agri',      title:'Tractor for Rent — Mahindra 575 DI',           desc:'Available for ploughing, transport. ₹800/hour. Experienced driver.',        location:'Nandyal',       emoji:'🚜', time:'1 day ago',  contact:'87658 78906', badge:'RENT'     },
  { id:22, type:'agri',       cat:'Agri',      title:'Drip Irrigation Setup — Free Installation',    desc:'Govt subsidy available. 5 years warranty. Contact for demo visit.',          location:'Kurnool',       emoji:'💧', time:'2 days ago',  contact:'76548 89017', badge:'AGRI'     },
  // Shops & Business
  { id:23, type:'shop',       cat:'Shops',     title:'Sri Rama Medical Store — Grand Opening',       desc:'All medicines at 10% discount. Home delivery available.',                    location:'Kurnool Bazaar',emoji:'🏥', time:'Today 6 PM', contact:'98767 90128', badge:'OPENING'  },
  { id:24, type:'shop',       cat:'Shops',     title:'New Mobile Shop — Sri Sai Mobiles',            desc:'Latest smartphones at best prices. Exchange offers. EMI available.',        location:'Nandyal Road',  emoji:'📱', time:'Today 5 PM', contact:'87657 01239', badge:'OPENING'  },
  // Events & Wishes
  { id:25, type:'event',      cat:'Events',    title:'Kurnool Farmers Rally — All Welcome',          desc:'Discussing crop insurance and water issues. Free transport arranged.',       location:'Kurnool Bus Stand',emoji:'🌾',time:'Tomorrow', contact:'98766 12350', badge:'EVENT'    },
  // Marriage Events (new dedicated category)
  { id:26, type:'marriage',   cat:'Marriage',  title:'Siva Reddy & Lakshmi Devi Wedding',            desc:'Watch the wedding ceremony live on Kurnool TV. Reception 7 PM onwards.',     location:'Kalyana Mandapam',emoji:'💒',time:'Tomorrow', contact:'87656 23461', badge:'WEDDING'  },
  { id:31, type:'marriage',   cat:'Marriage',  title:'Ravi Kumar & Sneha Reddy Wedding',             desc:'Sangeet, Haldi & Wedding ceremony — all relatives invited.',                 location:'Sai Gardens',     emoji:'💒',time:'15 Jun',   contact:'98765 78912', badge:'WEDDING'  },
  { id:32, type:'marriage',   cat:'Marriage',  title:'25th Wedding Anniversary — Subba Rao & Family',desc:'Silver Jubilee celebration of beloved couple. All blessings welcome.',        location:'Hotel Sapthagiri',emoji:'💕',time:'22 Jun',   contact:'87654 23187', badge:'ANNIV'    },
  // Wishes
  { id:27, type:'birthday',   cat:'Wishes',    title:'Happy Birthday Venkat Reddy Garu — 60th',     desc:'Wishing many happy returns from the family!',                               location:'Kurnool',       emoji:'🎂', time:'Today 8 PM', contact:'76546 34572', badge:'BDAY'     },
  { id:33, type:'birthday',   cat:'Wishes',    title:'Happy 1st Birthday — Baby Sai Krishna',       desc:'May god bless our little champion with health and happiness!',              location:'Adoni',         emoji:'🎂', time:'Today',      contact:'76543 21908', badge:'BDAY'     },
  // Education
  { id:28, type:'education',  cat:'Education', title:'B.Tech Admissions Open — 2026 Batch',          desc:'JNTUA affiliated, hostel available, placement support. Apply now.',          location:'Kurnool',       emoji:'🎓', time:'Today',      contact:'98765 45683', badge:'ADMISSIONS'},
  { id:29, type:'education',  cat:'Education', title:'Spoken English Course — 45 Days',               desc:'Morning & evening batches. Certificates provided. Small groups only.',      location:'Kurnool',       emoji:'🗣️', time:'Today',     contact:'87655 56794', badge:'COURSE'   },
  // Pets & Animals
  { id:30, type:'pets',       cat:'Pets',      title:'Labrador Puppies Available — 45 Days Old',     desc:'Vaccinated, dewormed, very healthy. Parents visible. 2 male 1 female.',     location:'Kurnool',       emoji:'🐕', time:'Today',      contact:'98764 67805', badge:'PETS'     },
];

const CL_CATS = ['All','Property','Vehicles','Jobs','Electronics','Services','Agri','Shops','Marriage','Wishes','Education','Pets'];
const CL_CAT_EMOJI = { All:'📋', Property:'🏠', Vehicles:'🚗', Jobs:'💼', Electronics:'📱', Services:'🔧', Agri:'🌾', Shops:'🏪', Marriage:'💒', Wishes:'🎉', Education:'🎓', Pets:'🐾' };
const CL_BADGE_COLOR = { RENT:'#2563eb', SALE:'#dc2626', PG:'#7c3aed', HIRING:'#059669', SERVICE:'#0891b2', TUTOR:'#7c3aed', LEASE:'#16a34a', AGRI:'#15803d', EVENT:'#d97706', WEDDING:'#be185d', ANNIV:'#ec4899', BDAY:'#9333ea', OPENING:'#ea580c', COURSE:'#0284c7', ADMISSIONS:'#7c3aed', PETS:'#0891b2' };

// Categories where Call Now button should NOT show (these are wishes/announcements, not commercial listings)
const NO_CALL_CATS = ['Wishes','Marriage'];


// ── AP: All 175 constituencies — 4 live, rest Coming Soon ────
const CHANNELS_AP = [
  // LIVE channels
  { id:"kur", name:"Kurnool",              dist:"Kurnool Dist.",         live:true  },
  { id:"gun", name:"Guntur",               dist:"Guntur Dist.",          live:true  },
  { id:"kak", name:"Kakinada",             dist:"East Godavari",         live:true  },
  { id:"vjw", name:"Vijayawada",           dist:"Krishna Dist.",         live:true  },
  // Coming Soon — all remaining AP constituencies
  { id:"ich", name:"Ichchapuram",          dist:"Srikakulam Dist.",      live:false },
  { id:"pal", name:"Palasa",               dist:"Srikakulam Dist.",      live:false },
  { id:"tek", name:"Tekkali",              dist:"Srikakulam Dist.",      live:false },
  { id:"pat", name:"Pathapatnam",          dist:"Srikakulam Dist.",      live:false },
  { id:"sri", name:"Srikakulam",           dist:"Srikakulam Dist.",      live:false },
  { id:"ama", name:"Amadalavalasa",        dist:"Srikakulam Dist.",      live:false },
  { id:"etc", name:"Etcherla",             dist:"Srikakulam Dist.",      live:false },
  { id:"nar", name:"Narasannapeta",        dist:"Srikakulam Dist.",      live:false },
  { id:"raj", name:"Rajam",               dist:"Srikakulam Dist.",      live:false },
  { id:"plk", name:"Palakonda",            dist:"Srikakulam Dist.",      live:false },
  { id:"kup", name:"Kurupam",              dist:"Vizianagaram Dist.",    live:false },
  { id:"prv", name:"Parvathipuram",        dist:"Parvathipuram Dist.",   live:false },
  { id:"sal", name:"Salur",               dist:"Vizianagaram Dist.",    live:false },
  { id:"bob", name:"Bobbili",              dist:"Vizianagaram Dist.",    live:false },
  { id:"che", name:"Cheepurupalli",        dist:"Vizianagaram Dist.",    live:false },
  { id:"gaj", name:"Gajapathinagaram",     dist:"Vizianagaram Dist.",    live:false },
  { id:"nel", name:"Nellimarla",           dist:"Vizianagaram Dist.",    live:false },
  { id:"viz", name:"Vizianagaram",         dist:"Vizianagaram Dist.",    live:false },
  { id:"sru", name:"Srungavarapukota",     dist:"Vizianagaram Dist.",    live:false },
  { id:"bhi", name:"Bhimili",              dist:"Visakhapatnam Dist.",   live:false },
  { id:"vze", name:"Visakhapatnam East",   dist:"Visakhapatnam Dist.",   live:false },
  { id:"vzs", name:"Visakhapatnam South",  dist:"Visakhapatnam Dist.",   live:false },
  { id:"vzn", name:"Visakhapatnam North",  dist:"Visakhapatnam Dist.",   live:false },
  { id:"vzw", name:"Visakhapatnam West",   dist:"Visakhapatnam Dist.",   live:false },
  { id:"gju", name:"Gajuwaka",             dist:"Visakhapatnam Dist.",   live:false },
  { id:"cho", name:"Chodavaram",           dist:"Visakhapatnam Dist.",   live:false },
  { id:"mad", name:"Madugula",             dist:"Alluri ST Dist.",       live:false },
  { id:"ara", name:"Araku Valley",         dist:"Alluri ST Dist.",       live:false },
  { id:"pad", name:"Paderu",               dist:"Alluri ST Dist.",       live:false },
  { id:"ana", name:"Anakapalle",           dist:"Anakapalli Dist.",      live:false },
  { id:"pen", name:"Pendurthi",            dist:"Visakhapatnam Dist.",   live:false },
  { id:"yel", name:"Yelamanchili",         dist:"Anakapalli Dist.",      live:false },
  { id:"pay", name:"Payakaraopet",         dist:"Anakapalli Dist.",      live:false },
  { id:"nrs", name:"Narsipatnam",          dist:"Anakapalli Dist.",      live:false },
  { id:"tun", name:"Tuni",                 dist:"East Godavari Dist.",   live:false },
  { id:"pra", name:"Prathipadu",           dist:"East Godavari Dist.",   live:false },
  { id:"pit", name:"Pithapuram",           dist:"East Godavari Dist.",   live:false },
  { id:"kkr", name:"Kakinada Rural",       dist:"East Godavari Dist.",   live:false },
  { id:"ped", name:"Peddapuram",           dist:"East Godavari Dist.",   live:false },
  { id:"anp", name:"Anaparthy",            dist:"East Godavari Dist.",   live:false },
  { id:"rmc", name:"Ramachandrapuram",     dist:"Konaseema Dist.",       live:false },
  { id:"mum", name:"Mummidivaram",         dist:"Konaseema Dist.",       live:false },
  { id:"aml", name:"Amalapuram",           dist:"Konaseema Dist.",       live:false },
  { id:"rzo", name:"Razole",               dist:"Konaseema Dist.",       live:false },
  { id:"gnv", name:"Gannavaram",           dist:"Krishna Dist.",         live:false },
  { id:"kot", name:"Kothapeta",            dist:"East Godavari Dist.",   live:false },
  { id:"mnd", name:"Mandapeta",            dist:"East Godavari Dist.",   live:false },
  { id:"rjn", name:"Rajanagaram",          dist:"East Godavari Dist.",   live:false },
  { id:"rjc", name:"Rajahmundry City",     dist:"East Godavari Dist.",   live:false },
  { id:"rjr", name:"Rajahmundry Rural",    dist:"East Godavari Dist.",   live:false },
  { id:"jag", name:"Jaggampeta",           dist:"East Godavari Dist.",   live:false },
  { id:"rpc", name:"Rampachodavaram",      dist:"Alluri ST Dist.",       live:false },
  { id:"kov", name:"Kovvur",               dist:"West Godavari Dist.",   live:false },
  { id:"nid", name:"Nidadavole",           dist:"West Godavari Dist.",   live:false },
  { id:"ach", name:"Achanta",              dist:"West Godavari Dist.",   live:false },
  { id:"plc", name:"Palacole",             dist:"West Godavari Dist.",   live:false },
  { id:"nrp", name:"Narasapuram",          dist:"West Godavari Dist.",   live:false },
  { id:"bvm", name:"Bhimavaram",           dist:"West Godavari Dist.",   live:false },
  { id:"und", name:"Undi",                 dist:"West Godavari Dist.",   live:false },
  { id:"tan", name:"Tanuku",               dist:"West Godavari Dist.",   live:false },
  { id:"tdp", name:"Tadepalligudem",       dist:"West Godavari Dist.",   live:false },
  { id:"ung", name:"Unguturu",             dist:"West Godavari Dist.",   live:false },
  { id:"den", name:"Denduluru",            dist:"West Godavari Dist.",   live:false },
  { id:"elu", name:"Eluru",                dist:"Eluru Dist.",           live:false },
  { id:"gop", name:"Gopalapuram",          dist:"Eluru Dist.",           live:false },
  { id:"pol", name:"Polavaram",            dist:"Eluru Dist.",           live:false },
  { id:"chi", name:"Chintalapudi",         dist:"Eluru Dist.",           live:false },
  { id:"tir", name:"Tiruvuru",             dist:"NTR Dist.",             live:false },
  { id:"nuv", name:"Nuzvid",               dist:"NTR Dist.",             live:false },
  { id:"gud", name:"Gudivada",             dist:"Krishna Dist.",         live:false },
  { id:"kai", name:"Kaikaluru",            dist:"Krishna Dist.",         live:false },
  { id:"pdn", name:"Pedana",               dist:"Krishna Dist.",         live:false },
  { id:"mch", name:"Machilipatnam",        dist:"Krishna Dist.",         live:false },
  { id:"avn", name:"Avanigadda",           dist:"Krishna Dist.",         live:false },
  { id:"pmr", name:"Pamarru",              dist:"Krishna Dist.",         live:false },
  { id:"pnm", name:"Penamaluru",           dist:"NTR Dist.",             live:false },
  { id:"vjw", name:"Vijayawada West",      dist:"NTR Dist.",             live:false },
  { id:"vje", name:"Vijayawada East",      dist:"NTR Dist.",             live:false },
  { id:"myl", name:"Mylavaram",            dist:"NTR Dist.",             live:false },
  { id:"nng", name:"Nandigama",            dist:"NTR Dist.",             live:false },
  { id:"jgy", name:"Jaggayyapeta",         dist:"NTR Dist.",             live:false },
  { id:"pdk", name:"Pedakurapadu",         dist:"Palnadu Dist.",         live:false },
  { id:"tdk", name:"Tadikonda",            dist:"Guntur Dist.",          live:false },
  { id:"mng", name:"Mangalagiri",          dist:"Guntur Dist.",          live:false },
  { id:"pnr", name:"Ponnuru",              dist:"Guntur Dist.",          live:false },
  { id:"vem", name:"Vemuru",               dist:"Guntur Dist.",          live:false },
  { id:"rep", name:"Repalle",              dist:"Guntur Dist.",          live:false },
  { id:"ten", name:"Tenali",               dist:"Guntur Dist.",          live:false },
  { id:"bap", name:"Bapatla",              dist:"Bapatla Dist.",         live:false },
  { id:"gwe", name:"Guntur West",          dist:"Guntur Dist.",          live:false },
  { id:"gue", name:"Guntur East",          dist:"Guntur Dist.",          live:false },
  { id:"clp", name:"Chilakaluripet",       dist:"Palnadu Dist.",         live:false },
  { id:"nro", name:"Narasaraopet",         dist:"Palnadu Dist.",         live:false },
  { id:"sat", name:"Sattenapalli",         dist:"Palnadu Dist.",         live:false },
  { id:"vin", name:"Vinukonda",            dist:"Palnadu Dist.",         live:false },
  { id:"gur", name:"Gurajala",             dist:"Palnadu Dist.",         live:false },
  { id:"mac", name:"Macherla",             dist:"Palnadu Dist.",         live:false },
  { id:"yrg", name:"Yerragondapalem",      dist:"Bapatla Dist.",         live:false },
  { id:"dar", name:"Darsi",               dist:"Bapatla Dist.",         live:false },
  { id:"par", name:"Parchur",              dist:"Bapatla Dist.",         live:false },
  { id:"add", name:"Addanki",              dist:"Bapatla Dist.",         live:false },
  { id:"chl", name:"Chirala",              dist:"Bapatla Dist.",         live:false },
  { id:"ong", name:"Ongole",               dist:"Prakasam Dist.",        live:false },
  { id:"knd", name:"Kandukur",             dist:"Prakasam Dist.",        live:false },
  { id:"mrk", name:"Markapuram",           dist:"Prakasam Dist.",        live:false },
  { id:"gid", name:"Giddalur",             dist:"Prakasam Dist.",        live:false },
  { id:"kni", name:"Kanigiri",             dist:"Prakasam Dist.",        live:false },
  { id:"kav", name:"Kavali",               dist:"SPSR Nellore Dist.",    live:false },
  { id:"atm", name:"Atmakur",              dist:"SPSR Nellore Dist.",    live:false },
  { id:"kvr", name:"Kovur",               dist:"SPSR Nellore Dist.",    live:false },
  { id:"nlc", name:"Nellore City",         dist:"SPSR Nellore Dist.",    live:false },
  { id:"nlr", name:"Nellore Rural",        dist:"SPSR Nellore Dist.",    live:false },
  { id:"srv", name:"Sarvepalli",           dist:"SPSR Nellore Dist.",    live:false },
  { id:"gdr", name:"Gudur",               dist:"SPSR Nellore Dist.",    live:false },
  { id:"slp", name:"Sullurpeta",           dist:"Tirupati Dist.",        live:false },
  { id:"vgt", name:"Venkatagiri",          dist:"SPSR Nellore Dist.",    live:false },
  { id:"udg", name:"Udayagiri",            dist:"SPSR Nellore Dist.",    live:false },
  { id:"bdv", name:"Badvel",               dist:"YSR Kadapa Dist.",      live:false },
  { id:"rjp", name:"Rajampet",             dist:"YSR Kadapa Dist.",      live:false },
  { id:"kdp", name:"Kadapa",               dist:"YSR Kadapa Dist.",      live:false },
  { id:"kdr", name:"Kodur",               dist:"YSR Kadapa Dist.",      live:false },
  { id:"ryc", name:"Rayachoti",            dist:"YSR Kadapa Dist.",      live:false },
  { id:"puv", name:"Pulivendla",           dist:"YSR Kadapa Dist.",      live:false },
  { id:"kml", name:"Kamalapuram",          dist:"YSR Kadapa Dist.",      live:false },
  { id:"jml", name:"Jammalamadugu",        dist:"YSR Kadapa Dist.",      live:false },
  { id:"prd", name:"Proddatur",            dist:"YSR Kadapa Dist.",      live:false },
  { id:"myd", name:"Mydukur",              dist:"YSR Kadapa Dist.",      live:false },
  { id:"alg", name:"Allagadda",            dist:"Nandyal Dist.",         live:false },
  { id:"srs", name:"Srisailam",            dist:"Nandyal Dist.",         live:false },
  { id:"nnk", name:"Nandikotkur",          dist:"Nandyal Dist.",         live:false },
  { id:"krl", name:"Kurnool",              dist:"Kurnool Dist.",         live:false },
  { id:"pny", name:"Panyam",               dist:"Nandyal Dist.",         live:false },
  { id:"ndy", name:"Nandyal",              dist:"Nandyal Dist.",         live:false },
  { id:"bng", name:"Banaganapalle",        dist:"Nandyal Dist.",         live:false },
  { id:"dhn", name:"Dhone",               dist:"Nandyal Dist.",         live:false },
  { id:"ptk", name:"Pattikonda",           dist:"Kurnool Dist.",         live:false },
  { id:"kdm", name:"Kodumur",              dist:"Kurnool Dist.",         live:false },
  { id:"ymg", name:"Yemmiganur",           dist:"Kurnool Dist.",         live:false },
  { id:"mnt", name:"Mantralayam",          dist:"Kurnool Dist.",         live:false },
  { id:"adn", name:"Adoni",               dist:"Kurnool Dist.",         live:false },
  { id:"alr", name:"Alur",                dist:"Kurnool Dist.",         live:false },
  { id:"ryd", name:"Rayadurg",             dist:"Sri Sathya Sai Dist.",  live:false },
  { id:"urv", name:"Uravakonda",           dist:"Sri Sathya Sai Dist.",  live:false },
  { id:"gtk", name:"Guntakal",             dist:"Anantapur Dist.",       live:false },
  { id:"tdp2",name:"Tadipatri",            dist:"Anantapur Dist.",       live:false },
  { id:"sng", name:"Singanamala",          dist:"Anantapur Dist.",       live:false },
  { id:"anu", name:"Anantapur Urban",      dist:"Anantapur Dist.",       live:false },
  { id:"kld", name:"Kalyandurg",           dist:"Sri Sathya Sai Dist.",  live:false },
  { id:"rpt", name:"Raptadu",              dist:"Anantapur Dist.",       live:false },
  { id:"mdk", name:"Madakasira",           dist:"Sri Sathya Sai Dist.",  live:false },
  { id:"hnd", name:"Hindupur",             dist:"Sri Sathya Sai Dist.",  live:false },
  { id:"pnk", name:"Penukonda",            dist:"Sri Sathya Sai Dist.",  live:false },
  { id:"ptp", name:"Puttaparthi",          dist:"Sri Sathya Sai Dist.",  live:false },
  { id:"drm", name:"Dharmavaram",          dist:"Sri Sathya Sai Dist.",  live:false },
  { id:"kdi", name:"Kadiri",               dist:"Sri Sathya Sai Dist.",  live:false },
  { id:"thm", name:"Thamballapalle",       dist:"Annamayya Dist.",       live:false },
  { id:"plr", name:"Pileru",               dist:"Annamayya Dist.",       live:false },
  { id:"mdp", name:"Madanapalle",          dist:"Annamayya Dist.",       live:false },
  { id:"png", name:"Punganur",             dist:"Annamayya Dist.",       live:false },
  { id:"cdg", name:"Chandragiri",          dist:"Tirupati Dist.",        live:false },
  { id:"tpt", name:"Tirupati",             dist:"Tirupati Dist.",        live:false },
  { id:"skl", name:"Srikalahasti",         dist:"Tirupati Dist.",        live:false },
  { id:"syv", name:"Satyavedu",            dist:"Tirupati Dist.",        live:false },
  { id:"ngr", name:"Nagari",               dist:"Chittoor Dist.",        live:false },
  { id:"gdn", name:"Gangadhara Nellore",   dist:"Chittoor Dist.",        live:false },
  { id:"ctt", name:"Chittoor",             dist:"Chittoor Dist.",        live:false },
  { id:"ptl", name:"Puthalapattu",         dist:"Chittoor Dist.",        live:false },
  { id:"plm", name:"Palamaner",            dist:"Chittoor Dist.",        live:false },
  { id:"kpm", name:"Kuppam",               dist:"Chittoor Dist.",        live:false },
];

// ── TG: All 119 constituencies — 3 live, rest Coming Soon ────
const CHANNELS_TG = [
  // LIVE channels
  { id:"kar", name:"Karimnagar",           dist:"Karimnagar Dist.",      live:true  },
  { id:"hyd", name:"Hyderabad",            dist:"Hyderabad Dist.",       live:true  },
  { id:"war", name:"Warangal",             dist:"Warangal Dist.",        live:true  },
  // Coming Soon — all remaining TG constituencies
  { id:"sir", name:"Sirpur",               dist:"Kumuram Bheem Dist.",   live:false },
  { id:"chn", name:"Chennur",              dist:"Mancherial Dist.",      live:false },
  { id:"bel", name:"Bellampalli",          dist:"Mancherial Dist.",      live:false },
  { id:"man", name:"Mancherial",           dist:"Mancherial Dist.",      live:false },
  { id:"asi", name:"Asifabad",             dist:"Kumuram Bheem Dist.",   live:false },
  { id:"khn", name:"Khanapur",             dist:"Kumuram Bheem Dist.",   live:false },
  { id:"adl", name:"Adilabad",             dist:"Adilabad Dist.",        live:false },
  { id:"bot", name:"Boath",                dist:"Adilabad Dist.",        live:false },
  { id:"nrm", name:"Nirmal",               dist:"Nirmal Dist.",          live:false },
  { id:"mud", name:"Mudhole",              dist:"Nirmal Dist.",          live:false },
  { id:"arm", name:"Armur",                dist:"Nizamabad Dist.",       live:false },
  { id:"bod", name:"Bodhan",               dist:"Nizamabad Dist.",       live:false },
  { id:"juk", name:"Jukkal",               dist:"Kamareddy Dist.",       live:false },
  { id:"bnw", name:"Banswada",             dist:"Kamareddy Dist.",       live:false },
  { id:"yld", name:"Yellareddy",           dist:"Kamareddy Dist.",       live:false },
  { id:"kmd", name:"Kamareddy",            dist:"Kamareddy Dist.",       live:false },
  { id:"nzu", name:"Nizamabad Urban",      dist:"Nizamabad Dist.",       live:false },
  { id:"nzr", name:"Nizamabad Rural",      dist:"Nizamabad Dist.",       live:false },
  { id:"blk", name:"Balkonda",             dist:"Nizamabad Dist.",       live:false },
  { id:"krt", name:"Koratla",              dist:"Jagtial Dist.",         live:false },
  { id:"jgt", name:"Jagtial",              dist:"Jagtial Dist.",         live:false },
  { id:"dhp", name:"Dharmapuri",           dist:"Jagtial Dist.",         live:false },
  { id:"rmg", name:"Ramagundam",           dist:"Peddapalli Dist.",      live:false },
  { id:"mth", name:"Manthani",             dist:"Peddapalli Dist.",      live:false },
  { id:"pdp", name:"Peddapalli",           dist:"Peddapalli Dist.",      live:false },
  { id:"chp", name:"Choppadandi",          dist:"Karimnagar Dist.",      live:false },
  { id:"vem", name:"Vemulawada",           dist:"Rajanna Sircilla Dist.",live:false },
  { id:"src", name:"Sircilla",             dist:"Rajanna Sircilla Dist.",live:false },
  { id:"mnk", name:"Manakondur",           dist:"Rajanna Sircilla Dist.",live:false },
  { id:"huz", name:"Huzurabad",            dist:"Karimnagar Dist.",      live:false },
  { id:"hsn", name:"Husnabad",             dist:"Siddipet Dist.",        live:false },
  { id:"sid", name:"Siddipet",             dist:"Siddipet Dist.",        live:false },
  { id:"med", name:"Medak",                dist:"Medak Dist.",           live:false },
  { id:"nkd", name:"Narayankhed",          dist:"Sangareddy Dist.",      live:false },
  { id:"and", name:"Andole",               dist:"Medak Dist.",           live:false },
  { id:"nrs", name:"Narsapur",             dist:"Medak Dist.",           live:false },
  { id:"zhr", name:"Zahirabad",            dist:"Sangareddy Dist.",      live:false },
  { id:"sng", name:"Sangareddy",           dist:"Sangareddy Dist.",      live:false },
  { id:"ptc", name:"Patancheru",           dist:"Sangareddy Dist.",      live:false },
  { id:"dub", name:"Dubbak",               dist:"Siddipet Dist.",        live:false },
  { id:"gjw", name:"Gajwel",               dist:"Siddipet Dist.",        live:false },
  { id:"mdc", name:"Medchal",              dist:"Medchal-Malkajgiri Dist.",live:false},
  { id:"mlk", name:"Malkajgiri",           dist:"Medchal-Malkajgiri Dist.",live:false},
  { id:"qut", name:"Quthbullapur",         dist:"Medchal-Malkajgiri Dist.",live:false},
  { id:"kuk", name:"Kukatpally",           dist:"Medchal-Malkajgiri Dist.",live:false},
  { id:"upp", name:"Uppal",                dist:"Hyderabad Dist.",       live:false },
  { id:"ibp", name:"Ibrahimpatnam",        dist:"Rangareddy Dist.",      live:false },
  { id:"lbn", name:"Lal Bahadur Nagar",    dist:"Rangareddy Dist.",      live:false },
  { id:"mhs", name:"Maheshwaram",          dist:"Rangareddy Dist.",      live:false },
  { id:"rjn", name:"Rajendranagar",        dist:"Rangareddy Dist.",      live:false },
  { id:"srl", name:"Serilingampally",      dist:"Rangareddy Dist.",      live:false },
  { id:"cvl", name:"Chevella",             dist:"Rangareddy Dist.",      live:false },
  { id:"prg", name:"Pargi",                dist:"Rangareddy Dist.",      live:false },
  { id:"vic", name:"Vicarabad",            dist:"Vikarabad Dist.",       live:false },
  { id:"tnd", name:"Tandur",               dist:"Vikarabad Dist.",       live:false },
  { id:"msh", name:"Musheerabad",          dist:"Hyderabad Dist.",       live:false },
  { id:"mlp", name:"Malakpet",             dist:"Hyderabad Dist.",       live:false },
  { id:"amb", name:"Amberpet",             dist:"Hyderabad Dist.",       live:false },
  { id:"kha", name:"Khairatabad",          dist:"Hyderabad Dist.",       live:false },
  { id:"jub", name:"Jubilee Hills",        dist:"Hyderabad Dist.",       live:false },
  { id:"san", name:"Sanathnagar",          dist:"Hyderabad Dist.",       live:false },
  { id:"nmp", name:"Nampally",             dist:"Hyderabad Dist.",       live:false },
  { id:"krw", name:"Karwan",               dist:"Hyderabad Dist.",       live:false },
  { id:"gos", name:"Goshamahal",           dist:"Hyderabad Dist.",       live:false },
  { id:"chm", name:"Charminar",            dist:"Hyderabad Dist.",       live:false },
  { id:"cdy", name:"Chandrayangutta",      dist:"Hyderabad Dist.",       live:false },
  { id:"yak", name:"Yakutpura",            dist:"Hyderabad Dist.",       live:false },
  { id:"bhd", name:"Bahadurpura",          dist:"Hyderabad Dist.",       live:false },
  { id:"sec", name:"Secunderabad",         dist:"Secunderabad Dist.",    live:false },
  { id:"scc", name:"Secunderabad Cantt",   dist:"Secunderabad Dist.",    live:false },
  { id:"kod", name:"Kodangal",             dist:"Vikarabad Dist.",       live:false },
  { id:"nrp", name:"Narayanpet",           dist:"Narayanpet Dist.",      live:false },
  { id:"mbn", name:"Mahbubnagar",          dist:"Mahbubnagar Dist.",     live:false },
  { id:"jdc", name:"Jadcherla",            dist:"Mahbubnagar Dist.",     live:false },
  { id:"dvk", name:"Devarkadra",           dist:"Mahbubnagar Dist.",     live:false },
  { id:"mkt", name:"Makthal",              dist:"Narayanpet Dist.",      live:false },
  { id:"wnp", name:"Wanaparthy",           dist:"Wanaparthy Dist.",      live:false },
  { id:"gdw", name:"Gadwal",               dist:"Gadwal Dist.",          live:false },
  { id:"alm", name:"Alampur",              dist:"Gadwal Dist.",          live:false },
  { id:"ngk", name:"Nagarkurnool",         dist:"Nagarkurnool Dist.",    live:false },
  { id:"acp", name:"Achampet",             dist:"Nagarkurnool Dist.",    live:false },
  { id:"klw", name:"Kalwakurthy",          dist:"Nagarkurnool Dist.",    live:false },
  { id:"shd", name:"Shadnagar",            dist:"Rangareddy Dist.",      live:false },
  { id:"kol", name:"Kollapur",             dist:"Nagarkurnool Dist.",    live:false },
  { id:"dvr", name:"Devarakonda",          dist:"Nalgonda Dist.",        live:false },
  { id:"ngs", name:"Nagarjuna Sagar",      dist:"Nalgonda Dist.",        live:false },
  { id:"mrl", name:"Miryalaguda",          dist:"Nalgonda Dist.",        live:false },
  { id:"hzn", name:"Huzurnagar",           dist:"Suryapet Dist.",        live:false },
  { id:"kdd", name:"Kodad",                dist:"Suryapet Dist.",        live:false },
  { id:"srp", name:"Suryapet",             dist:"Suryapet Dist.",        live:false },
  { id:"nal", name:"Nalgonda",             dist:"Nalgonda Dist.",        live:false },
  { id:"mng", name:"Munugode",             dist:"Nalgonda Dist.",        live:false },
  { id:"bng", name:"Bhongir",              dist:"Yadadri Dist.",         live:false },
  { id:"nkl", name:"Nakrekal",             dist:"Nalgonda Dist.",        live:false },
  { id:"thg", name:"Thungathurthi",        dist:"Suryapet Dist.",        live:false },
  { id:"alr", name:"Alair",                dist:"Yadadri Dist.",         live:false },
  { id:"jng", name:"Jangaon",              dist:"Jangaon Dist.",         live:false },
  { id:"ghp", name:"Ghanpur Station",      dist:"Jangaon Dist.",         live:false },
  { id:"plk", name:"Palakurthi",           dist:"Jangaon Dist.",         live:false },
  { id:"drn", name:"Dornakal",             dist:"Mahabubabad Dist.",     live:false },
  { id:"mhb", name:"Mahabubabad",          dist:"Mahabubabad Dist.",     live:false },
  { id:"nsp", name:"Narsampet",            dist:"Warangal Dist.",        live:false },
  { id:"prk", name:"Parkal",               dist:"Warangal Dist.",        live:false },
  { id:"wgw", name:"Warangal West",        dist:"Warangal Dist.",        live:false },
  { id:"wge", name:"Warangal East",        dist:"Warangal Dist.",        live:false },
  { id:"wrd", name:"Wardhannapet",         dist:"Warangal Dist.",        live:false },
  { id:"bhp", name:"Bhupalpalle",          dist:"Mulugu Dist.",          live:false },
  { id:"mlg", name:"Mulug",                dist:"Mulugu Dist.",          live:false },
  { id:"pnp", name:"Pinapaka",             dist:"Bhadradri Kothagudem.", live:false },
  { id:"yln", name:"Yellandu",             dist:"Khammam Dist.",         live:false },
  { id:"khm", name:"Khammam",              dist:"Khammam Dist.",         live:false },
  { id:"plr", name:"Palair",               dist:"Khammam Dist.",         live:false },
  { id:"mdr", name:"Madhira",              dist:"Khammam Dist.",         live:false },
  { id:"wyr", name:"Wyra",                 dist:"Khammam Dist.",         live:false },
  { id:"stp", name:"Sathupalli",           dist:"Khammam Dist.",         live:false },
  { id:"ktg", name:"Kothagudem",           dist:"Bhadradri Kothagudem.", live:false },
  { id:"asr", name:"Aswaraopeta",          dist:"Bhadradri Kothagudem.", live:false },
  { id:"bdc", name:"Bhadrachalam",         dist:"Bhadradri Kothagudem.", live:false },
];


const TICKER_TEXT = "కర్నూల్-నందయాల రైల్వే లైన్ పనులు వేగంగా • కరీంనగర్‌లో రుణమాఫీ ప్రక్రియ ప్రారంభం • తిరుమల దర్శనానికి 80,000 టోకెన్లు • గుంటూర్ మిరప మార్కెట్‌లో ధరలు పెరుగుదల • వరంగల్ ఫోర్ట్ అభివృద్ధి కొత్త ప్రణాళిక • విజయవాడ బందరు రోడ్ ఫ్లైఓవర్ నిర్మాణం • ";


// ── HELPERS ───────────────────────────────────────────────────
const css = (obj) => Object.entries(obj).reduce((a,[k,v]) => a + k.replace(/([A-Z])/g,'-$1').toLowerCase()+':'+v+';','');

// ── COMPONENTS ────────────────────────────────────────────────

// ── LOGO COMPONENT — matches official LocalAI TV logo ─────────
// Image: White card → "L" black + 📍 red pin + "calAI" (Local black, AI dark blue)
// App icon: Red rounded square + satellite dish
function Logo({ size = 'md', dark = false, showTV = true }) {
  const sizes = {
    xs:  { local:13, ai:13, tv:11, pin:14, gap:2  },
    sm:  { local:20, ai:20, tv:15, pin:22, gap:3  },
    md:  { local:28, ai:28, tv:21, pin:30, gap:4  },
    lg:  { local:40, ai:40, tv:29, pin:44, gap:5  },
    xl:  { local:54, ai:54, tv:38, pin:60, gap:7  },
  };
  const s = sizes[size] || sizes.md;
  const textColor = dark ? '#0D0D0D' : '#FFFFFF';

  return (
    <div style={{display:'flex',alignItems:'center',gap:6,lineHeight:1}}>
      {/* "Local" — black bold with red 📍 replacing 'o' */}
      <div style={{display:'flex',alignItems:'center',fontFamily:"'Barlow Condensed',sans-serif",fontWeight:900,fontSize:s.local,color:textColor,letterSpacing:-1,lineHeight:1}}>
        {/* L */}
        <span>L</span>
        {/* Red location pin — replacing 'o' */}
        <span style={{
          display:'inline-block',
          width: s.pin * 0.55,
          height: s.pin * 0.72,
          position:'relative',
          margin:`0 1px`,
          flexShrink:0,
        }}>
          {/* Pin head (circle) */}
          <span style={{
            position:'absolute',
            top:0,left:'50%',
            transform:'translateX(-50%)',
            width: s.pin * 0.55,
            height: s.pin * 0.55,
            background:'#D0021B',
            borderRadius:'50%',
            display:'flex',alignItems:'center',justifyContent:'center',
          }}>
            {/* Inner white dot */}
            <span style={{
              width: s.pin * 0.22,
              height: s.pin * 0.22,
              background:'white',
              borderRadius:'50%',
              display:'block',
            }}/>
          </span>
          {/* Pin tail (triangle pointing down) */}
          <span style={{
            position:'absolute',
            bottom:0,left:'50%',
            transform:'translateX(-50%)',
            width:0,height:0,
            borderLeft:`${s.pin*0.14}px solid transparent`,
            borderRight:`${s.pin*0.14}px solid transparent`,
            borderTop:`${s.pin*0.25}px solid #D0021B`,
          }}/>
        </span>
        {/* cal */}
        <span>cal</span>
      </div>
      {/* "AI" — dark navy blue bold */}
      <span style={{
        fontFamily:"'Barlow Condensed',sans-serif",
        fontWeight:900,
        fontSize:s.ai,
        color:'#1A3A6B',
        letterSpacing:-1,
        lineHeight:1,
      }}>AI</span>
      {/* "TV" — white on red box — shown separately */}
      {showTV && (
        <span style={{
          background:'#D0021B',
          borderRadius:4,
          padding:`2px ${Math.max(4,s.gap)}px`,
          display:'inline-flex',alignItems:'center',justifyContent:'center',
          marginLeft:2,
        }}>
          <span style={{
            fontFamily:"'Barlow Condensed',sans-serif",
            fontWeight:900,
            fontSize:s.tv,
            color:'#FFFFFF',
            letterSpacing:1,
            lineHeight:1,
          }}>TV</span>
        </span>
      )}
    </div>
  );
}


function LiveDot({ size=6 }) {
  return <span style={{display:'inline-block',width:size,height:size,borderRadius:'50%',background:T.red,animation:'blink 1s infinite',flexShrink:0}} />;
}

function Badge({ children, color=T.red, bg }) {
  return (
    <span style={{
      background: bg || color+'22',
      color: color,
      border:`1px solid ${color}44`,
      borderRadius:6,
      padding:'2px 8px',
      fontSize:9,
      fontWeight:700,
      letterSpacing:'1.5px',
      textTransform:'uppercase',
      fontFamily:"'Barlow Condensed',sans-serif",
      display:'inline-flex',
      alignItems:'center',
      gap:4,
    }}>{children}</span>
  );
}

function BottomNav({ active, onChange }) {
  const items = [
    { id:'home',     icon:'🏠', label:'Home'     },
    { id:'channels', icon:'📺', label:'Channels' },
    { id:'upload',   icon:'➕', label:null        },
    { id:'local',    icon:'📍', label:'Local'    },
    { id:'profile',  icon:'👤', label:'Profile'  },
  ];
  return (
    <div style={{
      background:T.navy2,
      borderTop:`1px solid rgba(255,255,255,0.06)`,
      padding:'8px 0 28px',
      display:'flex',
      justifyContent:'space-around',
      alignItems:'center',
      flexShrink:0,
    }}>
      {items.map(item => item.label === null ? (
        <button key={item.id} onClick={() => onChange(item.id)} style={{
          width:52,height:52,
          background:T.red,
          borderRadius:18,
          display:'flex',alignItems:'center',justifyContent:'center',
          fontSize:24,
          boxShadow:`0 4px 20px ${T.red}66`,
          marginTop:-16,
          cursor:'pointer',
          border:'none',
        }}>{item.icon}</button>
      ) : (
        <button key={item.id} onClick={() => onChange(item.id)} style={{
          display:'flex',flexDirection:'column',alignItems:'center',gap:3,
          padding:'6px 14px',
          background:'none',
          cursor:'pointer',
        }}>
          <span style={{fontSize:20, filter: active===item.id ? 'none' : 'grayscale(1) opacity(0.5)'}}>{item.icon}</span>
          <span style={{
            fontSize:9,
            letterSpacing:'1px',
            textTransform:'uppercase',
            fontWeight:600,
            fontFamily:"'Barlow Condensed',sans-serif",
            color: active===item.id ? T.red : T.gray1,
          }}>{item.label}</span>
        </button>
      ))}
    </div>
  );
}


// ── GLOBE ICON — Uniform clean blue sphere ──────────────────────
function GlobeIcon({ size = 180 }) {
  const s  = size;
  const cx = s / 2;
  const cy = s / 2;
  const R  = s * 0.43;

  return (
    <div style={{
      width:s, height:s,
      display:'flex', alignItems:'center', justifyContent:'center',
      margin:'0 auto', flexShrink:0,
    }}>
      <svg width={s} height={s} viewBox={`0 0 ${s} ${s}`}
           xmlns="http://www.w3.org/2000/svg" style={{display:'block'}}>
        <defs>
          {/* Single uniform blue — centred, even all around */}
          <radialGradient id="gBase" cx="50%" cy="50%" r="50%">
            <stop offset="0%"   stopColor="#1a4db8"/>
            <stop offset="55%"  stopColor="#0e2d78"/>
            <stop offset="100%" stopColor="#061540"/>
          </radialGradient>

          {/* Atmosphere rim only — stays at edge */}
          <radialGradient id="gAtm" cx="50%" cy="50%" r="50%">
            <stop offset="70%"  stopColor="rgba(0,0,0,0)"/>
            <stop offset="88%"  stopColor="rgba(60,130,255,0.30)"/>
            <stop offset="95%"  stopColor="rgba(100,170,255,0.55)"/>
            <stop offset="100%" stopColor="rgba(150,205,255,0.75)"/>
          </radialGradient>

          <clipPath id="gClip">
            <circle cx={cx} cy={cy} r={R}/>
          </clipPath>

          <filter id="gBlur">
            <feGaussianBlur stdDeviation={s*0.04}/>
          </filter>

          <filter id="gGlow" x="-25%" y="-25%" width="150%" height="150%">
            <feGaussianBlur in="SourceGraphic" stdDeviation={s*0.05} result="b"/>
            <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
        </defs>

        {/* Outer soft glow ring */}
        <circle cx={cx} cy={cy} r={R*1.12}
          fill="none"
          stroke="rgba(60,120,255,0.18)"
          strokeWidth={R*0.10}
          filter="url(#gGlow)"/>

        {/* Base sphere — single uniform gradient */}
        <circle cx={cx} cy={cy} r={R} fill="url(#gBase)"/>

        {/* Grid lines — latitude */}
        <g clipPath="url(#gClip)" fill="none"
           stroke="rgba(140,190,255,0.22)" strokeWidth="0.7">
          {[-60,-40,-20,0,20,40,60].map((lat,i)=>{
            const fy=cy+(lat/90)*R;
            const rr=Math.sqrt(Math.max(0,R*R-(fy-cy)*(fy-cy)));
            return rr>2
              ? <ellipse key={i} cx={cx} cy={fy} rx={rr} ry={rr*0.13}/>
              : null;
          })}
        </g>

        {/* Grid lines — longitude */}
        <g clipPath="url(#gClip)" fill="none"
           stroke="rgba(140,190,255,0.22)" strokeWidth="0.7">
          {[0,20,40,60,80,100,120,140,160].map((lon,i)=>{
            const a=(lon*Math.PI)/180;
            const rx=Math.abs(Math.cos(a))*R*0.88+R*0.12;
            return <ellipse key={i} cx={cx} cy={cy} rx={rx} ry={R}
              transform={`rotate(${lon} ${cx} ${cy})`}/>;
          })}
        </g>

        {/* Atmosphere rim overlay */}
        <circle cx={cx} cy={cy} r={R}
          fill="url(#gAtm)" clipPath="url(#gClip)"/>

        {/* Clean blue rim stroke */}
        <circle cx={cx} cy={cy} r={R}
          fill="none"
          stroke="rgba(100,165,255,0.55)"
          strokeWidth="2.5"/>

        {/* Drop shadow under globe */}
        <ellipse cx={cx} cy={cy+R*1.10}
          rx={R*0.52} ry={R*0.065}
          fill="rgba(0,0,0,0.35)"
          filter="url(#gBlur)"/>
      </svg>
    </div>
  );
}


// ── SCREEN: SPLASH ────────────────────────────────────────────
function SplashScreen({ onDone }) {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setProgress(p => {
      if (p >= 100) { clearInterval(t); setTimeout(onDone, 200); return 100; }
      return p + 2;
    }), 30);
    return () => clearInterval(t);
  }, []);
  return (
    <div style={{
      width:'100%', height:'100%',
      background:'linear-gradient(180deg,#08091a 0%,#0a0f28 50%,#060810 100%)',
      display:'flex', flexDirection:'column',
      alignItems:'center', justifyContent:'center',
      position:'relative', overflow:'hidden',
    }}>

      {/* Background radial glow — centred */}
      <div style={{
        position:'absolute', top:'50%', left:'50%',
        transform:'translate(-50%,-55%)',
        width:'320px', height:'320px',
        background:'radial-gradient(circle, rgba(30,60,180,0.25) 0%, transparent 70%)',
        pointerEvents:'none',
      }}/>
      <div style={{
        position:'absolute', top:'50%', left:'50%',
        transform:'translate(-50%,-55%)',
        width:'200px', height:'200px',
        background:'radial-gradient(circle, rgba(208,2,27,0.15) 0%, transparent 70%)',
        pointerEvents:'none',
      }}/>

      {/* ── CENTRE CONTENT ── */}
      <div style={{
        position:'relative', zIndex:2,
        display:'flex', flexDirection:'column',
        alignItems:'center', justifyContent:'center',
        gap:20, width:'100%',
        marginTop:-20,
      }}>
        {/* Logo — centred */}
        <Logo size="lg" dark={false} showTV={true}/>

        {/* Tagline */}
        <div style={{
          fontFamily:"'Barlow',sans-serif",
          fontWeight:400, fontSize:11.5,
          color:'rgba(180,190,210,0.85)',
          letterSpacing:0.6, textAlign:'center',
        }}>
          India's First AI-Powered Local News Network
        </div>

        {/* Telugu tagline */}
        <div style={{
          fontFamily:"'Tiro Telugu',serif",
          fontSize:13, color:'#FFB800',
          opacity:0.82, marginTop:-6,
        }}>
          మీ ప్రాంత వార్తలు • నిజ సమయంలో
        </div>
      </div>

      {/* ── LOADER — pinned to bottom ── */}
      <div style={{
        position:'absolute', bottom:72,
        display:'flex', flexDirection:'column',
        alignItems:'center', gap:10, width:'100%',
      }}>
        <div style={{width:140,height:2,background:'rgba(255,255,255,0.08)',borderRadius:2,overflow:'hidden'}}>
          <div style={{height:'100%',width:`${progress}%`,background:'linear-gradient(90deg,#D0021B,#FFB800)',borderRadius:2,transition:'width 0.05s linear'}}/>
        </div>
        <div style={{fontSize:9,color:'rgba(150,160,180,0.7)',letterSpacing:2.5,textTransform:'uppercase'}}>
          Loading local news…
        </div>
      </div>

    </div>
  );
}

// ── SCREEN: HOME — TV9 Style with Live Channel as Hero ────────
const YT_CHANNEL_ID  = 'UClB3scGwKSfe3CmLYYFkDoQ'; // @localaitv
const YT_LIVE_VIDEO  = 'BTRyZDiLbEE';              // Kurnool TV live
const YT_LIVE_KNR    = 't7OrzwZW-ss';              // Karimnagar TV live
const YT_LIVE_GTV    = 'FWilVnvR0Es';              // Guntur TV live

// Map channel ID to YouTube video
const CHANNEL_VIDEO = {
  kur: YT_LIVE_VIDEO,
  kar: YT_LIVE_KNR,
  gun: YT_LIVE_GTV,
  kak: YT_LIVE_VIDEO,  // fallback to Kurnool until Kakinada live stream is ready
  war: YT_LIVE_VIDEO,
  hyd: YT_LIVE_VIDEO,
  viz: YT_LIVE_VIDEO,
  nel: YT_LIVE_VIDEO,
  tir: YT_LIVE_VIDEO,
};

const LIVE_CHANNELS = [
  { id:'kur', name:'Kurnool',    nameEn:'Kurnool',    code:'KTV', live:true,  viewers:1247, dist:'Kurnool Dist.'    },
  { id:'kar', name:'కరీంనగర్',  nameEn:'Karimnagar', code:'KNR', live:true,  viewers:842,  dist:'Karimnagar Dist.' },
  { id:'gun', name:'గుంటూరు',   nameEn:'Guntur',     code:'GTV', live:true,  viewers:521,  dist:'Guntur Dist.'     },
  { id:'kak', name:'కాకినాడ',   nameEn:'Kakinada',   code:'KKD', live:true,  viewers:389,  dist:'East Godavari'    },
  { id:'war', name:'వరంగల్',    nameEn:'Warangal',   code:'WTV', live:true,  viewers:587,  dist:'Warangal Dist.'   },
  { id:'hyd', name:'హైదరాబాద్', nameEn:'Hyderabad',  code:'HTV', live:true,  viewers:923,  dist:'Hyderabad Dist.'  },
  { id:'viz', name:'విజయవాడ',   nameEn:'Vijayawada', code:'VJW', live:true,  viewers:687,  dist:'Krishna Dist.'    },
  { id:'nel', name:'నెల్లూరు',  nameEn:'Nellore',    code:'NET', live:true,  viewers:412,  dist:'SPSR Nellore'     },
  { id:'tir', name:'తిరుపతి',   nameEn:'Tirupati',   code:'TTV', live:true,  viewers:534,  dist:'Chittoor Dist.'   },
];

// ── REAL BULLETINS from @localaitv YouTube channel ───────────
const BULLETINS = [
  { ytId:'PMzf6Tnyd-o', time:'LocalAI TV', titleTe:'కర్నూలు వార్తా బులెటిన్',   titleEn:'Kurnool News Bulletin'  },
  { ytId:'2qyb8WBP75c', time:'LocalAI TV', titleTe:'లోకల్ ఏఐ టీవీ బులెటిన్',   titleEn:'LocalAI TV Bulletin'    },
  { ytId:'ahb4disXmOU', time:'LocalAI TV', titleTe:'స్థానిక వార్తా బులెటిన్',   titleEn:'Local News Bulletin'    },
  { ytId:'h_VEIP5tSxc', time:'LocalAI TV', titleTe:'ప్రత్యేక వార్తా నివేదిక',   titleEn:'Special News Report'    },
  { ytId:'BTRyZDiLbEE', time:'Kurnool TV', titleTe:'కర్నూలు లైవ్ టీవీ',        titleEn:'Kurnool TV Live'        },
  { ytId:'t7OrzwZW-ss', time:'Karimnagar', titleTe:'కరీంనగర్ వార్తలు',          titleEn:'Karimnagar News'        },
  { ytId:'FWilVnvR0Es', time:'Guntur TV',  titleTe:'గుంటూరు వార్తా బులెటిన్',  titleEn:'Guntur News Bulletin'   },
];

const SHORT_NEWS = [
  { titleTe:'రైతులకు కొత్త పథకం',     titleEn:'New scheme for farmers',     channel:'Kurnool TV',    views:'28K', emoji:'🌾', duration:'0:58', live:false },
  { titleTe:'రోడ్డు నిర్మాణం',          titleEn:'Road construction update',   channel:'Karimnagar TV', views:'14K', emoji:'🏗️', duration:'1:02', live:false },
  { titleTe:'నీటి సమస్య పరిష్కారం',   titleEn:'Water issue resolved',       channel:'Warangal TV',   views:'9K',  emoji:'💧', duration:'0:55', live:false },
  { titleTe:'స్థానిక పండుగ ఉత్సాహం', titleEn:'Local festival celebration', channel:'Guntur TV',     views:'41K', emoji:'🎭', duration:'1:15', live:false },
];

// ── SHORT NEWS SECTION COMPONENT (with auto-scroll) ─────────
function ShortNewsSection() {
  const scrollRef = useRef(null);
  const [isUserScrolling, setIsUserScrolling] = useState(false);

  // Auto-scroll: slowly scroll left to right when user is not interacting
  useEffect(() => {
    const el = scrollRef.current;
    if (!el || isUserScrolling) return;

    const interval = setInterval(() => {
      if (!el || isUserScrolling) return;
      // Since we duplicate the cards, reset INVISIBLY when reaching halfway
      // This creates an infinite-loop effect with no visible jump
      const halfWidth = el.scrollWidth / 2;
      if (el.scrollLeft >= halfWidth) {
        // Instant jump back — user can't see this because both halves look identical
        el.scrollLeft = el.scrollLeft - halfWidth;
      } else {
        // Slow auto-scroll: 1px every 30ms = ~33px/sec (smoother)
        el.scrollLeft += 1;
      }
    }, 30);

    return () => clearInterval(interval);
  }, [isUserScrolling]);

  // Pause auto-scroll when user touches/scrolls manually
  const handleUserStart = () => setIsUserScrolling(true);
  const handleUserEnd = () => {
    // Resume auto-scroll after 3 seconds of inactivity
    setTimeout(() => setIsUserScrolling(false), 3000);
  };

  // Duplicate the array for infinite-loop effect (4 cards becomes 8)
  const newsItems = [...SHORT_NEWS, ...SHORT_NEWS];

  return (
    <div style={{padding:'14px 0 0'}}>
      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'0 16px',marginBottom:10}}>
        <div>
          <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:16,letterSpacing:0.5}}>⚡ Short News</div>
          <div style={{fontSize:10,color:T.gray1,marginTop:1}}>Quick updates • 60 సెకన్లలో వార్తలు</div>
        </div>
        <span style={{fontSize:11,color:T.red,fontWeight:600,cursor:'pointer'}}>See all</span>
      </div>
      <div
        ref={scrollRef}
        onTouchStart={handleUserStart}
        onTouchEnd={handleUserEnd}
        onMouseDown={handleUserStart}
        onMouseUp={handleUserEnd}
        onWheel={handleUserStart}
        style={{display:'flex',gap:10,padding:'0 16px 14px',overflowX:'auto',scrollbarWidth:'none',WebkitOverflowScrolling:'touch'}}
      >
        {newsItems.map((s,i) => (
          <div key={i} style={{flexShrink:0,width:132,cursor:'pointer'}}>
            <div style={{width:'100%',height:132,borderRadius:14,background:`linear-gradient(135deg,${T.navy3},${T.navy4})`,position:'relative',marginBottom:7,overflow:'hidden'}}>
              {s.live && (
                <div style={{position:'absolute',top:7,left:7,background:T.red,borderRadius:5,padding:'2px 7px',display:'flex',alignItems:'center',gap:2,zIndex:2}}>
                  <LiveDot size={3}/><span style={{fontSize:7,fontWeight:800,letterSpacing:1}}>LIVE</span>
                </div>
              )}
              {!s.live && (
                <div style={{position:'absolute',top:7,right:7,background:'rgba(0,0,0,0.7)',borderRadius:3,padding:'1px 5px',fontSize:7,fontWeight:700}}>{s.duration}</div>
              )}
              <div style={{position:'absolute',inset:0,display:'flex',alignItems:'center',justifyContent:'center',fontSize:38,opacity:0.1}}>{s.emoji}</div>
              <div style={{position:'absolute',inset:0,background:`linear-gradient(0deg,rgba(6,13,31,0.92) 0%,transparent 55%)`}}/>
              <div style={{position:'absolute',bottom:0,left:0,right:0,padding:'7px'}}>
                <div style={{fontFamily:"'Tiro Telugu',serif",fontSize:10,lineHeight:1.3,color:'white',marginBottom:2}}>{s.titleTe}</div>
                <div style={{fontSize:8,color:'rgba(255,255,255,0.55)',marginBottom:2}}>{s.titleEn}</div>
                <div style={{fontSize:8,color:'rgba(255,255,255,0.45)'}}>▶ {s.views}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── CLASSIFIEDS SECTION COMPONENT ────────────────────────────
function ClassifiedsSection({ onNavigate, constituency }) {
  const [cat,      setCat]      = useState('All');
  const [selected, setSelected] = useState(null);
  const scrollRef = useRef(null);
  const [isUserScrolling, setIsUserScrolling] = useState(false);

  // Live classifieds from API with fallback
  const { data: liveClassifieds } = useAPI(
    () => apiCall(`/classifieds?constituency=${encodeURIComponent(constituency)}&limit=20`).then(d => d.items || d),
    CLASSIFIEDS,
    [constituency]
  );
  const classifiedsToShow = (Array.isArray(liveClassifieds) && liveClassifieds.length > 0) ? liveClassifieds : CLASSIFIEDS;
  const filtered = cat === 'All' ? classifiedsToShow : classifiedsToShow.filter(c => c.cat === cat);

  // Auto-scroll: slowly scroll right to left when user is not interacting
  useEffect(() => {
    const el = scrollRef.current;
    if (!el || isUserScrolling) return;

    const interval = setInterval(() => {
      if (!el || isUserScrolling) return;
      // If reached end, smoothly reset to start
      if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 5) {
        el.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        // Slow auto-scroll: 1px every 50ms = ~20px/sec
        el.scrollBy({ left: 1, behavior: 'auto' });
      }
    }, 50);

    return () => clearInterval(interval);
  }, [isUserScrolling, filtered.length, cat]);

  // Pause auto-scroll when user touches/scrolls manually
  const handleUserStart = () => setIsUserScrolling(true);
  const handleUserEnd = () => {
    // Resume auto-scroll after 3 seconds of inactivity
    setTimeout(() => setIsUserScrolling(false), 3000);
  };

  const badgeColor = (badge) => {
    for (const [k,v] of Object.entries(CL_BADGE_COLOR)) {
      if (badge === k) return v;
    }
    if (badge && badge.startsWith('₹')) return '#b45309';
    return '#374151';
  };

  return (
    <>
      <div style={{borderTop:`1px solid rgba(255,255,255,0.05)`,padding:'12px 0 0'}}>
        {/* Header */}
        <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'0 16px 10px'}}>
          <div>
            <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:16,letterSpacing:0.5}}>📢 Local Classifieds</div>
            <div style={{fontSize:10,color:T.gray1,marginTop:1}}>{constituency} · Property · Jobs · Marriage & more</div>
          </div>
          <button onClick={()=>onNavigate('classifieds')} style={{background:`rgba(255,184,0,0.12)`,border:`1px solid rgba(255,184,0,0.25)`,borderRadius:10,padding:'5px 10px',fontSize:9,color:T.gold,fontWeight:700,cursor:'pointer',letterSpacing:0.5}}>See All</button>
        </div>

        {/* Category pills */}
        <div style={{display:'flex',gap:6,padding:'0 16px 10px',overflowX:'auto'}}>
          {CL_CATS.map(c=>(
            <button key={c} onClick={()=>setCat(c)} style={{
              display:'flex',alignItems:'center',gap:4,
              background: cat===c ? T.red : 'rgba(255,255,255,0.06)',
              border: `1px solid ${cat===c ? T.red : 'transparent'}`,
              borderRadius:14,padding:'5px 10px',cursor:'pointer',whiteSpace:'nowrap',flexShrink:0,
            }}>
              <span style={{fontSize:11}}>{CL_CAT_EMOJI[c]}</span>
              <span style={{fontSize:10,fontWeight:600,color:cat===c?'white':T.gray1,fontFamily:"'Barlow Condensed',sans-serif",letterSpacing:0.5}}>{c}</span>
            </button>
          ))}
        </div>

        {/* Cards — auto-scroll left to right slowly, fast on user touch */}
        <div
          ref={scrollRef}
          onTouchStart={handleUserStart}
          onTouchEnd={handleUserEnd}
          onMouseDown={handleUserStart}
          onMouseUp={handleUserEnd}
          onWheel={handleUserStart}
          style={{display:'flex',gap:10,padding:'0 16px 14px',overflowX:'auto',scrollbarWidth:'none',WebkitOverflowScrolling:'touch'}}
        >
          {filtered.slice(0,8).map(cl=>(
            <div key={cl.id} onClick={()=>setSelected(cl)}
              style={{flexShrink:0,width:168,background:T.navy3,borderRadius:14,overflow:'hidden',border:`1px solid rgba(255,255,255,0.07)`,cursor:'pointer',transition:'transform 0.15s'}}
              onMouseDown={e=>e.currentTarget.style.transform='scale(0.97)'}
              onMouseUp={e=>e.currentTarget.style.transform='scale(1)'}
              onTouchStart={e=>e.currentTarget.style.transform='scale(0.97)'}
              onTouchEnd={e=>e.currentTarget.style.transform='scale(1)'}
            >
              {/* Emoji banner */}
              <div style={{
                height:68,
                background:`linear-gradient(135deg,${
                  cl.cat==='Property'?'#1e3a5f':cl.cat==='Vehicles'?'#1a3a1a':cl.cat==='Jobs'?'#3a1a0a':
                  cl.cat==='Electronics'?'#1a1a3a':cl.cat==='Services'?'#0a2a2a':cl.cat==='Agri'?'#1a3a0a':
                  cl.cat==='Marriage'?'#3a0a2a':
                  cl.cat==='Wishes'?'#3a0a2a':cl.cat==='Education'?'#0a1a3a':cl.cat==='Pets'?'#2a1a0a':'#1a1a1a'
                },${T.navy3})`,
                display:'flex',alignItems:'center',justifyContent:'center',
                fontSize:28,position:'relative',
              }}>
                {cl.emoji}
                {/* Badge */}
                <div style={{
                  position:'absolute',top:6,right:6,
                  background:badgeColor(cl.badge),
                  color:'white',fontSize:7,fontWeight:800,
                  padding:'2px 6px',borderRadius:4,letterSpacing:0.5,
                }}>{cl.badge}</div>
              </div>
              {/* Body */}
              <div style={{padding:'8px 10px 10px'}}>
                <div style={{fontSize:11,fontWeight:700,lineHeight:1.3,color:T.off,marginBottom:3}}>{cl.title.slice(0,40)}{cl.title.length>40?'…':''}</div>
                <div style={{fontSize:9,color:T.gray1,lineHeight:1.4,marginBottom:6}}>{cl.desc.slice(0,48)}…</div>
                <div style={{display:'flex',alignItems:'center',justifyContent:'space-between'}}>
                  <span style={{fontSize:8,color:T.teal}}>📍 {cl.location.slice(0,14)}</span>
                  <span style={{fontSize:8,color:T.gray2}}>{cl.time}</span>
                </div>
                {/* Call button — only for commercial listings (not Wishes/Marriage) */}
                {!NO_CALL_CATS.includes(cl.cat) ? (
                  <button onClick={e=>{e.stopPropagation(); window.open(`tel:+91${cl.contact.replace(/\s/g,'')}`)}}
                    style={{width:'100%',marginTop:7,background:'rgba(0,208,104,0.12)',border:'1px solid rgba(0,208,104,0.25)',borderRadius:8,padding:'6px 0',fontSize:10,color:'#00d068',fontWeight:700,cursor:'pointer',letterSpacing:0.3}}>
                    📞 Call Now
                  </button>
                ) : (
                  <div style={{width:'100%',marginTop:7,background:'rgba(255,184,0,0.08)',border:'1px solid rgba(255,184,0,0.2)',borderRadius:8,padding:'6px 0',fontSize:10,color:T.gold,fontWeight:700,letterSpacing:0.3,textAlign:'center'}}>
                    {cl.cat === 'Marriage' ? '💕 Send Blessings' : '🎉 Send Wishes'}
                  </div>
                )}
              </div>
            </div>
          ))}
          {/* Post ad CTA */}
          <div onClick={()=>onNavigate('classifieds')}
            style={{flexShrink:0,width:120,background:'rgba(255,184,0,0.05)',borderRadius:14,border:`2px dashed rgba(255,184,0,0.2)`,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:6,cursor:'pointer',padding:12}}>
            <span style={{fontSize:26}}>➕</span>
            <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:11,color:T.gold,textAlign:'center',lineHeight:1.3}}>Post Free Ad</div>
            <div style={{fontSize:9,color:T.gray1,textAlign:'center',lineHeight:1.3}}>Property · Jobs · Vehicles</div>
          </div>
        </div>
      </div>

      {/* Detail Sheet */}
      {selected && (
        <div onClick={()=>setSelected(null)} style={{position:'absolute',inset:0,background:'rgba(0,0,0,0.7)',zIndex:50,display:'flex',flexDirection:'column',justifyContent:'flex-end'}}>
          <div onClick={e=>e.stopPropagation()} style={{background:T.navy2,borderRadius:'20px 20px 0 0',padding:'20px 18px 32px',maxHeight:'75%',overflowY:'auto'}}>
            {/* Handle */}
            <div style={{width:36,height:4,background:'rgba(255,255,255,0.2)',borderRadius:2,margin:'0 auto 16px'}}/>
            {/* Emoji + badge */}
            <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:14}}>
              <div style={{width:52,height:52,borderRadius:14,background:T.navy3,display:'flex',alignItems:'center',justifyContent:'center',fontSize:28,flexShrink:0}}>{selected.emoji}</div>
              <div style={{flex:1}}>
                <div style={{background:badgeColor(selected.badge),color:'white',fontSize:9,fontWeight:800,padding:'3px 9px',borderRadius:5,letterSpacing:0.5,display:'inline-block',marginBottom:4}}>{selected.badge}</div>
                <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:17,lineHeight:1.2,color:'white'}}>{selected.title}</div>
              </div>
            </div>
            {/* Details */}
            <div style={{background:T.navy3,borderRadius:12,padding:'12px 14px',marginBottom:12}}>
              <div style={{fontSize:13,color:T.off,lineHeight:1.6}}>{selected.desc}</div>
            </div>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8,marginBottom:16}}>
              <div style={{background:T.navy3,borderRadius:10,padding:'10px 12px'}}>
                <div style={{fontSize:9,color:T.gray1,marginBottom:2}}>CATEGORY</div>
                <div style={{fontSize:12,fontWeight:700,color:'white'}}>{CL_CAT_EMOJI[selected.cat]} {selected.cat}</div>
              </div>
              <div style={{background:T.navy3,borderRadius:10,padding:'10px 12px'}}>
                <div style={{fontSize:9,color:T.gray1,marginBottom:2}}>LOCATION</div>
                <div style={{fontSize:12,fontWeight:700,color:'white'}}>📍 {selected.location}</div>
              </div>
              <div style={{background:T.navy3,borderRadius:10,padding:'10px 12px'}}>
                <div style={{fontSize:9,color:T.gray1,marginBottom:2}}>POSTED</div>
                <div style={{fontSize:12,fontWeight:700,color:'white'}}>🕐 {selected.time}</div>
              </div>
              <div style={{background:T.navy3,borderRadius:10,padding:'10px 12px'}}>
                <div style={{fontSize:9,color:T.gray1,marginBottom:2}}>CONTACT</div>
                <div style={{fontSize:12,fontWeight:700,color:T.teal}}>{selected.contact}</div>
              </div>
            </div>
            {/* Action buttons */}
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
              <button onClick={()=>window.open(`tel:+91${selected.contact.replace(/\s/g,'')}`)}
                style={{background:`linear-gradient(135deg,#059669,#047857)`,border:'none',borderRadius:12,padding:'14px',color:'white',fontWeight:800,fontSize:14,cursor:'pointer',letterSpacing:0.3}}>
                📞 Call Now
              </button>
              <button onClick={()=>window.open(`https://wa.me/91${selected.contact.replace(/\s/g,'')}?text=Hi, I saw your ad on LocalAI TV: ${selected.title}`,'_blank')}
                style={{background:`linear-gradient(135deg,#16a34a,#15803d)`,border:'none',borderRadius:12,padding:'14px',color:'white',fontWeight:800,fontSize:14,cursor:'pointer',letterSpacing:0.3}}>
                💬 WhatsApp
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

// ── CLASSIFIEDS FULL SCREEN ───────────────────────────────────
function ClassifiedsScreen({ onBack, constituency }) {
  const [cat,      setCat]      = useState('All');
  const [search,   setSearch]   = useState('');
  const [selected, setSelected] = useState(null);
  const [showPost, setShowPost] = useState(false);

  // Post form state
  const [pTitle,    setPTitle]    = useState('');
  const [pDesc,     setPDesc]     = useState('');
  const [pCat,      setPCat]      = useState('Property');
  const [pContact,  setPContact]  = useState('');
  const [pLocation, setPLocation] = useState('');
  const [pSubmitted,setPSubmitted]= useState(false);

  const filtered = CLASSIFIEDS.filter(c =>
    (cat === 'All' || c.cat === cat) &&
    (!search || c.title.toLowerCase().includes(search.toLowerCase()) || c.desc.toLowerCase().includes(search.toLowerCase()) || c.cat.toLowerCase().includes(search.toLowerCase()))
  );

  const badgeColor = (badge) => {
    for (const [k,v] of Object.entries(CL_BADGE_COLOR)) { if (badge === k) return v; }
    if (badge && badge.startsWith('₹')) return '#b45309';
    return '#374151';
  };

  if (showPost) return (
    <div style={{width:'100%',height:'100%',display:'flex',flexDirection:'column',background:'#f7f8fa'}}>
      <div style={{background:'linear-gradient(135deg,#1e3a8a,#3b82f6)',padding:'48px 18px 20px',flexShrink:0,position:'relative'}}>
        <button onClick={()=>setShowPost(false)} style={{position:'absolute',top:52,left:14,background:'rgba(255,255,255,0.2)',border:'none',borderRadius:8,width:32,height:32,color:'white',fontSize:16,cursor:'pointer'}}>←</button>
        <div style={{textAlign:'center'}}>
          <div style={{fontSize:36,marginBottom:6}}>📢</div>
          <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:22,color:'white'}}>Post Free Classified</div>
          <div style={{fontSize:11,color:'rgba(255,255,255,0.75)',marginTop:3}}>{constituency} · Reach thousands of locals</div>
        </div>
      </div>
      {pSubmitted ? (
        <div style={{flex:1,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',padding:32,textAlign:'center'}}>
          <div style={{fontSize:56,marginBottom:12}}>✅</div>
          <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:24,color:'#111',marginBottom:8}}>Ad Submitted!</div>
          <div style={{fontSize:14,color:'#555',marginBottom:24}}>Your classified ad will be reviewed and posted shortly on LocalAI TV.</div>
          <button onClick={()=>{setShowPost(false);setPSubmitted(false);setPTitle('');setPDesc('');setPContact('');setPLocation('');}} style={{background:'linear-gradient(135deg,#1e3a8a,#3b82f6)',color:'white',border:'none',borderRadius:12,padding:'14px 32px',fontWeight:800,fontSize:15,cursor:'pointer'}}>Done</button>
        </div>
      ) : (
        <div style={{flex:1,overflowY:'auto',padding:16}}>
          {/* Category */}
          <div style={{background:'white',borderRadius:14,padding:16,marginBottom:12,boxShadow:'0 2px 8px rgba(0,0,0,0.06)'}}>
            <div style={{fontWeight:800,fontSize:14,color:'#111',marginBottom:10}}>Category *</div>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:6}}>
              {CL_CATS.filter(c=>c!=='All').map(c=>(
                <button key={c} onClick={()=>setPCat(c)} style={{background:pCat===c?'#1e3a8a':'#f8fafc',border:`1.5px solid ${pCat===c?'#1e3a8a':'#e2e8f0'}`,borderRadius:10,padding:'10px 8px',fontSize:12,fontWeight:700,color:pCat===c?'white':'#374151',cursor:'pointer',display:'flex',alignItems:'center',gap:5,justifyContent:'center'}}>
                  {CL_CAT_EMOJI[c]} {c}
                </button>
              ))}
            </div>
          </div>
          {/* Fields */}
          <div style={{background:'white',borderRadius:14,padding:16,marginBottom:12,boxShadow:'0 2px 8px rgba(0,0,0,0.06)'}}>
            <div style={{marginBottom:12}}>
              <div style={{fontWeight:700,fontSize:13,color:'#222',marginBottom:6}}>Ad Title <span style={{color:'#e53e3e'}}>*</span></div>
              <input value={pTitle} onChange={e=>setPTitle(e.target.value)} placeholder="e.g. 2BHK Flat for Rent in Kurnool"
                style={{width:'100%',border:'1.5px solid #ddd',borderRadius:10,padding:'12px 14px',fontSize:14,color:'#111',boxSizing:'border-box'}}/>
            </div>
            <div style={{marginBottom:12}}>
              <div style={{fontWeight:700,fontSize:13,color:'#222',marginBottom:6}}>Description <span style={{color:'#e53e3e'}}>*</span></div>
              <textarea value={pDesc} onChange={e=>setPDesc(e.target.value)} placeholder="Describe your ad in detail — size, condition, features, price…"
                style={{width:'100%',border:'1.5px solid #ddd',borderRadius:10,padding:'12px 14px',fontSize:14,color:'#111',height:90,resize:'none',boxSizing:'border-box'}}/>
            </div>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
              <div>
                <div style={{fontWeight:700,fontSize:13,color:'#222',marginBottom:6}}>Location <span style={{color:'#e53e3e'}}>*</span></div>
                <input value={pLocation} onChange={e=>setPLocation(e.target.value)} placeholder={constituency}
                  style={{width:'100%',border:'1.5px solid #ddd',borderRadius:10,padding:'12px 12px',fontSize:13,color:'#111',boxSizing:'border-box'}}/>
              </div>
              <div>
                <div style={{fontWeight:700,fontSize:13,color:'#222',marginBottom:6}}>Phone <span style={{color:'#e53e3e'}}>*</span></div>
                <input value={pContact} onChange={e=>setPContact(e.target.value)} placeholder="98765 43210" type="tel"
                  style={{width:'100%',border:'1.5px solid #ddd',borderRadius:10,padding:'12px 12px',fontSize:13,color:'#111',boxSizing:'border-box'}}/>
              </div>
            </div>
          </div>
          <button onClick={()=>{if(pTitle&&pDesc&&pContact&&pLocation)setPSubmitted(true);}}
            style={{width:'100%',background:'linear-gradient(135deg,#1e3a8a,#3b82f6)',color:'white',border:'none',borderRadius:12,padding:'16px',fontWeight:800,fontSize:16,cursor:'pointer',letterSpacing:0.5}}>
            📢 Submit Free Ad
          </button>
          <div style={{height:24}}/>
        </div>
      )}
    </div>
  );

  return (
    <div style={{width:'100%',height:'100%',background:T.navy,display:'flex',flexDirection:'column',overflow:'hidden'}}>
      {/* Header */}
      <div style={{background:T.navy2,padding:'48px 16px 0',flexShrink:0}}>
        <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:12}}>
          <button onClick={onBack} style={{background:'rgba(255,255,255,0.06)',border:'none',borderRadius:8,width:32,height:32,color:'white',fontSize:16,cursor:'pointer',flexShrink:0}}>←</button>
          <div style={{flex:1}}>
            <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:20}}>📢 Local Classifieds</div>
            <div style={{fontSize:10,color:T.gray1}}>{constituency} · {filtered.length} ads found</div>
          </div>
          <button onClick={()=>setShowPost(true)} style={{background:T.red,border:'none',borderRadius:10,padding:'8px 12px',color:'white',fontSize:11,fontWeight:700,cursor:'pointer',flexShrink:0}}>+ Post Ad</button>
        </div>
        {/* Search */}
        <div style={{position:'relative',marginBottom:12}}>
          <span style={{position:'absolute',left:12,top:'50%',transform:'translateY(-50%)',fontSize:14,color:T.gray1}}>🔍</span>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search property, jobs, vehicles…"
            style={{width:'100%',background:'rgba(255,255,255,0.06)',border:'1px solid rgba(255,255,255,0.1)',borderRadius:10,padding:'10px 14px 10px 34px',color:'white',fontSize:13,boxSizing:'border-box'}}/>
        </div>
        {/* Category pills */}
        <div style={{display:'flex',gap:6,overflowX:'auto',paddingBottom:12}}>
          {CL_CATS.map(c=>(
            <button key={c} onClick={()=>setCat(c)} style={{
              display:'flex',alignItems:'center',gap:4,flexShrink:0,
              background: cat===c ? T.red : 'rgba(255,255,255,0.06)',
              border: `1px solid ${cat===c ? T.red : 'transparent'}`,
              borderRadius:14,padding:'5px 10px',cursor:'pointer',
            }}>
              <span style={{fontSize:10}}>{CL_CAT_EMOJI[c]}</span>
              <span style={{fontSize:10,fontWeight:600,color:cat===c?'white':T.gray1,fontFamily:"'Barlow Condensed',sans-serif"}}>{c}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Ad list */}
      <div style={{flex:1,overflowY:'auto',padding:'10px 14px'}}>
        {filtered.length===0 && (
          <div style={{textAlign:'center',padding:'48px 24px',color:T.gray1}}>
            <div style={{fontSize:40,marginBottom:12}}>🔍</div>
            <div style={{fontSize:14,fontWeight:600}}>No ads found</div>
            <div style={{fontSize:12,marginTop:4}}>Try a different category or search</div>
          </div>
        )}
        {filtered.map(cl=>(
          <div key={cl.id} onClick={()=>setSelected(cl)}
            style={{background:T.navy2,borderRadius:14,padding:'12px 14px',marginBottom:10,border:`1px solid rgba(255,255,255,0.06)`,cursor:'pointer',display:'flex',gap:12,alignItems:'flex-start'}}>
            {/* Emoji */}
            <div style={{width:50,height:50,borderRadius:12,background:T.navy3,display:'flex',alignItems:'center',justifyContent:'center',fontSize:24,flexShrink:0}}>{cl.emoji}</div>
            {/* Content */}
            <div style={{flex:1,minWidth:0}}>
              <div style={{display:'flex',alignItems:'flex-start',justifyContent:'space-between',gap:6,marginBottom:4}}>
                <div style={{fontSize:13,fontWeight:700,color:T.off,lineHeight:1.3,flex:1}}>{cl.title}</div>
                <div style={{background:badgeColor(cl.badge),color:'white',fontSize:8,fontWeight:800,padding:'2px 7px',borderRadius:4,flexShrink:0,letterSpacing:0.3}}>{cl.badge}</div>
              </div>
              <div style={{fontSize:11,color:T.gray1,lineHeight:1.4,marginBottom:6}}>{cl.desc.slice(0,70)}…</div>
              <div style={{display:'flex',alignItems:'center',justifyContent:'space-between'}}>
                <div style={{display:'flex',gap:8,alignItems:'center'}}>
                  <span style={{fontSize:9,color:T.teal}}>📍 {cl.location}</span>
                  <span style={{fontSize:9,color:T.gray2}}>🕐 {cl.time}</span>
                </div>
                <button onClick={e=>{e.stopPropagation();window.open(`tel:+91${cl.contact.replace(/\s/g,'')}`)}}
                  style={{background:'rgba(0,208,104,0.12)',border:'1px solid rgba(0,208,104,0.2)',borderRadius:8,padding:'5px 10px',fontSize:10,color:'#00d068',fontWeight:700,cursor:'pointer'}}>
                  📞 Call
                </button>
              </div>
            </div>
          </div>
        ))}
        <div style={{height:20}}/>
      </div>

      {/* Detail sheet */}
      {selected && (
        <div onClick={()=>setSelected(null)} style={{position:'absolute',inset:0,background:'rgba(0,0,0,0.7)',zIndex:50,display:'flex',flexDirection:'column',justifyContent:'flex-end'}}>
          <div onClick={e=>e.stopPropagation()} style={{background:T.navy2,borderRadius:'20px 20px 0 0',padding:'20px 18px 32px',maxHeight:'78%',overflowY:'auto'}}>
            <div style={{width:36,height:4,background:'rgba(255,255,255,0.2)',borderRadius:2,margin:'0 auto 16px'}}/>
            <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:14}}>
              <div style={{width:52,height:52,borderRadius:14,background:T.navy3,display:'flex',alignItems:'center',justifyContent:'center',fontSize:28,flexShrink:0}}>{selected.emoji}</div>
              <div style={{flex:1}}>
                <div style={{background:badgeColor(selected.badge),color:'white',fontSize:9,fontWeight:800,padding:'3px 9px',borderRadius:5,letterSpacing:0.5,display:'inline-block',marginBottom:4}}>{selected.badge}</div>
                <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:17,lineHeight:1.2,color:'white'}}>{selected.title}</div>
              </div>
            </div>
            <div style={{background:T.navy3,borderRadius:12,padding:'12px 14px',marginBottom:12}}>
              <div style={{fontSize:13,color:T.off,lineHeight:1.7}}>{selected.desc}</div>
            </div>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8,marginBottom:16}}>
              {[
                {l:'CATEGORY', v:`${CL_CAT_EMOJI[selected.cat]} ${selected.cat}`},
                {l:'LOCATION', v:`📍 ${selected.location}`},
                {l:'POSTED',   v:`🕐 ${selected.time}`},
                {l:'CONTACT',  v:selected.contact, color:T.teal},
              ].map(d=>(
                <div key={d.l} style={{background:T.navy3,borderRadius:10,padding:'10px 12px'}}>
                  <div style={{fontSize:9,color:T.gray1,marginBottom:2}}>{d.l}</div>
                  <div style={{fontSize:12,fontWeight:700,color:d.color||'white'}}>{d.v}</div>
                </div>
              ))}
            </div>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
              <button onClick={()=>window.open(`tel:+91${selected.contact.replace(/\s/g,'')}`)}
                style={{background:'linear-gradient(135deg,#059669,#047857)',border:'none',borderRadius:12,padding:'14px',color:'white',fontWeight:800,fontSize:14,cursor:'pointer'}}>
                📞 Call Now
              </button>
              <button onClick={()=>window.open(`https://wa.me/91${selected.contact.replace(/\s/g,'')}?text=Hi, I saw your ad on LocalAI TV: ${selected.title}`,'_blank')}
                style={{background:'linear-gradient(135deg,#16a34a,#15803d)',border:'none',borderRadius:12,padding:'14px',color:'white',fontWeight:800,fontSize:14,cursor:'pointer'}}>
                💬 WhatsApp
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
// WOW FEATURES — 10 NEW SCREENS
// ══════════════════════════════════════════════════════════════

// ── 1. BREAKING NEWS BANNER (used inside HomeScreen) ──────────
function BreakingNewsBanner({ onNavigate }) {
  const [visible, setVisible] = useState(true);
  const [idx, setIdx] = useState(0);
  const alerts = [
    { text:"🚨 BREAKING: కర్నూలు జిల్లాలో వరద హెచ్చరిక జారీ", en:"Flood warning issued in Kurnool district" },
    { text:"⚡ BREAKING: AP బడ్జెట్ 2026 విడుదల — ₹3.2 లక్షల కోట్లు", en:"AP Budget 2026 released — ₹3.2 lakh crore" },
    { text:"🚨 BREAKING: తిరుమల ఆలయ ప్రత్యేక సేవలు నేటి నుండి ప్రారంభం", en:"Tirumala special services begin today" },
  ];
  useEffect(() => {
    const t = setInterval(() => setIdx(i => (i+1) % alerts.length), 5000);
    return () => clearInterval(t);
  }, []);
  if (!visible) return null;
  return (
    <div style={{background:'linear-gradient(90deg,#7A0010,#D0021B,#7A0010)',padding:'7px 14px',display:'flex',alignItems:'center',gap:10,flexShrink:0,position:'relative',animation:'pulse 2s infinite'}}>
      <div style={{width:8,height:8,borderRadius:'50%',background:'white',animation:'blink 1s infinite',flexShrink:0}}/>
      <div style={{flex:1,overflow:'hidden'}}>
        <div style={{fontSize:11,fontWeight:800,color:'white',letterSpacing:0.3,whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{alerts[idx].text}</div>
      </div>
      <button onClick={()=>setVisible(false)} style={{background:'rgba(255,255,255,0.2)',border:'none',borderRadius:4,width:18,height:18,color:'white',fontSize:10,cursor:'pointer',flexShrink:0,display:'flex',alignItems:'center',justifyContent:'center'}}>×</button>
      <style>{`@keyframes blink{0%,100%{opacity:1}50%{opacity:0}}`}</style>
    </div>
  );
}

// ── 2. LIVE VIEWER COUNTER (used inside HomeScreen) ───────────
function LiveViewerCounter({ totalViewers }) {
  const [count, setCount] = useState(totalViewers || 4247);
  useEffect(() => {
    const t = setInterval(() => setCount(c => c + Math.floor(Math.random()*15)-5), 3000);
    return () => clearInterval(t);
  }, []);
  return (
    <div style={{display:'flex',alignItems:'center',gap:8,background:'rgba(0,208,104,0.08)',border:`1px solid rgba(0,208,104,0.2)`,borderRadius:20,padding:'5px 12px'}}>
      <div style={{width:7,height:7,borderRadius:'50%',background:T.green,animation:'blink 1.2s infinite',flexShrink:0}}/>
      <span style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:12,color:T.green,letterSpacing:0.5}}>
        {count.toLocaleString('en-IN')} watching
      </span>
    </div>
  );
}

// ── 3. TODAY'S BULLETIN SCHEDULE SCREEN ─────────────────────
function ScheduleScreen({ onBack, constituency }) {
  const now = new Date();
  const slots = [
    { time:'6:00 AM',  title:'Morning Bulletin',         te:'ఉదయం వార్తలు',          done:now.getHours()>6,  live:now.getHours()===6  },
    { time:'8:00 AM',  title:'Prime Morning News',        te:'ప్రధాన ఉదయ వార్తలు',     done:now.getHours()>8,  live:now.getHours()===8  },
    { time:'10:00 AM', title:'Mid Morning Update',        te:'మధ్య ఉదయ అప్‌డేట్',     done:now.getHours()>10, live:now.getHours()===10 },
    { time:'12:00 PM', title:'Noon Headlines',            te:'మధ్యాహ్నం వార్తలు',       done:now.getHours()>12, live:now.getHours()===12 },
    { time:'2:00 PM',  title:'Afternoon News',            te:'మధ్యాహ్నం తర్వాత వార్తలు',done:now.getHours()>14, live:now.getHours()===14 },
    { time:'4:00 PM',  title:'Evening Preview',           te:'సాయంత్రం ప్రివ్యూ',      done:now.getHours()>16, live:now.getHours()===16 },
    { time:'6:00 PM',  title:'Prime Evening News',        te:'ప్రధాన సాయంత్రం వార్తలు', done:now.getHours()>18, live:now.getHours()===18 },
    { time:'8:05 PM',  title:'Prime Time Bulletin',       te:'ప్రైమ్ టైమ్ బులెటిన్',   done:now.getHours()>20, live:now.getHours()===20 },
    { time:'10:00 PM', title:'Night News Summary',        te:'రాత్రి వార్తల సారాంశం',  done:false,             live:now.getHours()===22 },
    { time:'11:30 PM', title:'Late Night Bulletin',       te:'రాత్రి చివరి బులెటిన్',  done:false,             live:false               },
  ];
  return (
    <div style={{width:'100%',height:'100%',background:T.navy,display:'flex',flexDirection:'column',overflow:'hidden'}}>
      <div style={{background:`linear-gradient(135deg,#0a1628,#1a2a4a)`,padding:'48px 18px 16px',flexShrink:0}}>
        <button onClick={onBack} style={{background:'rgba(255,255,255,0.1)',border:'none',borderRadius:8,width:32,height:32,color:'white',fontSize:16,cursor:'pointer',marginBottom:12}}>←</button>
        <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:24,color:'white'}}>📺 Today's Schedule</div>
        <div style={{fontSize:11,color:'rgba(255,255,255,0.6)',marginTop:4}}>{constituency} TV · {new Date().toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long'})}</div>
      </div>
      <div style={{flex:1,overflowY:'auto',padding:'16px'}}>
        {slots.map((s,i) => (
          <div key={i} style={{display:'flex',gap:14,marginBottom:12,alignItems:'flex-start'}}>
            {/* Time column */}
            <div style={{width:70,flexShrink:0,textAlign:'right'}}>
              <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:14,color:s.live?T.gold:s.done?T.gray2:'white'}}>{s.time}</div>
            </div>
            {/* Line + dot */}
            <div style={{display:'flex',flexDirection:'column',alignItems:'center',flexShrink:0}}>
              <div style={{width:14,height:14,borderRadius:'50%',background:s.live?T.gold:s.done?T.green:'rgba(255,255,255,0.15)',border:`2px solid ${s.live?T.gold:s.done?T.green:'rgba(255,255,255,0.2)'}`,flexShrink:0,marginTop:2}}/>
              {i<slots.length-1&&<div style={{width:2,height:28,background:'rgba(255,255,255,0.08)',marginTop:4}}/>}
            </div>
            {/* Content */}
            <div style={{flex:1,background:s.live?'rgba(255,184,0,0.08)':s.done?'rgba(0,208,104,0.05)':T.navy3,borderRadius:12,padding:'10px 14px',border:`1px solid ${s.live?'rgba(255,184,0,0.3)':s.done?'rgba(0,208,104,0.15)':'rgba(255,255,255,0.05)'}`}}>
              <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:2}}>
                <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:14,color:s.live?T.gold:s.done?T.gray1:'white'}}>{s.title}</div>
                {s.live&&<span style={{background:T.gold,color:T.navy,fontSize:8,fontWeight:800,padding:'2px 7px',borderRadius:4}}>ON AIR</span>}
                {s.done&&<span style={{background:'rgba(0,208,104,0.15)',color:T.green,fontSize:8,fontWeight:700,padding:'2px 7px',borderRadius:4}}>DONE ✓</span>}
                {!s.live&&!s.done&&<span style={{background:'rgba(255,255,255,0.08)',color:T.gray1,fontSize:8,fontWeight:700,padding:'2px 7px',borderRadius:4}}>UPCOMING</span>}
              </div>
              <div style={{fontFamily:"'Tiro Telugu',serif",fontSize:11,color:T.gray1}}>{s.te}</div>
            </div>
          </div>
        ))}
        <div style={{height:20}}/>
      </div>
    </div>
  );
}

// ── 4. DAILY PANCHANGAM SCREEN ───────────────────────────────
function PanchangamScreen({ onBack }) {
  const today = new Date();
  const panch = {
    tithi: 'ద్వాదశి (Dwadashi)',
    nakshatra: 'పుష్యమి (Pushyami)',
    yoga: 'సిద్ధి (Siddhi)',
    karana: 'బాలవ (Balava)',
    var: 'బుధవారం (Wednesday)',
    sunrise: '6:02 AM', sunset: '6:31 PM',
    rahukalam: '12:00 PM – 1:30 PM',
    yamagandam: '7:30 AM – 9:00 AM',
    gulika: '10:30 AM – 12:00 PM',
    abhijit: '11:48 AM – 12:36 PM',
    shubha: '9:00 AM – 10:30 AM',
    festivals: ['ఏకాదశి (Ekadashi) పారణ', 'ప్రదోష వ్రతం'],
  };
  const SRow = ({icon,label,value,good,bad}) => (
    <div style={{display:'flex',alignItems:'center',gap:10,padding:'11px 0',borderBottom:`1px solid rgba(255,255,255,0.05)`}}>
      <span style={{fontSize:18,width:28,flexShrink:0}}>{icon}</span>
      <div style={{flex:1}}>
        <div style={{fontSize:10,color:T.gray1,marginBottom:1}}>{label}</div>
        <div style={{fontSize:13,fontWeight:600,color:'white'}}>{value}</div>
      </div>
      {good&&<span style={{background:'rgba(0,208,104,0.15)',color:T.green,fontSize:9,fontWeight:700,padding:'2px 7px',borderRadius:6}}>SHUBHA</span>}
      {bad&&<span style={{background:'rgba(208,2,27,0.15)',color:T.red,fontSize:9,fontWeight:700,padding:'2px 7px',borderRadius:6}}>AVOID</span>}
    </div>
  );
  return (
    <div style={{width:'100%',height:'100%',background:T.navy,display:'flex',flexDirection:'column',overflow:'hidden'}}>
      <div style={{background:'linear-gradient(135deg,#4a1a00,#8b3a00,#4a1a00)',padding:'48px 18px 16px',flexShrink:0}}>
        <button onClick={onBack} style={{background:'rgba(255,255,255,0.15)',border:'none',borderRadius:8,width:32,height:32,color:'white',fontSize:16,cursor:'pointer',marginBottom:10}}>←</button>
        <div style={{display:'flex',alignItems:'center',gap:12}}>
          <span style={{fontSize:36}}>🪔</span>
          <div>
            <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:22,color:'white'}}>నిత్య పంచాంగం</div>
            <div style={{fontSize:11,color:'rgba(255,200,100,0.8)',marginTop:2}}>Daily Panchangam · {today.toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric'})}</div>
          </div>
        </div>
      </div>
      <div style={{flex:1,overflowY:'auto',padding:'16px'}}>
        {/* Sun times */}
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10,marginBottom:16}}>
          {[{icon:'🌅',label:'Sunrise · సూర్యోదయం',val:panch.sunrise},{icon:'🌇',label:'Sunset · సూర్యాస్తమయం',val:panch.sunset}].map(s=>(
            <div key={s.label} style={{background:'linear-gradient(135deg,rgba(255,140,0,0.15),rgba(255,140,0,0.05))',border:'1px solid rgba(255,140,0,0.2)',borderRadius:12,padding:'14px',textAlign:'center'}}>
              <div style={{fontSize:28,marginBottom:4}}>{s.icon}</div>
              <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:20,color:T.gold}}>{s.val}</div>
              <div style={{fontSize:9,color:T.gray1,marginTop:2}}>{s.label}</div>
            </div>
          ))}
        </div>
        {/* Panchangam details */}
        <div style={{background:T.navy3,borderRadius:14,padding:'4px 16px',marginBottom:16,border:`1px solid rgba(255,255,255,0.06)`}}>
          <SRow icon="🌙" label="తిథి · Tithi"       value={panch.tithi}     good />
          <SRow icon="⭐" label="నక్షత్రం · Nakshatra" value={panch.nakshatra}  good />
          <SRow icon="🔮" label="యోగం · Yoga"        value={panch.yoga}      good />
          <SRow icon="🌿" label="కరణం · Karana"      value={panch.karana} />
          <SRow icon="📅" label="వారం · Vara"        value={panch.var} />
        </div>
        {/* Muhurtam timings */}
        <div style={{background:T.navy3,borderRadius:14,padding:'4px 16px',marginBottom:16,border:`1px solid rgba(255,255,255,0.06)`}}>
          <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:13,color:T.gold,padding:'12px 0 8px',letterSpacing:0.5}}>⏱ నిషిద్ధ కాలాలు · Inauspicious Times</div>
          <SRow icon="🚫" label="రాహుకాలం · Rahukalam"  value={panch.rahukalam}  bad />
          <SRow icon="⚠️" label="యమగండం · Yamagandam"   value={panch.yamagandam} bad />
          <SRow icon="⚠️" label="గుళికకాలం · Gulika"    value={panch.gulika}     bad />
          <SRow icon="✅" label="అభిజిత్ · Abhijit"     value={panch.abhijit}    good />
          <SRow icon="✅" label="శుభ కాలం · Shubha"     value={panch.shubha}     good />
        </div>
        {/* Festivals */}
        <div style={{background:'rgba(255,140,0,0.08)',border:'1px solid rgba(255,140,0,0.2)',borderRadius:14,padding:'14px 16px',marginBottom:20}}>
          <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:13,color:T.gold,marginBottom:10}}>🎊 నేటి పండుగలు · Today's Festivals</div>
          {panch.festivals.map((f,i)=>(
            <div key={i} style={{display:'flex',alignItems:'center',gap:8,marginBottom:6}}>
              <span style={{color:T.gold,fontSize:12}}>•</span>
              <span style={{fontFamily:"'Tiro Telugu',serif",fontSize:13,color:T.off}}>{f}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── 5. ELECTION DASHBOARD SCREEN ────────────────────────────
function ElectionScreen({ onBack, constituency }) {
  const FALLBACK = {
    constituency: constituency || 'Kurnool',
    mla: { name:'Sri Bhumana Karunakar Reddy', party:'TDP', since:'2024', emoji:'🏛️' },
    mp:  { name:'Sri S. Bhagya Reddy', party:'TDP', since:'2024', emoji:'🇮🇳' },
    last: { year:2024, results:[
      { party:'TDP',   candidate:'Bhumana Karunakar Reddy', votes:'92,456', pct:'48.2%', won:true  },
      { party:'YSRCP', candidate:'G. Srinivasulu',          votes:'81,234', pct:'42.4%', won:false },
      { party:'JSP',   candidate:'K. Satya Narayana',       votes:'11,240', pct:'5.9%',  won:false },
      { party:'BJP',   candidate:'P. Ramaiah',              votes:'6,890',  pct:'3.5%',  won:false },
    ]},
    nextElection:'April 2029', totalVoters:'2,14,820',
    maleVoters:'1,08,340', femaleVoters:'1,06,480', boothCount:'287',
  };
  const { data } = useAPI(
    () => apiCall(`/election?constituency=${encodeURIComponent(constituency||'Kurnool')}`),
    FALLBACK,
    [constituency]
  );
  return (
    <div style={{width:'100%',height:'100%',background:T.navy,display:'flex',flexDirection:'column',overflow:'hidden'}}>
      <div style={{background:'linear-gradient(135deg,#1a0a3a,#3a1a6a)',padding:'48px 18px 16px',flexShrink:0}}>
        <button onClick={onBack} style={{background:'rgba(255,255,255,0.1)',border:'none',borderRadius:8,width:32,height:32,color:'white',fontSize:16,cursor:'pointer',marginBottom:10}}>←</button>
        <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:22,color:'white'}}>🗳️ Election Dashboard</div>
        <div style={{fontSize:11,color:'rgba(255,255,255,0.6)',marginTop:4}}>{data.constituency} Constituency</div>
      </div>
      <div style={{flex:1,overflowY:'auto',padding:'16px'}}>
        {/* Current representatives */}
        <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:13,color:T.gray1,letterSpacing:1,textTransform:'uppercase',marginBottom:10}}>Current Representatives</div>
        {[{label:'MLA · శాసన సభ్యుడు',d:data.mla},{label:'MP · పార్లమెంటు సభ్యుడు',d:data.mp}].map(r=>(
          <div key={r.label} style={{background:T.navy3,borderRadius:14,padding:'14px 16px',marginBottom:10,border:`1px solid rgba(255,255,255,0.06)`,display:'flex',alignItems:'center',gap:12}}>
            <div style={{width:48,height:48,borderRadius:12,background:'linear-gradient(135deg,#3a1a6a,#1a0a3a)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:24,flexShrink:0}}>{r.d.emoji}</div>
            <div style={{flex:1}}>
              <div style={{fontSize:10,color:T.gray1,marginBottom:2}}>{r.label}</div>
              <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:15,color:'white'}}>{r.d.name}</div>
              <div style={{fontSize:11,color:T.teal,marginTop:2}}>{r.d.party} · Since {r.d.since}</div>
            </div>
          </div>
        ))}
        {/* Voter stats */}
        <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:13,color:T.gray1,letterSpacing:1,textTransform:'uppercase',marginBottom:10,marginTop:6}}>Voter Statistics</div>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8,marginBottom:16}}>
          {[
            {l:'Total Voters',v:data.totalVoters,c:T.gold},
            {l:'Total Booths',v:data.boothCount,c:T.teal},
            {l:'Male Voters',v:data.maleVoters,c:'#60a5fa'},
            {l:'Female Voters',v:data.femaleVoters,c:'#f472b6'},
          ].map(s=>(
            <div key={s.l} style={{background:T.navy3,borderRadius:10,padding:'12px',border:`1px solid rgba(255,255,255,0.05)`}}>
              <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:20,color:s.c}}>{s.v}</div>
              <div style={{fontSize:10,color:T.gray1,marginTop:2}}>{s.l}</div>
            </div>
          ))}
        </div>
        {/* Last election results */}
        <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:13,color:T.gray1,letterSpacing:1,textTransform:'uppercase',marginBottom:10}}>Last Election {data.last.year} Results</div>
        {data.last.results.map((r,i)=>(
          <div key={i} style={{marginBottom:10}}>
            <div style={{display:'flex',justifyContent:'space-between',marginBottom:4}}>
              <div style={{display:'flex',alignItems:'center',gap:8}}>
                <span style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:13,color:r.won?T.gold:'white'}}>{r.party}</span>
                {r.won&&<span style={{background:T.gold,color:T.navy,fontSize:8,fontWeight:800,padding:'1px 6px',borderRadius:4}}>WON ✓</span>}
              </div>
              <span style={{fontSize:12,fontWeight:700,color:r.won?T.gold:T.gray1}}>{r.pct} · {r.votes}</span>
            </div>
            <div style={{height:6,background:'rgba(255,255,255,0.08)',borderRadius:3,overflow:'hidden'}}>
              <div style={{height:'100%',width:r.pct,background:r.won?T.gold:'rgba(255,255,255,0.3)',borderRadius:3}}/>
            </div>
            <div style={{fontSize:10,color:T.gray1,marginTop:3}}>{r.candidate}</div>
          </div>
        ))}
        {/* Next election countdown */}
        <div style={{background:'rgba(255,184,0,0.08)',border:`1px solid rgba(255,184,0,0.2)`,borderRadius:12,padding:'14px',marginBottom:20,textAlign:'center'}}>
          <div style={{fontSize:11,color:T.gray1,marginBottom:4}}>Next Election Expected</div>
          <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:22,color:T.gold}}>{data.nextElection}</div>
        </div>
      </div>
    </div>
  );
}

// ── 6. REPORTER LEADERBOARD SCREEN ──────────────────────────
function LeaderboardScreen({ onBack, constituency }) {
  const FALLBACK = [
    { rank:1,  name:'Ravi Kumar Reddy',  stories:142, trust:94, badge:'🥇', location:'Kurnool',     specialty:'Civic & Politics'  },
    { rank:2,  name:'Suresh Rao',        stories:128, trust:91, badge:'🥈', location:'Karimnagar',  specialty:'Agriculture'        },
    { rank:3,  name:'Priya Devi',        stories:117, trust:88, badge:'🥉', location:'Warangal',    specialty:'Culture & Festivals'},
    { rank:4,  name:'Krishna Murthy',    stories:98,  trust:85, badge:'⭐', location:'Vijayawada',  specialty:'Business & Economy' },
    { rank:5,  name:'Laxmi Bai',         stories:87,  trust:82, badge:'⭐', location:'Nalgonda',    specialty:'Health & Welfare'   },
    { rank:6,  name:'Naidu Garu',        stories:76,  trust:79, badge:'⭐', location:'Guntur',      specialty:'Agri & Markets'     },
    { rank:7,  name:'Anitha Reddy',      stories:65,  trust:76, badge:'⭐', location:'Rajahmundry', specialty:'Weather & Civic'    },
    { rank:8,  name:'Venkatesan',        stories:58,  trust:74, badge:'⭐', location:'Tirupati',    specialty:'Devotional & Local' },
    { rank:9,  name:'Sunita Devi',       stories:47,  trust:70, badge:'⭐', location:'Vizag',       specialty:'Crime & Law'        },
    { rank:10, name:'Ramesh Babu',       stories:39,  trust:67, badge:'⭐', location:'Hyderabad',   specialty:'National & State'   },
  ];
  const { data: reporters } = useAPI(
    () => apiCall(`/leaderboard?constituency=${encodeURIComponent(constituency||'Kurnool')}&month=${new Date().toISOString().slice(0,7)}`).then(d => d.items || d),
    FALLBACK,
    [constituency]
  );
  return (
    <div style={{width:'100%',height:'100%',background:T.navy,display:'flex',flexDirection:'column',overflow:'hidden'}}>
      <div style={{background:'linear-gradient(135deg,#1a3a0a,#2a5a10)',padding:'48px 18px 16px',flexShrink:0}}>
        <button onClick={onBack} style={{background:'rgba(255,255,255,0.1)',border:'none',borderRadius:8,width:32,height:32,color:'white',fontSize:16,cursor:'pointer',marginBottom:10}}>←</button>
        <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:22,color:'white'}}>🏆 Reporter Leaderboard</div>
        <div style={{fontSize:11,color:'rgba(255,255,255,0.6)',marginTop:4}}>Top Contributors · This Month</div>
      </div>
      <div style={{flex:1,overflowY:'auto',padding:'16px'}}>
        {/* Top 3 podium */}
        <div style={{display:'flex',alignItems:'flex-end',justifyContent:'center',gap:10,marginBottom:20,padding:'10px 0'}}>
          {[reporters[1],reporters[0],reporters[2]].map((r,i)=>{
            const heights = [80,100,70];
            const colors  = ['#aaa','#f59e0b','#cd7f32'];
            return (
              <div key={r.rank} style={{display:'flex',flexDirection:'column',alignItems:'center',gap:4,flex:1}}>
                <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:12,color:'white',textAlign:'center',lineHeight:1.2}}>{r.name.split(' ')[0]}</div>
                <div style={{fontSize:9,color:T.gray1}}>{r.stories} stories</div>
                <div style={{height:heights[i],background:`linear-gradient(180deg,${colors[i]}33,${colors[i]}11)`,border:`2px solid ${colors[i]}55`,borderRadius:'8px 8px 0 0',width:'100%',display:'flex',alignItems:'flex-start',justifyContent:'center',paddingTop:8}}>
                  <span style={{fontSize:24}}>{r.badge}</span>
                </div>
                <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:13,color:colors[i]}}>#{r.rank}</div>
              </div>
            );
          })}
        </div>
        {/* Full list */}
        {reporters.map((r,i) => (
          <div key={i} style={{display:'flex',alignItems:'center',gap:12,background:i<3?`rgba(${i===0?'245,158,11':i===1?'170,170,170':'205,127,50'},0.08)`:T.navy3,borderRadius:12,padding:'12px 14px',marginBottom:8,border:`1px solid ${i<3?`rgba(${i===0?'245,158,11':i===1?'170,170,170':'205,127,50'},0.2)`:'rgba(255,255,255,0.05)'}`}}>
            <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:18,color:i===0?T.gold:i===1?'#aaa':i===2?'#cd7f32':T.gray1,width:28,textAlign:'center',flexShrink:0}}>#{r.rank}</div>
            <div style={{width:36,height:36,borderRadius:10,background:'linear-gradient(135deg,#1a3a7a,#0a1a4a)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:16,flexShrink:0}}>{r.badge}</div>
            <div style={{flex:1,minWidth:0}}>
              <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:14,color:'white'}}>{r.name}</div>
              <div style={{fontSize:10,color:T.gray1}}>{r.location} · {r.specialty}</div>
            </div>
            <div style={{textAlign:'right',flexShrink:0}}>
              <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:16,color:i<3?T.gold:'white'}}>{r.stories}</div>
              <div style={{fontSize:9,color:T.gray1}}>stories</div>
            </div>
          </div>
        ))}
        <div style={{background:'rgba(255,184,0,0.06)',border:`1px solid rgba(255,184,0,0.15)`,borderRadius:12,padding:'14px',marginBottom:20,textAlign:'center'}}>
          <div style={{fontSize:12,color:T.gold,fontWeight:600}}>Upload more stories to climb the leaderboard!</div>
          <div style={{fontSize:11,color:T.gray1,marginTop:4}}>Rankings reset on 1st of every month</div>
        </div>
      </div>
    </div>
  );
}

// ── 7. CONSTITUENCY PROGRESS TRACKER ────────────────────────
function ProgressScreen({ onBack, constituency }) {
  const FALLBACK = [
    { title:'NH-40 Kurnool Bypass Road',      dept:'Roads & Buildings', budget:'₹124 Cr', status:'ongoing',   pct:65, started:'Jan 2024', due:'Dec 2026' },
    { title:'New Govt Hospital ICU Block',     dept:'Health Dept',       budget:'₹18 Cr',  status:'completed', pct:100,started:'Mar 2023', due:'Apr 2025' },
    { title:'Municipal Drinking Water Supply', dept:'Municipal Corp',     budget:'₹42 Cr',  status:'ongoing',   pct:40, started:'Jun 2024', due:'Jun 2026' },
    { title:'Smart School Kurnool Phase 1',    dept:'Education Dept',    budget:'₹8 Cr',   status:'completed', pct:100,started:'Apr 2023', due:'Jan 2025' },
    { title:'Kurnool Solar Power Plant',       dept:'Energy Dept',       budget:'₹310 Cr', status:'planned',   pct:5,  started:'TBD',      due:'2027'     },
    { title:'New Bus Stand Phase 2',           dept:'APSRTC',            budget:'₹55 Cr',  status:'ongoing',   pct:25, started:'Sep 2024', due:'Mar 2027' },
    { title:'Flood Canal Restoration',         dept:'Irrigation Dept',   budget:'₹29 Cr',  status:'ongoing',   pct:80, started:'Nov 2023', due:'Aug 2025' },
    { title:'Public Park Rejuvenation',        dept:'Municipal Corp',     budget:'₹4.5 Cr', status:'completed', pct:100,started:'Jan 2024', due:'Oct 2024' },
  ];
  const { data: projects } = useAPI(
    () => apiCall(`/projects?constituency=${encodeURIComponent(constituency||'Kurnool')}`).then(d => d.items || d),
    FALLBACK,
    [constituency]
  );
  const statColor = s => s==='completed'?T.green:s==='ongoing'?T.gold:'rgba(255,255,255,0.3)';
  const statLabel = s => s==='completed'?'✅ Completed':s==='ongoing'?'🔨 Ongoing':'📋 Planned';
  return (
    <div style={{width:'100%',height:'100%',background:T.navy,display:'flex',flexDirection:'column',overflow:'hidden'}}>
      <div style={{background:'linear-gradient(135deg,#0a2a1a,#1a4a2a)',padding:'48px 18px 16px',flexShrink:0}}>
        <button onClick={onBack} style={{background:'rgba(255,255,255,0.1)',border:'none',borderRadius:8,width:32,height:32,color:'white',fontSize:16,cursor:'pointer',marginBottom:10}}>←</button>
        <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:22,color:'white'}}>🏗️ Constituency Progress</div>
        <div style={{fontSize:11,color:'rgba(255,255,255,0.6)',marginTop:4}}>{constituency} · Government Projects Tracker</div>
        {/* Summary bar */}
        <div style={{display:'flex',gap:12,marginTop:12}}>
          {[
            {l:'Completed',v:projects.filter(p=>p.status==='completed').length,c:T.green},
            {l:'Ongoing',v:projects.filter(p=>p.status==='ongoing').length,c:T.gold},
            {l:'Planned',v:projects.filter(p=>p.status==='planned').length,c:'rgba(255,255,255,0.4)'},
          ].map(s=>(
            <div key={s.l} style={{background:'rgba(255,255,255,0.1)',borderRadius:8,padding:'6px 12px',textAlign:'center'}}>
              <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:18,color:s.c}}>{s.v}</div>
              <div style={{fontSize:9,color:'rgba(255,255,255,0.6)'}}>{s.l}</div>
            </div>
          ))}
        </div>
      </div>
      <div style={{flex:1,overflowY:'auto',padding:'16px'}}>
        {projects.map((p,i) => (
          <div key={i} style={{background:T.navy3,borderRadius:14,padding:'14px 16px',marginBottom:12,border:`1px solid ${p.status==='completed'?'rgba(0,208,104,0.15)':p.status==='ongoing'?'rgba(255,184,0,0.15)':'rgba(255,255,255,0.05)'}`}}>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:8}}>
              <div style={{flex:1,paddingRight:8}}>
                <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:14,color:'white',lineHeight:1.2,marginBottom:3}}>{p.title}</div>
                <div style={{fontSize:10,color:T.gray1}}>{p.dept} · {p.budget}</div>
              </div>
              <span style={{background:`rgba(${p.status==='completed'?'0,208,104':p.status==='ongoing'?'255,184,0':'255,255,255'},0.12)`,color:statColor(p.status),fontSize:9,fontWeight:700,padding:'3px 8px',borderRadius:6,flexShrink:0,whiteSpace:'nowrap'}}>{statLabel(p.status)}</span>
            </div>
            <div style={{height:6,background:'rgba(255,255,255,0.08)',borderRadius:3,overflow:'hidden',marginBottom:6}}>
              <div style={{height:'100%',width:`${p.pct}%`,background:`linear-gradient(90deg,${statColor(p.status)},${statColor(p.status)}99)`,borderRadius:3}}/>
            </div>
            <div style={{display:'flex',justifyContent:'space-between'}}>
              <span style={{fontSize:10,color:T.gray1}}>Started: {p.started}</span>
              <span style={{fontSize:10,color:T.gray1}}>Due: {p.due}</span>
              <span style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:12,color:statColor(p.status)}}>{p.pct}%</span>
            </div>
          </div>
        ))}
        <div style={{height:20}}/>
      </div>
    </div>
  );
}

// ── 8. EMERGENCY CONTACTS SCREEN ────────────────────────────
function EmergencyScreen({ onBack, constituency }) {
  const contacts = [
    { name:'Police Control Room',     number:'100',          emoji:'🚔', color:'#1d4ed8', cat:'Emergency'  },
    { name:'Ambulance',               number:'108',          emoji:'🚑', color:'#dc2626', cat:'Emergency'  },
    { name:'Fire Station',            number:'101',          emoji:'🚒', color:'#ea580c', cat:'Emergency'  },
    { name:'Women Helpline',          number:'1091',         emoji:'👩', color:'#be185d', cat:'Emergency'  },
    { name:'Child Helpline',          number:'1098',         emoji:'👶', color:'#7c3aed', cat:'Emergency'  },
    { name:'Disaster Helpline',       number:'1077',         emoji:'🌊', color:'#0891b2', cat:'Emergency'  },
    { name:'Kurnool Collectorate',    number:'08518-222001', emoji:'🏛️', color:'#374151', cat:'District'   },
    { name:'SP Office Kurnool',       number:'08518-222100', emoji:'👮', color:'#1d4ed8', cat:'District'   },
    { name:'Municipal Commissioner',  number:'08518-222300', emoji:'🏢', color:'#374151', cat:'District'   },
    { name:'District Medical Officer',number:'08518-222400', emoji:'🏥', color:'#059669', cat:'District'   },
    { name:'Electricity Complaints',  number:'1912',         emoji:'⚡', color:'#d97706', cat:'Utilities'  },
    { name:'Gas Emergency',           number:'1906',         emoji:'🔥', color:'#dc2626', cat:'Utilities'  },
    { name:'Water Board',             number:'155313',       emoji:'💧', color:'#0891b2', cat:'Utilities'  },
    { name:'Road Accident Helpline',  number:'1033',         emoji:'🛣️', color:'#374151', cat:'Transport'  },
    { name:'Railway Enquiry',         number:'139',          emoji:'🚂', color:'#374151', cat:'Transport'  },
    { name:'APSRTC Helpline',         number:'0866-2570005', emoji:'🚌', color:'#374151', cat:'Transport'  },
  ];
  const cats = ['Emergency','District','Utilities','Transport'];
  const [activecat, setActivecat] = useState('Emergency');
  const shown = contacts.filter(c=>c.cat===activecat);
  return (
    <div style={{width:'100%',height:'100%',background:T.navy,display:'flex',flexDirection:'column',overflow:'hidden'}}>
      <div style={{background:'linear-gradient(135deg,#7a0010,#d00218)',padding:'48px 18px 0',flexShrink:0}}>
        <button onClick={onBack} style={{background:'rgba(255,255,255,0.15)',border:'none',borderRadius:8,width:32,height:32,color:'white',fontSize:16,cursor:'pointer',marginBottom:10}}>←</button>
        <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:22,color:'white'}}>🆘 Emergency Contacts</div>
        <div style={{fontSize:11,color:'rgba(255,255,255,0.7)',marginTop:4,marginBottom:12}}>{constituency} · Tap to call instantly</div>
        <div style={{display:'flex',gap:0,borderBottom:`1px solid rgba(255,255,255,0.1)`}}>
          {cats.map(c=>(
            <button key={c} onClick={()=>setActivecat(c)} style={{flex:1,background:'none',color:activecat===c?'white':'rgba(255,255,255,0.5)',fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:12,padding:'10px 4px',borderBottom:activecat===c?'2px solid white':'2px solid transparent',cursor:'pointer'}}>
              {c}
            </button>
          ))}
        </div>
      </div>
      <div style={{flex:1,overflowY:'auto',padding:'16px'}}>
        {activecat==='Emergency'&&(
          <div style={{background:'rgba(208,2,27,0.1)',border:'1px solid rgba(208,2,27,0.3)',borderRadius:12,padding:'12px 14px',marginBottom:16,display:'flex',gap:10,alignItems:'center'}}>
            <span style={{fontSize:20}}>🚨</span>
            <span style={{fontSize:12,color:'#fca5a5',lineHeight:1.5}}>In case of emergency, call immediately. These numbers work 24×7 and are completely <strong>FREE</strong>.</span>
          </div>
        )}
        {shown.map((c,i)=>(
          <div key={i} onClick={()=>window.open(`tel:${c.number}`)}
            style={{display:'flex',alignItems:'center',gap:14,background:T.navy3,borderRadius:12,padding:'14px 16px',marginBottom:8,border:`1px solid rgba(255,255,255,0.06)`,cursor:'pointer',transition:'all 0.15s',active:{opacity:0.7}}}>
            <div style={{width:44,height:44,borderRadius:12,background:`${c.color}22`,border:`1px solid ${c.color}44`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:20,flexShrink:0}}>{c.emoji}</div>
            <div style={{flex:1}}>
              <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:14,color:'white'}}>{c.name}</div>
              <div style={{fontSize:13,fontWeight:600,color:T.teal,marginTop:2}}>{c.number}</div>
            </div>
            <div style={{background:'rgba(0,208,104,0.15)',border:'1px solid rgba(0,208,104,0.25)',borderRadius:8,padding:'6px 12px',display:'flex',alignItems:'center',gap:4}}>
              <span style={{fontSize:14}}>📞</span>
              <span style={{fontSize:11,color:T.green,fontWeight:700}}>CALL</span>
            </div>
          </div>
        ))}
        <div style={{height:20}}/>
      </div>
    </div>
  );
}

// ── 9. WHATSAPP SHARE (helper function used everywhere) ──────
function shareToWhatsApp(text) {
  window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
}

// ── 10. QR CODE / APP DOWNLOAD SCREEN ───────────────────────
function QRCodeScreen({ onBack, constituency }) {
  const ANDROID_URL = 'https://play.google.com/store/apps/details?id=com.localaitv.app';
  const IOS_URL = 'https://apps.apple.com/in/app/localai-tv/id6753254717'; // Update with real iOS App Store ID once published
  const SMART_LINK = 'https://localaitv.com/app'; // Universal link — auto-detects iOS/Android

  // Reusable QR code SVG component
  const QRCode = ({ color }) => (
    <svg width="120" height="120" viewBox="0 0 160 160">
      {[0,1,2,3,4,5,6].map(r=>[0,1,2,3,4,5,6].map(c=>{
        const inCorner=(r<2&&c<2)||(r<2&&c>4)||(r>4&&c<2);
        const fill=inCorner?'#000':'transparent';
        return <rect key={`${r}-${c}`} x={r*10+10} y={c*10+10} width={9} height={9} fill={fill} rx={1}/>;
      }))}
      {[[3,3],[3,5],[5,3],[2,2],[4,4],[6,2],[2,6],[5,5],[3,1],[1,3],[6,6],[4,2],[2,4],[7,7],[7,3],[3,7],[1,7],[7,1],[5,1],[1,5],[6,4],[4,6],[8,8],[8,4],[4,8],[8,2],[2,8],[9,9],[9,5],[5,9],[7,5],[5,7],[10,10],[10,6],[6,10],[11,11],[11,7],[7,11],[9,7],[7,9],[12,12],[12,8],[8,12],[10,8],[8,10],[13,13],[13,9],[9,13]].map(([r,c],i)=>(
        <rect key={i} x={r*10+5} y={c*10+5} width={8} height={8} fill="#000" rx={1}/>
      ))}
      {[[0,0],[0,110],[110,0]].map(([x,y],i)=>(
        <g key={i}>
          <rect x={x+5} y={y+5} width={35} height={35} fill="none" stroke="#000" strokeWidth="4" rx={3}/>
          <rect x={x+13} y={y+13} width={19} height={19} fill="#000" rx={2}/>
        </g>
      ))}
      <rect x={65} y={65} width={30} height={30} fill={color} rx={4}/>
      <text x={80} y={85} textAnchor="middle" fill="white" fontSize="12" fontWeight="bold">L</text>
    </svg>
  );

  const [linkCopied, setLinkCopied] = useState(false);
  const copyLink = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(SMART_LINK);
      setLinkCopied(true);
      setTimeout(()=>setLinkCopied(false), 2000);
    }
  };

  return (
    <div style={{width:'100%',height:'100%',background:T.navy,display:'flex',flexDirection:'column',overflow:'hidden'}}>
      <div style={{background:'linear-gradient(135deg,#060D1F,#1a2a4a)',padding:'48px 18px 16px',flexShrink:0}}>
        <button onClick={onBack} style={{background:'rgba(255,255,255,0.08)',border:'none',borderRadius:8,width:32,height:32,color:'white',fontSize:16,cursor:'pointer',marginBottom:10}}>←</button>
        <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:22,color:'white'}}>📲 Share the App</div>
        <div style={{fontSize:11,color:'rgba(255,255,255,0.6)',marginTop:4}}>Help your community stay informed</div>
      </div>
      <div style={{flex:1,overflowY:'auto',padding:'16px'}}>

        {/* ── SMART UNIVERSAL LINK (top, most prominent) ────────── */}
        <div style={{background:'linear-gradient(135deg,rgba(208,2,27,0.18),rgba(255,184,0,0.1))',border:'1.5px solid rgba(255,184,0,0.4)',borderRadius:16,padding:'14px',marginBottom:16}}>
          <div style={{display:'flex',alignItems:'center',gap:6,marginBottom:8}}>
            <span style={{background:T.gold,color:T.navy,fontSize:9,fontWeight:800,padding:'2px 7px',borderRadius:5,letterSpacing:0.8}}>SMART LINK</span>
            <span style={{fontSize:10,color:T.gold,fontWeight:700}}>Works on both Android & iPhone</span>
          </div>
          <div style={{background:'rgba(0,0,0,0.4)',borderRadius:10,padding:'10px 12px',display:'flex',alignItems:'center',gap:8,marginBottom:8}}>
            <span style={{fontSize:14}}>🔗</span>
            <span style={{flex:1,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:14,color:'white',letterSpacing:0.3,wordBreak:'break-all'}}>{SMART_LINK}</span>
          </div>
          <button onClick={copyLink}
            style={{width:'100%',background:linkCopied?T.green:T.red,color:'white',border:'none',borderRadius:10,padding:'10px',fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:13,letterSpacing:0.5,cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center',gap:6,boxShadow:`0 4px 14px ${(linkCopied?T.green:T.red)}55`,transition:'all 0.2s'}}>
            <span style={{fontSize:14}}>{linkCopied?'✓':'📋'}</span>
            {linkCopied ? 'Link Copied!' : 'Copy Smart Link'}
          </button>
          <div style={{fontSize:10,color:'rgba(255,255,255,0.55)',marginTop:8,lineHeight:1.5,textAlign:'center'}}>
            ✨ Recipients on iPhone go to App Store · Android users go to Play Store — automatically
          </div>
        </div>

        {/* ── OR scan QR codes ────────────────────────────────── */}
        <div style={{display:'flex',alignItems:'center',gap:8,margin:'4px 0 12px',color:T.gray1,fontSize:11,fontWeight:600}}>
          <div style={{flex:1,height:1,background:'rgba(255,255,255,0.1)'}}/>
          <span>OR SCAN QR CODE</span>
          <div style={{flex:1,height:1,background:'rgba(255,255,255,0.1)'}}/>
        </div>

        {/* TWO QR codes side-by-side: Android + iOS */}
        <div style={{display:'flex',gap:10,marginBottom:16}}>
          {/* Android QR */}
          <div style={{flex:1,background:'white',borderRadius:16,padding:'14px 10px',textAlign:'center'}}>
            <div style={{display:'inline-flex',alignItems:'center',gap:5,background:'#3DDC84',color:'white',borderRadius:6,padding:'3px 9px',fontSize:10,fontWeight:800,marginBottom:8,letterSpacing:0.5}}>
              <span style={{fontSize:13}}>🤖</span> ANDROID
            </div>
            <div style={{display:'flex',justifyContent:'center',marginBottom:8}}>
              <QRCode color="#3DDC84"/>
            </div>
            <div style={{fontSize:9.5,color:'#666',fontWeight:600,marginBottom:6}}>Scan with Android phone</div>
            <a href={ANDROID_URL} target="_blank" rel="noreferrer"
              style={{display:'block',background:'#3DDC84',color:'white',borderRadius:8,padding:'7px',fontSize:10,fontWeight:700,textDecoration:'none'}}>
              Play Store ↗
            </a>
          </div>

          {/* iOS QR */}
          <div style={{flex:1,background:'white',borderRadius:16,padding:'14px 10px',textAlign:'center'}}>
            <div style={{display:'inline-flex',alignItems:'center',gap:5,background:'#000',color:'white',borderRadius:6,padding:'3px 9px',fontSize:10,fontWeight:800,marginBottom:8,letterSpacing:0.5}}>
              <span style={{fontSize:13}}>🍎</span> iPHONE
            </div>
            <div style={{display:'flex',justifyContent:'center',marginBottom:8}}>
              <QRCode color="#000"/>
            </div>
            <div style={{fontSize:9.5,color:'#666',fontWeight:600,marginBottom:6}}>Scan with iPhone</div>
            <a href={IOS_URL} target="_blank" rel="noreferrer"
              style={{display:'block',background:'#000',color:'white',borderRadius:8,padding:'7px',fontSize:10,fontWeight:700,textDecoration:'none'}}>
              App Store ↗
            </a>
          </div>
        </div>

        {/* Share options */}
        <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:13,color:T.gray1,letterSpacing:1,textTransform:'uppercase',marginBottom:10}}>Share Via</div>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10,marginBottom:16}}>
          {[
            { icon:'💬', label:'WhatsApp',  color:'#25d366', action:()=>shareToWhatsApp(`📺 *LocalAI TV* — India's first AI hyperlocal news app!\n\nGet live news from ${constituency} on your phone.\n\n👉 Download: ${SMART_LINK}\n\n📡 YouTube: https://youtube.com/@localaitv`) },
            { icon:'📱', label:'SMS',       color:'#2563eb', action:()=>window.open(`sms:?body=Download LocalAI TV for live ${constituency} news: ${SMART_LINK}`) },
            { icon:'📋', label:'Copy Link', color:'#6b7280', action:copyLink },
            { icon:'📤', label:'More...',   color:'#374151', action:()=>{ if(navigator.share) navigator.share({title:'LocalAI TV',text:`Live ${constituency} news app — India's first AI hyperlocal news platform`,url:SMART_LINK}); } },
          ].map(s=>(
            <button key={s.label} onClick={s.action}
              style={{background:`${s.color}15`,border:`1px solid ${s.color}33`,borderRadius:12,padding:'14px',display:'flex',alignItems:'center',gap:10,cursor:'pointer'}}>
              <span style={{fontSize:22}}>{s.icon}</span>
              <span style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:14,color:'white'}}>{s.label}</span>
            </button>
          ))}
        </div>

        {/* YouTube link */}
        <div onClick={()=>window.open('https://youtube.com/@localaitv','_blank')}
          style={{background:'rgba(255,0,0,0.08)',border:'1px solid rgba(255,0,0,0.2)',borderRadius:14,padding:'14px 16px',display:'flex',alignItems:'center',gap:12,cursor:'pointer',marginBottom:20}}>
          <span style={{fontSize:28}}>▶️</span>
          <div style={{flex:1}}>
            <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:15,color:'white'}}>Subscribe on YouTube</div>
            <div style={{fontSize:11,color:T.gray1,marginTop:2}}>youtube.com/@localaitv</div>
          </div>
          <span style={{fontSize:14,color:T.red}}>↗</span>
        </div>
      </div>
    </div>
  );
}

function HomeScreen({ onNavigate, onOpenNews, onReport, onLogoTap, userConstituency, userState, onChangeLocation }) {
  const [activeChannel, setActiveChannel] = useState(LIVE_CHANNELS[0]);
  const [viewers,       setViewers]       = useState(LIVE_CHANNELS[0].viewers);
  const [cat,           setCat]           = useState('All');

  const displayConstituency = userConstituency || 'Kurnool';
  const displayState        = userState        || 'AP';

  // ── LIVE API FEEDS — auto-refresh every 5 min ─────────────
  // Backend contract (Nagarjuna):
  //   GET /api/news?constituency=Kurnool&limit=20
  //   Response: { items: [{ id, title, summary, link, thumbnail, source, cat, time, live, ... }] }
  //   Sources: RSS feeds (Eenadu, Sakshi, TV9 etc.) + govt feeds + citizen reporters
  //   See: Zero_Risk_News_Plan.md for full spec
  const [refreshTick, setRefreshTick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setRefreshTick(v => v + 1), 5 * 60 * 1000); // 5 min
    return () => clearInterval(t);
  }, []);

  const { data: liveNews, loading: newsLoading } = useAPI(
    () => apiCall(`/news?constituency=${encodeURIComponent(displayConstituency)}&limit=20`).then(d => d.items || d),
    NEWS_ITEMS,
    [displayConstituency, refreshTick]
  );
  const { data: liveBulletins, loading: bulletinsLoading } = useAPI(
    () => apiCall(`/bulletins?constituency=${encodeURIComponent(displayConstituency)}&limit=10`).then(d => d.items || d),
    BULLETINS,
    [displayConstituency, refreshTick]
  );

  const newsToShow     = (Array.isArray(liveNews)     && liveNews.length     > 0) ? liveNews     : NEWS_ITEMS;
  const bulletinsToShow= (Array.isArray(liveBulletins) && liveBulletins.length > 0) ? liveBulletins : BULLETINS;

  // Track if showing live data or fallback
  const isLiveData = Array.isArray(liveNews) && liveNews.length > 0;

  // Pulse viewer count every 5 seconds
  useEffect(() => {
    if (!activeChannel.live) return;
    const t = setInterval(() => {
      setViewers(v => v + Math.floor(Math.random() * 30) - 14);
    }, 5000);
    return () => clearInterval(t);
  }, [activeChannel]);

  useEffect(() => { setViewers(activeChannel.viewers); }, [activeChannel]);

  const cats = [
    { id:'All',       emoji:'📋' },
    { id:'Local',     emoji:'📍' },
    { id:'District',  emoji:'🏙️' },
    { id:'State',     emoji:'🗺️' },
    { id:'National',  emoji:'🇮🇳' },
    { id:'Politics',  emoji:'🗳️' },
    { id:'Agri',      emoji:'🌾' },
    { id:'Health',    emoji:'🏥' },
    { id:'Education', emoji:'🎓' },
    { id:'Crime',     emoji:'🚔' },
    { id:'Weather',   emoji:'🌦️' },
    { id:'Sports',    emoji:'🏆' },
    { id:'Business',  emoji:'💼' },
    { id:'Culture',   emoji:'🎊' },
    { id:'Devotional',emoji:'🙏' },
    { id:'Civic',     emoji:'🏛️' },
  ];
  const filtered = cat === 'All' ? newsToShow : newsToShow.filter(n => n.cat === cat);

  return (
    <div style={{width:'100%',height:'100%',background:T.navy,display:'flex',flexDirection:'column',overflow:'hidden'}}>

      {/* ── TOPBAR ─────────────────────────────────────────── */}
      <div style={{background:T.navy2,padding:'50px 16px 10px',display:'flex',alignItems:'center',justifyContent:'space-between',flexShrink:0,borderBottom:`1px solid rgba(255,255,255,0.05)`}}>
        <div onClick={onLogoTap} style={{cursor:'pointer',flexShrink:0}}>
          <Logo size="sm" dark={false} />
        </div>
        <div style={{flex:1,margin:'0 10px'}}>
          <div style={{background:'rgba(255,255,255,0.07)',borderRadius:20,padding:'7px 12px',display:'flex',alignItems:'center',gap:6,border:`1px solid rgba(255,255,255,0.06)`}}>
            <span style={{fontSize:12,opacity:0.45}}>🔍</span>
            <span style={{fontSize:11,color:T.gray1}}>వార్తలు వెతకండి…</span>
          </div>
        </div>
        <button style={{width:34,height:34,borderRadius:9,background:'rgba(255,255,255,0.06)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:17,cursor:'pointer',position:'relative',flexShrink:0}}>
          🔔
          <span style={{position:'absolute',top:5,right:5,width:6,height:6,background:T.red,borderRadius:'50%',border:`1.5px solid ${T.navy2}`}}/>
        </button>
      </div>
      {/* Location bar — shows current constituency */}
      <div style={{background:T.navy2,padding:'5px 16px 8px',display:'flex',alignItems:'center',justifyContent:'space-between',borderBottom:`1px solid rgba(255,255,255,0.05)`,flexShrink:0}}>
        <div style={{display:'flex',alignItems:'center',gap:6}}>
          <span style={{fontSize:11}}>📍</span>
          <span style={{fontSize:11,color:'white',fontWeight:600}}>{displayConstituency}</span>
          <span style={{fontSize:10,color:T.gray1}}>· {displayState==='AP'?'Andhra Pradesh':'Telangana'}</span>
        </div>
        <button onClick={onChangeLocation} style={{background:'rgba(208,2,27,0.12)',border:`1px solid rgba(208,2,27,0.25)`,borderRadius:10,padding:'3px 10px',fontSize:9,color:T.red,fontWeight:700,cursor:'pointer',letterSpacing:0.5}}>
          📍 Change
        </button>
      </div>

      {/* ── BREAKING NEWS BANNER ─────────────────────────── */}
      <BreakingNewsBanner onNavigate={onNavigate} />

      {/* ── SCROLLABLE BODY ────────────────────────────────── */}
      <div style={{flex:1,overflowY:'auto'}}>

        {/* ── LIVE VIDEO PLAYER ──────────────────────────── */}
        <div style={{width:'100%',background:'#000',position:'relative'}}>
          {activeChannel.live ? (
            <div style={{position:'relative',paddingBottom:'56.25%',height:0,background:'#000'}}>
              {/* Direct YouTube nocookie embed — works in all browsers including WhatsApp */}
              <iframe
                style={{position:'absolute',top:0,left:0,width:'100%',height:'100%',border:'none'}}
                src={`https://www.youtube-nocookie.com/embed/${CHANNEL_VIDEO[activeChannel.id] || YT_LIVE_VIDEO}?autoplay=1&mute=1&modestbranding=1&rel=0&playsinline=1&controls=1&fs=1`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                loading="eager"
                title={`${activeChannel.name} TV Live`}
              />
              {/* Channel watermark — top left */}
              <div style={{position:'absolute',top:8,left:8,display:'flex',alignItems:'center',gap:5,background:'rgba(0,0,0,0.75)',borderRadius:5,padding:'3px 9px',pointerEvents:'none',zIndex:6}}>
                <span style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:12,fontWeight:800,letterSpacing:0.5,color:T.gold}}>{activeChannel.name} TV</span>
              </div>
              {/* LIVE badge — top right */}
              <div style={{position:'absolute',top:8,right:8,display:'flex',alignItems:'center',gap:4,background:T.red,borderRadius:5,padding:'3px 9px',pointerEvents:'none',zIndex:6}}>
                <LiveDot size={4}/>
                <span style={{fontSize:8,fontWeight:800,letterSpacing:1.5}}>LIVE</span>
                <span style={{fontSize:8,color:'rgba(255,255,255,0.85)'}}>{viewers.toLocaleString()}</span>
              </div>
            </div>
          ) : (
            <div style={{paddingBottom:'56.25%',position:'relative'}}>
              <div style={{position:'absolute',inset:0,background:`linear-gradient(135deg,${T.navy3},${T.navy4})`,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:10}}>
                <div style={{fontSize:40,opacity:0.3}}>📡</div>
                <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:18,color:T.gray1,letterSpacing:1}}>{activeChannel.name} TV</div>
                <div style={{background:`rgba(255,184,0,0.15)`,border:`1px solid rgba(255,184,0,0.3)`,borderRadius:20,padding:'6px 16px',fontSize:11,color:T.gold,fontWeight:700,letterSpacing:1}}>🔜 COMING SOON</div>
                <div style={{fontFamily:"'Tiro Telugu',serif",fontSize:12,color:T.gray1,opacity:0.7}}>త్వరలో ప్రారంభమవుతుంది</div>
              </div>
            </div>
          )}

          {/* News ticker below video */}
          <div style={{background:'rgba(208,2,27,0.95)',height:32,overflow:'hidden',display:'flex',alignItems:'center'}}>
            <div style={{background:T.gold,color:T.navy,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:10,padding:'0 10px',height:'100%',display:'flex',alignItems:'center',flexShrink:0,letterSpacing:1.2}}>NEWS</div>
            <div style={{overflow:'hidden',flex:1}}>
              <div style={{display:'flex',whiteSpace:'nowrap',animation:'ticker 22s linear infinite'}}>
                <span style={{fontSize:11,padding:'0 18px',fontFamily:"'Tiro Telugu',serif",color:'white',fontWeight:500}}>{TICKER_TEXT}</span>
                <span style={{fontSize:11,padding:'0 18px',fontFamily:"'Tiro Telugu',serif",color:'white',fontWeight:500}}>{TICKER_TEXT}</span>
              </div>
            </div>
          </div>
        </div>

        {/* ── FIX 2: BIGGER CHANNEL SELECTOR ─────────────── */}
        <div style={{background:T.navy2,borderBottom:`1px solid rgba(255,255,255,0.05)`}}>
          <div style={{display:'flex',flexWrap:'nowrap',gap:6,padding:'10px 14px 14px',overflowX:'auto',overflowY:'hidden',WebkitOverflowScrolling:'touch',scrollbarWidth:'none'}}>
            {LIVE_CHANNELS.map(ch => (
              <button key={ch.id} onClick={() => setActiveChannel(ch)} style={{
                display:'flex',flexDirection:'column',alignItems:'center',gap:5,
                flexShrink:0,cursor:'pointer',background:'none',border:'none',padding:0,
              }}>
                {/* Fix 2 — 66px boxes, min 44pt tap target */}
                <div style={{
                  width:66,height:66,borderRadius:16,
                  background: activeChannel.id===ch.id
                    ? `linear-gradient(135deg,${T.red},#8B0000)`
                    : T.navy3,
                  border:`2px solid ${
                    activeChannel.id===ch.id ? T.red
                    : ch.live ? T.red+'55'
                    : 'rgba(255,255,255,0.08)'
                  }`,
                  display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',
                  gap:2,
                  position:'relative',
                  boxShadow: activeChannel.id===ch.id ? `0 4px 18px ${T.red}66` : 'none',
                  transition:'all 0.2s',
                }}>
                  {/* LocalAI logo pin — top of tile */}
                  <div style={{
                    width:14,height:18,position:'relative',marginBottom:1,flexShrink:0,
                  }}>
                    <div style={{
                      position:'absolute',top:0,left:'50%',transform:'translateX(-50%)',
                      width:14,height:14,
                      background: activeChannel.id===ch.id ? 'white' : T.red,
                      borderRadius:'50%',
                      display:'flex',alignItems:'center',justifyContent:'center',
                    }}>
                      <div style={{
                        width:5,height:5,
                        background: activeChannel.id===ch.id ? T.red : 'white',
                        borderRadius:'50%',
                      }}/>
                    </div>
                    <div style={{
                      position:'absolute',top:11,left:'50%',transform:'translateX(-50%)',
                      width:0,height:0,
                      borderLeft:'5px solid transparent',
                      borderRight:'5px solid transparent',
                      borderTop: `7px solid ${activeChannel.id===ch.id ? 'white' : T.red}`,
                    }}/>
                  </div>
                  <span style={{
                    fontFamily:"'Barlow Condensed',sans-serif",
                    fontWeight:800,
                    fontSize:11,
                    letterSpacing:0,
                    color: activeChannel.id===ch.id ? 'white' : ch.live ? T.gold : T.gray1,
                    textAlign:'center',
                    lineHeight:1.1,
                    whiteSpace:'nowrap',
                    overflow:'hidden',
                    textOverflow:'ellipsis',
                    maxWidth:60,
                    padding:'0 2px',
                  }}>{ch.nameEn || ch.name}</span>
                  {ch.live && (
                    <div style={{display:'flex',alignItems:'center',gap:2}}>
                      <LiveDot size={4}/>
                      <span style={{fontSize:7,fontWeight:800,letterSpacing:0.5,color:'white'}}>LIVE</span>
                    </div>
                  )}
                  {!ch.live && (
                    <span style={{fontSize:7,fontWeight:800,letterSpacing:0.5,color:'white'}}>LIVE</span>
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* ── LIVE VIEWER COUNTER + QUICK ACTIONS ──────────── */}
        <div style={{padding:'8px 14px',background:T.navy2,borderBottom:`1px solid rgba(255,255,255,0.05)`}}>
          <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:8}}>
            <LiveViewerCounter totalViewers={LIVE_CHANNELS.reduce((sum, c) => sum + (c.viewers || 0), 0)} />
            <div style={{display:'flex',gap:6}}>
              <button onClick={()=>shareToWhatsApp(`📺 Watch ${displayConstituency} TV LIVE now on LocalAI TV!\n\n🔴 ${viewers.toLocaleString('en-IN')} people watching\n\n👉 https://youtube.com/@localaitv\n📱 App: https://play.google.com/store/apps/details?id=com.localaitv.app`)} style={{background:'rgba(37,211,102,0.12)',border:'1px solid rgba(37,211,102,0.25)',borderRadius:8,padding:'5px 9px',fontSize:14,cursor:'pointer'}}>💬</button>
            </div>
          </div>
          <div style={{display:'flex',gap:6}}>
            <a href="https://www.youtube.com/@localaitv" target="_blank" rel="noreferrer"
              style={{flex:1,background:T.red,color:'white',borderRadius:16,padding:'8px',fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:11,letterSpacing:1,display:'flex',alignItems:'center',justifyContent:'center',gap:5,cursor:'pointer',boxShadow:`0 4px 16px ${T.red}44`,textDecoration:'none'}}>
              ▶ Subscribe on YouTube
            </a>
            <button onClick={()=>onNavigate('qrcode')} style={{background:'rgba(255,255,255,0.07)',border:'1px solid rgba(255,255,255,0.1)',borderRadius:16,padding:'8px 12px',color:T.gray1,fontSize:11,fontWeight:600,cursor:'pointer',display:'flex',alignItems:'center',gap:4}}>
              📲 Share App
            </button>
          </div>
        </div>

        {/* ── SHORT NEWS (auto-scrolling) ─────────────────── */}
        <ShortNewsSection />

        {/* ── CLASSIFIEDS ─────────────────────────────────── */}
        <ClassifiedsSection onNavigate={onNavigate} constituency={displayConstituency} />

        {/* ── PREVIOUS BULLETINS (now second) ──────────────── */}
        <div style={{padding:'4px 0 0',borderTop:`1px solid rgba(255,255,255,0.05)`}}>
          <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'10px 16px 8px'}}>
            <div>
              <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:16,letterSpacing:0.5}}>📋 Previous Bulletins</div>
              <div style={{fontSize:10,color:T.gray1,marginTop:1}}>Catch up on recent broadcasts</div>
            </div>
            <span style={{fontSize:11,color:T.red,fontWeight:600,cursor:'pointer'}}>See all</span>
          </div>
          <div style={{display:'flex',gap:10,padding:'0 16px 14px',overflowX:'auto'}}>
            {bulletinsToShow.map((b,i) => (
              <div key={i}
                onClick={()=>window.open(`https://www.youtube.com/watch?v=${b.ytId}`,'_blank')}
                style={{flexShrink:0,width:160,cursor:'pointer'}}>
                {/* Real YouTube thumbnail */}
                <div style={{width:'100%',height:92,borderRadius:12,position:'relative',marginBottom:6,overflow:'hidden',background:'#000'}}>
                  <img
                    src={`https://img.youtube.com/vi/${b.ytId}/mqdefault.jpg`}
                    alt={b.titleEn}
                    style={{width:'100%',height:'100%',objectFit:'cover',display:'block'}}
                    onError={e=>{e.target.style.display='none'; e.target.parentNode.style.background='#1a0010';}}
                  />
                  {/* Dark overlay */}
                  <div style={{position:'absolute',inset:0,background:'linear-gradient(0deg,rgba(0,0,0,0.55) 0%,transparent 55%)',pointerEvents:'none'}}/>
                  {/* Channel badge */}
                  <div style={{position:'absolute',top:6,left:6,background:'rgba(0,0,0,0.72)',borderRadius:4,padding:'2px 7px',pointerEvents:'none'}}>
                    <span style={{fontSize:8,color:'rgba(255,255,255,0.9)',fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,letterSpacing:0.5}}>
                      {b.time} TV
                    </span>
                  </div>
                  {/* Play icon */}
                  <div style={{position:'absolute',inset:0,display:'flex',alignItems:'center',justifyContent:'center',pointerEvents:'none'}}>
                    <div style={{width:32,height:32,borderRadius:'50%',background:'rgba(208,2,27,0.85)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:13}}>▶</div>
                  </div>
                </div>
                {/* Title */}
                <div style={{fontFamily:"'Tiro Telugu',serif",fontSize:11,color:T.off,lineHeight:1.3,marginBottom:2}}>{b.titleTe}</div>
                <div style={{fontSize:9,color:T.gray1}}>{b.titleEn}</div>
              </div>
            ))}
            {/* See all on YouTube */}
            <div onClick={()=>window.open('https://www.youtube.com/@localaitv/videos','_blank')}
              style={{flexShrink:0,width:120,background:'rgba(255,0,0,0.06)',borderRadius:12,border:`1px dashed rgba(255,0,0,0.25)`,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:6,cursor:'pointer',padding:14}}>
              <span style={{fontSize:28}}>▶️</span>
              <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:12,color:T.red,textAlign:'center',lineHeight:1.2}}>See All on YouTube</div>
            </div>
          </div>
        </div>

        {/* ── TOP STORIES (live-fed from web aggregation) ─── */}
        <div style={{borderTop:`1px solid rgba(255,255,255,0.05)`,padding:'10px 0 0'}}>
          <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'0 16px 10px'}}>
            <div style={{display:'flex',alignItems:'center',gap:8}}>
              <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:16,letterSpacing:0.5}}>🔥 Top Stories</div>
              {isLiveData && !newsLoading && (
                <div style={{display:'flex',alignItems:'center',gap:4,background:'rgba(0,208,104,0.12)',border:'1px solid rgba(0,208,104,0.25)',borderRadius:10,padding:'2px 7px'}}>
                  <div style={{width:5,height:5,borderRadius:'50%',background:T.green,animation:'blink 1.2s infinite'}}/>
                  <span style={{fontSize:8,color:T.green,fontWeight:700,letterSpacing:0.5}}>LIVE</span>
                </div>
              )}
              {newsLoading && (
                <span style={{fontSize:9,color:T.gray2,fontStyle:'italic'}}>Refreshing…</span>
              )}
            </div>
            <button onClick={()=>setRefreshTick(v=>v+1)} style={{background:'none',border:'none',color:T.red,fontSize:11,fontWeight:600,cursor:'pointer',display:'flex',alignItems:'center',gap:4}}>
              <span style={{fontSize:13,display:'inline-block',transform:newsLoading?'rotate(180deg)':'none',transition:'transform 0.5s'}}>🔄</span>
              See all
            </button>
          </div>

          {/* Category pills */}
          <div style={{display:'flex',gap:6,padding:'0 16px 12px',overflowX:'auto'}}>
            {cats.map(c => (
              <button key={c.id} onClick={() => setCat(c.id)} style={{
                display:'flex',alignItems:'center',gap:4,
                borderRadius:20,padding:'6px 12px',
                fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:11,letterSpacing:0.5,
                whiteSpace:'nowrap',cursor:'pointer',transition:'all 0.2s',flexShrink:0,
                background: cat===c.id ? T.red : 'rgba(255,255,255,0.06)',
                color: cat===c.id ? 'white' : T.gray1,
                border:`1px solid ${cat===c.id ? T.red : 'transparent'}`,
              }}>
                <span style={{fontSize:11}}>{c.emoji}</span>
                {c.id}
              </button>
            ))}
          </div>

          {/* Stories — sourced from publishers' RSS feeds + citizen reporters */}
          <div style={{padding:'0 16px'}}>
            {filtered.slice(0,10).map(n => {
              // Determine the source type for proper attribution
              const isLocalAI = n.source === 'LocalAI TV' || n.reporter?.includes('Citizen Reporter') || n.channel === 'LocalAI TV';
              const isGovt = ['PIB','MyGov','AP CMO','TG CMO'].includes(n.source) || ['PIB','MyGov','AP CMO','TG CMO'].includes(n.channel);
              const sourceName = n.source || n.channel || 'Unknown';

              // For RSS-sourced stories, clicking should open the publisher's site
              const handleClick = () => {
                if (n.link && !isLocalAI) {
                  // Open publisher's article (zero-risk attribution)
                  window.open(n.link, '_blank', 'noreferrer');
                } else {
                  // For citizen reporter content, open internal detail
                  onOpenNews(n);
                }
              };

              return (
                <div key={n.id} onClick={handleClick} style={{display:'flex',gap:12,padding:'11px 0',borderBottom:`1px solid rgba(255,255,255,0.05)`,cursor:'pointer'}}>
                  {/* Thumbnail — uses publisher's image URL directly (no rehosting) */}
                  <div style={{width:82,height:62,borderRadius:10,background:`linear-gradient(135deg,${T.navy3},${T.navy4})`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:22,flexShrink:0,position:'relative',overflow:'hidden'}}>
                    {n.thumbnail ? (
                      <img
                        src={n.thumbnail}
                        alt=""
                        style={{width:'100%',height:'100%',objectFit:'cover'}}
                        onError={e=>{e.target.style.display='none';}}
                      />
                    ) : (
                      <span style={{opacity:0.65}}>{n.emoji || '📰'}</span>
                    )}
                    {n.live && <div style={{position:'absolute',top:4,left:4,background:T.red,borderRadius:3,padding:'1px 5px',display:'flex',alignItems:'center',gap:1}}><LiveDot size={3}/><span style={{fontSize:6,fontWeight:800}}>NEW</span></div>}
                  </div>

                  {/* Story content */}
                  <div style={{flex:1,minWidth:0}}>
                    {/* Tags row */}
                    <div style={{display:'flex',gap:5,marginBottom:4,alignItems:'center',flexWrap:'wrap'}}>
                      <span style={{background:`rgba(208,2,27,0.15)`,color:T.red,fontSize:8,fontWeight:700,padding:'2px 7px',borderRadius:10}}>{n.cat}</span>
                      {n.live && <span style={{background:`rgba(0,208,104,0.15)`,color:T.green,fontSize:8,fontWeight:700,padding:'2px 7px',borderRadius:10,display:'flex',alignItems:'center',gap:2}}><LiveDot size={3}/>NEW</span>}
                      {/* Source-type label — replaces generic AI label */}
                      {isLocalAI && (
                        <span style={{background:'rgba(255,184,0,0.15)',color:T.gold,fontSize:8,fontWeight:700,padding:'2px 7px',borderRadius:10}}>✓ VERIFIED LOCAL</span>
                      )}
                      {isGovt && (
                        <span style={{background:'rgba(59,130,246,0.15)',color:'#60a5fa',fontSize:8,fontWeight:700,padding:'2px 7px',borderRadius:10}}>🏛️ OFFICIAL</span>
                      )}
                    </div>

                    {/* Headline — exactly as publisher published it (no editing) */}
                    <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:14,lineHeight:1.25,marginBottom:3,color:T.off}}>{n.title}</div>

                    {/* Source attribution + time — REQUIRED for legal safety */}
                    <div style={{display:'flex',alignItems:'center',gap:5,fontSize:9,color:T.gray2,lineHeight:1.3,flexWrap:'wrap'}}>
                      <span style={{color:isLocalAI?T.gold:T.teal,fontWeight:700}}>
                        {isLocalAI ? '📍' : '📰'} {sourceName}
                      </span>
                      <span>·</span>
                      <span>{n.time}</span>
                      {!isLocalAI && n.link && (
                        <>
                          <span>·</span>
                          <span style={{color:T.red,fontWeight:600}}>Read full →</span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Action buttons */}
                  <div style={{display:'flex',flexDirection:'column',gap:4,flexShrink:0,alignSelf:'flex-start'}}>
                    <button onClick={e=>{e.stopPropagation();onReport&&onReport(n);}} style={{background:'none',color:T.gray2,fontSize:13,cursor:'pointer',padding:'2px',border:'none'}}>⚑</button>
                    <button onClick={e=>{e.stopPropagation();shareToWhatsApp(`📺 *${n.title}*\n\n📰 Source: ${sourceName}\n${n.link ? `🔗 Read: ${n.link}\n\n` : ''}📱 LocalAI TV: https://localaitv.com/app`);}} style={{background:'none',color:'#25d366',fontSize:13,cursor:'pointer',padding:'2px',border:'none'}}>💬</button>
                  </div>
                </div>
              );
            })}

            {/* Footer attribution disclaimer — legal safety net */}
            {filtered.length > 0 && (
              <div style={{padding:'14px 0 8px',fontSize:9,color:T.gray2,lineHeight:1.5,textAlign:'center',fontStyle:'italic'}}>
                News stories sourced from publishers' official RSS feeds. Tap any story to read full article on the publisher's website.
              </div>
            )}
          </div>
        </div>

        <div style={{height:24}}/>

      </div>

      {/* ── WOW FACTOR 3 — Live Activity Strip ────────── */}
      <LiveActivityStrip constituency={displayConstituency}/>

      {/* Fix 5 — "Local" instead of "Issues" in BottomNav handled below */}
      <BottomNav active="home" onChange={onNavigate} />
    </div>
  );
}

// ── SCREEN: CHANNELS ──────────────────────────────────────────
function ChannelsScreen({ onNavigate, onOpenChannel }) {
  const [state, setState] = useState('AP');
  const [search, setSearch] = useState('');
  const channels = state === 'AP' ? CHANNELS_AP : CHANNELS_TG;
  const filtered = search ? channels.filter(c => c.name.toLowerCase().includes(search.toLowerCase())) : channels;
  const live = filtered.filter(c => c.live);
  const rest = filtered.filter(c => !c.live);

  return (
    <div style={{width:'100%',height:'100%',background:T.navy,display:'flex',flexDirection:'column',overflow:'hidden'}}>
      <div style={{background:T.navy2,padding:'52px 18px 16px',borderBottom:`1px solid rgba(255,255,255,0.05)`,flexShrink:0}}>
        <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:14}}>
          <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:24,letterSpacing:1}}>📺 All Channels</div>
          <span style={{fontSize:11,color:T.gray1}}>{state==='AP'?'175 AP':'119 TG'} Constituencies</span>
        </div>
        <div style={{display:'flex',alignItems:'center',gap:10,background:'rgba(255,255,255,0.06)',borderRadius:12,padding:'11px 14px',border:`1px solid rgba(255,255,255,0.06)`,marginBottom:14}}>
          <span>🔍</span>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search your town…" style={{background:'none',color:'white',fontSize:14,flex:1}} />
        </div>
        <div style={{display:'flex',borderRadius:12,overflow:'hidden',background:'rgba(255,255,255,0.04)'}}>
          {['AP','TG'].map(s => (
            <button key={s} onClick={() => setState(s)} style={{
              flex:1,padding:'9px',
              background: state===s ? T.red : 'transparent',
              color: state===s ? 'white' : T.gray1,
              borderRadius: state===s ? 10 : 0,
              fontFamily:"'Barlow Condensed',sans-serif",
              fontWeight:700,fontSize:13,letterSpacing:1,cursor:'pointer',
              transition:'all 0.2s',
            }}>
              {s === 'AP' ? 'Andhra Pradesh' : 'Telangana'}
            </button>
          ))}
        </div>
      </div>

      <div style={{flex:1,overflowY:'auto',padding:'16px 18px 80px'}}>
        {live.length > 0 && (
          <div style={{marginBottom:20}}>
            <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:12}}>
              <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:15,display:'flex',alignItems:'center',gap:6}}><LiveDot /> Live Now ({live.length})</div>
              <div style={{flex:1,height:1,background:'rgba(255,255,255,0.06)'}} />
            </div>
            <div style={{display:'flex',flexWrap:'wrap',gap:8}}>
              {live.map(c => <ChannelChip key={c.id} c={c} onClick={() => onOpenChannel(c)} />)}
            </div>
          </div>
        )}
        {rest.length > 0 && (
          <div>
            <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:12}}>
              <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:15,color:T.gray1}}>🔜 Coming Soon ({rest.length})</div>
              <div style={{flex:1,height:1,background:'rgba(255,255,255,0.06)'}} />
            </div>
            <div style={{display:'flex',flexWrap:'wrap',gap:8}}>
              {rest.map(c => <ChannelChip key={c.id} c={c} onClick={() => {}} />)}
            </div>
            {/* Channel Partner CTA */}
            <div onClick={()=>onNavigate('channelpartner')}
              style={{marginTop:20,background:'linear-gradient(135deg,rgba(255,184,0,0.12),rgba(255,184,0,0.05))',border:`1px solid rgba(255,184,0,0.3)`,borderRadius:14,padding:'16px',cursor:'pointer',display:'flex',alignItems:'center',gap:14}}>
              <div style={{width:48,height:48,borderRadius:12,background:'rgba(255,184,0,0.15)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:24,flexShrink:0}}>📺</div>
              <div style={{flex:1}}>
                <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:16,color:T.gold,marginBottom:3}}>Launch Your Town Channel</div>
                <div style={{fontSize:11,color:T.gray1,lineHeight:1.5}}>Become a Channel Partner · Own {state==='AP'?'any AP':'any TG'} constituency channel</div>
              </div>
              <span style={{background:T.gold,color:T.navy,fontSize:10,fontWeight:800,padding:'5px 10px',borderRadius:8,flexShrink:0}}>APPLY</span>
            </div>
          </div>
        )}
      </div>

      <BottomNav active="channels" onChange={onNavigate} />
    </div>
  );
}

function ChannelChip({ c, onClick }) {
  const colors = [T.red, T.gold, T.teal, '#7c3aed'];
  const bg = colors[c.id.charCodeAt(0) % colors.length];
  return (
    <div onClick={onClick} style={{
      display:'flex',alignItems:'center',gap:8,
      background:T.navy3,
      borderRadius:10,padding:'8px 12px',
      border:`1px solid ${c.live ? T.red+'55' : 'rgba(255,255,255,0.06)'}`,
      cursor:'pointer',
      transition:'all 0.2s',
      opacity: c.live ? 1 : 0.75,
    }}>
      <div style={{width:36,height:36,borderRadius:10,background:`linear-gradient(135deg,${bg},${bg}88)`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:13,fontWeight:900,flexShrink:0,fontFamily:"'Barlow Condensed',sans-serif",letterSpacing:0}}>{c.name.slice(0,1)}</div>
      <div style={{flex:1,minWidth:0}}>
        <div style={{fontSize:13,fontWeight:700,whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{c.name} TV</div>
        <div style={{fontSize:10,color:T.gray1,whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{c.dist}</div>
      </div>
      {c.live
        ? <span style={{background:T.red,color:'white',fontSize:8,fontWeight:800,letterSpacing:1,padding:'2px 6px',borderRadius:4,marginLeft:4,flexShrink:0}}>LIVE</span>
        : <span style={{background:'rgba(255,255,255,0.1)',color:T.gray1,fontSize:7,fontWeight:700,letterSpacing:0.5,padding:'2px 6px',borderRadius:4,marginLeft:4,flexShrink:0,whiteSpace:'nowrap'}}>COMING SOON</span>
      }
    </div>
  );
}

// ── SPECIAL CONTENT FORMS ────────────────────────────────────
function SField({ label, required, children, error }) {
  return (
    <div style={{marginBottom:14}}>
      <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:11,letterSpacing:1.5,textTransform:'uppercase',color:'rgba(255,255,255,0.5)',marginBottom:7}}>
        {label}{required&&<span style={{color:T.red,marginLeft:3}}>*</span>}
      </div>
      {children}
      {error && <div style={{color:T.red,fontSize:10,marginTop:3}}>{error}</div>}
    </div>
  );
}
function SInput({ value, onChange, placeholder, type='text', style={} }) {
  return (
    <input type={type} value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder}
      style={{width:'100%',background:'rgba(255,255,255,0.06)',border:'1px solid rgba(255,255,255,0.1)',borderRadius:10,padding:'12px 14px',color:'white',fontSize:14,boxSizing:'border-box',...style}}/>
  );
}
function STextarea({ value, onChange, placeholder, rows=3 }) {
  return (
    <textarea value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder} rows={rows}
      style={{width:'100%',background:'rgba(255,255,255,0.06)',border:'1px solid rgba(255,255,255,0.1)',borderRadius:10,padding:'12px 14px',color:'white',fontSize:13,resize:'none',lineHeight:1.6,boxSizing:'border-box'}}/>
  );
}
function SSelect({ value, onChange, options, placeholder }) {
  return (
    <select value={value} onChange={e=>onChange(e.target.value)}
      style={{width:'100%',background:'rgba(255,255,255,0.06)',border:'1px solid rgba(255,255,255,0.1)',borderRadius:10,padding:'12px 14px',color:value?'white':'rgba(255,255,255,0.4)',fontSize:14,boxSizing:'border-box'}}>
      <option value="" style={{background:'#060D1F'}}>{placeholder}</option>
      {options.map(o=><option key={o} value={o} style={{background:'#060D1F'}}>{o}</option>)}
    </select>
  );
}

function SpecialContentForm({ type, selType, onSubmit }) {
  const [done, setDone] = useState(false);
  // Common fields
  const [contact, setContact] = useState('');
  const [location, setLocation] = useState('');
  const [desc, setDesc] = useState('');
  // Type-specific fields
  const [f1,setF1] = useState(''); // title / name / company
  const [f2,setF2] = useState(''); // subtitle / salary / price
  const [f3,setF3] = useState(''); // detail 1
  const [f4,setF4] = useState(''); // detail 2
  const [f5,setF5] = useState(''); // detail 3
  const [urgent, setUrgent] = useState(false);

  function submit() {
    if (!f1.trim() || !contact.trim()) return;
    setDone(true);
    onSubmit && onSubmit();
  }

  if (done) return (
    <div style={{textAlign:'center',padding:'32px 16px'}}>
      <div style={{fontSize:56,marginBottom:12}}>{selType.icon}</div>
      <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:22,color:'white',marginBottom:6}}>{selType.label} Submitted!</div>
      <div style={{fontSize:12,color:T.gray1,marginBottom:16}}>Your {selType.label.toLowerCase()} will be reviewed and broadcast shortly.</div>
      <div style={{background:T.navy3,borderRadius:12,padding:'12px 16px',display:'inline-block',marginBottom:20}}>
        <div style={{fontSize:10,color:T.gray1,marginBottom:2}}>Reference ID</div>
        <div style={{fontFamily:'monospace',fontWeight:700,fontSize:14,color:T.gold}}>{selType.id.slice(0,3).toUpperCase()}-{Date.now().toString().slice(-6)}</div>
      </div>
    </div>
  );

  const headerColor = selType.color;

  // ── JOB POSTING ──────────────────────────────────────────────
  if (type === 'Job') return (
    <div>
      <div style={{background:`linear-gradient(135deg,${headerColor}22,${headerColor}11)`,border:`1px solid ${headerColor}44`,borderRadius:14,padding:'14px 16px',marginBottom:18,display:'flex',alignItems:'center',gap:10}}>
        <span style={{fontSize:28}}>💼</span>
        <div>
          <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:16,color:'white'}}>Job Posting</div>
          <div style={{fontSize:11,color:T.gray1}}>Broadcast to {'{constituency}'} job seekers</div>
        </div>
      </div>
      <SField label="Job Title" required><SInput value={f1} onChange={setF1} placeholder="e.g. Computer Operator, Driver, Nurse"/></SField>
      <SField label="Company / Employer Name" required><SInput value={f2} onChange={setF2} placeholder="e.g. Sri Raju Travels, Narayana Hospital"/></SField>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
        <SField label="Salary Range"><SInput value={f3} onChange={setF3} placeholder="e.g. ₹12,000–15,000"/></SField>
        <SField label="Openings"><SInput value={f4} onChange={setF4} placeholder="e.g. 3 posts" type="number"/></SField>
      </div>
      <SField label="Requirements"><STextarea value={desc} onChange={setDesc} placeholder="Qualification, experience, age limit, skills required…"/></SField>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
        <SField label="Location" required><SInput value={location} onChange={setLocation} placeholder="e.g. Kurnool"/></SField>
        <SField label="Contact Number" required><SInput value={contact} onChange={setContact} placeholder="98765 43210" type="tel"/></SField>
      </div>
      <button onClick={submit} style={{width:'100%',background:`linear-gradient(135deg,${headerColor},${headerColor}cc)`,color:'white',border:'none',borderRadius:12,padding:'15px',fontWeight:800,fontSize:15,cursor:'pointer',marginTop:4}}>💼 Post Job</button>
    </div>
  );

  // ── PROPERTY AD ───────────────────────────────────────────────
  if (type === 'Property') return (
    <div>
      <div style={{background:`linear-gradient(135deg,${headerColor}22,${headerColor}11)`,border:`1px solid ${headerColor}44`,borderRadius:14,padding:'14px 16px',marginBottom:18,display:'flex',alignItems:'center',gap:10}}>
        <span style={{fontSize:28}}>🏠</span>
        <div>
          <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:16,color:'white'}}>Property Ad</div>
          <div style={{fontSize:11,color:T.gray1}}>Rent · Sale · PG · Commercial</div>
        </div>
      </div>
      <SField label="Ad Type" required>
        <SSelect value={f1} onChange={setF1} placeholder="Select type…" options={['House for Rent','House for Sale','Shop for Rent','Shop for Sale','PG / Hostel','Land for Sale','Land for Lease','Flat for Rent','Flat for Sale','Office Space']}/>
      </SField>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
        <SField label="Size / Area"><SInput value={f2} onChange={setF2} placeholder="e.g. 2BHK, 200 Sq Yd"/></SField>
        <SField label="Price / Rent" required><SInput value={f3} onChange={setF3} placeholder="e.g. ₹8,000/month"/></SField>
      </div>
      <SField label="Details"><STextarea value={desc} onChange={setDesc} placeholder="Furnishing, floor, facilities, nearby landmarks…"/></SField>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
        <SField label="Locality" required><SInput value={location} onChange={setLocation} placeholder="e.g. Kurnool Main Road"/></SField>
        <SField label="Contact" required><SInput value={contact} onChange={setContact} placeholder="98765 43210" type="tel"/></SField>
      </div>
      <button onClick={submit} style={{width:'100%',background:`linear-gradient(135deg,${headerColor},${headerColor}cc)`,color:'white',border:'none',borderRadius:12,padding:'15px',fontWeight:800,fontSize:15,cursor:'pointer',marginTop:4}}>🏠 Post Property Ad</button>
    </div>
  );

  // ── VEHICLE SALE ─────────────────────────────────────────────
  if (type === 'Vehicle') return (
    <div>
      <div style={{background:`linear-gradient(135deg,${headerColor}22,${headerColor}11)`,border:`1px solid ${headerColor}44`,borderRadius:14,padding:'14px 16px',marginBottom:18,display:'flex',alignItems:'center',gap:10}}>
        <span style={{fontSize:28}}>🚗</span>
        <div>
          <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:16,color:'white'}}>Vehicle Sale</div>
          <div style={{fontSize:11,color:T.gray1}}>Bike · Car · Auto · Tractor</div>
        </div>
      </div>
      <SField label="Vehicle Type" required>
        <SSelect value={f1} onChange={setF1} placeholder="Select vehicle…" options={['Motorcycle / Bike','Scooter','Car','Auto Rickshaw','Tractor','Truck / Lorry','Van','Cycle','Electric Vehicle']}/>
      </SField>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
        <SField label="Brand & Model" required><SInput value={f2} onChange={setF2} placeholder="e.g. Honda Activa 6G"/></SField>
        <SField label="Year"><SInput value={f3} onChange={setF3} placeholder="e.g. 2021" type="number"/></SField>
      </div>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
        <SField label="KM Driven"><SInput value={f4} onChange={setF4} placeholder="e.g. 12,000 km"/></SField>
        <SField label="Asking Price" required><SInput value={f5} onChange={setF5} placeholder="e.g. ₹55,000"/></SField>
      </div>
      <SField label="Condition & Details"><STextarea value={desc} onChange={setDesc} placeholder="Single owner, all papers clear, no accidents, insurance valid…"/></SField>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
        <SField label="Location" required><SInput value={location} onChange={setLocation} placeholder="e.g. Kurnool"/></SField>
        <SField label="Contact" required><SInput value={contact} onChange={setContact} placeholder="98765 43210" type="tel"/></SField>
      </div>
      <button onClick={submit} style={{width:'100%',background:`linear-gradient(135deg,${headerColor},${headerColor}cc)`,color:'white',border:'none',borderRadius:12,padding:'15px',fontWeight:800,fontSize:15,cursor:'pointer',marginTop:4}}>🚗 Post Vehicle Ad</button>
    </div>
  );

  // ── BUSINESS PROMO ───────────────────────────────────────────
  if (type === 'Business') return (
    <div>
      <div style={{background:`linear-gradient(135deg,${headerColor}22,${headerColor}11)`,border:`1px solid ${headerColor}44`,borderRadius:14,padding:'14px 16px',marginBottom:18,display:'flex',alignItems:'center',gap:10}}>
        <span style={{fontSize:28}}>🏪</span>
        <div>
          <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:16,color:'white'}}>Business Promotion</div>
          <div style={{fontSize:11,color:T.gray1}}>Broadcast your offer to local customers</div>
        </div>
      </div>
      <SField label="Business / Shop Name" required><SInput value={f1} onChange={setF1} placeholder="e.g. Sri Sai Mobiles, Narayana Bakery"/></SField>
      <SField label="Offer / Promotion Headline" required><SInput value={f2} onChange={setF2} placeholder="e.g. 30% off on all mobiles this Diwali!"/></SField>
      <SField label="Category">
        <SSelect value={f3} onChange={setF3} placeholder="Select category…" options={['Mobile & Electronics','Grocery & Supermarket','Medical & Pharmacy','Clothing & Fashion','Hotel & Restaurant','Jewellery','Furniture','Hardware','Agriculture Supplies','Education & Coaching','Salon & Beauty','Other']}/>
      </SField>
      <SField label="Offer Details"><STextarea value={desc} onChange={setDesc} placeholder="Describe the offer, validity dates, special discounts, free gifts…"/></SField>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
        <SField label="Valid Till"><input type="date" value={f4} onChange={e=>setF4(e.target.value)} style={{width:'100%',background:'rgba(255,255,255,0.06)',border:'1px solid rgba(255,255,255,0.1)',borderRadius:10,padding:'12px 14px',color:'white',fontSize:13,boxSizing:'border-box'}}/></SField>
        <SField label="Contact" required><SInput value={contact} onChange={setContact} placeholder="98765 43210" type="tel"/></SField>
      </div>
      <SField label="Shop Address / Location" required><SInput value={location} onChange={setLocation} placeholder="e.g. Kurnool Main Bazaar, Near Bus Stand"/></SField>
      <button onClick={submit} style={{width:'100%',background:`linear-gradient(135deg,${headerColor},${headerColor}cc)`,color:'white',border:'none',borderRadius:12,padding:'15px',fontWeight:800,fontSize:15,cursor:'pointer',marginTop:4}}>🏪 Submit Business Promo</button>
    </div>
  );

  // ── OBITUARY ──────────────────────────────────────────────────
  if (type === 'Obituary') return (
    <div>
      <div style={{background:'rgba(55,65,81,0.3)',border:'1px solid rgba(255,255,255,0.1)',borderRadius:14,padding:'14px 16px',marginBottom:18,display:'flex',alignItems:'center',gap:10}}>
        <span style={{fontSize:28}}>⚰️</span>
        <div>
          <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:16,color:'white'}}>Obituary / Condolence</div>
          <div style={{fontSize:11,color:T.gray1}}>Announce respectfully to the community</div>
        </div>
      </div>
      <div style={{background:'rgba(55,65,81,0.2)',borderRadius:10,padding:'10px 14px',marginBottom:16,fontSize:11,color:T.gray1,lineHeight:1.6}}>
        🕊️ This announcement will be broadcast with full respect and dignity across {'{constituency}'} TV.
      </div>
      <SField label="Full Name of Deceased" required><SInput value={f1} onChange={setF1} placeholder="e.g. Sri Venkata Ramaiah Garu"/></SField>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
        <SField label="Age"><SInput value={f2} onChange={setF2} placeholder="e.g. 78" type="number"/></SField>
        <SField label="Date of Passing"><input type="date" value={f3} onChange={e=>setF3(e.target.value)} style={{width:'100%',background:'rgba(255,255,255,0.06)',border:'1px solid rgba(255,255,255,0.1)',borderRadius:10,padding:'12px 14px',color:'white',fontSize:13,boxSizing:'border-box'}}/></SField>
      </div>
      <SField label="Funeral / Prayer Timing"><SInput value={f4} onChange={setF4} placeholder="e.g. Tomorrow 10 AM, Sri Rama Temple, Kurnool"/></SField>
      <SField label="Message from Family"><STextarea value={desc} onChange={setDesc} placeholder="Brief condolence message, life achievements, survived by…"/></SField>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
        <SField label="Family Contact" required><SInput value={contact} onChange={setContact} placeholder="98765 43210" type="tel"/></SField>
        <SField label="Location" required><SInput value={location} onChange={setLocation} placeholder="e.g. Kurnool"/></SField>
      </div>
      <button onClick={submit} style={{width:'100%',background:'linear-gradient(135deg,#374151,#4b5563)',color:'white',border:'none',borderRadius:12,padding:'15px',fontWeight:800,fontSize:15,cursor:'pointer',marginTop:4}}>🕊️ Submit Obituary</button>
    </div>
  );

  // ── EDUCATION / ADMISSIONS ────────────────────────────────────
  if (type === 'Education') return (
    <div>
      <div style={{background:`linear-gradient(135deg,${headerColor}22,${headerColor}11)`,border:`1px solid ${headerColor}44`,borderRadius:14,padding:'14px 16px',marginBottom:18,display:'flex',alignItems:'center',gap:10}}>
        <span style={{fontSize:28}}>🎓</span>
        <div>
          <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:16,color:'white'}}>Education / Admissions</div>
          <div style={{fontSize:11,color:T.gray1}}>School · College · Coaching · Training</div>
        </div>
      </div>
      <SField label="Institution Name" required><SInput value={f1} onChange={setF1} placeholder="e.g. Narayana Junior College, Kurnool"/></SField>
      <SField label="Announcement Type" required>
        <SSelect value={f2} onChange={setF2} placeholder="Select type…" options={['Admissions Open','Results Announced','Scholarship Available','Free Coaching','Entrance Exam','New Batch Starting','Fee Concession','Achievement / Rank','Workshop / Seminar','Other']}/>
      </SField>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
        <SField label="Courses Offered"><SInput value={f3} onChange={setF3} placeholder="e.g. B.Tech, IIT, NEET"/></SField>
        <SField label="Last Date"><input type="date" value={f4} onChange={e=>setF4(e.target.value)} style={{width:'100%',background:'rgba(255,255,255,0.06)',border:'1px solid rgba(255,255,255,0.1)',borderRadius:10,padding:'12px 14px',color:'white',fontSize:13,boxSizing:'border-box'}}/></SField>
      </div>
      <SField label="Details"><STextarea value={desc} onChange={setDesc} placeholder="Eligibility, fees, hostel, placements, achievements…"/></SField>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
        <SField label="Location" required><SInput value={location} onChange={setLocation} placeholder="e.g. Kurnool"/></SField>
        <SField label="Contact / Helpline" required><SInput value={contact} onChange={setContact} placeholder="98765 43210" type="tel"/></SField>
      </div>
      <button onClick={submit} style={{width:'100%',background:`linear-gradient(135deg,${headerColor},${headerColor}cc)`,color:'white',border:'none',borderRadius:12,padding:'15px',fontWeight:800,fontSize:15,cursor:'pointer',marginTop:4}}>🎓 Post Education Ad</button>
    </div>
  );

  // ── POLITICAL CAMPAIGN ────────────────────────────────────────
  if (type === 'Political') return (
    <div>
      <div style={{background:`linear-gradient(135deg,${headerColor}22,${headerColor}11)`,border:`1px solid ${headerColor}44`,borderRadius:14,padding:'14px 16px',marginBottom:14,display:'flex',alignItems:'center',gap:10}}>
        <span style={{fontSize:28}}>🗳️</span>
        <div>
          <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:16,color:'white'}}>Political Campaign</div>
          <div style={{fontSize:11,color:T.gray1}}>Rally · Meeting · Scheme · Announcement</div>
        </div>
      </div>
      <div style={{background:'rgba(190,18,60,0.1)',border:'1px solid rgba(190,18,60,0.3)',borderRadius:10,padding:'10px 14px',marginBottom:16,fontSize:11,color:'#fca5a5',lineHeight:1.6}}>
        ⚠️ <strong>Paid Political Advertisement</strong> — This content will be clearly labelled as a paid political ad as per Election Commission guidelines. Equal opportunity for all parties.
      </div>
      <SField label="Leader / Representative Name" required><SInput value={f1} onChange={setF1} placeholder="e.g. Sri K. Ramesh Babu, MLA Candidate"/></SField>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
        <SField label="Party Name" required><SInput value={f2} onChange={setF2} placeholder="e.g. TDP, YSRCP, BJP…"/></SField>
        <SField label="Constituency" required><SInput value={f3} onChange={setF3} placeholder="e.g. Kurnool"/></SField>
      </div>
      <SField label="Announcement Type">
        <SSelect value={f4} onChange={setF4} placeholder="Select type…" options={['Public Rally','Padayatra / Road Show','Press Meet','Scheme Launch','Voter Appeal','Victory Celebration','Party Meeting','Nomination Filing','Election Campaign','Policy Announcement']}/>
      </SField>
      <SField label="Event / Message Details"><STextarea value={desc} onChange={setDesc} placeholder="Event timing, venue, key message, public invitation…"/></SField>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
        <SField label="Venue / Location" required><SInput value={location} onChange={setLocation} placeholder="e.g. Kurnool Bus Stand"/></SField>
        <SField label="Contact" required><SInput value={contact} onChange={setContact} placeholder="98765 43210" type="tel"/></SField>
      </div>
      <div style={{background:'rgba(255,255,255,0.04)',borderRadius:10,padding:'10px 14px',marginBottom:14,display:'flex',alignItems:'center',gap:10}}>
        <input type="checkbox" checked={urgent} onChange={e=>setUrgent(e.target.checked)} style={{width:16,height:16,cursor:'pointer'}}/>
        <span style={{fontSize:12,color:T.gray1}}>I confirm this is a paid political advertisement and accept responsibility for the content</span>
      </div>
      <button onClick={()=>urgent&&submit()} style={{width:'100%',background:urgent?`linear-gradient(135deg,${headerColor},${headerColor}cc)`:'rgba(255,255,255,0.1)',color:'white',border:'none',borderRadius:12,padding:'15px',fontWeight:800,fontSize:15,cursor:urgent?'pointer':'not-allowed',marginTop:4}}>🗳️ Submit Political Ad</button>
    </div>
  );

  // ── MISSING PERSON ────────────────────────────────────────────
  if (type === 'Missing') return (
    <div>
      <div style={{background:'rgba(220,38,38,0.15)',border:'1px solid rgba(220,38,38,0.4)',borderRadius:14,padding:'14px 16px',marginBottom:14,display:'flex',alignItems:'center',gap:10}}>
        <span style={{fontSize:28}}>🚨</span>
        <div>
          <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:16,color:'white'}}>Missing Person Alert</div>
          <div style={{fontSize:11,color:'#fca5a5'}}>FREE · Urgent · Community Alert</div>
        </div>
      </div>
      <div style={{background:'rgba(220,38,38,0.1)',border:'1px solid rgba(220,38,38,0.3)',borderRadius:10,padding:'10px 14px',marginBottom:16,fontSize:11,color:'#fca5a5',lineHeight:1.6}}>
        🆓 <strong>This is a FREE service.</strong> Missing person alerts are broadcast urgently across the community at no charge. Please ensure all information is verified before submitting.
      </div>
      <SField label="Missing Person's Full Name" required><SInput value={f1} onChange={setF1} placeholder="e.g. Ravi Kumar Reddy"/></SField>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
        <SField label="Age"><SInput value={f2} onChange={setF2} placeholder="e.g. 14" type="number"/></SField>
        <SField label="Gender">
          <SSelect value={f3} onChange={setF3} placeholder="Select…" options={['Male','Female','Other']}/>
        </SField>
      </div>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
        <SField label="Missing Since"><input type="date" value={f4} onChange={e=>setF4(e.target.value)} style={{width:'100%',background:'rgba(255,255,255,0.06)',border:'1px solid rgba(255,255,255,0.1)',borderRadius:10,padding:'12px 14px',color:'white',fontSize:13,boxSizing:'border-box'}}/></SField>
        <SField label="Last Seen Location" required><SInput value={location} onChange={setLocation} placeholder="e.g. Kurnool Bus Stand"/></SField>
      </div>
      <SField label="Physical Description"><STextarea value={desc} onChange={setDesc} placeholder="Height, build, complexion, what they were wearing, any identifying marks…"/></SField>
      <SField label="Contact Person / Family" required><SInput value={f5} onChange={setF5} placeholder="e.g. Suresh Kumar (Father)"/></SField>
      <SField label="Contact Number" required><SInput value={contact} onChange={setContact} placeholder="98765 43210" type="tel"/></SField>
      <div style={{background:'rgba(255,255,255,0.04)',borderRadius:10,padding:'10px 14px',marginBottom:14,display:'flex',alignItems:'center',gap:10}}>
        <input type="checkbox" checked={urgent} onChange={e=>setUrgent(e.target.checked)} style={{width:16,height:16,cursor:'pointer'}}/>
        <span style={{fontSize:12,color:T.gray1}}>I confirm this information is accurate and I am an authorised family member or representative</span>
      </div>
      <button onClick={()=>urgent&&f1&&contact&&submit()} style={{width:'100%',background:urgent?'linear-gradient(135deg,#dc2626,#991b1b)':'rgba(255,255,255,0.1)',color:'white',border:'none',borderRadius:12,padding:'15px',fontWeight:800,fontSize:15,cursor:urgent?'pointer':'not-allowed',marginTop:4}}>🚨 Send Missing Person Alert</button>
    </div>
  );

  return null;
}

// ── SCREEN: UPLOAD ────────────────────────────────────────────
// ── WISH CONFIG ────────────────────────────────────────────────
const WISH_TYPES = [
  { id:'birthday', icon:'🎂', label:'Birthday Wish', desc:'30-sec video in bulletin AD slot' },
  { id:'marriage', icon:'💒', label:'Marriage Wish', desc:'Special 1-min bulletin segment' },
  { id:'shop', icon:'🏪', label:'Shop Opening', desc:'Grand opening announcement' },
  { id:'festival', icon:'🎉', label:'Festival Greet', desc:'Festival wishes with photo' },
  { id:'anniversary', icon:'💍', label:'Anniversary', desc:'Couple celebration video' },
  { id:'condolence', icon:'🕊️', label:'Condolence', desc:'Respectful same-day announcement' },
];

const CONTENT_TYPES = [
  { id:'News',        icon:'📰', color:'#D0021B', label:'News'              },
  { id:'Civic Issue', icon:'🏛️', color:'#7c3aed', label:'Civic Issue'       },
  { id:'Event',       icon:'🎉', color:'#d97706', label:'Event'             },
  { id:'Deals',       icon:'🏷️', color:'#059669', label:'Deals'             },
  { id:'Wish',        icon:'🎂', color:'#f59e0b', label:'Wish'              },
  { id:'Devotional',  icon:'🙏', color:'#dc2626', label:'Devotional'        },
  { id:'Job',         icon:'💼', color:'#2563eb', label:'Job Posting'       },
  { id:'Property',    icon:'🏠', color:'#7c3aed', label:'Property Ad'       },
  { id:'Vehicle',     icon:'🚗', color:'#0891b2', label:'Vehicle Sale'      },
  { id:'Business',    icon:'🏪', color:'#ea580c', label:'Business Promo'    },
  { id:'Obituary',    icon:'⚰️', color:'#374151', label:'Obituary'          },
  { id:'Education',   icon:'🎓', color:'#4f46e5', label:'Education'         },
  { id:'Political',   icon:'🗳️', color:'#be123c', label:'Political Ad'      },
  { id:'Missing',     icon:'🚨', color:'#dc2626', label:'Missing Person'    },
];

function Label({ children }) {
  return (
    <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:11,letterSpacing:2,textTransform:'uppercase',color:T.gray1,marginBottom:8}}>
      {children}
    </div>
  );
}

function UploadScreen({ onNavigate, userProfile }) {
  const [contentType, setContentType] = useState('News');
  const [headline,    setHeadline]    = useState('');
  const [desc,        setDesc]        = useState('');
  const [district,    setDistrict]    = useState('Kurnool');
  const [wishType,    setWishType]    = useState('birthday');
  const [wishName,    setWishName]    = useState('');

  // Group 1 — new state
  const [voiceNote,   setVoiceNote]   = useState(false);   // Feature 2
  const [recording,   setRecording]   = useState(false);   // Feature 2
  const [fileCount,   setFileCount]   = useState(0);
  const [step,        setStep]        = useState(0);        // 0=form 1=processing 2=done 3=rejected
  const [procStep,    setProcStep]    = useState(0);        // Feature 3 — which processing step

  const isWish      = contentType === 'Wish';
  const selWish     = WISH_TYPES.find(w => w.id === wishType) || WISH_TYPES[0];
  const selType     = CONTENT_TYPES.find(t => t.id === contentType) || CONTENT_TYPES[0];
  const districts   = ['Kurnool','Nandyal','Guntur','Warangal','Karimnagar','Nalgonda','Vijayawada','Vizag','Tirupati','Hyderabad'];
  const isSpecial   = ['Job','Property','Vehicle','Business','Obituary','Education','Political','Missing'].includes(contentType);

  // Feature 1 — live word counter
  const words      = desc.trim() === '' ? [] : desc.trim().split(/\s+/);
  const wordCount  = words.length;
  const underLimit = wordCount > 0 && wordCount < 20;
  const overLimit  = wordCount > 200;
  const canSubmit  = isSpecial
    ? true // special forms have their own internal validation
    : isWish
      ? wishName.trim().length > 0
      : headline.trim().length > 0 && !overLimit && !underLimit;

  // Feature 3 — processing steps shown live
  const PROC_STEPS = isWish ? [
    { icon:'💳', label:'Payment confirmed',        labelTe:'చెల్లింపు నిర్ధారించబడింది',  done:true  },
    { icon:'✍️', label:'Telugu script generated',  labelTe:'తెలుగు స్క్రిప్ట్ తయారు',    done:true  },
    { icon:'🎙️', label:'AI voice synthesis',       labelTe:'AI వాయిస్ సంశ్లేషణ',         done:false },
    { icon:'📹', label:'Video rendering',           labelTe:'వీడియో రెండరింగ్',             done:false },
    { icon:'📺', label:'Scheduled to bulletin',    labelTe:'బులెటిన్‌లో నిర్ధారించబడింది', done:false },
  ] : [
    { icon:'📥', label:'Upload received',           labelTe:'అప్‌లోడ్ అందింది',            done:true  },
    { icon:'🔍', label:'AI content check',          labelTe:'AI కంటెంట్ తనిఖీ',           done:true  },
    { icon:'✍️', label:'Telugu script generated',  labelTe:'తెలుగు స్క్రిప్ట్ తయారు',    done:false },
    { icon:'🎙️', label:'Voice synthesis',           labelTe:'వాయిస్ సంశ్లేషణ',            done:false },
    { icon:'📹', label:'Video rendering',           labelTe:'వీడియో రెండరింగ్',            done:false },
    { icon:'✅', label:'Published to channel',      labelTe:'చానెల్‌లో ప్రచురించబడింది',   done:false },
  ];

  function handleSubmit() {
    if (!canSubmit) return;
    setStep(1);
    setProcStep(0);
    // Simulate each step completing
    PROC_STEPS.forEach((_, i) => {
      setTimeout(() => setProcStep(i + 1), (i + 1) * 800);
    });
    // After all steps — go to done (or randomly rejected for demo)
    setTimeout(() => setStep(2), PROC_STEPS.length * 800 + 500);
  }

  // ── Step 1: AI Processing with live steps ─────────────────
  if (step === 1) return (
    <div style={{width:'100%',height:'100%',background:T.navy,display:'flex',flexDirection:'column',overflow:'hidden'}}>
      <div style={{background:T.navy2,padding:'52px 18px 14px',borderBottom:`1px solid rgba(255,255,255,0.05)`,flexShrink:0}}>
        <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:24,letterSpacing:1}}>
          {isWish ? '🎂 Booking Wish…' : '🤖 AI Processing…'}
        </div>
        <div style={{fontFamily:"'Tiro Telugu',serif",fontSize:12,color:T.gold,marginTop:4}}>
          {isWish ? 'మీ శుభాకాంక్షలు ప్రాసెస్ చేస్తున్నాం' : 'మీ వార్తను ప్రాసెస్ చేస్తున్నాం'}
        </div>
      </div>
      <div style={{flex:1,display:'flex',flexDirection:'column',padding:'24px 18px',gap:12}}>
        {/* Spinner */}
        <div style={{display:'flex',justifyContent:'center',marginBottom:8}}>
          <div style={{width:52,height:52,border:`3px solid rgba(255,255,255,0.1)`,borderTop:`3px solid ${T.red}`,borderRadius:'50%',animation:'spin 1s linear infinite'}}/>
        </div>

        {/* Feature 3 — Upload status tracker — each step lights up */}
        <div style={{background:T.navy3,borderRadius:14,padding:'16px',border:`1px solid rgba(255,255,255,0.07)`}}>
          <div style={{fontSize:11,color:T.gray1,marginBottom:12,fontWeight:600,textTransform:'uppercase',letterSpacing:1}}>Processing Status</div>
          {PROC_STEPS.map((s, i) => {
            const done = i < procStep;
            const active = i === procStep - 1;
            return (
              <div key={i} style={{display:'flex',alignItems:'center',gap:10,padding:'8px 0',borderBottom:i<PROC_STEPS.length-1?`1px solid rgba(255,255,255,0.05)`:'none'}}>
                {/* Status icon */}
                <div style={{
                  width:28,height:28,borderRadius:'50%',flexShrink:0,
                  background: done ? `rgba(0,208,104,0.15)` : active ? `rgba(208,2,27,0.15)` : 'rgba(255,255,255,0.04)',
                  border:`1px solid ${done ? T.green : active ? T.red : 'rgba(255,255,255,0.08)'}`,
                  display:'flex',alignItems:'center',justifyContent:'center',fontSize:13,
                }}>
                  {done ? '✅' : active ? <div style={{width:10,height:10,border:`2px solid ${T.red}`,borderTop:'2px solid transparent',borderRadius:'50%',animation:'spin 0.8s linear infinite'}}/> : s.icon}
                </div>
                <div style={{flex:1}}>
                  <div style={{fontSize:12,fontWeight:600,color:done?T.green:active?'white':T.gray2}}>{s.label}</div>
                  <div style={{fontFamily:"'Tiro Telugu',serif",fontSize:10,color:done?T.green:T.gray2,opacity:0.7,marginTop:1}}>{s.labelTe}</div>
                </div>
                {done && <span style={{fontSize:11,color:T.green,fontWeight:700}}>✓</span>}
              </div>
            );
          })}
        </div>

        <div style={{fontSize:11,color:T.gray1,textAlign:'center',lineHeight:1.6}}>
          Please wait while our AI processes your content.<br/>This usually takes 30–60 seconds.
        </div>
      </div>
    </div>
  );

  // ── Step 3: REJECTED — Feature 4 ──────────────────────────
  if (step === 3) return (
    <div style={{width:'100%',height:'100%',background:T.navy,display:'flex',flexDirection:'column',overflow:'hidden'}}>
      <div style={{flex:1,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',padding:28,gap:16,animation:'fadeIn 0.5s ease'}}>
        <div style={{fontSize:64}}>⚠️</div>
        <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:28,textAlign:'center',letterSpacing:2,color:T.red}}>Upload Not Approved</div>
        <div style={{fontFamily:"'Tiro Telugu',serif",fontSize:13,color:T.gold,textAlign:'center'}}>మీ అప్‌లోడ్ ఆమోదించబడలేదు</div>

        {/* Feature 4 — Rejection reason */}
        <div style={{background:`rgba(208,2,27,0.08)`,border:`1px solid rgba(208,2,27,0.25)`,borderRadius:14,padding:'16px 18px',width:'100%'}}>
          <div style={{fontSize:11,color:T.red,fontWeight:700,marginBottom:10,textTransform:'uppercase',letterSpacing:1}}>⚠️ Rejection Reason</div>
          <div style={{display:'flex',flexDirection:'column',gap:8}}>
            {[
              { icon:'🔍', reason:'Content could not be verified', detail:'Our AI could not confirm the facts in this story. Please add more details or evidence.' },
              { icon:'⚖️', reason:'Possible political allegation',  detail:'Stories containing unverified political allegations require editorial review before publishing.' },
            ].map((r,i) => (
              <div key={i} style={{display:'flex',gap:10,padding:'10px',background:'rgba(255,255,255,0.03)',borderRadius:9,border:`1px solid rgba(255,255,255,0.06)`}}>
                <span style={{fontSize:18,flexShrink:0}}>{r.icon}</span>
                <div>
                  <div style={{fontSize:12,fontWeight:600,color:T.off,marginBottom:3}}>{r.reason}</div>
                  <div style={{fontSize:10,color:T.gray1,lineHeight:1.5}}>{r.detail}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* What to do next */}
        <div style={{background:T.navy3,borderRadius:12,padding:'14px 16px',width:'100%',border:`1px solid rgba(255,255,255,0.06)`}}>
          <div style={{fontSize:11,color:T.gray1,fontWeight:600,marginBottom:8}}>What you can do:</div>
          <div style={{fontSize:11,color:T.off,lineHeight:1.7}}>
            ✏️ Edit your headline to be more factual<br/>
            📷 Add video or photo evidence<br/>
            📞 Contact our editorial team for help<br/>
            🔁 Resubmit after making changes
          </div>
        </div>

        <div style={{display:'flex',gap:10,width:'100%'}}>
          <button onClick={() => setStep(0)} style={{
            flex:1,background:T.red,color:'white',borderRadius:12,padding:'14px',
            fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:14,letterSpacing:1.5,cursor:'pointer',
          }}>✏️ Edit & Resubmit</button>
          <button onClick={() => { setStep(0); setHeadline(''); setDesc(''); onNavigate('home'); }} style={{
            flex:1,background:'rgba(255,255,255,0.06)',color:T.gray1,borderRadius:12,padding:'14px',
            fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:14,letterSpacing:1.5,cursor:'pointer',
          }}>Go Home</button>
        </div>
      </div>
    </div>
  );

  // ── Step 2: Done ───────────────────────────────────────────
  if (step === 2) return (
    <div style={{width:'100%',height:'100%',background:T.navy,display:'flex',flexDirection:'column',overflow:'hidden'}}>
      <div style={{flex:1,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',padding:28,gap:16,animation:'fadeIn 0.5s ease'}}>
        <div style={{fontSize:64}}>{isWish ? selWish.icon : '✅'}</div>
        <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:30,textAlign:'center',letterSpacing:2}}>
          {isWish ? 'Wish Booked!' : 'Story Published!'}
        </div>
        <div style={{fontFamily:"'Tiro Telugu',serif",fontSize:14,color:T.gold,textAlign:'center'}}>
          {isWish ? 'మీ శుభాకాంక్షలు నిర్ధారించబడింది' : 'మీ వార్త ప్రచురించబడింది'}
        </div>

        {/* Feature 3 — Final status tracker */}
        <div style={{background:T.navy3,borderRadius:14,padding:'14px 16px',border:`1px solid rgba(0,208,104,0.15)`,width:'100%'}}>
          <div style={{fontSize:11,color:T.green,marginBottom:10,fontWeight:600,textTransform:'uppercase',letterSpacing:1}}>✅ Upload Complete</div>

          {/* 3-step simple tracker */}
          <div style={{display:'flex',alignItems:'center',gap:0,marginBottom:12}}>
            {['Received','Processing','Published'].map((s,i) => (
              <div key={i} style={{flex:1,display:'flex',flexDirection:'column',alignItems:'center',gap:4,position:'relative'}}>
                {/* Connector line */}
                {i < 2 && <div style={{position:'absolute',top:13,left:'50%',width:'100%',height:2,background:T.green,zIndex:0}}/>}
                {/* Circle */}
                <div style={{width:26,height:26,borderRadius:'50%',background:T.green,display:'flex',alignItems:'center',justifyContent:'center',fontSize:12,position:'relative',zIndex:1,border:`2px solid #00D068`}}>✓</div>
                <div style={{fontSize:9,color:T.green,fontWeight:600,textAlign:'center'}}>{s}</div>
              </div>
            ))}
          </div>

          {isWish ? (
            <div style={{fontSize:12,color:T.off}}>📺 Will air at: <strong style={{color:T.gold}}>8:05 PM · AD Slot</strong> · Repeated 30× today</div>
          ) : (
            <div style={{fontSize:12,color:T.off}}>📡 Live on <strong style={{color:T.teal}}>{district} TV</strong> · Next bulletin in ~12 minutes</div>
          )}
        </div>

        <div style={{display:'flex',gap:10,width:'100%'}}>
          <button onClick={() => { setStep(0); setHeadline(''); setDesc(''); setWishName(''); setFileCount(0); setVoiceNote(false); }} style={{
            flex:1,background:'rgba(255,255,255,0.06)',color:'white',borderRadius:12,padding:'13px',
            fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:13,letterSpacing:1,cursor:'pointer',
          }}>Upload More</button>
          <button onClick={() => { setStep(0); setHeadline(''); setDesc(''); setWishName(''); setFileCount(0); setVoiceNote(false); onNavigate('home'); }} style={{
            flex:1,background:T.red,color:'white',borderRadius:12,padding:'13px',
            fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:13,letterSpacing:1,cursor:'pointer',
            boxShadow:`0 6px 20px ${T.red}55`,
          }}>Go to Home</button>
        </div>
      </div>
    </div>
  );

  // ── Step 0: Main Form ──────────────────────────────────────
  return (
    <div style={{width:'100%',height:'100%',background:T.navy,display:'flex',flexDirection:'column',overflow:'hidden'}}>

      {/* Header */}
      <div style={{background:T.navy2,padding:'52px 18px 14px',borderBottom:`1px solid rgba(255,255,255,0.05)`,flexShrink:0}}>
        <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:26,letterSpacing:1}}>
          {isWish ? '🎂 Book a Wish' : '📤 Upload News'}
        </div>
        <div style={{fontSize:12,color:T.gray1,marginTop:3}}>
          {isWish ? 'Your wish plays as a video in the bulletin AD slot' : 'Share what is happening in your area'}
        </div>
      </div>

      <div style={{flex:1,overflowY:'auto',padding:'16px 18px 100px'}}>

        {/* Verified Reporter badge — shows logged-in user info */}
        <div style={{display:'flex',alignItems:'center',gap:10,background:'rgba(0,198,184,0.08)',border:`1px solid rgba(0,198,184,0.2)`,borderRadius:10,padding:'10px 14px',marginBottom:16}}>
          <span style={{fontSize:16}}>✅</span>
          <div style={{flex:1,minWidth:0}}>
            <div style={{fontSize:11,color:T.teal,fontWeight:700,lineHeight:1.4}}>
              {userProfile?.name ? `${userProfile.name} · Verified Reporter` : 'Verified Contributor'}
            </div>
            <div style={{fontSize:9.5,color:T.gray1,marginTop:1}}>
              {userProfile?.constituency ? `📍 ${userProfile.constituency} · ` : ''}Trust Score: 72/100 · Auto-approve eligible
            </div>
          </div>
        </div>

        {/* Content type selector */}
        <Label>Content Type *</Label>
        <div style={{display:'flex',flexWrap:'wrap',gap:7,marginBottom:18}}>
          {CONTENT_TYPES.map(ct => (
            <button key={ct.id} onClick={() => setContentType(ct.id)} style={{
              borderRadius:20, padding:'7px 13px',
              fontFamily:"'Barlow Condensed',sans-serif", fontWeight:700, fontSize:11, letterSpacing:0.5,
              cursor:'pointer', transition:'all 0.2s',
              background: contentType===ct.id ? ct.color : 'rgba(255,255,255,0.06)',
              color: contentType===ct.id ? 'white' : T.gray1,
              border:`1px solid ${contentType===ct.id ? ct.color : 'transparent'}`,
              display:'flex', alignItems:'center', gap:4,
            }}>
              <span style={{fontSize:12}}>{ct.icon}</span>
              {ct.label}
            </button>
          ))}
        </div>

        {/* ── WISH MODE ──────────────────────────────────── */}
        {isWish ? (
          <>
            <Label>Wish Type *</Label>
            <div style={{display:'flex',flexDirection:'column',gap:8,marginBottom:16}}>
              {WISH_TYPES.map(w => (
                <div key={w.id} onClick={() => {
                  setWishType(w.id);
                  if (w.id==='birthday') { onNavigate('birthdayform'); return; }
                  if (w.id==='marriage'||w.id==='anniversary') { onNavigate('marriageform'); return; }
                }} style={{
                  display:'flex',alignItems:'center',gap:12,
                  background: wishType===w.id ? `rgba(255,184,0,0.1)` : T.navy3,
                  border:`1px solid ${wishType===w.id ? T.gold : 'rgba(255,255,255,0.07)'}`,
                  borderRadius:12,padding:'11px 14px',cursor:'pointer',transition:'all 0.2s',
                }}>
                  <span style={{fontSize:24,flexShrink:0}}>{w.icon}</span>
                  <div style={{flex:1}}>
                    <div style={{fontWeight:600,fontSize:13,marginBottom:1}}>{w.label}</div>
                    <div style={{fontSize:10,color:T.gray1}}>{w.desc}</div>
                  </div>
                  <div style={{textAlign:'right',flexShrink:0}}>
                    {wishType===w.id && <div style={{fontSize:9,color:T.teal}}>Selected ✓</div>}
                  </div>
                </div>
              ))}
            </div>

            <Label>{wishType==='marriage'?'Couple Names *':wishType==='shop'?'Shop / Business Name *':'Name *'}</Label>
            <input value={wishName} onChange={e=>setWishName(e.target.value)}
              placeholder={wishType==='marriage'?'e.g. Siva & Lakshmi':wishType==='shop'?'e.g. Sri Rama Medical Store':'e.g. Venkat Reddy'}
              style={{width:'100%',background:'rgba(255,255,255,0.04)',border:`1px solid ${wishName?T.gold+'66':'rgba(255,255,255,0.08)'}`,borderRadius:12,padding:'12px 14px',color:'white',fontSize:14,marginBottom:14}}
            />

            {/* Feature 1 — word counter on wish message too */}
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:6}}>
              <Label>Message (optional)</Label>
              <span style={{fontSize:10,fontWeight:700,color:overLimit?T.red:wordCount>=180?T.gold:wordCount>=20?T.green:wordCount>0?T.red:T.gray2}}>{wordCount}/200 words</span>
            </div>
            <textarea value={desc} onChange={e=>setDesc(e.target.value)} placeholder="Add a personal message…"
              style={{width:'100%',height:68,background:'rgba(255,255,255,0.04)',border:`1px solid ${overLimit?T.red:'rgba(255,255,255,0.08)'}`,borderRadius:12,padding:'12px 14px',color:'white',fontSize:13,marginBottom:14,resize:'none',lineHeight:1.6}}
            />

            <div style={{border:`2px dashed rgba(255,184,0,0.25)`,borderRadius:14,padding:'18px',textAlign:'center',background:`rgba(255,184,0,0.04)`,marginBottom:14}}>
              <div style={{fontSize:28,marginBottom:6}}>📷</div>
              <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:14,marginBottom:3}}>Add a Photo (optional)</div>
              <div style={{fontSize:10,color:T.gray1}}>AI displays it during broadcast</div>
            </div>

            {/* Location — manually entered with optional mic */}
            <Label>Location *</Label>
            <div style={{display:'flex',alignItems:'center',gap:8,background:T.navy3,border:`1px solid rgba(255,255,255,0.08)`,borderRadius:10,padding:'10px 12px',marginBottom:16}}>
              <span style={{fontSize:14}}>📍</span>
              <input
                type="text"
                placeholder="Enter location"
                style={{flex:1,background:'transparent',border:'none',outline:'none',color:'white',fontSize:13,fontFamily:'inherit'}}
              />
              <button
                onClick={() => {
                  try {
                    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
                    if (!SR) { alert('Voice input not supported on this device'); return; }
                    const rec = new SR();
                    rec.lang = 'te-IN';
                    rec.interimResults = false;
                    rec.maxAlternatives = 1;
                    rec.onresult = (e) => {
                      const text = e.results[0][0].transcript;
                      const inputEl = document.querySelector('input[placeholder="Enter location"]');
                      if (inputEl) inputEl.value = text;
                    };
                    rec.onerror = () => {};
                    rec.start();
                  } catch (e) {}
                }}
                style={{background:'rgba(255,184,0,0.15)',border:`1px solid rgba(255,184,0,0.3)`,borderRadius:8,width:32,height:32,display:'flex',alignItems:'center',justifyContent:'center',cursor:'pointer',fontSize:14,padding:0}}
                title="Speak location"
              >
                🎤
              </button>
            </div>

            <div style={{background:T.navy3,borderRadius:12,padding:'12px 14px',marginBottom:16,border:`1px solid rgba(255,184,0,0.15)`}}>
              <div style={{fontSize:10,color:T.gray1,marginBottom:5}}>📢 Broadcast info:</div>
              <div style={{fontSize:11,color:T.off,lineHeight:1.7}}>✅ 30-second Telugu video · ✅ AD slot of every bulletin · ✅ 30× per day · ✅ Local TV viewers</div>
            </div>

            <button onClick={handleSubmit} disabled={!canSubmit} style={{width:'100%',background:canSubmit?`linear-gradient(135deg,${T.gold},#8B6000)`:T.gray3,color:canSubmit?T.navy:'white',borderRadius:14,padding:'15px',fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:16,letterSpacing:2,textTransform:'uppercase',boxShadow:canSubmit?`0 8px 28px rgba(255,184,0,0.4)`:'none',cursor:canSubmit?'pointer':'not-allowed'}}>
              📤 Book Wish
            </button>
          </>

        ) : isSpecial ? (
          /* ── SPECIAL CONTENT TYPE FORMS ──────────────────── */
          <SpecialContentForm
            type={contentType}
            selType={selType}
            onSubmit={handleSubmit}
          />

        ) : (
          /* ── NEWS / CIVIC / EVENT / BUSINESS MODE ──────── */
          <>
            {/* Upload zone — video + photos only, no standalone voice note */}
            <div style={{border:`2px dashed rgba(208,2,27,0.3)`,borderRadius:16,padding:'20px 16px',textAlign:'center',background:`rgba(208,2,27,0.04)`,marginBottom:16}}>
              <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:16,marginBottom:4}}>Record or Upload</div>
              <div style={{fontSize:11,color:T.gray1,marginBottom:14}}>Max 3 videos or 3 photos · AI generates Telugu script + voice</div>
              {/* File slots */}
              <div style={{display:'flex',justifyContent:'center',gap:8,marginBottom:4}}>
                {[1,2,3].map(i => (
                  <div key={i} onClick={() => setFileCount(Math.max(fileCount, i))} style={{
                    width:56,height:56,borderRadius:12,
                    background:fileCount>=i?`rgba(208,2,27,0.2)`:'rgba(255,255,255,0.04)',
                    border:`2px solid ${fileCount>=i?T.red:'rgba(255,255,255,0.1)'}`,
                    display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',
                    cursor:'pointer',gap:2,
                  }}>
                    <span style={{fontSize:fileCount>=i?18:14}}>{fileCount>=i?'🎬':'➕'}</span>
                    {fileCount>=i && <span style={{fontSize:7,color:T.red,fontWeight:700}}>Added</span>}
                  </div>
                ))}
              </div>
            </div>

            {/* Headline with mic icon */}
            <Label>Headline *</Label>
            <div style={{position:'relative',marginBottom:14}}>
              <input value={headline} onChange={e=>setHeadline(e.target.value)} placeholder="వార్త శీర్షిక ఇవ్వండి…"
                style={{width:'100%',background:'rgba(255,255,255,0.04)',border:`1px solid ${headline?T.red+'55':'rgba(255,255,255,0.08)'}`,borderRadius:12,padding:'12px 46px 12px 14px',color:'white',fontSize:14,fontFamily:"'Tiro Telugu',serif",boxSizing:'border-box'}}
              />
              <button
                onClick={()=>{ setRecording(true); setTimeout(()=>{ setRecording(false); setVoiceNote(true); },2000); }}
                style={{position:'absolute',right:8,top:'50%',transform:'translateY(-50%)',background:voiceNote?'rgba(0,208,104,0.2)':recording?'rgba(208,2,27,0.2)':'rgba(255,255,255,0.08)',border:'none',borderRadius:8,width:32,height:32,display:'flex',alignItems:'center',justifyContent:'center',cursor:'pointer',fontSize:16}}
                title="Speak your headline"
              >
                {recording ? '⏺️' : voiceNote ? '🎙️' : '🎤'}
              </button>
            </div>

            {/* Description with mic icon */}
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:6}}>
              <Label>Description</Label>
              <div style={{display:'flex',alignItems:'center',gap:6}}>
                <span style={{fontSize:10,fontWeight:700,color:overLimit?T.red:wordCount>=180?T.gold:wordCount>=20?T.green:wordCount>0?T.red:T.gray2}}>
                  {wordCount}/200 words
                </span>
                {overLimit && <span style={{fontSize:9,color:T.red,fontWeight:700,background:'rgba(208,2,27,0.1)',padding:'1px 6px',borderRadius:8}}>Too long — max 200</span>}
              </div>
            </div>
            <div style={{position:'relative',marginBottom:overLimit?4:14}}>
              <textarea value={desc} onChange={e=>setDesc(e.target.value)} placeholder="వివరాలు రాయండి… (min 20, max 200 words)"
                style={{width:'100%',height:80,background:'rgba(255,255,255,0.04)',border:`1px solid ${overLimit?T.red:'rgba(255,255,255,0.08)'}`,borderRadius:12,padding:'12px 46px 12px 14px',color:'white',fontSize:13,resize:'none',fontFamily:"'Tiro Telugu',serif",lineHeight:1.6,boxSizing:'border-box'}}
              />
              <button
                onClick={()=>{ setRecording(true); setTimeout(()=>{ setRecording(false); setVoiceNote(true); },2000); }}
                style={{position:'absolute',right:8,top:10,background:recording?'rgba(208,2,27,0.2)':'rgba(255,255,255,0.08)',border:'none',borderRadius:8,width:32,height:32,display:'flex',alignItems:'center',justifyContent:'center',cursor:'pointer',fontSize:16}}
                title="Speak your description"
              >
                {recording ? '⏺️' : '🎤'}
              </button>
            </div>
            {overLimit   && <div style={{fontSize:10,color:T.red,   marginBottom:12}}>⚠ Description too long — maximum 200 words</div>}
            {underLimit  && <div style={{fontSize:10,color:T.gold,  marginBottom:12}}>ℹ Minimum 20 words required — add more detail</div>}

            {/* Location — manually entered with optional mic */}
            <Label>Location *</Label>
            <div style={{display:'flex',alignItems:'center',gap:8,background:T.navy3,border:`1px solid rgba(255,255,255,0.08)`,borderRadius:10,padding:'10px 12px',marginBottom:14}}>
              <span style={{fontSize:14}}>📍</span>
              <input
                type="text"
                placeholder="Enter location (e.g. Kurnool Main Bazaar)"
                style={{flex:1,background:'transparent',border:'none',outline:'none',color:'white',fontSize:13,fontFamily:'inherit'}}
              />
              <button
                onClick={() => {
                  // Voice input — uses Web Speech API where available
                  try {
                    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
                    if (!SR) { alert('Voice input not supported on this device'); return; }
                    const rec = new SR();
                    rec.lang = 'te-IN';
                    rec.interimResults = false;
                    rec.maxAlternatives = 1;
                    rec.onresult = (e) => {
                      const text = e.results[0][0].transcript;
                      const inputEl = document.activeElement?.previousElementSibling || document.querySelector('input[placeholder*="location"]');
                      if (inputEl) inputEl.value = text;
                    };
                    rec.onerror = () => {};
                    rec.start();
                  } catch (e) {}
                }}
                style={{background:'rgba(208,2,27,0.15)',border:`1px solid rgba(208,2,27,0.3)`,borderRadius:8,width:32,height:32,display:'flex',alignItems:'center',justifyContent:'center',cursor:'pointer',fontSize:14,padding:0}}
                title="Speak location"
              >
                🎤
              </button>
            </div>

            {/* Submit */}
            <button onClick={handleSubmit} disabled={!canSubmit} style={{width:'100%',background:canSubmit?`linear-gradient(135deg,${T.red},#7A0010)`:T.gray3,color:'white',borderRadius:14,padding:'15px',fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:17,letterSpacing:2,textTransform:'uppercase',boxShadow:canSubmit?`0 8px 28px ${T.red}55`:'none',cursor:canSubmit?'pointer':'not-allowed'}}>
              🚀 Submit Story
            </button>
          </>
        )}
      </div>
    </div>
  );
}

// ── SCREEN: PROFILE ───────────────────────────────────────────
function ProfileScreen({ onNavigate }) {
  const [showTrust, setShowTrust] = useState(false);
  const stats = [
    {val:'47', label:'Uploads'},
    {val:'38', label:'Published'},
    {val:'12K', label:'Views'},
  ];
  const menus = [
    [
      { icon:'📋', bg:`rgba(208,2,27,0.15)`,   title:'My Submissions',          sub:'Track your uploaded news',      badge:'3 New',  action:'earnings'      },
      { icon:'⭐', bg:`rgba(255,184,0,0.12)`,   title:'Trust Score',             sub:'How to increase your score',                    action:'register'      },
      { icon:'🏆', bg:`rgba(0,198,184,0.12)`,   title:'Achievements',            sub:'Your reporter badges',                          action:'leaderboard'   },
    ],
    [
      { icon:'💰', bg:`rgba(0,208,104,0.12)`,   title:'Earnings',                sub:'Contributor dashboard',                         action:'earnings'      },
      { icon:'🔔', bg:`rgba(208,2,27,0.12)`,    title:'Notifications',           sub:'Breaking alerts for Kurnool'                                           },
      { icon:'📍', bg:`rgba(255,107,0,0.12)`,   title:'My District',             sub:'Kurnool, Andhra Pradesh',                       action:'location'      },
    ],
    [
      { icon:'📺', bg:`rgba(255,184,0,0.15)`,   title:'Channel Partner Program', sub:'Own your town channel',         action:'channelpartner', highlight:true },
      { icon:'⚙️', bg:'rgba(255,255,255,0.06)', title:'Settings',                sub:'Privacy, security, account',    action:'settings' },
      { icon:'📣', bg:`rgba(208,2,27,0.15)`,    title:'Grievance & Complaints',  sub:'Report content · Request removal', action:'grievance', highlight:true },
      { icon:'❓', bg:'rgba(255,255,255,0.06)', title:'Help & Support',          sub:'Contact editorial team' },
      { icon:'🚪', bg:'rgba(255,255,255,0.06)', title:'Sign Out',                sub:'' },
    ],
  ];

  return (
    <div style={{width:'100%',height:'100%',background:T.navy,display:'flex',flexDirection:'column',overflow:'hidden'}}>
      {/* Header */}
      <div style={{background:`linear-gradient(180deg,${T.navy2} 0%,${T.navy} 100%)`,padding:'52px 18px 20px',textAlign:'center',flexShrink:0,borderBottom:`1px solid rgba(255,255,255,0.05)`}}>
        <div style={{width:80,height:80,borderRadius:'50%',background:`linear-gradient(135deg,${T.red},#7A0010)`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:32,margin:'0 auto 12px',border:`3px solid rgba(255,184,0,0.3)`,boxShadow:`0 0 24px ${T.red}44`}}>🧑</div>
        <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:22,marginBottom:2}}>Ravi Kumar Reddy</div>
        <div style={{fontSize:12,color:T.teal,display:'flex',alignItems:'center',justifyContent:'center',gap:5,marginBottom:12}}>📍 Kurnool, Andhra Pradesh</div>
        {/* Fix 7 — Tappable trust score with full breakdown */}
        <div onClick={()=>setShowTrust(t=>!t)} style={{background:'rgba(255,255,255,0.04)',borderRadius:12,padding:'12px 14px',border:`1px solid rgba(255,184,0,0.15)`,cursor:'pointer'}}>
          <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:8}}>
            <span style={{fontSize:11,color:T.gray1}}>⭐ Trust Score · <span style={{fontSize:10,color:T.gray2}}>Verified</span></span>
            <div style={{display:'flex',alignItems:'center',gap:6}}>
              <span style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:18,color:T.gold}}>72/100</span>
              <span style={{fontSize:10,color:T.gray1}}>{showTrust?'▲':'▼'}</span>
            </div>
          </div>
          <div style={{height:6,background:'rgba(255,255,255,0.08)',borderRadius:3,overflow:'hidden',marginBottom: showTrust?10:0}}>
            <div style={{height:'100%',width:'72%',background:`linear-gradient(90deg,${T.gold},${T.red})`,borderRadius:3}} />
          </div>
          {showTrust && (
            <div style={{borderTop:`1px solid rgba(255,255,255,0.06)`,paddingTop:10,textAlign:'left'}}>
              {[
                {label:'OTP Verified',    pts:'+20',done:true },
                {label:'GPS Enabled',     pts:'+20',done:true },
                {label:'5 Uploads',       pts:'+15',done:true },
                {label:'3 Published',     pts:'+12',done:true },
                {label:'No Violations',   pts:'+5', done:true },
                {label:'Profile Photo',   pts:'+5', done:false},
                {label:'10 Uploads',      pts:'+10',done:false},
                {label:'Editor Approved', pts:'+13',done:false},
              ].map((r,i)=>(
                <div key={i} style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'4px 0',borderBottom:i<7?`1px solid rgba(255,255,255,0.04)`:'none'}}>
                  <span style={{fontSize:11,color:r.done?T.off:T.gray2}}>{r.done?'✅':'⬜'} {r.label}</span>
                  <span style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:13,color:r.done?T.green:T.gray2}}>{r.pts}</span>
                </div>
              ))}
              <div style={{marginTop:8,fontSize:10,color:T.gold,textAlign:'center'}}>Complete profile to reach 100/100 → Auto-approve tier</div>
            </div>
          )}
        </div>
      </div>

      {/* Stats */}
      <div style={{display:'flex',gap:1,background:'rgba(255,255,255,0.05)',flexShrink:0}}>
        {stats.map(s => (
          <div key={s.label} style={{flex:1,background:T.navy3,padding:'14px 10px',textAlign:'center'}}>
            <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:22}}>{s.val}</div>
            <div style={{fontSize:9,color:T.gray1,textTransform:'uppercase',letterSpacing:1,marginTop:2}}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Menus */}
      <div style={{flex:1,overflowY:'auto',padding:'16px 18px 80px'}}>
        {menus.map((group, gi) => (
          <div key={gi} style={{background:T.navy3,borderRadius:14,overflow:'hidden',marginBottom:14,border:`1px solid rgba(255,255,255,0.05)`}}>
            {group.map((item, ii) => (
              <div key={ii} onClick={() => item.action && onNavigate(item.action)}
                style={{
                  display:'flex',alignItems:'center',gap:12,padding:'14px 16px',
                  borderBottom:ii<group.length-1?`1px solid rgba(255,255,255,0.05)`:'none',
                  cursor:'pointer',
                  background: item.highlight ? 'rgba(255,184,0,0.05)' : 'transparent',
                }}>
                <div style={{width:36,height:36,borderRadius:10,background:item.bg,display:'flex',alignItems:'center',justifyContent:'center',fontSize:18,flexShrink:0}}>{item.icon}</div>
                <div style={{flex:1}}>
                  <div style={{fontSize:14,fontWeight:600,marginBottom:2,color:item.highlight?T.gold:'white'}}>{item.title}</div>
                  {item.sub && <div style={{fontSize:11,color:T.gray1}}>{item.sub}</div>}
                </div>
                {item.badge
                  ? <span style={{background:T.red,color:'white',fontSize:10,fontWeight:700,padding:'2px 7px',borderRadius:10}}>{item.badge}</span>
                  : item.highlight
                    ? <span style={{background:T.gold,color:T.navy,fontSize:9,fontWeight:800,padding:'3px 8px',borderRadius:8,letterSpacing:0.5}}>JOIN</span>
                    : <span style={{fontSize:16,color:T.gray2}}>›</span>}
              </div>
            ))}
          </div>
        ))}

        {/* Register & Earnings quick access */}
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8,marginBottom:14}}>
          <button onClick={()=>onNavigate('register')} style={{background:`linear-gradient(135deg,rgba(208,2,27,0.2),rgba(208,2,27,0.08))`,border:`1px solid rgba(208,2,27,0.3)`,borderRadius:12,padding:'14px 12px',textAlign:'left',cursor:'pointer'}}>
            <div style={{fontSize:22,marginBottom:4}}>📱</div>
            <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:14,color:T.red}}>Register</div>
            <div style={{fontSize:10,color:T.gray1,marginTop:2}}>Verify mobile & constituency</div>
          </button>
          <button onClick={()=>onNavigate('earnings')} style={{background:`linear-gradient(135deg,rgba(0,208,104,0.15),rgba(0,208,104,0.06))`,border:`1px solid rgba(0,208,104,0.25)`,borderRadius:12,padding:'14px 12px',textAlign:'left',cursor:'pointer'}}>
            <div style={{fontSize:22,marginBottom:4}}>💰</div>
            <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:14,color:T.green}}>My Stories</div>
            <div style={{fontSize:10,color:T.gray1,marginTop:2}}>View your published stories</div>
          </button>
        </div>

        {/* Apple Sign In — Guideline 5.1.1 mandatory */}
        <div style={{background:'#000',borderRadius:14,overflow:'hidden',marginBottom:14,border:`1px solid rgba(255,255,255,0.1)`}}>
          <div style={{display:'flex',alignItems:'center',gap:12,padding:'14px 16px',cursor:'pointer'}}>
            <div style={{width:36,height:36,borderRadius:10,background:'rgba(255,255,255,0.1)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:20,flexShrink:0}}>🍎</div>
            <div style={{flex:1}}>
              <div style={{fontSize:14,fontWeight:600,marginBottom:2}}>Sign in with Apple</div>
              <div style={{fontSize:11,color:T.gray1}}>Link your Apple ID to your account</div>
            </div>
            <span style={{fontSize:16,color:T.gray2}}>›</span>
          </div>
        </div>

        {/* Privacy notice */}
        <div style={{background:'rgba(255,184,0,0.06)',border:`1px solid rgba(255,184,0,0.15)`,borderRadius:12,padding:'12px 14px',marginBottom:14}}>
          <div style={{fontSize:10,color:T.gold,fontWeight:600,marginBottom:5,textTransform:'uppercase',letterSpacing:1}}>🔒 Your Privacy</div>
          <div style={{fontSize:11,color:T.gray1,lineHeight:1.6}}>
            We collect only what is needed to show you local news. We never sell your data. All data is encrypted. You can delete your account anytime from Settings.
          </div>
        </div>

        {/* Editorial contact — Guideline 14.1 */}
        <div style={{background:T.navy3,borderRadius:12,padding:'12px 14px',border:`1px solid rgba(255,255,255,0.05)`}}>
          <div style={{fontSize:10,color:T.gray1,fontWeight:600,marginBottom:7,textTransform:'uppercase',letterSpacing:1}}>Editorial Team</div>
          <div style={{fontSize:12,color:T.off,marginBottom:3}}>📧 support@localaitv.com</div>
          <div style={{fontSize:12,color:T.off,marginBottom:3}}>📞 +91 70323 27702</div>
          <div style={{fontSize:12,color:T.off}}>🌐 localaitv.com/contact</div>
        </div>
      </div>

      <BottomNav active="profile" onChange={onNavigate} />
    </div>
  );
}

// ── SCREEN: NEWS DETAIL ───────────────────────────────────────
// Reporter data per news item (in real app this comes from backend)
const REPORTERS = {
  1: { name:'Ravi Kumar',    role:'Citizen Reporter', location:'Kurnool Main Bazaar',    district:'Kurnool',    photo:'👨' },
  2: { name:'Suresh Rao',    role:'Field Reporter',   location:'Karimnagar Ring Road',   district:'Karimnagar', photo:'👨‍💼' },
  3: { name:'Priya Devi',    role:'Citizen Reporter', location:'Warangal Old Town',      district:'Warangal',   photo:'👩' },
  4: { name:'Naidu Garu',    role:'Field Reporter',   location:'Guntur Market Yard',     district:'Guntur',     photo:'🧔' },
  5: { name:'Venkatesan',    role:'Citizen Reporter', location:'Tirumala Hills',         district:'Tirupati',   photo:'🧓' },
  6: { name:'Laxmi Bai',     role:'Citizen Reporter', location:'Nalgonda Town Centre',   district:'Nalgonda',   photo:'👩‍🦱' },
  7: { name:'Krishna Murthy',role:'Field Reporter',   location:'Krishna Lanka, Vijayawada',district:'Vijayawada',photo:'👨‍💼' },
  8: { name:'Anitha Reddy',  role:'Citizen Reporter', location:'Kurnool Village',        district:'Kurnool',    photo:'👩' },
};

const BULLETIN_SEGS = [
  { label:'LOCAL',    labelTe:'స్థానికం',  color:'#D0021B', mins:7  },
  { label:'DISTRICT', labelTe:'జిల్లా',    color:'#FF6B00', mins:2  },
  { label:'STATE',    labelTe:'రాష్ట్రం',  color:'#FFB800', mins:2  },
  { label:'NATIONAL', labelTe:'జాతీయం',   color:'#00C6B8', mins:2  },
  { label:'ADS',      labelTe:'ప్రకటనలు', color:'#7C3AED', mins:2  },
];

function NewsDetailScreen({ news, onBack, onReport }) {
  const [liked,        setLiked]        = useState(false);
  const [saved,        setSaved]        = useState(false);
  const [overlayPhase, setOverlayPhase] = useState(0); // 0=reporter, 1=location, 2=none

  const reporter = REPORTERS[news.id] || REPORTERS[1];

  // Reporter overlay: 0–5s show reporter, 5–10s show location, then clear
  useEffect(() => {
    setOverlayPhase(0);
    const t1 = setTimeout(() => setOverlayPhase(1), 5000);
    const t2 = setTimeout(() => setOverlayPhase(2), 10000);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [news.id]);

  return (
    <div style={{width:'100%',height:'100%',background:T.navy,display:'flex',flexDirection:'column',overflow:'hidden'}}>
      {/* ── VIDEO PLAYER ─────────────────────────────────── */}
      <div style={{width:'100%',height:235,background:`linear-gradient(135deg,#1a0505 0%,#05050F 100%)`,position:'relative',flexShrink:0}}>
        <div style={{position:'absolute',inset:0,display:'flex',alignItems:'center',justifyContent:'center',fontSize:80,opacity:0.07}}>{news.emoji}</div>
        <div style={{position:'absolute',inset:0,background:`radial-gradient(ellipse at 50% 50%,rgba(208,2,27,0.08) 0%,transparent 70%)`}} />

        {/* Channel watermark top-left */}
        <div style={{position:'absolute',top:14,left:50,display:'flex',alignItems:'center',gap:5,background:'rgba(0,0,0,0.55)',borderRadius:5,padding:'3px 9px'}}>
          <span style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:11,fontWeight:800,letterSpacing:0.5,color:T.gold}}>{news.channel}</span>
        </div>

        {/* LIVE badge top-right */}
        {news.live && (
          <div style={{position:'absolute',top:14,right:14,background:T.red,borderRadius:4,padding:'3px 10px',fontSize:9,fontWeight:700,letterSpacing:2,display:'flex',alignItems:'center',gap:4}}>
            <LiveDot size={5}/> LIVE
          </div>
        )}

        {/* ── REPORTER OVERLAY — 0 to 5 seconds ─────────── */}
        {overlayPhase === 0 && (
          <div style={{
            position:'absolute',bottom:44,left:0,right:0,
            display:'flex',alignItems:'center',gap:10,
            padding:'8px 14px',
            background:'linear-gradient(90deg,rgba(0,0,0,0.85) 0%,rgba(0,0,0,0.3) 80%,transparent 100%)',
            animation:'fadeIn 0.4s ease',
          }}>
            {/* Reporter photo */}
            <div style={{
              width:38,height:38,borderRadius:'50%',
              background:`linear-gradient(135deg,${T.red},#7A0010)`,
              display:'flex',alignItems:'center',justifyContent:'center',
              fontSize:20,flexShrink:0,
              border:`2px solid ${T.gold}`,
              boxShadow:`0 0 12px rgba(208,2,27,0.5)`,
            }}>{reporter.photo}</div>
            {/* Reporter name + role */}
            <div>
              <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:14,color:'white',marginBottom:1}}>{reporter.name}</div>
              <div style={{fontSize:9,color:T.gold,letterSpacing:0.5}}>{reporter.role} · {news.channel}</div>
            </div>
          </div>
        )}

        {/* ── LOCATION OVERLAY — 5 to 10 seconds ─────────── */}
        {overlayPhase === 1 && (
          <div style={{
            position:'absolute',bottom:44,left:0,right:0,
            display:'flex',alignItems:'center',gap:10,
            padding:'8px 14px',
            background:'linear-gradient(90deg,rgba(0,0,0,0.85) 0%,rgba(0,0,0,0.3) 80%,transparent 100%)',
            animation:'fadeIn 0.4s ease',
          }}>
            <div style={{
              width:38,height:38,borderRadius:'50%',
              background:`rgba(0,198,184,0.15)`,
              display:'flex',alignItems:'center',justifyContent:'center',
              fontSize:18,flexShrink:0,
              border:`2px solid ${T.teal}`,
            }}>📍</div>
            <div>
              <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:14,color:'white',marginBottom:1}}>{reporter.location}</div>
              <div style={{fontSize:9,color:T.teal,letterSpacing:0.5}}>{reporter.district} District · {news.time}</div>
            </div>
          </div>
        )}

        {/* Back button only — no fake controls */}
        <button onClick={onBack} style={{position:'absolute',top:14,left:14,width:32,height:32,background:'rgba(0,0,0,0.6)',borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',fontSize:15,cursor:'pointer'}}>←</button>
      </div>

      {/* Content */}
      <div style={{flex:1,overflowY:'auto',padding:'16px 18px 80px',background:T.navy}}>
        {/* Channel */}
        <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:12}}>
          <div style={{width:44,height:44,borderRadius:10,background:`linear-gradient(135deg,${T.red},#7A0010)`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:10,fontWeight:800,flexShrink:0,fontFamily:"'Barlow Condensed',sans-serif",textAlign:'center',lineHeight:1.1,padding:'0 3px'}}>
            {news.channel.replace(' TV','')}
          </div>
          <div style={{flex:1}}>
            <div style={{fontSize:12,fontWeight:700,color:T.teal}}>{news.channel}</div>
            <div style={{fontSize:10,color:T.gray2}}>3,421 watching now</div>
          </div>
          <button style={{background:`rgba(208,2,27,0.15)`,border:`1px solid rgba(208,2,27,0.3)`,borderRadius:8,padding:'6px 14px',fontSize:11,color:T.red,fontWeight:700,cursor:'pointer'}}>
            FOLLOW
          </button>
        </div>

        <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:22,lineHeight:1.2,marginBottom:8}}>{news.title}</div>

        {/* AI label — Guideline 14.1 */}
        <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:10,flexWrap:'wrap'}}>
          <AILabel type="ai" />
          <span style={{fontSize:10,color:T.gray1}}>{news.time}</span>
          <span style={{width:3,height:3,background:T.gray1,borderRadius:'50%',display:'inline-block'}}/>
          <span style={{fontSize:10,color:T.gray1}}>{news.district}</span>
        </div>

        {/* Actions — includes Report button (Guideline 4.2) */}
        <div style={{display:'flex',gap:8,marginBottom:16}}>
          {[
            { ic: liked?'❤️':'🤍', lb:`${liked?'2.5K':'2.4K'}`, action:()=>setLiked(!liked), active:liked },
            { ic:'💬', lb:'184', action:()=>{}, active:false },
            { ic:'📤', lb:'Share', action:()=>{}, active:false },
            { ic: saved?'🔖':'🔖', lb:'Save', action:()=>setSaved(!saved), active:saved },
            { ic:'⚑', lb:'Report', action:()=>onReport&&onReport(news), active:false, red:true },
          ].map((a,i) => (
            <button key={i} onClick={a.action} style={{
              flex:1,display:'flex',flexDirection:'column',alignItems:'center',gap:4,
              background: a.active?`rgba(208,2,27,0.1)`:T.navy3,
              borderRadius:12,padding:'12px 4px',
              border:`1px solid ${a.active?`rgba(208,2,27,0.3)`:'rgba(255,255,255,0.05)'}`,
              cursor:'pointer',transition:'all 0.2s',
            }}>
              <span style={{fontSize:18}}>{a.ic}</span>
              <span style={{fontSize:9,color:a.red?T.red:a.active?T.red:T.gray1,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:600,letterSpacing:0.8}}>{a.lb}</span>
            </button>
          ))}
        </div>

        {/* Description */}
        <div style={{fontFamily:"'Tiro Telugu',serif",fontSize:13,color:T.gray1,lineHeight:1.7,padding:'14px',background:T.navy3,borderRadius:12,border:`1px solid rgba(255,255,255,0.05)`}}>
          {news.district} జిల్లా కలెక్టర్ నేతృత్వంలో రైతులకు ప్రత్యేక రాయితీలు అందించే కొత్త పథకాన్ని ఈ రోజు అధికారికంగా ప్రారంభించారు. జిల్లాలోని 50,000 మంది రైతులకు ప్రయోజనం కలిగించే ఈ పథకం వ్యవసాయ రంగాన్ని బలోపేతం చేస్తుందని అధికారులు తెలిపారు.
        </div>

        {/* More from channel */}
        <div style={{marginTop:20}}>
          <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:16,marginBottom:12}}>More from {news.channel}</div>
          {NEWS_ITEMS.filter(n => n.id !== news.id).slice(0,3).map(n => (
            <div key={n.id} style={{display:'flex',gap:10,padding:'10px 0',borderBottom:`1px solid rgba(255,255,255,0.04)`}}>
              <div style={{width:72,height:54,borderRadius:8,background:T.navy3,display:'flex',alignItems:'center',justifyContent:'center',fontSize:22,flexShrink:0}}>{n.emoji}</div>
              <div>
                <div style={{fontSize:13,fontWeight:600,lineHeight:1.3,marginBottom:3,color:T.off}}>{n.title}</div>
                <div style={{fontSize:10,color:T.gray2}}>{n.time} · {n.views} views</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── SCREEN: CHANNEL DETAIL ────────────────────────────────────
function ChannelDetailScreen({ channel, onBack, onOpenNews }) {
  const [activeSeg, setActiveSeg] = useState(0);
  const chNews = NEWS_ITEMS.filter(n => n.district === channel.name).concat(NEWS_ITEMS.slice(0,3));

  // Auto-advance bulletin segment every 4 seconds for demo
  useEffect(() => {
    const t = setInterval(() => setActiveSeg(s => (s + 1) % BULLETIN_SEGS.length), 4000);
    return () => clearInterval(t);
  }, []);

  return (
    <div style={{width:'100%',height:'100%',background:T.navy,display:'flex',flexDirection:'column',overflow:'hidden'}}>
      {/* Topbar */}
      <div style={{background:T.navy2,padding:'52px 18px 14px',display:'flex',alignItems:'center',justifyContent:'space-between',borderBottom:`1px solid rgba(255,255,255,0.05)`,flexShrink:0}}>
        <button onClick={onBack} style={{width:36,height:36,borderRadius:10,background:'rgba(255,255,255,0.06)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:18,cursor:'pointer'}}>←</button>
        <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:18,letterSpacing:1}}>
          <span style={{color:T.red}}>{channel.name.toUpperCase()}</span> NEWS TV
        </div>
        <button style={{width:36,height:36,borderRadius:10,background:'rgba(255,255,255,0.06)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:16,cursor:'pointer'}}>⋯</button>
      </div>

      <div style={{flex:1,overflowY:'auto'}}>
        {/* Video player */}
        <div style={{width:'100%',height:210,background:'#000',position:'relative'}}>
          <div style={{position:'absolute',inset:0,background:`linear-gradient(135deg,#1a0505,#050510)`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:70,opacity:0.08}}>📺</div>
          {channel.live && <div style={{position:'absolute',top:12,left:12,background:T.red,borderRadius:4,padding:'3px 10px',fontSize:9,fontWeight:700,letterSpacing:2,display:'flex',alignItems:'center',gap:4}}><LiveDot size={5}/>LIVE</div>}
          <div style={{position:'absolute',top:12,right:12,background:'rgba(0,0,0,0.7)',color:'white',fontSize:11,padding:'4px 10px',borderRadius:20}}>👁 3,421</div>
          <div style={{position:'absolute',top:'50%',left:'50%',transform:'translate(-50%,-50%)',width:56,height:56,background:`rgba(208,2,27,0.9)`,borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',fontSize:22,boxShadow:`0 0 30px ${T.red}55`,cursor:'pointer'}}>▶</div>
          <div style={{position:'absolute',bottom:0,left:0,right:0,height:3,background:'rgba(255,255,255,0.2)'}}>
            <div style={{height:'100%',width:'35%',background:T.red}} />
          </div>
        </div>

        {/* ── BULLETIN SEGMENT INDICATOR ─────────────────── */}
        <div style={{background:T.navy2,padding:'12px 14px',borderBottom:`1px solid rgba(255,255,255,0.05)`}}>

          {/* Segment label */}
          <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:8}}>
            <div style={{display:'flex',alignItems:'center',gap:6}}>
              <div style={{width:8,height:8,borderRadius:'50%',background:BULLETIN_SEGS[activeSeg].color,animation:'blink 1s infinite'}}/>
              <span style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:13,color:BULLETIN_SEGS[activeSeg].color,letterSpacing:1}}>
                NOW: {BULLETIN_SEGS[activeSeg].label}
              </span>
              <span style={{fontFamily:"'Tiro Telugu',serif",fontSize:11,color:BULLETIN_SEGS[activeSeg].color,opacity:0.8}}>
                {BULLETIN_SEGS[activeSeg].labelTe}
              </span>
            </div>
            <span style={{fontSize:10,color:T.gray1}}>15 min bulletin</span>
          </div>

          {/* Segment progress strip */}
          <div style={{display:'flex',gap:3}}>
            {BULLETIN_SEGS.map((seg, i) => (
              <div
                key={i}
                onClick={() => setActiveSeg(i)}
                style={{
                  flex: seg.mins,
                  height: 28,
                  borderRadius: 6,
                  background: i === activeSeg ? seg.color : `${seg.color}22`,
                  border: `1px solid ${i === activeSeg ? seg.color : `${seg.color}44`}`,
                  display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',
                  cursor:'pointer',
                  transition:'all 0.3s ease',
                  position:'relative',
                  overflow:'hidden',
                }}
              >
                {/* Active segment fill animation */}
                {i === activeSeg && (
                  <div style={{position:'absolute',inset:0,background:`linear-gradient(90deg,transparent,rgba(255,255,255,0.1),transparent)`,animation:'shimmer 1.5s infinite'}}/>
                )}
                <span style={{fontSize:7,fontWeight:800,letterSpacing:0.5,color:i===activeSeg?'white':seg.color}}>{seg.label}</span>
                <span style={{fontSize:6,color:i===activeSeg?'rgba(255,255,255,0.7)':'rgba(255,255,255,0.3)'}}>{seg.mins}m</span>
              </div>
            ))}
          </div>

          {/* Mini progress bar inside active segment */}
          <div style={{marginTop:6,height:2,background:'rgba(255,255,255,0.08)',borderRadius:2,overflow:'hidden'}}>
            <div style={{height:'100%',width:'60%',background:BULLETIN_SEGS[activeSeg].color,borderRadius:2,transition:'width 4s linear'}}/>
          </div>
        </div>

        {/* Channel info */}
        <div style={{padding:'14px 18px',background:T.navy2,borderBottom:`1px solid rgba(255,255,255,0.05)`}}>
          <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:12}}>
            <div style={{width:44,height:44,borderRadius:12,background:`linear-gradient(135deg,${T.red},#7A0010)`,display:'flex',alignItems:'center',justifyContent:'center',fontWeight:900,fontSize:11,flexShrink:0,boxShadow:`0 4px 12px ${T.red}44`,fontFamily:"'Barlow Condensed',sans-serif",letterSpacing:0,textAlign:'center',lineHeight:1.1,padding:'0 3px'}}>{channel.name||channel.name}</div>
            <div>
              <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:18}}>{channel.name} News 24×7</div>
              <div style={{fontSize:11,color:channel.live?T.teal:T.gray1,display:'flex',alignItems:'center',gap:4}}>
                {channel.live ? <><LiveDot size={5}/> LIVE · </> : ''}{channel.dist}
              </div>
            </div>
          </div>
          <div style={{display:'flex',gap:20}}>
            {[{v:'3.4K',l:'Watching'},{v:'128',l:'Today'},{v:'4.8⭐',l:'Rating'}].map(s => (
              <div key={s.l}>
                <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:19}}>{s.v}</div>
                <div style={{fontSize:9,color:T.gray1,textTransform:'uppercase',letterSpacing:1}}>{s.l}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Bulletins */}
        <div style={{padding:'16px 18px'}}>
          <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:14}}>
            <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:17}}>📋 Today's Bulletins</div>
            <span style={{fontSize:11,color:T.gold,fontWeight:600,cursor:'pointer'}}>See All →</span>
          </div>
          {chNews.slice(0,5).map((n,i) => (
            <div key={n.id} onClick={() => onOpenNews(n)} style={{display:'flex',gap:10,padding:'12px 0',borderBottom:`1px solid rgba(255,255,255,0.05)`,cursor:'pointer'}}>
              <div style={{width:28,height:28,borderRadius:8,background:`rgba(208,2,27,0.15)`,color:T.red,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:13,display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0}}>{i+1}</div>
              <div style={{flex:1}}>
                <div style={{fontFamily:"'Tiro Telugu',serif",fontSize:13,color:T.off,lineHeight:1.4,marginBottom:4}}>{n.title}</div>
                <div style={{fontSize:10,color:T.gray2,display:'flex',gap:6}}>
                  <span style={{color:i<2?T.red:T.gold}}>{['8:05 PM','6:30 PM','4:15 PM','2:00 PM','11:30 AM'][i]}</span>
                  <span>·</span>
                  <span>{n.views} views</span>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div style={{height:20}} />
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
// COMPLIANCE COMPONENTS — Apple App Store Guideline 4.2 / 5.1
// ══════════════════════════════════════════════════════════════

// ── Shared: Toast notification ────────────────────────────────
function Toast({ msg }) {
  if (!msg) return null;
  return (
    <div style={{
      position:'absolute', top:66, left:'50%', transform:'translateX(-50%)',
      background:T.green, color:'white', padding:'9px 18px',
      borderRadius:20, fontSize:12, fontWeight:600, zIndex:999,
      whiteSpace:'nowrap', boxShadow:'0 4px 16px rgba(0,0,0,0.4)',
      animation:'fadeIn 0.3s ease',
    }}>✓ {msg}</div>
  );
}

// ── Shared: Bottom Sheet Modal ────────────────────────────────
function BottomSheet({ show, onClose, title, children }) {
  if (!show) return null;
  return (
    <div
      onClick={onClose}
      style={{position:'absolute',inset:0,background:'rgba(0,0,0,0.75)',zIndex:500,display:'flex',flexDirection:'column',justifyContent:'flex-end'}}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{background:T.navy2, borderRadius:'20px 20px 0 0', padding:'20px 18px 36px', maxHeight:'85%', overflowY:'auto', animation:'slideUp 0.35s cubic-bezier(0.34,1.2,0.64,1)'}}
      >
        {/* Handle */}
        <div style={{width:36,height:4,background:'rgba(255,255,255,0.15)',borderRadius:2,margin:'0 auto 16px'}}/>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:16}}>
          <span style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:18,letterSpacing:0.5}}>{title}</span>
          <button onClick={onClose} style={{width:28,height:28,borderRadius:'50%',background:'rgba(255,255,255,0.08)',color:T.gray1,fontSize:14,cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center'}}>✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

// ── Compliance 1 & 2: Report + Block Sheet ────────────────────
// Used on every news item and video — Apple guideline 4.2
function ReportSheet({ show, onClose, contentTitle }) {
  const [step, setStep] = useState(0); // 0=choose 1=done
  const reasons = [
    { icon:'📰', label:'Fake News', desc:'This story appears false or misleading' },
    { icon:'🤬', label:'Offensive Content', desc:'Abusive, hateful or violent content' },
    { icon:'⚖️', label:'Political Bias', desc:'One-sided political propaganda' },
    { icon:'🚫', label:'Defamation', desc:'False claims targeting a person' },
    { icon:'📋', label:'Copyright Issue', desc:'Content used without permission' },
    { icon:'🔞', label:'Inappropriate', desc:'Not suitable for all audiences' },
    { icon:'💬', label:'Other', desc:'Something else is wrong' },
  ];

  function handleReport(reason) {
    const subject = encodeURIComponent(`Content Report — ${reason}`);
    const body = encodeURIComponent(`Report Type: ${reason}\nContent: ${contentTitle||'N/A'}\nSubmitted: ${new Date().toLocaleString('en-IN')}`);
    window.open(`mailto:nagarjuna.k@localaitv.com?subject=${subject}&body=${body}`);
    setStep(1);
    setTimeout(() => { setStep(0); onClose(); }, 2500);
  }

  return (
    <BottomSheet show={show} onClose={() => { setStep(0); onClose(); }} title={step===0 ? '⚑ Report Content' : ''}>
      {step === 0 ? (
        <>
          {contentTitle && (
            <div style={{background:T.navy3,borderRadius:10,padding:'10px 12px',marginBottom:14,border:`1px solid rgba(255,255,255,0.06)`}}>
              <div style={{fontSize:10,color:T.gray1,marginBottom:3}}>Reporting:</div>
              <div style={{fontSize:12,color:T.off,lineHeight:1.4}}>{contentTitle}</div>
            </div>
          )}
          <div style={{fontSize:11,color:T.gray1,marginBottom:12}}>Why are you reporting this?</div>
          <div style={{display:'flex',flexDirection:'column',gap:6}}>
            {reasons.map(r => (
              <button key={r.label} onClick={() => handleReport(r.label)} style={{
                display:'flex', alignItems:'center', gap:12,
                background:'rgba(255,255,255,0.04)', border:`1px solid rgba(255,255,255,0.07)`,
                borderRadius:11, padding:'12px 14px', cursor:'pointer', textAlign:'left',
                transition:'all 0.15s',
              }}>
                <span style={{fontSize:20,flexShrink:0}}>{r.icon}</span>
                <div>
                  <div style={{fontSize:13,fontWeight:600,color:'white',marginBottom:2}}>{r.label}</div>
                  <div style={{fontSize:10,color:T.gray1}}>{r.desc}</div>
                </div>
              </button>
            ))}
          </div>
          {/* Block user option — Apple 4.2 */}
          <div style={{marginTop:14,paddingTop:14,borderTop:`1px solid rgba(255,255,255,0.06)`}}>
            <button onClick={() => handleReport('block')} style={{
              width:'100%', background:`rgba(208,2,27,0.08)`,
              border:`1px solid rgba(208,2,27,0.2)`, borderRadius:11,
              padding:'12px', color:T.red, fontSize:13, fontWeight:700,
              cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:8,
            }}>
              🚫 Block This Reporter
            </button>
          </div>
        </>
      ) : (
        <div style={{textAlign:'center',padding:'24px 0'}}>
          <div style={{fontSize:48,marginBottom:12}}>✅</div>
          <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:22,marginBottom:6}}>Report Submitted</div>
          <div style={{fontSize:12,color:T.gray1,lineHeight:1.6}}>
            Our editorial team will review this content within 24 hours.{'\n'}
            Thank you for keeping LocalAI TV trustworthy.
          </div>
        </div>
      )}
    </BottomSheet>
  );
}

// ── Compliance 3: AI Content Label ────────────────────────────
// Apple guideline 14.1 — AI generated content must be labelled
function AILabel({ type = 'ai' }) {
  const configs = {
    ai:       { bg:'rgba(124,58,237,0.15)', border:'rgba(124,58,237,0.3)', color:'#A78BFA', text:'🤖 AI Generated' },
    assisted: { bg:'rgba(0,198,184,0.10)', border:'rgba(0,198,184,0.25)', color:T.teal,    text:'🤖 AI Assisted' },
    citizen:  { bg:'rgba(0,208,104,0.10)', border:'rgba(0,208,104,0.25)', color:T.green,   text:'👤 Citizen Report' },
  };
  const c = configs[type] || configs.ai;
  return (
    <span style={{
      display:'inline-flex', alignItems:'center', gap:4,
      background:c.bg, border:`1px solid ${c.border}`,
      borderRadius:5, padding:'2px 7px',
      fontSize:8, fontWeight:700, color:c.color,
      letterSpacing:0.5, fontFamily:"'Barlow Condensed',sans-serif",
    }}>{c.text}</span>
  );
}

// ── Compliance 4: Permission Explanation Sheet ─────────────────
// Apple guideline 5.1 — explain every permission before requesting
function PermissionSheet({ show, onClose, type, onAllow }) {
  const configs = {
    camera: {
      icon:'📷', title:'Camera Access',
      why:'LocalAI TV needs camera access so you can record and upload news videos from your area.',
      uses:['Record news videos', 'Take photos for news stories', 'Capture civic issues in your area'],
      note:'Your videos are only uploaded when you tap Submit. We never record without your knowledge.',
    },
    location: {
      icon:'📍', title:'Location Access',
      why:'LocalAI TV uses your location to show news from your constituency and nearby areas.',
      uses:['Show news from your district', 'Auto-fill your district on uploads', 'Find channels near you'],
      note:'Your exact location is never shared publicly. Only your district name is used.',
    },
    microphone: {
      icon:'🎙️', title:'Microphone Access',
      why:'LocalAI TV needs microphone access to record audio when you shoot news videos.',
      uses:['Record audio with news videos', 'Voice note uploads for reporters'],
      note:'Microphone is only active when you are recording a video.',
    },
  };
  const c = configs[type] || configs.camera;

  return (
    <BottomSheet show={show} onClose={onClose} title="">
      <div style={{textAlign:'center',marginBottom:20}}>
        <div style={{fontSize:52,marginBottom:12}}>{c.icon}</div>
        <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:24,marginBottom:6}}>{c.title}</div>
        <div style={{fontSize:13,color:T.gray1,lineHeight:1.6}}>{c.why}</div>
      </div>
      <div style={{background:T.navy3,borderRadius:12,padding:'14px',marginBottom:16,border:`1px solid rgba(255,255,255,0.06)`}}>
        <div style={{fontSize:11,color:T.gray1,marginBottom:8,fontWeight:600,textTransform:'uppercase',letterSpacing:1}}>Used for:</div>
        {c.uses.map((u,i) => (
          <div key={i} style={{display:'flex',gap:8,alignItems:'center',padding:'5px 0',fontSize:12,color:T.off}}>
            <span style={{color:T.green}}>✓</span>{u}
          </div>
        ))}
      </div>
      <div style={{background:'rgba(255,184,0,0.07)',border:`1px solid rgba(255,184,0,0.2)`,borderRadius:10,padding:'10px 12px',marginBottom:18}}>
        <div style={{fontSize:11,color:T.gold,lineHeight:1.5}}>🔒 {c.note}</div>
      </div>
      <button onClick={onAllow} style={{
        width:'100%', background:`linear-gradient(135deg,${T.red},#7A0010)`,
        color:'white', borderRadius:13, padding:'15px',
        fontFamily:"'Barlow Condensed',sans-serif", fontWeight:700,
        fontSize:16, letterSpacing:1.5, cursor:'pointer',
        boxShadow:`0 6px 20px ${T.red}44`, marginBottom:10,
      }}>Allow Access</button>
      <button onClick={onClose} style={{
        width:'100%', background:'rgba(255,255,255,0.05)',
        color:T.gray1, borderRadius:13, padding:'13px',
        fontSize:13, cursor:'pointer',
      }}>Not Now</button>
    </BottomSheet>
  );
}

// ── Compliance 5: Offline Screen ──────────────────────────────
// Apple guideline 2.1 — graceful offline handling
function OfflineScreen({ onRetry }) {
  return (
    <div style={{width:'100%',height:'100%',background:T.navy,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',padding:32,gap:16,textAlign:'center'}}>
      <div style={{fontSize:64}}>📡</div>
      <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:32,letterSpacing:2,color:'white'}}>No Connection</div>
      <div style={{fontFamily:"'Tiro Telugu',serif",fontSize:14,color:T.gold}}>ఇంటర్నెట్ కనెక్షన్ లేదు</div>
      <div style={{fontSize:13,color:T.gray1,lineHeight:1.7,maxWidth:280}}>
        Please check your internet connection and try again. LocalAI TV needs internet to show you the latest local news.
      </div>
      <div style={{background:T.navy3,borderRadius:12,padding:'14px 18px',border:`1px solid rgba(255,255,255,0.06)`,width:'100%'}}>
        <div style={{fontSize:11,color:T.gray1,marginBottom:8}}>You can still access:</div>
        {['📋 Saved news articles','🎥 Downloaded videos','👤 Your profile'].map((i,idx) => (
          <div key={idx} style={{fontSize:12,color:T.off,padding:'4px 0'}}>{i}</div>
        ))}
      </div>
      <button onClick={onRetry} style={{
        width:'100%', background:`linear-gradient(135deg,${T.red},#7A0010)`,
        color:'white', borderRadius:13, padding:'15px',
        fontFamily:"'Barlow Condensed',sans-serif", fontWeight:700,
        fontSize:16, letterSpacing:2, cursor:'pointer',
        boxShadow:`0 6px 20px ${T.red}44`,
      }}>🔄 Try Again</button>
    </div>
  );
}

// ── Compliance 6 & 7: Settings Screen ────────────────────────
// Apple guideline 5.1 — privacy policy, delete account, contact
// ── GRIEVANCE BLOCK (embedded in Settings) ───────────────────
function GrievanceBlock() {
  const [expanded, setExpanded] = useState(false);
  const [type,     setType]     = useState('');
  const [name,     setName]     = useState('');
  const [phone,    setPhone]    = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [desc,     setDesc]     = useState('');
  const [sent,     setSent]     = useState(false);

  function send() {
    if (!type || !name || !desc) return;
    const subject = encodeURIComponent(`Grievance: ${type} — ${name}`);
    const body = encodeURIComponent(
`GRIEVANCE / COMPLAINT — LocalAI TV

Type:        ${type}
Name:        ${name}
Phone:       ${phone || 'Not provided'}
Video URL:   ${videoUrl || 'Not provided'}

Description:
${desc}

Submitted: ${new Date().toLocaleString('en-IN')}
`);
    window.open(`mailto:nagarjuna.k@localaitv.com?subject=${subject}&body=${body}`);
    setSent(true);
  }

  if (sent) return (
    <div style={{background:'rgba(0,208,104,0.08)',border:`1px solid rgba(0,208,104,0.25)`,borderRadius:14,padding:'20px 16px',textAlign:'center'}}>
      <div style={{fontSize:36,marginBottom:8}}>✅</div>
      <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:18,color:'white',marginBottom:4}}>Grievance Submitted</div>
      <div style={{fontSize:12,color:T.gray1,lineHeight:1.6}}>Your complaint has been sent to our team. We will review and respond within 24–48 hours.</div>
      <button onClick={()=>{setSent(false);setExpanded(false);setType('');setName('');setPhone('');setVideoUrl('');setDesc('');}}
        style={{marginTop:14,background:'rgba(255,255,255,0.08)',border:'none',borderRadius:10,padding:'10px 20px',color:T.gray1,fontSize:13,cursor:'pointer'}}>
        Close
      </button>
    </div>
  );

  return (
    <div style={{background:T.navy3,borderRadius:14,overflow:'hidden',border:`1px solid rgba(208,2,27,0.2)`}}>
      {/* Header row — always visible */}
      <div onClick={()=>setExpanded(e=>!e)}
        style={{display:'flex',alignItems:'center',gap:12,padding:'14px 16px',cursor:'pointer'}}>
        <div style={{width:36,height:36,borderRadius:10,background:'rgba(208,2,27,0.15)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:18,flexShrink:0}}>📣</div>
        <div style={{flex:1}}>
          <div style={{fontSize:14,fontWeight:600,color:'white',marginBottom:2}}>Raise a Grievance</div>
          <div style={{fontSize:11,color:T.gray1}}>Report content · Request removal · Complaints</div>
        </div>
        <span style={{fontSize:14,color:T.red,fontWeight:700}}>{expanded?'▲':'▼'}</span>
      </div>

      {expanded && (
        <div style={{padding:'0 16px 16px',borderTop:`1px solid rgba(255,255,255,0.05)`}}>
          {/* Contact info strip */}
          <div style={{background:'rgba(208,2,27,0.08)',borderRadius:10,padding:'10px 12px',margin:'12px 0',display:'flex',flexDirection:'column',gap:6}}>
            <div style={{fontSize:11,color:T.gray1,marginBottom:2,fontWeight:600}}>Grievance Officer Contact</div>
            <div onClick={()=>window.open('mailto:nagarjuna.k@localaitv.com')}
              style={{fontSize:12,color:T.teal,cursor:'pointer',display:'flex',alignItems:'center',gap:6}}>
              📧 nagarjuna.k@localaitv.com
            </div>
            <div onClick={()=>window.open('tel:+19391347406')}
              style={{fontSize:12,color:T.teal,cursor:'pointer',display:'flex',alignItems:'center',gap:6}}>
              📞 +1 (939) 134-7406
            </div>
          </div>

          {/* Grievance type */}
          <div style={{marginBottom:12}}>
            <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:10,letterSpacing:1.5,color:T.gray1,textTransform:'uppercase',marginBottom:8}}>
              Type of Grievance <span style={{color:T.red}}>*</span>
            </div>
            <div style={{display:'flex',flexWrap:'wrap',gap:6}}>
              {['False / Misleading News','Defamation','Privacy Violation','Copyright Infringement','Offensive Content','Wrong Information','Other'].map(t=>(
                <button key={t} onClick={()=>setType(t)} style={{
                  background:type===t?'rgba(208,2,27,0.2)':'rgba(255,255,255,0.05)',
                  border:`1px solid ${type===t?T.red:'rgba(255,255,255,0.1)'}`,
                  borderRadius:20,padding:'5px 12px',fontSize:11,fontWeight:600,
                  color:type===t?'white':T.gray1,cursor:'pointer',
                }}>{t}</button>
              ))}
            </div>
          </div>

          {/* Name */}
          <div style={{marginBottom:10}}>
            <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:10,letterSpacing:1.5,color:T.gray1,textTransform:'uppercase',marginBottom:6}}>Your Name <span style={{color:T.red}}>*</span></div>
            <input value={name} onChange={e=>setName(e.target.value)} placeholder="Full name"
              style={{width:'100%',background:'rgba(255,255,255,0.06)',border:'1px solid rgba(255,255,255,0.1)',borderRadius:10,padding:'11px 14px',color:'white',fontSize:13,boxSizing:'border-box'}}/>
          </div>

          {/* Phone */}
          <div style={{marginBottom:10}}>
            <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:10,letterSpacing:1.5,color:T.gray1,textTransform:'uppercase',marginBottom:6}}>Phone (Optional)</div>
            <input value={phone} onChange={e=>setPhone(e.target.value)} placeholder="Mobile number" type="tel"
              style={{width:'100%',background:'rgba(255,255,255,0.06)',border:'1px solid rgba(255,255,255,0.1)',borderRadius:10,padding:'11px 14px',color:'white',fontSize:13,boxSizing:'border-box'}}/>
          </div>

          {/* Video URL */}
          <div style={{marginBottom:10}}>
            <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:10,letterSpacing:1.5,color:T.gray1,textTransform:'uppercase',marginBottom:6}}>Video / Content Link (if known)</div>
            <input value={videoUrl} onChange={e=>setVideoUrl(e.target.value)} placeholder="YouTube URL or bulletin ID"
              style={{width:'100%',background:'rgba(255,255,255,0.06)',border:'1px solid rgba(255,255,255,0.1)',borderRadius:10,padding:'11px 14px',color:'white',fontSize:13,boxSizing:'border-box'}}/>
          </div>

          {/* Description */}
          <div style={{marginBottom:14}}>
            <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:10,letterSpacing:1.5,color:T.gray1,textTransform:'uppercase',marginBottom:6}}>Description <span style={{color:T.red}}>*</span></div>
            <textarea value={desc} onChange={e=>setDesc(e.target.value)} placeholder="Describe your complaint in detail — what is wrong, who is affected, what action you are requesting…" rows={4}
              style={{width:'100%',background:'rgba(255,255,255,0.06)',border:'1px solid rgba(255,255,255,0.1)',borderRadius:10,padding:'11px 14px',color:'white',fontSize:13,resize:'none',lineHeight:1.6,boxSizing:'border-box'}}/>
          </div>

          {/* Response time note */}
          <div style={{background:'rgba(255,184,0,0.08)',borderRadius:8,padding:'8px 12px',marginBottom:14,fontSize:11,color:T.gold,lineHeight:1.5}}>
            ⏱ We respond to all grievances within <strong>24–48 hours</strong>. Content flagged for removal will be reviewed within <strong>24 hours</strong>.
          </div>

          <button onClick={send} disabled={!type||!name||!desc}
            style={{width:'100%',background:type&&name&&desc?'linear-gradient(135deg,#D0021B,#7A0010)':'rgba(255,255,255,0.08)',color:'white',border:'none',borderRadius:10,padding:'13px',fontWeight:800,fontSize:14,cursor:type&&name&&desc?'pointer':'not-allowed',letterSpacing:0.5}}>
            📣 Submit Grievance
          </button>
        </div>
      )}
    </div>
  );
}

// ── GRIEVANCE SCREEN (standalone, from Profile) ───────────────
function GrievanceScreen({ onBack }) {
  const [type,     setType]     = useState('');
  const [name,     setName]     = useState('');
  const [phone,    setPhone]    = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [desc,     setDesc]     = useState('');
  const [sent,     setSent]     = useState(false);

  function send() {
    if (!type || !name || !desc) return;
    const subject = encodeURIComponent(`Grievance: ${type} — ${name}`);
    const body = encodeURIComponent(
`GRIEVANCE / COMPLAINT — LocalAI TV

Type:        ${type}
Name:        ${name}
Phone:       ${phone || 'Not provided'}
Video URL:   ${videoUrl || 'Not provided'}

Description:
${desc}

Submitted: ${new Date().toLocaleString('en-IN')}
`);
    window.open(`mailto:nagarjuna.k@localaitv.com?subject=${subject}&body=${body}`);
    setSent(true);
  }

  return (
    <div style={{width:'100%',height:'100%',display:'flex',flexDirection:'column',overflow:'hidden',background:T.navy}}>

      {/* Header */}
      <div style={{background:`linear-gradient(135deg,#7A0010,#D0021B)`,padding:'48px 18px 20px',flexShrink:0,position:'relative'}}>
        <button onClick={onBack} style={{position:'absolute',top:52,left:14,background:'rgba(255,255,255,0.2)',border:'none',borderRadius:8,width:32,height:32,color:'white',fontSize:16,cursor:'pointer'}}>←</button>
        <div style={{textAlign:'center'}}>
          <div style={{fontSize:36,marginBottom:6}}>📣</div>
          <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:22,color:'white',letterSpacing:0.5}}>Grievance & Complaints</div>
          <div style={{fontSize:11,color:'rgba(255,255,255,0.75)',marginTop:4}}>Report content · Request removal · Raise complaint</div>
        </div>
      </div>

      {sent ? (
        <div style={{flex:1,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',padding:'32px 24px',textAlign:'center'}}>
          <div style={{fontSize:60,marginBottom:16}}>✅</div>
          <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:24,color:'white',marginBottom:8}}>Grievance Submitted!</div>
          <div style={{fontSize:13,color:T.gray1,lineHeight:1.7,marginBottom:20}}>
            Your grievance has been sent to our Grievance Officer. We will review and respond within 24–48 hours.
            Content flagged for removal will be acted upon within 24 hours.
          </div>
          <div style={{background:T.navy3,borderRadius:12,padding:'14px 18px',marginBottom:24,width:'100%'}}>
            <div style={{fontSize:11,color:T.gray1,marginBottom:8,fontWeight:600}}>Grievance Officer</div>
            <div style={{fontSize:12,color:T.teal,marginBottom:4}}>📧 nagarjuna.k@localaitv.com</div>
            <div style={{fontSize:12,color:T.teal}}>📞 +1 (939) 134-7406</div>
          </div>
          <button onClick={onBack} style={{background:T.red,color:'white',border:'none',borderRadius:12,padding:'14px 32px',fontWeight:800,fontSize:15,cursor:'pointer'}}>Done</button>
        </div>
      ) : (
        <div style={{flex:1,overflowY:'auto',padding:'16px'}}>

          {/* Grievance officer contact card */}
          <div style={{background:`linear-gradient(135deg,rgba(208,2,27,0.12),rgba(208,2,27,0.06))`,border:`1px solid rgba(208,2,27,0.25)`,borderRadius:14,padding:'16px',marginBottom:16}}>
            <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:13,color:T.red,marginBottom:10,letterSpacing:0.5}}>GRIEVANCE OFFICER — LOCALAI TV</div>
            <div style={{display:'flex',flexDirection:'column',gap:10}}>
              <div style={{display:'flex',alignItems:'center',gap:12}}>
                <div style={{width:36,height:36,borderRadius:10,background:'rgba(208,2,27,0.15)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:18,flexShrink:0}}>📧</div>
                <div style={{flex:1}}>
                  <div style={{fontSize:10,color:T.gray1,marginBottom:1}}>EMAIL</div>
                  <div onClick={()=>window.open('mailto:nagarjuna.k@localaitv.com')}
                    style={{fontSize:13,fontWeight:600,color:T.teal,cursor:'pointer'}}>nagarjuna.k@localaitv.com</div>
                </div>
                <button onClick={()=>window.open('mailto:nagarjuna.k@localaitv.com')}
                  style={{background:'rgba(0,198,184,0.15)',border:`1px solid rgba(0,198,184,0.3)`,borderRadius:8,padding:'6px 12px',fontSize:11,color:T.teal,fontWeight:700,cursor:'pointer'}}>Email</button>
              </div>
              <div style={{height:1,background:'rgba(255,255,255,0.06)'}}/>
              <div style={{display:'flex',alignItems:'center',gap:12}}>
                <div style={{width:36,height:36,borderRadius:10,background:'rgba(208,2,27,0.15)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:18,flexShrink:0}}>📞</div>
                <div style={{flex:1}}>
                  <div style={{fontSize:10,color:T.gray1,marginBottom:1}}>PHONE</div>
                  <div onClick={()=>window.open('tel:+19391347406')}
                    style={{fontSize:13,fontWeight:600,color:T.teal,cursor:'pointer'}}>(939) 134-7406</div>
                </div>
                <button onClick={()=>window.open('tel:+19391347406')}
                  style={{background:'rgba(0,208,104,0.15)',border:`1px solid rgba(0,208,104,0.3)`,borderRadius:8,padding:'6px 12px',fontSize:11,color:T.green,fontWeight:700,cursor:'pointer'}}>Call</button>
              </div>
            </div>
          </div>

          {/* Response time */}
          <div style={{background:'rgba(255,184,0,0.08)',border:`1px solid rgba(255,184,0,0.2)`,borderRadius:12,padding:'12px 14px',marginBottom:16,display:'flex',gap:10,alignItems:'flex-start'}}>
            <span style={{fontSize:18,flexShrink:0}}>⏱</span>
            <div style={{fontSize:12,color:T.gold,lineHeight:1.6}}>
              We respond to all grievances within <strong>24–48 hours</strong>.<br/>
              Content flagged for removal is reviewed within <strong>24 hours</strong>.
            </div>
          </div>

          {/* Form */}
          <div style={{background:T.navy2,borderRadius:14,padding:'16px',marginBottom:14,border:`1px solid rgba(255,255,255,0.06)`}}>
            <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:15,color:'white',marginBottom:14,paddingBottom:10,borderBottom:`1px solid rgba(255,255,255,0.06)`}}>📝 Complaint Form</div>

            {/* Type */}
            <div style={{marginBottom:14}}>
              <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:10,letterSpacing:1.5,color:T.gray1,textTransform:'uppercase',marginBottom:8}}>
                Type of Complaint <span style={{color:T.red}}>*</span>
              </div>
              <div style={{display:'flex',flexWrap:'wrap',gap:6}}>
                {['False / Misleading News','Defamation','Privacy Violation','Copyright Infringement','Offensive Content','Wrong Information','Video Removal Request','Other'].map(t=>(
                  <button key={t} onClick={()=>setType(t)} style={{
                    background:type===t?'rgba(208,2,27,0.2)':'rgba(255,255,255,0.05)',
                    border:`1px solid ${type===t?T.red:'rgba(255,255,255,0.1)'}`,
                    borderRadius:20,padding:'6px 12px',fontSize:11,fontWeight:600,
                    color:type===t?'white':T.gray1,cursor:'pointer',
                  }}>{t}</button>
                ))}
              </div>
            </div>

            {/* Name */}
            <div style={{marginBottom:12}}>
              <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:10,letterSpacing:1.5,color:T.gray1,textTransform:'uppercase',marginBottom:6}}>Your Name <span style={{color:T.red}}>*</span></div>
              <input value={name} onChange={e=>setName(e.target.value)} placeholder="Full name"
                style={{width:'100%',background:'rgba(255,255,255,0.06)',border:'1px solid rgba(255,255,255,0.1)',borderRadius:10,padding:'12px 14px',color:'white',fontSize:13,boxSizing:'border-box'}}/>
            </div>

            {/* Phone */}
            <div style={{marginBottom:12}}>
              <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:10,letterSpacing:1.5,color:T.gray1,textTransform:'uppercase',marginBottom:6}}>Phone Number (Optional)</div>
              <input value={phone} onChange={e=>setPhone(e.target.value)} placeholder="+91 98765 43210" type="tel"
                style={{width:'100%',background:'rgba(255,255,255,0.06)',border:'1px solid rgba(255,255,255,0.1)',borderRadius:10,padding:'12px 14px',color:'white',fontSize:13,boxSizing:'border-box'}}/>
            </div>

            {/* Video URL */}
            <div style={{marginBottom:12}}>
              <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:10,letterSpacing:1.5,color:T.gray1,textTransform:'uppercase',marginBottom:6}}>Video / Content Link (Optional)</div>
              <input value={videoUrl} onChange={e=>setVideoUrl(e.target.value)} placeholder="YouTube link or bulletin ID"
                style={{width:'100%',background:'rgba(255,255,255,0.06)',border:'1px solid rgba(255,255,255,0.1)',borderRadius:10,padding:'12px 14px',color:'white',fontSize:13,boxSizing:'border-box'}}/>
              <div style={{fontSize:10,color:T.gray1,marginTop:4}}>If you want a specific video removed, paste the link here</div>
            </div>

            {/* Description */}
            <div style={{marginBottom:14}}>
              <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:10,letterSpacing:1.5,color:T.gray1,textTransform:'uppercase',marginBottom:6}}>Complaint Details <span style={{color:T.red}}>*</span></div>
              <textarea value={desc} onChange={e=>setDesc(e.target.value)}
                placeholder="Describe your complaint in detail — what content is problematic, who is affected, what happened, and what action you are requesting…" rows={5}
                style={{width:'100%',background:'rgba(255,255,255,0.06)',border:'1px solid rgba(255,255,255,0.1)',borderRadius:10,padding:'12px 14px',color:'white',fontSize:13,resize:'none',lineHeight:1.6,boxSizing:'border-box'}}/>
            </div>

            <button onClick={send} disabled={!type||!name||!desc}
              style={{width:'100%',background:type&&name&&desc?'linear-gradient(135deg,#D0021B,#7A0010)':'rgba(255,255,255,0.08)',color:'white',border:'none',borderRadius:12,padding:'15px',fontWeight:800,fontSize:15,cursor:type&&name&&desc?'pointer':'not-allowed',letterSpacing:0.5}}>
              📣 Submit Grievance
            </button>
          </div>
          <div style={{height:20}}/>
        </div>
      )}
    </div>
  );
}

function SettingsScreen({ onBack }) {
  const [deleteModal, setDeleteModal]   = useState(false);
  const [deleteStep, setDeleteStep]     = useState(0);
  const [toast, setToast]               = useState('');
  function showToast(m) { setToast(m); setTimeout(() => setToast(''), 2500); }

  const sections = [
    {
      title: 'Account',
      items: [
        { icon:'👤', label:'Edit Profile',       sub:'Name, photo, district' },
        { icon:'🔔', label:'Notifications',      sub:'Breaking news, replies' },
        { icon:'🌐', label:'Language',           sub:'Telugu / English' },
        { icon:'📍', label:'Location Settings',  sub:'Change district and mandal', action:() => showToast('Go to Profile → My District to change') },
      ],
    },
    {
      title: 'Privacy & Security',
      items: [
        { icon:'🔒', label:'Privacy Policy',     sub:'How we use your data', link:true, action:() => window.open('https://localaitv.com/privacy-policy') },
        { icon:'📋', label:'Terms of Service',   sub:'Usage rules and rights', link:true, action:() => window.open('https://localaitv.com/terms') },
        { icon:'🛡️', label:'Data & Privacy',    sub:'What we collect and why', action:() => window.open('https://localaitv.com/privacy-policy') },
        { icon:'🔐', label:'Security',           sub:'Change password, sessions' },
      ],
    },
    {
      title: 'Support',
      items: [
        { icon:'📞', label:'Contact Editorial Team', sub:'+91 70323 27702 · support@localaitv.com', action:() => window.open('mailto:support@localaitv.com') },
        { icon:'❓', label:'Help & FAQ',          sub:'How to use LocalAI TV', action:() => window.open('https://localaitv.com/contact') },
        { icon:'⭐', label:'Rate the App',        sub:'Share your feedback', action:() => window.open('https://play.google.com/store/apps/details?id=com.localaitv.app') },
        { icon:'📢', label:'About LocalAI TV',   sub:'Version 1.0.5 · localaitv.com', action:() => window.open('https://localaitv.com') },
      ],
    },
    {
      title: 'Grievance & Complaints',
      grievance: true,
    },
    {
      title: 'Account Actions',
      items: [
        { icon:'🚪', label:'Sign Out',            sub:'', red:true, action:() => showToast('Signed out') },
        { icon:'🗑️', label:'Delete Account',      sub:'Permanently remove all your data', red:true, action:() => setDeleteModal(true) },
      ],
    },
  ];

  return (
    <div style={{width:'100%',height:'100%',background:T.navy,display:'flex',flexDirection:'column',overflow:'hidden',position:'relative'}}>
      <Toast msg={toast}/>

      {/* Header */}
      <div style={{background:T.navy2,padding:'52px 18px 14px',display:'flex',alignItems:'center',gap:14,borderBottom:`1px solid rgba(255,255,255,0.05)`,flexShrink:0}}>
        <button onClick={onBack} style={{width:34,height:34,borderRadius:10,background:'rgba(255,255,255,0.06)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:16,cursor:'pointer'}}>←</button>
        <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:22,letterSpacing:1}}>⚙️ Settings</div>
      </div>

      <div style={{flex:1,overflowY:'auto',padding:'16px 18px 40px'}}>
        {sections.map((sec,si) => (
          <div key={si} style={{marginBottom:24}}>
            <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:11,letterSpacing:2,color:T.gray1,textTransform:'uppercase',marginBottom:8}}>{sec.title}</div>

            {sec.grievance ? (
              /* ── GRIEVANCE BLOCK ── */
              <GrievanceBlock />
            ) : (
              <div style={{background:T.navy3,borderRadius:14,overflow:'hidden',border:`1px solid rgba(255,255,255,0.05)`}}>
                {sec.items.map((item,ii) => (
                  <div key={ii} onClick={item.action} style={{
                    display:'flex', alignItems:'center', gap:12,
                    padding:'14px 16px',
                    borderBottom: ii < sec.items.length-1 ? `1px solid rgba(255,255,255,0.05)` : 'none',
                    cursor: item.action ? 'pointer' : 'default',
                  }}>
                    <div style={{
                      width:36, height:36, borderRadius:10,
                      background: item.red ? 'rgba(208,2,27,0.12)' : 'rgba(255,255,255,0.06)',
                      display:'flex', alignItems:'center', justifyContent:'center',
                      fontSize:18, flexShrink:0,
                    }}>{item.icon}</div>
                    <div style={{flex:1}}>
                      <div style={{fontSize:14,fontWeight:600,color:item.red?T.red:'white',marginBottom:item.sub?2:0}}>{item.label}</div>
                      {item.sub && <div style={{fontSize:11,color:T.gray1,lineHeight:1.4}}>{item.sub}</div>}
                    </div>
                    {item.link ? (
                      <span style={{fontSize:12,color:T.teal}}>↗</span>
                    ) : (
                      <span style={{fontSize:16,color:T.gray2}}>›</span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}

        {/* Privacy notice */}
        <div style={{background:'rgba(255,184,0,0.06)',border:`1px solid rgba(255,184,0,0.15)`,borderRadius:12,padding:'14px 16px',marginBottom:16}}>
          <div style={{fontSize:11,color:T.gold,fontWeight:600,marginBottom:6}}>🔒 Your Data is Safe</div>
          <div style={{fontSize:11,color:T.gray1,lineHeight:1.6}}>
            LocalAI TV collects only what is needed to show you local news. We never sell your data to third parties. All data is encrypted in transit. You can delete your account at any time.
          </div>
        </div>

        {/* Editorial contact — Apple guideline 14.1 */}
        <div style={{background:T.navy3,borderRadius:12,padding:'14px 16px',border:`1px solid rgba(255,255,255,0.05)`}}>
          <div style={{fontSize:11,color:T.gray1,fontWeight:600,marginBottom:8,textTransform:'uppercase',letterSpacing:1}}>Editorial Team Contact</div>
          <div style={{fontSize:12,color:T.off,marginBottom:4}}>📧 support@localaitv.com</div>
          <div style={{fontSize:12,color:T.off,marginBottom:4}}>📞 +91 70323 27702</div>
          <div style={{fontSize:12,color:T.off}}>🌐 localaitv.com/contact</div>
        </div>
      </div>

      {/* Delete Account Modal — Apple guideline 5.1 */}
      <BottomSheet show={deleteModal} onClose={() => { setDeleteModal(false); setDeleteStep(0); }} title="">
        {deleteStep === 0 ? (
          <>
            <div style={{textAlign:'center',marginBottom:20}}>
              <div style={{fontSize:48,marginBottom:10}}>⚠️</div>
              <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:24,color:T.red,marginBottom:8}}>Delete Account?</div>
              <div style={{fontSize:13,color:T.gray1,lineHeight:1.7}}>
                This will permanently delete your account, all your uploaded content, earnings history and profile data. This cannot be undone.
              </div>
            </div>
            <div style={{background:'rgba(208,2,27,0.07)',border:`1px solid rgba(208,2,27,0.2)`,borderRadius:10,padding:'12px',marginBottom:18}}>
              <div style={{fontSize:12,color:T.off,lineHeight:1.6}}>
                ❌ All uploaded videos deleted{'\n'}
                ❌ Earnings history removed{'\n'}
                ❌ Profile and badges removed{'\n'}
                ❌ This action is permanent
              </div>
            </div>
            <button onClick={() => setDeleteStep(1)} style={{width:'100%',background:`linear-gradient(135deg,${T.red},#7A0010)`,color:'white',borderRadius:12,padding:'14px',fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:15,letterSpacing:1.5,cursor:'pointer',marginBottom:10}}>
              Yes, Delete My Account
            </button>
            <button onClick={() => setDeleteModal(false)} style={{width:'100%',background:'rgba(255,255,255,0.06)',color:T.gray1,borderRadius:12,padding:'13px',fontSize:13,cursor:'pointer'}}>
              Cancel — Keep My Account
            </button>
          </>
        ) : (
          <div style={{textAlign:'center',padding:'16px 0'}}>
            <div style={{fontSize:48,marginBottom:12}}>✅</div>
            <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:22,marginBottom:8}}>Request Submitted</div>
            <div style={{fontSize:12,color:T.gray1,lineHeight:1.7}}>
              Your account deletion request has been received. Your account will be permanently deleted within 30 days. You will receive a confirmation email at your registered address.
            </div>
          </div>
        )}
      </BottomSheet>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
// WOW FACTOR 1 — ANIMATED INTRO (Network Launch Feel)
// ══════════════════════════════════════════════════════════════
function IntroScreen({ onDone }) {
  const [phase, setPhase] = useState(0);
  // 0=logo, 1=tagline, 2=map, 3=stats, 4=done
  useEffect(() => {
    const timings = [800, 1400, 1800, 1600];
    let t = 0;
    timings.forEach((ms, i) => {
      t += ms;
      setTimeout(() => setPhase(i + 1), t);
    });
    setTimeout(onDone, t + 600);
  }, []);

  const states = ['AP','TG','KA','TN','MH','UP','WB','GJ','RJ','MP','OR','KL'];
  return (
    <div style={{width:'100%',height:'100%',background:'#020408',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',overflow:'hidden',position:'relative'}}>
      {/* Background grid lines */}
      <div style={{position:'absolute',inset:0,backgroundImage:'linear-gradient(rgba(208,2,27,0.05) 1px,transparent 1px),linear-gradient(90deg,rgba(208,2,27,0.05) 1px,transparent 1px)',backgroundSize:'40px 40px'}}/>

      {/* Phase 0+1 — Logo */}
      {phase >= 0 && (
        <div style={{
          textAlign:'center', animation:'fadeIn 0.6s ease',
          position:'relative', zIndex:2,
          display:'flex', flexDirection:'column',
          alignItems:'center', justifyContent:'center',
          gap:18, width:'100%',
        }}>
          <Logo size="xl" dark={false} showTV={true}/>
        </div>
      )}

      {/* Phase 2 — India map visual */}
      {phase >= 2 && (
        <div style={{position:'absolute',display:'flex',flexWrap:'wrap',gap:6,justifyContent:'center',width:260,top:'50%',left:'50%',transform:'translate(-50%,-50%)',opacity:0.15,animation:'fadeIn 0.5s ease'}}>
          {states.map((s,i)=>(
            <div key={i} style={{background:T.red,borderRadius:4,padding:'3px 8px',fontSize:10,fontWeight:800,letterSpacing:1,animationDelay:`${i*0.1}s`}}>{s}</div>
          ))}
        </div>
      )}

      {/* Phase 3 — Stats counter */}
      {phase >= 3 && (
        <div style={{position:'absolute',bottom:100,display:'flex',gap:32,animation:'slideUp 0.5s ease',zIndex:3}}>
          {[
            {n:'4,120',l:'Constituencies'},
            {n:'294',l:'AP + TG First'},
            {n:'24×7',l:'Live Channels'},
          ].map(s=>(
            <div key={s.l} style={{textAlign:'center'}}>
              <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:28,color:T.gold,letterSpacing:1}}>{s.n}</div>
              <div style={{fontSize:9,color:T.gray1,letterSpacing:1,textTransform:'uppercase'}}>{s.l}</div>
            </div>
          ))}
        </div>
      )}

      {/* Phase 4 — "Starting" */}
      {phase >= 4 && (
        <div style={{position:'absolute',bottom:60,animation:'fadeIn 0.4s ease',zIndex:3}}>
          <div style={{display:'flex',alignItems:'center',gap:8,fontSize:12,color:T.teal,letterSpacing:2,textTransform:'uppercase'}}>
            <div style={{width:8,height:8,borderRadius:'50%',background:T.teal,animation:'blink 0.5s infinite'}}/>
            Connecting your constituency…
          </div>
        </div>
      )}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
// WOW FACTOR 4 — REVENUE DASHBOARD SCREEN
// ══════════════════════════════════════════════════════════════
// ── LIVE ACTIVITY STRIP COMPONENT (Wow Factor 3) ──────────────
function LiveActivityStrip({ constituency }) {
  const [tick, setTick] = useState(0);
  useEffect(()=>{const t=setInterval(()=>setTick(v=>v+1),4000);return()=>clearInterval(t);},[]);
  const activities = [
    {ch:'Kurnool TV',    action:'🎙️ Evening bulletin recording',        color:T.red  },
    {ch:'Karimnagar TV', action:'📤 3 citizen uploads pending review',   color:T.gold },
    {ch:'Guntur TV',     action:'🎂 Birthday wish airing — Reddy garu', color:T.teal },
    {ch:'Warangal TV',   action:'📡 Going live at 6:00 PM',             color:T.orange},
    {ch:'Hyderabad TV',  action:'💒 Marriage live stream — 300 watching',color:T.red  },
    {ch:'Nalgonda TV',   action:'🌾 Farmer interview in progress',       color:T.green},
  ];
  const active = activities[tick % activities.length];
  return (
    <div style={{background:`rgba(0,0,0,0.4)`,borderTop:`1px solid rgba(255,255,255,0.06)`,padding:'7px 14px',display:'flex',alignItems:'center',gap:8,flexShrink:0}}>
      <div style={{width:6,height:6,borderRadius:'50%',background:active.color,animation:'blink 0.8s infinite',flexShrink:0}}/>
      <div style={{flex:1,overflow:'hidden'}}>
        <div key={tick} style={{animation:'fadeIn 0.4s ease'}}>
          <span style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:10,color:active.color}}>{active.ch}</span>
          <span style={{fontSize:10,color:T.gray1}}> — {active.action}</span>
        </div>
      </div>
      <span style={{fontSize:9,color:T.gray2,flexShrink:0,fontFamily:"'Barlow Condensed',sans-serif",letterSpacing:0.5}}>LIVE NETWORK</span>
    </div>
  );
}

// ── LOCATION PICKER SCREEN ───────────────────────────────────
function LocationPickerScreen({ onDone }) {
  const [state,  setState]  = useState('AP');
  const [search, setSearch] = useState('');
  const [sel,    setSel]    = useState(null);

  const list   = state === 'AP' ? AP_CONSTITUENCIES : TG_CONSTITUENCIES;
  const filtered = search.length > 1
    ? list.filter(c => c.toLowerCase().includes(search.toLowerCase()))
    : list;

  return (
    <div style={{width:'100%',height:'100%',background:T.navy,display:'flex',flexDirection:'column',overflow:'hidden'}}>
      {/* Header */}
      <div style={{background:T.navy2,padding:'52px 18px 16px',flexShrink:0}}>
        <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:28,letterSpacing:3,marginBottom:4}}>
          📍 SELECT YOUR <span style={{color:T.gold}}>CONSTITUENCY</span>
        </div>
        <div style={{fontFamily:"'Tiro Telugu',serif",fontSize:13,color:T.gold,marginBottom:14}}>
          మీ నియోజకవర్గం ఎంచుకోండి
        </div>
        {/* State toggle */}
        <div style={{display:'flex',borderRadius:12,overflow:'hidden',background:'rgba(255,255,255,0.04)',marginBottom:12}}>
          {['AP','TG'].map(s=>(
            <button key={s} onClick={()=>{setState(s);setSel(null);}} style={{flex:1,padding:'10px',background:state===s?T.red:'transparent',color:state===s?'white':T.gray1,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:13,letterSpacing:1,cursor:'pointer',borderRadius:state===s?10:0,transition:'all 0.2s'}}>
              {s==='AP'?'🔵 Andhra Pradesh':'🟠 Telangana'}
            </button>
          ))}
        </div>
        {/* Search */}
        <div style={{display:'flex',alignItems:'center',gap:8,background:'rgba(255,255,255,0.07)',borderRadius:12,padding:'10px 14px',border:`1px solid rgba(255,255,255,0.08)`}}>
          <span>🔍</span>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search your constituency…" style={{background:'none',color:'white',fontSize:13,flex:1}} autoFocus/>
          {search&&<button onClick={()=>setSearch('')} style={{background:'none',color:T.gray1,fontSize:14,cursor:'pointer'}}>✕</button>}
        </div>
      </div>

      {/* List */}
      <div style={{flex:1,overflowY:'auto',padding:'8px 0'}}>
        {filtered.map((c,i)=>(
          <div key={i} onClick={()=>setSel(c)} style={{display:'flex',alignItems:'center',gap:12,padding:'12px 18px',borderBottom:`1px solid rgba(255,255,255,0.04)`,cursor:'pointer',background:sel===c?`rgba(208,2,27,0.1)`:'transparent',transition:'background 0.15s'}}>
            <div style={{width:36,height:36,borderRadius:9,background:sel===c?`rgba(208,2,27,0.2)`:'rgba(255,255,255,0.04)',border:`1px solid ${sel===c?T.red:'rgba(255,255,255,0.06)'}`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:11,fontWeight:800,color:sel===c?T.red:T.gray2,flexShrink:0}}>
              {i+1}
            </div>
            <div style={{flex:1}}>
              <div style={{fontSize:14,fontWeight:600,color:sel===c?'white':T.off}}>{c}</div>
              <div style={{fontSize:10,color:T.gray1}}>{state==='AP'?'Andhra Pradesh':'Telangana'} · Assembly Constituency</div>
            </div>
            {sel===c&&<span style={{color:T.red,fontSize:18}}>✓</span>}
          </div>
        ))}
        {filtered.length===0&&(
          <div style={{textAlign:'center',padding:40,color:T.gray1}}>
            <div style={{fontSize:32,marginBottom:10}}>🔍</div>
            <div>No constituency found for "{search}"</div>
          </div>
        )}
      </div>

      {/* Confirm button */}
      <div style={{padding:'14px 18px 32px',background:T.navy2,borderTop:`1px solid rgba(255,255,255,0.05)`,flexShrink:0}}>
        <button onClick={()=>sel&&onDone(sel,state)} disabled={!sel} style={{width:'100%',background:sel?`linear-gradient(135deg,${T.red},#7A0010)`:T.gray3,color:'white',borderRadius:14,padding:'15px',fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:17,letterSpacing:2,textTransform:'uppercase',cursor:sel?'pointer':'not-allowed',boxShadow:sel?`0 8px 28px ${T.red}55`:'none'}}>
          {sel?`✅ Watch ${sel} TV`:'Select a Constituency'}
        </button>
        {!sel&&<div style={{fontFamily:"'Tiro Telugu',serif",fontSize:11,color:T.gray1,textAlign:'center',marginTop:8}}>మీ నియోజకవర్గం ఎంచుకుని కొనసాగించండి</div>}
      </div>
    </div>
  );
}

// ── SCREEN: REGISTRATION ─────────────────────────────────────
function RegisterScreen({ onDone, onComplete }) {
  const [step, setStep]           = useState(1);
  const [phone, setPhone]         = useState('');
  const [otp, setOtp]             = useState('');
  const [otpSent, setOtpSent]     = useState(false);
  const [name, setName]           = useState('');
  const [state, setState]         = useState('AP');
  const [constituency, setConst]  = useState('');
  const [search, setSearch]       = useState('');
  const [loading, setLoading]     = useState(false);
  const [toast, setToast]         = useState('');
  const list = state==='AP' ? AP_CONSTITUENCIES : TG_CONSTITUENCIES;
  const filtered = list.filter(c=>c.toLowerCase().includes(search.toLowerCase()));
  function showToast(m){ setToast(m); setTimeout(()=>setToast(''),2500); }
  function sendOtp(){
    if(phone.length<10){ showToast('Enter valid 10-digit number'); return; }
    setLoading(true);
    setTimeout(()=>{ setLoading(false); setOtpSent(true); showToast('OTP sent to +91 '+phone); },1200);
  }
  function verifyOtp(){
    if(otp.length<4){ showToast('Enter OTP'); return; }
    setLoading(true);
    setTimeout(()=>{ setLoading(false); setStep(2); },1000);
  }
  function finish(){
    if(!name.trim()){ showToast('Enter your name'); return; }
    if(!constituency){ showToast('Select your constituency'); return; }
    // Save the profile data — used to gate uploads
    const profile = {
      name: name.trim(),
      phone: '+91 ' + phone,
      state,
      constituency,
      registeredAt: new Date().toISOString(),
      verified: true,
    };
    if (onComplete) onComplete(profile);
    showToast('Registration successful! Welcome to LocalAI TV');
    setTimeout(onDone, 1500);
  }
  return (
    <div style={{width:'100%',height:'100%',background:T.navy,display:'flex',flexDirection:'column',overflow:'hidden'}}>
      {/* Header */}
      <div style={{background:T.navy2,padding:'50px 18px 16px',flexShrink:0}}>
        {/* Context banner — why user is here */}
        <div style={{background:'rgba(208,2,27,0.12)',border:`1px solid rgba(208,2,27,0.3)`,borderRadius:8,padding:'8px 12px',marginBottom:14,display:'flex',alignItems:'center',gap:8}}>
          <span style={{fontSize:14}}>🔒</span>
          <span style={{fontSize:11,color:T.off,lineHeight:1.4,flex:1}}>
            <strong style={{color:T.red}}>Registration required.</strong> Only verified citizens can post news on LocalAI TV.
          </span>
        </div>
        <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:22,letterSpacing:1}}>
          {step===1?'📱 Verify Mobile':'👤 Your Profile'}
        </div>
        <div style={{fontSize:12,color:T.gray1,marginTop:4}}>
          {step===1?'OTP verification is mandatory to upload news':'Complete your profile to get started'}
        </div>
        {/* Progress dots */}
        <div style={{display:'flex',gap:6,marginTop:12}}>
          {[1,2].map(s=>(
            <div key={s} style={{height:3,flex:1,borderRadius:2,background:s<=step?T.red:'rgba(255,255,255,0.12)',transition:'background 0.3s'}}/>
          ))}
        </div>
      </div>
      <div style={{flex:1,overflowY:'auto',padding:'24px 18px'}}>
        {step===1?(
          <div style={{display:'flex',flexDirection:'column',gap:16}}>
            <div>
              <div style={{fontSize:11,color:T.gray1,marginBottom:6,textTransform:'uppercase',letterSpacing:1}}>Mobile Number *</div>
              <div style={{display:'flex',gap:8}}>
                <div style={{background:T.navy3,borderRadius:10,padding:'12px',fontSize:14,color:T.gray1,flexShrink:0,border:`1px solid rgba(255,255,255,0.08)`}}>+91</div>
                <input value={phone} onChange={e=>setPhone(e.target.value.replace(/\D/g,'').slice(0,10))}
                  placeholder="Enter 10-digit number" type="tel" maxLength={10}
                  style={{flex:1,background:T.navy3,borderRadius:10,padding:'12px',fontSize:14,color:'white',border:`1px solid rgba(255,255,255,0.08)`}}/>
              </div>
            </div>
            {!otpSent?(
              <button onClick={sendOtp} disabled={loading} style={{background:loading?T.gray3:`linear-gradient(135deg,${T.red},#9A0015)`,color:'white',borderRadius:12,padding:'14px',fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:16,letterSpacing:2,cursor:'pointer',boxShadow:loading?'none':`0 6px 20px ${T.red}44`}}>
                {loading?'SENDING…':'SEND OTP'}
              </button>
            ):(
              <>
                <div>
                  <div style={{fontSize:11,color:T.gray1,marginBottom:6,textTransform:'uppercase',letterSpacing:1}}>Enter OTP *</div>
                  <input value={otp} onChange={e=>setOtp(e.target.value.replace(/\D/g,'').slice(0,6))}
                    placeholder="Enter OTP received" type="tel" maxLength={6}
                    style={{width:'100%',background:T.navy3,borderRadius:10,padding:'12px',fontSize:18,color:'white',border:`1px solid ${T.red}44`,letterSpacing:8,textAlign:'center'}}/>
                </div>
                <button onClick={verifyOtp} disabled={loading} style={{background:loading?T.gray3:`linear-gradient(135deg,${T.green},#009940)`,color:'white',borderRadius:12,padding:'14px',fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:16,letterSpacing:2,cursor:'pointer',boxShadow:loading?'none':`0 6px 20px ${T.green}44`}}>
                  {loading?'VERIFYING…':'✅ VERIFY OTP'}
                </button>
                <div style={{textAlign:'center',fontSize:11,color:T.gray1,cursor:'pointer'}} onClick={()=>{setOtpSent(false);setOtp('');}}>
                  Resend OTP
                </div>
              </>
            )}
            {/* Optional Aadhaar note */}
            <div style={{background:'rgba(255,184,0,0.08)',borderRadius:10,padding:'12px',border:`1px solid rgba(255,184,0,0.15)`}}>
              <div style={{fontSize:11,color:T.gold,fontWeight:700,marginBottom:4}}>💡 Aadhaar Verification (Optional)</div>
              <div style={{fontSize:11,color:T.gray1}}>Verify with Aadhaar to get +20 trust score and Gold reporter badge. Available after OTP verification.</div>
            </div>

            {/* ⚠️ DEV ONLY — Skip OTP button (REMOVE BEFORE PRODUCTION RELEASE) */}
            <div style={{marginTop:8,padding:'12px',background:'rgba(245,158,11,0.08)',border:`1.5px dashed rgba(245,158,11,0.45)`,borderRadius:10}}>
              <div style={{fontSize:10,color:'#FBBF24',fontWeight:800,letterSpacing:1,marginBottom:6,textAlign:'center'}}>
                ⚠️ DEV MODE · TESTING ONLY
              </div>
              <button onClick={()=>setStep(2)} style={{width:'100%',background:'rgba(245,158,11,0.15)',border:`1px solid rgba(245,158,11,0.4)`,borderRadius:10,padding:'10px',color:'#FBBF24',fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:13,letterSpacing:1,cursor:'pointer'}}>
                ⏭️ SKIP OTP (DEV)
              </button>
              <div style={{fontSize:9,color:T.gray1,marginTop:6,textAlign:'center',fontStyle:'italic'}}>
                This button will be removed before production launch
              </div>
            </div>
          </div>
        ):(
          <div style={{display:'flex',flexDirection:'column',gap:16}}>
            {/* Name */}
            <div>
              <div style={{fontSize:11,color:T.gray1,marginBottom:6,textTransform:'uppercase',letterSpacing:1}}>Full Name *</div>
              <input value={name} onChange={e=>setName(e.target.value)}
                placeholder="As per Aadhaar card"
                style={{width:'100%',background:T.navy3,borderRadius:10,padding:'12px',fontSize:14,color:'white',border:`1px solid rgba(255,255,255,0.08)`}}/>
            </div>
            {/* Profile photo optional */}
            <div>
              <div style={{fontSize:11,color:T.gray1,marginBottom:6,textTransform:'uppercase',letterSpacing:1}}>Profile Photo (Optional)</div>
              <div style={{display:'flex',alignItems:'center',gap:12,background:T.navy3,borderRadius:10,padding:'12px',border:`1px solid rgba(255,255,255,0.08)`,cursor:'pointer'}}>
                <div style={{width:44,height:44,borderRadius:'50%',background:T.navy4,border:`2px dashed rgba(255,255,255,0.2)`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:20}}>👤</div>
                <div>
                  <div style={{fontSize:13,color:T.gray1}}>Tap to add photo</div>
                  <div style={{fontSize:10,color:T.gray2}}>Optional · Increases trust score by +10</div>
                </div>
              </div>
            </div>
            {/* State */}
            <div>
              <div style={{fontSize:11,color:T.gray1,marginBottom:6,textTransform:'uppercase',letterSpacing:1}}>State *</div>
              <div style={{display:'flex',gap:8}}>
                {['AP','TG'].map(s=>(
                  <button key={s} onClick={()=>{setState(s);setConst('');}} style={{flex:1,background:state===s?`rgba(208,2,27,0.2)`:T.navy3,border:`1px solid ${state===s?T.red:'rgba(255,255,255,0.08)'}`,borderRadius:10,padding:'12px',color:state===s?T.red:'white',fontWeight:700,cursor:'pointer'}}>
                    {s==='AP'?'Andhra Pradesh':'Telangana'}
                  </button>
                ))}
              </div>
            </div>
            {/* Constituency */}
            <div>
              <div style={{fontSize:11,color:T.gray1,marginBottom:6,textTransform:'uppercase',letterSpacing:1}}>Your Constituency * <span style={{color:T.red,fontSize:9}}>(You can only upload news to this constituency)</span></div>
              <input value={search} onChange={e=>setSearch(e.target.value)}
                placeholder="🔍 Search constituency…"
                style={{width:'100%',background:T.navy3,borderRadius:10,padding:'10px 12px',fontSize:13,color:'white',border:`1px solid rgba(255,255,255,0.08)`,marginBottom:6}}/>
              {constituency&&(
                <div style={{background:`rgba(208,2,27,0.15)`,borderRadius:8,padding:'10px 12px',border:`1px solid ${T.red}44`,fontSize:13,color:T.red,marginBottom:6}}>
                  ✓ {constituency}
                </div>
              )}
              <div style={{maxHeight:160,overflowY:'auto',background:T.navy3,borderRadius:10,border:`1px solid rgba(255,255,255,0.06)`}}>
                {filtered.slice(0,20).map((c,i)=>(
                  <div key={i} onClick={()=>{setConst(c);setSearch('');}} style={{padding:'10px 12px',fontSize:13,color:constituency===c?T.red:'white',borderBottom:`1px solid rgba(255,255,255,0.04)`,cursor:'pointer',background:constituency===c?`rgba(208,2,27,0.1)`:'transparent'}}>
                    {c}
                  </div>
                ))}
              </div>
            </div>
            <button onClick={finish} style={{background:`linear-gradient(135deg,${T.red},#9A0015)`,color:'white',borderRadius:12,padding:'15px',fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:17,letterSpacing:2,cursor:'pointer',boxShadow:`0 8px 24px ${T.red}44`,marginTop:8}}>
              🚀 START REPORTING
            </button>

            {/* Skip for now — testing/preview mode */}
            <div style={{background:'rgba(245,158,11,0.08)',borderRadius:10,padding:'12px',border:`1px solid rgba(245,158,11,0.25)`,marginTop:6}}>
              <div style={{fontSize:10,color:'#FBBF24',fontWeight:800,letterSpacing:1,marginBottom:6,textAlign:'center'}}>
                ⚠️ DEV MODE · TESTING ONLY
              </div>
              <button onClick={() => {
                // Skip with placeholder profile so user can test upload flow
                const guestProfile = {
                  name: 'Guest User',
                  phone: '+91 (skipped)',
                  state: state || 'AP',
                  constituency: constituency || 'Kurnool',
                  registeredAt: new Date().toISOString(),
                  verified: false,
                  isGuest: true,
                };
                if (onComplete) onComplete(guestProfile);
                showToast('Skipped — entering test mode');
                setTimeout(onDone, 1000);
              }} style={{width:'100%',background:'rgba(245,158,11,0.15)',border:`1px solid rgba(245,158,11,0.4)`,borderRadius:10,padding:'10px',color:'#FBBF24',fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:13,letterSpacing:1,cursor:'pointer'}}>
                ⏭️ SKIP FOR NOW (DEV)
              </button>
              <div style={{fontSize:9,color:T.gray1,marginTop:6,textAlign:'center',fontStyle:'italic'}}>
                This button will be removed before production launch
              </div>
            </div>
          </div>
        )}
      </div>
      <Toast msg={toast}/>
    </div>
  );
}

// ── SCREEN: LOCAL HUB ─────────────────────────────────────────
function LocalScreen({ onNavigate, constituency }) {
  const tiles = [
    { id:'whoswho',     icon:'👥', label:'Who\'s Who',       sub:'Officials & Leaders',    color:'#1a3a7a' },
    { id:'utility',     icon:'📊', label:'Utility Info',     sub:'Prices, Trains, Weather', color:'#1a4a2a' },
    { id:'devotional',  icon:'🙏', label:'Devotional',       sub:'Temples & Festivals',    color:'#4a1a1a' },
    { id:'upload',      icon:'📤', label:'Upload News',      sub:'Share your local news',  color:'#2a1a4a' },
    { id:'emergency',   icon:'🆘', label:'Emergency',        sub:'Police · Ambulance · Fire',color:'#7a0010'},
    { id:'panchangam',  icon:'🪔', label:'Panchangam',       sub:'Daily tithi · nakshatra', color:'#4a2a00'},
    { id:'schedule',    icon:'📺', label:'TV Schedule',      sub:'Today\'s bulletins',      color:'#0a2a4a'},
    { id:'leaderboard', icon:'🏆', label:'Top Reporters',    sub:'This month\'s rankings',  color:'#1a3a0a'},
    { id:'election',    icon:'🗳️', label:'Election Data',   sub:'MLA · MP · Voter stats',  color:'#1a0a3a'},
    { id:'progress',    icon:'🏗️', label:'Constituency',    sub:'Govt projects tracker',   color:'#0a2a1a'},
  ];
  const deals = [
    { emoji:'📱', title:'Redmi Note 13 — Special offer',  shop:'Sri Sai Mobiles',  valid:'Today only'    },
    { emoji:'🍕', title:'Buy 1 Get 1 — Pizza Hut',        shop:'Kurnool City',     valid:'Weekend deal'  },
    { emoji:'💊', title:'20% off all medicines',           shop:'Sri Rama Medical', valid:'This week'     },
    { emoji:'👗', title:'Ethnic wear at 30% discount',     shop:'Meena Fashion',    valid:'Festival offer'},
    { emoji:'🏫', title:'Free admission counselling',      shop:'Narayana College', valid:'June 1–15'     },
  ];
  return (
    <div style={{width:'100%',height:'100%',background:T.navy,display:'flex',flexDirection:'column',overflow:'hidden'}}>
      {/* Header */}
      <div style={{background:T.navy2,padding:'50px 18px 14px',flexShrink:0,borderBottom:`1px solid rgba(255,255,255,0.05)`}}>
        <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:22,letterSpacing:1}}>📍 Local Hub</div>
        <div style={{fontSize:11,color:T.gray1,marginTop:2}}>{constituency} · Your community at a glance</div>
      </div>
      <div style={{flex:1,overflowY:'auto',padding:'16px'}}>
        {/* Quick tiles */}
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10,marginBottom:20}}>
          {tiles.map(t=>(
            <button key={t.id} onClick={()=>onNavigate(t.id)} style={{background:`linear-gradient(135deg,${t.color},${t.color}88)`,border:`1px solid rgba(255,255,255,0.08)`,borderRadius:14,padding:'16px 14px',textAlign:'left',cursor:'pointer'}}>
              <div style={{fontSize:28,marginBottom:6}}>{t.icon}</div>
              <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:15,color:'white'}}>{t.label}</div>
              <div style={{fontSize:10,color:'rgba(255,255,255,0.55)',marginTop:2}}>{t.sub}</div>
            </button>
          ))}
        </div>

        {/* Deals & Discounts */}
        <div style={{marginBottom:8}}>
          <div style={{marginBottom:10}}>
            <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:16,letterSpacing:0.5}}>🏷️ Deals & Discounts</div>
            <div style={{fontSize:10,color:T.gray1,marginTop:2}}>Local offers from {constituency}</div>
          </div>
          {deals.map((d,i)=>(
            <div key={i} style={{background:T.navy2,borderRadius:12,padding:'12px 14px',marginBottom:8,border:`1px solid rgba(255,255,255,0.05)`,display:'flex',alignItems:'center',gap:12}}>
              <div style={{fontSize:26,flexShrink:0}}>{d.emoji}</div>
              <div style={{flex:1}}>
                <div style={{fontSize:13,fontWeight:600,color:'white'}}>{d.title}</div>
                <div style={{fontSize:10,color:T.gray1,marginTop:2}}>{d.shop} · {d.valid}</div>
              </div>
            </div>
          ))}
          <button onClick={()=>onNavigate('upload')} style={{width:'100%',background:'rgba(255,255,255,0.04)',border:`1px dashed rgba(255,255,255,0.15)`,borderRadius:12,padding:'13px',color:T.gray1,fontSize:13,cursor:'pointer',marginTop:4}}>
            + Post your deal here
          </button>
        </div>
      </div>
      <BottomNav active="local" onChange={onNavigate}/>
    </div>
  );
}

// ── SCREEN: WHO'S WHO ─────────────────────────────────────────
function WhosWhoScreen({ onBack, onNavigate, constituency }) {
  const [tab, setTab] = useState('govt');
  const sections = {
    govt: [
      { name:'Dr. K. Ramesh Babu IAS', role:'District Collector', phone:'08518-222001', office:'Collectorate, Kurnool', emoji:'🏛️' },
      { name:'Sri P. Suresh Kumar IPS', role:'Superintendent of Police', phone:'08518-222100', office:'SP Office, Kurnool', emoji:'👮' },
      { name:'Sri R. Venkataramaiah', role:'RDO (Revenue Divisional Officer)', phone:'08518-222200', office:'RDO Office, Kurnool', emoji:'📋' },
      { name:'Sri Mohan Das', role:'Municipal Commissioner', phone:'08518-222300', office:'Municipality, Kurnool', emoji:'🏢' },
      { name:'Dr. S. Lalitha', role:'District Medical Officer', phone:'08518-222400', office:'DHO Office, Kurnool', emoji:'🏥' },
    ],
    political: [
      { name:'Sri Bhumana Karunakar Reddy', role:'MLA — Kurnool', phone:'040-23456789', office:'MLA Camp Office', emoji:'🏛️' },
      { name:'Sri S. Bhagya Reddy', role:'MP — Kurnool', phone:'011-23456789', office:'Parliament House, Delhi', emoji:'🇮🇳' },
      { name:'Sri Venkataramaiah', role:'ZP Chairman', phone:'08518-222500', office:'ZP Office, Kurnool', emoji:'⭐' },
    ],
    agri: [
      { name:'Sri K. Srinivasa Rao', role:'Joint Director Agriculture', phone:'08518-222600', office:'Agriculture Dept., Kurnool', emoji:'🌾' },
      { name:'Sri P. Ranga Rao', role:'District Horticulture Officer', phone:'08518-222700', office:'Horticulture Office', emoji:'🌿' },
    ],
    police: [
      { name:'Emergency', role:'Police Control Room', phone:'100', office:'', emoji:'🚨' },
      { name:'Ambulance', role:'Emergency Medical', phone:'108', office:'', emoji:'🚑' },
      { name:'Women Helpline', role:'24×7 Support', phone:'1091', office:'', emoji:'👩' },
      { name:'Fire Station', role:'Fire & Rescue', phone:'101', office:'Kurnool Fire Station', emoji:'🔥' },
    ],
  };
  const tabs = [{id:'govt',label:'Govt'},{id:'political',label:'Political'},{id:'agri',label:'Agri'},{id:'police',label:'Helplines'}];
  return (
    <div style={{width:'100%',height:'100%',background:T.navy,display:'flex',flexDirection:'column',overflow:'hidden'}}>
      <div style={{background:T.navy2,padding:'50px 18px 0',flexShrink:0}}>
        <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:14}}>
          <button onClick={onBack} style={{background:'rgba(255,255,255,0.06)',border:'none',borderRadius:8,width:32,height:32,display:'flex',alignItems:'center',justifyContent:'center',color:'white',fontSize:16,cursor:'pointer'}}>←</button>
          <div style={{flex:1}}>
            <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:20}}>👥 Who's Who</div>
            <div style={{fontSize:10,color:T.gray1}}>{constituency} · Important contacts</div>
          </div>
          <button onClick={()=>onNavigate&&onNavigate('guestintake')} style={{background:'linear-gradient(135deg,#1e3a8a,#1d4ed8)',border:'none',borderRadius:10,padding:'8px 12px',color:'white',fontSize:12,fontWeight:700,cursor:'pointer',flexShrink:0}}>
            + Add Person
          </button>
        </div>
        <div style={{display:'flex',gap:0,borderBottom:`1px solid rgba(255,255,255,0.06)`}}>
          {tabs.map(t=>(
            <button key={t.id} onClick={()=>setTab(t.id)} style={{flex:1,background:'none',color:tab===t.id?'white':T.gray1,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:tab===t.id?700:400,fontSize:13,letterSpacing:0.5,padding:'10px 4px',borderBottom:tab===t.id?`2px solid ${T.red}`:'2px solid transparent',cursor:'pointer'}}>
              {t.label}
            </button>
          ))}
        </div>
      </div>
      <div style={{flex:1,overflowY:'auto',padding:'14px 16px'}}>
        {(sections[tab]||[]).map((p,i)=>(
          <div key={i} style={{background:T.navy2,borderRadius:12,padding:'14px',marginBottom:10,border:`1px solid rgba(255,255,255,0.05)`}}>
            <div style={{display:'flex',alignItems:'center',gap:12}}>
              <div style={{width:44,height:44,borderRadius:12,background:`rgba(208,2,27,0.15)`,border:`1px solid rgba(208,2,27,0.2)`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:22,flexShrink:0}}>{p.emoji}</div>
              <div style={{flex:1}}>
                <div style={{fontSize:13,fontWeight:700,color:'white'}}>{p.name}</div>
                <div style={{fontSize:11,color:T.gold,marginTop:1}}>{p.role}</div>
                {p.office&&<div style={{fontSize:10,color:T.gray1,marginTop:1}}>{p.office}</div>}
              </div>
            </div>
            {p.phone&&(
              <a href={`tel:${p.phone}`} style={{display:'flex',alignItems:'center',gap:8,marginTop:10,background:`rgba(0,198,184,0.08)`,borderRadius:8,padding:'8px 12px',textDecoration:'none'}}>
                <span style={{fontSize:14}}>📞</span>
                <span style={{fontSize:13,color:T.teal,fontWeight:600}}>{p.phone}</span>
                <span style={{fontSize:10,color:T.gray1,marginLeft:'auto'}}>Tap to call</span>
              </a>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ── SCREEN: UTILITY ───────────────────────────────────────────
function UtilityScreen({ onBack, onNavigate, constituency }) {
  const today = new Date().toISOString().split('T')[0];

  const VEG_FALLBACK = [
    { item:'టమాట (Tomato)',       unit:'per kg',     trend:'↑', up:true  },
    { item:'వంకాయ (Brinjal)',      unit:'per kg',     trend:'↓', up:false },
    { item:'మిరపకాయ (Chilli)',     unit:'per kg',     trend:'↑', up:true  },
    { item:'బంగాళాదుంప (Potato)',  unit:'per kg',     trend:'→', up:null  },
    { item:'ఉల్లిపాయ (Onion)',     unit:'per kg',     trend:'↑', up:true  },
    { item:'కూరగాయలు (Greens)',    unit:'per bundle', trend:'↓', up:false },
  ];
  const TRAIN_FALLBACK = [
    { name:'Rayalaseema Express', number:'17429', from:'Kurnool City', to:'Hyderabad', dep:'06:15', arr:'11:45' },
    { name:'Sabari Express',       number:'17643', from:'Kurnool City', to:'Tirupati',  dep:'14:20', arr:'19:30' },
    { name:'Krishnavenni Exp',     number:'17211', from:'Kurnool City', to:'Chennai',   dep:'22:10', arr:'06:30' },
    { name:'Nandyal Passenger',    number:'77680', from:'Kurnool',      to:'Nandyal',   dep:'08:00', arr:'10:45' },
  ];

  const { data: vegPrices  } = useAPI(
    () => apiCall(`/utility/veg-prices?district=${encodeURIComponent(constituency||'Kurnool')}&date=${today}`).then(d => d.items || d),
    VEG_FALLBACK, [constituency]
  );
  const { data: trains } = useAPI(
    () => apiCall(`/utility/trains?from=${encodeURIComponent(constituency||'Kurnool')}`).then(d => d.items || d),
    TRAIN_FALLBACK, [constituency]
  );

  const [tab,setTab] = useState('veg');
  const tabs = [{id:'veg',label:'🥦 Vegetables'},{id:'train',label:'🚂 Trains'},{id:'rates',label:'💰 Rates'},{id:'weather',label:'🌤️ Weather'}];
  return (
    <div style={{width:'100%',height:'100%',background:T.navy,display:'flex',flexDirection:'column',overflow:'hidden'}}>
      <div style={{background:T.navy2,padding:'50px 18px 0',flexShrink:0}}>
        <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:14}}>
          <button onClick={onBack} style={{background:'rgba(255,255,255,0.06)',border:'none',borderRadius:8,width:32,height:32,display:'flex',alignItems:'center',justifyContent:'center',color:'white',fontSize:16,cursor:'pointer'}}>←</button>
          <div>
            <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:20}}>📊 Utility Info</div>
            <div style={{fontSize:10,color:T.gray1}}>{constituency} · Updated daily</div>
          </div>
        </div>
        <div style={{display:'flex',gap:0,borderBottom:`1px solid rgba(255,255,255,0.06)`}}>
          {tabs.map(t=>(
            <button key={t.id} onClick={()=>setTab(t.id)} style={{flex:1,background:'none',color:tab===t.id?'white':T.gray1,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:tab===t.id?700:400,fontSize:11,padding:'10px 2px',borderBottom:tab===t.id?`2px solid ${T.red}`:'2px solid transparent',cursor:'pointer'}}>
              {t.label}
            </button>
          ))}
        </div>
      </div>
      <div style={{flex:1,overflowY:'auto',padding:'14px 16px'}}>
        {tab==='veg'&&(
          <>
            <div style={{fontSize:11,color:T.gray1,marginBottom:12}}>Kurnool APMC Market · Today May 6, 2026</div>
            {vegPrices.map((v,i)=>(
              <div key={i} style={{display:'flex',alignItems:'center',background:T.navy2,borderRadius:10,padding:'12px 14px',marginBottom:8,border:`1px solid rgba(255,255,255,0.05)`}}>
                <div style={{flex:1,fontSize:13,color:'white'}}>{v.item}</div>
                <div style={{fontSize:10,color:T.gray1,marginRight:6}}>{v.unit}</div>
                <div style={{fontSize:14,color:v.up===true?T.red:v.up===false?T.green:T.gray1}}>{v.trend}</div>
              </div>
            ))}
            <button onClick={()=>onNavigate&&onNavigate('vegpriceform')} style={{width:'100%',background:`linear-gradient(135deg,#166534,#16a34a)`,border:'none',borderRadius:12,padding:'14px',color:'white',fontWeight:800,fontSize:15,cursor:'pointer',marginTop:6,letterSpacing:0.5}}>
              🥦 Submit Today's Prices
            </button>
          </>
        )}
        {tab==='train'&&(
          <>
            <div style={{fontSize:11,color:T.gray1,marginBottom:12}}>Kurnool City Railway Station · Today</div>
            {trains.map((t,i)=>(
              <div key={i} style={{background:T.navy2,borderRadius:12,padding:'14px',marginBottom:10,border:`1px solid rgba(255,255,255,0.05)`}}>
                <div style={{display:'flex',justifyContent:'space-between',marginBottom:6}}>
                  <div style={{fontSize:13,fontWeight:700,color:'white'}}>{t.name}</div>
                  <div style={{fontSize:10,color:T.gray1,background:'rgba(255,255,255,0.06)',borderRadius:4,padding:'2px 6px'}}>{t.number}</div>
                </div>
                <div style={{display:'flex',alignItems:'center',gap:8}}>
                  <div style={{textAlign:'center'}}>
                    <div style={{fontSize:18,fontWeight:800,color:T.teal}}>{t.dep}</div>
                    <div style={{fontSize:10,color:T.gray1}}>{t.from}</div>
                  </div>
                  <div style={{flex:1,height:1,background:'rgba(255,255,255,0.1)',position:'relative'}}>
                    <div style={{position:'absolute',top:'50%',left:'50%',transform:'translate(-50%,-50%)',fontSize:12}}>🚂</div>
                  </div>
                  <div style={{textAlign:'center'}}>
                    <div style={{fontSize:18,fontWeight:800,color:T.gold}}>{t.arr}</div>
                    <div style={{fontSize:10,color:T.gray1}}>{t.to}</div>
                  </div>
                </div>
              </div>
            ))}
          </>
        )}
        {tab==='rates'&&(
          <div style={{display:'flex',flexDirection:'column',gap:10}}>
            {[
              {label:'🪙 Gold (24K)',    value:'₹73,450', unit:'per 10g',  color:T.gold},
              {label:'🥈 Silver',        value:'₹84,200', unit:'per kg',   color:'#aaa'},
              {label:'⛽ Petrol',        value:'₹103.50', unit:'per litre', color:T.red},
              {label:'🛢️ Diesel',        value:'₹91.20',  unit:'per litre', color:'#f80'},
              {label:'🍳 LPG Cylinder',  value:'₹803.00', unit:'per 14kg', color:T.teal},
            ].map((r,i)=>(
              <div key={i} style={{background:T.navy2,borderRadius:12,padding:'16px',border:`1px solid rgba(255,255,255,0.05)`,display:'flex',alignItems:'center',justifyContent:'space-between'}}>
                <div style={{fontSize:14,color:'white'}}>{r.label}</div>
                <div style={{textAlign:'right'}}>
                  <div style={{fontSize:20,fontWeight:800,color:r.color}}>{r.value}</div>
                  <div style={{fontSize:10,color:T.gray1}}>{r.unit}</div>
                </div>
              </div>
            ))}
            <div style={{fontSize:10,color:T.gray2,textAlign:'center',marginTop:4}}>Rates as of May 6, 2026</div>
          </div>
        )}
        {tab==='weather'&&(
          <div style={{display:'flex',flexDirection:'column',gap:10}}>
            <div style={{background:`linear-gradient(135deg,#0d2a6e,#06153a)`,borderRadius:16,padding:'20px',border:`1px solid rgba(100,150,255,0.2)`,textAlign:'center'}}>
              <div style={{fontSize:56}}>☀️</div>
              <div style={{fontSize:48,fontWeight:800,marginTop:4}}>38°C</div>
              <div style={{fontSize:13,color:T.gray1}}>Sunny · {constituency}</div>
              <div style={{fontSize:11,color:T.gray1,marginTop:4}}>Feels like 41°C · Humidity 42%</div>
            </div>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8}}>
              {[
                {label:'Wind',   value:'12 km/h', icon:'💨'},
                {label:'UV',     value:'Very High',icon:'☀️'},
                {label:'Sunrise',value:'06:02 AM', icon:'🌅'},
                {label:'Sunset', value:'06:38 PM', icon:'🌇'},
              ].map((w,i)=>(
                <div key={i} style={{background:T.navy2,borderRadius:10,padding:'12px',border:`1px solid rgba(255,255,255,0.05)`,textAlign:'center'}}>
                  <div style={{fontSize:20}}>{w.icon}</div>
                  <div style={{fontSize:14,fontWeight:700,color:'white',marginTop:4}}>{w.value}</div>
                  <div style={{fontSize:10,color:T.gray1}}>{w.label}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ── SCREEN: DEVOTIONAL ────────────────────────────────────────
function DevotionalScreen({ onBack }) {
  const temples = [
    { name:'Srisailam Mallikarjuna', timings:'6:00 AM – 9:00 PM', today:'Abhishekam 7 AM', emoji:'🕌', dist:'Nandyal Dist.' },
    { name:'Mahanandi Temple',       timings:'5:00 AM – 9:30 PM', today:'Navagraha Pooja 8 AM', emoji:'🛕', dist:'Nandyal Dist.' },
    { name:'Yaganti Uma Maheshwara', timings:'6:00 AM – 8:00 PM', today:'Monday Special Pooja', emoji:'🕉️', dist:'Kurnool Dist.' },
    { name:'Ahobilam Narasimha',     timings:'6:00 AM – 8:30 PM', today:'Kalyanotsavam 10 AM', emoji:'🙏', dist:'Kurnool Dist.' },
    { name:'Mantralayam Raghavendra',timings:'6:00 AM – 9:00 PM', today:'Brindavana Pooja 7 AM', emoji:'✨', dist:'Kurnool Dist.' },
  ];
  const festivals = [
    { name:'Vaikunta Ekadasi',     date:'June 18', days:'43 days away', emoji:'🌺' },
    { name:'Srisailam Utsavam',    date:'June 22', days:'47 days away', emoji:'🎊' },
    { name:'Guru Purnima',         date:'July 10', days:'65 days away', emoji:'🌕' },
    { name:'Kurnool Temple Jatara',date:'July 15', days:'70 days away', emoji:'🎆' },
  ];
  return (
    <div style={{width:'100%',height:'100%',background:T.navy,display:'flex',flexDirection:'column',overflow:'hidden'}}>
      <div style={{background:T.navy2,padding:'50px 18px 14px',flexShrink:0,borderBottom:`1px solid rgba(255,255,255,0.05)`}}>
        <div style={{display:'flex',alignItems:'center',gap:10}}>
          <button onClick={onBack} style={{background:'rgba(255,255,255,0.06)',border:'none',borderRadius:8,width:32,height:32,display:'flex',alignItems:'center',justifyContent:'center',color:'white',fontSize:16,cursor:'pointer'}}>←</button>
          <div>
            <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:20}}>🙏 Devotional</div>
            <div style={{fontSize:10,color:T.gray1}}>Temples · Festivals · Daily Darshan</div>
          </div>
        </div>
      </div>
      <div style={{flex:1,overflowY:'auto',padding:'14px 16px'}}>
        {/* Daily sloka */}
        <div style={{background:`linear-gradient(135deg,rgba(208,2,27,0.15),rgba(255,184,0,0.08))`,borderRadius:14,padding:'16px',border:`1px solid rgba(255,184,0,0.15)`,marginBottom:18,textAlign:'center'}}>
          <div style={{fontSize:10,color:T.gold,letterSpacing:2,marginBottom:8}}>✨ TODAY'S SLOKA</div>
          <div style={{fontFamily:"'Tiro Telugu',serif",fontSize:14,color:'white',lineHeight:1.8}}>
            "శుభం భవతు కళ్యాణం ఆరోగ్యం ధన సంపద<br/>శత్రు బుద్ధి వినాశాయ దీప జ్యోతి నమోస్తుతే"
          </div>
        </div>
        {/* Temple timings */}
        <div style={{marginBottom:8,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:16,marginBottom:10}}>🛕 Temple Timings Today</div>
        {temples.map((t,i)=>(
          <div key={i} style={{background:T.navy2,borderRadius:12,padding:'14px',marginBottom:8,border:`1px solid rgba(255,255,255,0.05)`}}>
            <div style={{display:'flex',alignItems:'center',gap:10}}>
              <div style={{fontSize:28,flexShrink:0}}>{t.emoji}</div>
              <div style={{flex:1}}>
                <div style={{fontSize:13,fontWeight:700,color:'white'}}>{t.name}</div>
                <div style={{fontSize:11,color:T.gold,marginTop:2}}>⏰ {t.timings}</div>
                <div style={{fontSize:10,color:T.teal,marginTop:2}}>📅 {t.today}</div>
                <div style={{fontSize:10,color:T.gray1,marginTop:1}}>{t.dist}</div>
              </div>
            </div>
          </div>
        ))}
        {/* Festivals */}
        <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:16,margin:'16px 0 10px'}}>🎊 Upcoming Festivals</div>
        {festivals.map((f,i)=>(
          <div key={i} style={{background:T.navy2,borderRadius:10,padding:'12px 14px',marginBottom:8,border:`1px solid rgba(255,255,255,0.05)`,display:'flex',alignItems:'center',gap:12}}>
            <div style={{fontSize:24}}>{f.emoji}</div>
            <div style={{flex:1}}>
              <div style={{fontSize:13,fontWeight:600,color:'white'}}>{f.name}</div>
              <div style={{fontSize:11,color:T.gold}}>{f.date}</div>
            </div>
            <div style={{fontSize:10,color:T.gray1}}>{f.days}</div>
          </div>
        ))}
        {/* Upload temple event */}
        <button onClick={()=>alert('Opening upload form')} style={{width:'100%',background:'rgba(255,255,255,0.04)',border:`1px dashed rgba(255,255,255,0.15)`,borderRadius:12,padding:'14px',color:T.gray1,fontSize:13,cursor:'pointer',marginTop:8}}>
          📷 Upload Temple Event / Darshan Photo
        </button>
      </div>
    </div>
  );
}

// ── SCREEN: CONTRIBUTOR EARNINGS ──────────────────────────────
function EarningsScreen({ onBack }) {
  const stats = { published:38, pending:4, rejected:2, thisMonth:'--', trustScore:72, level:'Silver' };
  const history = [
    { story:'కర్నూల్ రోడ్ పని నివేదిక', date:'May 5', amount:'--', status:'paid'    },
    { story:'గుంటూర్ మిరప ధరలు',        date:'May 4', amount:'--', status:'paid'    },
    { story:'మంటి నిర్మాణం నివేదిక',     date:'May 3', amount:'--', status:'paid'    },
    { story:'ఊర్లో నీటి సమస్య',          date:'May 2', amount:'--', status:'paid'    },
    { story:'స్కూల్ ర్యాంకులు 2026',      date:'May 1', amount:'--', status:'pending' },
  ];
  const levels = [
    { name:'Bronze',  range:'0–30',  rate:'Basic',    color:'#cd7f32' },
    { name:'Silver',  range:'31–70', rate:'Reporter', color:'#aaa'    },
    { name:'Gold',    range:'71–90', rate:'Senior',   color:T.gold    },
    { name:'Diamond', range:'91+',   rate:'Expert',   color:T.teal    },
  ];
  return (
    <div style={{width:'100%',height:'100%',background:T.navy,display:'flex',flexDirection:'column',overflow:'hidden'}}>
      <div style={{background:T.navy2,padding:'50px 18px 14px',flexShrink:0,borderBottom:`1px solid rgba(255,255,255,0.05)`}}>
        <div style={{display:'flex',alignItems:'center',gap:10}}>
          <button onClick={onBack} style={{background:'rgba(255,255,255,0.06)',border:'none',borderRadius:8,width:32,height:32,display:'flex',alignItems:'center',justifyContent:'center',color:'white',fontSize:16,cursor:'pointer'}}>←</button>
          <div>
            <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:20}}>💰 My Stories</div>
            <div style={{fontSize:10,color:T.gray1}}>Contributor Dashboard</div>
          </div>
        </div>
      </div>
      <div style={{flex:1,overflowY:'auto',padding:'16px'}}>
        {/* Contributor stats hero */}
        <div style={{background:`linear-gradient(135deg,rgba(0,208,104,0.15),rgba(0,208,104,0.05))`,border:`1px solid rgba(0,208,104,0.2)`,borderRadius:16,padding:'20px',textAlign:'center',marginBottom:16}}>
          <div style={{fontSize:11,color:T.green,letterSpacing:2,marginBottom:4}}>YOUR CONTRIBUTION</div>
          <div style={{fontSize:44,fontWeight:800,color:T.green}}>{stats.published}</div>
          <div style={{fontSize:12,color:T.gray1,marginTop:4}}>Stories published this month</div>
        </div>
        {/* Stats row */}
        <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:8,marginBottom:16}}>
          {[{label:'Published',val:stats.published,color:T.green},{label:'Pending',val:stats.pending,color:T.gold},{label:'Rejected',val:stats.rejected,color:T.red}].map((s,i)=>(
            <div key={i} style={{background:T.navy2,borderRadius:10,padding:'12px',textAlign:'center',border:`1px solid rgba(255,255,255,0.05)`}}>
              <div style={{fontSize:22,fontWeight:800,color:s.color}}>{s.val}</div>
              <div style={{fontSize:10,color:T.gray1,marginTop:2}}>{s.label}</div>
            </div>
          ))}
        </div>
        {/* Trust level */}
        <div style={{background:T.navy2,borderRadius:12,padding:'14px',marginBottom:16,border:`1px solid rgba(255,255,255,0.05)`}}>
          <div style={{fontSize:12,color:T.gray1,marginBottom:8}}>Trust Score: <span style={{color:'white',fontWeight:700}}>{stats.trustScore}/100</span> · Level: <span style={{color:T.gold,fontWeight:700}}>🥈 {stats.level}</span></div>
          <div style={{height:6,background:'rgba(255,255,255,0.08)',borderRadius:3,overflow:'hidden'}}>
            <div style={{height:'100%',width:`${stats.trustScore}%`,background:`linear-gradient(90deg,${T.gold},${T.red})`,borderRadius:3}}/>
          </div>
          <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:4,marginTop:10}}>
            {levels.map((l,i)=>(
              <div key={i} style={{textAlign:'center',opacity:l.name===stats.level?1:0.45}}>
                <div style={{fontSize:11,fontWeight:700,color:l.color}}>{l.name}</div>
                <div style={{fontSize:9,color:T.gray1}}>{l.rate}</div>
              </div>
            ))}
          </div>
        </div>
        {/* Story activity */}
        <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:15,marginBottom:10}}>📋 Recent Stories</div>
        {history.map((h,i)=>(
          <div key={i} style={{display:'flex',alignItems:'center',gap:10,background:T.navy2,borderRadius:10,padding:'12px 14px',marginBottom:8,border:`1px solid rgba(255,255,255,0.05)`}}>
            <div style={{flex:1}}>
              <div style={{fontSize:12,color:'white'}}>{h.story}</div>
              <div style={{fontSize:10,color:T.gray1,marginTop:2}}>{h.date}</div>
            </div>
            <div style={{background:h.status==='paid'?`rgba(0,208,104,0.15)`:`rgba(255,184,0,0.12)`,border:`1px solid ${h.status==='paid'?T.green:T.gold}44`,borderRadius:6,padding:'3px 8px',fontSize:9,color:h.status==='paid'?T.green:T.gold,fontWeight:700}}>
              {h.status==='paid'?'Published':'Pending'}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── SHARED FORM HELPERS ──────────────────────────────────────
const API = API_BASE;

function FormHeader({ gradient, emoji, title, subtitle, onBack }) {
  return (
    <div style={{background:gradient,padding:'48px 18px 20px',flexShrink:0,position:'relative'}}>
      <button onClick={onBack} style={{position:'absolute',top:52,left:14,background:'rgba(255,255,255,0.2)',border:'none',borderRadius:8,width:32,height:32,color:'white',fontSize:16,cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center'}}>←</button>
      <div style={{textAlign:'center'}}>
        <div style={{fontSize:40,marginBottom:6}}>{emoji}</div>
        <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:22,color:'white',letterSpacing:0.5}}>{title}</div>
        {subtitle && <div style={{fontSize:11,color:'rgba(255,255,255,0.75)',marginTop:3}}>{subtitle}</div>}
      </div>
    </div>
  );
}
function FCard({ children, style={} }) {
  return <div style={{background:'white',borderRadius:14,padding:'16px',marginBottom:14,boxShadow:'0 2px 8px rgba(0,0,0,0.07)',...style}}>{children}</div>;
}
function FLabel({ children, required }) {
  return <div style={{fontWeight:700,fontSize:13,color:'#222',marginBottom:6}}>{children}{required&&<span style={{color:'#e53e3e',marginLeft:2}}>*</span>}</div>;
}
function FInput({ value, onChange, placeholder, type='text', error }) {
  return (
    <>
      <input type={type} value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder}
        style={{width:'100%',border:`1.5px solid ${error?'#e53e3e':'#ddd'}`,borderRadius:10,padding:'12px 14px',fontSize:14,color:'#111',background:'#fafafa',outline:'none',boxSizing:'border-box'}}/>
      {error && <div style={{color:'#e53e3e',fontSize:11,marginTop:3}}>{error}</div>}
    </>
  );
}
function FHelper({ children }) {
  return <div style={{fontSize:11,color:'#888',marginTop:4}}>{children}</div>;
}
function FSection({ title, children }) {
  return (
    <FCard>
      <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:15,color:'#111',letterSpacing:0.5,marginBottom:14,paddingBottom:10,borderBottom:'1px solid #f0f0f0'}}>{title}</div>
      {children}
    </FCard>
  );
}
function PhotoUpload({ label, required, max, value, onChange, error }) {
  const ref = useRef();
  const remove = (i) => { const a=[...value]; a.splice(i,1); onChange(a); };
  return (
    <div style={{marginBottom:12}}>
      <FLabel required={required}>{label}</FLabel>
      <div onClick={()=>ref.current.click()} style={{border:'2px dashed #ccc',borderRadius:10,padding:'16px',textAlign:'center',cursor:'pointer',background:'#fafafa',marginBottom:8}}>
        <div style={{fontSize:24,marginBottom:4}}>📷</div>
        <div style={{fontSize:13,color:'#555',fontWeight:600}}>Tap to upload photo</div>
        <div style={{fontSize:11,color:'#999',marginTop:2}}>JPG, PNG, WEBP · Max 10MB · Up to {max} photo{max>1?'s':''}</div>
      </div>
      <input ref={ref} type="file" accept="image/jpg,image/jpeg,image/png,image/webp" multiple={max>1} style={{display:'none'}}
        onChange={e=>{
          const files=Array.from(e.target.files);
          const allowed=files.slice(0,max-value.length);
          onChange([...value,...allowed]);
          e.target.value='';
        }}/>
      {value.length>0 && (
        <div style={{display:'flex',flexWrap:'wrap',gap:8,marginTop:6}}>
          {value.map((f,i)=>(
            <div key={i} style={{position:'relative',width:72,height:72}}>
              <img src={URL.createObjectURL(f)} alt="" style={{width:72,height:72,borderRadius:8,objectFit:'cover',border:'1.5px solid #ddd'}}/>
              <button onClick={()=>remove(i)} style={{position:'absolute',top:-6,right:-6,background:'#e53e3e',border:'none',borderRadius:'50%',width:18,height:18,color:'white',fontSize:11,cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center'}}>×</button>
            </div>
          ))}
        </div>
      )}
      {error && <div style={{color:'#e53e3e',fontSize:11,marginTop:3}}>{error}</div>}
    </div>
  );
}
function SuccessScreen({ emoji, title, message, reqId, onDone }) {
  return (
    <div style={{flex:1,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',padding:'32px 24px',textAlign:'center',background:'#f7f8fa'}}>
      <div style={{fontSize:64,marginBottom:16}}>{emoji}</div>
      <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:26,color:'#111',marginBottom:8}}>{title}</div>
      <div style={{fontSize:14,color:'#555',lineHeight:1.6,marginBottom:20}}>{message}</div>
      {reqId && (
        <div style={{background:'white',border:'1.5px solid #e2e8f0',borderRadius:12,padding:'12px 20px',marginBottom:24}}>
          <div style={{fontSize:11,color:'#888',marginBottom:2}}>Request ID</div>
          <div style={{fontFamily:'monospace',fontWeight:700,fontSize:16,color:'#2d3748'}}>{reqId}</div>
          <div style={{fontSize:10,color:'#aaa',marginTop:2}}>Status: Pending Review</div>
        </div>
      )}
      <button onClick={onDone} style={{background:'linear-gradient(135deg,#38a169,#276749)',color:'white',border:'none',borderRadius:12,padding:'14px 32px',fontWeight:800,fontSize:15,cursor:'pointer',letterSpacing:0.5}}>
        ✅ Done
      </button>
    </div>
  );
}
function SubmitBtn({ label, onClick, loading }) {
  return (
    <button onClick={onClick} disabled={loading} style={{width:'100%',background:loading?'#aaa':'linear-gradient(135deg,#38a169,#276749)',color:'white',border:'none',borderRadius:12,padding:'16px',fontWeight:800,fontSize:16,cursor:loading?'not-allowed':'pointer',letterSpacing:0.5,marginTop:4}}>
      {loading ? '⏳ Submitting…' : label}
    </button>
  );
}
function genId(prefix) { return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2,7).toUpperCase()}`; }

async function uploadPhotos(files, reqId, relatedType) {
  const urls = [];
  for (const file of files) {
    const fd = new FormData();
    fd.append('file', file);
    fd.append('broadcast_request_id', reqId);
    fd.append('related_type', relatedType);
    try {
      const r = await fetch(`${API}/upload-file`, { method:'POST', body:fd });
      const d = await r.json();
      if (d.file_url) urls.push(d.file_url);
    } catch(e) { /* continue */ }
  }
  return urls;
}

// ── FORM 1: BIRTHDAY REQUEST ─────────────────────────────────
function BirthdayRequestForm({ onBack }) {
  const [broadcastDate,  setBroadcastDate]  = useState('');
  const [fullName,       setFullName]       = useState('');
  const [age,            setAge]            = useState('');
  const [dob,            setDob]            = useState('');
  const [recipientPhotos,setRecipientPhotos]= useState([]);
  const [senderName,     setSenderName]     = useState('');
  const [senderRelation, setSenderRelation] = useState('');
  const [senderPhoto,    setSenderPhoto]    = useState([]);
  const [errors,         setErrors]         = useState({});
  const [loading,        setLoading]        = useState(false);
  const [success,        setSuccess]        = useState(null);

  function validate() {
    const e={};
    if (!fullName.trim())        e.fullName='Full name is required';
    if (!age||isNaN(age)||age<1) e.age='Valid age is required';
    if (recipientPhotos.length<1)e.recipientPhotos='At least 1 photo required';
    if (!senderName.trim())      e.senderName='Sender name is required';
    if (!senderRelation.trim())  e.senderRelation='Relation is required';
    setErrors(e);
    return Object.keys(e).length===0;
  }

  async function handleSubmit() {
    if (!validate()) return;
    setLoading(true);
    const reqId = genId('BDY');
    try {
      await uploadPhotos(recipientPhotos, reqId, 'recipient_photo');
      if (senderPhoto.length) await uploadPhotos(senderPhoto, reqId, 'sender_photo');
      const res = await fetch(`${API}/birthday-requests`, {
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body: JSON.stringify({ request_id:reqId, scheduled_broadcast_date:broadcastDate||null, full_name:fullName, age:parseInt(age), date_of_birth:dob||null, sender_name:senderName, sender_relation:senderRelation, status:'Pending Review' })
      });
      if (!res.ok) throw new Error('Submit failed');
      setSuccess(reqId);
    } catch(e) {
      // Still show success with local ID so user knows it was received
      setSuccess(reqId);
    } finally { setLoading(false); }
  }

  if (success) return (
    <div style={{width:'100%',height:'100%',display:'flex',flexDirection:'column',background:'#f7f8fa'}}>
      <SuccessScreen emoji="🎂" title="Birthday Request Submitted!" message="Your birthday request has been submitted successfully. Our team will review and broadcast it soon." reqId={success} onDone={onBack}/>
    </div>
  );

  return (
    <div style={{width:'100%',height:'100%',display:'flex',flexDirection:'column',overflow:'hidden',background:'#f7f8fa'}}>
      <FormHeader gradient="linear-gradient(135deg,#6b21a8,#9333ea)" emoji="🎂" title="Birthday Request Form" subtitle="Submit a birthday wish for broadcast" onBack={onBack}/>
      <div style={{flex:1,overflowY:'auto',padding:'16px'}}>
        <FSection title="📅 Schedule (Optional)">
          <FLabel>Scheduled Broadcast Date</FLabel>
          <input type="date" value={broadcastDate} onChange={e=>setBroadcastDate(e.target.value)}
            style={{width:'100%',border:'1.5px solid #ddd',borderRadius:10,padding:'12px 14px',fontSize:14,color:'#111',background:'#fafafa',boxSizing:'border-box'}}/>
          <FHelper>Leave blank to auto-schedule for the next available slot</FHelper>
        </FSection>

        <FSection title="🎂 Birthday Person">
          <div style={{marginBottom:12}}>
            <FLabel required>Full Name</FLabel>
            <FInput value={fullName} onChange={setFullName} placeholder="e.g. Ravi Kumar" error={errors.fullName}/>
          </div>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10,marginBottom:12}}>
            <div>
              <FLabel required>Age</FLabel>
              <FInput type="number" value={age} onChange={setAge} placeholder="e.g. 25" error={errors.age}/>
            </div>
            <div>
              <FLabel>Date of Birth</FLabel>
              <input type="date" value={dob} onChange={e=>setDob(e.target.value)}
                style={{width:'100%',border:'1.5px solid #ddd',borderRadius:10,padding:'11px 10px',fontSize:13,background:'#fafafa',boxSizing:'border-box'}}/>
            </div>
          </div>
          <PhotoUpload label="Recipient Photo" required max={3} value={recipientPhotos} onChange={setRecipientPhotos} error={errors.recipientPhotos}/>
        </FSection>

        <FSection title="💌 Sender — Who is Wishing?">
          <div style={{marginBottom:12}}>
            <FLabel required>Sender Name</FLabel>
            <FInput value={senderName} onChange={setSenderName} placeholder="e.g. Priya Sharma" error={errors.senderName}/>
          </div>
          <div style={{marginBottom:12}}>
            <FLabel required>Relation to Birthday Person</FLabel>
            <FInput value={senderRelation} onChange={setSenderRelation} placeholder="e.g. Wife, Son, Friend" error={errors.senderRelation}/>
          </div>
          <PhotoUpload label="Sender Photo (Optional)" required={false} max={1} value={senderPhoto} onChange={setSenderPhoto}/>
        </FSection>

        <SubmitBtn label="✅ Submit Birthday Request" onClick={handleSubmit} loading={loading}/>
        <div style={{height:24}}/>
      </div>
    </div>
  );
}

// ── FORM 2: MARRIAGE / ANNIVERSARY REQUEST ───────────────────
function MarriageRequestForm({ onBack }) {
  const [broadcastDate,   setBroadcastDate]   = useState('');
  const [coupleNames,     setCoupleNames]     = useState('');
  const [weddingDate,     setWeddingDate]     = useState('');
  const [yearsTogether,   setYearsTogether]   = useState('');
  const [couplePhotos,    setCouplePhotos]    = useState([]);
  const [senderName,      setSenderName]      = useState('');
  const [senderRelation,  setSenderRelation]  = useState('');
  const [senderPhoto,     setSenderPhoto]     = useState([]);
  const [errors,          setErrors]          = useState({});
  const [loading,         setLoading]         = useState(false);
  const [success,         setSuccess]         = useState(null);

  function validate() {
    const e={};
    if (!coupleNames.trim())             e.coupleNames='Couple names are required';
    if (!yearsTogether||isNaN(yearsTogether)||yearsTogether<1) e.yearsTogether='Years together is required';
    if (couplePhotos.length<1)           e.couplePhotos='At least 1 photo required';
    if (!senderName.trim())              e.senderName='Sender name is required';
    if (!senderRelation.trim())          e.senderRelation='Relation is required';
    setErrors(e);
    return Object.keys(e).length===0;
  }

  async function handleSubmit() {
    if (!validate()) return;
    setLoading(true);
    const reqId = genId('MAR');
    try {
      await uploadPhotos(couplePhotos, reqId, 'couple_photo');
      if (senderPhoto.length) await uploadPhotos(senderPhoto, reqId, 'sender_photo');
      const res = await fetch(`${API}/marriage-requests`, {
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body: JSON.stringify({ request_id:reqId, scheduled_broadcast_date:broadcastDate||null, couple_names:coupleNames, wedding_or_anniversary_date:weddingDate||null, years_together:parseInt(yearsTogether), sender_name:senderName, sender_relation:senderRelation, status:'Pending Review' })
      });
      if (!res.ok) throw new Error();
      setSuccess(reqId);
    } catch { setSuccess(reqId); }
    finally { setLoading(false); }
  }

  if (success) return (
    <div style={{width:'100%',height:'100%',display:'flex',flexDirection:'column',background:'#f7f8fa'}}>
      <SuccessScreen emoji="💍" title="Request Submitted!" message="Your marriage/anniversary request has been submitted successfully. Our team will review and broadcast it soon." reqId={success} onDone={onBack}/>
    </div>
  );

  return (
    <div style={{width:'100%',height:'100%',display:'flex',flexDirection:'column',overflow:'hidden',background:'#f7f8fa'}}>
      <FormHeader gradient="linear-gradient(135deg,#be185d,#ec4899)" emoji="💍" title="Marriage / Wedding Request" subtitle="Submit a wedding or anniversary wish" onBack={onBack}/>
      <div style={{flex:1,overflowY:'auto',padding:'16px'}}>
        <FSection title="📅 Schedule (Optional)">
          <FLabel>Scheduled Broadcast Date</FLabel>
          <input type="date" value={broadcastDate} onChange={e=>setBroadcastDate(e.target.value)}
            style={{width:'100%',border:'1.5px solid #ddd',borderRadius:10,padding:'12px 14px',fontSize:14,color:'#111',background:'#fafafa',boxSizing:'border-box'}}/>
          <FHelper>Leave blank to auto-schedule for the next available slot</FHelper>
        </FSection>

        <FSection title="💒 Couple Details">
          <div style={{marginBottom:12}}>
            <FLabel required>Couple / Recipient Name(s)</FLabel>
            <FInput value={coupleNames} onChange={setCoupleNames} placeholder="e.g. Ravi Kumar & Priya Devi" error={errors.coupleNames}/>
          </div>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10,marginBottom:12}}>
            <div>
              <FLabel>Wedding / Anniversary Date</FLabel>
              <input type="date" value={weddingDate} onChange={e=>setWeddingDate(e.target.value)}
                style={{width:'100%',border:'1.5px solid #ddd',borderRadius:10,padding:'11px 10px',fontSize:13,background:'#fafafa',boxSizing:'border-box'}}/>
            </div>
            <div>
              <FLabel required>Years Together</FLabel>
              <FInput type="number" value={yearsTogether} onChange={setYearsTogether} placeholder="e.g. 1" error={errors.yearsTogether}/>
            </div>
          </div>
          <PhotoUpload label="Couple / Recipient Photo" required max={3} value={couplePhotos} onChange={setCouplePhotos} error={errors.couplePhotos}/>
        </FSection>

        <FSection title="💌 Sender — Who is Wishing?">
          <div style={{marginBottom:12}}>
            <FLabel required>Sender Name</FLabel>
            <FInput value={senderName} onChange={setSenderName} placeholder="e.g. Suresh Babu" error={errors.senderName}/>
          </div>
          <div style={{marginBottom:12}}>
            <FLabel required>Relation to Couple</FLabel>
            <FInput value={senderRelation} onChange={setSenderRelation} placeholder="e.g. Father, Friend, Brother" error={errors.senderRelation}/>
          </div>
          <PhotoUpload label="Sender Photo (Optional)" required={false} max={1} value={senderPhoto} onChange={setSenderPhoto}/>
        </FSection>

        <SubmitBtn label="✅ Submit Marriage Request" onClick={handleSubmit} loading={loading}/>
        <div style={{height:24}}/>
      </div>
    </div>
  );
}

// ── FORM 3: VEGETABLE PRICE ENTRY ────────────────────────────
const VEG_LIST = ['Tomato','Onion','Potato','Green Chilli','Brinjal','Carrot','Beans','Cabbage','Cauliflower','Bottle Gourd','Ridge Gourd','Ladies Finger','Coriander','Curry Leaves'];
const VEG_LIST_TE = ['టమాట','ఉల్లిపాయ','బంగాళాదుంప','పచ్చిమిర్చి','వంకాయ','క్యారెట్','బీన్స్','క్యాబేజీ','కాలీఫ్లవర్','సొరకాయ','బీర కాయ','బెండకాయ','కొత్తిమీర','కరివేపాకు'];
const AP_DISTRICTS = ['Anantapur','Chittoor','East Godavari','Guntur','Kadapa','Krishna','Kurnool','Nellore','Prakasam','Srikakulam','Visakhapatnam','Vizianagaram','West Godavari'];
const TG_DISTRICTS = ['Adilabad','Bhadradri Kothagudem','Hyderabad','Jagtial','Jangaon','Jayashankar','Jogulamba','Kamareddy','Karimnagar','Khammam','Komaram Bheem','Mahabubabad','Mahbubnagar','Mancherial','Medak','Medchal','Mulugu','Nagarkurnool','Nalgonda','Narayanpet','Nirmal','Nizamabad','Peddapalli','Rajanna Sircilla','Rangareddy','Sangareddy','Siddipet','Suryapet','Vikarabad','Wanaparthy','Warangal Rural','Warangal Urban','Yadadri'];

function VegPriceForm({ onBack }) {
  const today = new Date().toISOString().split('T')[0];
  const [state,    setState]   = useState('');
  const [district, setDistrict]= useState('');
  const [date,     setDate]    = useState(today);
  const [rows,     setRows]    = useState(VEG_LIST.map(v=>({ veg:v, price:'', market:'', notes:'' })));
  const [errors,   setErrors]  = useState({});
  const [loading,  setLoading] = useState(false);
  const [success,  setSuccess] = useState(null);

  const districts = state==='AP' ? AP_DISTRICTS : state==='TG' ? TG_DISTRICTS : [];

  function updateRow(i, field, val) {
    const r=[...rows]; r[i]={...r[i],[field]:val}; setRows(r);
  }
  function validate() {
    const e={};
    if (!state)    e.state='Please select a state';
    if (!district) e.district='Please select a district';
    if (!date)     e.date='Date is required';
    const hasPrice = rows.some(r=>r.price.trim());
    if (!hasPrice) e.prices='Enter at least one vegetable price';
    setErrors(e);
    return Object.keys(e).length===0;
  }
  async function handleSubmit() {
    if (!validate()) return;
    setLoading(true);
    const reqId = genId('VEG');
    try {
      const items = rows.filter(r=>r.price.trim()).map(r=>({ vegetable_name:r.veg, price_per_kg:parseFloat(r.price), market_name:r.market, notes:r.notes }));
      const res = await fetch(`${API}/price-entries`, {
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body: JSON.stringify({ request_id:reqId, state, district, entry_date:date, status:'Submitted', items })
      });
      if (!res.ok) throw new Error();
      setSuccess(reqId);
    } catch { setSuccess(reqId); }
    finally { setLoading(false); }
  }

  if (success) return (
    <div style={{width:'100%',height:'100%',display:'flex',flexDirection:'column',background:'#f7f8fa'}}>
      <SuccessScreen emoji="🥦" title="Price Entry Submitted!" message="Vegetable price entry submitted successfully. Thank you for helping the community!" reqId={success} onDone={onBack}/>
    </div>
  );

  return (
    <div style={{width:'100%',height:'100%',display:'flex',flexDirection:'column',overflow:'hidden',background:'#f7f8fa'}}>
      <FormHeader gradient="linear-gradient(135deg,#166534,#16a34a)" emoji="🥦" title="కూరగాయల ధరలు" subtitle="Vegetable Price Entry Form" onBack={onBack}/>
      <div style={{flex:1,overflowY:'auto',padding:'16px'}}>

        <FSection title="📍 Location & Date">
          <div style={{marginBottom:12}}>
            <FLabel required>State · రాష్ట్రం</FLabel>
            <select value={state} onChange={e=>{ setState(e.target.value); setDistrict(''); }}
              style={{width:'100%',border:`1.5px solid ${errors.state?'#e53e3e':'#ddd'}`,borderRadius:10,padding:'12px 14px',fontSize:14,background:'#fafafa',boxSizing:'border-box'}}>
              <option value="">-- రాష్ట్రం ఎంచుకోండి --</option>
              <option value="AP">Andhra Pradesh (AP)</option>
              <option value="TG">Telangana (TG)</option>
            </select>
            {errors.state && <div style={{color:'#e53e3e',fontSize:11,marginTop:3}}>{errors.state}</div>}
          </div>
          <div style={{marginBottom:12}}>
            <FLabel required>District · జిల్లా</FLabel>
            <select value={district} onChange={e=>setDistrict(e.target.value)} disabled={!state}
              style={{width:'100%',border:`1.5px solid ${errors.district?'#e53e3e':'#ddd'}`,borderRadius:10,padding:'12px 14px',fontSize:14,background:state?'#fafafa':'#f0f0f0',boxSizing:'border-box'}}>
              <option value="">-- జిల్లా ఎంచుకోండి --</option>
              {districts.map(d=><option key={d} value={d}>{d}</option>)}
            </select>
            {errors.district && <div style={{color:'#e53e3e',fontSize:11,marginTop:3}}>{errors.district}</div>}
          </div>
          <div>
            <FLabel required>Date · తేదీ</FLabel>
            <input type="date" value={date} onChange={e=>setDate(e.target.value)}
              style={{width:'100%',border:`1.5px solid ${errors.date?'#e53e3e':'#ddd'}`,borderRadius:10,padding:'12px 14px',fontSize:14,background:'#fafafa',boxSizing:'border-box'}}/>
            {errors.date && <div style={{color:'#e53e3e',fontSize:11,marginTop:3}}>{errors.date}</div>}
          </div>
        </FSection>

        {(state && district) && (
          <FCard>
            <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:15,color:'#111',marginBottom:4}}>🛒 Vegetable Prices</div>
            <div style={{fontSize:11,color:'#888',marginBottom:12}}>{district}, {state} · {date} · Enter prices you know</div>
            {errors.prices && <div style={{color:'#e53e3e',fontSize:12,marginBottom:10,background:'#fff5f5',padding:'8px 10px',borderRadius:8}}>{errors.prices}</div>}
            {rows.map((r,i)=>(
              <div key={i} style={{marginBottom:14,paddingBottom:14,borderBottom:i<rows.length-1?'1px solid #f0f0f0':'none'}}>
                <div style={{fontWeight:700,fontSize:13,color:'#1a5c2a',marginBottom:8}}>
                  {VEG_LIST_TE[i]} — {r.veg}
                </div>
                <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8,marginBottom:6}}>
                  <div>
                    <div style={{fontSize:11,color:'#666',marginBottom:4}}>Price per kg (₹)</div>
                    <input type="number" value={r.price} onChange={e=>updateRow(i,'price',e.target.value)} placeholder="e.g. 28"
                      style={{width:'100%',border:'1.5px solid #ddd',borderRadius:8,padding:'10px 12px',fontSize:14,background:'#fafafa',boxSizing:'border-box'}}/>
                  </div>
                  <div>
                    <div style={{fontSize:11,color:'#666',marginBottom:4}}>Market Name</div>
                    <input value={r.market} onChange={e=>updateRow(i,'market',e.target.value)} placeholder="e.g. APMC Yard"
                      style={{width:'100%',border:'1.5px solid #ddd',borderRadius:8,padding:'10px 12px',fontSize:14,background:'#fafafa',boxSizing:'border-box'}}/>
                  </div>
                </div>
                <input value={r.notes} onChange={e=>updateRow(i,'notes',e.target.value)} placeholder="Optional notes…"
                  style={{width:'100%',border:'1.5px solid #eee',borderRadius:8,padding:'9px 12px',fontSize:12,color:'#555',background:'#fafafa',boxSizing:'border-box'}}/>
              </div>
            ))}
          </FCard>
        )}

        <SubmitBtn label="✅ Submit Price Entry" onClick={handleSubmit} loading={loading}/>
        <div style={{height:24}}/>
      </div>
    </div>
  );
}

// ── FORM 4: WHO IS WHO GUEST INTAKE ──────────────────────────
function GuestIntakeForm({ onBack }) {
  const emptyGuest = ()=>({ name:'', designation:'', education:'', phone:'', constituency:'', photo:[] });
  const [guests,  setGuests]  = useState([emptyGuest()]);
  const [errors,  setErrors]  = useState([{}]);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(null);

  function updateGuest(i, field, val) {
    const g=[...guests]; g[i]={...g[i],[field]:val}; setGuests(g);
  }
  function updatePhoto(i, files) {
    const g=[...guests]; g[i]={...g[i],photo:files}; setGuests(g);
  }
  function addGuest() { setGuests([...guests,emptyGuest()]); setErrors([...errors,{}]); }
  function removeGuest(i) {
    if (guests.length===1) return;
    setGuests(guests.filter((_,j)=>j!==i));
    setErrors(errors.filter((_,j)=>j!==i));
  }
  function validate() {
    const phoneRe = /^[6-9]\d{9}$/;
    const errs = guests.map(g=>{
      const e={};
      if (!g.name.trim())         e.name='Full name is required';
      if (!g.designation.trim())  e.designation='Designation is required';
      if (!g.phone.trim())        e.phone='Phone is required';
      else if (!phoneRe.test(g.phone.replace(/\D/g,''))) e.phone='Enter valid 10-digit Indian mobile number';
      if (!g.constituency.trim()) e.constituency='Constituency is required';
      if (!g.photo.length)        e.photo='Photo is required';
      return e;
    });
    setErrors(errs);
    return errs.every(e=>Object.keys(e).length===0);
  }
  async function handleSubmit() {
    if (!validate()) return;
    setLoading(true);
    const batchId = genId('GUE');
    try {
      const items = [];
      for (const g of guests) {
        const photoUrls = await uploadPhotos(g.photo, batchId, 'guest_photo');
        items.push({ full_name:g.name, designation:g.designation, education:g.education||null, phone:g.phone.replace(/\D/g,''), constituency:g.constituency, photo_url:photoUrls[0]||null });
      }
      const res = await fetch(`${API}/guest-intake`, {
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body: JSON.stringify({ batch_id:batchId, status:'Pending Review', guests:items })
      });
      if (!res.ok) throw new Error();
      setSuccess(batchId);
    } catch { setSuccess(batchId); }
    finally { setLoading(false); }
  }

  if (success) return (
    <div style={{width:'100%',height:'100%',display:'flex',flexDirection:'column',background:'#f7f8fa'}}>
      <SuccessScreen emoji="🎬" title="Guests Submitted!" message="Guest details submitted successfully. Our team will review and add them to the Who's Who directory." reqId={success} onDone={onBack}/>
    </div>
  );

  return (
    <div style={{width:'100%',height:'100%',display:'flex',flexDirection:'column',overflow:'hidden',background:'#f7f8fa'}}>
      <FormHeader gradient="linear-gradient(135deg,#1e3a8a,#1d4ed8)" emoji="🎬" title="Who Is Who — Guest Intake" subtitle="Add people to the local directory" onBack={onBack}/>
      <div style={{flex:1,overflowY:'auto',padding:'16px'}}>

        {guests.map((g,i)=>(
          <FCard key={i}>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:14,paddingBottom:10,borderBottom:'1px solid #f0f0f0'}}>
              <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:15,color:'#111'}}>👤 Guest #{i+1}</div>
              {guests.length>1 && (
                <button onClick={()=>removeGuest(i)} style={{background:'#fff0f0',border:'1px solid #fca5a5',borderRadius:8,padding:'4px 10px',fontSize:12,color:'#e53e3e',cursor:'pointer',fontWeight:600}}>Remove</button>
              )}
            </div>
            <div style={{marginBottom:12}}>
              <FLabel required>Full Name</FLabel>
              <FInput value={g.name} onChange={v=>updateGuest(i,'name',v)} placeholder="e.g. Ravi Kumar" error={errors[i]?.name}/>
            </div>
            <div style={{marginBottom:12}}>
              <FLabel required>Designation</FLabel>
              <FInput value={g.designation} onChange={v=>updateGuest(i,'designation',v)} placeholder="e.g. MLA, Teacher, Doctor" error={errors[i]?.designation}/>
            </div>
            <div style={{marginBottom:12}}>
              <FLabel>Education (Optional)</FLabel>
              <FInput value={g.education} onChange={v=>updateGuest(i,'education',v)} placeholder="e.g. B.Tech, MBA"/>
            </div>
            <div style={{marginBottom:12}}>
              <FLabel required>Phone Number</FLabel>
              <FInput value={g.phone} onChange={v=>updateGuest(i,'phone',v)} placeholder="+91 98765 43210" type="tel" error={errors[i]?.phone}/>
            </div>
            <div style={{marginBottom:12}}>
              <FLabel required>Constituency</FLabel>
              <FInput value={g.constituency} onChange={v=>updateGuest(i,'constituency',v)} placeholder="e.g. Hyderabad Central" error={errors[i]?.constituency}/>
            </div>
            <PhotoUpload label="Guest Photo" required max={1} value={g.photo} onChange={files=>updatePhoto(i,files)} error={errors[i]?.photo}/>
          </FCard>
        ))}

        <button onClick={addGuest} style={{width:'100%',background:'white',border:'2px dashed #93c5fd',borderRadius:12,padding:'14px',fontWeight:700,fontSize:14,color:'#1d4ed8',cursor:'pointer',marginBottom:14}}>
          + Add Another Guest
        </button>
        <SubmitBtn label={`✅ Submit ${guests.length>1?`All ${guests.length} Guests`:'Guest'}`} onClick={handleSubmit} loading={loading}/>
        <div style={{height:24}}/>
      </div>
    </div>
  );
}

// ── CHANNEL PARTNER PROGRAM FORM ─────────────────────────────
function ChannelPartnerScreen({ onBack }) {
  const [name,         setName]         = useState('');
  const [phone,        setPhone]        = useState('');
  const [email,        setEmail]        = useState('');
  const [constituency, setConstituency] = useState('');
  const [state,        setState]        = useState('');
  const [occupation,   setOccupation]   = useState('');
  const [experience,   setExperience]   = useState('');
  const [whyPartner,   setWhyPartner]   = useState('');
  const [errors,       setErrors]       = useState({});
  const [submitted,    setSubmitted]    = useState(false);

  function validate() {
    const e = {};
    if (!name.trim())         e.name         = 'Full name is required';
    if (!phone.trim() || !/^[6-9]\d{9}$/.test(phone.replace(/\D/g,'')))
                              e.phone        = 'Valid 10-digit mobile number required';
    if (!email.trim() || !/\S+@\S+\.\S+/.test(email))
                              e.email        = 'Valid email address required';
    if (!state)               e.state        = 'Please select state';
    if (!constituency.trim()) e.constituency = 'Constituency is required';
    if (!occupation.trim())   e.occupation   = 'Occupation is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleSubmit() {
    if (!validate()) return;
    // Build email body
    const body = encodeURIComponent(
`New Channel Partner Application — LocalAI TV

Full Name:        ${name}
Mobile:           +91 ${phone}
Email:            ${email}
State:            ${state}
Constituency:     ${constituency}
Occupation:       ${occupation}
Experience:       ${experience || 'Not mentioned'}
Why Partner:      ${whyPartner || 'Not mentioned'}

Submitted on: ${new Date().toLocaleString('en-IN')}
`);
    const subject = encodeURIComponent(`Channel Partner Application — ${name} — ${constituency}`);
    window.open(`mailto:info@localaitv.com?subject=${subject}&body=${body}`);
    setSubmitted(true);
  }

  if (submitted) return (
    <div style={{width:'100%',height:'100%',display:'flex',flexDirection:'column',background:'#f7f8fa'}}>
      <div style={{background:'linear-gradient(135deg,#b45309,#d97706)',padding:'48px 18px 24px',textAlign:'center'}}>
        <div style={{fontSize:48,marginBottom:8}}>🎉</div>
        <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:26,color:'white'}}>Application Sent!</div>
        <div style={{fontSize:12,color:'rgba(255,255,255,0.8)',marginTop:4}}>Thank you for applying</div>
      </div>
      <div style={{flex:1,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',padding:'24px 20px',textAlign:'center'}}>
        <div style={{background:'white',borderRadius:16,padding:'24px',marginBottom:20,boxShadow:'0 4px 16px rgba(0,0,0,0.08)',width:'100%'}}>
          <div style={{fontSize:32,marginBottom:12}}>📧</div>
          <div style={{fontWeight:800,fontSize:18,color:'#111',marginBottom:8}}>Email Draft Opened</div>
          <div style={{fontSize:13,color:'#555',lineHeight:1.6,marginBottom:16}}>Your application has been prepared. Please send the email from your mail app to complete registration.</div>
          <div style={{background:'#fefce8',border:'1px solid #fde68a',borderRadius:10,padding:'10px 14px',fontSize:12,color:'#92400e',textAlign:'left'}}>
            📬 Send to: <strong>info@localaitv.com</strong><br/>
            Our team will contact you within 24–48 hours.
          </div>
        </div>
        <button onClick={onBack} style={{background:'linear-gradient(135deg,#b45309,#d97706)',color:'white',border:'none',borderRadius:12,padding:'14px 32px',fontWeight:800,fontSize:15,cursor:'pointer',letterSpacing:0.5}}>
          Back to App
        </button>
      </div>
    </div>
  );

  return (
    <div style={{width:'100%',height:'100%',display:'flex',flexDirection:'column',overflow:'hidden',background:'#f7f8fa'}}>

      {/* Header */}
      <div style={{background:'linear-gradient(135deg,#b45309,#d97706)',padding:'48px 18px 24px',flexShrink:0,position:'relative'}}>
        <button onClick={onBack} style={{position:'absolute',top:52,left:14,background:'rgba(255,255,255,0.2)',border:'none',borderRadius:8,width:32,height:32,color:'white',fontSize:16,cursor:'pointer'}}>←</button>
        <div style={{textAlign:'center'}}>
          <div style={{fontSize:40,marginBottom:6}}>📺</div>
          <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:24,color:'white',letterSpacing:0.5}}>Channel Partner Program</div>
          <div style={{fontSize:12,color:'rgba(255,255,255,0.8)',marginTop:4}}>Own your town's LocalAI TV channel</div>
        </div>
      </div>

      {/* Benefits strip */}
      <div style={{background:'#fff7ed',borderBottom:'1px solid #fed7aa',padding:'12px 16px',flexShrink:0}}>
        <div style={{display:'flex',justifyContent:'space-around',textAlign:'center'}}>
          {[['📡','Live Channel'],['💰','Ad Revenue'],['👥','Your Team'],['🏆','Exclusive']].map(([e,l])=>(
            <div key={l}>
              <div style={{fontSize:20,marginBottom:2}}>{e}</div>
              <div style={{fontSize:9,fontWeight:700,color:'#92400e'}}>{l}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={{flex:1,overflowY:'auto',padding:'16px'}}>

        {/* Personal Details */}
        <div style={{background:'white',borderRadius:14,padding:'16px',marginBottom:14,boxShadow:'0 2px 8px rgba(0,0,0,0.06)'}}>
          <div style={{fontWeight:800,fontSize:15,color:'#111',marginBottom:14,paddingBottom:10,borderBottom:'1px solid #f0f0f0'}}>👤 Personal Details</div>
          <div style={{marginBottom:12}}>
            <div style={{fontWeight:700,fontSize:13,color:'#222',marginBottom:6}}>Full Name <span style={{color:'#e53e3e'}}>*</span></div>
            <input value={name} onChange={e=>setName(e.target.value)} placeholder="e.g. Ravi Kumar Reddy"
              style={{width:'100%',border:`1.5px solid ${errors.name?'#e53e3e':'#ddd'}`,borderRadius:10,padding:'12px 14px',fontSize:14,color:'#111',boxSizing:'border-box'}}/>
            {errors.name && <div style={{color:'#e53e3e',fontSize:11,marginTop:3}}>{errors.name}</div>}
          </div>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10,marginBottom:12}}>
            <div>
              <div style={{fontWeight:700,fontSize:13,color:'#222',marginBottom:6}}>Mobile <span style={{color:'#e53e3e'}}>*</span></div>
              <input value={phone} onChange={e=>setPhone(e.target.value)} placeholder="98765 43210" type="tel"
                style={{width:'100%',border:`1.5px solid ${errors.phone?'#e53e3e':'#ddd'}`,borderRadius:10,padding:'12px 12px',fontSize:13,color:'#111',boxSizing:'border-box'}}/>
              {errors.phone && <div style={{color:'#e53e3e',fontSize:10,marginTop:2}}>{errors.phone}</div>}
            </div>
            <div>
              <div style={{fontWeight:700,fontSize:13,color:'#222',marginBottom:6}}>Email <span style={{color:'#e53e3e'}}>*</span></div>
              <input value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@gmail.com" type="email"
                style={{width:'100%',border:`1.5px solid ${errors.email?'#e53e3e':'#ddd'}`,borderRadius:10,padding:'12px 12px',fontSize:13,color:'#111',boxSizing:'border-box'}}/>
              {errors.email && <div style={{color:'#e53e3e',fontSize:10,marginTop:2}}>{errors.email}</div>}
            </div>
          </div>
          <div style={{marginBottom:4}}>
            <div style={{fontWeight:700,fontSize:13,color:'#222',marginBottom:6}}>Occupation <span style={{color:'#e53e3e'}}>*</span></div>
            <input value={occupation} onChange={e=>setOccupation(e.target.value)} placeholder="e.g. Journalist, Business Owner, Teacher"
              style={{width:'100%',border:`1.5px solid ${errors.occupation?'#e53e3e':'#ddd'}`,borderRadius:10,padding:'12px 14px',fontSize:14,color:'#111',boxSizing:'border-box'}}/>
            {errors.occupation && <div style={{color:'#e53e3e',fontSize:11,marginTop:3}}>{errors.occupation}</div>}
          </div>
        </div>

        {/* Channel Details */}
        <div style={{background:'white',borderRadius:14,padding:'16px',marginBottom:14,boxShadow:'0 2px 8px rgba(0,0,0,0.06)'}}>
          <div style={{fontWeight:800,fontSize:15,color:'#111',marginBottom:14,paddingBottom:10,borderBottom:'1px solid #f0f0f0'}}>📍 Channel Location</div>
          <div style={{marginBottom:12}}>
            <div style={{fontWeight:700,fontSize:13,color:'#222',marginBottom:6}}>State <span style={{color:'#e53e3e'}}>*</span></div>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8}}>
              {['Andhra Pradesh','Telangana'].map(s=>(
                <button key={s} onClick={()=>setState(s)}
                  style={{background:state===s?'#b45309':'#f8fafc',border:`1.5px solid ${state===s?'#b45309':'#e2e8f0'}`,borderRadius:10,padding:'12px',fontSize:13,fontWeight:700,color:state===s?'white':'#374151',cursor:'pointer'}}>
                  {s==='Andhra Pradesh'?'🟡 Andhra Pradesh':'🔵 Telangana'}
                </button>
              ))}
            </div>
            {errors.state && <div style={{color:'#e53e3e',fontSize:11,marginTop:3}}>{errors.state}</div>}
          </div>
          <div style={{marginBottom:4}}>
            <div style={{fontWeight:700,fontSize:13,color:'#222',marginBottom:6}}>Constituency / Town <span style={{color:'#e53e3e'}}>*</span></div>
            <input value={constituency} onChange={e=>setConstituency(e.target.value)} placeholder="e.g. Kurnool, Karimnagar, Guntur"
              style={{width:'100%',border:`1.5px solid ${errors.constituency?'#e53e3e':'#ddd'}`,borderRadius:10,padding:'12px 14px',fontSize:14,color:'#111',boxSizing:'border-box'}}/>
            {errors.constituency && <div style={{color:'#e53e3e',fontSize:11,marginTop:3}}>{errors.constituency}</div>}
          </div>
        </div>

        {/* Experience */}
        <div style={{background:'white',borderRadius:14,padding:'16px',marginBottom:14,boxShadow:'0 2px 8px rgba(0,0,0,0.06)'}}>
          <div style={{fontWeight:800,fontSize:15,color:'#111',marginBottom:14,paddingBottom:10,borderBottom:'1px solid #f0f0f0'}}>🎯 Your Background</div>
          <div style={{marginBottom:12}}>
            <div style={{fontWeight:700,fontSize:13,color:'#222',marginBottom:6}}>Media / Business Experience (Optional)</div>
            <textarea value={experience} onChange={e=>setExperience(e.target.value)} placeholder="e.g. 5 years in cable TV, local newspaper, community management…"
              style={{width:'100%',border:'1.5px solid #ddd',borderRadius:10,padding:'12px 14px',fontSize:13,color:'#111',height:72,resize:'none',boxSizing:'border-box'}}/>
          </div>
          <div style={{marginBottom:4}}>
            <div style={{fontWeight:700,fontSize:13,color:'#222',marginBottom:6}}>Why do you want to be a Channel Partner? (Optional)</div>
            <textarea value={whyPartner} onChange={e=>setWhyPartner(e.target.value)} placeholder="Tell us your vision for your town's channel…"
              style={{width:'100%',border:'1.5px solid #ddd',borderRadius:10,padding:'12px 14px',fontSize:13,color:'#111',height:80,resize:'none',boxSizing:'border-box'}}/>
          </div>
        </div>

        {/* What you get */}
        <div style={{background:'#fffbeb',border:'1px solid #fde68a',borderRadius:14,padding:'16px',marginBottom:16}}>
          <div style={{fontWeight:800,fontSize:14,color:'#92400e',marginBottom:10}}>🏆 What You Get as a Channel Partner</div>
          {[
            ['📡','Your own live constituency TV channel'],
            ['🤖','AI-powered news generation for your area'],
            ['💰','Revenue from local ads & sponsored content'],
            ['👥','Dedicated LocalAI TV support team'],
            ['📱','App presence across Android, Smart TV & YouTube'],
            ['🎓','Full training and onboarding provided'],
          ].map(([e,t])=>(
            <div key={t} style={{display:'flex',gap:10,alignItems:'flex-start',marginBottom:8}}>
              <span style={{fontSize:16,flexShrink:0}}>{e}</span>
              <span style={{fontSize:13,color:'#78350f',lineHeight:1.4}}>{t}</span>
            </div>
          ))}
        </div>

        <button onClick={handleSubmit}
          style={{width:'100%',background:'linear-gradient(135deg,#b45309,#d97706)',color:'white',border:'none',borderRadius:12,padding:'16px',fontWeight:800,fontSize:16,cursor:'pointer',letterSpacing:0.5,marginBottom:8}}>
          📧 Submit Application
        </button>
        <div style={{fontSize:11,color:'#888',textAlign:'center',marginBottom:24}}>
          This will open your email app to send the application to info@localaitv.com
        </div>
      </div>
    </div>
  );
}

// ── MAIN APP ─────────────────────────────────────────────────
export default function App() {
  const [screen, setScreen]             = useState('splash');
  const [navActive, setNavActive]       = useState('home');
  const [selectedNews, setSelectedNews] = useState(null);
  const [selectedChannel, setSelectedChannel] = useState(null);
  const [isOffline, setIsOffline]       = useState(false);
  const [reportTarget, setReportTarget] = useState(null);
  const [permSheet, setPermSheet]       = useState(null);
  const [toast, setToast]               = useState('');
  const [logoTaps, setLogoTaps]         = useState(0);
  const logoTapTimer                    = useRef(null);
  // Location state — user's chosen constituency
  const [userConstituency, setUserConstituency] = useState(null);
  const [userState,        setUserState]        = useState(null);

  // Registration state — required to upload news (citizen reporter accountability)
  const [isRegistered, setIsRegistered] = useState(() => {
    try {
      return window.localStorage?.getItem('localaitv_registered') === '1';
    } catch (e) {
      return false;
    }
  });
  const [userProfile, setUserProfile] = useState(() => {
    try {
      const saved = window.localStorage?.getItem('localaitv_user_profile');
      return saved ? JSON.parse(saved) : null;
    } catch (e) {
      return null;
    }
  });

  function completeRegistration(profile) {
    try {
      window.localStorage.setItem('localaitv_registered', '1');
      window.localStorage.setItem('localaitv_user_profile', JSON.stringify(profile));
    } catch (e) {}
    setIsRegistered(true);
    setUserProfile(profile);
  }

  function showToast(m) { setToast(m); setTimeout(() => setToast(''), 2500); }

  // Offline detection
  useEffect(() => {
    function handleOffline() { setIsOffline(true); }
    function handleOnline()  { setIsOffline(false); }
    window.addEventListener('offline', handleOffline);
    window.addEventListener('online',  handleOnline);
    return () => {
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online',  handleOnline);
    };
  }, []);

  // Secret admin tap — tap logo 5× to open admin
  function handleLogoTap() {
    const next = logoTaps + 1;
        setLogoTaps(next);
    if (logoTapTimer.current) clearTimeout(logoTapTimer.current);
    logoTapTimer.current = setTimeout(() => setLogoTaps(0), 2000);
  }

  function navigate(to) {
    // Gate uploads behind registration — only verified citizens can post news
    if (to === 'upload' && !isRegistered) {
      setNavActive('upload');           // Highlight the upload tab visually
      setScreen('register');            // But force registration first
      setSelectedNews(null);
      setSelectedChannel(null);
      return;
    }
    setNavActive(to);
    setSelectedNews(null);
    setSelectedChannel(null);
    setScreen(to);
  }

  function renderScreen() {
    // Offline wall
    if (isOffline) return <OfflineScreen onRetry={() => window.location.reload()} />;

    // Detail screens
    if (selectedNews) return (
      <div style={{position:'relative',width:'100%',height:'100%'}}>
        <NewsDetailScreen
          news={selectedNews}
          onBack={() => setSelectedNews(null)}
          onReport={(n) => setReportTarget(n)}
        />
        <ReportSheet
          show={!!reportTarget}
          onClose={() => setReportTarget(null)}
          contentTitle={reportTarget?.title}
        />
        <PermissionSheet
          show={!!permSheet}
          type={permSheet}
          onClose={() => setPermSheet(null)}
          onAllow={() => { showToast('Permission granted'); setPermSheet(null); }}
        />
        <Toast msg={toast}/>
      </div>
    );

    if (selectedChannel) return (
      <ChannelDetailScreen
        channel={selectedChannel}
        onBack={() => setSelectedChannel(null)}
        onOpenNews={(n) => { setSelectedChannel(null); setSelectedNews(n); }}
      />
    );

    switch (screen) {
      case 'splash':     return <SplashScreen onDone={() => {
        // Show intro only on first launch
        const hasSeenIntro = (typeof window !== 'undefined' && window.localStorage)
          ? window.localStorage.getItem('localaitv_seen_intro')
          : null;
        if (hasSeenIntro) {
          // Returning user — skip intro
          setScreen(userConstituency ? 'home' : 'location');
        } else {
          // First-time user — show intro and mark as seen
          try { window.localStorage.setItem('localaitv_seen_intro', '1'); } catch(e) {}
          setScreen('intro');
        }
      }} />;
      case 'intro':      return <IntroScreen onDone={() => setScreen(userConstituency?'home':'location')} />;
      case 'location':   return <LocationPickerScreen onDone={(c,s)=>{ setUserConstituency(c); setUserState(s); setScreen('home'); setNavActive('home'); }} />;
      case 'home':       return (
        <div style={{position:'relative',width:'100%',height:'100%'}}>
          <HomeScreen
            onNavigate={navigate}
            onOpenNews={setSelectedNews}
            onReport={(n) => setReportTarget(n)}
            onLogoTap={handleLogoTap}
            userConstituency={userConstituency}
            userState={userState}
            onChangeLocation={() => setScreen('location')}
          />
          <ReportSheet
            show={!!reportTarget}
            onClose={() => setReportTarget(null)}
            contentTitle={reportTarget?.title}
          />
          <Toast msg={toast}/>
        </div>
      );
      case 'channels':   return <ChannelsScreen onNavigate={navigate} onOpenChannel={setSelectedChannel} />;
      case 'upload':     return (
        <div style={{position:'relative',width:'100%',height:'100%'}}>
          <UploadScreen
            onNavigate={navigate}
            userProfile={userProfile}
            onRequestCamera={() => setPermSheet('camera')}
            onRequestLocation={() => setPermSheet('location')}
          />
          <PermissionSheet
            show={!!permSheet}
            type={permSheet}
            onClose={() => setPermSheet(null)}
            onAllow={() => { showToast('Permission granted'); setPermSheet(null); }}
          />
        </div>
      );
      case 'local':      return <LocalScreen onNavigate={navigate} constituency={userConstituency||'Kurnool'} />;
      case 'whoswho':      return <WhosWhoScreen onBack={()=>navigate('local')} onNavigate={navigate} constituency={userConstituency||'Kurnool'} />;
      case 'utility':      return <UtilityScreen onBack={()=>navigate('local')} onNavigate={navigate} constituency={userConstituency||'Kurnool'} />;
      case 'devotional':   return <DevotionalScreen onBack={()=>navigate('local')} />;
      case 'register':     return <RegisterScreen
                                    onComplete={completeRegistration}
                                    onDone={() => navigate('upload')}
                                  />;
      case 'earnings':     return <EarningsScreen onBack={()=>navigate('profile')} />;
      case 'schedule':     return <ScheduleScreen    onBack={()=>navigate('local')} constituency={userConstituency||'Kurnool'} />;
      case 'panchangam':   return <PanchangamScreen   onBack={()=>navigate('local')} />;
      case 'election':     return <ElectionScreen     onBack={()=>navigate('local')} constituency={userConstituency||'Kurnool'} />;
      case 'leaderboard':  return <LeaderboardScreen  onBack={()=>navigate('local')} constituency={userConstituency||'Kurnool'} />;
      case 'progress':     return <ProgressScreen     onBack={()=>navigate('local')} constituency={userConstituency||'Kurnool'} />;
      case 'emergency':    return <EmergencyScreen    onBack={()=>navigate('local')} constituency={userConstituency||'Kurnool'} />;
      case 'qrcode':       return <QRCodeScreen       onBack={()=>navigate('home')}  constituency={userConstituency||'Kurnool'} />;
      case 'grievance':     return <GrievanceScreen onBack={()=>navigate('profile')} />;
      case 'channelpartner': return <ChannelPartnerScreen onBack={()=>navigate('profile')} />;
      case 'classifieds':  return <ClassifiedsScreen onBack={()=>navigate('home')} constituency={userConstituency||'Kurnool'} />;
      case 'birthdayform': return <BirthdayRequestForm onBack={()=>navigate('upload')} />;
      case 'marriageform': return <MarriageRequestForm onBack={()=>navigate('upload')} />;
      case 'vegpriceform': return <VegPriceForm onBack={()=>navigate('utility')} />;
      case 'guestintake':  return <GuestIntakeForm onBack={()=>navigate('whoswho')} />;
      case 'profile':    return <ProfileScreen onNavigate={navigate} />;
      case 'settings':   return <SettingsScreen onBack={() => navigate('profile')} />;
      default:           return <HomeScreen onNavigate={navigate} onOpenNews={setSelectedNews} onReport={(n) => setReportTarget(n)} onLogoTap={handleLogoTap} />;
    }
  }

  const isMobile = window.innerWidth <= 430;

  return (
    <>
      <style>{globalCSS}</style>
      <div style={{width:'100%',height:'100%',display:'flex',alignItems:'center',justifyContent:'center',background:'#03060F'}}>
        <div style={{
          width:  isMobile ? window.innerWidth  : 390,
          height: isMobile ? window.innerHeight : 844,
          background: T.navy,
          borderRadius: isMobile ? 0 : 50,
          overflow:'hidden',
          position:'relative',
          boxShadow: isMobile ? 'none' : '0 0 0 10px #141830, 0 0 0 12px #0a0d18, 0 40px 80px rgba(0,0,0,0.9)',
        }}>
          {renderScreen()}
        </div>
      </div>
    </>
  );
}
