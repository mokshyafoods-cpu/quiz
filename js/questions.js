// Replace the placeholder text or add question objects without changing the app.
// Add or replace questions here without changing the app logic.
function createPlaceholderRound(id, timeLimit) {
    return {
        id,
        title: `Round ${id}`,
        timeLimit,
        questions: Array.from({ length: 15 }, (_, index) => ({
            id: index + 1,
            question: `Round ${id} - Question ${index + 1} placeholder`,
            answer: `Round ${id} - Answer ${index + 1} placeholder`
        }))
    };
}

window.quizData = {
    rounds: [
        {
            id: 1,
            title: "General IT Quiz",
            timeLimit: 20,
            questions: [
                { id: 1, category: "General IT", question: "What does IT stand for?", answer: "Information Technology" },
                { id: 2, category: "Computer Fundamentals", question: "Which component is known as the brain of a computer?", answer: "CPU" },
                { id: 3, category: "General IT", question: "Who is known as the father of the computer?", answer: "Charles Babbage" },
                { id: 4, category: "Computer Fundamentals", question: "What is the smallest unit of data in a computer?", answer: "Bit" },
                { id: 5, category: "AI/ML", question: "What does AI stand for?", answer: "Artificial Intelligence" },
                { id: 6, category: "Internet", question: "What does URL stand for?", answer: "Uniform Resource Locator" },
                { id: 7, category: "Networking", question: "What was the name of the first major computer network, established in 1969?", answer: "ARPANET" },
                { id: 8, category: "Cybersecurity", question: "What is the main purpose of antivirus software?", answer: "To detect, prevent and remove malware" },
                { id: 9, category: "Computer Fundamentals", question: "Which type of memory loses its data when power is turned off?", answer: "RAM" },
                { id: 10, category: "Internet", question: "Which protocol is commonly used to access secure websites?", answer: "HTTPS" },
                { id: 11, category: "Computer Fundamentals", question: "Which language translator is required to translate assembly language into machine language?", answer: "Assembler" },
                { id: 12, category: "Computer Fundamentals", question: "Which device converts printed documents into digital form?", answer: "Scanner" },
                { id: 13, category: "Networking", question: "What does Wi-Fi allow devices to do?", answer: "Connect to a network wirelessly" },
                { id: 14, category: "General IT", question: "What does USB stand for?", answer: "Universal Serial Bus" },
                { id: 15, category: "Python", question: "Which keyword is used to define a function in Python?", answer: "def" }
            ]
        },
        {
            id: 2,
            title: "Round 2 – Computer and Internet Knowledge",
            timeLimit: 15,
            questions: [
                { id: 1, category: "Computer Fundamentals", question: "What is the main function of an operating system?", answer: "To manage computer hardware and software resources" },
                { id: 2, category: "Internet", question: "What does DNS stand for?", answer: "Domain Name System" },
                { id: 3, category: "Cybersecurity", question: "What is phishing?", answer: "A fraudulent attempt to steal sensitive information" },
                { id: 4, category: "General IT", question: "Which company developed the Windows operating system?", answer: "Microsoft" },
                { id: 5, category: "AI/ML", question: "What is a chatbot?", answer: "A program that communicates with users through conversation" },
                { id: 6, category: "Networking", question: "What is the full form of IP in IP address?", answer: "Internet Protocol" },
                { id: 7, category: "Computer Fundamentals", question: "Which memory is generally faster: RAM or secondary storage?", answer: "RAM" },
                { id: 8, category: "Internet", question: "What is the primary purpose of a web browser?", answer: "To access and display web pages" },
                { id: 9, category: "Cybersecurity", question: "What is the purpose of a firewall?", answer: "To monitor and control network traffic" },
                { id: 10, category: "General IT", question: "What does GUI stand for?", answer: "Graphical User Interface" },
                { id: 11, category: "Networking", question: "Which device connects multiple devices within a LAN and forwards data using MAC addresses?", answer: "Network switch" },
                { id: 12, category: "AI/ML", question: "What is the process of training an AI model using data called?", answer: "Model training" },
                { id: 13, category: "Computer Fundamentals", question: "What is the full form of ROM?", answer: "Read Only Memory" },
                { id: 14, category: "Internet", question: "What does ISP stand for?", answer: "Internet Service Provider" },
                { id: 15, category: "Python", question: "Which symbol is used for comments in Python?", answer: "#" }
            ]
        },
        {
            id: 3,
            title: "Round 3 – Technology and Cybersecurity",
            timeLimit: 10,
            questions: [
                { id: 1, category: "AI/ML", question: "Which branch of AI enables computers to understand and generate human language?", answer: "Natural Language Processing (NLP)" },
                { id: 2, category: "Networking", question: "What is the full form of WAN?", answer: "Wide Area Network" },
                { id: 3, category: "Cybersecurity", question: "What is two-factor authentication (2FA)?", answer: "Authentication using two different verification factors" },
                { id: 4, category: "Computer Fundamentals", question: "Which number system uses only 0 and 1?", answer: "Binary" },
                { id: 5, category: "Internet", question: "What does HTTP stand for?", answer: "Hypertext Transfer Protocol" },
                { id: 6, category: "AI/ML", question: "What is a dataset?", answer: "A collection of related data" },
                { id: 7, category: "Networking", question: "What is the primary function of a router?", answer: "To forward data between networks" },
                { id: 8, category: "Cybersecurity", question: "What is ransomware?", answer: "Malware that locks or encrypts data and demands payment" },
                { id: 9, category: "General IT", question: "What does PDF stand for?", answer: "Portable Document Format" },
                { id: 10, category: "Computer Fundamentals", question: "Which computer component stores data permanently, even when power is off?", answer: "SSD or HDD" },
                { id: 11, category: "Internet", question: "What is cloud computing?", answer: "Delivering computing services over the internet" },
                { id: 12, category: "Networking", question: "What is the full form of MAC address?", answer: "Media Access Control address" },
                { id: 13, category: "AI/ML", question: "What is computer vision?", answer: "Technology that enables computers to interpret images and videos" },
                { id: 14, category: "Python", question: "What is the output of `print(2 ** 3)` in Python?", answer: "8" },
                { id: 15, category: "Cybersecurity", question: "What is social engineering in cybersecurity?", answer: "Manipulating people into revealing information or performing unsafe actions" }
            ]
        },
        {
            id: 4,
            title: "Round 4 – Advanced IT Challenge",
            timeLimit: 10,
            questions: [
                { id: 1, category: "Networking", question: "What does DHCP stand for?", answer: "Dynamic Host Configuration Protocol" },
                { id: 2, category: "AI/ML", question: "What is supervised learning?", answer: "Machine learning using labelled training data" },
                { id: 3, category: "Cybersecurity", question: "What is encryption?", answer: "Converting readable data into an encoded form" },
                { id: 4, category: "Computer Fundamentals", question: "What is the function of cache memory?", answer: "To store frequently used data for faster CPU access" },
                { id: 5, category: "Internet", question: "What is the difference between a website and a web browser?", answer: "A website is a collection of web pages; a browser is software used to access them" },
                { id: 6, category: "Networking", question: "Which network topology connects all devices to a central device?", answer: "Star topology" },
                { id: 7, category: "AI/ML", question: "What is generative AI?", answer: "AI that creates new content such as text, images or audio" },
                { id: 8, category: "Cybersecurity", question: "What is a brute-force attack?", answer: "Repeatedly trying possible passwords or credentials" },
                { id: 9, category: "General IT", question: "What does open-source software mean?", answer: "Software whose source code is available for inspection and modification under its licence" },
                { id: 10, category: "Computer Fundamentals", question: "What is the full form of BIOS?", answer: "Basic Input/Output System" },
                { id: 11, category: "Internet", question: "What is an IP address used for?", answer: "Identifying a device or network interface for communication over an IP network" },
                { id: 12, category: "AI/ML", question: "What is an algorithm in machine learning?", answer: "A method or procedure used to learn patterns from data" },
                { id: 13, category: "Networking", question: "Which protocol is commonly used to send emails?", answer: "SMTP" },
                { id: 14, category: "Cybersecurity", question: "What is a zero-day vulnerability?", answer: "A software vulnerability for which no fix was available when it was discovered or exploited" },
                { id: 15, category: "Python", question: "What is the output of `len(\"COMPUTER\")` in Python?", answer: "8" }
            ]
        },
        {
            id: 5,
            title: "Round 5 – Grand Finale",
            timeLimit: 5,
            rapidFire: true,
            questions: [
                { id: 1, category: "AI/ML", question: "What is the name of the technology behind systems such as ChatGPT that generates human-like text?", answer: "Large Language Model (LLM)" },
                { id: 2, category: "Networking", question: "What is the default port number of HTTPS?", answer: "443" },
                { id: 3, category: "Cybersecurity", question: "What is the full form of VPN?", answer: "Virtual Private Network" },
                { id: 4, category: "Computer Fundamentals", question: "How many bits are there in one byte?", answer: "8 bits" },
                { id: 5, category: "Internet", question: "What does CAPTCHA help distinguish?", answer: "Humans from automated bots" },
                { id: 6, category: "AI/ML", question: "What is overfitting in machine learning?", answer: "When a model learns training data too closely and performs poorly on unseen data" },
                { id: 7, category: "Networking", question: "What is the full form of TCP?", answer: "Transmission Control Protocol" },
                { id: 8, category: "Cybersecurity", question: "Which type of malware secretly monitors a user's activities?", answer: "Spyware" },
                { id: 9, category: "Computer Fundamentals", question: "What is the decimal equivalent of binary number 1010?", answer: "10" },
                { id: 10, category: "General IT", question: "What does API stand for?", answer: "Application Programming Interface" }
            ]
        }
    ]
};
