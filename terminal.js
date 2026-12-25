document.addEventListener("DOMContentLoaded", () => {
    const terminalForm = document.getElementById('terminal-form');
    const terminalInput = document.getElementById('terminal-input');
    const chatHistory = document.getElementById('chat-history');
    const suggestionChips = document.querySelectorAll('.suggestion-chip');

    // Simple bot logic
    const responses = {
        'help': 'Available commands:\n- whoami\n- tech_stack\n- experience\n- projects\n- education\n- contact\n- built\n- clear\n\nOr just ask: "Are you open to work?", "Tell me about the MCP server", "How do you fine-tune models?"',
        'whoami': 'I am Himesh Kumar, a Generative AI Engineer in Jaipur. I design and deploy enterprise AI agents, multi-agent systems and RAG pipelines on Microsoft Azure for HIPAA-regulated healthcare clients.',
        'hire': 'Yes, I am open to Generative AI / LLM engineering roles.\nBest way to reach me: himeshkumar5048@gmail.com or LinkedIn (linkedin.com/in/hkumar58).\nMy resume is linked in the top menu.',
        'mcp': 'At KainSkep Solutions:\n> Built a PHI-protected MCP server for a US healthcare client, with every tool invocation HIPAA-compliant.\n> Engineered an On-Behalf-Of (OBO) Entra ID flow for a database MCP server connected to Claude, so every database query is traceable to the user who asked it.\n> Traced end-to-end with Application Insights.',
        'finetune': 'I fine-tuned Llama (Llama 3 8B) with LoRA and PEFT for domain-specific instruction following on constrained GPU hardware, with automated evaluation scripts comparing it to the base model on formatting, factuality and domain relevance.',
        'education': 'EDUCATION:\nB.Tech in Computer Science & Engineering\nPoornima Institute of Engineering and Technology, Jaipur (2022 - 2026)\n\nCERTIFICATIONS & ACHIEVEMENTS:\n- Machine Learning & Deep Learning with Python, 100-hour course (Udemy, 2024)\n- Academic Merit Scholarship, PIET (2022)',
        'tech_stack': 'CORE STACK:\n- Languages: Python, SQL\n- AI & Agents: Azure AI Foundry, MCP, Multi-Agent, A2A protocols, LangGraph, LangChain, RAG, Guardrails, LoRA/PEFT\n- Models & Search: OpenAI API, Claude, Gemini, Llama, Azure AI Search, Pinecone, ChromaDB, FAISS\n- Azure: App Services, Application Insights, WebJobs, RBAC, Managed Identities, Entra ID (OAuth 2.0 / OBO)\n- DevOps & Data: FastAPI, GitHub Actions, CI/CD, Git, Docker, MySQL, Azure SQL',
        'experience': 'EXPERIENCE:\n[May 2026 - Present] KainSkep Solutions Pvt. Ltd.\n> Junior Associate - Generative AI Engineer. AI agents on Azure AI Foundry with custom MCP tool servers, OBO authentication, multi-agent architectures, clinical reporting pipelines, CI/CD and least-privilege Azure security.\n\n[May 2025 - July 2025] Appgallop Pvt. Ltd.\n> AI/ML Intern. Customer support chatbot (Gemini, LangChain, Pinecone) routing queries to SQL or semantic search; FastAPI APIs; Pinecone tuning.',
        'projects': 'FEATURED PROJECTS:\n1. Enterprise Healthcare AI Agent Platform (2026)\n> Multi-agent platform on Azure AI Foundry with A2A protocols, identity-aware MCP servers (OBO) and per-user audit trails; published to Teams and Copilot.\n\n2. Multi-Document Question Answering System (RAG) (2026)\n> Hybrid retrieval with cross-encoder reranking; context pruning cut token use by ~40%.\n\n3. Fine-Tuning Open Source LLMs (Llama) (2025)\n> LoRA/PEFT fine-tuning with automated evaluation against the base model.',
        'built': 'This site was vibe-coded with Claude Code: I described what I wanted, an AI agent wrote and ran the code, and I reviewed every change, tested it on desktop and mobile, and checked every claim against my resume.\nI work the same way in production: AI for speed, human review for what ships.',
        'contact': 'Initializing contact protocols...\nEmail: himeshkumar5048@gmail.com\nLinkedIn: linkedin.com/in/hkumar58\nGitHub: github.com/himeshkumar2007',

        // Suggestion chips
        'what is your core tech stack?': null,
        'tell me about your rag experience.': 'RAG experience:\n> Multi-Document QA system: users upload PDFs, spreadsheets and images; answers come from hybrid (keyword + vector) retrieval with cross-encoder reranking. Context pruning and relevance filtering cut token use by ~40% while improving accuracy.\n> At KainSkep: Azure AI Search-backed retrieval in multi-agent systems.\n> At Appgallop: tuned Pinecone chunk sizes, overlap and metadata filtering for better latency and relevance.',
        'list your most complex projects.': null,
        'default': 'Command not recognized. Type "help" for available commands, or try asking a natural question about my experience.'
    };
    responses['what is your core tech stack?'] = responses['tech_stack'];
    responses['list your most complex projects.'] = responses['projects'];

    const escapeHTML = (str) => str.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

    function addMessage(sender, text, isTyping = false) {
        const msgDiv = document.createElement('div');
        msgDiv.className = 'flex gap-4 ai-message opacity-0 translate-y-2 transition-all duration-300';

        const avatar = sender === 'User'
            ? `<div class="shrink-0 w-8 h-8 rounded-full bg-gray-800 border border-gray-600 flex items-center justify-center text-gray-300 text-xs" aria-hidden="true">USR</div>`
            : `<div class="shrink-0 w-8 h-8 rounded-full bg-accent/20 border border-accent/50 flex items-center justify-center text-accent text-xs" aria-hidden="true">AI</div>`;

        // User text is escaped so typed HTML is shown, never executed
        msgDiv.innerHTML = `
            ${avatar}
            <div class="pt-1 text-gray-300 leading-relaxed message-content whitespace-pre-wrap ${isTyping ? 'typing-cursor' : ''}">${isTyping ? '' : escapeHTML(text)}</div>
        `;

        chatHistory.appendChild(msgDiv);
        requestAnimationFrame(() => msgDiv.classList.remove('opacity-0', 'translate-y-2'));
        chatHistory.scrollTop = chatHistory.scrollHeight;
        return msgDiv;
    }

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function typeText(element, text, speed = 12) {
        element.textContent = '';
        return new Promise(resolve => {
            if (reduceMotion) {
                element.textContent = text;
                element.classList.remove('typing-cursor');
                return resolve();
            }
            let i = 0;
            (function type() {
                if (i < text.length) {
                    // Type in small chunks so long answers don't drag
                    element.textContent += text.slice(i, i + 2);
                    i += 2;
                    chatHistory.scrollTop = chatHistory.scrollHeight;
                    setTimeout(type, speed);
                } else {
                    element.classList.remove('typing-cursor');
                    resolve();
                }
            })();
        });
    }

    let busy = false;

    async function handleCommand(cmd) {
        const cleanCmd = cmd.trim().toLowerCase();
        if (!cleanCmd || busy) return;

        if (cleanCmd === 'clear' || cleanCmd === 'cls') {
            chatHistory.innerHTML = '';
            terminalInput.value = '';
            return;
        }
        busy = true;

        // Add User Message
        addMessage('User', cmd);
        terminalInput.value = '';

        // Determine Bot Response
        let responseText = responses['default'];
        
        // Match exact or keywords
        if (responses[cleanCmd]) {
            responseText = responses[cleanCmd];
        } else if (cleanCmd.includes('vibe') || cleanCmd.includes('built') || cleanCmd.includes('claude code') || cleanCmd.includes('this site')) {
            responseText = responses['built'];
        } else if (cleanCmd.includes('hire') || cleanCmd.includes('available') || cleanCmd.includes('open to')) {
            responseText = responses['hire'];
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
        } else if (cleanCmd.includes('mcp') || cleanCmd.includes('obo') || cleanCmd.includes('health') || cleanCmd.includes('hipaa')) {
            responseText = responses['mcp'];
        } else if (cleanCmd.includes('fine') || cleanCmd.includes('lora') || cleanCmd.includes('peft')) {
            responseText = responses['finetune'];
        } else if (cleanCmd.includes('educat') || cleanCmd.includes('degree') || cleanCmd.includes('college') || cleanCmd.includes('certif')) {
            responseText = responses['education'];
        } else if (cleanCmd.includes('contact') || cleanCmd.includes('email') || cleanCmd.includes('github') || cleanCmd.includes('linkedin')) {
            responseText = responses['contact'];
        }

        // Add bot message placeholder
        const botMsgDiv = addMessage('AI', '', true);
        const contentDiv = botMsgDiv.querySelector('.message-content');
        
        // Type effect
        await typeText(contentDiv, responseText);
        busy = false;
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
