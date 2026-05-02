from flask import Flask, render_template, jsonify, request
import re
import random

TRANSLATIONS = {
    "en": {
        "title": "Voter Assistant",
        "slogans": [
            "Your Vote is Your Power; Use it Wisely.",
            "Democracy: Of the People, By the People, For the People.",
            "Every Vote Counts, Every Voice Matters."
        ],
        "home": "Home",
        "login": "Login / Sign Up",
        "explore": "Explore Services",
        "explore_desc": "View polling stations, take the quiz, read lessons, and see election history.",
        "register": "Register to Vote",
        "register_desc": "Use our step-by-step assistant to prepare your Form 6.",
        "start_journey": "Start Your Journey \u2192",
        "dashboard_title": "Learning Map",
        "level1": "Level 1: Awareness",
        "level2": "Level 2: Eligibility",
        "level3": "Level 3: Registration",
        "level4": "Level 4: The Booth",
        "bot_title": "Voter Assistant AI",
        "bot_greeting": "Hello! I am your Voter Assistant AI. Ask me anything about the election process.",
        "placeholder": "Type your question...",
        "send": "Send"
    },
    "hi": {
        "title": "मतदाता सहायक",
        "slogans": [
            "आपका वोट आपकी ताकत है; इसका बुद्धिमानी से उपयोग करें।",
            "लोकतंत्र: लोगों का, लोगों द्वारा, लोगों के लिए।",
            "हर वोट मायने रखता है, हर आवाज महत्वपूर्ण है।"
        ],
        "home": "होम",
        "login": "लॉगिन / साइन अप",
        "explore": "सेवाओं का अन्वेषण करें",
        "explore_desc": "मतदान केंद्र देखें, क्विज़ लें, पाठ पढ़ें और चुनाव इतिहास देखें।",
        "register": "वोट के लिए पंजीकरण करें",
        "register_desc": "फॉर्म 6 तैयार करने के लिए हमारे सहायक का उपयोग करें।",
        "start_journey": "अपनी यात्रा शुरू करें \u2192",
        "dashboard_title": "सीखने का नक्शा",
        "level1": "स्तर 1: जागरूकता",
        "level2": "स्तर 2: पात्रता",
        "level3": "स्तर 3: पंजीकरण",
        "level4": "स्तर 4: बूथ",
        "bot_title": "मतदाता सहायक AI",
        "bot_greeting": "नमस्ते! मैं आपका मतदाता सहायक AI हूँ। चुनाव प्रक्रिया के बारे में मुझसे कुछ भी पूछें।",
        "placeholder": "अपना प्रश्न टाइप करें...",
        "send": "भेजें"
    },
    "mr": {
        "title": "मतदार सहाय्यक",
        "slogans": [
            "तुमचे मत ही तुमची ताकद आहे; त्याचा शहाणपणाने वापर करा.",
            "लोकशाही: लोकांचे, लोकांद्वारे, लोकांसाठी.",
            "प्रत्येक मत मोजले जाते, प्रत्येक आवाज महत्वाचा आहे."
        ],
        "home": "मुख्यपृष्ठ",
        "login": "लॉगिन / साइन अप",
        "explore": "सेवा एक्सप्लोर करा",
        "explore_desc": "मतदान केंद्रे पहा, क्विझ घ्या, धडे वाचा आणि निवडणुकीचा इतिहास पहा.",
        "register": "मतदानासाठी नोंदणी करा",
        "register_desc": "फॉर्म 6 तयार करण्यासाठी आमच्या सहाय्यकाचा वापर करा.",
        "start_journey": "तुमचा प्रवास सुरू करा \u2192",
        "dashboard_title": "लर्निंग मॅप",
        "level1": "पातळी 1: जागरूकता",
        "level2": "पातळी 2: पात्रता",
        "level3": "पातळी 3: नोंदणी",
        "level4": "पातळी 4: बूथ",
        "bot_title": "मतदार सहाय्यक AI",
        "bot_greeting": "नमस्कार! मी तुमचा मतदार सहाय्यक AI आहे. मला निवडणूक प्रक्रियेबद्दल काहीही विचारा.",
        "placeholder": "तुमचा प्रश्न टाइप करा...",
        "send": "पाठवा"
    }
}

app = Flask(__name__)

# Mock Data
DATA = {
    "history": [
        {
            "year": "1951-52",
            "event": "First General Elections",
            "fact": "India's first general election after independence. Sukumar Sen was the first Chief Election Commissioner."
        },
        {
            "year": "1989",
            "event": "Voting Age Reduced",
            "fact": "The voting age was reduced from 21 to 18 years by the 61st Amendment Act."
        },
        {
            "year": "2019",
            "event": "17th Lok Sabha",
            "fact": "Recorded the highest voter turnout ever at 67.4%."
        }
    ],
    "constituencies": [],
    "polling_stations": [],
    "quiz": [
        {
            "id": "Q1",
            "question": "What is the minimum voting age in India?",
            "options": ["16", "18", "21", "25"],
            "answer": "18"
        },
        {
            "id": "Q2",
            "question": "Which body conducts elections to the Lok Sabha in India?",
            "options": ["Parliament", "Supreme Court", "Election Commission of India", "President"],
            "answer": "Election Commission of India"
        },
        {
            "id": "Q3",
            "question": "When is National Voters' Day celebrated in India?",
            "options": ["26th January", "15th August", "25th January", "2nd October"],
            "answer": "25th January"
        },
        {
            "id": "Q4",
            "question": "What does EVM stand for?",
            "options": ["Election Verification Machine", "Electronic Voting Machine", "Electoral Voting Mechanism", "Electronic Voter Machine"],
            "answer": "Electronic Voting Machine"
        },
        {
            "id": "Q5",
            "question": "What is the maximum number of members in the Lok Sabha?",
            "options": ["543", "552", "545", "550"],
            "answer": "552"
        },
        {
            "id": "Q6",
            "question": "Which form is used for new voter registration?",
            "options": ["Form 6", "Form 7", "Form 8", "Form 6A"],
            "answer": "Form 6"
        },
        {
            "id": "Q7",
            "question": "What does VVPAT stand for?",
            "options": ["Voter Verification Paper Audit Trail", "Voter Verifiable Paper Audit Trail", "Voting Verification Paper Audit Trial", "Voter Verified Paper Audit Trail"],
            "answer": "Voter Verifiable Paper Audit Trail"
        },
        {
            "id": "Q8",
            "question": "Who appoints the Chief Election Commissioner of India?",
            "options": ["Prime Minister", "Chief Justice of India", "President of India", "Parliament"],
            "answer": "President of India"
        },
        {
            "id": "Q9",
            "question": "What is the normal term of the Lok Sabha?",
            "options": ["4 Years", "5 Years", "6 Years", "Life Time"],
            "answer": "5 Years"
        },
        {
            "id": "Q10",
            "question": "Which button on the EVM is pressed if a voter does not want to vote for any candidate?",
            "options": ["CANCEL", "REJECT", "NOTA", "NONE"],
            "answer": "NOTA"
        }
    ],
    "lessons": [
         {
             "title": "What is Democracy?",
             "content": "Democracy is a system of government by the whole population or all the eligible members of a state, typically through elected representatives."
         },
         {
             "title": "Role of ECI",
             "content": "The Election Commission of India is an autonomous constitutional authority responsible for administering election processes in India."
         },
         {
             "title": "The Constitution of India",
             "content": "Adopted on 26 Nov 1949 and effective from 26 Jan 1950, it is the supreme law of India, framing fundamental political principles, procedures, rights, and duties of citizens."
         },
         {
             "title": "Lok Sabha vs Rajya Sabha",
             "content": "The Parliament of India is bicameral. The Lok Sabha (House of the People) is the lower house, directly elected by the public. The Rajya Sabha (Council of States) is the upper house, elected by state legislatures."
         },
         {
             "title": "Fundamental Rights",
             "content": "Part III of the Constitution guarantees basic human rights to all citizens, including the Right to Equality, Freedom, against Exploitation, Freedom of Religion, Cultural and Educational Rights, and Constitutional Remedies."
         },
         {
             "title": "How a Bill Becomes a Law",
             "content": "A bill is introduced in either house of Parliament. After three readings and passing in both houses, it is sent to the President for assent. Once signed, it becomes an Act of Parliament."
         },
         {
             "title": "The Prime Minister & Cabinet",
             "content": "The Prime Minister is the real executive authority and head of government. They are appointed by the President and lead the Council of Ministers to run the government."
         },
         {
             "title": "What is EVM and VVPAT?",
             "content": "An Electronic Voting Machine (EVM) is used to cast votes electronically. The Voter Verifiable Paper Audit Trail (VVPAT) provides a paper slip verifying that the vote was correctly recorded."
         },
         {
             "title": "Model Code of Conduct",
             "content": "The MCC is a set of guidelines issued by the ECI to regulate political parties and candidates prior to elections, ensuring free and fair polling."
         },
         {
             "title": "NOTA (None of the Above)",
             "content": "NOTA is a ballot option that allows voters to officially reject all candidates in an election, indicating their dissatisfaction with the available choices."
         },
         {
             "title": "Panchayati Raj System",
             "content": "A decentralized form of local self-government at the village, block, and district levels, ensuring democratic participation at the grassroots level."
         },
         {
             "title": "Duties of a Citizen",
             "content": "While the Constitution provides rights, it also lists Fundamental Duties under Article 51A, such as respecting the Constitution, promoting harmony, and protecting the environment."
         }
    ]
}

INDIAN_STATES = {
    "Andaman and Nicobar Islands": 1, "Andhra Pradesh": 25, "Arunachal Pradesh": 2,
    "Assam": 14, "Bihar": 40, "Chandigarh": 1, "Chhattisgarh": 11, "Dadra and Nagar Haveli and Daman and Diu": 2,
    "Delhi": 7, "Goa": 2, "Gujarat": 26, "Haryana": 10, "Himachal Pradesh": 4, "Jammu and Kashmir": 5,
    "Jharkhand": 14, "Karnataka": 28, "Kerala": 20, "Ladakh": 1, "Lakshadweep": 1, "Madhya Pradesh": 29,
    "Maharashtra": 48, "Manipur": 2, "Meghalaya": 2, "Mizoram": 1, "Nagaland": 1, "Odisha": 21,
    "Puducherry": 1, "Punjab": 13, "Rajasthan": 25, "Sikkim": 1, "Tamil Nadu": 39, "Telangana": 17,
    "Tripura": 2, "Uttar Pradesh": 80, "Uttarakhand": 5, "West Bengal": 42
}

c_id = 1
p_id = 1
for state, count in INDIAN_STATES.items():
    for i in range(count):
        const_id = f"C{c_id:03d}"
        const_name = f"{state} Constituency {i+1}"
        DATA["constituencies"].append({
            "id": const_id,
            "name": const_name,
            "state": state,
            "type": "General",
            "turnout_2019": f"{random.uniform(55.0, 85.0):.1f}%"
        })
        
        # 10 Polling stations per constituency
        for j in range(10):
            DATA["polling_stations"].append({
                "id": f"P{p_id:05d}",
                "constituency_id": const_id,
                "name": f"Govt Polling Station, Booth {j+1}",
                "address": f"Ward {j+1}, {const_name}, {state}",
                "status": "Active"
            })
            p_id += 1
        c_id += 1

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/dashboard')
def dashboard():
    return render_template('dashboard.html')

@app.route('/history')
def history(): return render_template('history.html')

@app.route('/impact')
def impact(): return render_template('impact.html')

@app.route('/constituencies')
def constituencies(): return render_template('constituencies.html')

@app.route('/quiz')
def quiz(): return render_template('quiz.html')

@app.route('/lessons')
def lessons(): return render_template('lessons.html')

@app.route('/lesson/<int:lesson_id>')
def lesson_detail(lesson_id):
    return render_template('lesson_detail.html', lesson_id=lesson_id)

@app.route('/polling')
def polling(): return render_template('polling.html')

@app.route('/registration')
def registration():
    return render_template('registration.html')

@app.route('/login')
def login():
    return render_template('login.html')

@app.route('/api/data')
def get_data():
    return jsonify(DATA)

@app.route('/api/translations/<lang>')
def get_translations(lang):
    return jsonify(TRANSLATIONS.get(lang, TRANSLATIONS["en"]))

@app.route('/api/log', methods=['POST'])
def log_error():
    data = request.get_json()
    print(f"BROWSER LOG: {data}", flush=True)
    return jsonify({"status": "ok"})

@app.route('/api/chat', methods=['POST'])
def chat():
    data = request.get_json()
    message = data.get('message', '').lower()
    
    # Simple rule-based AI for hackathon
    reply = "I'm sorry, I didn't quite catch that. You can ask me about voter eligibility, required documents, or how to register (Form 6)!"
    
    if re.search(r'\b(age|old|eligibility|eligible)\b', message):
        reply = "To vote in India, you must be an Indian citizen and at least 18 years old on the qualifying date."
    elif re.search(r'\b(documents|proof|id|card|aadhaar)\b', message):
        reply = "For registration, you generally need a passport-size photo, proof of age (like a Birth Certificate or Aadhaar), and proof of address."
    elif re.search(r'\b(form 6|register|apply|new)\b', message):
        reply = "You can register to vote by filling out Form 6. You can do this online at the official ECI portal: voters.eci.gov.in"
    elif re.search(r'\b(who|conducts|eci|commission)\b', message):
        reply = "The Election Commission of India (ECI) is an autonomous constitutional authority responsible for administering election processes in India."
    elif re.search(r'\b(hi|hello|hey|greetings)\b', message):
        reply = "Hello! How can I assist you with your voting queries today?"
        
    return jsonify({"reply": reply})

if __name__ == '__main__':
    app.run(debug=True, port=5000)
