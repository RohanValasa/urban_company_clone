// What customers say when they need each service, in six ways of writing:
// en English · te Telugu script · tl Telugu in English letters
// hi Hindi (Devanagari) · hl Hindi/Urdu in English letters · ur Urdu script
//
// For each service: `who` (the worker), `things` and `problems` that the
// generator combines ("bathroom tap" + "is leaking"), and `say` for whole
// requests. A problem starting with "!e" is an electrical hazard and "!w" a
// water emergency; the marker is stripped and becomes the hazard label.
//
// These were written for training only. The evaluation sets in
// scripts/eval/ are kept apart and near-copies are removed (see generate.js).

const BROKEN = {
  en: ["is not working", "stopped working", "is broken", "is making noise", "won't turn on", "has a problem", "got damaged", "needs repair"],
  te: ["పని చేయడం లేదు", "పాడైంది", "ఆన్ అవ్వడం లేదు", "శబ్దం చేస్తోంది", "రిపేర్ చేయాలి", "చెడిపోయింది"],
  tl: ["pani cheyyatledu", "padaindi", "on avvatledu", "sound chestundi", "repair cheyali", "work avvatledu", "kharab ayyindi", "chedipoyindi"],
  hi: ["काम नहीं कर रहा", "खराब हो गया", "चालू नहीं हो रहा", "आवाज़ कर रहा है", "ठीक करवाना है", "बंद पड़ा है"],
  hl: ["kaam nahi kar raha", "kharab ho gaya", "chalu nahi ho raha", "awaaz kar raha hai", "theek karwana hai", "band pada hai", "on nahi ho raha"],
  ur: ["کام نہیں کر رہا", "خراب ہو گیا", "چالو نہیں ہو رہا", "آواز کر رہا ہے", "ٹھیک کروانا ہے", "بند پڑا ہے"],
};

const DIRTY = {
  en: ["is very dirty", "needs deep cleaning", "needs cleaning", "has stains", "is dusty", "smells bad", "hasn't been cleaned in months"],
  te: ["బాగా మురికిగా ఉంది", "శుభ్రం చేయాలి", "క్లీనింగ్ కావాలి", "మరకలు ఉన్నాయి", "దుమ్ము పట్టింది", "వాసన వస్తోంది"],
  tl: ["chala dirty ga undi", "clean cheyali", "cleaning kavali", "marakalu unnayi", "dummu pattindi", "vasana vastundi", "shubhram cheyali"],
  hi: ["बहुत गंदा है", "साफ़ करवाना है", "की सफाई चाहिए", "में दाग हैं", "पर धूल जमी है", "से बदबू आ रही है"],
  hl: ["bahut ganda hai", "saaf karwana hai", "ki safai chahiye", "me daag hain", "pe dhool jami hai", "se badbu aa rahi hai", "ki deep cleaning karni hai"],
  ur: ["بہت گندا ہے", "صاف کروانا ہے", "کی صفائی چاہیے", "میں داغ ہیں", "پر دھول جمی ہے", "سے بدبو آ رہی ہے"],
};

const appliance = (who, things, problems, say = {}) => ({ who, things, problems, generic: BROKEN, say });

module.exports = {
  ac: appliance(
    { en: ["AC technician", "AC mechanic", "AC repair person"], te: ["ఏసీ మెకానిక్"], tl: ["AC mechanic", "ac technician"], hi: ["एसी मैकेनिक"], hl: ["AC mechanic", "ac wala"], ur: ["اے سی مکینک"] },
    { en: ["AC", "air conditioner", "split AC", "window AC", "aircon", "AC unit"], te: ["ఏసీ", "ఎయిర్ కండిషనర్", "స్ప్లిట్ ఏసీ"], tl: ["AC", "ac", "split ac", "window ac"], hi: ["एसी", "एयर कंडीशनर", "स्प्लिट एसी"], hl: ["AC", "ac", "split ac", "window ac"], ur: ["اے سی", "ایئر کنڈیشنر"] },
    {
      en: ["is not cooling", "is blowing hot air", "is leaking water", "is dripping inside", "needs a gas refill", "needs servicing", "smells musty", "is icing up"],
      te: ["చల్లగా అవ్వడం లేదు", "వేడి గాలి వస్తోంది", "నీళ్ళు కారుతున్నాయి", "గ్యాస్ నింపాలి", "సర్వీసింగ్ కావాలి", "కూలింగ్ రావడం లేదు"],
      tl: ["cooling ivvatledu", "challaga avvatledu", "vedi gaali vastundi", "neellu kaarutunnayi", "gas fill cheyali", "service cheyinchali", "cooling ledu"],
      hi: ["ठंडा नहीं कर रहा", "गरम हवा दे रहा है", "पानी टपक रहा है", "गैस भरवानी है", "सर्विस करवानी है", "कूलिंग नहीं हो रही"],
      hl: ["thanda nahi kar raha", "garam hawa de raha hai", "paani tapak raha hai", "gas bharwani hai", "service karwani hai", "cooling nahi ho rahi"],
      ur: ["ٹھنڈا نہیں کر رہا", "گرم ہوا دے رہا ہے", "پانی ٹپک رہا ہے", "گیس بھروانی ہے", "سروس کروانی ہے"],
    },
    {
      en: ["install a new AC in the bedroom", "uninstall my AC before shifting", "AC service before summer", "room stays hot even with the AC on full", "AC remote works but the compressor doesn't start"],
      te: ["కొత్త ఏసీ బిగించాలి", "వేసవి ముందు ఏసీ సర్వీస్ చేయించాలి"],
      tl: ["kotha AC install cheyali", "summer mundu AC service cheyinchali", "AC on chesina room vedi gaane undi"],
      hi: ["नया एसी लगवाना है", "गर्मी से पहले एसी की सर्विस"],
      hl: ["naya AC lagwana hai", "shifting ke liye AC uninstall karna hai", "AC chalu hai par kamra garam hi hai"],
      ur: ["نیا اے سی لگوانا ہے", "گرمی سے پہلے اے سی کی سروس"],
    }
  ),

  "washing-machine": appliance(
    { en: ["washing machine mechanic", "washing machine repair"], te: ["వాషింగ్ మెషిన్ మెకానిక్"], tl: ["washing machine mechanic"], hi: ["वॉशिंग मशीन मैकेनिक"], hl: ["washing machine mechanic"], ur: ["واشنگ مشین مکینک"] },
    { en: ["washing machine", "washer", "front load machine", "top load washing machine"], te: ["వాషింగ్ మెషిన్"], tl: ["washing machine", "washing mechine"], hi: ["वॉशिंग मशीन", "वाशिंग मशीन"], hl: ["washing machine", "washing mashine"], ur: ["واشنگ مشین"] },
    {
      en: ["is not spinning", "is not draining water", "is leaking from the bottom", "is shaking a lot", "door won't open", "shows an error code", "is not filling water"],
      te: ["తిరగడం లేదు", "నీళ్ళు బయటకు పోవడం లేదు", "కింద నుండి లీక్ అవుతోంది", "బాగా వణుకుతోంది", "డోర్ తెరుచుకోవడం లేదు"],
      tl: ["spin avvatledu", "neellu bayataki povatledu", "kinda nunchi leak avutundi", "chala shake avutundi", "door open avvatledu", "error chupistundi", "drum tiragatledu"],
      hi: ["घूम नहीं रही", "पानी नहीं निकाल रही", "नीचे से पानी लीक हो रहा है", "बहुत हिल रही है", "दरवाज़ा नहीं खुल रहा", "एरर दिखा रही है"],
      hl: ["ghoom nahi rahi", "paani nahi nikal raha", "neeche se leak ho raha hai", "bahut hil rahi hai", "door nahi khul raha", "error dikha rahi hai", "spin nahi ho rahi"],
      ur: ["گھوم نہیں رہی", "پانی نہیں نکل رہا", "نیچے سے پانی لیک ہو رہا ہے", "بہت ہل رہی ہے"],
    }
  ),

  refrigerator: appliance(
    { en: ["fridge mechanic", "refrigerator repair"], te: ["ఫ్రిజ్ మెకానిక్"], tl: ["fridge mechanic"], hi: ["फ्रिज मैकेनिक"], hl: ["fridge mechanic", "fridge wala"], ur: ["فریج مکینک"] },
    { en: ["fridge", "refrigerator", "double door fridge", "freezer"], te: ["ఫ్రిజ్", "రిఫ్రిజిరేటర్"], tl: ["fridge", "freezer", "frige"], hi: ["फ्रिज", "फ्रीज़र", "रेफ्रिजरेटर"], hl: ["fridge", "freezer", "frij"], ur: ["فریج", "فریزر"] },
    {
      en: ["is not cooling", "is not freezing", "has too much ice", "is making a buzzing noise", "is leaking water inside", "light comes on but it isn't cold", "compressor keeps running"],
      te: ["చల్లబడటం లేదు", "ఐస్ పేరుకుపోతోంది", "గోల చేస్తోంది", "లోపల నీళ్ళు కారుతున్నాయి", "ఐస్ కావడం లేదు"],
      tl: ["challaga ledu", "cool avvatledu", "ice ekkuva ga perukuntundi", "lopala neellu kaarutunnayi", "ice raavatledu", "compressor aagatledu"],
      hi: ["ठंडा नहीं कर रहा", "बर्फ़ नहीं जम रही", "बहुत बर्फ़ जम रही है", "भनभना रहा है", "अंदर पानी आ रहा है"],
      hl: ["thanda nahi kar raha", "barf nahi jam rahi", "bahut barf jam rahi hai", "andar paani aa raha hai", "cooling band hai"],
      ur: ["ٹھنڈا نہیں کر رہا", "برف نہیں جم رہی", "بہت برف جم رہی ہے", "اندر پانی آ رہا ہے"],
    },
    { en: ["milk is going sour in the fridge", "food spoils in the refrigerator within a day"], tl: ["fridge lo milk paadavutundi"], hl: ["fridge me doodh kharab ho jata hai"] }
  ),

  television: appliance(
    { en: ["TV mechanic", "TV technician"], te: ["టీవీ మెకానిక్"], tl: ["TV mechanic"], hi: ["टीवी मैकेनिक"], hl: ["TV mechanic"], ur: ["ٹی وی مکینک"] },
    { en: ["TV", "television", "LED TV", "smart TV"], te: ["టీవీ"], tl: ["TV", "tv", "led tv"], hi: ["टीवी", "एलईडी टीवी"], hl: ["TV", "tv", "led tv"], ur: ["ٹی وی"] },
    {
      en: ["has no picture", "screen is black", "has lines on the screen", "has sound but no display", "needs wall mounting", "remote is not responding"],
      te: ["బొమ్మ రావడం లేదు", "స్క్రీన్ నల్లగా ఉంది", "స్క్రీన్ మీద గీతలు వస్తున్నాయి"],
      tl: ["picture raavatledu", "screen black ga undi", "screen meeda lines vastunnayi", "sound vastundi kani display ledu", "wall ki fix cheyali"],
      hi: ["तस्वीर नहीं आ रही", "स्क्रीन काली है", "स्क्रीन पर लाइनें आ रही हैं", "दीवार पर लगवाना है"],
      hl: ["picture nahi aa rahi", "screen kaali hai", "screen pe lines aa rahi hain", "awaaz aati hai par display nahi", "deewar pe lagwana hai"],
      ur: ["تصویر نہیں آ رہی", "اسکرین کالی ہے", "اسکرین پر لائنیں آ رہی ہیں"],
    }
  ),

  chimney: appliance(
    { en: ["chimney technician"], te: ["చిమ్నీ టెక్నీషియన్"], tl: ["chimney technician"], hi: ["चिमनी मैकेनिक"], hl: ["chimney mechanic"], ur: ["چمنی مکینک"] },
    { en: ["kitchen chimney", "chimney", "exhaust hood"], te: ["చిమ్నీ", "కిచెన్ చిమ్నీ"], tl: ["chimney", "kitchen chimney"], hi: ["चिमनी", "किचन चिमनी"], hl: ["chimney", "kitchen chimney"], ur: ["چمنی"] },
    {
      en: ["is not sucking smoke", "is very oily", "filter is full of grease", "motor is noisy", "needs servicing"],
      te: ["పొగ లాగడం లేదు", "నూనె పట్టేసింది", "ఫిల్టర్ జిడ్డుగా ఉంది"],
      tl: ["smoke lagatledu", "chala oily ga undi", "filter jiddu ga undi", "motor sound chestundi"],
      hi: ["धुआँ नहीं खींच रही", "बहुत चिकनी हो गई है", "फ़िल्टर में तेल जम गया है"],
      hl: ["dhuan nahi kheench rahi", "bahut chikni ho gayi hai", "filter me tel jam gaya hai", "motor awaaz kar rahi hai"],
      ur: ["دھواں نہیں کھینچ رہی", "فلٹر میں تیل جم گیا ہے"],
    }
  ),

  microwave: appliance(
    { en: ["microwave repair"], te: ["మైక్రోవేవ్ మెకానిక్"], tl: ["microwave mechanic"], hi: ["माइक्रोवेव मैकेनिक"], hl: ["microwave mechanic"], ur: ["مائیکروویو مکینک"] },
    { en: ["microwave", "oven", "microwave oven", "OTG"], te: ["మైక్రోవేవ్", "ఓవెన్"], tl: ["microwave", "oven"], hi: ["माइक्रोवेव", "ओवन"], hl: ["microwave", "oven"], ur: ["مائیکروویو", "اوون"] },
    {
      en: ["is not heating", "turntable is not rotating", "buttons are not working", "sparks inside when running"],
      te: ["వేడి చేయడం లేదు", "ప్లేట్ తిరగడం లేదు"],
      tl: ["heat cheyyatledu", "plate tiragatledu", "buttons pani cheyyatledu"],
      hi: ["गरम नहीं कर रहा", "प्लेट नहीं घूम रही", "बटन काम नहीं कर रहे"],
      hl: ["garam nahi kar raha", "plate nahi ghoom rahi", "button kaam nahi kar rahe"],
      ur: ["گرم نہیں کر رہا", "پلیٹ نہیں گھوم رہی"],
    }
  ),

  stove: appliance(
    { en: ["stove repair", "gas stove mechanic"], te: ["స్టవ్ మెకానిక్"], tl: ["stove mechanic"], hi: ["चूल्हा मैकेनिक"], hl: ["stove mechanic", "chulha repair"], ur: ["چولہا مکینک"] },
    { en: ["gas stove", "stove", "burner", "hob", "cooktop"], te: ["గ్యాస్ స్టవ్", "స్టవ్", "బర్నర్"], tl: ["gas stove", "stove", "burner"], hi: ["गैस चूल्हा", "चूल्हा", "बर्नर", "स्टोव"], hl: ["gas stove", "chulha", "burner"], ur: ["گیس کا چولہا", "چولہا", "برنر"] },
    {
      en: ["flame is low", "burner is not lighting", "auto ignition is not working", "flame is yellow", "knob is stuck"],
      te: ["మంట తక్కువగా వస్తోంది", "బర్నర్ వెలగడం లేదు", "ఆటో ఇగ్నిషన్ పని చేయడం లేదు"],
      tl: ["flame takkuva ga vastundi", "burner velagatledu", "ignition pani cheyyatledu", "knob tiragatledu"],
      hi: ["आँच कम आ रही है", "बर्नर नहीं जल रहा", "ऑटो इग्निशन काम नहीं कर रहा", "नॉब अटक गया है"],
      hl: ["flame kam aa rahi hai", "burner nahi jal raha", "ignition kaam nahi kar raha", "knob atak gaya hai"],
      ur: ["آنچ کم آ رہی ہے", "برنر نہیں جل رہا"],
    }
  ),

  laptop: appliance(
    { en: ["laptop technician", "computer repair"], te: ["ల్యాప్‌టాప్ టెక్నీషియన్"], tl: ["laptop technician", "computer repair"], hi: ["लैपटॉप मैकेनिक"], hl: ["laptop repair wala"], ur: ["لیپ ٹاپ مکینک"] },
    { en: ["laptop", "computer", "desktop PC", "notebook"], te: ["ల్యాప్‌టాప్", "కంప్యూటర్"], tl: ["laptop", "computer", "system"], hi: ["लैपटॉप", "कंप्यूटर"], hl: ["laptop", "computer"], ur: ["لیپ ٹاپ", "کمپیوٹر"] },
    {
      en: ["is very slow", "won't boot", "screen is cracked", "keyboard is not working", "is overheating", "battery drains fast", "has a virus"],
      te: ["చాలా స్లోగా ఉంది", "స్క్రీన్ పగిలింది", "కీబోర్డ్ పని చేయడం లేదు"],
      tl: ["chala slow ga undi", "boot avvatledu", "screen pagilindi", "keyboard pani cheyyatledu", "chala heat avutundi"],
      hi: ["बहुत धीमा चल रहा है", "स्क्रीन टूट गई", "कीबोर्ड काम नहीं कर रहा", "बहुत गरम हो रहा है"],
      hl: ["bahut slow hai", "screen toot gayi", "keyboard kaam nahi kar raha", "bahut garam ho raha hai", "virus aa gaya hai"],
      ur: ["بہت سست چل رہا ہے", "اسکرین ٹوٹ گئی", "کی بورڈ کام نہیں کر رہا"],
    }
  ),

  "water-purifier": appliance(
    { en: ["RO technician", "water purifier service"], te: ["ఆర్వో టెక్నీషియన్"], tl: ["RO technician"], hi: ["आरओ मैकेनिक"], hl: ["RO wala", "RO mechanic"], ur: ["آر او مکینک"] },
    { en: ["water purifier", "RO", "RO purifier", "water filter", "Aquaguard"], te: ["వాటర్ ప్యూరిఫైయర్", "ఆర్వో", "వాటర్ ఫిల్టర్"], tl: ["water purifier", "RO", "filter", "aquaguard"], hi: ["वाटर प्यूरीफायर", "आरओ", "पानी का फ़िल्टर"], hl: ["water purifier", "RO", "aquaguard"], ur: ["واٹر پیوریفائر", "آر او"] },
    {
      en: ["water tastes bad", "is not giving water", "filter needs changing", "is leaking", "water comes very slowly"],
      te: ["నీళ్ళ రుచి బాగోలేదు", "నీళ్ళు రావడం లేదు", "ఫిల్టర్ మార్చాలి"],
      tl: ["neellu taste baagaledu", "neellu raavatledu", "filter marchali", "slow ga vastunnayi"],
      hi: ["पानी का स्वाद खराब है", "पानी नहीं दे रहा", "फ़िल्टर बदलना है", "पानी धीरे आ रहा है"],
      hl: ["paani ka taste kharab hai", "paani nahi de raha", "filter badalna hai", "paani dheere aa raha hai"],
      ur: ["پانی کا ذائقہ خراب ہے", "پانی نہیں دے رہا", "فلٹر بدلنا ہے"],
    }
  ),

  geyser: appliance(
    { en: ["geyser technician", "geyser repair"], te: ["గీజర్ మెకానిక్"], tl: ["geyser mechanic"], hi: ["गीज़र मैकेनिक"], hl: ["geyser mechanic"], ur: ["گیزر مکینک"] },
    { en: ["geyser", "water heater", "boiler", "instant geyser"], te: ["గీజర్", "వాటర్ హీటర్"], tl: ["geyser", "heater", "water heater"], hi: ["गीज़र", "गीजर", "वॉटर हीटर"], hl: ["geyser", "water heater", "gizar"], ur: ["گیزر"] },
    {
      en: ["is not heating water", "gives no hot water", "keeps tripping the MCB", "is leaking from the bottom", "water comes out lukewarm"],
      te: ["నీళ్ళు వేడి చేయడం లేదు", "వేడి నీళ్ళు రావడం లేదు", "కింద నుండి లీక్ అవుతోంది"],
      tl: ["neellu vedi cheyyatledu", "vedi neellu levu", "MCB trip avutundi", "kinda leak avutundi", "goru vechani neellu matrame vastunnayi"],
      hi: ["पानी गरम नहीं कर रहा", "गरम पानी नहीं आ रहा", "एमसीबी गिरा देता है", "नीचे से टपक रहा है"],
      hl: ["paani garam nahi kar raha", "garam paani nahi aa raha", "MCB trip ho jata hai", "neeche se tapak raha hai", "paani bas gunguna aata hai"],
      ur: ["پانی گرم نہیں کر رہا", "گرم پانی نہیں آ رہا"],
    }
  ),

  electrician: {
    who: { en: ["electrician", "wireman"], te: ["ఎలక్ట్రీషియన్"], tl: ["electrician", "current pani chese vallu"], hi: ["इलेक्ट्रीशियन", "बिजली मिस्त्री"], hl: ["electrician", "bijli wala"], ur: ["الیکٹریشن", "بجلی والا"] },
    things: {
      en: ["switch", "switchboard", "socket", "plug point", "wiring", "MCB", "fuse", "light", "tube light", "ceiling fan", "fan", "fan regulator", "inverter", "doorbell", "power"],
      te: ["స్విచ్", "స్విచ్ బోర్డ్", "సాకెట్", "వైరింగ్", "ఎంసీబీ", "లైట్", "ఫ్యాన్", "ట్యూబ్ లైట్", "ఇన్వర్టర్", "కరెంట్"],
      tl: ["switch", "switch board", "socket", "wiring", "MCB", "light", "fan", "tube light", "inverter", "current", "plug point"],
      hi: ["स्विच", "स्विच बोर्ड", "सॉकेट", "वायरिंग", "एमसीबी", "लाइट", "पंखा", "ट्यूबलाइट", "इन्वर्टर", "बिजली"],
      hl: ["switch", "switch board", "socket", "wiring", "MCB", "light", "pankha", "fan", "tubelight", "inverter", "bijli"],
      ur: ["سوئچ", "سوئچ بورڈ", "ساکٹ", "وائرنگ", "لائٹ", "پنکھا", "انورٹر", "بجلی"],
    },
    problems: {
      en: ["is not working", "keeps tripping", "!eis sparking", "!egives a shock", "is loose", "won't turn on", "is humming", "needs to be installed", "!eis burnt", "!esmells like burning plastic", "is flickering"],
      te: ["పని చేయడం లేదు", "మాటిమాటికి ట్రిప్ అవుతోంది", "!eనిప్పు రవ్వలు వస్తున్నాయి", "!eషాక్ కొడుతోంది", "తిరగడం లేదు", "!eకాలిపోయింది", "మిణుకుమిణుకుమంటోంది"],
      tl: ["pani cheyyatledu", "trip avutundi", "!espark vastundi", "!eshock kodutundi", "tiragatledu", "!ekaalipoyindi", "on avvatledu", "loose ga undi", "!eburning smell vastundi", "blink avutundi"],
      hi: ["काम नहीं कर रहा", "बार बार ट्रिप हो रहा है", "!eचिंगारी निकल रही है", "!eकरंट मार रहा है", "नहीं चल रहा", "!eजल गया है", "ढीला है", "टिमटिमा रही है"],
      hl: ["kaam nahi kar raha", "baar baar trip ho raha hai", "!echingari nikal rahi hai", "!ecurrent maar raha hai", "nahi chal raha", "!ejal gaya hai", "dheela hai", "!espark kar raha hai", "jhapak rahi hai"],
      ur: ["کام نہیں کر رہا", "بار بار ٹرپ ہو رہا ہے", "!eچنگاری نکل رہی ہے", "!eکرنٹ مار رہا ہے", "نہیں چل رہا", "!eجل گیا ہے"],
    },
    say: {
      en: ["half the house has no power", "need a new light fitted in the hall", "install a ceiling fan in the bedroom", "power goes off only in our flat", "!esmoke coming out of the switchboard", "change the old wiring of the house"],
      te: ["హాల్ లో కొత్త లైట్ పెట్టాలి", "ఇంట్లో సగం కరెంట్ లేదు"],
      tl: ["hall lo kotha light pettali", "intlo sagam current ledu", "bedroom lo fan fit cheyali", "!eboard nunchi smoke vastundi"],
      hi: ["हॉल में नई लाइट लगवानी है", "आधे घर में बिजली नहीं है", "!eबोर्ड से धुआँ निकल रहा है"],
      hl: ["hall me nayi light lagwani hai", "aadhe ghar me bijli nahi hai", "bedroom me pankha lagwana hai", "!eboard se dhuan nikal raha hai"],
      ur: ["ہال میں نئی لائٹ لگوانی ہے", "آدھے گھر میں بجلی نہیں ہے"],
    },
  },

  "festive-lights": {
    say: {
      en: ["need decoration lights for a wedding at home", "put up diwali lights on the balcony", "serial lights for the house front", "lighting for a function next week", "festive lighting for the building"],
      te: ["పండగకి సీరియల్ లైట్లు పెట్టాలి", "పెళ్ళికి ఇంటికి డెకరేషన్ లైట్లు కావాలి", "దీపావళి లైట్లు పెట్టాలి"],
      tl: ["pandaga ki serial lights pettali", "pelli ki decoration lights kavali", "diwali lights balcony lo pettali", "function ki lighting cheyali"],
      hi: ["दिवाली की लाइटें लगवानी हैं", "शादी के लिए सजावट की लाइटें", "घर पर झालर लगवानी है"],
      hl: ["diwali ki lights lagwani hain", "shaadi ke liye decoration lights chahiye", "ghar pe jhalar lagwani hai", "function ke liye lighting"],
      ur: ["شادی کے لیے سجاوٹ کی لائٹیں چاہییں", "دیوالی کی لائٹیں لگوانی ہیں", "گھر پر جھالر لگوانی ہے"],
    },
  },

  plumber: {
    who: { en: ["plumber"], te: ["ప్లంబర్"], tl: ["plumber", "plumbar"], hi: ["प्लंबर"], hl: ["plumber", "nal wala"], ur: ["پلمبر"] },
    things: {
      en: ["tap", "pipe", "sink", "wash basin", "toilet flush", "drain", "water tank", "shower", "motor pump", "commode", "kitchen sink", "bathroom tap"],
      te: ["కుళాయి", "ట్యాప్", "పైపు", "సింక్", "వాష్ బేసిన్", "ఫ్లష్", "డ్రైనేజ్", "ట్యాంక్", "షవర్"],
      tl: ["tap", "kulai", "nalla", "pipe", "sink", "wash basin", "flush", "drainage", "tank", "shower", "motor"],
      hi: ["नल", "पाइप", "सिंक", "वॉश बेसिन", "फ्लश", "नाली", "टंकी", "शावर"],
      hl: ["nal", "pipe", "sink", "wash basin", "flush", "naali", "tanki", "shower", "motor"],
      ur: ["نل", "پائپ", "سنک", "واش بیسن", "فلش", "نالی", "ٹنکی"],
    },
    problems: {
      en: ["is leaking", "is dripping", "is blocked", "is clogged", "!wis overflowing", "won't stop running", "has low pressure", "is broken", "!whas burst"],
      te: ["లీక్ అవుతోంది", "కారుతోంది", "బ్లాక్ అయింది", "నీళ్ళు పోవడం లేదు", "!wపొంగిపోతోంది", "విరిగిపోయింది", "!wపగిలిపోయింది"],
      tl: ["leak avutundi", "kaarutundi", "block ayyindi", "neellu povatledu", "!woverflow avutundi", "virigipoyindi", "pressure takkuva undi", "!wpagilipoyindi"],
      hi: ["लीक हो रहा है", "टपक रहा है", "जाम हो गया है", "बंद हो गया है", "!wओवरफ्लो हो रहा है", "टूट गया है", "पानी धीरे आ रहा है", "!wफट गया है"],
      hl: ["leak ho raha hai", "tapak raha hai", "jam ho gaya hai", "block ho gaya hai", "!woverflow ho raha hai", "toot gaya hai", "pressure kam hai", "!wphat gaya hai"],
      ur: ["لیک ہو رہا ہے", "ٹپک رہا ہے", "بند ہو گیا ہے", "!wاوور فلو ہو رہا ہے", "ٹوٹ گیا ہے", "!wپھٹ گیا ہے"],
    },
    say: {
      en: ["!wwater is flooding the bathroom floor", "install a new tap in the kitchen", "no water coming in the taps upstairs", "fit a new wash basin", "water heater pipe connection needed"],
      te: ["కిచెన్ లో కొత్త ట్యాప్ పెట్టాలి", "పైన ట్యాప్స్ లో నీళ్ళు రావడం లేదు"],
      tl: ["kitchen lo kotha tap pettali", "paina taps lo neellu raavatledu", "!wbathroom antha neellu nindipoyayi"],
      hi: ["रसोई में नया नल लगवाना है", "ऊपर के नलों में पानी नहीं आ रहा"],
      hl: ["kitchen me naya nal lagwana hai", "upar ke nal me paani nahi aa raha", "!wbathroom me paani bhar gaya hai"],
      ur: ["کچن میں نیا نل لگوانا ہے", "اوپر کے نلوں میں پانی نہیں آ رہا"],
    },
  },

  "tile-grouting": {
    say: {
      en: ["tile gaps need grouting", "grout between bathroom tiles has turned black", "regrouting of kitchen tiles", "water seeps through the tile joints", "fill the gaps between floor tiles"],
      te: ["టైల్స్ మధ్య గ్యాప్స్ నింపాలి", "బాత్రూమ్ టైల్స్ జాయింట్స్ నల్లగా అయ్యాయి"],
      tl: ["tiles madhya gaps fill cheyali", "tiles joints lo grout pettali", "bathroom tiles gaps nalla ga ayyayi"],
      hi: ["टाइल्स के बीच की दरारें भरनी हैं", "टाइल्स के जोड़ काले हो गए हैं"],
      hl: ["tiles ke beech gap bharna hai", "tile joints me grouting chahiye", "tiles ke jod kaale ho gaye"],
      ur: ["ٹائلوں کے بیچ کی دراڑیں بھرنی ہیں", "ٹائلوں کے جوڑ کالے ہو گئے ہیں"],
    },
  },

  carpenter: {
    who: { en: ["carpenter"], te: ["కార్పెంటర్", "వడ్రంగి"], tl: ["carpenter", "vadrangi"], hi: ["बढ़ई", "कारपेंटर"], hl: ["carpenter", "badhai"], ur: ["بڑھئی", "کارپینٹر"] },
    things: {
      en: ["door", "wooden door", "cupboard", "wardrobe door", "drawer", "bed", "window", "door lock", "hinge", "handle", "kitchen cabinet", "table leg", "chair"],
      te: ["తలుపు", "అల్మారా తలుపు", "డ్రాయర్", "మంచం", "కిటికీ", "తాళం", "హ్యాండిల్", "కుర్చీ"],
      tl: ["door", "talupu", "almara door", "drawer", "mancham", "kitiki", "lock", "handle", "kurchi", "cupboard"],
      hi: ["दरवाज़ा", "अलमारी का दरवाज़ा", "दराज़", "पलंग", "खिड़की", "ताला", "कब्ज़ा", "हैंडल", "कुर्सी"],
      hl: ["darwaza", "almari ka darwaza", "drawer", "palang", "khidki", "tala", "kabza", "handle", "kursi"],
      ur: ["دروازہ", "الماری کا دروازہ", "دراز", "پلنگ", "کھڑکی", "تالا", "ہینڈل", "کرسی"],
    },
    problems: {
      en: ["is not closing", "is stuck", "is broken", "is loose", "is jammed", "creaks a lot", "came off", "is not locking"],
      te: ["సరిగ్గా మూసుకోవడం లేదు", "ఇరుక్కుపోయింది", "విరిగిపోయింది", "వదులుగా ఉంది", "తాళం పడటం లేదు"],
      tl: ["close avvatledu", "irukkupoyindi", "virigipoyindi", "loose ga undi", "lock padatledu", "sound chestundi", "oodipoyindi"],
      hi: ["बंद नहीं हो रहा", "अटक गया है", "टूट गया है", "ढीला हो गया है", "ताला नहीं लग रहा", "चूँ चूँ कर रहा है"],
      hl: ["band nahi ho raha", "atak gaya hai", "toot gaya hai", "dheela ho gaya hai", "lock nahi lag raha", "chu chu karta hai", "nikal gaya hai"],
      ur: ["بند نہیں ہو رہا", "اٹک گیا ہے", "ٹوٹ گیا ہے", "ڈھیلا ہو گیا ہے", "تالا نہیں لگ رہا"],
    },
    say: {
      en: ["make a new shelf in the kitchen", "repair the broken bed frame", "fix a new door stopper", "polish and repair the dining table"],
      tl: ["kitchen lo kotha shelf cheyali", "mancham frame virigindi"],
      hl: ["kitchen me nayi shelf banwani hai", "palang ka frame toot gaya"],
    },
  },

  "furniture-assembly": {
    things: {
      en: ["new bed", "wardrobe", "study table", "shoe rack", "bookshelf", "office chair", "TV unit", "IKEA cupboard", "sofa set"],
      te: ["కొత్త మంచం", "వార్డ్‌రోబ్", "స్టడీ టేబుల్", "షూ ర్యాక్"],
      tl: ["kotha bed", "wardrobe", "study table", "shoe rack", "office chair", "TV unit"],
      hi: ["नया बेड", "वार्डरोब", "स्टडी टेबल", "शू रैक", "ऑफिस चेयर"],
      hl: ["naya bed", "wardrobe", "study table", "shoe rack", "office chair", "TV unit"],
      ur: ["نیا بیڈ", "وارڈروب", "اسٹڈی ٹیبل", "شو ریک"],
    },
    problems: {
      en: ["needs assembly", "needs to be assembled", "has to be put together", "needs to be dismantled before shifting", "came in a box, need it fitted"],
      te: ["ఫిట్టింగ్ చేయాలి", "అసెంబుల్ చేయాలి", "విప్పాలి"],
      tl: ["assemble cheyali", "fitting cheyali", "fit cheyali", "dismantle cheyali", "box lo vachindi, set cheyali"],
      hi: ["जोड़ना है", "फिट करना है", "असेंबल करना है", "खोलना है"],
      hl: ["assemble karna hai", "fit karna hai", "jodna hai", "kholna hai shifting ke liye"],
      ur: ["فٹ کرنا ہے", "جوڑنا ہے", "کھولنا ہے"],
    },
    say: {
      en: ["put together an IKEA wardrobe", "assemble the study table I ordered from Amazon", "flatpack furniture assembly", "dismantle the cot before we shift"],
      tl: ["amazon nunchi vachina table assemble cheyali"],
      hl: ["amazon se aaya table jodna hai"],
    },
  },

  "wall-panels": {
    say: {
      en: ["install wooden wall panels in the living room", "PVC wall panelling for the bedroom", "fluted panel behind the TV", "wall cladding work", "decorative wall panels for the hall"],
      te: ["గోడకి వుడెన్ ప్యానెల్స్ పెట్టాలి", "టీవీ వెనుక ప్యానెల్ కావాలి"],
      tl: ["hall lo wall panels pettali", "TV venaka panel fit cheyali", "bedroom ki PVC panels"],
      hi: ["दीवार पर वुडन पैनल लगवाने हैं", "टीवी के पीछे पैनल चाहिए"],
      hl: ["deewar pe wooden panel lagwane hain", "TV ke peeche panel chahiye", "bedroom me PVC panel"],
      ur: ["دیوار پر لکڑی کے پینل لگوانے ہیں", "ٹی وی کے پیچھے پینل چاہیے"],
    },
  },

  painting: {
    who: { en: ["painter", "waterproofing expert"], te: ["పెయింటర్"], tl: ["painter"], hi: ["पेंटर"], hl: ["painter"], ur: ["پینٹر"] },
    things: {
      en: ["wall", "walls", "ceiling", "house", "room", "exterior wall", "terrace", "bedroom wall"],
      te: ["గోడ", "గోడలు", "సీలింగ్", "ఇల్లు", "టెర్రస్"],
      tl: ["goda", "godalu", "ceiling", "illu", "terrace"],
      hi: ["दीवार", "दीवारें", "छत", "घर", "कमरा"],
      hl: ["deewar", "chhat", "ghar", "room", "terrace"],
      ur: ["دیوار", "چھت", "گھر", "کمرہ"],
    },
    problems: {
      en: ["has dampness", "has seepage", "has peeling paint", "has cracks", "needs repainting", "has fungus", "needs waterproofing", "gets wet in the rain"],
      te: ["తేమగా ఉంది", "సీపేజ్ ఉంది", "పెయింట్ పెచ్చులు ఊడుతోంది", "పగుళ్ళు వచ్చాయి", "పెయింట్ వేయించాలి", "బూజు పట్టింది"],
      tl: ["tema ga undi", "seepage undi", "paint pechulu oodutunnayi", "cracks vachayi", "paint veyinchali", "waterproofing cheyali", "booju pattindi"],
      hi: ["में सीलन है", "में नमी है", "का पेंट उखड़ रहा है", "में दरारें हैं", "पेंट करवानी है", "पर फफूंद है"],
      hl: ["me seelan hai", "me nami hai", "ka paint ukhad raha hai", "me crack hai", "paint karwana hai", "waterproofing karwani hai", "pe fungus hai"],
      ur: ["میں سیلن ہے", "میں نمی ہے", "کا پینٹ اکھڑ رہا ہے", "میں دراڑیں ہیں", "پینٹ کروانا ہے"],
    },
    say: { en: ["full house painting before Diwali", "need a colour change for my room"], tl: ["diwali mundu illu motham paint cheyinchali"], hl: ["diwali se pehle poore ghar me rang karwana hai"] },
  },

  "bathroom-cleaning": {
    things: { en: ["bathroom", "washroom", "bathroom tiles", "bathroom floor", "toilet seat"], te: ["బాత్రూమ్", "బాత్రూమ్ టైల్స్"], tl: ["bathroom", "washroom", "bathroom tiles"], hi: ["बाथरूम", "बाथरूम की टाइल्स"], hl: ["bathroom", "washroom", "bathroom tiles"], ur: ["باتھ روم", "واش روم"] },
    problems: { ...DIRTY, en: [...DIRTY.en, "has hard water stains", "has yellow marks"] },
    say: { en: ["deep clean two bathrooms", "bathroom cleaning with acid wash"], tl: ["rendu bathrooms clean cheyali"], hl: ["do bathroom saaf karwane hain"] },
  },

  "kitchen-cleaning": {
    things: { en: ["kitchen", "kitchen slab", "kitchen tiles", "kitchen cabinets"], te: ["వంటగది", "కిచెన్"], tl: ["kitchen", "vantagadi", "kitchen slab"], hi: ["रसोई", "किचन"], hl: ["kitchen", "rasoi"], ur: ["کچن", "باورچی خانہ"] },
    problems: { ...DIRTY, en: [...DIRTY.en, "is very greasy", "is oily everywhere"], tl: [...DIRTY.tl, "jiddu ga undi"], hl: [...DIRTY.hl, "bahut chikna hai"] },
  },

  "living-bedroom-cleaning": {
    things: {
      en: ["sofa", "carpet", "mattress", "curtains", "bedroom", "living room", "hall", "ceiling fans"],
      te: ["సోఫా", "కార్పెట్", "పరుపు", "బెడ్ రూమ్", "హాల్", "ఫ్యాన్లు"],
      tl: ["sofa", "carpet", "mattress", "curtains", "bedroom", "hall", "fans"],
      hi: ["सोफा", "कालीन", "गद्दा", "पर्दे", "बेडरूम", "हॉल", "पंखे"],
      hl: ["sofa", "carpet", "gadda", "parde", "bedroom", "hall", "pankhe"],
      ur: ["صوفہ", "قالین", "گدا", "پردے", "بیڈروم", "پنکھے"],
    },
    problems: { ...DIRTY, en: [...DIRTY.en, "needs shampooing", "has coffee stains"] },
  },

  "full-home-cleaning": {
    say: {
      en: ["full house deep cleaning", "clean the whole flat before we move in", "entire home cleaning for a 3BHK", "move-out cleaning of the apartment", "post construction cleaning", "complete home cleaning before Diwali"],
      te: ["మొత్తం ఇంటిని క్లీన్ చేయాలి", "కొత్త ఇంట్లోకి వెళ్ళే ముందు ఫుల్ క్లీనింగ్", "ఫ్లాట్ అంతా డీప్ క్లీనింగ్"],
      tl: ["mottham illu clean cheyali", "kotha intiki shift ayye mundu full cleaning", "3BHK full cleaning kavali", "flat antha deep clean cheyali"],
      hi: ["पूरा घर साफ़ करवाना है", "नए घर में जाने से पहले पूरी सफाई", "पूरे फ्लैट की डीप क्लीनिंग"],
      hl: ["full house cleaning chahiye", "shifting se pehle poore flat ki safai", "3BHK ki deep cleaning", "pura ghar chamkana hai"],
      ur: ["پورے گھر کی صفائی کروانی ہے", "نئے گھر سے پہلے مکمل صفائی"],
    },
  },

  "cockroach-control": {
    things: { en: ["cockroaches", "roaches", "small cockroaches"], te: ["బొద్దింకలు", "కాక్రోచ్లు"], tl: ["boddinkalu", "cockroaches", "cockroach"], hi: ["कॉकरोच", "तिलचट्टे"], hl: ["cockroach", "cockroaches", "tilchatte"], ur: ["کاکروچ", "لال بیگ"] },
    problems: {
      en: ["all over the kitchen", "come out at night", "in the cabinets", "everywhere in the house"],
      te: ["ఎక్కువగా ఉన్నాయి", "రాత్రి తిరుగుతున్నాయి", "అలమారల్లో ఉన్నాయి"],
      tl: ["chala unnayi", "raatri tirugutunnayi", "cabinets lo unnayi", "intinindaa unnayi"],
      hi: ["बहुत हो गए हैं", "रात को निकलते हैं", "अलमारियों में हैं"],
      hl: ["bahut ho gaye hain", "raat ko nikalte hain", "cabinet me hain", "poore ghar me hain"],
      ur: ["بہت ہو گئے ہیں", "رات کو نکلتے ہیں"],
    },
    say: { en: ["need cockroach treatment", "pest control for cockroaches", "gel treatment for roaches"], tl: ["cockroach pest control kavali"], hl: ["cockroach ka pest control karwana hai"], hi: ["कॉकरोच का पेस्ट कंट्रोल करवाना है"] },
  },

  "termite-control": {
    things: { en: ["termites", "white ants"], te: ["చెదలు", "చెద పురుగులు"], tl: ["chedalu", "cheda purugulu", "termites"], hi: ["दीमक"], hl: ["deemak", "dimak", "termite"], ur: ["دیمک"] },
    problems: {
      en: ["in the wooden door", "are eating the cupboard", "in the furniture", "making mud tubes on the wall"],
      te: ["పట్టాయి", "తలుపుకి పట్టాయి", "ఫర్నిచర్ కి పట్టాయి"],
      tl: ["pattayi", "door ki pattayi", "furniture lo unnayi", "goda meeda unnayi"],
      hi: ["लग गई है", "अलमारी में लगी है", "दरवाज़े में लगी है"],
      hl: ["lag gayi hai", "furniture me hai", "darwaze me lagi hai", "cupboard kha rahi hai"],
      ur: ["لگ گئی ہے", "فرنیچر میں ہے", "دروازے میں لگی ہے"],
    },
    say: { en: ["anti termite treatment for the house"], hl: ["deemak ka treatment karwana hai"], hi: ["दीमक का इलाज करवाना है"] },
  },

  "ants-bedbugs-control": {
    things: { en: ["ants", "red ants", "bed bugs", "bedbugs"], te: ["చీమలు", "నల్లులు"], tl: ["chimalu", "cheemalu", "nallulu", "bed bugs"], hi: ["चींटियाँ", "खटमल"], hl: ["cheentiyan", "cheenti", "khatmal", "bed bugs"], ur: ["چیونٹیاں", "کھٹمل"] },
    problems: {
      en: ["all over the kitchen", "in the bed", "biting at night", "in the mattress", "everywhere on the floor"],
      te: ["ఎక్కువగా ఉన్నాయి", "మంచంలో ఉన్నాయి", "కుడుతున్నాయి"],
      tl: ["ekkuva unnayi", "bed lo unnayi", "kudutunnayi", "raatri kudutunnayi"],
      hi: ["बहुत हैं", "बिस्तर में हैं", "रात को काटते हैं"],
      hl: ["bahut hain", "bistar me hain", "raat ko kaatte hain", "gadde me hain"],
      ur: ["بہت ہیں", "بستر میں ہیں", "رات کو کاٹتے ہیں"],
    },
  },

  "salon-women": {
    say: {
      en: ["facial at home", "waxing for full arms and legs", "eyebrow threading", "manicure and pedicure", "bleach and cleanup", "ladies salon at home", "upper lip threading and facial"],
      te: ["ఫేషియల్ చేయించుకోవాలి", "వాక్సింగ్ కావాలి", "ఐబ్రోస్ థ్రెడింగ్", "మానిక్యూర్ పెడిక్యూర్"],
      tl: ["facial cheyinchukovali", "waxing kavali", "threading cheyali", "pedicure manicure kavali", "ladies parlour intiki ravali"],
      hi: ["फेशियल करवाना है", "वैक्सिंग करवानी है", "आइब्रो बनवानी है", "मैनीक्योर पेडीक्योर"],
      hl: ["facial karwana hai", "waxing chahiye", "eyebrow banwani hai", "manicure pedicure karwana hai", "parlour wali ghar pe chahiye"],
      ur: ["فیشل کروانا ہے", "ویکسنگ کروانی ہے", "آئی برو بنوانی ہے"],
    },
  },

  "spa-women": {
    say: {
      en: ["body spa for women", "ladies body massage at home", "relaxing spa for me and my mother", "aromatherapy massage for women"],
      te: ["మహిళలకు బాడీ స్పా", "లేడీస్ మసాజ్ ఇంటికి"],
      tl: ["ladies body spa kavali", "amma ki body massage", "aunty ki spa"],
      hi: ["महिलाओं के लिए बॉडी स्पा", "लेडीज़ बॉडी मसाज"],
      hl: ["ladies ke liye body spa", "mummy ke liye body massage"],
      ur: ["خواتین کے لیے باڈی اسپا", "لیڈیز مساج"],
    },
  },

  "hair-studio-women": {
    say: {
      en: ["hair colour for women", "keratin treatment", "hair spa", "blow dry and styling", "ladies haircut", "global hair colour"],
      te: ["జుట్టుకి రంగు వేయించుకోవాలి", "హెయిర్ స్పా", "కెరాటిన్ ట్రీట్‌మెంట్"],
      tl: ["hair colour veyinchali", "hair spa kavali", "keratin cheyinchali", "ladies hair cut"],
      hi: ["बालों में कलर करवाना है", "हेयर स्पा", "केराटिन ट्रीटमेंट"],
      hl: ["hair colour karwana hai", "hair spa chahiye", "keratin karwana hai", "ladies haircut"],
      ur: ["بالوں میں رنگ کروانا ہے", "ہیئر اسپا"],
    },
  },

  "makeup-styling": {
    say: {
      en: ["bridal makeup", "party makeup", "saree draping", "makeup and hairstyle for a reception", "engagement makeup at home"],
      te: ["పెళ్ళికూతురు మేకప్", "చీర కట్టడానికి ఎవరైనా కావాలి", "పార్టీ మేకప్"],
      tl: ["bridal makeup kavali", "party makeup", "saree draping", "reception ki makeup"],
      hi: ["दुल्हन का मेकअप", "पार्टी मेकअप", "साड़ी पहनानी है"],
      hl: ["bridal makeup chahiye", "party makeup", "saree draping", "sangeet ke liye makeup"],
      ur: ["دلہن کا میک اپ", "پارٹی میک اپ"],
    },
  },

  "salon-men": {
    say: {
      en: ["haircut at home", "beard trim", "shave", "men's grooming at home", "hair cut for my son", "hair colour for men"],
      te: ["కటింగ్ చేయించుకోవాలి", "గడ్డం గీయాలి", "హెయిర్ కట్"],
      tl: ["hair cutting kavali", "gaddam cheyali", "shaving cheyali", "maa abbayi ki cutting"],
      hi: ["बाल कटवाने हैं", "दाढ़ी बनवानी है", "हेयरकट"],
      hl: ["haircut chahiye", "baal katwane hain", "dadhi banwani hai", "shave karwani hai"],
      ur: ["بال کٹوانے ہیں", "داڑھی بنوانی ہے"],
    },
  },

  "massage-men": {
    say: {
      en: ["body massage for men", "back pain massage", "deep tissue massage", "full body massage at home for me"],
      te: ["మసాజ్ చేయించుకోవాలి", "ఒళ్ళు నొప్పులకు మసాజ్"],
      tl: ["body massage kavali", "back pain ki massage", "ollu noppulu, massage kavali"],
      hi: ["मसाज करवानी है", "कमर दर्द के लिए मालिश"],
      hl: ["massage karwani hai", "body massage chahiye", "kamar dard ke liye malish"],
      ur: ["مالش کروانی ہے", "مساج چاہیے"],
    },
  },
};
