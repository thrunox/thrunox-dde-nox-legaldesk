(() => {
  'use strict';
  const languages={en:'English',hi:'हिन्दी',mr:'मराठी',ta:'தமிழ்',te:'తెలుగు',kn:'ಕನ್ನಡ',gu:'ગુજરાતી',bn:'বাংলা',ml:'മലയാളം',pa:'ਪੰਜਾਬੀ',or:'ଓଡ଼ିଆ',as:'অসমীয়া'};
  const enabled=['en','hi','mr'];
  const messages=new Map(`All Templates|सभी टेम्पलेट|सर्व नमुने
Thrunox Originals|Thrunox के मूल टेम्पलेट|Thrunox चे मूळ नमुने
Saved Templates|सहेजे गए टेम्पलेट|जतन केलेले नमुने
Recently Opened|हाल ही में खोले गए|अलीकडे उघडलेले
My Templates|मेरे टेम्पलेट|माझे नमुने
Featured templates|चुनिंदा टेम्पलेट|निवडक नमुने
Clear filters|फ़िल्टर हटाएँ|फिल्टर काढा
No matching templates.|कोई टेम्पलेट नहीं मिला।|नमुने सापडले नाहीत.
No matching PDF tools.|कोई PDF टूल नहीं मिला।|PDF साधने सापडली नाहीत.
Clear search|खोज हटाएँ|शोध पुसा
· Test mode · 1 credit per new draft · Reopen free|· परीक्षण · हर नए मसौदे का 1 क्रेडिट · दोबारा खोलना मुफ़्त|· चाचणी · नवीन मसुद्यासाठी 1 क्रेडिट · पुन्हा उघडणे मोफत
All core tools run privately on your device inside NOX LegalDesk.|सभी मुख्य टूल्स आपके डिवाइस पर निजी रूप से काम करते हैं।|सर्व मुख्य साधने तुमच्या उपकरणावर खाजगीरीत्या काम करतात.
← PDF Tools|← PDF टूल्स|← PDF साधने
← PDF tools|← PDF टूल्स|← PDF साधने
Convert documents|दस्तावेज़ बदलें|कागदपत्रांचे रूपांतर
Legal document preparation|कानूनी दस्तावेज़ तैयार करें|कायदेशीर कागदपत्र तयार करा
Clear|साफ़ करें|साफ करा
Download|डाउनलोड करें|डाउनलोड करा
Compare|तुलना करें|तुलना करा
Use template|उपयोग करें|वापरा
Loading account…|खाता खुल रहा है…|खाते उघडत आहे…
Personal dashboard|निजी डैशबोर्ड|वैयक्तिक डॅशबोर्ड
Professional dashboard|पेशेवर डैशबोर्ड|व्यावसायिक डॅशबोर्ड
Agent dashboard|एजेंट डैशबोर्ड|एजंट डॅशबोर्ड
Signed in as|लॉग इन किया है|प्रवेश केला आहे
· Demo payments only|· केवल डेमो भुगतान|· केवळ चाचणीसाठी देयके
Upgrade plan ↗|योजना बदलें ↗|योजना बदला ↗
Available credits|उपलब्ध क्रेडिट|उपलब्ध क्रेडिट
＋ Buy credits|＋ क्रेडिट खरीदें|＋ क्रेडिट खरेदी करा
Saved drafts|सहेजे गए मसौदे|जतन केलेले मसुदे
Credits used|इस्तेमाल किए गए क्रेडिट|वापरलेले क्रेडिट
Quick actions|त्वरित कार्य|त्वरित कृती
Create document|दस्तावेज़ बनाएँ|कागदपत्र तयार करा
My documents|मेरे दस्तावेज़|माझी कागदपत्रे
Resume a saved draft|सहेजा गया मसौदा खोलें|जतन केलेला मसुदा उघडा
PDF tools|PDF टूल्स|PDF साधने
Merge, split & more|जोड़ें, बाँटें और अधिक|जोडा, विभागा आणि बरेच काही
Recent drafts|हाल के मसौदे|अलीकडील मसुदे
View all →|सभी देखें →|सर्व पाहा →
Wallet activity|वॉलेट गतिविधि|वॉलेट व्यवहार
Logo & letterhead|लोगो और लेटरहेड|लोगो आणि लेटरहेड
Custom templates|अपने टेम्पलेट|स्वतःचे नमुने
Top-up bonus|टॉप-अप बोनस|टॉप-अप बोनस
PDF & Word export|PDF और Word निर्यात|PDF आणि Word निर्यात
On-device AI|डिवाइस पर AI|उपकरणावरील AI
Bulk PDF limit|समूह PDF सीमा|एकत्रित PDF मर्यादा
Client jobs & receipts|ग्राहक के काम और रसीदें|ग्राहकांची कामे व पावत्या
Previewing templates, reopening saved drafts and exporting individual files are free. AI requires a compatible device. Drafts stay in this browser.|टेम्पलेट देखना, मसौदे फिर खोलना और एकल फ़ाइल निर्यात मुफ़्त हैं। AI के लिए संगत डिवाइस चाहिए। मसौदे इसी ब्राउज़र में रहते हैं।|नमुने पाहणे, मसुदे पुन्हा उघडणे आणि एकेक फाइल निर्यात करणे मोफत आहे. AI साठी सुसंगत उपकरण आवश्यक आहे. मसुदे याच ब्राउझरमध्ये राहतात.
Combine multiple PDF files into one organized document.|कई PDF को एक दस्तावेज़ में जोड़ें।|अनेक PDF एकत्र जोडा.
Divide a PDF into separate files using selected pages or ranges.|चुने गए पृष्ठों या श्रेणियों को अलग फ़ाइलों में बाँटें।|निवडलेल्या पानांच्या वेगळ्या फाइल तयार करा.
Reorder PDF pages using a simple drag-and-drop interface.|पृष्ठ खींचकर उनका क्रम बदलें।|पाने ओढून क्रम बदला.
Select specific pages and save them as a separate PDF document.|चुने पृष्ठों को अलग PDF में सहेजें।|निवडलेली पाने वेगळ्या PDF मध्ये जतन करा.
Remove unwanted pages from a PDF without changing remaining content.|बाकी सामग्री को बदले बिना पृष्ठ हटाएँ।|इतर मजकूर न बदलता पाने काढा.
Correct the orientation of individual or multiple PDF pages.|एक या कई पृष्ठों की दिशा बदलें।|एक किंवा अनेक पानांची दिशा बदला.
Add sequential page numbers to legal documents and case bundles.|कानूनी दस्तावेज़ों पर पृष्ठ संख्या डालें।|कायदेशीर कागदपत्रांना पृष्ठ क्रमांक द्या.
Automatically generate an organized document index with page references.|पृष्ठ क्रमांक सहित अनुक्रमणिका बनाएँ।|पृष्ठ क्रमांकासह अनुक्रमणिका तयार करा.
Organize and label supporting documents as annexures for submissions.|सहायक दस्तावेज़ों को संलग्नक के रूप में चिह्नित करें।|पूरक कागदपत्रांना जोडपत्र म्हणून नाव द्या.
Add navigation bookmarks to quickly access important PDF sections.|ज़रूरी भागों तक पहुँचने के लिए बुकमार्क जोड़ें।|महत्त्वाचे विभाग पटकन शोधण्यासाठी बुकमार्क जोडा.
Refresh the open bundle after moving, adding or removing sections.|भाग बदलने के बाद अनुक्रमणिका अपडेट करें।|विभाग बदलल्यावर अनुक्रमणिका अद्ययावत करा.
Review page sizes, rotation, margins, text and bookmarks for filing.|फाइलिंग से पहले आकार, दिशा, मार्जिन, पाठ और बुकमार्क जाँचें।|दाखल करण्यापूर्वी आकार, दिशा, समास, मजकूर आणि बुकमार्क तपासा.
Combine images into a PDF in the order you choose.|चित्रों को अपने क्रम में PDF में जोड़ें।|हव्या त्या क्रमाने चित्रे PDF मध्ये जोडा.
Save PDF pages as crisp PNG or JPEG images.|पृष्ठों को PNG या JPEG में सहेजें।|पाने PNG किंवा JPEG मध्ये जतन करा.
Create a reflowed PDF from Word document text.|Word के पाठ से PDF बनाएँ।|Word मधील मजकुरातून PDF तयार करा.
Export editable text or page images to Word (.docx).|पाठ या पृष्ठों के चित्र Word में भेजें।|मजकूर किंवा पानांची चित्रे Word मध्ये पाठवा.
Recognize printed English text from scans into editable Word (.docx).|स्कैन किए गए मुद्रित अंग्रेज़ी पाठ को Word में बदलें।|स्कॅन केलेला छापील इंग्रजी मजकूर Word मध्ये बदला.
Convert scanned PDFs into searchable, selectable text documents.|स्कैन की गई PDF में पाठ खोजना और चुनना संभव बनाएँ।|स्कॅन केलेल्या PDF मधील मजकूर शोधता व निवडता येईल असा करा.
Lock a PDF with an AES-256 password and optional permissions.|PDF को AES-256 पासवर्ड से सुरक्षित करें।|PDF ला AES-256 पासवर्ड लावा.
Remove the password from a PDF you have permission to open.|अनुमति वाली PDF से पासवर्ड हटाएँ।|परवानगी असलेल्या PDF चा पासवर्ड काढा.
Reduce PDF file size for easier sharing, uploading and storage.|साझा करने के लिए PDF का आकार घटाएँ।|पाठवण्यासाठी PDF चा आकार कमी करा.
Add text or image watermarks to PDF pages.|पृष्ठों पर पाठ या चित्र का वॉटरमार्क लगाएँ।|पानांवर मजकूर किंवा चित्राचा वॉटरमार्क लावा.
Compare two versions of a PDF to identify changes and differences.|बदलाव देखने के लिए PDF के दो संस्करणों की तुलना करें।|बदल पाहण्यासाठी PDF च्या दोन आवृत्त्यांची तुलना करा.
Generate or compare a file’s SHA-256 hash to verify integrity.|फ़ाइल का SHA-256 हैश बनाएँ या तुलना करें।|फाइलचा SHA-256 हॅश तयार करा किंवा तुलना करा.
Sign in|लॉग इन करें|प्रवेश करा
Create account|खाता बनाएँ|खाते तयार करा
Password|पासवर्ड|पासवर्ड
Email|ईमेल|ईमेल
Sign in or create an account to save your draft, complete stamping & party details, and track execution.|मसौदा सहेजने, स्टाम्प और पक्षों की जानकारी भरने और स्थिति देखने के लिए लॉग इन करें या खाता बनाएँ।|मसुदा जतन करण्यासाठी, स्टॅम्प व पक्षांची माहिती भरण्यासाठी आणि स्थिती पाहण्यासाठी प्रवेश करा किंवा खाते तयार करा.
Home|होम|मुख्यपृष्ठ
Execute|कार्रवाई|प्रक्रिया
Templates|टेम्पलेट|नमुने
PDF Tools|PDF टूल्स|PDF साधने
Legal Services|कानूनी सेवाएँ|कायदेशीर सेवा
Track|स्थिति देखें|स्थिती पाहा
Account|खाता|खाते
My Docs|मेरे दस्तावेज़|माझी कागदपत्रे
My Documents|मेरे मसौदे|माझे मसुदे
SIMPLIFYING DOCUMENTATION. EMPOWERING EXECUTION.|दस्तावेज़ बनाना आसान। काम पूरा करना सरल।|कागदपत्रे तयार करा. प्रक्रिया सहज पूर्ण करा.
From first draft|पहले मसौदे से|पहिल्या मसुद्यापासून
to signed agreement.|हस्ताक्षरित करार तक।|स्वाक्षरी केलेल्या करारापर्यंत.
Prepare, e-stamp and e-sign — independently or in one seamless workflow.|दस्तावेज़ बनाएँ, ई-स्टाम्प लगाएँ और ई-हस्ताक्षर करें। अलग-अलग या एक ही प्रक्रिया में।|कागदपत्र तयार करा, ई-स्टॅम्प लावा आणि ई-स्वाक्षरी करा. स्वतंत्रपणे किंवा एकाच प्रक्रियेत.
Explore NOX LegalDesk|NOX LegalDesk देखें|NOX LegalDesk पाहा
See how it works|कैसे काम करता है|कसे काम करते ते पाहा
Ready Templates|तैयार टेम्पलेट|तयार नमुने
AI Assist & PDF Studio|AI सहायता और PDF स्टूडियो|AI मदत आणि PDF स्टुडिओ
Digital Execution|डिजिटल प्रक्रिया|डिजिटल प्रक्रिया
Your choice|आपकी पसंद|तुमची निवड
Ready to edit|संपादन के लिए तैयार|संपादनासाठी तयार
AI Assist|AI सहायता|AI मदत
PDF Editor|PDF संपादक|PDF संपादक
Prepare|तैयार करें|तयार करा
Templates · AI · PDF|टेम्पलेट · AI · PDF|नमुने · AI · PDF
E-Stamp|ई-स्टाम्प|ई-स्टॅम्प
E-Sign|ई-हस्ताक्षर|ई-स्वाक्षरी
E-Stamp & E-Sign|ई-स्टाम्प और ई-हस्ताक्षर|ई-स्टॅम्प व ई-स्वाक्षरी
Track & Manage|स्थिति और प्रबंधन|स्थिती आणि व्यवस्थापन
Choose your service|सेवा चुनें|सेवा निवडा
Prepare an Agreement|करार तैयार करें|करार तयार करा
Choose from 288 ready templates across 28 albums, insert AI-assisted clauses, or create an open document.|28 संग्रहों से 288 टेम्पलेट में से चुनें, AI की मदद से धाराएँ जोड़ें या खाली दस्तावेज़ से शुरू करें।|28 संग्रहांतील 288 नमुन्यांमधून निवडा, AI च्या मदतीने कलमे जोडा किंवा रिकाम्या कागदपत्रापासून सुरुवात करा.
Browse Templates|टेम्पलेट देखें|नमुने पाहा
E-Stamp a Document|दस्तावेज़ पर ई-स्टाम्प लगाएँ|कागदपत्रावर ई-स्टॅम्प लावा
Apply appropriate stamp duty through the live E-Stamp execution portal.|ई-स्टाम्प पोर्टल से उचित स्टाम्प शुल्क भरें।|ई-स्टॅम्प पोर्टलवर योग्य मुद्रांक शुल्क भरा.
Proceed to E-Stamping|ई-स्टाम्प के लिए आगे बढ़ें|ई-स्टॅम्पसाठी पुढे जा
E-Sign a Document|ई-हस्ताक्षर करें|ई-स्वाक्षरी करा
Upload a PDF, preview signature placement, and send an agreement for electronic signature.|PDF अपलोड करें, हस्ताक्षर की जगह जाँचें और ई-हस्ताक्षर के लिए करार भेजें।|PDF अपलोड करा, स्वाक्षरीची जागा तपासा आणि ई-स्वाक्षरीसाठी करार पाठवा.
Proceed to E-Signing|ई-हस्ताक्षर के लिए आगे बढ़ें|ई-स्वाक्षरीसाठी पुढे जा
Stamp first and continue to electronic signature in one combined workflow.|एक ही प्रक्रिया में पहले स्टाम्प लगाएँ और फिर ई-हस्ताक्षर करें।|एकाच प्रक्रियेत आधी स्टॅम्प लावा आणि नंतर ई-स्वाक्षरी करा.
Document Preparation & PDF Utilities|दस्तावेज़ और PDF टूल्स|कागदपत्रे आणि PDF साधने
OCR, compare, pagination, merge, split, compression, indexing and more. Local processing applies to supported PDF utilities only.|OCR, तुलना, पृष्ठ क्रम, जोड़ना, विभाजन, आकार घटाना और अनुक्रमणिका। केवल समर्थित PDF टूल्स आपके डिवाइस पर चलते हैं।|OCR, तुलना, पृष्ठ क्रमांक, जोडणी, विभाजन, आकार कमी करणे आणि अनुक्रमणिका. केवळ समर्थित PDF साधने तुमच्या उपकरणावर चालतात.
Explore PDF Tools|PDF टूल्स देखें|PDF साधने पाहा
Legal Services & future capabilities|कानूनी सेवाएँ और आगामी सुविधाएँ|कायदेशीर सेवा आणि आगामी सुविधा
Roadmap preview · not yet available|भावी योजना · अभी उपलब्ध नहीं|पुढील योजना · सध्या उपलब्ध नाही
← Back to NOX|← NOX पर वापस|← NOX वर परत
Log out|लॉग आउट|बाहेर पडा
Log in|लॉग इन|प्रवेश करा
TEST WORKSPACE|परीक्षण क्षेत्र|चाचणी क्षेत्र
Sign in to NOX|NOX में लॉग इन करें|NOX मध्ये प्रवेश करा
One account for your documents, credits and membership.|दस्तावेज़, क्रेडिट और सदस्यता के लिए एक खाता।|कागदपत्रे, क्रेडिट आणि सदस्यत्वासाठी एकच खाते.
Demo username|डेमो उपयोगकर्ता नाम|डेमो वापरकर्ता नाव
Demo PIN|डेमो पिन|डेमो पिन
Enter 4-digit PIN|4 अंकों का पिन डालें|4 अंकी पिन टाका
Use|पिन डालें|पिन टाका
. A new demo name starts on Normal.|। नया डेमो खाता Normal योजना से शुरू होता है।|. नवीन डेमो खाते Normal योजनेवर सुरू होते.
Sign in →|लॉग इन करें →|प्रवेश करा →
Test mode only. Use sample data. Credits and memberships last for this browser session.|केवल परीक्षण के लिए। नमूना डेटा डालें। क्रेडिट और सदस्यता इस ब्राउज़र सत्र तक रहेंगे।|फक्त चाचणीसाठी. नमुना माहिती वापरा. क्रेडिट आणि सदस्यत्व या ब्राउझर सत्रापुरते राहील.
Compare memberships|सदस्यता की तुलना|सदस्यत्वांची तुलना
Keep your wallet and drafts|अपग्रेड करने पर भी|योजना बदलली तरी
when you upgrade.|वॉलेट और मसौदे सुरक्षित रहेंगे।|वॉलेट आणि मसुदे जतन होतील.
Benefit|लाभ|लाभ
Monthly price|मासिक शुल्क|मासिक शुल्क
Free|मुफ़्त|मोफत
Included credits|शामिल क्रेडिट|समाविष्ट क्रेडिट
Local drafts|स्थानीय मसौदे|स्थानिक मसुदे
Credit usage|क्रेडिट का उपयोग|क्रेडिटचा वापर
Template start|टेम्पलेट शुरू करना|नमुना वापरणे
Successful AI request|सफल AI अनुरोध|यशस्वी AI विनंती
Each bulk PDF|समूह की हर PDF|संचातील प्रत्येक PDF
All|सभी|सर्व
Featured|चुनिंदा|निवडक
Saved|सहेजे गए|जतन केलेले
Recent|हाल के|अलीकडील
My templates|मेरे टेम्पलेट|माझे नमुने
+ Create|+ बनाएँ|+ तयार करा
Brand profile|ब्रांड प्रोफ़ाइल|ब्रँड प्रोफाइल
Template Albums|टेम्पलेट संग्रह|नमुना संग्रह
All categories|सभी श्रेणियाँ|सर्व श्रेणी
Recommended|सुझाए गए|सुचवलेले
Most fields|सबसे ज़्यादा फ़ील्ड|सर्वाधिक रकाने
Search templates…|टेम्पलेट खोजें…|नमुने शोधा…
Corporate|कंपनी|कंपनी
Declarations|घोषणाएँ|घोषणापत्रे
Residence declaration|निवास घोषणा|रहिवासाचे घोषणापत्र
Specialised Legal|विशेष कानूनी दस्तावेज़|विशेष कायदेशीर कागदपत्रे
Litigation|मुकदमे|न्यायालयीन खटले
Finance|वित्त|वित्त
HR|मानव संसाधन|मनुष्यबळ
Healthcare|स्वास्थ्य सेवा|आरोग्य सेवा
Property|संपत्ति|मालमत्ता
Commercial|व्यावसायिक|व्यावसायिक
Business|व्यापार|व्यवसाय
Education|शिक्षा|शिक्षण
Personal|व्यक्तिगत|वैयक्तिक
Vehicles|वाहन|वाहने
Preview|पूर्वावलोकन|पूर्वावलोकन
Show more|और देखें|आणखी पाहा
Save draft|मसौदा सहेजें|मसुदा जतन करा
← Gallery|← संग्रह|← संग्रह
← All Albums|← सभी संग्रह|← सर्व संग्रह
Open Templates|टेम्पलेट खोलें|नमुने उघडा
Search PDF tools…|PDF टूल्स खोजें…|PDF साधने शोधा…
Organize|व्यवस्थित करें|मांडणी
Legal|कानूनी|कायदेशीर
Convert|बदलें|रूपांतर
OCR & Search|OCR और खोज|OCR आणि शोध
Security|सुरक्षा|सुरक्षा
Optimize|आकार और छाप|आकार व छाप
Review|समीक्षा|तपासणी
Hover any icon to preview · tap to open|झलक के लिए आइकन पर जाएँ · खोलने के लिए टैप करें|झलक पाहण्यासाठी चिन्हावर जा · उघडण्यासाठी टॅप करा
Merge PDF|PDF जोड़ें|PDF जोडा
Split PDF|PDF बाँटें|PDF विभागा
Rearrange|क्रम बदलें|क्रम बदला
Extract Pages|पृष्ठ निकालें|पाने वेगळी करा
Delete Pages|पृष्ठ हटाएँ|पाने काढा
Rotate Pages|पृष्ठ घुमाएँ|पाने फिरवा
Pagination|पृष्ठ क्रमांक|पृष्ठ क्रमांक
Auto Index|स्वचालित अनुक्रमणिका|स्वयंचलित अनुक्रमणिका
Annexures|संलग्नक|जोडपत्रे
Bookmarks|बुकमार्क|बुकमार्क
Rebuild Index|अनुक्रमणिका फिर बनाएँ|अनुक्रमणिका पुन्हा तयार करा
Court Formatting|अदालती प्रारूप|न्यायालयीन स्वरूप
Image to PDF|चित्र से PDF|चित्रातून PDF
PDF to Image|PDF से चित्र|PDF मधून चित्र
DOC to PDF|DOC से PDF|DOC मधून PDF
PDF to DOC|PDF से DOC|PDF मधून DOC
Searchable PDF|खोज योग्य PDF|शोध घेता येणारी PDF
Protect PDF|PDF सुरक्षित करें|PDF सुरक्षित करा
Unlock PDF|PDF खोलें|PDF उघडा
Compress PDF|PDF का आकार घटाएँ|PDF चा आकार कमी करा
Watermark|वॉटरमार्क|वॉटरमार्क
Compare PDF|PDF की तुलना|PDF ची तुलना
Verify File Hash|फ़ाइल हैश जाँचें|फाइल हॅश तपासा`.split('\n').map(line=>{
    const [en,hi,mr]=line.split('|');
    return [en,{hi,mr}];
  }));

  let current='en';
  try {
    const saved=localStorage.getItem('nox.language');
    if(enabled.includes(saved)) current=saved;
  } catch {}
  function t(key){
    if(current==='en'||!key)return key;
    const hi=current==='hi';
    return messages.get(key)?.[current] ?? key
      .replace(/^(\d+) templates?\b/,'$1 '+(hi?'टेम्पलेट':'नमुने'))
      .replace(/(\d+) albums\b/,'$1 संग्रह')
      .replace(/Thrunox originals$/,'Thrunox '+(hi?'मूल टेम्पलेट':'मूळ नमुने'))
      .replace(/^(\d+) tools? · processed on your device$/,'$1 '+(hi?'टूल्स · आपके डिवाइस पर':'साधने · तुमच्या उपकरणावर'));
  }
  window.NoxLocale={languages,enabled,t,get current(){return current}};

  const picker=document.createElement('select');
  picker.id='noxLanguage';
  for(const code of enabled){
    const option=new Option(languages[code],code);
    option.lang=code;
    picker.add(option);
  }
  const host=document.querySelector('.rev5-head,header .bar,header nav,header > div:only-child');
  if(host)host.append(picker);
  else {picker.className='nox-floating';document.body.append(picker)}
  const note=document.createElement('p');
  note.id='noxLanguageNote';
  document.querySelector('#galleryHero')?.after(note);

  // Only translate application chrome. Preserve document data, form values and canonical filter IDs.
  const scope='header,#auth-gate,.nox-wallet-bar,#loading,#dashboard .top,#dashboard .stats,#dashboard .tools,#dashboard h2,#dashboard .panels h2,main>.note,#resultsBar,#cards .gallery-state,#home,#toolsApp,#welcome,#membership,.rates,#galleryHero,#categoryBento,#more,#save,#back,#cards button:not(.cardOpen)';
  const workspace=/^\/nox\/(convert|ocr|review|security|optimize|organize|prepare|split-pdf)\//.test(location.pathname);
  const targets=scope+(workspace?',main h1,main button[id]':'');
  const skip='.album-stack,#identity,script,style,textarea,svg,canvas,[contenteditable],#noxLanguage,[translate=no]';
  const originals=new WeakMap();
  function localize(node,attr){
    const value=attr?node.getAttribute(attr):node.data;
    if(!value?.trim())return;
    const history=originals.get(node)||{};
    const prev=history[attr];
    const raw=prev?.last===value?prev.raw:value;
    const key=raw.trim();
    const lookup=key==='Use' && node.parentElement?.closest('#cards')?'Use template':key;
    const last=current==='en'?raw:raw.replace(key,()=>lookup.replace(/^([▤◈✒⇄]\s*)?(.+)$/u,(_,symbol='',label)=>symbol+t(label)));
    if(value!==last){
      history[attr]={raw,last};
      originals.set(node,history);
      if(attr)node.setAttribute(attr,last);
      else node.data=last;
    }
  }
  function update(node){
    if(node.nodeType===3){
      if(node.parentElement?.closest(targets)&&!node.parentElement.closest(skip))localize(node,'');
      return;
    }
    if(node.nodeType!==1||node.closest(skip))return;
    if(node.matches('[placeholder],[aria-label]')&&node.closest(targets)){
      localize(node,'placeholder');
      localize(node,'aria-label');
    }
    for(const child of node.childNodes)update(child);
  }
  function apply(){
    picker.value=current;
    picker.setAttribute('aria-label',({en:'Language',hi:'भाषा चुनें',mr:'भाषा निवडा'})[current]);
    document.documentElement.lang=current;
    document.cookie='nox_lang='+current+'; Path=/; SameSite=Lax'+(location.protocol==='https:'?'; Secure':'');
    note.hidden=current==='en';
    note.textContent=current==='hi'?'भाषा बदलने से कानूनी दस्तावेज़ का पाठ नहीं बदलता।':'भाषा बदलल्याने कायदेशीर कागदपत्राचा मजकूर बदलत नाही.';
    document.querySelectorAll(targets).forEach(update);
  }
  apply();
  picker.onchange=()=>{
    const from=current;
    if(picker.value===from||!enabled.includes(picker.value))return;
    current=picker.value;
    try{localStorage.setItem('nox.language',current)}catch{}
    apply();
    document.dispatchEvent(new CustomEvent('nox-language-change',{detail:from+'-'+current}));
  };
  new MutationObserver(records=>{
    if(current==='en')return;
    for(const record of records){
      if(record.type==='characterData')update(record.target);
      else for(const node of record.addedNodes){
        if(node.parentElement?.closest(targets))update(node);
        else if(node.nodeType===1){
          if(node.matches(targets))update(node);
          else node.querySelectorAll(targets).forEach(update);
        }
      }
    }
  }).observe(document.body,{childList:true,characterData:true,subtree:true});
})();
