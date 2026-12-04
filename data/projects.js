const text = (en, si) => ({ en, si });

export const projects = [
  {
    id: "ai-vision-4d",
    number: "01",
    visual: "4D",
    visualClass: "vision",
    name: text("AI VISION 4D", "AI VISION 4D"),
    status: text("EXPERIMENTAL PROTOTYPE", "පර්යේෂණාත්මක මූලාකෘතිය"),
    statusDetail: text("ONGOING DEVELOPMENT", "අඛණ්ඩ සංවර්ධනය"),
    category: text("COMPUTER VISION / INTERACTIVE 3D", "පරිගණක දෘෂ්ටිය / අන්තර්ක්‍රියාකාරී 3D"),
    summary: text(
      "An experimental exploration of hand tracking, gesture recognition, and interactive spatial experiences.",
      "අත් චලන හඳුනාගැනීම, සංඥා හඳුනාගැනීම සහ අන්තර්ක්‍රියාකාරී ත්‍රිමාණ අත්දැකීම් ගවේෂණය කරන පර්යේෂණයකි."
    ),
    problem: text(
      "Explore ways to make digital objects respond to natural hand movements rather than relying only on a mouse or keyboard.",
      "මවුසය හෝ යතුරුපුවරුව පමණක් භාවිතා නොකර, ස්වාභාවික අත් චලනවලට ඩිජිටල් වස්තු ප්‍රතිචාර දක්වන ආකාර ගවේෂණය කිරීම."
    ),
    concept: text(
      "A browser-based spatial interaction prototype connecting camera input, hand landmarks, gesture recognition, and interactive 3D objects.",
      "කැමරා ආදානය, අත් සලකුණු, සංඥා හඳුනාගැනීම සහ අන්තර්ක්‍රියාකාරී 3D වස්තු සම්බන්ධ කරන බ්‍රවුසරය තුළ ක්‍රියාත්මක විය හැකි අවකාශීය අන්තර්ක්‍රියා මූලාකෘතියක්."
    ),
    stackLabel: text("Potential tools · not yet verified", "යෝජිත තාක්ෂණ · තවම තහවුරු කර නැත"),
    stack: ["JavaScript", "MediaPipe or alternative", "Three.js / WebGL", "Browser webcam APIs"],
    challenges: text(
      "Evaluate tracking reliability, permission handling, responsive feedback, and rendering performance before treating any capability as complete.",
      "හැකියාවක් සම්පූර්ණ යැයි සැලකීමට පෙර චලන හඳුනාගැනීමේ විශ්වසනීයත්වය, අවසර කළමනාකරණය, ප්‍රතිචාරාත්මක ප්‍රතිචාර සහ රූපකරණ කාර්යසාධනය පරීක්ෂා කිරීම."
    ),
    learnings: text(
      "Learning goals: connect real-time input to interactive graphics, design clear gesture feedback, and handle camera permissions responsibly.",
      "ඉගෙනුම් අරමුණු: තත්‍ය කාලීන ආදානය අන්තර්ක්‍රියාකාරී ග්‍රැෆික් සමඟ සම්බන්ධ කිරීම, සංඥා සඳහා පැහැදිලි ප්‍රතිචාර නිර්මාණය කිරීම සහ කැමරා අවසර වගකීමෙන් කළමනාකරණය කිරීම."
    ),
    links: []
  },
  {
    id: "thursday-cricket",
    number: "02",
    visual: "THU",
    visualClass: "cricket",
    name: text("THURSDAY CRICKET", "THURSDAY CRICKET"),
    status: text("IN DEVELOPMENT", "සංවර්ධනය වෙමින්"),
    category: text("WEB APPLICATION / LIVE SCORING", "වෙබ් යෙදුම / සජීවී ලකුණු"),
    summary: text(
      "A friendly-match scoring app concept focused on making match progress easy to follow and update.",
      "හිතවත් ක්‍රිකට් තරගයක ප්‍රගතිය පහසුවෙන් නිරීක්ෂණය කර යාවත්කාලීන කිරීමට සැලසුම් කරන ලකුණු සටහන් යෙදුම් සංකල්පයකි."
    ),
    problem: text(
      "Make friendly cricket match scoring straightforward to enter and easy for participants to follow.",
      "හිතවත් ක්‍රිකට් තරගයක ලකුණු සටහන් කිරීම පහසු කර, සහභාගිවන්නන්ට ප්‍රගතිය පැහැදිලිව පෙන්වීම."
    ),
    concept: text(
      "A responsive scoring experience for match progress, player information, and live score updates.",
      "තරග ප්‍රගතිය, ක්‍රීඩක තොරතුරු සහ සජීවී ලකුණු යාවත්කාලීන සඳහා ප්‍රතිචාරාත්මක අත්දැකීමක්."
    ),
    stackLabel: text("Technology direction · implementation may change", "තාක්ෂණික දිශාව · ක්‍රියාත්මක කිරීම වෙනස් විය හැක"),
    stack: ["HTML / CSS / JavaScript", "Firebase Authentication", "Cloud Firestore", "GitHub Pages"],
    challenges: text(
      "Keep score entry quick and reliable, plan data access carefully, and protect account and player information.",
      "ලකුණු ඇතුළත් කිරීම ඉක්මන් හා විශ්වසනීයව තබාගැනීම, දත්ත ප්‍රවේශය සැලසුම් කිරීම සහ ගිණුම්/ක්‍රීඩක තොරතුරු ආරක්ෂා කිරීම."
    ),
    learnings: text(
      "Learning goals: application structure, authentication flows, real-time data, access rules, and interfaces for live score entry.",
      "ඉගෙනුම් අරමුණු: යෙදුම් ව්‍යුහය, සත්‍යාපන ක්‍රියාවලි, තත්‍ය කාලීන දත්ත, ප්‍රවේශ නීති සහ සජීවී ලකුණු ඇතුළත් කිරීමේ අතුරුමුහුණත්."
    ),
    links: []
  },
  {
    id: "aironix",
    number: "03",
    visual: "AX",
    visualClass: "aironix",
    name: text("AIRONIX", "AIRONIX"),
    status: text("CONCEPT & DEVELOPMENT", "සංකල්පය සහ සංවර්ධනය"),
    category: text("TECHNOLOGY / LEARNING PLATFORM", "තාක්ෂණය / ඉගෙනුම් වේදිකාව"),
    summary: text(
      "A technology platform concept connecting science, mathematics, coding, and interactive learning.",
      "විද්‍යාව, ගණිතය, කේතකරණය සහ අන්තර්ක්‍රියාකාරී ඉගෙනීම එකට ගෙන එන තාක්ෂණික වේදිකා සංකල්පයකි."
    ),
    problem: text(
      "Bring related technical and scientific learning topics together in a structured, engaging digital space.",
      "සම්බන්ධිත තාක්ෂණික හා විද්‍යාත්මක ඉගෙනුම් මාතෘකා ව්‍යුහගත, ආකර්ෂණීය ඩිජිටල් අවකාශයකට ගෙන ඒම."
    ),
    concept: text(
      "A digital learning platform concept for technology, mathematics, science, coding, innovation, and interactive resources.",
      "තාක්ෂණය, ගණිතය, විද්‍යාව, කේතකරණය, නවෝත්පාදනය සහ අන්තර්ක්‍රියාකාරී සම්පත් සඳහා ඩිජිටල් ඉගෙනුම් වේදිකා සංකල්පයක්."
    ),
    stackLabel: text("Not selected yet", "තවම තෝරාගෙන නැත"),
    stack: [],
    challenges: text(
      "Define a focused first release, choose an appropriate technical foundation, and keep the learning experience clear as the concept develops.",
      "සීමිත පළමු නිකුතුවක් නිර්වචනය කිරීම, සුදුසු තාක්ෂණික පදනමක් තෝරාගැනීම සහ සංකල්පය වර්ධනය වන අතර ඉගෙනුම් අත්දැකීම පැහැදිලිව තබාගැනීම."
    ),
    learnings: text(
      "Learning goals: information architecture, approachable technical content, search and discovery, and responsive digital experiences.",
      "ඉගෙනුම් අරමුණු: තොරතුරු ව්‍යුහගත කිරීම, පහසුවෙන් තේරුම්ගත හැකි තාක්ෂණික අන්තර්ගතය, සෙවීම සහ සොයාගැනීම, සහ ප්‍රතිචාරාත්මක ඩිජිටල් අත්දැකීම්."
    ),
    links: []
  }
];
