// Sinhala display layer: templates stay in English and rendered text is swapped here.
// shortcut: keyed on the English wording, so a reworded string shows in English until its key is updated.
// Official names, degree titles and requirement wording are deliberately left in English.
import { track } from "./track.js";

const si = {
  // Header, footer, sources
  "Score checker": "ලකුණු පරීක්ෂකය",
  "Degree programmes": "උපාධි පාඨමාලා",
  "Compare cutoffs": "කඩඉම් සසඳන්න",
  Sources: "මූලාශ්‍ර",
  Saved: "සුරැකි",
  "Saved programmes": "සුරැකි පාඨමාලා",
  "Loading both admission cycles…": "ප්‍රවේශ වාර දෙකම පූරණය වෙමින්…",
  "Independent guide to Sri Lankan university admissions":
    "ශ්‍රී ලංකා විශ්වවිද්‍යාල ප්‍රවේශ පිළිබඳ ස්වාධීන මාර්ගෝපදේශය",
  "Sources and entry rules": "මූලාශ්‍ර සහ ප්‍රවේශ නීති",
  Close: "වසන්න",
  "Technology degree finder": "තාක්ෂණවේදී උපාධි සොයන්න",
  "We check each historical intake separately.":
    "අපි පසුගිය එක් එක් ප්‍රවේශ වාරය වෙන වෙනම පරීක්ෂා කරමු.",
  "Confirm the admission district from your records, not the exam centre.":
    "ප්‍රවේශ දිස්ත්‍රික්කය විභාග මධ්‍යස්ථානයෙන් නොව ඔබේ වාර්තා මගින් තහවුරු කරගන්න.",
  "The Common General Test requires 30% or an applicable earlier result.":
    "සාමාන්‍ය පොදු පරීක්ෂණයට 30% ක් හෝ අදාළ පෙර ප්‍රතිඵලයක් අවශ්‍යයි.",
  "Consult §§1.2 and 1.5–1.7 for registration, attempts and evidence.":
    "ලියාපදිංචිය, විභාග වාර සහ සාක්ෂි සඳහා §§1.2 සහ 1.5–1.7 බලන්න.",
  "UGC admissions handbook": "UGC ප්‍රවේශ අත්පොත",
  "Review-only courses are absent from the Technology pathway lists.":
    "සමාලෝචනයට පමණක් ඇති පාඨමාලා තාක්ෂණවේද මාර්ග ලැයිස්තුවල නොමැත.",
  "Check directly with UGC.": "UGC වෙතින් සෘජුවම විමසන්න.",
  "Special provisions and later specialisation allocation require separate review.":
    "විශේෂ විධිවිධාන සහ පසුව සිදුවන විශේෂීකරණ වෙන්කිරීම් වෙන් වශයෙන් පරීක්ෂා කළ යුතුයි.",
  "Only saved Uni-Codes and your language choice are kept on this device.":
    "මෙම උපාංගයේ තබාගන්නේ සුරැකි Uni-Code සහ ඔබේ භාෂා තේරීම පමණි.",
  "We count anonymous visits and button use with GoatCounter, without cookies.":
    "GoatCounter මඟින් නිර්නාමික පිවිසීම් සහ බොත්තම් භාවිතය කුකීස් නොමැතිව ගණනය කරමු.",
  "Your answers are never included.":
    "ඔබේ පිළිතුරු කිසිවිටෙක ඇතුළත් නොවේ.",
  "Scores and answers stay in this tab until reset or reload.":
    "ලකුණු සහ පිළිතුරු නැවත සකසන හෝ නැවත පූරණය කරන තුරු මෙම ටැබයේ පවතී.",
  "Admission data unavailable": "ප්‍රවේශ දත්ත ලබාගත නොහැක",
  "Both releases are required. Please reload the site using the web server.":
    "නිකුතු දෙකම අවශ්‍යයි. කරුණාකර වෙබ් සේවාදායකය හරහා අඩවිය නැවත පූරණය කරන්න.",
  Retry: "නැවත උත්සාහ කරන්න",

  // Side menu and sharing
  Menu: "මෙනුව",
  "Share results": "ප්‍රතිඵල බෙදාගන්න",
  "Share your results": "ඔබේ ප්‍රතිඵල බෙදාගන්න",
  Share: "බෙදාගන්න",
  "Save image": "රූපය සුරකින්න",
  "Picture of your results": "ඔබේ ප්‍රතිඵලවල රූපය",
  "Creating your picture…": "ඔබේ රූපය සාදමින්…",
  "This picture shows your district, grades and Z-score.":
    "මෙම රූපයේ ඔබේ දිස්ත්‍රික්කය, ශ්‍රේණි සහ Z-ලකුණ පෙන්වයි.",
  "It is made on your device.": "එය සාදන්නේ ඔබේ උපාංගය තුළමයි.",
  "Sharing did not work.": "බෙදාගැනීම සාර්ථක වූයේ නැත.",
  "Save the image instead.": "ඒ වෙනුවට රූපය සුරකින්න.",
  "The picture could not be created.": "රූපය සෑදිය නොහැකි විය.",
  "Please try again.": "කරුණාකර නැවත උත්සාහ කරන්න.",
  "My university opportunities": "මගේ විශ්වවිද්‍යාල අවස්ථා",

  // Score checker
  "Z-score": "Z-ලකුණ",
  "Explore degree programmes": "උපාධි පාඨමාලා බලන්න",
  "Private to this tab": "මෙම ටැබයට පමණයි",
  "Your A/L profile": "ඔබේ A/L තොරතුරු",
  "Upload result sheet": "ප්‍රතිඵල පත්‍රය උඩුගත කරන්න",
  "Read an English screenshot or photo locally":
    "ඉංග්‍රීසි තිර රුවක් හෝ ඡායාරූපයක් ඔබේ උපාංගයේම කියවයි",
  "Check your results": "ඔබේ ප්‍රතිඵල පරීක්ෂා කරන්න",
  "Compare these readings with your original sheet.":
    "මෙම කියවීම් ඔබේ මුල් ප්‍රතිඵල පත්‍රය සමඟ සසඳන්න.",
  "Applying them replaces the current form.":
    "ඒවා යෙදූ විට දැනට ඇති පෝරමය ප්‍රතිස්ථාපනය වේ.",
  "You can edit every field before checking opportunities.":
    "අවස්ථා පරීක්ෂා කිරීමට පෙර ඕනෑම ක්ෂේත්‍රයක් වෙනස් කළ හැක.",
  Cancel: "අවලංගු කරන්න",
  "Use these results": "මෙම ප්‍රතිඵල යොදන්න",
  "Admission district": "ප්‍රවේශ දිස්ත්‍රික්කය",
  District: "දිස්ත්‍රික්කය",
  "Choose your district": "ඔබේ දිස්ත්‍රික්කය තෝරන්න",
  "Choose district": "දිස්ත්‍රික්කය තෝරන්න",
  "Technology stream": "තාක්ෂණවේද විෂය ධාරාව",
  "Third A/L subject": "තෙවන A/L විෂය",
  "Third subject": "තෙවන විෂය",
  "e.g. 1.6004": "උදා: 1.6004",
  "Use up to four decimal places, or leave blank to check subjects only.":
    "දශමස්ථාන හතරක් දක්වා යොදන්න, නැතහොත් විෂයයන් පමණක් පරීක්ෂා කිරීමට හිස්ව තබන්න.",
  "Subjects & grades": "විෂයයන් සහ ශ්‍රේණි",
  "Choose one grade per subject. Leave unknown grades pending.":
    "එක් විෂයයකට එක් ශ්‍රේණියක් තෝරන්න. නොදන්නා ශ්‍රේණි 'බලාපොරොත්තුවෙන්' ලෙස තබන්න.",
  Technology: "තාක්ෂණවේදය",
  Pending: "බලාපොරොත්තුවෙන්",
  "Common General Test (%)": "සාමාන්‍ය පොදු පරීක්ෂණය (%)",
  "Common General Test": "සාමාන්‍ය පොදු පරීක්ෂණය",
  "Earlier qualifying mark within allowed attempts?":
    "අවසර ලත් වාර තුළ පෙර සුදුසුකම් ලකුණක් තිබේද?",
  "Not sure": "විශ්වාස නැත",
  Yes: "ඔව්",
  No: "නැත",
  "O/L qualifications": "O/L සුදුසුකම්",
  "For additional degrees. Use grades held by the deadline.":
    "අමතර උපාධි සඳහා. අවසන් දිනට ඔබ සතු ශ්‍රේණි යොදන්න.",
  Back: "ආපසු",
  "Continue to grades": "ශ්‍රේණි වෙත යන්න",
  "Check My Opportunities": "මගේ අවස්ථා බලන්න",
  "Unknown answers stay open for review.": "නොදන්නා පිළිතුරු පසුව පරීක්ෂා කිරීමට තබයි.",
  "Subject matches only. Registration and practical checks still apply.":
    "විෂය ගැළපීම් පමණි. ලියාපදිංචි සහ ප්‍රායෝගික පරීක්ෂණ තවමත් අදාළ වේ.",
  "Images stay on your device. No upload required.":
    "රූප ඔබේ උපාංගයේම පවතී. අන්තර්ජාලයට උඩුගත නොවේ.",
  "Choose subject": "විෂය තෝරන්න",
  "Choose your third subject": "ඔබේ තෙවන විෂය තෝරන්න",
  "Choose your stream": "ඔබේ විෂය ධාරාව තෝරන්න",
  "Choose your stream and third subject to continue.":
    "ඉදිරියට යාමට විෂය ධාරාව සහ තෙවන විෂය තෝරන්න.",
  "Use a decimal score with up to four decimal places":
    "දශමස්ථාන හතරක් දක්වා ඇති දශම ලකුණක් යොදන්න",
  "Cancel scan": "කියවීම නවත්වන්න",
  "Loading the on-device reader…": "උපාංගයේ කියවනය පූරණය වෙමින්…",
  "No results found. Try a clearer crop or enter your details below.":
    "ප්‍රතිඵල හමු නොවීය. වඩා පැහැදිලි රූපයක් උත්සාහ කරන්න හෝ පහතින් විස්තර ඇතුළත් කරන්න.",
  "Technology grade": "තාක්ෂණවේද ශ්‍රේණිය",
  "Third grade": "තෙවන විෂයේ ශ්‍රේණිය",
  "Not detected": "හඳුනාගත නොහැක",
  "Results applied. Check your details and grades before continuing.":
    "ප්‍රතිඵල යොදන ලදී. ඉදිරියට යාමට පෙර විස්තර සහ ශ්‍රේණි පරීක්ෂා කරන්න.",
  "Scan cancelled.": "කියවීම අවලංගු කරන ලදී.",
  "Choose a PNG, JPEG or WebP image up to 12 MB.":
    "12 MB දක්වා වූ PNG, JPEG හෝ WebP රූපයක් තෝරන්න.",
  "Could not read this image. Try a clear English screenshot or enter the fields below.":
    "මෙම රූපය කියවිය නොහැකි විය. පැහැදිලි ඉංග්‍රීසි තිර රුවක් උත්සාහ කරන්න හෝ පහත ක්ෂේත්‍ර පුරවන්න.",

  // Results and catalogue
  "Your opportunities": "ඔබේ අවස්ථා",
  "District pending": "දිස්ත්‍රික්කය තෝරා නැත",
  "Edit answers": "පිළිතුරු වෙනස් කරන්න",
  "Start over": "මුල සිට අරඹන්න",
  "No programmes passed the general checks. Select Ineligible in the eligibility filter to see why.":
    "කිසිදු පාඨමාලාවක් සාමාන්‍ය පරීක්ෂා සමත් නොවීය. හේතු බැලීමට සුදුසුකම් පෙරහනෙන් 'සුදුසු නොවේ' තෝරන්න.",
  "Choose an admission district to compare cutoffs.":
    "කඩඉම් සැසඳීමට ප්‍රවේශ දිස්ත්‍රික්කයක් තෝරන්න.",
  "Enter your Z-score to see cutoff margins.":
    "කඩඉම් පරතරය බැලීමට ඔබේ Z-ලකුණ ඇතුළත් කරන්න.",
  "Subject matches": "විෂය ගැළපීම්",
  "Institutions matched": "ගැළපෙන ආයතන",
  "Met both": "දෙකම සපුරා ඇත",
  "Met latest": "නවතම කඩඉම සපුරා ඇත",
  "Further checks": "තවත් පරීක්ෂා",
  "These are subject and score comparisons.": "මේවා විෂය සහ ලකුණු සැසඳීම් පමණි.",
  "Verify your official eligibility, attempts, registration history and required documents before applying.":
    "අයදුම් කිරීමට පෙර ඔබේ නිල සුදුසුකම, විභාග වාර, ලියාපදිංචි ඉතිහාසය සහ අවශ්‍ය ලේඛන තහවුරු කරගන්න.",
  "This analysis is based on historical UGC admission cutoffs and published entry qualifications.":
    "මෙම විශ්ලේෂණය පසුගිය UGC ප්‍රවේශ කඩඉම් සහ ප්‍රකාශිත ප්‍රවේශ සුදුසුකම් මත පදනම් වේ.",
  "Meeting a previous year's cutoff does not guarantee admission.":
    "පෙර වසරක කඩඉම සපුරා තිබීම ප්‍රවේශය සහතික නොකරයි.",
  "Final selection is determined by the University Grants Commission of Sri Lanka.":
    "අවසාන තේරීම තීරණය කරනු ලබන්නේ ශ්‍රී ලංකා විශ්වවිද්‍යාල ප්‍රතිපාදන කොමිෂන් සභාවයි.",
  "How to read your results": "ප්‍රතිඵල කියවන ආකාරය",
  "We apply your answers separately to each historical intake.":
    "ඔබේ පිළිතුරු පසුගිය එක් එක් ප්‍රවේශ වාරයට වෙන වෙනම යොදනු ලැබේ.",
  "This does not establish your actual exam cycle.":
    "මෙයින් ඔබේ සැබෑ විභාග වාරය තීරණය නොවේ.",
  "Historical status compares numbers only.":
    "පසුගිය තත්ත්වය සංසන්දනය කරන්නේ සංඛ්‍යා පමණි.",
  "A higher score cannot replace a missing qualification.":
    "ඉහළ ලකුණකින් අඩු සුදුසුකමක් පිරිමැසිය නොහැක.",
  "Open a degree for its full checklist.":
    "සම්පූර්ණ පිරික්සුම් ලැයිස්තුව සඳහා උපාධියක් විවෘත කරන්න.",
  "NQC means “No Qualified Candidates”.":
    "NQC යනු “සුදුසුකම් ලත් අපේක්ෂකයින් නොමැත” යන්නයි.",
  "No numerical cutoff was published.": "සංඛ්‍යාත්මක කඩඉමක් ප්‍රකාශයට පත් කර නැත.",
  "Places may have been filled or no candidate may have qualified.":
    "ස්ථාන පිරී තිබිය හැක, නැතහොත් කිසිවෙකු සුදුසුකම් නොලැබූවා විය හැක.",
  "It never counts as zero.": "එය කිසිවිටෙක ශුන්‍යය ලෙස නොසැලකේ.",
  "Explore courses by institution, subject or specialisation.":
    "ආයතනය, විෂය හෝ විශේෂීකරණය අනුව පාඨමාලා බලන්න.",
  "No Z-score needed.": "Z-ලකුණක් අවශ්‍ය නැත.",
  Search: "සොයන්න",
  "Degree, university or code": "උපාධිය, විශ්වවිද්‍යාලය හෝ කේතය",
  Programme: "පාඨමාලාව",
  University: "විශ්වවිද්‍යාලය",
  Eligibility: "සුදුසුකම්",
  "Cutoff status": "කඩඉම් තත්ත්වය",
  "Sort by": "අනුපිළිවෙල",
  "All programmes": "සියලු පාඨමාලා",
  "Technology only": "තාක්ෂණවේද පමණි",
  "Other degrees": "වෙනත් උපාධි",
  "All universities": "සියලු විශ්වවිද්‍යාල",
  "All except ineligible": "සුදුසු නොවන ඒවා හැර සියල්ල",
  "Include ineligible": "සුදුසු නොවන ඒවාත් සමඟ",
  "All histories": "සියලු තත්ත්ව",
  "Technology first": "තාක්ෂණවේද මුලින්",
  "Highest latest margin": "වැඩිම නවතම පරතරය",
  "Lowest latest margin": "අඩුම නවතම පරතරය",
  "Latest cutoff ↑": "නවතම කඩඉම ↑",
  "Latest cutoff ↓": "නවතම කඩඉම ↓",
  "University A–Z": "විශ්වවිද්‍යාලය A–Z",
  "Degree A–Z": "උපාධිය A–Z",
  "Clear filters": "පෙරහන් ඉවත් කරන්න",
  "No programmes to show": "පෙන්වීමට පාඨමාලා නැත",
  "Try another filter or explore the full catalogue.":
    "වෙනත් පෙරහනක් උත්සාහ කරන්න, නැතහොත් සම්පූර්ණ ලැයිස්තුව බලන්න.",
  "Explore degrees": "උපාධි බලන්න",
  "Your shortlist is empty": "ඔබේ කෙටි ලැයිස්තුව හිස්ය",
  "Use the bookmark on any programme to save it on this device.":
    "පාඨමාලාවක් මෙම උපාංගයේ සුරැකීමට එහි පිටුසලකුණ ඔබන්න.",
  "Browse programmes": "පාඨමාලා බලන්න",
  "Ineligible programmes": "සුදුසු නොවන පාඨමාලා",
  "Earlier intake only": "පෙර ප්‍රවේශ වාරයේ පමණි",
  "Additional qualifications required": "අමතර සුදුසුකම් අවශ්‍යයි",

  // States and categories
  Eligible: "සුදුසුයි",
  "Subject match": "විෂය ගැළපේ",
  Ineligible: "සුදුසු නොවේ",
  "Additional information required": "අමතර තොරතුරු අවශ්‍යයි",
  "Aptitude test required": "අභියෝග්‍යතා පරීක්ෂණයක් අවශ්‍යයි",
  "Official confirmation required": "නිල තහවුරු කිරීමක් අවශ්‍යයි",
  "Not offered": "පිරිනමා නැත",
  "Met both historical cutoffs": "පසුගිය කඩඉම් දෙකම සපුරා ඇත",
  "Met latest cutoff only": "නවතම කඩඉම පමණක් සපුරා ඇත",
  "Met previous cutoff only": "පෙර කඩඉම පමණක් සපුරා ඇත",
  "Above my score": "මගේ ලකුණට වඩා ඉහළයි",
  "Limited historical data": "පසුගිය දත්ත සීමිතයි",
  "No numerical cutoff": "සංඛ්‍යාත්මක කඩඉමක් නැත",
  "Score not entered": "ලකුණ ඇතුළත් කර නැත",
  "District not selected": "දිස්ත්‍රික්කය තෝරා නැත",

  // Cards and degree page
  Remove: "ඉවත් කරන්න",
  Save: "සුරකින්න",
  Met: "සපුරා ඇත",
  met: "සපුරා ඇත",
  "Not met": "සපුරා නැත",
  "not met": "සපුරා නැත",
  "Check needed": "පරීක්ෂා කළ යුතුයි",
  "check needed": "පරීක්ෂා කළ යුතුයි",
  "Below cutoff": "කඩඉමට පහළයි",
  "No score": "ලකුණක් නැත",
  "Select district": "දිස්ත්‍රික්කය තෝරන්න",
  "Not entered": "ඇතුළත් කර නැත",
  "Unavailable for this year": "මෙම වසර සඳහා නොමැත",
  "Confirm O/L certificates and general entry rules.":
    "O/L සහතික සහ සාමාන්‍ය ප්‍රවේශ නීති තහවුරු කරගන්න.",
  "Check general entry rules before applying.":
    "අයදුම් කිරීමට පෙර සාමාන්‍ය ප්‍රවේශ නීති පරීක්ෂා කරන්න.",
  "Not named on the Technology pathway list. Confirm with UGC.":
    "තාක්ෂණවේද මාර්ග ලැයිස්තුවේ සඳහන් නොවේ. UGC වෙතින් තහවුරු කරගන්න.",
  "All supplied checks passed": "ලබාදුන් සියලු පරීක්ෂා සමත්",
  Intake: "ප්‍රවේශ වාරය",
  Cutoff: "කඩඉම",
  "Your margin": "ඔබේ පරතරය",
  Change: "වෙනස",
  "Your Z-score": "ඔබේ Z-ලකුණ",
  "Entry requirements": "ප්‍රවේශ අවශ්‍යතා",
  "Practical required": "ප්‍රායෝගික පරීක්ෂණයක් අවශ්‍යයි",
  "Confirm this route with UGC": "මෙම මාර්ගය UGC වෙතින් තහවුරු කරගන්න",
  "View degree details": "උපාධි විස්තර බලන්න",
  "Back to opportunities": "අවස්ථා වෙත ආපසු",
  "Back to programmes": "පාඨමාලා වෙත ආපසු",
  "Back to saved": "සුරැකි ලැයිස්තුවට ආපසු",
  "Back to compare": "සැසඳීමට ආපසු",
  Duration: "කාලසීමාව",
  Medium: "මාධ්‍යය",
  "Institution location": "ආයතනය පිහිටි ස්ථානය",
  "Confirm with the university": "විශ්වවිද්‍යාලයෙන් තහවුරු කරගන්න",
  Specializations: "විශේෂීකරණ",
  "Degree title": "උපාධි නාමය",
  Pathways: "අධ්‍යයන මාර්ග",
  "Study areas": "අධ්‍යයන ක්ෂේත්‍ර",
  "Degree options": "උපාධි විකල්ප",
  "Faculty plans": "පීඨයේ සැලසුම්",
  "Honours study areas": "ගෞරව උපාධි අධ්‍යයන ක්ෂේත්‍ර",
  "Honours electives": "ගෞරව උපාධි වෛකල්පිත විෂයයන්",
  "Study areas and later specialisations do not have separate cutoffs.":
    "අධ්‍යයන ක්ෂේත්‍ර සහ පසු විශේෂීකරණ සඳහා වෙනම කඩඉම් නැත.",
  "Check the teaching campus and current options with the institution.":
    "ඉගැන්වෙන මණ්ඩපය සහ වත්මන් විකල්ප ආයතනයෙන් විමසන්න.",
  Faculty: "පීඨය",
  "Career pathways": "රැකියා මාර්ග",
  "No verified examples listed. Check the institution’s programme guide.":
    "තහවුරු කළ උදාහරණ නැත. ආයතනයේ පාඨමාලා මාර්ගෝපදේශය බලන්න.",
  "University website": "විශ්වවිද්‍යාල වෙබ් අඩවිය",
  "District cutoffs": "දිස්ත්‍රික් කඩඉම්",
  "A dash in the chart means no numerical comparison is available.":
    "ප්‍රස්ථාරයේ ඉරක් යනු සංඛ්‍යාත්මක සැසඳීමක් නොමැති බවයි.",
  "Entry qualifications": "ප්‍රවේශ සුදුසුකම්",
  "ET or BST, Science for Technology and an approved third subject, all at S or above in one sitting.":
    "ET හෝ BST, තාක්ෂණවේදය සඳහා විද්‍යාව සහ අනුමත තෙවන විෂයක්, එකම වාරයකදී සියල්ල S හෝ ඊට ඉහළින්.",
  "Check O/L evidence deadlines and the separate university test notices where applicable.":
    "අදාළ අවස්ථාවලදී O/L සාක්ෂි අවසන් දිනයන් සහ විශ්වවිද්‍යාල පරීක්ෂණ නිවේදන බලන්න.",
  Requirements: "අවශ්‍යතා",
  "Common sports practical required": "පොදු ක්‍රීඩා ප්‍රායෝගික පරීක්ෂණයක් අවශ්‍යයි",
  "Separate aptitude test required": "වෙනම අභියෝග්‍යතා පරීක්ෂණයක් අවශ්‍යයි",
  "No practical listed": "ප්‍රායෝගික පරීක්ෂණයක් සඳහන් නැත",
  "Use the score checker for a personalised checklist.":
    "ඔබටම ගැළපෙන පිරික්සුම් ලැයිස්තුවක් සඳහා ලකුණු පරීක්ෂකය භාවිතා කරන්න.",
  "This code is absent from the intake list.": "මෙම කේතය ප්‍රවේශ ලැයිස්තුවේ නොමැත.",
  "Also at this institution": "මෙම ආයතනයේම ඇති වෙනත් පාඨමාලා",
  "One A/L sitting": "එකම A/L විභාග වාරයක්",
  "At most three attempts": "උපරිම විභාග වාර තුනක්",
  "Official A/L result confirms admission eligibility":
    "නිල A/L ප්‍රතිඵලය ප්‍රවේශ සුදුසුකම තහවුරු කරයි",
  "No disqualifying prior registration or history":
    "නුසුදුසු කරන පෙර ලියාපදිංචියක් නැත",
  "Confirm stream on result slip": "ප්‍රතිඵල පත්‍රයේ විෂය ධාරාව තහවුරු කරන්න",
  "Common General Test ≥ 30% or valid earlier pass":
    "සාමාන්‍ය පොදු පරීක්ෂණය ≥ 30% හෝ වලංගු පෙර සමතක්",
  "Common sports practical": "පොදු ක්‍රීඩා ප්‍රායෝගික පරීක්ෂණය",
  "Programme aptitude test": "පාඨමාලා අභියෝග්‍යතා පරීක්ෂණය",
  "Certified O/L evidence ready": "සහතික කළ O/L සාක්ෂි සූදානම්",

  // Comparison
  "Compare the same Uni-Code across two admission cycles.":
    "එකම Uni-Code එක ප්‍රවේශ වාර දෙකක් අතර සසඳන්න.",
  Course: "පාඨමාලාව",
  Institution: "ආයතනය",
  "Degree details": "උපාධි විස්තර",
  "All admission districts": "සියලු ප්‍රවේශ දිස්ත්‍රික්ක",

  // Subjects
  "Engineering Technology": "ඉංජිනේරු තාක්ෂණවේදය",
  "Biosystems Technology": "ජෛව පද්ධති තාක්ෂණවේදය",
  "Science for Technology": "තාක්ෂණවේදය සඳහා විද්‍යාව",
  Economics: "ආර්ථික විද්‍යාව",
  Geography: "භූගෝල විද්‍යාව",
  "Home Economics": "ගෘහ ආර්ථික විද්‍යාව",
  English: "ඉංග්‍රීසි",
  "Communication and Media Studies": "සන්නිවේදනය හා මාධ්‍ය අධ්‍යයනය",
  "Information and Communication Technology": "තොරතුරු හා සන්නිවේදන තාක්ෂණය",
  Art: "චිත්‍ර කලාව",
  "Business Studies": "ව්‍යාපාර අධ්‍යයනය",
  "Agricultural Science": "කෘෂි විද්‍යාව",
  Accounting: "ගිණුම්කරණය",
  Mathematics: "ගණිතය",
  Science: "විද්‍යාව",
  "Sinhala Language and Literature": "සිංහල භාෂාව හා සාහිත්‍යය",

  // Districts
  Colombo: "කොළඹ",
  Gampaha: "ගම්පහ",
  Kalutara: "කළුතර",
  Matale: "මාතලේ",
  Kandy: "මහනුවර",
  "Nuwara Eliya": "නුවරඑළිය",
  Galle: "ගාල්ල",
  Matara: "මාතර",
  Hambantota: "හම්බන්තොට",
  Jaffna: "යාපනය",
  Kilinochchi: "කිලිනොච්චිය",
  Mannar: "මන්නාරම",
  Mullaitivu: "මුලතිව්",
  Vavuniya: "වවුනියාව",
  Trincomalee: "ත්‍රිකුණාමලය",
  Batticaloa: "මඩකලපුව",
  Ampara: "අම්පාර",
  Puttalam: "පුත්තලම",
  Kurunegala: "කුරුණෑගල",
  Anuradhapura: "අනුරාධපුරය",
  Polonnaruwa: "පොළොන්නරුව",
  Badulla: "බදුල්ල",
  Monaragala: "මොණරාගල",
  Kegalle: "කෑගල්ල",
  Ratnapura: "රත්නපුරය",
};

// Text with a changing part. Captured groups are translated again.
// These contain " · " themselves, so they match before the text is split on it.
/** @type {[RegExp, (t: (s: string) => string, ...groups: string[]) => string][]} */
const phrases = [
  [/^Not met$|^Not met · (.+)$/, (t, a) => "සපුරා නැත · " + t(a)],
  [/^Confirm · (.+)$/, (t, a) => "තහවුරු කරන්න · " + t(a)],
  [/^Cutoff source · p\. (.+)$/, (t, a) => "කඩඉම් මූලාශ්‍රය · පි. " + a],
  [/^UGC handbook · pp\. (.+)$/, (t, a) => "UGC අත්පොත · පි. " + a],
];
/** @type {[RegExp, (t: (s: string) => string, ...groups: string[]) => string][]} */
const patterns = [
  [/^(.*) →$/, (t, a) => t(a) + " →"],
  [/^← (.*)$/, (t, a) => "← " + t(a)],
  [/^STEP (\d) OF 2$/, (t, n) => `පියවර ${n} / 2`],
  [/^Reading result sheet… (\d+)%$/, (t, n) => `ප්‍රතිඵල පත්‍රය කියවමින්… ${n}%`],
  [
    /^\+(\d+) more programmes on UniScope$/,
    (t, n) => `UniScope හි තවත් පාඨමාලා ${n}ක්`,
  ],
  [/^Counts use (.+)\.$/, (t, y) => `ගණන් ${y} වාරය අනුවයි.`],
  [/^(\d+) programmes$/, (t, n) => `පාඨමාලා ${n}`],
  [/^(\d+) institutions$/, (t, n) => `ආයතන ${n}`],
  [/^(\d+) years$/, (t, n) => `වසර ${n}`],
  [/^Z-score (.+)$/, (t, v) => `Z-ලකුණ ${t(v)}`],
  [/^pending$/, () => "ඇතුළත් කර නැත"],
  [/^Subjects (.+)$/, (t, a) => "විෂයයන් " + t(a)],
  [/^Course (\S+)$/, (t, a) => "පාඨමාලා අංක " + a],
  [/^Apply using (\S+)\.$/, (t, a) => `අයදුම් කිරීමට ${a} භාවිතා කරන්න.`],
  [/^Not offered in (.+)$/, (t, a) => a + " සඳහා පිරිනමා නැත"],
  [/^Remove (\S+)$/, (t, a) => a + " ඉවත් කරන්න"],
  [/^Save (\S+)$/, (t, a) => a + " සුරකින්න"],
  [/^Compare institutions in (.+)$/, (t, a) => t(a) + " දිස්ත්‍රික්කයේ ආයතන සසඳන්න"],
  [/^(.+) \((\d+)\)$/, (t, a, n) => `${t(a)} (${n})`],
  [/^(.+) \(([A-Z]+)\)$/, (t, a, c) => `${t(a)} (${c})`],
  [/^(.+) ≥ (\S+)$/, (t, a, g) => `${t(a)} ≥ ${g}`],
  [/^O\/L (.+)$/, (t, a) => "O/L " + t(a)],
  [/^Requires (ET|BST)$/, (t, a) => a + " අවශ්‍යයි"],
];

const has = (key) => Object.hasOwn(si, key);

export function translate(text) {
  const clean = text.replace(/\s+/g, " ").trim();
  const out = lookup(clean);
  if (out === clean) return text;
  return text.match(/^\s*/)[0] + out + text.match(/\s*$/)[0];
}
function match(list, s) {
  for (const [re, make] of list) {
    const m = s.match(re);
    if (m) return make(lookup, ...m.slice(1).map((v) => v ?? ""));
  }
  return null;
}
function lookup(s) {
  if (has(s)) return si[s];
  if (s.startsWith("· ")) return "· " + lookup(s.slice(2));
  if (s.endsWith(".") && has(s.slice(0, -1))) return si[s.slice(0, -1)] + ".";
  const phrase = match(phrases, s);
  if (phrase !== null) return phrase;
  const parts = s.split(" · ");
  if (parts.length > 1) return parts.map(lookup).join(" · ");
  const sentences = s.split(/(?<=\.) (?=[A-Z“])/);
  if (sentences.length > 1) return sentences.map(lookup).join(" ");
  return match(patterns, s) ?? s;
}

const attributes = ["placeholder", "aria-label"];
const originals = new WeakMap();
let lang = "en";

function swap(node, key, current, write) {
  let saved = originals.get(node);
  if (!saved) originals.set(node, (saved = {}));
  // A value we did not write is new English from the app.
  if (!saved[key] || saved[key].shown !== current)
    saved[key] = { en: current, shown: current };
  const next = lang === "si" ? translate(saved[key].en) : saved[key].en;
  saved[key].shown = next;
  if (next !== current) write(next);
}
function apply(root) {
  if (root.nodeType === 3) {
    if (!root.parentElement?.closest("script,style,[data-no-i18n]"))
      swap(root, "text", root.nodeValue, (v) => (root.nodeValue = v));
    return;
  }
  if (root.nodeType !== 1) return;
  for (const name of attributes)
    if (root.hasAttribute(name))
      swap(root, name, root.getAttribute(name), (v) =>
        root.setAttribute(name, v),
      );
  root.childNodes.forEach(apply);
}

function start() {
  const button = document.getElementById("language");
  const set = (next) => {
    lang = next;
    document.documentElement.lang = lang;
    // Label names the language you switch to, written in that language.
    button.textContent = lang === "si" ? "English" : "සිංහල";
    button.setAttribute("lang", lang === "si" ? "en" : "si");
    apply(document.documentElement);
  };
  button.onclick = () => {
    set(lang === "si" ? "en" : "si");
    if (lang === "si") track("switch-to-sinhala");
    try {
      localStorage.setItem("uniscope-lang", lang);
    } catch {}
  };
  new MutationObserver((records) =>
    records.forEach((r) => r.addedNodes.forEach(apply)),
  ).observe(document.documentElement, { childList: true, subtree: true });
  let stored = "en";
  try {
    stored = localStorage.getItem("uniscope-lang") === "si" ? "si" : "en";
  } catch {}
  set(stored);
}
if (typeof document !== "undefined") start();
