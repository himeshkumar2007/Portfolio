document.addEventListener("DOMContentLoaded", () => {
    const terminalForm = document.getElementById('terminal-form');
    const terminalInput = document.getElementById('terminal-input');
    const chatHistory = document.getElementById('chat-history');
    const suggestionChips = document.querySelectorAll('.suggestion-chip');

    // Simple bot logic
    const responses = {
        'help': 'Available commands:\n- whoami\n- tech_stack\n- experience\n- projects\n- contact\n- clear',
        'whoami': 'I am Himesh Kumar, a Generative AI Engineer. I specialize in architecting production-grade LLM applications, RAG systems, and enterprise healthcare automation.',
        'tech_stack': 'CORE STACK:\n- Languages: Python, Java, SQL\n- GenAI: RAG, LangGraph, LangChain, Semantic Search, Agents\n- Models: Claude, GPT, Llama 3, Gemini\n- Vector DBs: Pinecone, OpenSearch, Weaviate, FAISS\n- ML/Cloud: TensorFlow, Azure AI Foundry, Docker, CI/CD',
        'experience': 'EXPERIENCE:\n[May 2026 - Present] KainSkep Solutions\n> Generative AI Engineer. Architected a production-grade MCP server for secure Claude interaction with HIPAA DBs. Built RAG workflows improving relevance by 38%.\n\n[May 2025 - July 2025] Appgallop Pvt. Ltd.\n> AI/ML Intern. Engineered an enterprise support assistant using Gemini 1.5 and hybrid orchestration.',
        'projects': 'FEATURED PROJECTS:\n1. Enterprise Multi-Modal RAG Platform (2026)\n> Architected a production-ready RAG platform with semantic chunking and cross-encoder reranking. Reduced token consumption by 55%.\n\n2. Parameter-Efficient Fine-Tuning (2025)\n> Fine-tuned Llama models using LoRA/PEFT. Improved domain-specific response quality by 28%.',
        'contact': 'Initializing contact protocols...\nEmail: himeshkumar5048@gmail.com\nLinkedIn: linkedin.com/in/hkumar58\nGitHub: github.com/himeshkumar2007',
        
        // Natural language matching fallbacks
        'what is your core tech stack?': 'Here is my core stack:\n- Languages: Python, Java, SQL\n- GenAI: RAG, LangGraph, LangChain, Semantic Search, Agents\n- Models: Claude, GPT, Llama 3, Gemini\n- Vector DBs: Pinecone, OpenSearch, Weaviate, FAISS\n- ML/Cloud: TensorFlow, Azure AI Foundry, Docker, CI/CD',
        'tell me about your rag experience.': 'I have extensive experience building RAG pipelines. At KainSkep, I developed scalable workflows integrating semantic search and agentic reasoning, improving relevance by 38%. I also architected a multi-modal RAG platform with hybrid search and cross-encoder reranking, reducing token usage by 55%.',
        'list your most complex projects.': 'My most complex projects include:\n1. Enterprise Multi-Modal RAG Platform: A production-ready system supporting PDFs, images, and structured databases with persistent conversational memory.\n2. Parameter-Efficient Fine-Tuning of Open Source LLMs: Fine-tuning Llama models using LoRA and PEFT, improving domain-specific responses by 28% while measuring hallucination rates.',
        'default': 'Command not recognized. Type "help" for available commands, or try asking a natural question about my experience.'
    };

    function addMessage(sender, text, isTyping = false) {
        const msgDiv = document.createElement('div');
        msgDiv.className = 'flex gap-4 ai-message opacity-0 translate-y-2 transition-all duration-300';
        
        let avatar = '';
        if (sender === 'User') {
            avatar = `<div class="shrink-0 w-8 h-8 rounded-full bg-gray-800 border border-gray-600 flex items-center justify-center text-gray-300 text-xs">USR</div>`;
        } else {
            avatar = `<div class="shrink-0 w-8 h-8 rounded-full bg-accent/20 border border-accent/50 flex items-center justify-center text-accent text-xs">AI</div>`;
        }

        msgDiv.innerHTML = `
            ${avatar}
            <div class="pt-1 text-gray-300 leading-relaxed message-content ${isTyping ? 'typing-cursor' : ''}">
                ${isTyping ? '' : text.replace(/\n/g, '<br>')}
            </div>
        `;
        
        chatHistory.appendChild(msgDiv);
        
        // Trigger reflow for transition
        setTimeout(() => {
            msgDiv.classList.remove('opacity-0', 'translate-y-2');
        }, 50);

        chatHistory.scrollTop = chatHistory.scrollHeight;

        return msgDiv;
    }

    function typeText(element, text, speed = 20) {
        let i = 0;
        element.innerHTML = '';
        
        return new Promise(resolve => {
            function type() {
                if (i < text.length) {
                    if (text.charAt(i) === '\n') {
                        element.innerHTML += '<br>';
                    } else {
                        element.innerHTML += text.charAt(i);
                    }
                    i++;
                    chatHistory.scrollTop = chatHistory.scrollHeight;
                    setTimeout(type, speed);
                } else {
                    element.classList.remove('typing-cursor');
                    resolve();
                }
            }
            type();
        });
    }

    async function handleCommand(cmd) {
        const cleanCmd = cmd.trim().toLowerCase();
        if (!cleanCmd) return;

        // Add User Message
        addMessage('User', cmd);
        terminalInput.value = '';

        // Determine Bot Response
        let responseText = responses['default'];
        
        // Match exact or keywords
        if (responses[cleanCmd]) {
            responseText = responses[cleanCmd];
        } else if (cleanCmd.includes('tech stack') || cleanCmd.includes('stack') || cleanCmd.includes('skills')) {
            responseText = responses['tech_stack'];
        } else if (cleanCmd.includes('experience') || cleanCmd.includes('work')) {
            responseText = responses['experience'];
        } else if (cleanCmd.includes('project') || cleanCmd.includes('portfolio')) {
            responseText = responses['projects'];
        } else if (cleanCmd.includes('who')) {
            responseText = responses['whoami'];
        } else if (cleanCmd.includes('help')) {
            responseText = responses['help'];
        } else if (cleanCmd.includes('rag')) {
            responseText = responses['tell me about your rag experience.'];
        } else if (cleanCmd.includes('contact') || cleanCmd.includes('email') || cleanCmd.includes('github') || cleanCmd.includes('linkedin')) {
            responseText = responses['contact'];
        }

        // Add bot message placeholder
        const botMsgDiv = addMessage('AI', '', true);
        const contentDiv = botMsgDiv.querySelector('.message-content');
        
        // Type effect
        await typeText(contentDiv, responseText);
    }

    terminalForm.addEventListener('submit', (e) => {
        e.preventDefault();
        handleCommand(terminalInput.value);
    });

    suggestionChips.forEach(chip => {
        chip.addEventListener('click', () => {
            handleCommand(chip.getAttribute('data-cmd'));
        });
    });
});
