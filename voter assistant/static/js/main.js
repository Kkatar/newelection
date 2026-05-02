document.addEventListener('DOMContentLoaded', () => {
    let appData = null;
    let currentLang = 'en';
    let translations = null;

    // Fetch initial translations
    fetchTranslations('en');

    // Language Switcher Logic
    const langSwitcher = document.getElementById('lang-switcher');
    if (langSwitcher) {
        langSwitcher.addEventListener('change', (e) => {
            currentLang = e.target.value;
            fetchTranslations(currentLang);
        });
    }

    function fetchTranslations(lang) {
        fetch(`/api/translations/${lang}`)
            .then(res => res.json())
            .then(data => {
                translations = data;
                applyTranslations();
            });
    }

    function applyTranslations() {
        if (!translations) return;
        
        // Update simple text elements
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            if(translations[key]) {
                el.innerText = translations[key];
            }
        });

        // Update placeholders
        document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
            const key = el.getAttribute('data-i18n-placeholder');
            if(translations[key]) {
                el.placeholder = translations[key];
            }
        });

        // Update Slogan
        const sloganEl = document.getElementById('slogan-text');
        if (sloganEl && translations.slogans) {
            const randomSlogan = translations.slogans[Math.floor(Math.random() * translations.slogans.length)];
            sloganEl.innerText = randomSlogan;
        }
    }
    // Firebase Configuration
    const firebaseConfig = {
      apiKey: "AIzaSyBoUMIW6UbOzIxW8JSCMBwc2LsLQ67ARBE",
      authDomain: "electiondatabase-3dd17.firebaseapp.com",
      databaseURL: "https://electiondatabase-3dd17-default-rtdb.firebaseio.com",
      projectId: "electiondatabase-3dd17",
      storageBucket: "electiondatabase-3dd17.firebasestorage.app",
      messagingSenderId: "862463238682",
      appId: "1:862463238682:web:61b82793016c8d813b67a3",
      measurementId: "G-RV8N97HT6G"
    };

    if (!firebase.apps.length) {
        firebase.initializeApp(firebaseConfig);
    }
    const database = firebase.database();

    // Fetch initial data from Firebase Realtime Database
    database.ref('data').once('value')
        .then((snapshot) => {
            if (snapshot.exists()) {
                appData = snapshot.val();
                const contentArea = document.getElementById('content-area');
                if(contentArea && contentArea.dataset.page) {
                    renderContent(contentArea.dataset.page);
                }
            } else {
                console.error("No data available in Firebase");
            }
        })
        .catch(err => console.error('Error fetching from Firebase:', err));

    const contentArea = document.getElementById('content-area');

    function renderContent(target) {
        let html = '';
        if (target === 'history') {
            html += `<h3 class="text-primary section-title">Election History</h3>`;
            appData.history.forEach(item => {
                html += `<div class="list-item"><strong>${item.year} - ${item.event}</strong>: <br>${item.fact}</div>`;
            });
        } else if (target === 'constituencies') {
            html += `<h3 class="text-primary section-title">Constituencies Database</h3>`;
            html += `<input type="text" id="const-search" class="btn-glass" placeholder="Search constituencies..." style="width:100%; margin-bottom:1rem; font-size:1rem;">`;
            html += `<div id="const-list">`;
            appData.constituencies.forEach(item => {
                html += `<div class="list-item const-item"><strong>${item.name} (${item.state})</strong><br>Type: ${item.type} | 2019 Turnout: ${item.turnout_2019}</div>`;
            });
            html += `</div>`;
            setTimeout(() => {
                document.getElementById('const-search').addEventListener('input', function(e) {
                    const term = e.target.value.toLowerCase();
                    document.querySelectorAll('.const-item').forEach(el => {
                        el.style.display = el.textContent.toLowerCase().includes(term) ? 'block' : 'none';
                    });
                });
            }, 0);
        } else if (target === 'quiz' || target === 'impact') {
            return; // These pages have hardcoded HTML, do not modify
        } else if (target === 'lessons') {
            html += `<h3 class="text-primary section-title">Democracy 101</h3>`;
            html += `<div class="service-grid">`;
            appData.lessons.forEach((lesson, index) => {
                html += `<a href="/lesson/${index}" class="glass-card nav-btn" style="text-decoration:none; display: flex; align-items: center; justify-content: center; text-align: center; height: 100%; min-height: 100px;">${lesson.title}</a>`;
            });
            html += `</div>`;
        } else if (target.startsWith('lesson_')) {
            const index = parseInt(target.split('_')[1]);
            const lesson = appData.lessons[index];
            if(lesson) {
                html += `<h3 class="text-primary section-title">${lesson.title}</h3>`;
                html += `<p class="text-secondary" style="font-size:1.1rem; line-height:1.8;">${lesson.content}</p>`;
                html += `<br><div class="text-center" style="margin-top: 2rem;"><a href="/lessons" class="btn-saffron" style="text-decoration:none; padding: 0.8rem 1.5rem; border-radius: 8px;">&larr; Back to All Lessons</a></div>`;
            } else {
                html += `<p class="text-secondary text-center">Lesson not found.</p>`;
            }
        } else if (target === 'polling') {
            html += `<h3 class="text-primary section-title">Polling Stations</h3>`;
            html += `<input type="text" id="polling-search" class="btn-glass" placeholder="Search by state, constituency or booth..." style="width:100%; margin-bottom:1rem; font-size:1rem;">`;
            html += `<p class="text-secondary" style="font-size:0.9rem; margin-bottom:1rem;">Showing top 50 results (Over 5,400+ stations available). Please use search.</p>`;
            html += `<div id="polling-list">`;
            
            // initially render only 50 to prevent lag
            appData.polling_stations.slice(0, 50).forEach(st => {
                html += `<div class="list-item polling-item"><strong>${st.name}</strong><br>${st.address}</div>`;
            });
            html += `</div>`;
            
            setTimeout(() => {
                document.getElementById('polling-search').addEventListener('input', function(e) {
                    const term = e.target.value.toLowerCase();
                    const listContainer = document.getElementById('polling-list');
                    if (term.length < 2 && term.length > 0) return; // wait for more chars
                    
                    let filtered = appData.polling_stations;
                    if(term.length > 0) {
                        filtered = appData.polling_stations.filter(st => 
                            st.name.toLowerCase().includes(term) || 
                            st.address.toLowerCase().includes(term)
                        );
                    }
                    
                    // Render max 100 results for performance
                    let newHtml = '';
                    filtered.slice(0, 100).forEach(st => {
                        newHtml += `<div class="list-item polling-item"><strong>${st.name}</strong><br>${st.address}</div>`;
                    });
                    if (filtered.length > 100) {
                        newHtml += `<p class="text-secondary" style="font-size:0.9rem; margin-top:0.5rem;">Showing 100 of ${filtered.length} matches. Keep typing to refine.</p>`;
                    }
                    listContainer.innerHTML = newHtml;
                });
            }, 0);
        }
        if (html !== '') {
            contentArea.innerHTML = html;
        }
        contentArea.scrollIntoView({ behavior: 'smooth' });
    }

    // Game Logic (The Election Quiz: Case of the Missing Name)
    const gameContainer = document.getElementById('game-container');
    if (gameContainer) {
        const gameNodes = {
            1: {
                text: "You arrive at the polling station with your neighbor, Anjali. However, she is panicking because her name isn't on the printed list pasted outside the building. What do you do?",
                options: [
                    { text: "Tell her to go home; she can't vote.", next: -1, feedback: "Never give up immediately! Always verify the electoral roll online first. (Ending: Poor Guidance)" },
                    { text: "Help her check the Electoral Roll online on the ECI Voter Helpline App.", next: 2, feedback: "" }
                ]
            },
            2: {
                text: "The app confirms she is registered, but her name is actually assigned to Booth No. 42 inside the same school building, not Booth No. 41 where you are standing.",
                options: [
                    { text: "Tell her to just argue with the current Polling Officer at Booth 41 to let her vote.", next: -1, feedback: "Polling officers can strictly only allow voters on their specific list. Arguing delays the process. (Ending: Disruption)" },
                    { text: "Escort her to the correct Booth No. 42.", next: 3, feedback: "" }
                ]
            },
            3: {
                text: "At Booth 42, the Polling Officer asks for her ID. Anjali realizes she forgot her actual Voter ID (EPIC) card at home, but she has her Aadhaar card in her purse.",
                options: [
                    { text: "Tell her she must run home to fetch her Voter ID.", next: -1, feedback: "The ECI allows several alternative official photo IDs, including Aadhaar, Passport, and PAN card! (Ending: Misinformed)" },
                    { text: "Tell her to present her Aadhaar card to the officer.", next: 4, feedback: "" }
                ]
            },
            4: {
                text: "Success! Her identity is verified and her finger is inked. She walks to the voting compartment but whispers to you that she doesn't actually want to support any of the listed candidates.",
                options: [
                    { text: "Tell her to just leave the booth without pressing any button.", next: -1, feedback: "Walking away leaves the machine active and disrupts the process. If a voter decides not to vote after being verified, they must inform the Presiding Officer. (Ending: Incomplete Vote)" },
                    { text: "Tell her to press the NOTA (None of the Above) button.", next: 5, feedback: "" }
                ]
            },
            5: {
                text: "As Anjali presses the NOTA button, she hears the long beep. She wants to be absolutely sure the machine recorded her choice correctly. What should she do?",
                options: [
                    { text: "Just walk out immediately, the beep is proof enough.", next: -1, feedback: "While the beep confirms a vote was cast, it does not confirm *who* it went to! (Ending: Lack of Verification)" },
                    { text: "Look at the transparent VVPAT window for 7 seconds to verify the printed slip.", next: 6, feedback: "" }
                ]
            },
            6: {
                text: "She verifies the NOTA slip. As you both exit the polling station, a local party worker approaches you secretly and offers you cash to vote for his candidate later in the day.",
                options: [
                    { text: "Politely accept the cash but vote for who you want anyway.", next: -1, feedback: "Accepting bribes during an election is a criminal offense under the Representation of the People Act. You must refuse entirely. (Ending: Corrupted)" },
                    { text: "Refuse the cash and immediately decide to report the incident via the ECI cVIGIL app.", next: 7, feedback: "" }
                ]
            },
            7: {
                text: "You open the cVIGIL app to report the Model Code of Conduct violation. It asks for proof of the incident.",
                options: [
                    { text: "Just type a text complaint and submit it anonymously without proof.", next: -1, feedback: "cVIGIL requires live photo/video evidence with GPS location to guarantee fast 100-minute action by authorities. Text alone isn't enough. (Ending: Insufficient Evidence)" },
                    { text: "Upload a live photo/video of the person offering the bribe with GPS location data enabled.", next: 8, feedback: "" }
                ]
            },
            8: {
                text: "Mission Accomplished! You successfully reported the violation! You guided Anjali through the polling process, ensured the EVM/VVPAT worked, and protected the integrity of the election. You are a Supreme Citizen!",
                options: []
            }
        };

        const startBtn = document.getElementById('start-game-btn');
        if(startBtn) {
            startBtn.addEventListener('click', () => renderGameNode(1));
        }

        function renderGameNode(nodeId) {
            if (nodeId === -1) return; // handled by feedback alert

            const node = gameNodes[nodeId];
            let html = `<div class="game-node">
                            <h3 class="text-primary" style="margin-bottom: 1.5rem;">${nodeId === 8 ? 'Mission Accomplished' : 'Scenario'}</h3>
                            <p style="font-size: 1.2rem; line-height: 1.6; margin-bottom: 2rem;">${node.text}</p>`;
            
            node.options.forEach(opt => {
                html += `<button class="game-option" data-next="${opt.next}" data-feedback="${opt.feedback}">${opt.text}</button>`;
            });

            if(nodeId === 8 || node.options.length === 0) {
                 html += `<br><a href="/dashboard" class="btn-saffron" style="display:inline-block; margin-top:2rem; text-decoration:none;">Return to Learning Map</a>`;
            }

            html += `</div>`;
            gameContainer.innerHTML = html;

            document.querySelectorAll('.game-option').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const next = parseInt(e.target.dataset.next);
                    const feedback = e.target.dataset.feedback;

                    if (next === -1) {
                        gameContainer.innerHTML = `<div class="game-node">
                            <h3 style="color: red; margin-bottom: 1.5rem;">Incorrect Choice</h3>
                            <p style="font-size: 1.2rem; line-height: 1.6; margin-bottom: 2rem;">${feedback}</p>
                            <button class="btn-saffron" onclick="location.reload()">Try Again</button>
                        </div>`;
                    } else {
                        renderGameNode(next);
                    }
                });
            });
        }
    }

    // Wizard Logic
    const contentEl = document.getElementById('wizard-content');
    
    if (contentEl) {
        const stepsData = [
            {
                title: "Eligibility Check",
                content: "To register to vote in India, you must be:<br><ul style='margin-left:1.5rem;margin-top:0.5rem;'><li>An Indian citizen.</li><li>At least 18 years of age on the qualifying date (1st Jan, 1st Apr, 1st Jul, or 1st Oct).</li><li>An ordinary resident of the polling area.</li></ul>"
            },
            {
                title: "Document Checklist",
                content: "Keep these documents ready for Form 6:<br><ul style='margin-left:1.5rem;margin-top:0.5rem;'><li><strong>Passport-size Photograph</strong> (Recent, colored)</li><li><strong>Proof of Age</strong> (Birth Certificate, Aadhaar, PAN card, 10th marksheet)</li><li><strong>Proof of Address</strong> (Aadhaar, Passport, Utility Bill, Bank Passbook)</li></ul>"
            },
            {
                title: "Application Process",
                content: "You will need to fill out <strong>Form 6</strong>. This form is used for new voters applying for the first time or shifting from one constituency to another. Ensure all details exactly match your provided documents."
            },
            {
                title: "Submit on ECI Portal",
                content: "You're ready! Proceed to the official Election Commission of India portal to submit your Form 6 online.<br><br><a href='https://voters.eci.gov.in/' target='_blank' class='external-link'>Click here to visit voters.eci.gov.in &rarr;</a>"
            }
        ];

        let currentStep = 0;
        const btnPrev = document.getElementById('btn-prev');
        const btnNext = document.getElementById('btn-next');
        const trackers = [
            document.getElementById('step-1'),
            document.getElementById('step-2'),
            document.getElementById('step-3'),
            document.getElementById('step-4')
        ];

        function updateWizard() {
            // Update Content
            contentEl.innerHTML = `<h3 style="margin-bottom:1rem; color: var(--navy-blue);">${stepsData[currentStep].title}</h3><p>${stepsData[currentStep].content}</p>`;
            
            // Update Buttons
            btnPrev.disabled = currentStep === 0;
            if(currentStep === stepsData.length - 1) {
                btnNext.style.display = 'none';
            } else {
                btnNext.style.display = 'block';
                btnNext.innerText = 'Next Step';
            }

            // Update Trackers
            trackers.forEach((tracker, idx) => {
                tracker.classList.remove('active', 'completed');
                if (idx < currentStep) {
                    tracker.classList.add('completed');
                } else if (idx === currentStep) {
                    tracker.classList.add('active');
                }
            });
        }

        btnPrev.addEventListener('click', () => {
            if(currentStep > 0) {
                currentStep--;
                updateWizard();
            }
        });

        btnNext.addEventListener('click', () => {
            if(currentStep < stepsData.length - 1) {
                currentStep++;
                updateWizard();
            }
        });

        // Init Wizard
        updateWizard();
    }

    // Chatbot Logic
    const chatbotToggle = document.getElementById('chatbot-toggle');
    const chatbotWindow = document.getElementById('chatbot-window');
    const chatbotClose = document.getElementById('chatbot-close');
    const chatbotSend = document.getElementById('chatbot-send');
    const chatbotInput = document.getElementById('chatbot-input');
    const chatbotMessages = document.getElementById('chatbot-messages');

    if(chatbotToggle && chatbotWindow) {
        chatbotToggle.addEventListener('click', () => {
            chatbotWindow.classList.toggle('hidden');
        });

        chatbotClose.addEventListener('click', () => {
            chatbotWindow.classList.add('hidden');
        });

        function addMessage(text, sender) {
            const msgDiv = document.createElement('div');
            msgDiv.className = `chat-message ${sender === 'user' ? 'user-msg' : 'bot-msg'}`;
            msgDiv.textContent = text;
            chatbotMessages.appendChild(msgDiv);
            chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
        }

        chatbotSend.addEventListener('click', sendMessage);
        chatbotInput.addEventListener('keypress', (e) => {
            if(e.key === 'Enter') sendMessage();
        });

        function sendMessage() {
            const text = chatbotInput.value.trim();
            if(!text) return;
            
            addMessage(text, 'user');
            chatbotInput.value = '';

            // Fetch AI response from backend
            fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: text })
            })
            .then(res => res.json())
            .then(data => {
                addMessage(data.reply, 'bot');
            })
            .catch(err => {
                addMessage("Sorry, I am having trouble connecting.", 'bot');
            });
        }
    }
});
