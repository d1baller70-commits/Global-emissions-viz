document.addEventListener('DOMContentLoaded', function () {
    const chatWidget = document.getElementById('chatbot-widget');
    const closeBtn = document.getElementById('close-chat') || document.getElementById('chatbot-min-btn');
    const chatInput = document.getElementById('chat-input') || document.getElementById('chatbot-input');
    const sendBtn = document.getElementById('send-btn') || document.getElementById('chatbot-send');
    const chatMessages = document.getElementById('chat-messages') || document.getElementById('chatbot-messages');

    // Toggle Chat Functionality
    if (chatWidget) {
        chatWidget.addEventListener('click', function (e) {
            const isClickOnHeader = e.target.closest('#chatbot-header') || e.target.closest('#chat-header');
            const isMinimized = this.classList.contains('minimized');

            // If minimized, any click on the widget should open it
            if (isMinimized) {
                this.classList.remove('minimized');
                return;
            }

            // If expanded, only header or minimize button should close it
            if (isClickOnHeader) {
                this.classList.add('minimized');
            }
        });

        // Prevent click in input area or messages from bubbling up to the widget's click listener
        const interactables = [chatInput, sendBtn, chatMessages];
        interactables.forEach(el => {
            if (el) {
                el.addEventListener('click', (e) => e.stopPropagation());
            }
        });
    }

    // Send Message Logic
    function sendMessage() {
        const text = chatInput.value.trim();
        if (!text) return;

        // User Message
        addMessage(text, 'user-message');
        chatInput.value = '';

        // Bot Response
        setTimeout(() => {
            const response = generateResponse(text);
            addMessage(response, 'bot-message');
        }, 500);
    }

    if (sendBtn) {
        sendBtn.addEventListener('click', sendMessage);
    }

    if (chatInput) {
        chatInput.addEventListener('keypress', function (e) {
            if (e.key === 'Enter') sendMessage();
        });
    }

    function addMessage(text, className) {
        const div = document.createElement('div');
        div.className = `message ${className}`;
        div.textContent = text;
        chatMessages.appendChild(div);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    // --- ANALYSIS ENGINE ---

    function generateResponse(input) {
        const lowerInput = input.toLowerCase();

        // 1. Determine Context based on global variables exported by scripts
        const isTop10Page = typeof window.allData !== 'undefined'; // Race chart
        const isGlobalPage = typeof window.emissions !== 'undefined' && typeof window.years !== 'undefined' && !window.allData; // Timeline
        const isSectorPage = typeof window.sectorData !== 'undefined'; // Sectors
        const isPerCapitaPage = typeof window.perCapitaData !== 'undefined'; // Per Capita
        const isMapPage = typeof window.mapData !== 'undefined'; // World Map
        const isTreemapPage = typeof window.treemapData !== 'undefined'; // Treemap
        const isWealthPage = typeof window.wealthData !== 'undefined'; // Wealth vs CO2

        // 2. Common Interactions
        if (lowerInput.includes('hello') || lowerInput.includes('hi')) {
            return "Hello! I'm your CO₂ Data Assistant. I can analyze the trends, peaks, and breakdowns on this specific page. What would you like to know?";
        }

        if (lowerInput.includes('who are you') || lowerInput.includes('what can you do')) {
            return "I am an AI assistant designed to help you interpret climate data. I can tell you about historical trends, identify top emitters, or explain the data points you see here.";
        }

        // 3. Contextual Analysis
        if (isTop10Page) return analyzeTop10(lowerInput);
        if (isGlobalPage) return analyzeGlobal(lowerInput);
        if (isSectorPage) return analyzeSectors(lowerInput);
        if (isPerCapitaPage) return analyzePerCapita(lowerInput);
        if (isMapPage) return analyzeMap(lowerInput);
        if (isTreemapPage) return analyzeTreemap(lowerInput);
        if (isWealthPage) return analyzeWealth(lowerInput);

        return "I'm ready to help, but I don't see the data context for this page yet.";
    }

    function analyzeGlobal(input) {
        const years = window.years;
        const emissions = window.emissions;

        // Specific Year
        const yearMatch = input.match(/\b(18|19|20)\d{2}\b/);
        if (yearMatch) {
            const year = parseInt(yearMatch[0]);
            const index = years.indexOf(year);
            if (index !== -1) {
                const val = emissions[index];
                return `In ${year}, global CO₂ emissions were ${val.toLocaleString()} million tonnes.`;
            }
        }

        // Trend
        if (input.includes('trend') || input.includes('growth') || input.includes('change')) {
            const first = emissions[0];
            const last = emissions[emissions.length - 1];
            const growth = ((last - first) / first) * 100;
            return `Since ${years[0]}, global emissions have grown from ${first.toLocaleString()} to ${last.toLocaleString()} million tonnes—a ${growth.toFixed(0)}% increase.`;
        }

        // Peak
        if (input.includes('peak') || input.includes('highest')) {
            const maxVal = Math.max(...emissions);
            const maxYear = years[emissions.indexOf(maxVal)];
            return `Global emissions peaked in ${maxYear} at ${maxVal.toLocaleString()} million tonnes.`;
        }

        return "I can analyze the global 'trend', find the 'peak' year, or give you data for a specific 'year'.";
    }

    function analyzeTop10(input) {
        const data = window.allData;
        const countries = Object.keys(data);

        // Find mentioned Country
        let targetCountry = countries.find(c => input.includes(c.toLowerCase()));

        // Aliases
        if (!targetCountry && (input.includes('usa') || input.includes('america'))) targetCountry = "United States";
        if (!targetCountry && (input.includes('uk') || input.includes('britain'))) targetCountry = "United Kingdom";

        if (targetCountry) {
            const series = data[targetCountry];
            const years = series.years;
            const co2 = series.co2;

            if (input.includes('peak') || input.includes('highest')) {
                const maxVal = Math.max(...co2);
                const maxYear = years[co2.indexOf(maxVal)];
                return `${targetCountry}'s emissions peaked in ${maxYear} at ${maxVal.toLocaleString()} Mt.`;
            }

            const latestVal = co2[co2.length - 1];
            return `${targetCountry} currently emits ${latestVal.toLocaleString()} Mt (as of ${years[years.length - 1]}). You can ask about its 'peak' or 'trend'.`;
        }

        if (input.includes('highest') || input.includes('leader')) {
            return "China is currently the world's largest annual emitter, followed by the United States and India.";
        }

        return `I can analyze the top emitters like ${countries.slice(0, 5).join(', ')}. Just name a country!`;
    }

    function analyzeSectors(input) {
        const data = window.sectorData; // {sector: value}
        if (input.includes('highest') || input.includes('most') || input.includes('biggest')) {
            const largest = Object.entries(data).reduce((a, b) => a[1] > b[1] ? a : b);
            return `The largest source of emissions is ${largest[0]} at ${largest[1].toLocaleString()} Mt (${window.sectorPercents[largest[0]].toFixed(1)}%).`;
        }
        if (input.includes('coal')) return `Coal remains the dominant fuel source, contributing ${data['Coal'].toLocaleString()} Mt globally.`;
        return "I can tell you which sector is the 'highest' or give details on 'coal', 'oil', or 'gas'.";
    }

    function analyzePerCapita(input) {
        const data = window.perCapitaData;
        if (input.includes('highest') || input.includes('most')) {
            return "Among the major economies shown, Australia and the United States typically have the highest per-capita emissions, often double or triple the global average.";
        }
        if (input.includes('china')) return "China's per-capita emissions have risen sharply since 2000, now exceeding the EU average but still below the US.";
        return "Ask me which country has the 'highest' per-person footprint or about a specific nation.";
    }

    function analyzeMap(input) {
        return "This map shows that emissions are heavily concentrated in the Northern Hemisphere, with China, the US, and India appearing as the darkest regions due to their industrial scale.";
    }

    function analyzeTreemap(input) {
        if (input.includes('who') || input.includes('responsibility') || input.includes('historical')) {
            return "Historically, the United States is responsible for the most cumulative CO₂ (over 420 billion tonnes), followed by China and Russia.";
        }
        return "This treemap shows 'cumulative' emissions since 1850. Ask me about 'historical responsibility'.";
    }

    function analyzeWealth(input) {
        return "There is a strong correlation between GDP and emissions. Traditionally, as nations get richer, their emissions rise. However, some 'high-income' nations are now finally decoupling growth from carbon.";
    }

    function addMessage(text, className) {
        const div = document.createElement('div');
        div.className = `message ${className}`;
        div.innerHTML = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        chatMessages.appendChild(div);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }
});
