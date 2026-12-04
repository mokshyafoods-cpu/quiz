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
            title: "General IT",
            timeLimit: 20,
            questions: [
                { id: 1, category: "Computer History", question: "Which technology was used in first-generation computers?", answer: "Vacuum tubes" },
                { id: 2, category: "Computer Fundamentals", question: "Which type of memory loses its data when the power is switched off?", answer: "RAM" },
                { id: 3, category: "Computer History", question: "Which company originally developed the QR code in 1994?", answer: "Denso Wave" },
                { id: 4, category: "Computer Fundamentals", question: "What does ASCII stand for?", answer: "American Standard Code for Information Interchange" },
                { id: 5, category: "Computer History", question: "Which was the first computer introduced in Nepal?", answer: "IBM 1401" },
                { id: 6, category: "Computer History", question: "Who is regarded as the world's first computer programmer?", answer: "Ada Lovelace" },
                { id: 7, category: "Computer History", question: "What was the name of the first artificial satellite launched into space?", answer: "Sputnik 1" },
                { id: 8, category: "Computer History", question: "What was the name of the electronic general-purpose computer unveiled in 1946?", answer: "ENIAC" },
                { id: 9, category: "Computer Fundamentals", question: "Which translator converts a whole assembly language program into machine code before it runs?", answer: "Assembler" },
                { id: 10, category: "Computer Fundamentals", question: "Which programming language is directly understood by the CPU?", answer: "Machine language" },
                { id: 11, category: "Networking", question: "What was the name of the first computer network?", answer: "ARPANET" },
                { id: 12, category: "Computer Fundamentals", question: "What does USB stand for?", answer: "Universal Serial Bus" },
                { id: 13, category: "Computer Fundamentals", question: "Which CPU component performs arithmetic and logical operations?", answer: "ALU" },
                { id: 14, category: "Computer History", question: "Which generation of computers introduced integrated circuits (ICs)?", answer: "Third generation" },
                { id: 15, category: "Computer Fundamentals", question: "What does CLI stand for?", answer: "Command Line Interface" }
            ]
        },
        {
            id: 2,
            title: "Computer Fundamentals",
            timeLimit: 20,
            questions: [
                { id: 1, category: "Number Systems", question: "What is the decimal equivalent of the binary number 11010?", answer: "26" },
                { id: 2, category: "Computer Fundamentals", question: "Which software lets the operating system communicate with a hardware device?", answer: "Device driver" },
                { id: 3, category: "Computer Fundamentals", question: "Which memory management technique uses secondary storage to extend the available main memory?", answer: "Virtual memory" },
                { id: 4, category: "Number Systems", question: "What is the hexadecimal equivalent of decimal 255?", answer: "FF" },
                { id: 5, category: "Internet", question: "What is the full form of ISP?", answer: "Internet Service Provider" },
                { id: 6, category: "Cybersecurity", question: "A person receives a fake bank email asking for their password through a link. What type of attack is this?", answer: "Phishing" },
                { id: 7, category: "Operating Systems", question: "What is the operating system's ability to run several programs at the same time called?", answer: "Multitasking" },
                { id: 8, category: "Databases", question: "Which database key uniquely identifies each record in a table?", answer: "Primary key" },
                { id: 9, category: "Spreadsheets", question: "Which spreadsheet function adds up a range of cells?", answer: "SUM" },
                { id: 10, category: "Computer Fundamentals", question: "Which encoding standard supports characters from writing systems around the world, including Devanagari?", answer: "Unicode" },
                { id: 11, category: "Number Systems", question: "Which number system is used internally by computers to process data?", answer: "Binary" },
                { id: 12, category: "Networking", question: "Which technology is commonly used to connect devices wirelessly over a short distance?", answer: "Bluetooth" },
                { id: 13, category: "Computer Fundamentals", question: "What is the smallest unit of data in a computer?", answer: "Bit" },
                { id: 14, category: "Computer Fundamentals", question: "How many bits are there in 12 bytes?", answer: "96" },
                { id: 15, category: "Operating Systems", question: "What is the shortcut key to create a new virtual desktop in Windows?", answer: "Win+Ctrl+D" }
            ]
        },
        {
            id: 3,
            title: "Network & Internet",
            timeLimit: 20,
            questions: [
                { id: 1, category: "Internet", question: "What is the full form of HTTPS?", answer: "HyperText Transfer Protocol Secure" },
                { id: 2, category: "Networking", question: "Which networking device forwards data packets between different networks?", answer: "Router" },
                { id: 3, category: "Networking", question: "Which protocol is commonly used to send email from a mail client to a mail server?", answer: "SMTP" },
                { id: 4, category: "Networking", question: "What is the default port number used by HTTPS?", answer: "443" },
                { id: 5, category: "Networking", question: "In which network topology are all devices connected to a central switch or hub?", answer: "Star topology" },
                { id: 6, category: "Internet", question: "What is the full form of API?", answer: "Application Programming Interface" },
                { id: 7, category: "Internet", question: "Which organization is responsible for coordinating the global Domain Name System (DNS)?", answer: "ICANN" },
                { id: 8, category: "Cloud Computing", question: "Where are your files physically stored when you upload them to the cloud?", answer: "A server" },
                { id: 9, category: "Networking", question: "Which device forwards data packets between different computer networks?", answer: "Router" },
                { id: 10, category: "Cybersecurity", question: "What type of cyberattack encrypts a victim's files and demands payment?", answer: "Ransomware" },
                { id: 11, category: "Networking", question: "In which type of network are all computers equal, with no dedicated server?", answer: "Peer-to-peer network" },
                { id: 12, category: "Cybersecurity", question: "Which type of ethical hacker identifies vulnerabilities with the authorization of the system owner?", answer: "White hat hacker" },
                { id: 13, category: "Cybersecurity", question: "What is the unauthorized use of another person's intellectual work while presenting it as one's own called?", answer: "Plagiarism" },
                { id: 14, category: "Internet", question: "What is the unique location or address of websites on the internet called?", answer: "URL" },
                { id: 15, category: "Cloud Computing", question: "Google Drive and OneDrive are examples of which type of computing service?", answer: "Cloud computing (cloud storage)" }
            ]
        },
        {
            id: 4,
            title: "AI/ML and Python",
            timeLimit: 20,
            questions: [
                { id: 1, category: "Python", question: "What is the output of print(2 ** 3)?", answer: "8" },
                { id: 2, category: "Python", question: "What is the output of print(len(set([1, 2, 2, 3, 3])))?", answer: "3" },
                { id: 3, category: "Artificial Intelligence", question: "Who coined the term Artificial Intelligence for the 1956 Dartmouth research project?", answer: "John McCarthy" },
                { id: 4, category: "Machine Learning", question: "Which type of machine learning trains models using labelled datasets?", answer: "Supervised learning" },
                { id: 5, category: "Artificial Intelligence", question: "What type of AI model is commonly used by ChatGPT to generate text?", answer: "Large Language Model (LLM)" },
                { id: 6, category: "Programming", question: "Which educational tool is used for learning block programming?", answer: "Scratch" },
                { id: 7, category: "Artificial Intelligence", question: "Which branch of AI enables computers to understand and process human language?", answer: "NLP (Natural Language Processing)" },
                { id: 8, category: "Artificial Intelligence", question: "Which technology allows computers to identify objects and faces in images?", answer: "Computer vision" },
                { id: 9, category: "Artificial Intelligence", question: "What do you call a vehicle that uses AI and sensors to drive itself?", answer: "Self-driving car" },
                { id: 10, category: "Computer Hardware", question: "Which hardware component is especially useful for training large deep-learning models?", answer: "GPU" },
                { id: 11, category: "Python", question: "What is the output of print(10 // 3) in Python?", answer: "3" },
                { id: 12, category: "Artificial Intelligence", question: "What is the full form of CNN in AI?", answer: "Convolutional Neural Network" },
                { id: 13, category: "Artificial Intelligence", question: "Which term refers to AI systems that can create new text, images, or music?", answer: "Generative AI" },
                { id: 14, category: "Artificial Intelligence", question: "Deep learning is based mainly on which technology?", answer: "Artificial neural networks" },
                { id: 15, category: "Artificial Intelligence", question: "What is the process of converting human speech into written text called?", answer: "Speech-to-Text (STT)" }
            ]
        },
        {
            id: 5,
            title: "Rapid Fire",
            timeLimit: 25,
            rapidFire: true,
            questionCount: 20,
            questions: []
        }
    ]
};
