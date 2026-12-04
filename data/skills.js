const text = (en, si) => ({ en, si });

export const skillStages = {
  learning: text("LEARNING", "ඉගෙන ගනිමින්"),
  building: text("BUILDING", "ගොඩනගමින්"),
  exploring: text("EXPLORING", "ගවේෂණය"),
  experimenting: text("EXPERIMENTING", "අත්හදා බලමින්"),
  strong: text("STRONG FOUNDATION", "ශක්තිමත් පදනමක්"),
  practicing: text("PRACTICING", "පුහුණුවෙමින්")
};

export const skillCategories = [
  {
    id: "cybersecurity",
    number: "01",
    symbol: "⌁",
    title: text("CYBERSECURITY & RECON", "සයිබර් ආරක්ෂාව සහ විමර්ශනය"),
    description: text(
      "Exploring digital security, networks, operating systems, and defensive thinking.",
      "ඩිජිටල් ආරක්ෂාව, ජාල, මෙහෙයුම් පද්ධති සහ ආරක්ෂක චින්තනය ගවේෂණය කිරීම."
    ),
    skills: [
      { name: text("Cybersecurity fundamentals", "සයිබර් ආරක්ෂාවේ මූලික කරුණු"), stage: "learning" },
      { name: text("Ethical hacking concepts", "සදාචාරාත්මක හැකින් සංකල්ප"), stage: "learning" },
      { name: text("Linux exploration", "Linux ගවේෂණය"), stage: "exploring" },
      { name: text("Security lab practice", "ආරක්ෂක පරිසරයක පුහුණුව"), stage: "experimenting" }
    ]
  },
  {
    id: "development",
    number: "02",
    symbol: "⌘",
    title: text("DEVELOPMENT & ENGINEERING", "සංවර්ධනය සහ ඉංජිනේරුකරණය"),
    description: text(
      "Turning ideas into useful digital products through code and experimentation.",
      "කේතකරණය සහ අත්හදා බැලීම් තුළින් අදහස් ප්‍රයෝජනවත් ඩිජිටල් නිෂ්පාදන බවට පත් කිරීම."
    ),
    skills: [
      { name: text("HTML & CSS", "HTML සහ CSS"), stage: "building" },
      { name: text("JavaScript", "JavaScript"), stage: "building" },
      { name: text("Python fundamentals", "Python මූලික කරුණු"), stage: "learning" },
      { name: text("Responsive web development", "ප්‍රතිචාරාත්මක වෙබ් සංවර්ධනය"), stage: "experimenting" }
    ]
  },
  {
    id: "creative",
    number: "03",
    symbol: "◌",
    title: text("CREATIVE DESIGN & MOTION", "නිර්මාණාත්මක සැලසුම් සහ චලනය"),
    description: text(
      "Exploring interface design, typography, composition, and motion.",
      "අතුරුමුහුණත් සැලසුම්කරණය, අකුරු රටා, සංයෝජනය සහ චලන රූපකරණය ගවේෂණය කිරීම."
    ),
    skills: [
      { name: text("UI/UX design", "UI/UX සැලසුම්කරණය"), stage: "exploring" },
      { name: text("Visual hierarchy", "දෘශ්‍ය ප්‍රමුඛතා අනුපිළිවෙළ"), stage: "learning" },
      { name: text("Graphic design", "ග්‍රැෆික් සැලසුම්කරණය"), stage: "exploring" },
      { name: text("Motion graphics", "චලන ග්‍රැෆික්"), stage: "learning" }
    ]
  },
  {
    id: "analytical",
    number: "04",
    symbol: "∴",
    title: text("ANALYTICAL CORE", "විශ්ලේෂණාත්මක පදනම"),
    description: text(
      "Thinking foundations for technical learning and creative problem-solving.",
      "තාක්ෂණික ඉගෙනීම සහ නිර්මාණාත්මක ගැටලු විසඳීම සඳහා වූ චින්තන පදනම්."
    ),
    skills: [
      { name: text("Mathematics", "ගණිතය"), stage: "strong" },
      { name: text("Pattern recognition", "රටා හඳුනාගැනීම"), stage: "practicing" },
      { name: text("Problem-solving", "ගැටලු විසඳීම"), stage: "practicing" },
      { name: text("Systems thinking", "පද්ධතිමය චින්තනය"), stage: "learning" }
    ]
  }
];
