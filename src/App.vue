<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { askPortfolioAssistant } from './services/portfolioApi'
import resumePdf from './resume.pdf'

const question = ref('')
const messages = ref([
  {
    role: 'assistant',
    content:
      "Hi, I am Tamim's portfolio assistant. Ask me about his RAG project, ML skills, full-stack work, GitHub projects, or cloud deployment learning.",
  },
])
const loading = ref(false)
const assistantError = ref('')
const activeFilter = ref('all')
const chatOpen = ref(false)
const isScrolling = ref(false)
let scrollTimer = null

const navItems = [
  { label: 'Home', href: '#home' },
  { label: 'Skills', href: '#skills' },
  { label: 'Projects', href: '#portfolio' },
  { label: 'Experience', href: '#experience' },
  { label: 'About Me', href: '#about' },
]

const promptCards = [
  {
    title: 'Ask a question',
    prompt: "What is Tamim's strongest project?",
  },
  {
    title: 'Work Experience',
    prompt: "Tell me about Tamim's work experience.",
  },
  {
    title: 'ML Engineering',
    prompt: 'What machine learning projects has Tamim built?',
  },
  {
    title: 'Skills',
    prompt: 'What skills does Tamim have?',
  },
]

const skillTracks = [
  {
    title: 'AI And ML',
    summary: 'Practical AI work across retrieval, model integration, and applied machine learning workflows.',
    focus: 'RAG, LangChain, agentic workflows',
    items: ['Python', 'LangChain', 'Agentic AI', 'RAG', 'Prompt engineering', 'Embeddings', 'Vector search', 'LLM integration'],
  },
  {
    title: 'Data And Analytics',
    summary: 'Using structured data, notebooks, and dashboards to turn analysis into useful product insight.',
    focus: 'SQL, data wrangling, visualization',
    items: ['SQL', 'Pandas', 'NumPy', 'Excel', 'Matplotlib', 'Power BI'],
  },
  {
    title: 'Full-Stack Development',
    summary: 'Building complete web features from backend logic and APIs to frontend interfaces and interaction.',
    focus: 'Laravel, Vue, REST APIs',
    items: ['PHP Laravel', 'Vue.js', 'REST APIs', 'JavaScript', 'TailwindCSS', 'UI components'],
  },
  {
    title: 'DevOps And Cloud',
    summary: 'Learning production-oriented delivery through containers, cloud deployment, and automation basics.',
    focus: 'Docker, AWS, CI/CD',
    items: ['Git', 'Docker', 'AWS', 'CI/CD', 'EC2', 'ECR'],
  },
  {
    title: 'Cybersecurity And Systems',
    summary: 'Security-aware tooling and systems knowledge that supports safer software and better debugging.',
    focus: 'Pentesting, Linux, networking',
    items: ['API pentesting', 'nmap', 'Burp Suite', 'Metasploit', 'Linux', 'CCNA basics'],
  },
]

const experienceItems = [
  {
    period: 'Jan 2024 - Aug 2024',
    duration: '8 mos',
    role: 'Full-stack Developer',
    company: 'theme29',
    type: 'Full-time',
    location: 'Dhaka, Bangladesh - Remote',
    marker: 'T29',
    summary:
      'Worked with the Theme29 development team to build and maintain reusable, production-ready software scripts for CodeCanyon, contributing to feature development, code optimization, and software quality improvements.',
  },
  {
    period: 'Jul 2023 - Dec 2023',
    duration: '6 mos',
    role: 'Laravel Developer',
    company: 'multipurc',
    type: 'Part-time',
    location: '',
    marker: 'M',
    summary:
      'Worked on web application development by understanding and analyzing requirements, designing, coding, and debugging applications, communicating with clients to manage projects, and deploying and maintaining existing applications using Laravel.',
  },
]


const projects = [
  {
    type: 'ai',
    title: 'Secure Enterprise RAG Chatbot',
    description:
      'Production-style internal AI assistant with RBAC, guardrails, monitoring, database chat history, Docker, CI/CD, and AWS EC2 deployment.',
    stack: ['Python', 'FastAPI', 'ChromaDB', 'Vue', 'Docker', 'AWS'],
    href: 'http://13.49.241.90/',
  },
  {
    type: 'ml',
    title: 'Movie Recommender Engine',
    description:
      'Recommendation-system project focused on learning user genre preferences and ranking similar movies.',
    stack: ['Python', 'KNN', 'K-Means', 'Data loading'],
    href: 'https://github.com/mdtamimhossain/Movie-Recommender-Engine',
  },
  {
    type: 'ml',
    title: 'SMS Spam Detection',
    description:
      'NLP coursework using Bag-of-Words, TF-IDF features, and a Naive Bayes baseline classifier.',
    stack: ['NLP', 'Jupyter', 'TF-IDF', 'Naive Bayes'],
    href: 'https://github.com/mdtamimhossain/SMS-Spam-Detection',
  },
  {
    type: 'fullstack',
    title: 'Zabi Islamic Flutter & Android iOS App',
    description:
      `Collaborated with the team at Theme29 to build and enhance Zabi, implementing backend logic
(Laravel) and UI component`,
    stack: ['PHP', 'Vue', 'Laravel', 'Flutter', 'Dart'],
    href: 'https://codecanyon.net/item/zabi-islamic-flutter-android-iso-app/50458856',
  },
]

const filters = [
  { id: 'all', label: 'All' },
  { id: 'ai', label: 'AI/RAG' },
  { id: 'ml', label: 'ML/NLP' },
  { id: 'fullstack', label: 'Full-stack' },
]

const filteredProjects = computed(() => {
  if (activeFilter.value === 'all') return projects
  return projects.filter((project) => project.type === activeFilter.value)
})

const canSend = computed(() => question.value.trim().length > 0 && !loading.value)

function handleScroll() {
  isScrolling.value = true
  window.clearTimeout(scrollTimer)
  scrollTimer = window.setTimeout(() => {
    isScrolling.value = false
  }, 180)
}

onMounted(() => {
  window.addEventListener('scroll', handleScroll, { passive: true })
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', handleScroll)
  window.clearTimeout(scrollTimer)
})

async function sendQuestion() {
  if (!canSend.value) return

  const text = question.value.trim()
  const history = messages.value
    .slice(-8)
    .filter((message) => ['user', 'assistant'].includes(message.role))
    .map((message) => ({
      role: message.role,
      content: message.content,
    }))

  chatOpen.value = true
  messages.value.push({ role: 'user', content: text })
  question.value = ''
  assistantError.value = ''
  loading.value = true

  try {
    const response = await askPortfolioAssistant({ question: text, history })
    messages.value.push({
      role: 'assistant',
      content: response.answer,
      sources: response.sources || [],
    })
  } catch (error) {
    assistantError.value = error.message
  } finally {
    loading.value = false
  }
}

function askSuggestion(text) {
  question.value = text
  sendQuestion()
}

function sourceLabel(source) {
  return source?.metadata?.filename || 'portfolio data'
}
</script>

<template>
  <main class="portfolio-page">
    <section id="home" class="landing-section">
      <header class="landing-topbar">
        <a class="brand-chip" href="#home" aria-label="Tamim portfolio home">
          <strong>Md Tamim Hossain</strong>
        </a>

        <nav class="top-nav" :class="{ 'is-scrolling': isScrolling }" aria-label="Portfolio sections">
          <a v-for="item in navItems" :key="item.href" :href="item.href">
            {{ item.label }}
          </a>
        </nav>

        <div class="top-actions">
          <a href="https://www.linkedin.com/in/md-tamim-hossain-61a092208/" target="_blank" rel="noreferrer" class="social-link linkedin-link" aria-label="LinkedIn">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.475-2.236-1.667-2.236-1.013 0-1.614.688-1.878 1.351-.096.236-.12.565-.12.894v5.56h-3.554v-11.27h3.554v1.542h.05c.495-.932 1.704-1.914 3.51-1.914 2.604 0 4.659 1.703 4.659 5.369v6.273zM5.337 9.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 11.019H3.555V8.182h3.564v12.27zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.225 0z"/>
            </svg>
          </a>
          <a href="https://github.com/mdtamimhossain" target="_blank" rel="noreferrer" class="social-link github-link" aria-label="GitHub">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2C6.477 2 2 6.586 2 12.252c0 4.53 2.865 8.369 6.839 9.726.5.094.682-.222.682-.494 0-.244-.009-.891-.014-1.749-2.782.616-3.369-1.372-3.369-1.372-.455-1.189-1.11-1.506-1.11-1.506-.908-.636.069-.623.069-.623 1.004.072 1.532 1.05 1.532 1.05.892 1.564 2.341 1.112 2.91.851.092-.663.35-1.112.636-1.367-2.22-.259-4.555-1.139-4.555-5.072 0-1.121.39-2.038 1.03-2.755-.104-.26-.446-1.307.098-2.724 0 0 .84-.274 2.75 1.051A9.33 9.33 0 0 1 12 6.87c.851.004 1.708.118 2.508.346 1.909-1.325 2.748-1.051 2.748-1.051.546 1.417.203 2.464.1 2.724.64.717 1.028 1.634 1.028 2.755 0 3.943-2.339 4.81-4.566 5.064.36.318.681.947.681 1.908 0 1.378-.012 2.488-.012 2.826 0 .274.18.593.688.492C19.14 20.619 22 16.781 22 12.252 22 6.586 17.523 2 12 2z"/>
            </svg>
          </a>
          <a :href="resumePdf" target="_blank" rel="noreferrer" class="social-link resume-link" aria-label="Resume">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M14 2H7a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7z"></path>
              <polyline points="14 2 14 7 19 7"></polyline>
              <line x1="9" y1="13" x2="15" y2="13"></line>
              <line x1="9" y1="17" x2="15" y2="17"></line>
            </svg>
          </a>
        </div>
      </header>

      <div class="assistant-hero">
        <h2>Ask my assistant</h2>

        <form class="hero-question" @submit.prevent="sendQuestion">
          <input v-model="question" type="text" placeholder="Ask a question" />
          <button type="submit" :disabled="!canSend" aria-label="Ask assistant">Ask</button>
        </form>

        <div class="prompt-row" aria-label="Suggested assistant questions">
          <button
            v-for="card in promptCards"
            :key="card.title"
            type="button"
            class="prompt-card"
            @click="askSuggestion(card.prompt)"
          >
            <strong>{{ card.title }}</strong>
            <span>{{ card.prompt }}</span>
          </button>
        </div>

      </div>
    </section>

    <section id="skills" class="section-block">
      <div class="section-heading">
        <h2 class="eyebrow">Skills</h2>
      </div>

      <div class="skill-grid">
        <article v-for="track in skillTracks" :key="track.title" class="skill-card">
          <span></span>
          <h3>{{ track.title }}</h3>
          <p class="skill-summary">{{ track.summary }}</p>
          <strong class="skill-focus">{{ track.focus }}</strong>
          <div class="skill-tags">
            <em v-for="item in track.items" :key="item">{{ item }}</em>
          </div>
        </article>
      </div>
    </section>

    <section id="portfolio" class="section-block">
      <div class="portfolio-heading">
        <div>
          <h2 class="eyebrow">Projects</h2>
        </div>
        <div class="filter-group" aria-label="Project filters">
          <button
            v-for="filter in filters"
            :key="filter.id"
            type="button"
            :class="{ active: activeFilter === filter.id }"
            @click="activeFilter = filter.id"
          >
            {{ filter.label }}
          </button>
        </div>
      </div>

      <div class="project-grid">
        <article v-for="project in filteredProjects" :key="project.title" class="project-card">
          <div>
            <span>{{ project.type }}</span>
            <h3>{{ project.title }}</h3>
            <p>{{ project.description }}</p>
          </div>
          <div class="stack-list">
            <em v-for="item in project.stack" :key="item">{{ item }}</em>
          </div>
          <a :href="project.href" target="_blank" rel="noreferrer" class="open-link">
            Open
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
              <polyline points="15 3 21 3 21 9"></polyline>
              <line x1="10" y1="14" x2="21" y2="3"></line>
            </svg>
          </a>
        </article>
      </div>
    </section>

    <section id="experience" class="section-block experience-section">
      <div class="section-heading">
        <h2 class="eyebrow">Experience</h2>
      </div>

      <div class="experience-grid">
        <article v-for="item in experienceItems" :key="`${item.role}-${item.company}`" class="experience-card">
          <div class="experience-logo" aria-hidden="true">{{ item.marker }}</div>
          <div class="experience-content">
            <div class="experience-meta">
              <h3>{{ item.role }}</h3>
              <p>{{ item.company }} · {{ item.type }}</p>
              <span>{{ item.period }} · {{ item.duration }}</span>
              <em v-if="item.location">{{ item.location }}</em>
            </div>
            <p class="experience-description">{{ item.summary }}</p>
          </div>
        </article>
      </div>
    </section>

    <section id="about" class="about-section">
      <div class="about-copy">
        <h2 class="eyebrow">About Me</h2>
      
        <p>
          As a student of Artificial Intelligence, I am gaining experience in  Data Science and Machine Learning. I have working knowledge of Docker and Cloud infrastructure AWS(CI/CD,ECR,EC2,S3). Apart from this, I worked with python,sql,php laravel ,vuejs and cyber 
          security, also familiar with CCNA and system administration.
           I am comfortable working with real-world team project, building 
           predictive models and integrating analytical results into practical software features
        </p>
      </div>
    </section>

    <button
      class="chat-launcher"
      type="button"
      aria-label="Open portfolio assistant"
      @click="chatOpen = !chatOpen"
    >
      <span>AI</span>
      <strong>Ask</strong>
    </button>

    <div v-if="chatOpen" class="chat-panel floating-chat" aria-label="Portfolio AI assistant">
      <div class="chat-header">
        <span class="chat-orb">AI</span>
        <div>
          <strong>Ask about Tamim</strong>
        </div>
        <button type="button" aria-label="Close assistant" @click="chatOpen = false">x</button>
      </div>

      <div class="messages">
        <article v-for="(message, index) in messages" :key="index" :class="['message', message.role]">
          <p>{{ message.content }}</p>
          <div v-if="message.sources?.length" class="sources">
            <span v-for="source in message.sources.slice(0, 3)" :key="sourceLabel(source)">
              {{ sourceLabel(source) }}
            </span>
          </div>
        </article>
        <article v-if="loading" class="message assistant">
          <p>Reading portfolio data...</p>
        </article>
      </div>

      <p v-if="assistantError" class="error-box">{{ assistantError }}</p>

      <form class="chat-form" @submit.prevent="sendQuestion">
        <input v-model="question" type="text" placeholder="Ask about projects or skills" />
        <button type="submit" :disabled="!canSend">Ask</button>
      </form>
    </div>
  </main>
</template>
